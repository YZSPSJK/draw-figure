/// <reference path="./.dy/dy.d.ts" />

import { initDyEnv, updateDyEnv, dyEnv } from './js/libs/dy-env.js';
import { assetLoader } from './js/core/asset-loader.js';
import { audioManager } from './js/core/audio-manager.js';
import { storage } from './js/core/storage.js';
import { WorldScene } from './js/scene3d/world-scene.js';
import { UIRenderer } from './js/ui/ui-renderer.js';
import { pointerToCanvasUV } from './pointer-coordinates.js';
import { createFeed } from './scenes/feed.js';

const ready = dy.deferFeedReady();
const requestDetail = () => dy.enterDetail();
if (typeof dy.setPreferredFramesPerSecond === 'function') dy.setPreferredFramesPerSecond(60);

const canvas = document.getElementById('game');
initDyEnv(canvas);
assetLoader.preloadAll();

const world = new WorldScene();
const ui = new UIRenderer();
world.attachUICanvas(ui.canvas);

const sharedState = {
  feedTaps: 0,
  feedLaps: 0,
  feedBestScore: 0,
};

let snapshot = null;
let safeAreaSub = null;
let wanted = null;
let active = null;
let activeName = '';
let detail = null;
let detailRequest = null;
let loadFailed = false;
let loadProgress = 0;
let readySent = false;
let detailPreloaded = false;
let paused = true;
let last = performance.now();
let frameId = null;
let uiDirty = true;
let enteringDetail = false;
let disposed = false;

function requestUIRedraw() {
  uiDirty = true;
}

assetLoader.setOnAnyImageLoaded(() => requestUIRedraw());

const feed = createFeed({ world, ui, sharedState, requestUIRedraw });

function loadDetailModule() {
  return import('./scenes/detail.js');
}

function prefetchDetailIfFeed() {
  if (detailPreloaded || paused || activeName !== 'feed' || wanted !== 'feed') return;
  detailPreloaded = true;
  loadDetailModule().catch((error) => {
    detailPreloaded = false;
    console.warn('[跑了个圈] 详情分包预加载失败', error);
  });
}

function applyLayout({ deferHud = false } = {}) {
  active?.cancel?.();
  updateDyEnv(snapshot, wanted || 'feed');
  world.resize(dyEnv.screenWidth, dyEnv.screenHeight, dyEnv.pixelRatio);
  const surfaceChanged = ui.resize(
    dyEnv.screenWidth,
    dyEnv.screenHeight,
    dyEnv.pixelRatio,
    dyEnv.safeTop,
    dyEnv.safeBottom,
    dyEnv.safeRect
  );
  if (surfaceChanged) {
    world.rebuildUITexture(ui.canvas);
  }
  active?.onLayoutChange?.(dyEnv);
  uiDirty = true;
  if (!deferHud && !paused) {
    renderFrame(0.001);
  }
}

function unmountActive() {
  const prev = active;
  if (!prev) return;
  prev.cancel?.();
  prev.unmount?.();
  if (prev === detail && typeof dy !== 'undefined') {
    dy.disposePlatform?.({ sceneOnly: true });
  }
  active = null;
  activeName = '';
}

function mount(scene, sceneName) {
  if (active === scene && activeName === sceneName) return;
  unmountActive();
  active = scene;
  activeName = sceneName;
  active.mount?.();
  uiDirty = true;
}

function syncScene() {
  if (wanted === 'feed') {
    mount(feed, 'feed');
    return;
  }
  if (detail) {
    mount(detail, 'detail');
    return;
  }
  if (active && activeName !== wanted) {
    unmountActive();
  }
  loadProgress = Math.max(loadProgress, 0.2);
  uiDirty = true;
  if (!paused) renderFrame(0.001);
  if (detail || detailRequest || loadFailed) return;

  detailRequest = loadDetailModule()
    .then((mod) => {
      loadProgress = 0.7;
      uiDirty = true;
      return mod.createDetail({ world, ui, sharedState, requestUIRedraw });
    })
    .then((scene) => {
      loadProgress = 1;
      detail = scene;
    })
    .catch((err) => {
      console.warn('[跑了个圈] 详情加载失败', err);
      loadFailed = wanted === 'detail';
    })
    .finally(() => {
      detailRequest = null;
      if (wanted === 'detail') syncScene();
    });
}

function drawLoadingFallback() {
  const ctx = ui.ctx;
  const w = ui.width;
  const h = ui.height;
  ui.beginFrame();
  ui.drawPixelBackdrop();
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 22px ${ui.fontFamily}`;
  ctx.fillStyle = '#2A1A10';
  const msg = loadFailed ? '详情加载失败 · 点击重试' : `正在进入《跑了个圈》 ${Math.round(loadProgress * 100)}%`;
  ctx.fillText(msg, w / 2, h * 0.48);
  ctx.restore();
  if (loadFailed) {
    ui.drawButton({
      id: 'detail_retry_load',
      x: w / 2 - 76,
      y: h * 0.54,
      w: 152,
      h: 46,
      label: '点击重试',
      bg: '#F97316',
      textColor: '#FFFFFF',
      onClick: () => {
        loadFailed = false;
        syncScene();
      },
    });
  }
  world.markUIDirty();
  world.render({ mode: 'NONE', shakeX: 0, shakeY: 0 });
}

function renderFrame(dt) {
  if (paused || disposed) return;
  if (active && activeName === wanted) {
    active.update?.(dt);
    const shouldDrawUI = uiDirty || (active.shouldRedrawUI ? active.shouldRedrawUI(dt) : true);
    if (shouldDrawUI) {
      uiDirty = false;
      active.renderUI?.(dt);
      world.markUIDirty();
    }
    const worldCfg = active.getWorldRenderConfig ? active.getWorldRenderConfig() : { mode: 'HOME', shakeX: 0, shakeY: 0 };
    world.render(worldCfg);
  } else {
    drawLoadingFallback();
  }
}

// Unified pointer input using standard pointerToCanvasUV (zero non-standard canvasX/Y)
for (const type of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'click']) {
  canvas.addEventListener(type, (event) => {
    if (paused || disposed) return;
    if (type === 'pointerdown') {
      audioManager.unlockByUserGesture();
    }
    const uv = pointerToCanvasUV(event, canvas);
    if (!uv) return;
    const x = uv.x * dyEnv.screenWidth;
    const y = uv.y * dyEnv.screenHeight;

    if (wanted === 'detail' && loadFailed && (type === 'pointerup' || type === 'click')) {
      ui.handleTap(x, y);
      return;
    }
    if (!active || activeName !== wanted) return;

    const action = active.input?.(type, x, y, event);
    if (wanted === 'feed' && action === 'enter-detail' && requestDetail && !enteringDetail) {
      enteringDetail = true;
      requestDetail()
        .catch((err) => console.warn('[跑了个圈] 进入详情失败', err))
        .finally(() => {
          enteringDetail = false;
        });
    }
  });
}

safeAreaSub = dy.watchSafeArea((next) => {
  snapshot = next;
  if (wanted) applyLayout();
});

dy.onLifecycleChange((state) => {
  const wasPaused = paused;
  paused = !state.visible;
  const next = state.scene ?? 'feed';
  const sceneChanged = next !== wanted;
  if (sceneChanged) {
    wanted = next;
    loadFailed = false;
    loadProgress = 0;
  }
  if (paused) {
    active?.cancel?.();
    audioManager.onLifecyclePause();
    storage.flushCloudSave();
    if (frameId !== null) {
      cancelAnimationFrame(frameId);
      frameId = null;
    }
    return;
  }
  if (wasPaused) {
    last = performance.now();
    audioManager.onLifecycleResume();
    if (!storage.cloudLoaded || storage.cloudFailed) {
      storage.syncFromCloud().then(() => requestUIRedraw());
    }
  }
  if (sceneChanged || activeName !== wanted) {
    applyLayout({ deferHud: true });
    syncScene();
  } else if (wasPaused) {
    uiDirty = true;
  }
  if (readySent && state.type === 'show') {
    setTimeout(prefetchDetailIfFeed, 0);
  }
  scheduleFrame();
});

window.addEventListener('resize', () => {
  if (!safeAreaSub?.supportsChanges && typeof dy.refreshSafeArea === 'function') {
    snapshot = dy.refreshSafeArea();
  }
  if (wanted) applyLayout();
});

async function loadFont() {
  const path = 'fonts/NotoSansSC-Subset.ttf';
  let family = typeof dy.loadFont === 'function' ? dy.loadFont(path) : null;
  if (!family && typeof FontFace === 'function' && document.fonts) {
    const face = await new FontFace('RunCircleUI', `url(${path})`).load();
    document.fonts.add(face);
    family = face.family;
  }
  if (family) {
    const stack = `${JSON.stringify(family)}, sans-serif`;
    dyEnv.fontFamily = stack;
    ui.setFontFamily(stack);
    uiDirty = true;
  }
}

function scheduleFrame() {
  if (!paused && !disposed && frameId === null) {
    frameId = requestAnimationFrame(frame);
  }
}

function frame(now) {
  frameId = null;
  if (paused || disposed) return;
  const dt = Math.min(0.05, Math.max(0.001, (now - last) / 1000));
  last = now;

  renderFrame(dt);

  if (!readySent && active && activeName === wanted) {
    readySent = true;
    ready();
    setTimeout(() => {
      loadFont().catch((err) => console.warn('[font] 字体加载失败', err));
      storage.syncFromCloud().then(() => requestUIRedraw());
      prefetchDetailIfFeed();
    }, 0);
  }
  scheduleFrame();
}

function dispose() {
  if (disposed) return;
  disposed = true;
  if (frameId !== null) {
    cancelAnimationFrame(frameId);
    frameId = null;
  }
  paused = true;
  safeAreaSub?.unsubscribe?.();
  safeAreaSub = null;
  active?.cancel?.();
  active?.unmount?.();
  if (detail) {
    detail.dispose?.();
    detail = null;
  }
  feed.dispose?.();
  audioManager.dispose();
  world.dispose();
  if (typeof dy !== 'undefined') dy.disposePlatform?.({ sceneOnly: false });
}

window.addEventListener('pagehide', (event) => {
  if (event && event.persisted) return;
  dispose();
});

window.addEventListener('pageshow', (event) => {
  if (!event || !event.persisted || disposed) return;
  paused = false;
  last = performance.now();
  audioManager.onLifecycleResume();
  uiDirty = true;
  scheduleFrame();
});
