// Centralized WeChat Mini Game release & compliance configuration.
// Before uploading for formal WeChat review, fill in your Traffic Master adUnitIds below.

export const RELEASE_CONFIG = {
  appName: '跑了个圈',
  version: '1.0.0',
  ageRating: '8+',
  // Fill real WeChat Traffic Master adUnitIds here when approved
  adUnitIds: {
    rewardedVideo: '',
    interstitial: '',
  },
  // DevTools/trial automatically mock rewarded video if adUnitId is empty.
  // In formal 'release' envVersion without adUnitId, falls back safely with a friendly message.
  allowDevMockAd: true,
  healthNoticeLine1: '抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。',
  healthNoticeLine2: '适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。',
  ageAdvisoryTitle: '适龄提示（8+）',
  ageAdvisoryLines: [
    '1. 本游戏是一款休闲益智类 3D 空间记忆与绘线小游戏，',
    '   适用于年满 8 周岁及以上的用户，建议未成年人在家长监护下使用。',
    '2. 本游戏采用明亮经典 16-bit 复古像素沙地风格，画面友好，不含暴力、',
    '   恐怖及不良诱导内容；操作简单，有助于锻炼空间想象与方向感。',
    '3. 本游戏不设真实货币充值与现金兑奖，所有游戏内道具、载具',
    '   及特效均可通过正常游玩、签到或观看自愿激励视频获取。',
  ],
  privacyLines: [
    '欢迎体验《跑了个圈》！我们非常重视您的隐私保护：',
    '• 本游戏仅使用微信本地存储保存您的关卡进度、金币与道具数据；',
    '• 不会主动收集您的手机号、通讯录、精确地理位置等敏感个人信息；',
    '• 当您主动点击分享或观看微信广告时，将遵循微信官方隐私规范。',
    '点击「同意并进入」即表示您已知晓并同意上述说明。',
  ],
};

export function isWeChatReleaseEnv() {
  try {
    if (typeof __wxConfig !== 'undefined' && __wxConfig && __wxConfig.envVersion) {
      return __wxConfig.envVersion === 'release';
    }
    if (typeof wx !== 'undefined' && wx.getAccountInfoSync) {
      const info = wx.getAccountInfoSync();
      return info && info.miniProgram && info.miniProgram.envVersion === 'release';
    }
  } catch (e) {}
  return false;
}
