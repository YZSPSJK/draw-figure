import { ECONOMY_CONFIG } from '../config/game-config';
import { RELEASE_CONFIG, isWeChatReleaseEnv } from '../config/release-config';

class AdManager {
  constructor() {
    this.rewardedAd = null;
    this.interstitialAd = null;
    this.mockState = null; // { title, duration, elapsed, resolve }
    this.sessionStartTs = Date.now();
    this.gamesSinceInterstitial = 0;
    this.initNativeAds();
  }

  initNativeAds() {
    if (typeof wx === 'undefined') return;
    const { rewardedVideo, interstitial } = RELEASE_CONFIG.adUnitIds;
    if (rewardedVideo && wx.createRewardedVideoAd) {
      try {
        this.rewardedAd = wx.createRewardedVideoAd({ adUnitId: rewardedVideo });
        this.rewardedAd.onError((err) => console.warn('RewardedVideoAd error:', err));
      } catch (e) {
        console.warn('Init rewarded ad failed:', e);
      }
    }
    if (interstitial && wx.createInterstitialAd) {
      try {
        this.interstitialAd = wx.createInterstitialAd({ adUnitId: interstitial });
        this.interstitialAd.onError((err) => console.warn('InterstitialAd error:', err));
      } catch (e) {
        console.warn('Init interstitial ad failed:', e);
      }
    }
  }

  isShowingMock() {
    return Boolean(this.mockState);
  }

  canUseDevMock() {
    return RELEASE_CONFIG.allowDevMockAd && !isWeChatReleaseEnv();
  }

  showRewardedVideo(reasonLabel = '奖励视频') {
    if (this.rewardedAd) {
      return new Promise((resolve) => {
        const onClose = (res) => {
          this.rewardedAd.offClose(onClose);
          const completed = !res || res.isEnded;
          resolve({ completed, isMock: false });
        };
        this.rewardedAd.onClose(onClose);
        this.rewardedAd.show().catch(() => {
          this.rewardedAd.load()
            .then(() => this.rewardedAd.show())
            .catch(() => {
              this.rewardedAd.offClose(onClose);
              if (this.canUseDevMock()) {
                this.startMockAd(reasonLabel, resolve);
              } else {
                resolve({ completed: false, isMock: false, failed: true });
              }
            });
        });
      });
    }

    if (this.canUseDevMock()) {
      return new Promise((resolve) => {
        this.startMockAd(reasonLabel, resolve);
      });
    }

    // In release mode before Traffic Master adUnitId is filled, fail gracefully without deadlocking
    return Promise.resolve({ completed: false, isMock: false, unconfigured: true });
  }

  startMockAd(title, resolve) {
    this.mockState = {
      title,
      duration: 2.2,
      elapsed: 0,
      resolve,
    };
  }

  update(dt) {
    if (!this.mockState) return;
    this.mockState.elapsed += dt;
    if (this.mockState.elapsed >= this.mockState.duration) {
      const cb = this.mockState.resolve;
      this.mockState = null;
      cb({ completed: true, isMock: true });
    }
  }

  cancelMockAd() {
    if (!this.mockState) return;
    const cb = this.mockState.resolve;
    this.mockState = null;
    cb({ completed: false, isMock: true });
  }

  maybeShowInterstitial() {
    this.gamesSinceInterstitial += 1;
    const elapsedSec = (Date.now() - this.sessionStartTs) / 1000;
    if (elapsedSec < ECONOMY_CONFIG.INTERSTITIAL_GRACE_SECONDS) return;
    if (this.gamesSinceInterstitial < ECONOMY_CONFIG.INTERSTITIAL_INTERVAL_GAMES) return;
    this.gamesSinceInterstitial = 0;

    if (this.interstitialAd) {
      this.interstitialAd.show().catch(() => {});
    }
  }
}

export const adManager = new AdManager();
