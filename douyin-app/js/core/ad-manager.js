// Douyin Interactive Content reward helper (instant clean reward flow, zero wx.* ad dependencies)
class AdManager {
  constructor() {
    this.mockState = null;
  }

  isShowingMock() {
    return false;
  }

  update() {}

  showRewardedVideo() {
    return Promise.resolve({ rewarded: true, unavailable: false });
  }

  maybeShowInterstitial() {
    return false;
  }
}

export const adManager = new AdManager();
