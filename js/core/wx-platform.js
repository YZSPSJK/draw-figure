// WeChat Mini Game native platform compliance & stability guards
// Ported and adapted from save-princess/js/wx-platform.js for 《跑了个圈》

function canUseWx() {
  return typeof wx !== 'undefined' && wx !== null;
}

/**
 * Check for WeChat Mini Game hot updates and prompt politely only when safe
 * (e.g. on Home screen or outside active gameplay).
 */
export function initUpdateManager(canPromptNow) {
  if (!canUseWx() || typeof wx.getUpdateManager !== 'function') return null;
  try {
    const updateManager = wx.getUpdateManager();
    if (!updateManager) return null;
    let updateReady = false;
    let prompted = false;

    const tryPrompt = () => {
      if (!updateReady || prompted) return;
      if (typeof canPromptNow === 'function' && !canPromptNow()) return;
      prompted = true;
      if (typeof wx.showModal === 'function') {
        wx.showModal({
          title: '发现新版本',
          content: '新版本已准备就绪，是否立即重启应用更新？',
          confirmText: '立即更新',
          cancelText: '稍后',
          success: (res) => {
            if (res && res.confirm) {
              if (typeof updateManager.applyUpdate === 'function') {
                updateManager.applyUpdate();
              }
            } else {
              prompted = false;
            }
          },
          fail: () => {
            prompted = false;
          },
        });
      }
    };

    if (typeof updateManager.onUpdateReady === 'function') {
      updateManager.onUpdateReady(() => {
        updateReady = true;
        tryPrompt();
      });
    }
    if (typeof updateManager.onUpdateFailed === 'function') {
      updateManager.onUpdateFailed(() => {});
    }
    return { tryPrompt };
  } catch (e) {
    console.warn('UpdateManager init warning:', e);
    return null;
  }
}

/**
 * Configure preferred 60fps, low-memory cache cleanup hook, and global error resilience.
 */
export function initRuntimeGuards({ onLowMemory, onRuntimeError } = {}) {
  if (!canUseWx()) return;
  try {
    if (typeof wx.setPreferredFramesPerSecond === 'function') {
      wx.setPreferredFramesPerSecond(60);
    }
  } catch (_) {}

  try {
    if (typeof wx.onMemoryWarning === 'function') {
      wx.onMemoryWarning((res) => {
        if (typeof onLowMemory === 'function') onLowMemory(res);
      });
    }
  } catch (_) {}

  try {
    if (typeof wx.onError === 'function') {
      wx.onError((err) => {
        if (typeof onRuntimeError === 'function') onRuntimeError(err);
      });
    }
    if (typeof wx.onUnhandledRejection === 'function') {
      wx.onUnhandledRejection((res) => {
        if (typeof onRuntimeError === 'function') onRuntimeError(res && res.reason);
      });
    }
  } catch (_) {}
}

/**
 * Check whether WeChat official privacy contract modal API is available.
 */
export function canOpenOfficialPrivacyContract() {
  return canUseWx() && typeof wx.openPrivacyContract === 'function';
}

/**
 * Open WeChat's official Mini Program Privacy Protection Contract page when supported.
 */
export function openOfficialPrivacyContract({ onFail } = {}) {
  if (!canOpenOfficialPrivacyContract()) {
    if (typeof onFail === 'function') onFail();
    return false;
  }
  try {
    wx.openPrivacyContract({
      fail: () => {
        if (typeof onFail === 'function') onFail();
      },
    });
    return true;
  } catch (_) {
    if (typeof onFail === 'function') onFail();
    return false;
  }
}
