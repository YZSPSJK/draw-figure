// Lightweight WeChat Mini Game adapter for Three.js r152
// Ensures WebGLRenderer, CanvasTexture, and event listeners work seamlessly on iOS/Android WeChat.

const noop = () => {};

function initWeappAdapter() {
  if (typeof GameGlobal === 'undefined') return null;

  const winInfo = (typeof wx !== 'undefined' && wx.getWindowInfo)
    ? wx.getWindowInfo()
    : (typeof wx !== 'undefined' && wx.getSystemInfoSync)
      ? wx.getSystemInfoSync()
      : { screenWidth: 375, screenHeight: 667, pixelRatio: 2 };

  const screenWidth = winInfo.screenWidth || winInfo.windowWidth || 375;
  const screenHeight = winInfo.screenHeight || winInfo.windowHeight || 667;
  const pixelRatio = Math.min(winInfo.pixelRatio || 2, 2);

  // Compute notch / WeChat capsule safe-area margins so buttons never overlap system UI
  let safeTop = (winInfo.statusBarHeight || 24) + 12;
  let safeBottom = 16;
  let capsuleRect = null;
  try {
    if (typeof wx !== 'undefined' && wx.getMenuButtonBoundingClientRect) {
      const rect = wx.getMenuButtonBoundingClientRect();
      if (rect && rect.top > 0) {
        capsuleRect = rect;
        safeTop = Math.max(safeTop, rect.top);
      }
    }
    if (winInfo.safeArea && winInfo.safeArea.bottom) {
      safeBottom = Math.max(12, screenHeight - winInfo.safeArea.bottom + 6);
    }
  } catch (e) {}

  if (!GameGlobal.canvas && typeof wx !== 'undefined' && wx.createCanvas) {
    GameGlobal.canvas = wx.createCanvas();
  }
  const mainCanvas = GameGlobal.canvas;
  if (mainCanvas) {
    mainCanvas.width = Math.round(screenWidth * pixelRatio);
    mainCanvas.height = Math.round(screenHeight * pixelRatio);
    if (!mainCanvas.style) {
      mainCanvas.style = { width: `${screenWidth}px`, height: `${screenHeight}px` };
    }
    if (!mainCanvas.addEventListener) mainCanvas.addEventListener = noop;
    if (!mainCanvas.removeEventListener) mainCanvas.removeEventListener = noop;
  }

  const fakeDoc = {
    createElement(tag) {
      const lower = String(tag).toLowerCase();
      if (lower === 'canvas' && typeof wx !== 'undefined' && wx.createCanvas) {
        const c = wx.createCanvas();
        if (!c.style) c.style = {};
        if (!c.addEventListener) c.addEventListener = noop;
        if (!c.removeEventListener) c.removeEventListener = noop;
        return c;
      }
      if (lower === 'img' && typeof wx !== 'undefined' && wx.createImage) {
        return wx.createImage();
      }
      return { style: {}, addEventListener: noop, removeEventListener: noop };
    },
    createElementNS(_ns, tag) {
      return this.createElement(tag);
    },
    body: { appendChild: noop, removeChild: noop },
    addEventListener: noop,
    removeEventListener: noop,
  };

  if (typeof GameGlobal.document === 'undefined') {
    GameGlobal.document = fakeDoc;
  }
  if (typeof GameGlobal.window === 'undefined') {
    GameGlobal.window = GameGlobal;
  }
  const win = GameGlobal.window;
  win.innerWidth = screenWidth;
  win.innerHeight = screenHeight;
  win.devicePixelRatio = pixelRatio;
  if (!win.addEventListener) win.addEventListener = noop;
  if (!win.removeEventListener) win.removeEventListener = noop;
  if (!win.document) win.document = fakeDoc;
  if (!win.navigator) {
    win.navigator = { userAgent: 'WeChatMiniGame', platform: 'WeChat' };
  }
  if (!win.performance) {
    win.performance = { now: () => Date.now() };
  }
  if (!GameGlobal.performance) {
    GameGlobal.performance = win.performance;
  }
  if (!win.requestAnimationFrame && GameGlobal.requestAnimationFrame) {
    win.requestAnimationFrame = GameGlobal.requestAnimationFrame;
  }
  if (typeof GameGlobal.HTMLCanvasElement === 'undefined') {
    GameGlobal.HTMLCanvasElement = mainCanvas ? mainCanvas.constructor : Function;
  }
  if (typeof GameGlobal.HTMLImageElement === 'undefined' && typeof wx !== 'undefined' && wx.createImage) {
    const tmpImg = wx.createImage();
    GameGlobal.HTMLImageElement = tmpImg.constructor;
  }

  // Expose top-level globals for Three.js UMD bundle
  if (typeof globalThis !== 'undefined') {
    if (!globalThis.window) globalThis.window = win;
    if (!globalThis.document) globalThis.document = fakeDoc;
    if (!globalThis.self) globalThis.self = win;
  }

  return {
    canvas: mainCanvas,
    screenWidth,
    screenHeight,
    pixelRatio,
    safeTop,
    safeBottom,
    capsuleRect,
  };
}

export const weappEnv = initWeappAdapter();
