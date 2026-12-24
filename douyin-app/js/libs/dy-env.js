import { resolveSafeRegions, safeBox as computeSafeBox } from '../../safe-layout.js';

export const dyEnv = {
  canvas: null,
  screenWidth: 390,
  screenHeight: 844,
  pixelRatio: 1.5,
  safeTop: 54,
  safeBottom: 24,
  safeLeft: 12,
  safeRight: 12,
  safeRect: { left: 12, top: 54, right: 378, bottom: 820, width: 366, height: 766 },
  regions: null,
  fontFamily: 'sans-serif',
  layoutRev: 0,
};

export function initDyEnv(canvas) {
  dyEnv.canvas = canvas;
  updateDyEnv(null, 'feed');
  return dyEnv;
}

export function updateDyEnv(snapshot, sceneName = 'feed') {
  const canvas = dyEnv.canvas;
  const rect = canvas && typeof canvas.getBoundingClientRect === 'function'
    ? canvas.getBoundingClientRect()
    : null;
  const w = Math.max(240, Math.round((rect && rect.width) || window.innerWidth || 390));
  const h = Math.max(320, Math.round((rect && rect.height) || window.innerHeight || 844));
  // Strictly cap WebGL pixelRatio at 1.5 per Douyin Three.js mobile GPU budget
  const dpr = Math.min(Math.max(1, window.devicePixelRatio || 1), 1.5);

  dyEnv.screenWidth = w;
  dyEnv.screenHeight = h;
  dyEnv.pixelRatio = dpr;

  const vp = { left: 0, top: 0, right: w, bottom: h };
  const regions = resolveSafeRegions(vp, snapshot, sceneName);
  dyEnv.regions = regions;

  const box = computeSafeBox(regions, null, sceneName, {
    minWidth: Math.min(200, w * 0.52),
    minHeight: Math.min(180, h * 0.45),
    fallbackToSafe: true,
  });

  const safe = (regions && regions.safe) || vp;
  dyEnv.safeRect = box || {
    left: safe.left,
    top: safe.top,
    right: safe.right,
    bottom: safe.bottom,
    width: Math.max(160, safe.right - safe.left),
    height: Math.max(160, safe.bottom - safe.top),
  };

  dyEnv.safeTop = Math.max(14, Math.round(safe.top + 6));
  dyEnv.safeBottom = Math.max(14, Math.round(h - safe.bottom + 6));
  dyEnv.safeLeft = Math.max(10, Math.round(safe.left));
  dyEnv.safeRight = Math.max(10, Math.round(w - safe.right));
  dyEnv.layoutRev += 1;
  return dyEnv;
}
