// Centralized WeChat Mini Game release, filing & review compliance configuration.
// Before uploading for formal WeChat review, fill in your filing/copyright info and Traffic Master adUnitIds below.

export const RELEASE_CONFIG = {
  appName: '跑了个圈',
  version: '1.0.0',
  ageRating: '8+',
  // 取得著作权登记号 / ICP 备案号后填入下方字段，首页合规底栏将自动拼装展示
  copyrightHolder: '', // 示例：'著作权人：XXX'
  softCopyrightNo: '', // 示例：'软著登字第XXXXXXXX号'
  icpFilingNo: '', // 示例：'粤ICP备XXXXXXXX号-XX'

  // Fill real WeChat Traffic Master adUnitIds here when approved
  adUnitIds: {
    rewardedVideo: '',
    interstitial: '',
  },
  // DevTools/trial automatically mock rewarded video if adUnitId is empty.
  // In formal 'release' envVersion without adUnitId, falls back safely with a friendly message.
  allowDevMockAd: true,

  // 《健康游戏忠告》完整规范文案（微信小游戏首屏必备）
  healthNoticeTitle: '健康游戏忠告',
  healthNoticeLine1: '抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。',
  healthNoticeLine2: '适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。',

  // 中国音数协《网络游戏适龄提示》8+ 规范说明
  ageAdvisoryTitle: '适龄提示说明',
  ageAdvisorySubtitle: '依据中国音数协《网络游戏适龄提示》标准',
  ageAdvisoryLines: [
    '1. 本游戏是一款休闲益智类 3D 空间记忆与绘线小游戏，适用于年满 8 周岁及以上的用户，建议未成年人在家长监护下使用游戏产品。',
    '2. 本游戏采用明亮复古的 16-bit 像素沙地风格，核心玩法为记忆轨迹并控制载具盲开复现图形，画面清新友好，不含血腥暴力、恐怖惊悚及不良诱导内容。',
    '3. 本游戏不设真实货币充值付费与现金兑奖，不含陌生人聊天、语音或公开竞技社交功能；所有载具、车辙与拖尾特效均可通过正常闯关、签到或自愿观看激励视频获取。',
    '4. 游戏进度仅保存在当前设备本地。请合理安排娱乐时间，保护视力，做到适度游戏、健康生活。',
  ],

  // 隐私保护与合规说明（首页底栏与系统设置随时可查，无需阻断式首屏强弹窗）
  privacyTitle: '隐私保护与合规说明',
  privacyLines: [
    '【信息收集说明】本游戏为轻度休闲小游戏，不会主动收集、上传或共享您的微信昵称、头像、手机号、精确地理位置或通讯录等个人敏感信息。',
    '【本地数据存储】游戏仅使用设备本地存储保存您的关卡进度、金币、载具特效收藏、图鉴状态与音效震动偏好。您可随时在「系统设置」中重置游戏进度。',
    '【广告与分享说明】仅当您主动点击观看激励视频或转发分享给好友时，才会调用微信官方组件，并严格遵循微信平台隐私保护规范。',
    '【未成年人保护】本游戏适龄等级为 8+，不含任何真实货币充值付费项目与陌生人社交功能，倡导绿色健康、适度娱乐。',
    '【健康游戏忠告】抵制不良游戏，拒绝盗版游戏。注意自我保护，谨防受骗上当。适度游戏益脑，沉迷游戏伤身。合理安排时间，享受健康生活。',
  ],
};

export function buildFilingFooterLine() {
  const parts = [
    RELEASE_CONFIG.copyrightHolder,
    RELEASE_CONFIG.softCopyrightNo,
    RELEASE_CONFIG.icpFilingNo,
  ].filter(Boolean);
  if (parts.length > 0) return `《${RELEASE_CONFIG.appName}》 · ${parts.join(' · ')}`;
  return `《${RELEASE_CONFIG.appName}》 · 版本 ${RELEASE_CONFIG.version} · 休闲益智 · 不含充值付费与陌生人社交`;
}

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
