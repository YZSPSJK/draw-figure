(function (tt, dy) {
if (!dy) throw new Error('[dy] 请通过互动内容入口加载此模块');
return function () {
var __douyinInteractBridgeEnv = require("../../dy-web-env.js").env;
(function (__douyinInteractBridgeWin, __douyinInteractBridgeLoadDetail) {
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// detail-V3GUBQXT.js
var detail_V3GUBQXT_exports = {};
__export(detail_V3GUBQXT_exports, {
  createDetail: () => createDetail
});
module.exports = __toCommonJS(detail_V3GUBQXT_exports);
var import_chunk_3G3L42YW = require("../../dy-web-chunks/chunk-3G3L42YW.js");
var AdManager = class {
  constructor() {
    this.mockState = null;
  }
  isShowingMock() {
    return false;
  }
  update() {
  }
  showRewardedVideo() {
    return Promise.resolve({ rewarded: true, unavailable: false });
  }
  maybeShowInterstitial() {
    return false;
  }
};
var adManager = new AdManager();
var MYSTERY_EVENTS = [
  // === Positive Rewards (subtotal = 50) ===
  {
    id: "star_jackpot",
    kind: "reward",
    name: "\u51B2\u661F\u60AC\u8D4F\u5927\u5956",
    shortName: "\u60AC\u8D4F\u5927\u5956",
    icon: "\u{1F3C6}",
    iconKey: "icon_vehicle_ufo_saucer",
    accent: "#FACC15",
    bg: "rgba(146, 64, 14, 0.96)",
    weight: 12,
    desc: "\u4E34\u65F6\u9501\u5B9A\u9AD8\u7A00\u6709\u5927\u5956\uFF0C\u8FBE\u6307\u5B9A\u661F\u7EA7\u901A\u5173\u5E26\u8D70\uFF01"
  },
  {
    id: "ssr_permanent",
    kind: "reward",
    name: "\u6C38\u4E45 SSR \u5927\u5956",
    shortName: "\u6C38\u4E45SSR",
    icon: "\u{1F451}",
    iconKey: "icon_vehicle_ufo_saucer",
    accent: "#FACC15",
    bg: "rgba(120, 53, 15, 0.94)",
    weight: 2,
    desc: "\u76F4\u63A5\u6C38\u4E45\u89E3\u9501\u9650\u5B9A SSR \u5E76\u539F\u5730\u6362\u88C5\uFF01"
  },
  {
    id: "coin_burst",
    kind: "reward",
    name: "\u91D1\u5E01\u7206\u68DA",
    shortName: "\u91D1\u5E01\u96E8",
    icon: "\u{1FA99}",
    iconKey: "icon_coin_lg",
    accent: "#FACC15",
    bg: "rgba(66, 32, 6, 0.90)",
    weight: 10,
    desc: "\u5929\u964D\u60CA\u559C\u91D1\u5E01\uFF01"
  },
  {
    id: "trial_trail",
    kind: "reward",
    name: "\u9650\u5B9A\u8F66\u8F99\u4F53\u9A8C",
    shortName: "\u7279\u6548\u4F53\u9A8C",
    icon: "\u2728",
    iconKey: "icon_trail_rainbow_prism",
    accent: "#F472B6",
    bg: "rgba(88, 28, 135, 0.90)",
    weight: 8,
    desc: "\u9650\u5B9A\u7279\u6548\u539F\u5730\u6362\u88C5\uFF01"
  },
  {
    id: "item_supply",
    kind: "reward",
    name: "\u9053\u5177\u8865\u7ED9\u7BB1",
    shortName: "\u9053\u5177\u8865\u7ED9",
    icon: "\u26A1",
    iconKey: "icon_item_radarPulse",
    accent: "#22D3EE",
    bg: "rgba(8, 51, 68, 0.90)",
    weight: 12,
    desc: "\u968F\u673A\u8865\u7ED9\u5B9E\u7528\u9053\u5177\uFF08\u542B\u900F\u89C6\u8109\u51B2/\u62A4\u76FE\uFF09\uFF01"
  },
  {
    id: "double_coins",
    kind: "reward",
    name: "\u53CC\u500D\u91D1\u5E01",
    shortName: "\u91D1\u5E01\xD72",
    icon: "\u{1F48E}",
    iconKey: "icon_coin_sm",
    accent: "#34D399",
    bg: "rgba(6, 78, 59, 0.90)",
    weight: 6,
    desc: "\u672C\u5C40\u7ED3\u7B97\u91D1\u5E01\u7FFB\u500D\uFF01"
  },
  // === Chaotic Mario-Kart Penalties (subtotal = 50; blockable by Shield item!) ===
  {
    id: "ink_splat",
    kind: "penalty",
    name: "\u58A8\u6C41\u7CCA\u8138",
    shortName: "\u58A8\u6C41\u7CCA\u8138",
    icon: "\u{1F991}",
    iconKey: "icon_event_ink",
    accent: "#C084FC",
    bg: "rgba(46, 16, 101, 0.92)",
    weight: 11,
    duration: 2.9,
    desc: "\u89C6\u7EBF\u88AB\u58A8\u6C41\u7CCA\u4F4F\u4E86\uFF01"
  },
  {
    id: "banana_spin",
    kind: "penalty",
    name: "\u9999\u8549\u76AE\u6253\u6ED1",
    shortName: "\u9999\u8549\u7529\u5C3E",
    icon: "\u{1F34C}",
    iconKey: "icon_event_banana",
    accent: "#FACC15",
    bg: "rgba(113, 63, 18, 0.92)",
    weight: 10,
    duration: 0.72,
    controlPenalty: true,
    desc: "\u8E29\u5230\u9999\u8549\u76AE\uFF01\u65B9\u5411\u7529\u504F\u4E86\uFF01"
  },
  {
    id: "poison_mushroom",
    kind: "penalty",
    name: "\u6BD2\u8611\u83C7\u81F4\u5E7B",
    shortName: "\u64CD\u4F5C\u53CD\u8F6C",
    icon: "\u{1F344}",
    iconKey: "icon_event_mushroom",
    accent: "#A855F7",
    bg: "rgba(59, 7, 100, 0.92)",
    weight: 10,
    duration: 3.2,
    controlPenalty: true,
    desc: "\u5DE6\u53F3\u64CD\u4F5C\u5DF2\u98A0\u5012\uFF01\u7A33\u4F4F\uFF01"
  },
  {
    id: "chili_boost",
    kind: "penalty",
    name: "\u8FA3\u6912\u66B4\u8D70",
    shortName: "\u5931\u63A7\u52A0\u901F",
    icon: "\u{1F336}\uFE0F",
    iconKey: "icon_event_chili",
    accent: "#FB7185",
    bg: "rgba(127, 29, 29, 0.92)",
    weight: 9,
    duration: 2.4,
    desc: "\u8F66\u901F\u66B4\u8D70 1.65\xD7\uFF01\u6293\u7D27\u65B9\u5411\u76D8\uFF01"
  },
  {
    id: "ice_drift",
    kind: "penalty",
    name: "\u51B0\u51BB\u6253\u6ED1",
    shortName: "\u51B0\u9762\u60EF\u6027",
    icon: "\u{1F9CA}",
    iconKey: "icon_event_ice",
    accent: "#38BDF8",
    bg: "rgba(12, 74, 110, 0.92)",
    weight: 10,
    duration: 3.5,
    controlPenalty: true,
    desc: "\u51B0\u9762\u60EF\u6027\u6F02\u79FB\uFF01\u8F6C\u5F2F\u5239\u4E0D\u4F4F\uFF01"
  }
];
var ITEM_SUPPLY_POOL = [
  { itemId: "radarPulse", weight: 28 },
  { itemId: "shield", weight: 28 },
  { itemId: "drone", weight: 16 },
  { itemId: "ghostGuide", weight: 14 },
  { itemId: "wideWheel", weight: 14 }
];
function pickSupplyItemId() {
  let total = 0;
  for (const x of ITEM_SUPPLY_POOL) total += x.weight;
  let r = Math.random() * total;
  for (const x of ITEM_SUPPLY_POOL) {
    r -= x.weight;
    if (r <= 0) return x.itemId;
  }
  return "radarPulse";
}
function rollStarJackpotBounty(storageState) {
  const ownedVehicles = storageState && storageState.ownedVehicles || [];
  const ownedTrails = storageState && storageState.ownedTrails || [];
  const ownedVfx = storageState && storageState.ownedVfx || [];
  const r = Math.random();
  if (r >= 0.84) {
    const highVehicles = import_chunk_3G3L42YW.VEHICLE_CATALOG.filter((v) => v.id !== "desert_kart");
    const unowned = highVehicles.filter((v) => !ownedVehicles.includes(v.id));
    const pool = unowned.length > 0 ? unowned : highVehicles;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return {
      tier: "vehicle",
      kind: "vehicle",
      id: picked.id,
      name: `${picked.name}\uFF08\u6C38\u4E45\u8F7D\u5177\uFF09`,
      shortName: picked.name,
      iconKey: `icon_vehicle_${picked.id}`,
      requiredStars: 3,
      duplicateCoins: 200
    };
  }
  if (r >= 0.52) {
    const highTrails = import_chunk_3G3L42YW.TRAIL_CATALOG.filter((t) => t.id !== "sand_orange").map((t) => ({
      kind: "trail",
      id: t.id,
      name: `${t.name}\uFF08\u6C38\u4E45\u8F66\u8F99\uFF09`,
      shortName: t.name,
      iconKey: `icon_trail_${t.id}`,
      owned: ownedTrails.includes(t.id)
    }));
    const highVfx = import_chunk_3G3L42YW.VFX_CATALOG.filter((v) => v.id !== "vfx_dust").map((v) => ({
      kind: "vfx",
      id: v.id,
      name: `${v.name}\uFF08\u6C38\u4E45\u62D6\u5C3E\uFF09`,
      shortName: v.name,
      iconKey: v.particleKey,
      owned: ownedVfx.includes(v.id)
    }));
    const allEffects = [...highTrails, ...highVfx];
    const unowned = allEffects.filter((e) => !e.owned);
    const pool = unowned.length > 0 ? unowned : allEffects;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    return {
      tier: "effect",
      kind: picked.kind,
      id: picked.id,
      name: picked.name,
      shortName: picked.shortName,
      iconKey: picked.iconKey,
      requiredStars: 2,
      duplicateCoins: 180
    };
  }
  const trials = [
    ...import_chunk_3G3L42YW.TRIAL_DROP_POOL.map((id) => {
      const t = (0, import_chunk_3G3L42YW.getTrailById)(id);
      return {
        tier: "trial",
        kind: "trail_trial",
        id,
        name: `${t.name} \u4F53\u9A8C\u5361\xD72`,
        shortName: `${t.name}\u4F53\u9A8C\xD72`,
        iconKey: `icon_trail_${id}`,
        requiredStars: 1
      };
    }),
    ...import_chunk_3G3L42YW.TRIAL_VFX_DROP_POOL.map((id) => {
      const v = (0, import_chunk_3G3L42YW.getVfxById)(id);
      return {
        tier: "trial",
        kind: "vfx_trial",
        id,
        name: `${v.name} \u4F53\u9A8C\u5361\xD72`,
        shortName: `${v.name}\u4F53\u9A8C\xD72`,
        iconKey: v.particleKey,
        requiredStars: 1
      };
    })
  ];
  return trials[Math.floor(Math.random() * trials.length)];
}
function pickMysteryEvent({
  levelId = 1,
  hasActiveControlPenalty = false,
  hasDoubleCoins = false,
  hasPendingBounty = false,
  eventCount = 999
} = {}) {
  const byId = (id) => MYSTERY_EVENTS.find((ev) => ev.id === id);
  if (eventCount === 1) {
    return Math.random() < 0.55 ? byId("coin_burst") : byId("item_supply");
  }
  if (eventCount >= 2 && eventCount <= 4) {
    const buildupIds = hasDoubleCoins ? ["coin_burst", "item_supply"] : ["coin_burst", "item_supply", "double_coins"];
    if (!hasPendingBounty && eventCount === 3) {
      return byId("star_jackpot") || byId("coin_burst");
    }
    const pool = MYSTERY_EVENTS.filter((ev) => buildupIds.includes(ev.id));
    let total2 = 0;
    for (const ev of pool) total2 += ev.weight;
    let r2 = Math.random() * total2;
    for (const ev of pool) {
      r2 -= ev.weight;
      if (r2 <= 0) return ev;
    }
    return pool[0];
  }
  if (eventCount === 5) {
    return byId("trial_trail") || MYSTERY_EVENTS[3];
  }
  if (eventCount === 10) {
    return byId("ssr_permanent") || MYSTERY_EVENTS[1];
  }
  const allowPenalties = levelId >= 3;
  const penaltyScale = levelId <= 5 ? 0.5 : 1;
  const candidates = MYSTERY_EVENTS.filter((ev) => {
    if (!allowPenalties && ev.kind === "penalty") return false;
    if (hasActiveControlPenalty && ev.controlPenalty) return false;
    if (hasDoubleCoins && ev.id === "double_coins") return false;
    if (hasPendingBounty && ev.id === "star_jackpot") return false;
    return true;
  });
  const effWeight = (ev) => ev.kind === "penalty" ? ev.weight * penaltyScale : ev.weight;
  let total = 0;
  for (const ev of candidates) total += effWeight(ev);
  let r = Math.random() * total;
  for (const ev of candidates) {
    r -= effWeight(ev);
    if (r <= 0) return ev;
  }
  return candidates[0] || MYSTERY_EVENTS[0];
}
var LEVEL_FAIL_TAUNTS = [
  // 一、经典游戏梗 & 致敬向（1–25）
  { id: 1, tone: "classic", ref: "\u8D2A\u5403\u86C7", text: "\u4F60\u4E0D\u662F\u5403\u9971\u4E86\uFF0C\u4F60\u662F\u628A\u81EA\u5DF1\u6491\u6B7B\u4E86\u3002" },
  { id: 2, tone: "classic", ref: "\u9A6C\u529B\u6B27", text: "\u516C\u4E3B\u5728\u522B\u7684\u57CE\u5821\uFF0C\u4F46\u4F60\u7684\u64CD\u4F5C\u5DF2\u7ECF\u8FDB\u68FA\u6750\u4E86\u3002" },
  { id: 3, tone: "classic", ref: "\u9ED1\u9B42", text: "YOU DIED\u2014\u2014\u800C\u4E14\u6B7B\u5F97\u5F88\u6709\u521B\u610F\u3002" },
  { id: 4, tone: "classic", ref: "GTA", text: "WASTED\u3002\u8DEF\u4EBA\u8868\u793A\u521A\u624D\u90A3\u6CE2\u770B\u4E50\u4E86\u3002" },
  { id: 5, tone: "classic", ref: "\u8857\u9738", text: "K.O.\uFF01\u8FDE\u6295\u5E01\u90FD\u6551\u4E0D\u4E86\u8FD9\u5C40\u3002" },
  { id: 6, tone: "classic", ref: "CS", text: "Terrorists Win. \u62C6\u5305\uFF1F\u4F60\u8FDE\u95E8\u90FD\u6CA1\u6478\u5230\u3002" },
  { id: 7, tone: "classic", ref: "\u82F1\u96C4\u8054\u76DF", text: "Defeat\u3002\u5BF9\u9762\u751A\u81F3\u6CA1\u51FA\u5168\u529B\uFF0C\u5EFA\u8BAE\u67E5\u67E5\u6218\u7EE9\u3002" },
  { id: 8, tone: "classic", ref: "Dota", text: "Dire Victory. \u6CC9\u6C34\u6307\u6325\u5B98\u5DF2\u4E0A\u7EBF\u3002" },
  { id: 9, tone: "classic", ref: "\u5B88\u671B\u5148\u950B", text: "Defeat. \u9505\u7ED9\u8C01\uFF1F\u7ED9\u4F60\u7684\u8D70\u4F4D\u3002" },
  { id: 10, tone: "classic", ref: "\u4F20\u9001\u95E8", text: "\u86CB\u7CD5\u662F\u4E2A\u8C0E\u8A00\uFF0C\u4F60\u7684\u64CD\u4F5C\u4E5F\u662F\u3002" },
  { id: 11, tone: "classic", ref: "Undertale", text: "\u2026\u2026\u4F46\u4F60\u6CA1\u80FD\u51B3\u610F\u6D3B\u4E0B\u6765\u3002" },
  { id: 12, tone: "classic", ref: "Cuphead", text: "Knockout! \u4F60\u7684\u8840\u6761\u6BD4\u8106\u76AE\u997C\u5E72\u8FD8\u8584\u3002" },
  { id: 13, tone: "classic", ref: "\u53EA\u72FC", text: "\u6B7B\u3002\u800C\u4E14\u6B7B\u5F97\u6BEB\u4E0D\u62D6\u6CE5\u5E26\u6C34\u3002" },
  { id: 14, tone: "classic", ref: "\u5408\u91D1\u5F39\u5934", text: "Mission Failed. \u522B\u6025\u7740\u7EED\u5E01\uFF0C\u5148\u6B47\u53E3\u6C14\u3002" },
  { id: 15, tone: "classic", ref: "\u9B42\u6597\u7F57", text: "30 \u6761\u547D\u4E5F\u7ECF\u4E0D\u8D77\u4F60\u8FD9\u4E48\u9001\u3002" },
  { id: 16, tone: "classic", ref: "\u5403\u8C46\u4EBA", text: "\u4F60\u4E0D\u662F\u5728\u5403\u8C46\uFF0C\u4F60\u662F\u5728\u7ED9\u5E7D\u7075\u9001\u5916\u5356\u3002" },
  { id: 17, tone: "classic", ref: "\u4FC4\u7F57\u65AF\u65B9\u5757", text: "\u65B9\u5757\u53E0\u6210\u4E86\u901A\u5929\u5854\uFF0C\u53EF\u60DC\u6CA1\u6D88\u6389\u4E00\u884C\u3002" },
  { id: 18, tone: "classic", ref: "Flappy Bird", text: "\u5C31\u5DEE\u4E00\u70B9\u70B9\u2026\u2026\u5176\u5B9E\u5DEE\u5F97\u8FDC\u4E86\u3002" },
  { id: 19, tone: "classic", ref: "Among Us", text: "Defeat. \u5192\u5145\u8005\u6839\u672C\u4E0D\u7528\u6F14\uFF0C\u4F60\u81EA\u5DF1\u5C31\u6DD8\u6C70\u4E86\u81EA\u5DF1\u3002" },
  { id: 20, tone: "classic", ref: "Minecraft", text: "\u4F60\u6389\u8FDB\u4E86\u865A\u7A7A\uFF0C\u987A\u4FBF\u5E26\u8D70\u4E86\u5927\u5BB6\u7684\u671F\u5F85\u3002" },
  { id: 21, tone: "classic", ref: "\u827E\u5C14\u767B\u6CD5\u73AF", text: "\u524D\u65B9\u6709\u5F3A\u654C\uFF0C\u4F46\u4F60\u8FDE\u95E8\u7F1D\u90FD\u6CA1\u770B\u6E05\u3002" },
  { id: 22, tone: "classic", ref: "\u602A\u7269\u730E\u4EBA", text: "\u732B\u8F66\u51FA\u52A8\uFF01\u827E\u9732\u732B\u5DF2\u7ECF\u4E60\u60EF\u6361\u4F60\u4E86\u3002" },
  { id: 23, tone: "classic", ref: "\u7D22\u5C3C\u514B", text: "\u6CA1\u73AF\u4E86\uFF0C\u4E5F\u6CA1\u9762\u5B50\u4E86\u3002" },
  { id: 24, tone: "classic", ref: "\u751F\u5316\u5371\u673A", text: "You are dead. \u4E27\u5C38\u90FD\u72B9\u8C6B\u8981\u4E0D\u8981\u4E0B\u53E3\u3002" },
  { id: 25, tone: "classic", ref: "\u585E\u5C14\u8FBE", text: "\u8FD9\u4E0D\u662F\u52C7\u8005\u7684\u8BD5\u70BC\uFF0C\u8FD9\u662F\u559C\u5267\u4E13\u573A\u3002" },
  // 二、竞速 / 漂移 / 车库向（26–45）
  { id: 26, tone: "racing", text: "\u6F02\u79FB\u6F02\u51FA\u4E86\u94F6\u6CB3\u7CFB\uFF0C\u53EF\u60DC\u8D5B\u9053\u8FD8\u5728\u5730\u7403\u3002" },
  { id: 27, tone: "racing", text: "\u5239\u8F66\u8E29\u7A7F\u4E86\u5E95\u677F\uFF0C\u5F2F\u9053\u8FD8\u662F\u6CA1\u8FC7\u53BB\u3002" },
  { id: 28, tone: "racing", text: "\u6C2E\u6C14\u70E7\u5F97\u633A\u54CD\uFF0C\u8F66\u5934\u6307\u7740\u7A7A\u6C14\u3002" },
  { id: 29, tone: "racing", text: "\u8F6E\u80CE\u6293\u5730\u529B\u4E3A\u96F6\uFF0C\u5168\u9760\u4FE1\u5FF5\u5728\u6469\u64E6\u3002" },
  { id: 30, tone: "racing", text: "\u522B\u602A\u8F66\u5382\u8C03\u6821\uFF0C\u8FD9\u8F66\u51FA\u5382\u65F6\u6CA1\u7B97\u8FC7\u4F60\u7684\u624B\u901F\u3002" },
  { id: 31, tone: "racing", text: "\u521A\u521A\u90A3\u4E2A\u5F2F\uFF0C\u62A4\u680F\u66FF\u4F60\u627F\u53D7\u4E86\u592A\u591A\u3002" },
  { id: 32, tone: "racing", text: "\u5E7D\u7075\u8F66\u90FD\u770B\u50BB\u4E86\uFF1A\u8FD9\u8DEF\u7EBF\u6211\u771F\u5B66\u4E0D\u6765\u3002" },
  { id: 33, tone: "racing", text: "\u5C3E\u706F\u5F88\u5E05\uFF0C\u53EF\u60DC\u53EA\u6709\u5BF9\u624B\u80FD\u770B\u89C1\u3002" },
  { id: 34, tone: "racing", text: "\u649E\u5899\u7B97\u4EC0\u4E48\u6218\u672F\uFF1F\u53EB\u201C\u7269\u7406\u51CF\u901F\u201D\u3002" },
  { id: 35, tone: "racing", text: "\u8D77\u6B65\u50CF\u706B\u7BAD\uFF0C\u8FC7\u5F2F\u50CF\u9668\u77F3\u3002" },
  { id: 36, tone: "racing", text: "\u6C99\u5730\u6CA1\u9677\u8FDB\u53BB\uFF0C\u4F60\u7684\u5FC3\u6001\u5148\u9677\u8FDB\u53BB\u4E86\u3002" },
  { id: 37, tone: "racing", text: "\u606D\u559C\u89E3\u9501\u6210\u5C31\uFF1A\u53CD\u5411\u9886\u8DD1\u3002" },
  { id: 38, tone: "racing", text: "\u5BFC\u822A\uFF1A\u524D\u65B9 50 \u7C73\u8BF7\u6389\u5934\u3002\u4F60\uFF1A\u76F4\u63A5\u98DE\u8FC7\u53BB\u3002" },
  { id: 39, tone: "racing", text: "\u673A\u68B0\u5E08\u8FDE\u591C\u6539\u56FE\u7EB8\uFF1A\u628A\u65B9\u5411\u76D8\u710A\u6B7B\u5427\u3002" },
  { id: 40, tone: "racing", text: "\u7A7A\u6C14\u52A8\u529B\u5B66\uFF1A\u6211\u5C3D\u529B\u4E86\uFF0C\u4F46\u9A7E\u9A76\u5458\u4E0D\u914D\u5408\u3002" },
  { id: 41, tone: "racing", text: "\u522B\u4EBA\u7684\u538B\u5F2F\u53EB\u5E05\uFF0C\u4F60\u7684\u538B\u5F2F\u53EB\u8EBA\u5E73\u3002" },
  { id: 42, tone: "racing", text: "\u8FDE\u7EED\u4E09\u6B21\u540C\u6B3E\u7FFB\u8F66\uFF0C\u5EFA\u8BAE\u7533\u8BF7\u5409\u5C3C\u65AF\u3002" },
  { id: 43, tone: "racing", text: "\u7EC8\u70B9\u7EBF\u5728\u62DB\u624B\uFF0C\u4F46\u4F60\u9009\u62E9\u4E86\u539F\u5730\u7ED3\u62DC\u3002" },
  { id: 44, tone: "racing", text: "\u6C2E\u6C14\u52A0\u901F\u6CA1\u95EE\u9898\uFF0C\u95EE\u9898\u662F\u4F60\u6309\u9519\u952E\u4E86\u3002" },
  { id: 45, tone: "racing", text: "\u8F66\u635F 100%\uFF0C\u989C\u9762 -999%\u3002" },
  // 三、毒舌短句 & 结算弹窗向（46–70）
  { id: 46, tone: "roast", text: "\u83DC\u5F97\u5F88\u6709\u8282\u594F\u611F\u3002" },
  { id: 47, tone: "roast", text: "\u8FD9\u4E00\u5C40\uFF0C\u8F93\u5F97\u76F8\u5F53\u4E1D\u6ED1\u3002" },
  { id: 48, tone: "roast", text: "\u5EFA\u8BAE\u628A\u201C\u91CD\u8BD5\u201D\u6539\u6210\u201C\u53CD\u601D\u201D\u3002" },
  { id: 49, tone: "roast", text: "\u8840\u538B\u62C9\u6EE1\uFF0C\u80DC\u7387\u4E3A\u96F6\u3002" },
  { id: 50, tone: "roast", text: "\u4F18\u96C5\uFF0C\u592A\u4F18\u96C5\u5730\u66B4\u6BD9\u4E86\u3002" },
  { id: 51, tone: "roast", text: "\u7CFB\u7EDF\u6B63\u5728\u6000\u7591\u4F60\u662F\u4E0D\u662F\u5728\u6F14\u3002" },
  { id: 52, tone: "roast", text: "\u522B\u6C14\u9981\uFF0C\u4E0B\u6B21\u8FD8\u80FD\u8F93\u5F97\u66F4\u5FEB\u3002" },
  { id: 53, tone: "roast", text: "\u4F60\u7684\u64CD\u4F5C\uFF0C\u6253\u7834\u4E86\u7269\u7406\u4E0E\u5E38\u8BC6\u3002" },
  { id: 54, tone: "roast", text: "\u79BB\u80DC\u5229\u53EA\u5DEE\u4E00\u4E2A\u4F60\u3002" },
  { id: 55, tone: "roast", text: "\u8FD9\u6CE2\u5C5E\u4E8E\u53CD\u5411 CARRY\u3002" },
  { id: 56, tone: "roast", text: "\u590D\u6D3B\u5E01\uFF1A\u6211\u5EFA\u8BAE\u4F60\u7701\u7740\u70B9\u3002" },
  { id: 57, tone: "roast", text: "\u5C4F\u5E55\u90FD\u66FF\u4F60\u634F\u4E86\u4E00\u628A\u6C57\uFF0C\u7ED3\u679C\u8FD8\u662F\u788E\u4E86\u3002" },
  { id: 58, tone: "roast", text: "\u606D\u559C\uFF0C\u6210\u529F\u907F\u5F00\u4E86\u6240\u6709\u6B63\u786E\u9009\u9879\u3002" },
  { id: 59, tone: "roast", text: "\u521A\u624D\u90A3\u4E00\u4E0B\uFF0C\u8FDE AI \u90FD\u7B97\u4E0D\u51FA\u6765\u3002" },
  { id: 60, tone: "roast", text: "\u6218\u672F\u6027\u64A4\u9000\uFF1F\u4E0D\uFF0C\u662F\u6218\u7565\u6027\u8EBA\u5012\u3002" },
  { id: 61, tone: "roast", text: "\u6570\u503C\u6CA1\u95EE\u9898\uFF0C\u624B\u611F\u4E5F\u6CA1\u95EE\u9898\uFF0C\u4EBA\u6709\u70B9\u95EE\u9898\u3002" },
  { id: 62, tone: "roast", text: "\u4F60\u7684\u53CD\u5E94\u901F\u5EA6\uFF0C\u9002\u5408\u73A9\u56DE\u5408\u5236\u770B\u620F\u3002" },
  { id: 63, tone: "roast", text: "\u7ED3\u7B97\u753B\u9762\uFF1A\u6C89\u9ED8\u662F\u6700\u597D\u7684\u5632\u8BBD\u3002" },
  { id: 64, tone: "roast", text: "\u8FD9\u4E00\u5957\u8FDE\u62DB\uFF0C\u6253\u51FA\u4E86\u201C\u518D\u89C1\u201D\u4E8C\u5B57\u3002" },
  { id: 65, tone: "roast", text: "\u522B\u9A82\u961F\u53CB\u4E86\uFF0C\u4ECA\u5929\u6CA1\u6709\u961F\u53CB\u3002" },
  { id: 66, tone: "roast", text: "\u8F93\u5F97\u5982\u6B64\u5F7B\u5E95\uFF0C\u4E5F\u7B97\u4E00\u79CD\u5929\u8D4B\u3002" },
  { id: 67, tone: "roast", text: "\u8FDB\u5EA6\u6761\u8D70\u5230 99%\uFF0C\u7136\u540E\u7ED9\u4F60\u8BB2\u4E86\u4E2A\u7B11\u8BDD\u3002" },
  { id: 68, tone: "roast", text: "\u770B\u6765\u4ECA\u5929\u6C34\u9006\u7684\u4E0D\u53EA\u662F\u8FD0\u6C14\u3002" },
  { id: 69, tone: "roast", text: "\u5EFA\u8BAE\u5F00\u542F\u201C\u81EA\u52A8\u6258\u7BA1\u201D\uFF0C\u867D\u7136\u4E5F\u4E0D\u4E00\u5B9A\u8D62\u3002" },
  { id: 70, tone: "roast", text: "\u5931\u8D25\u5E76\u4E0D\u53EF\u6015\uFF0C\u53EF\u6015\u7684\u662F\u91CD\u6765\u4E00\u904D\u8FD8\u4E00\u6837\u3002" },
  // 五、阴阳怪气 & 暖心刀子向（86–100）
  { id: 86, tone: "knife", text: "\u6CA1\u5173\u7CFB\uFF0C\u91CD\u5728\u53C2\u4E0E\uFF0C\u867D\u7136\u53C2\u4E0E\u611F\u4E5F\u5F88\u5F31\u3002" },
  { id: 87, tone: "knife", text: "\u8FD9\u4E00\u628A\u5F53\u7ED9\u65B0\u624B\u6751\u505A\u8D21\u732E\u4E86\u3002" },
  { id: 88, tone: "knife", text: "\u4F60\u7684\u52C7\u6C14\u53EF\u5609\uFF0C\u4F46\u6D3B\u8DEF\u4E3A\u96F6\u3002" },
  { id: 89, tone: "knife", text: "\u5DEE\u4E00\u70B9\u5C31\u8D62\u4E86\uFF0C\u53EA\u5DEE\u51E0\u767E\u4E2A\u64CD\u4F5C\u3002" },
  { id: 90, tone: "knife", text: "\u611F\u8C22\u4F60\u4E3A\u672C\u5C40\u8D21\u732E\u4E86\u7CBE\u5F69\u96C6\u9526\u3002" },
  { id: 91, tone: "knife", text: "\u522B\u7070\u5FC3\uFF0C\u81F3\u5C11\u4F60\u6B7B\u5F97\u5F88\u6807\u51C6\u3002" },
  { id: 92, tone: "knife", text: "\u770B\u6765\u8FD9\u5173\u7684\u8BBE\u8BA1\u5E08\u5F88\u4E86\u89E3\u4F60\u3002" },
  { id: 93, tone: "knife", text: "\u8F93\u8D62\u4E43\u5175\u5BB6\u5E38\u4E8B\uFF0C\u4F46\u4F60\u8FD9\u5C5E\u4E8E\u6295\u964D\u3002" },
  { id: 94, tone: "knife", text: "\u7A33\u4F4F\uFF0C\u6211\u4EEC\u80FD\u8D62\u2014\u2014\u4E0B\u8F88\u5B50\u3002" },
  { id: 95, tone: "knife", text: "\u5DF2\u7ECF\u5E2E\u4F60\u628A\u201C\u518D\u6765\u4E00\u5C40\u201D\u64E6\u4EAE\u4E86\u3002" },
  { id: 96, tone: "knife", text: "\u8FD9\u4E00\u523B\uFF0C\u65F6\u95F4\u4EFF\u4F5B\u4E3A\u4F60\u9759\u6B62\uFF0C\u7136\u540E\u5632\u7B11\u4E86\u4F60\u3002" },
  { id: 97, tone: "knife", text: "\u4F60\u7684\u575A\u6301\uFF0C\u611F\u52A8\u4E86\u6240\u6709\u770B\u620F\u7684 NPC\u3002" },
  { id: 98, tone: "knife", text: "\u80DC\u8D25\u5175\u5BB6\u5E38\u4E8B\uFF0C\u83DC\u662F\u539F\u7F6A\u3002" },
  { id: 99, tone: "knife", text: "\u5173\u6389\u6E38\u620F\u5427\uFF0C\u5916\u9762\u98CE\u633A\u5927\u7684\u3002" },
  { id: 100, tone: "knife", text: "\u597D\u4E86\uFF0C\u7B11\u5B8C\u4E86\uFF0C\u73B0\u5728\u53EF\u4EE5\u70B9\u201C\u91CD\u65B0\u5F00\u59CB\u201D\u4E86\u3002" }
];
var LOTTERY_TAUNTS = [
  { id: 71, tone: "gacha", text: "\u6982\u7387\u5B66\u518D\u6B21\u5411\u4F60\u8BC1\u660E\uFF1A\u975E\u914B\u4E0D\u662F\u7384\u5B66\u3002" },
  { id: 72, tone: "gacha", text: "\u91D1\u5149\u6CA1\u6765\uFF0C\u9ED1\u5C4F\u5148\u5230\u4E86\u3002" },
  { id: 73, tone: "gacha", text: "\u673A\u53F0\u5DF2\u8FDB\u5165\u8282\u80FD\u6A21\u5F0F\uFF1A\u53CD\u6B63\u4F60\u4E5F\u6253\u4E0D\u7A7F\u3002" },
  { id: 74, tone: "gacha", text: "\u7B97\u529B\u5DF2\u8017\u5C3D\uFF0C\u5EFA\u8BAE\u7ED9\u5927\u8111\u5145\u4E2A\u7535\u3002" },
  { id: 75, tone: "gacha", text: "\u4FE1\u53F7\u4E22\u5931\uFF0C\u5C31\u50CF\u4F60\u521A\u624D\u7684\u8D70\u4F4D\u3002" },
  { id: 76, tone: "gacha", text: "\u68C0\u6D4B\u5230\u5F02\u5E38\u64CD\u4F5C\uFF0C\u5DF2\u81EA\u52A8\u5224\u5B9A\u4E3A\u6574\u6D3B\u3002" },
  { id: 77, tone: "gacha", text: "\u6295\u5E01\u53E3\u8868\u793A\uFF1A\u4E0B\u6B21\u80FD\u4E0D\u80FD\u6362\u4E2A\u4EBA\uFF1F" },
  { id: 78, tone: "gacha", text: "\u4FDD\u5E95\u8FD8\u6709 90 \u62BD\uFF0C\u5FC3\u6001\u5DF2\u7ECF 0 \u8840\u3002" },
  { id: 79, tone: "gacha", text: "\u9713\u8679\u706F\u95EA\u5F97\u518D\u4EAE\uFF0C\u4E5F\u7167\u4E0D\u4EAE\u8FD9\u5C40\u7ED3\u7B97\u3002" },
  { id: 80, tone: "gacha", text: "\u6B22\u8FCE\u6765\u5230\u8D5B\u535A\u6BA1\u4EEA\u9986\uFF0C\u672C\u6B21\u670D\u52A1\u514D\u8D39\u3002" },
  { id: 81, tone: "gacha", text: "\u5E27\u7387\u5F88\u7A33\uFF0C\u4F46\u4F60\u7684\u8111\u5B50\u6389\u5E27\u4E86\u3002" },
  { id: 82, tone: "gacha", text: "\u89E6\u53D1\u9690\u85CF\u7ED3\u5C40\uFF1A\u539F\u5730\u7206\u70B8\u3002" },
  { id: 83, tone: "gacha", text: "\u7535\u91CF 1%\uFF0C\u64CD\u4F5C -100%\u3002" },
  { id: 84, tone: "gacha", text: "\u968F\u673A\u6570\u751F\u6210\u5668\u7B11\u51FA\u4E86\u58F0\u3002" },
  { id: 85, tone: "gacha", text: "\u7ED3\u7B97\u6821\u9A8C\u901A\u8FC7\uFF1A\u786E\u8BA4\u662F\u771F\u83DC\u3002" }
];
var LEVEL_WIN_TAUNTS = [
  // 一、经典游戏梗 & 致敬向（1–20）
  { id: 101, tone: "classic", ref: "\u9A6C\u529B\u6B27", text: "THANK YOU MARIO! \u8FD9\u6B21\u516C\u4E3B\u771F\u7684\u5728\u57CE\u5821\u91CC\u7B49\u4F60\u4E86\u3002" },
  { id: 102, tone: "classic", ref: "\u9ED1\u9B42", text: "VICTORY ACHIEVED\u2014\u2014\u4F20\u706B\u6210\u529F\uFF0C\u987A\u4FBF\u628A\u5BF9\u9762\u4E5F\u70E7\u4E86\u3002" },
  { id: 103, tone: "classic", ref: "GTA", text: "MISSION PASSED! RESPECT +999\u3002" },
  { id: 104, tone: "classic", ref: "\u8857\u9738", text: "PERFECT! \u8FDE\u5BF9\u624B\u7684\u8840\u6761\u90FD\u6CA1\u6765\u5F97\u53CA\u53CD\u5E94\u3002" },
  { id: 105, tone: "classic", ref: "CS", text: "Counter-Terrorists Win. \u6B8B\u5C40\u4E00\u6253\u4E94\uFF0C\u5168\u573A\u9E26\u96C0\u65E0\u58F0\u3002" },
  { id: 106, tone: "classic", ref: "\u82F1\u96C4\u8054\u76DF", text: "Victory\uFF01\u6C34\u6676\u70B8\u4E86\uFF0C\u5BF9\u9762\u5DF2\u7ECF\u5728\u627E\u6218\u72AF\u4E86\u3002" },
  { id: 107, tone: "classic", ref: "Dota", text: "Radiant Victory. \u606D\u559C\u4F60\uFF0C\u6210\u529F\u628A\u5BF9\u9762\u6253\u6210\u4E86\u4EBA\u673A\u3002" },
  { id: 108, tone: "classic", ref: "\u5B88\u671B\u5148\u950B", text: "Play of the Game\uFF01\u5168\u573A\u6700\u4F73\uFF0C\u4E0D\u63A5\u53D7\u53CD\u9A73\u3002" },
  { id: 109, tone: "classic", ref: "\u4F20\u9001\u95E8", text: "\u6D4B\u8BD5\u5B8C\u6210\uFF01\u8FD9\u6B21\u86CB\u7CD5\u662F\u771F\u7684\u3002" },
  { id: 110, tone: "classic", ref: "\u53EA\u72FC", text: "\u5FCD\u6740\uFF01\u72B9\u8C6B\u5C31\u4F1A\u8D25\u5317\uFF0C\u800C\u4F60\u5FEB\u5F97\u50CF\u95EA\u7535\u3002" },
  { id: 111, tone: "classic", ref: "\u5408\u91D1\u5F39\u5934", text: "Mission Complete! \u4E00\u5E01\u901A\u5173\uFF0C\u8857\u673A\u5385\u8001\u677F\u8138\u90FD\u7EFF\u4E86\u3002" },
  { id: 112, tone: "classic", ref: "\u9B42\u6597\u7F57", text: "\u6CA1\u7528 30 \u6761\u547D\u79D8\u7C4D\uFF0C\u7EAF\u9760\u5B9E\u529B\u5E73\u63A8\u3002" },
  { id: 113, tone: "classic", ref: "\u5403\u8C46\u4EBA", text: "\u6E05\u573A\u5B8C\u6BD5\uFF0C\u5E7D\u7075\u73B0\u5728\u89C1\u4E86\u4F60\u7ED5\u9053\u8D70\u3002" },
  { id: 114, tone: "classic", ref: "\u4FC4\u7F57\u65AF\u65B9\u5757", text: "\u56DB\u8FDE\u6D88\uFF01\u5F3A\u8FEB\u75C7\u60A3\u8005\u6B64\u523B\u539F\u5730\u5347\u5929\u3002" },
  { id: 115, tone: "classic", ref: "Among Us", text: "Victory\uFF01\u5168\u7968\u6295\u51FA\u5192\u5145\u8005\uFF0C\u4FA6\u63A2\u5927\u5E08\u5C31\u662F\u4F60\u3002" },
  { id: 116, tone: "classic", ref: "Minecraft", text: "\u5C60\u9F99\u6210\u529F\uFF01\u672B\u5F71\u9F99\u6389\u4E86\u6EE1\u5730\u7ECF\u9A8C\u7403\u3002" },
  { id: 117, tone: "classic", ref: "\u827E\u5C14\u767B\u6CD5\u73AF", text: "GOD SLAIN. \u892A\u8272\u8005\uFF0C\u8BF7\u767B\u4E0A\u738B\u5EA7\u3002" },
  { id: 118, tone: "classic", ref: "\u602A\u7269\u730E\u4EBA", text: "\u76EE\u6807\u8BA8\u4F10\u6210\u529F\uFF01\u827E\u9732\u732B\u5DF2\u7ECF\u51C6\u5907\u597D\u70E4\u8089\u4E86\u3002" },
  { id: 119, tone: "classic", ref: "\u751F\u5316\u5371\u673A", text: "Mission Accomplished. \u8FD9\u6B21\u8FDE\u66B4\u541B\u90FD\u62E6\u4E0D\u4F4F\u4F60\u3002" },
  { id: 120, tone: "classic", ref: "\u585E\u5C14\u8FBE", text: "\u4F60\u4E3E\u8D77\u4E86\u5927\u5E08\u4E4B\u5251\uFF0C\u5E76\u987A\u624B\u6572\u788E\u4E86\u6CBF\u9014\u6240\u6709\u7F50\u5B50\u3002" },
  // 三、竞速 / 爽感 / 嚣张吐槽向（31–50）
  { id: 131, tone: "racing", text: "\u5C3E\u706F\u90FD\u6CA1\u8BA9\u5BF9\u624B\u770B\u6E05\uFF0C\u8FD9\u5C31\u53EB\u964D\u7EF4\u6253\u51FB\u3002" },
  { id: 132, tone: "racing", text: "\u6F02\u79FB\u8F68\u8FF9\u5E05\u5230\u72AF\u89C4\uFF0C\u5EFA\u8BAE\u76F4\u63A5\u88F1\u8D77\u6765\u6302\u5728\u8F66\u5E93\u91CC\u3002" },
  { id: 133, tone: "racing", text: "\u6C2E\u6C14\u8FD8\u6CA1\u70E7\u5B8C\uFF0C\u7EC8\u70B9\u7EBF\u5C31\u5DF2\u7ECF\u5728\u811A\u4E0B\u4E86\u3002" },
  { id: 134, tone: "racing", text: "\u5E7D\u7075\u8F66\u8868\u793A\uFF1A\u8FD9\u628A\u8DDF\u4E0D\u4E0A\uFF0C\u6211\u5148\u56DE\u670D\u52A1\u5668\u6B47\u7740\u4E86\u3002" },
  { id: 135, tone: "racing", text: "\u606D\u559C\u89E3\u9501\u65B0\u6210\u5C31\uFF1A\u5728\u6C99\u5730\u91CC\u5F00\u51FA\u4E86\u98DE\u673A\u7684\u901F\u5EA6\u3002" },
  { id: 136, tone: "racing", text: "\u62A4\u680F\u4ECA\u5929\u5931\u4E1A\u4E86\uFF0C\u56E0\u4E3A\u4F60\u4E00\u6B21\u90FD\u6CA1\u78B0\u5B83\u3002" },
  { id: 137, tone: "racing", text: "\u8D77\u6B65\u9886\u5148\uFF0C\u8FC7\u5F2F\u6269\u5927\uFF0C\u51B2\u7EBF\u76F4\u63A5\u6253\u5361\u4E0B\u73ED\u3002" },
  { id: 138, tone: "racing", text: "\u8FD9\u6CE2\u64CD\u4F5C\uFF0C\u4E1D\u6ED1\u5F97\u50CF\u662F\u5F00\u4E86\u7269\u7406\u5916\u6302\u3002" },
  { id: 139, tone: "racing", text: "\u8D62\u4E86\uFF0C\u800C\u4E14\u8D62\u5F97\u6BEB\u65E0\u60AC\u5FF5\uFF0C\u8FDE\u7CFB\u7EDF\u90FD\u61D2\u5F97\u505A\u96C6\u9526\u4E86\u3002" },
  { id: 140, tone: "racing", text: "\u5EFA\u8BAE\u5BF9\u9762\u628A\u201C\u91CD\u8BD5\u201D\u6539\u6210\u201C\u89C2\u6469\u5B66\u4E60\u201D\u3002" },
  { id: 141, tone: "racing", text: "\u624B\u901F\u62C9\u6EE1\uFF0C\u5931\u8BEF\u4E3A\u96F6\uFF0C\u8FD9\u5C40\u53EF\u4EE5\u5199\u8FDB\u6559\u79D1\u4E66\u4E86\u3002" },
  { id: 142, tone: "racing", text: "\u88C1\u5224\uFF1A\u5439\u54E8\u7ED3\u675F\u5427\uFF0C\u518D\u6253\u4E0B\u53BB\u5BF9\u9762\u5FC3\u6001\u8981\u5D29\u4E86\u3002" },
  { id: 143, tone: "racing", text: "\u4F18\u96C5\uFF0C\u592A\u4F18\u96C5\u5730\u62FF\u4E0B\u80DC\u5229\u4E86\u3002" },
  { id: 144, tone: "racing", text: "\u6570\u503C\u6CA1\u78BE\u538B\uFF0C\u5168\u9760\u4E00\u624B\u9A9A\u64CD\u4F5C\u5F3A\u884C\u5E26\u98DE\u3002" },
  { id: 145, tone: "racing", text: "\u521A\u624D\u90A3\u6CE2\u6781\u9650\u53CD\u6740\uFF0C\u8FDE AI \u90FD\u770B\u61F5\u4E86\u3002" },
  { id: 146, tone: "racing", text: "\u8D62\u9EBB\u4E86\uFF0C\u4ECA\u5929\u7684\u98CE\u90FD\u5728\u5F80\u4F60\u8FD9\u8FB9\u5439\u3002" },
  { id: 147, tone: "racing", text: "\u7ED3\u7B97\u753B\u9762\uFF1A\u8BF7\u4FDD\u6301\u8FD9\u4E2A\u59FF\u52BF\uFF0C\u63A5\u53D7\u5168\u670D\u4EF0\u671B\u3002" },
  { id: 148, tone: "racing", text: "\u6BEB\u65E0\u6CE2\u6F9C\uFF0C\u5C31\u50CF\u6BCF\u5929\u65E9\u4E0A\u8D77\u6765\u5237\u7259\u4E00\u6837\u7B80\u5355\u3002" },
  { id: 149, tone: "racing", text: "\u522B\u95EE\uFF0C\u95EE\u5C31\u662F\u201C\u57FA\u672C\u64CD\u4F5C\uFF0C\u52FF 6\u201D\u3002" },
  { id: 150, tone: "racing", text: "\u597D\u4E86\uFF0C\u638C\u58F0\u505C\u4E00\u4E0B\uFF0C\u8981\u4E0D\u8981\u8D81\u70ED\u6253\u94C1\u518D\u6765\u4E00\u5C40\uFF1F" }
];
var LOTTERY_WIN_TAUNTS = [
  { id: 121, tone: "gacha_win", text: "\u51FA\u91D1\u4E86\uFF01\u8FD9\u6CE2\u6B27\u6C14\uFF0C\u591F\u4F60\u5439\u4E00\u6574\u4E2A\u7248\u672C\u3002" },
  { id: 122, tone: "gacha_win", text: "\u6982\u7387\u5B66\u5BA3\u5E03\u7834\u4EA7\uFF0C\u4ECA\u5929\u89C4\u5219\u7531\u4F60\u6765\u5B9A\u3002" },
  { id: 123, tone: "gacha_win", text: "\u91D1\u5149\u95EA\u778E\u5C4F\u5E55\uFF0C\u975E\u914B\u5728\u89D2\u843D\u6D41\u4E0B\u4E86\u7FA1\u6155\u7684\u6CEA\u6C34\u3002" },
  { id: 124, tone: "gacha_win", text: "\u4E00\u53D1\u5165\u9B42\uFF01\u5EFA\u8BAE\u7ACB\u523B\u53BB\u4E70\u5F20\u5F69\u7968\uFF0C\u867D\u7136\u53EF\u80FD\u7528\u5B8C\u8FD0\u6C14\u4E86\u3002" },
  { id: 125, tone: "gacha_win", text: "\u4EC0\u4E48\u53EB\u4FDD\u5E95\uFF1F\u4F60\u7684\u5B57\u5178\u91CC\u53EA\u6709\u201C\u63D0\u524D\u51FA\u8D27\u201D\u3002" },
  { id: 126, tone: "gacha_win", text: "\u968F\u673A\u6570\u751F\u6210\u5668\uFF1A\u522B\u6253\u4E86\u522B\u6253\u4E86\uFF0C\u7ED9\u4F60\u53D1 SSR \u8FD8\u4E0D\u884C\u5417\uFF01" },
  { id: 127, tone: "gacha_win", text: "\u6B27\u7687\u9A7E\u5230\uFF0C\u5168\u573A\u81EA\u52A8\u9759\u97F3 3 \u79D2\u4EE5\u793A\u656C\u610F\u3002" },
  { id: 128, tone: "gacha_win", text: "\u5341\u8FDE\u53CC\u9EC4\u86CB\uFF0C\u7CFB\u7EDF\u6B63\u5728\u7D27\u6025\u6838\u67E5\u4F60\u662F\u4E0D\u662F\u5185\u90E8\u4EBA\u5458\u3002" },
  { id: 129, tone: "gacha_win", text: "\u9713\u8679\u706F\u4E3A\u4F60\u72C2\u95EA\uFF0C\u8FD9\u4E00\u62BD\u76F4\u63A5\u8D62\u9EBB\u4E86\u3002" },
  { id: 130, tone: "gacha_win", text: "\u606D\u559C\uFF01\u4F60\u6210\u529F\u6253\u7834\u4E86\u201C\u4E0B\u6B21\u4E00\u5B9A\u201D\u7684\u9B54\u5492\u3002" }
];
function createShuffleBag(pool) {
  let bag = [];
  let lastId = -1;
  function refill() {
    bag = pool.slice();
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = bag[i];
      bag[i] = bag[j];
      bag[j] = tmp;
    }
    if (bag.length > 1 && bag[bag.length - 1].id === lastId) {
      const tmp = bag[bag.length - 1];
      bag[bag.length - 1] = bag[0];
      bag[0] = tmp;
    }
  }
  return function next() {
    if (bag.length === 0) refill();
    const item = bag.pop();
    lastId = item.id;
    return item;
  };
}
var pickLevelFailTaunt = createShuffleBag(LEVEL_FAIL_TAUNTS);
var pickLevelWinTaunt = createShuffleBag(LEVEL_WIN_TAUNTS);
var pickLotteryTaunt = createShuffleBag(LOTTERY_TAUNTS);
var pickLotteryWinTaunt = createShuffleBag(LOTTERY_WIN_TAUNTS);
var SwipeSteeringController = class {
  constructor(screenWidth) {
    this.screenWidth = screenWidth || 375;
    this.reset();
  }
  setScreenWidth(screenWidth) {
    this.screenWidth = Math.max(240, screenWidth || 375);
  }
  reset() {
    this.activeTouchId = null;
    this.lastX = 0;
    this.pendingTurnDelta = 0;
    this.angularVelocity = 0;
    this.lastFrameTurnRate = 0;
    this.swipeVisual = 0;
    this.touchPos = null;
    this.isDragging = false;
  }
  onTouchStart(id, x, y) {
    this.activeTouchId = id;
    this.lastX = x;
    this.isDragging = true;
    this.touchPos = { x, y };
  }
  onTouchMove(id, x, y, speedMode = "normal", { inverted = false, iceDrift = false } = {}) {
    if (!this.isDragging || this.activeTouchId !== null && id !== this.activeTouchId) return;
    const dx = x - this.lastX;
    this.lastX = x;
    this.touchPos = { x, y };
    if (Math.abs(dx) < 0.25) return;
    const sensitivity = speedMode === "fast" ? import_chunk_3G3L42YW.PHYSICS.SWIPE_SENSITIVITY_FAST : import_chunk_3G3L42YW.PHYSICS.SWIPE_SENSITIVITY_NORMAL;
    const effDx = inverted ? -dx : dx;
    const deltaRad = -(effDx / this.screenWidth) * sensitivity * Math.PI;
    if (iceDrift) {
      this.angularVelocity += deltaRad * 6.2;
      const maxIceRate = (speedMode === "fast" ? import_chunk_3G3L42YW.PHYSICS.MAX_TURN_RATE_FAST : import_chunk_3G3L42YW.PHYSICS.MAX_TURN_RATE_NORMAL) * 1.18;
      this.angularVelocity = Math.max(-maxIceRate, Math.min(maxIceRate, this.angularVelocity));
    } else {
      this.pendingTurnDelta += deltaRad;
    }
    this.swipeVisual = Math.max(-1, Math.min(1, effDx / 18));
  }
  onTouchEnd(id, { iceDrift = false } = {}) {
    if (this.activeTouchId !== null && id !== this.activeTouchId) return;
    this.activeTouchId = null;
    this.isDragging = false;
    this.touchPos = null;
    if (!iceDrift) {
      this.pendingTurnDelta *= 0.25;
    }
  }
  consumeHeadingDelta(dt, speedMode = "normal", { iceDrift = false } = {}) {
    const maxRate = speedMode === "fast" ? import_chunk_3G3L42YW.PHYSICS.MAX_TURN_RATE_FAST : import_chunk_3G3L42YW.PHYSICS.MAX_TURN_RATE_NORMAL;
    const maxStep = maxRate * dt;
    if (iceDrift) {
      if (Math.abs(this.pendingTurnDelta) > 1e-4) {
        this.angularVelocity += this.pendingTurnDelta * 4.5;
        this.pendingTurnDelta *= 0.5;
      }
      const step2 = this.angularVelocity * dt;
      this.angularVelocity *= Math.exp(-dt * 1.35);
      if (Math.abs(this.angularVelocity) < 0.015) this.angularVelocity = 0;
      this.lastFrameTurnRate = dt > 1e-4 ? step2 / dt : 0;
      this.swipeVisual = Math.max(-1, Math.min(1, -this.angularVelocity / maxRate));
      return step2;
    }
    if (Math.abs(this.angularVelocity) > 1e-3) {
      this.angularVelocity *= Math.exp(-dt * 10);
    } else {
      this.angularVelocity = 0;
    }
    let step = this.pendingTurnDelta * Math.min(1, dt * import_chunk_3G3L42YW.PHYSICS.SWIPE_SMOOTHING);
    if (step > maxStep) step = maxStep;
    if (step < -maxStep) step = -maxStep;
    this.pendingTurnDelta -= step;
    if (Math.abs(this.pendingTurnDelta) < 1e-4) {
      this.pendingTurnDelta = 0;
    }
    this.lastFrameTurnRate = dt > 1e-4 ? step / dt : 0;
    this.swipeVisual *= Math.exp(-dt * 10);
    return step;
  }
};
function createInkBlobs() {
  return [
    { nx: 0.48 + (Math.random() - 0.5) * 0.14, ny: 0.36 + (Math.random() - 0.5) * 0.08, scale: 0.62, rot: Math.random() * Math.PI * 2, delay: 0 },
    { nx: 0.24 + (Math.random() - 0.5) * 0.1, ny: 0.52 + (Math.random() - 0.5) * 0.1, scale: 0.48, rot: Math.random() * Math.PI * 2, delay: 0.05 },
    { nx: 0.74 + (Math.random() - 0.5) * 0.1, ny: 0.5 + (Math.random() - 0.5) * 0.1, scale: 0.52, rot: Math.random() * Math.PI * 2, delay: 0.09 },
    { nx: 0.52 + (Math.random() - 0.5) * 0.16, ny: 0.64 + (Math.random() - 0.5) * 0.08, scale: 0.44, rot: Math.random() * Math.PI * 2, delay: 0.13 }
  ];
}
var LevelRunner = class {
  constructor(worldScene, screenWidth) {
    this.world = worldScene;
    this.controller = new SwipeSteeringController(screenWidth);
    this.level = (0, import_chunk_3G3L42YW.getLevelById)(1);
    this.state = import_chunk_3G3L42YW.GAME_STATES.PREVIEW;
    this.stateTime = 0;
    this.totalTime = 0;
    this.carPos = { x: 0, z: 0 };
    this.heading = 0;
    this.targetLength = 80;
    this.traveledDist = 0;
    this.distSinceLastSample = 0;
    this.distSinceLastVibrate = 0;
    this.playerPoints = [];
    this.equippedGhostGuide = false;
    this.equippedWideWheel = false;
    this.equippedShield = false;
    this.shieldActive = false;
    this.radarPulseTimer = 0;
    this.doubleCoinsActive = false;
    this.mysteryBonusCoins = 0;
    this.roulette = null;
    this.eventBanner = null;
    this.bumpCooldown = 0;
    this.bumpShakeTimer = 0;
    this.effects = {
      ink: null,
      // { timer, maxTimer, blobs }
      banana: null,
      // { timer, maxTimer, spinDir, deflectRad }
      poison: null,
      // { timer, maxTimer }
      chili: null,
      // { timer, maxTimer }
      ice: null
      // { timer, maxTimer }
    };
    this.peeksUsed = 0;
    this.peekTimer = 0;
    this.peekIsDrone = false;
    this.peekFromPose = null;
    this.maxHp = 3;
    this.hp = 3;
    this.invulnTimer = 0;
    this.hpHurtFlash = 0;
    this.crashedOut = false;
    this.lastCountdownBeat = 0;
    this.relayStageIndex = 0;
    this.relayStageCount = 1;
    this.relayStageScores = [];
    this.blackHolePull = 0;
    this.pendingBounty = null;
    this.activeTrailInfo = { trailId: "sand_orange", isTrial: false, remaining: 0 };
    this.activeVfxInfo = { vfxId: "vfx_dust", isTrial: false, remaining: 0 };
    this.trialTriggeredThisLevel = null;
    this.droppedTrial = null;
    this.result = null;
    this.resultRewardClaimed = false;
    this.trialExtendedThisResult = false;
    this.earnedCoins = 0;
    this.baseEarnedCoins = 0;
    this.isFirstClear = false;
    this.resultTaunt = null;
    this.resultTauntDismissed = false;
    this.ghostPoints = null;
    this.transitionFromPose = null;
    this.transitionToPose = null;
  }
  getActiveStage() {
    if (this.level && this.level.mode === "relay" && Array.isArray(this.level.stages) && this.level.stages.length > 0) {
      return this.level.stages[Math.min(this.relayStageIndex, this.level.stages.length - 1)];
    }
    return this.level;
  }
  loadCurrentStageIntoWorld({ preserveBanner = false } = {}) {
    const active = this.getActiveStage();
    this.roulette = null;
    if (!preserveBanner) this.eventBanner = null;
    this.bumpCooldown = 0;
    this.bumpShakeTimer = 0;
    this.invulnTimer = 0;
    this.blackHolePull = 0;
    this.lastCountdownBeat = 0;
    this.effects = { ink: null, banana: null, poison: null, chili: null, ice: null };
    this.radarPulseTimer = 0;
    this.controller.reset();
    this.state = import_chunk_3G3L42YW.GAME_STATES.PREVIEW;
    this.stateTime = 0;
    this.carPos = { x: active.startPoint.x, z: active.startPoint.z };
    this.heading = active.startHeading;
    this.targetLength = Math.max(10, (0, import_chunk_3G3L42YW.computePathLength)(active.points));
    this.traveledDist = 0;
    this.distSinceLastSample = 0;
    this.distSinceLastVibrate = 0;
    this.playerPoints = [{ x: this.carPos.x, z: this.carPos.z }];
    this.peeksUsed = 0;
    this.peekTimer = 0;
    this.peekIsDrone = false;
    this.world.loadLevel(this.level, {
      vehicleId: import_chunk_3G3L42YW.storage.state.equippedVehicle,
      trailId: this.activeTrailInfo.trailId,
      vfxId: this.activeVfxInfo.vfxId,
      wideWheel: this.equippedWideWheel,
      ghostPoints: this.relayStageIndex === 0 ? this.ghostPoints : null,
      stage: active
    });
  }
  startLevel(levelId, options = {}) {
    this.level = (0, import_chunk_3G3L42YW.getLevelById)(levelId);
    this.ghostPoints = options.ghostPoints || null;
    this.equippedGhostGuide = Boolean(options.useGhostGuide);
    this.equippedWideWheel = Boolean(options.useWideWheel);
    this.equippedShield = Boolean(options.useShield);
    this.shieldActive = false;
    this.radarPulseTimer = 0;
    this.doubleCoinsActive = false;
    this.mysteryBonusCoins = 0;
    this.pendingBounty = null;
    this.maxHp = 3;
    this.hp = 3;
    this.hpHurtFlash = 0;
    this.crashedOut = false;
    this.totalTime = 0;
    this.relayStageIndex = 0;
    this.relayStageCount = this.level.mode === "relay" && Array.isArray(this.level.stages) ? this.level.stages.length : 1;
    this.relayStageScores = [];
    this.result = null;
    this.resultRewardClaimed = false;
    this.trialExtendedThisResult = false;
    this.droppedTrial = null;
    this.earnedCoins = 0;
    this.baseEarnedCoins = 0;
    this.isFirstClear = false;
    this.resultTaunt = null;
    this.resultTauntDismissed = false;
    this.activeTrailInfo = import_chunk_3G3L42YW.storage.getEffectiveTrailId();
    this.activeVfxInfo = import_chunk_3G3L42YW.storage.getEffectiveVfxId();
    if (this.activeTrailInfo.isTrial) {
      this.trialTriggeredThisLevel = { kind: "trail", id: this.activeTrailInfo.trailId };
    } else if (this.activeVfxInfo.isTrial) {
      this.trialTriggeredThisLevel = { kind: "vfx", id: this.activeVfxInfo.vfxId };
    } else {
      this.trialTriggeredThisLevel = null;
    }
    this.loadCurrentStageIntoWorld({ preserveBanner: false });
  }
  isPoisonActive() {
    return Boolean(this.effects.poison && this.effects.poison.timer > 0);
  }
  isIceDriftActive() {
    return Boolean(this.effects.ice && this.effects.ice.timer > 0);
  }
  isChiliActive() {
    return Boolean(this.effects.chili && this.effects.chili.timer > 0);
  }
  isEventPaused() {
    return Boolean(this.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING && this.roulette);
  }
  getBumpShakeOffset() {
    if (this.bumpShakeTimer <= 0) return { x: 0, y: 0 };
    const u = this.bumpShakeTimer / 0.24;
    const amp = 8.5 * u * u;
    return {
      x: Math.round(Math.sin(this.totalTime * 110) * amp),
      y: Math.round(Math.cos(this.totalTime * 135) * amp * 0.8)
    };
  }
  damagePlayer(title, subtitle, iconKey = "px_heart_empty", blockableByShield = false) {
    if (this.invulnTimer > 0) return false;
    if (blockableByShield && this.shieldActive) {
      this.shieldActive = false;
      this.invulnTimer = 0.85;
      import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.88);
      import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
      this.showEventBanner({
        title: "\u62A4\u76FE\u6321\u4E0B\u5371\u9669\uFF01",
        subtitle: "\u5DF2\u514D\u75AB\u672C\u6B21\u7EA2\u5FC3\u6263\u9664",
        accent: "#34D399",
        bg: "rgba(6, 78, 59, 0.94)",
        icon: "",
        iconKey: "icon_item_shield",
        duration: 1.7
      });
      return false;
    }
    this.hp = Math.max(0, this.hp - 1);
    this.invulnTimer = 1.15;
    this.hpHurtFlash = 0.55;
    this.bumpCooldown = 0.42;
    this.bumpShakeTimer = 0.28;
    import_chunk_3G3L42YW.audioManager.playSfx("fail", 0.68);
    import_chunk_3G3L42YW.audioManager.vibrateShort("heavy");
    if (this.hp <= 0) {
      this.crashedOut = true;
      this.playerPoints.push({ x: this.carPos.x, z: this.carPos.z });
      this.world.playerTrail.pushPoint(this.carPos.x, this.carPos.z, this.totalTime, this.heading, true);
      this.enterTransitionOut();
      return true;
    }
    this.showEventBanner({
      title,
      subtitle: subtitle || `\u5269\u4F59\u751F\u547D ${this.hp}/${this.maxHp}`,
      accent: "#EA580C",
      bg: "rgba(154, 52, 18, 0.92)",
      icon: "",
      iconKey,
      duration: 1.4
    });
    return true;
  }
  resolveLandmarkCollisions() {
    const active = this.getActiveStage();
    const pool = active && active.landmarksPool;
    if (!pool || pool.length === 0) return false;
    const carR = import_chunk_3G3L42YW.PHYSICS.CAR_COLLISION_RADIUS || 1.05;
    let bumped = false;
    for (let i = 0; i < pool.length; i++) {
      const lm = pool[i];
      const minDist = carR + (0, import_chunk_3G3L42YW.getLandmarkCollisionRadius)(lm.type, lm.scale || 1);
      const dx = this.carPos.x - lm.x;
      const dz = this.carPos.z - lm.z;
      const distSq = dx * dx + dz * dz;
      if (distSq >= minDist * minDist) continue;
      const dist = Math.sqrt(distSq);
      let nx;
      let nz;
      if (dist > 1e-4) {
        nx = dx / dist;
        nz = dz / dist;
      } else {
        nx = -Math.sin(this.heading);
        nz = -Math.cos(this.heading);
      }
      this.carPos.x = lm.x + nx * (minDist + 0.05);
      this.carPos.z = lm.z + nz * (minDist + 0.05);
      const fx = Math.sin(this.heading);
      const fz = Math.cos(this.heading);
      const dot = fx * nx + fz * nz;
      if (dot < 0.08) {
        const t1x = -nz;
        const t1z = nx;
        const side = fx * t1x + fz * t1z >= 0 ? 1 : -1;
        const outX = t1x * side * 0.88 + nx * 0.48;
        const outZ = t1z * side * 0.88 + nz * 0.48;
        this.heading = Math.atan2(outX, outZ);
      }
      bumped = true;
    }
    if (bumped) {
      this.damagePlayer("\u649E\u5230\u969C\u788D\uFF01\u751F\u547D -1", `\u5269\u4F59\u751F\u547D ${Math.max(0, this.hp - 1)}/${this.maxHp}`, "px_heart_empty", false);
    }
    return bumped;
  }
  hasActiveVisualEffect() {
    return Boolean(
      this.roulette || this.eventBanner || this.hpHurtFlash > 0 || this.invulnTimer > 0 || this.radarPulseTimer > 0 || this.blackHolePull > 0.05 || this.effects.ink || this.effects.banana || this.effects.poison || this.effects.chili || this.effects.ice
    );
  }
  togglePregameItem(itemId) {
    if (this.state !== import_chunk_3G3L42YW.GAME_STATES.PREVIEW) return false;
    if (itemId === "ghostGuide") {
      if (this.equippedGhostGuide) {
        this.equippedGhostGuide = false;
        return true;
      }
      if ((import_chunk_3G3L42YW.storage.state.items.ghostGuide || 0) > 0) {
        this.equippedGhostGuide = true;
        return true;
      }
    }
    if (itemId === "wideWheel") {
      if (this.equippedWideWheel) {
        this.equippedWideWheel = false;
        return true;
      }
      if ((import_chunk_3G3L42YW.storage.state.items.wideWheel || 0) > 0) {
        this.equippedWideWheel = true;
        return true;
      }
    }
    if (itemId === "shield") {
      if (this.equippedShield) {
        this.equippedShield = false;
        return true;
      }
      if ((import_chunk_3G3L42YW.storage.state.items.shield || 0) > 0) {
        this.equippedShield = true;
        return true;
      }
    }
    return false;
  }
  launchNow() {
    if (this.state !== import_chunk_3G3L42YW.GAME_STATES.PREVIEW) return;
    if (this.equippedGhostGuide) {
      if (!import_chunk_3G3L42YW.storage.consumeItem("ghostGuide")) this.equippedGhostGuide = false;
    }
    if (this.equippedWideWheel) {
      if (!import_chunk_3G3L42YW.storage.consumeItem("wideWheel")) {
        this.equippedWideWheel = false;
      } else {
        this.world.playerTrail.setTrailStyle(this.activeTrailInfo.trailId, 1.26, this.activeVfxInfo.vfxId);
      }
    }
    if (this.equippedShield) {
      if (!import_chunk_3G3L42YW.storage.consumeItem("shield")) {
        this.equippedShield = false;
      } else {
        this.shieldActive = true;
      }
    }
    this.state = import_chunk_3G3L42YW.GAME_STATES.TRANSITION_IN;
    this.stateTime = 0;
    this.transitionFromPose = this.world.getTopDownPose(this.getActiveStage());
    this.transitionToPose = this.world.getChasePose(this.carPos, this.heading);
    import_chunk_3G3L42YW.audioManager.playSfx("go", 0.92);
    import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
  }
  triggerFreePeek() {
    if (this.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING || this.peekTimer > 0) return false;
    const limit = this.level.difficulty.peekLimit || 0;
    if (this.peeksUsed >= limit) return false;
    this.peeksUsed += 1;
    this.peekIsDrone = false;
    this.peekTimer = import_chunk_3G3L42YW.SCORING_CONFIG.PEEK_DURATION;
    this.peekFromPose = this.world.getChasePose(this.carPos, this.heading);
    import_chunk_3G3L42YW.audioManager.playSfx("click", 0.7);
    return true;
  }
  triggerDronePeek() {
    if (this.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING || this.peekTimer > 0) return false;
    if (!import_chunk_3G3L42YW.storage.consumeItem("drone")) return false;
    this.peekIsDrone = true;
    this.peekTimer = import_chunk_3G3L42YW.SCORING_CONFIG.DRONE_PEEK_DURATION;
    this.peekFromPose = this.world.getChasePose(this.carPos, this.heading);
    import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.6);
    return true;
  }
  // New in-game item: Radar Pulse reveals preset track in-place for 1.85s (no camera cut, no penalty)
  triggerRadarPulse() {
    if (this.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING || this.radarPulseTimer > 0) return false;
    if (!import_chunk_3G3L42YW.storage.consumeItem("radarPulse")) return false;
    this.radarPulseTimer = 1.85;
    import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.75);
    import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
    this.showEventBanner({
      title: "\u900F\u89C6\u8109\u51B2\u542F\u52A8\uFF01",
      subtitle: "\u6807\u51C6\u8DEF\u7EBF\u539F\u5730\u663E\u5F62 1.8 \u79D2",
      accent: "#22D3EE",
      bg: "rgba(8, 51, 68, 0.90)",
      icon: "",
      iconKey: "icon_item_radarPulse",
      duration: 1.7
    });
    return true;
  }
  // New in-game item: Activate Shield mid-run to block the next Mystery Box penalty
  triggerShieldItem() {
    if (this.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING || this.shieldActive) return false;
    if (!import_chunk_3G3L42YW.storage.consumeItem("shield")) return false;
    this.shieldActive = true;
    import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.72);
    import_chunk_3G3L42YW.audioManager.vibrateShort("light");
    this.showEventBanner({
      title: "\u62A4\u76FE\u5BB9\u9519\u5DF2\u5F00\u542F\uFF01",
      subtitle: "\u81EA\u52A8\u62B5\u6D88\u4E0B\u4E00\u6B21\u95EE\u53F7\u7BB1\u60E9\u7F5A",
      accent: "#FACC15",
      bg: "rgba(6, 78, 59, 0.90)",
      icon: "",
      iconKey: "icon_item_shield",
      duration: 1.7
    });
    return true;
  }
  showEventBanner({ title, subtitle, accent, bg, icon, iconKey, duration = 2 }) {
    this.eventBanner = {
      title,
      subtitle,
      accent: accent || "#FACC15",
      bg: bg || "rgba(15, 23, 42, 0.92)",
      icon: icon || "",
      iconKey: iconKey || null,
      timer: duration,
      maxTimer: duration
    };
  }
  startMysteryRoulette() {
    const hasControlPenalty = Boolean(
      this.effects.banana || this.effects.poison || this.effects.ice
    );
    const eventCount = import_chunk_3G3L42YW.storage.recordMysteryEventTrigger();
    const targetEvent = pickMysteryEvent({
      levelId: this.level.levelId,
      hasActiveControlPenalty: hasControlPenalty,
      hasDoubleCoins: this.doubleCoinsActive,
      hasPendingBounty: Boolean(this.pendingBounty),
      eventCount
    });
    this.controller.reset();
    this.roulette = {
      elapsed: 0,
      spinDuration: 0.88,
      duration: 1.24,
      targetEvent,
      displayIdx: Math.floor(Math.random() * MYSTERY_EVENTS.length),
      tickStep: -1,
      locked: false
    };
    import_chunk_3G3L42YW.audioManager.playSfx("tick", 0.75);
    import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
  }
  applyMysteryEvent(ev) {
    if (!ev) return;
    if (ev.id !== "trial_trail") {
      import_chunk_3G3L42YW.storage.recordDiscoveredEvent(ev.id);
    }
    if (ev.kind === "penalty" && this.shieldActive) {
      this.shieldActive = false;
      import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.88);
      import_chunk_3G3L42YW.audioManager.vibrateShort("heavy");
      this.showEventBanner({
        title: "\u62A4\u76FE\u62B5\u6D88\u60E9\u7F5A\uFF01",
        subtitle: `\u5B8C\u7F8E\u6321\u4E0B\u3010${ev.name}\u3011`,
        accent: "#34D399",
        bg: "rgba(6, 78, 59, 0.94)",
        icon: "",
        iconKey: "icon_item_shield",
        duration: 2.1
      });
      return;
    }
    if (ev.id === "star_jackpot") {
      const rolled = rollStarJackpotBounty(import_chunk_3G3L42YW.storage.state);
      this.pendingBounty = {
        ...rolled,
        claimed: false,
        missed: false,
        resultText: ""
      };
      const starReqStr = "\u2605".repeat(rolled.requiredStars);
      import_chunk_3G3L42YW.audioManager.playSfx("win_ssr", 0.95);
      import_chunk_3G3L42YW.audioManager.vibrateLong();
      this.showEventBanner({
        title: `\u60AC\u8D4F\u5927\u5956\uFF1A${rolled.shortName}`,
        subtitle: `\u4E34\u65F6\u9501\u5B9A\uFF01\u9700\u672C\u5173 ${starReqStr} \u901A\u5173\u5373\u53EF\u5E26\u8D70`,
        accent: "#FACC15",
        bg: ev.bg,
        icon: "",
        iconKey: rolled.iconKey,
        duration: 2.8
      });
    } else if (ev.id === "ssr_permanent") {
      const ssrSlots = import_chunk_3G3L42YW.LOTTERY_SLOTS.filter((s) => s.rarity === "SSR");
      const unowned = ssrSlots.filter((s) => !import_chunk_3G3L42YW.storage.isLotterySlotOwned(s));
      const pool = unowned.length > 0 ? unowned : ssrSlots;
      let totalW = 0;
      for (const s of pool) totalW += s.weight;
      let r = Math.random() * totalW;
      let picked = pool[0];
      for (const s of pool) {
        r -= s.weight;
        if (r <= 0) {
          picked = s;
          break;
        }
      }
      import_chunk_3G3L42YW.audioManager.playSfx("win_ssr", 0.95);
      import_chunk_3G3L42YW.audioManager.vibrateLong();
      if (unowned.length === 0) {
        const dupCoins = picked.duplicateCoins || 180;
        import_chunk_3G3L42YW.storage.addCoins(dupCoins);
        this.mysteryBonusCoins += dupCoins;
        this.showEventBanner({
          title: `\u6EE1\u56FE\u9274 SSR \u6298\u7B97 +${dupCoins}`,
          subtitle: "\u5DF2\u62E5\u6709\u5168\u90E8\u9650\u5B9A\uFF0C\u81EA\u52A8\u6298\u7B97\u91D1\u5E01\uFF01",
          accent: "#FACC15",
          bg: ev.bg,
          icon: "",
          iconKey: "icon_coin_lg",
          duration: 2.5
        });
      } else if (picked.type === "vehicle") {
        const vSpec = (0, import_chunk_3G3L42YW.getVehicleById)(picked.vehicleId);
        import_chunk_3G3L42YW.storage.unlockVehicle(picked.vehicleId);
        import_chunk_3G3L42YW.storage.equipVehicle(picked.vehicleId);
        this.world.setVehicle(picked.vehicleId);
        if (this.world.vehicleMesh) {
          this.world.vehicleMesh.position.set(this.carPos.x, 0, this.carPos.z);
          this.world.vehicleMesh.rotation.set(0, this.heading, 0);
        }
        this.showEventBanner({
          title: `\u6C38\u4E45\u89E3\u9501\u300C${vSpec.name}\u300D`,
          subtitle: "\u9650\u5B9A SSR \u8F7D\u5177\u5DF2\u6C38\u4E45\u5165\u5E93\u5E76\u6362\u88C5\uFF01",
          accent: "#FACC15",
          bg: ev.bg,
          icon: "",
          iconKey: `icon_vehicle_${picked.vehicleId}`,
          duration: 2.6
        });
      } else if (picked.type === "trail") {
        const tSpec = (0, import_chunk_3G3L42YW.getTrailById)(picked.trailId);
        import_chunk_3G3L42YW.storage.unlockTrail(picked.trailId);
        import_chunk_3G3L42YW.storage.equipTrail(picked.trailId);
        this.activeTrailInfo = { trailId: picked.trailId, isTrial: false, remaining: 0 };
        const trailW = this.equippedWideWheel ? 1.26 : 1.12;
        this.world.playerTrail.setTrailStyle(picked.trailId, trailW, this.activeVfxInfo.vfxId);
        this.showEventBanner({
          title: `\u6C38\u4E45\u89E3\u9501\u300C${tSpec.name}\u300D`,
          subtitle: "\u9650\u5B9A SSR \u8F66\u8F99\u5370\u5DF2\u6C38\u4E45\u5165\u5E93\u5E76\u6362\u88C5\uFF01",
          accent: "#FACC15",
          bg: ev.bg,
          icon: "",
          iconKey: `icon_trail_${picked.trailId}`,
          duration: 2.6
        });
      } else if (picked.type === "vfx") {
        const vfxSpec = (0, import_chunk_3G3L42YW.getVfxById)(picked.vfxId);
        import_chunk_3G3L42YW.storage.unlockVfx(picked.vfxId);
        import_chunk_3G3L42YW.storage.equipVfx(picked.vfxId);
        this.activeVfxInfo = { vfxId: picked.vfxId, isTrial: false, remaining: 0 };
        this.world.playerTrail.setVfxStyle(picked.vfxId);
        this.showEventBanner({
          title: `\u6C38\u4E45\u89E3\u9501\u300C${vfxSpec.name}\u300D`,
          subtitle: "\u9650\u5B9A SSR \u62D6\u5C3E\u5DF2\u6C38\u4E45\u5165\u5E93\u5E76\u6362\u88C5\uFF01",
          accent: "#FACC15",
          bg: ev.bg,
          icon: "",
          iconKey: vfxSpec.particleKey,
          duration: 2.6
        });
      }
    } else if (ev.id === "coin_burst") {
      const pool = import_chunk_3G3L42YW.ECONOMY_CONFIG.COIN_BURST_POOL || [30, 40, 50, 60, 70];
      const amount = pool[Math.floor(Math.random() * pool.length)];
      import_chunk_3G3L42YW.storage.addCoins(amount);
      this.mysteryBonusCoins += amount;
      import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.85);
      import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
      this.showEventBanner({
        title: `${ev.name} +${amount}`,
        subtitle: "\u610F\u5916\u4E4B\u8D22\u5DF2\u5B58\u5165\u94B1\u5305\uFF01",
        accent: ev.accent,
        bg: ev.bg,
        icon: "",
        iconKey: ev.iconKey,
        duration: 2
      });
    } else if (ev.id === "trial_trail") {
      const unownedVfx = import_chunk_3G3L42YW.TRIAL_VFX_DROP_POOL.filter((id) => !import_chunk_3G3L42YW.storage.state.ownedVfx.includes(id));
      const unownedTrails = import_chunk_3G3L42YW.TRIAL_DROP_POOL.filter((id) => !import_chunk_3G3L42YW.storage.state.ownedTrails.includes(id));
      const vfxPool = unownedVfx.length > 0 ? unownedVfx : import_chunk_3G3L42YW.TRIAL_VFX_DROP_POOL;
      const trailPool = unownedTrails.length > 0 ? unownedTrails : import_chunk_3G3L42YW.TRIAL_DROP_POOL;
      const giveVfx = unownedVfx.length > 0 && unownedTrails.length === 0 ? true : unownedTrails.length > 0 && unownedVfx.length === 0 ? false : Math.random() < 0.5;
      if (giveVfx) {
        const dropId = vfxPool[Math.floor(Math.random() * vfxPool.length)];
        const vSpec = (0, import_chunk_3G3L42YW.getVfxById)(dropId);
        import_chunk_3G3L42YW.storage.recordDiscoveredEvent(`trial_vfx:${dropId}`);
        import_chunk_3G3L42YW.storage.addTrialVfx(dropId, 1, true);
        this.activeVfxInfo = { vfxId: dropId, isTrial: true, remaining: import_chunk_3G3L42YW.storage.state.trialVfx[dropId] || 1 };
        this.trialTriggeredThisLevel = { kind: "vfx", id: dropId };
        this.world.playerTrail.setVfxStyle(dropId);
        import_chunk_3G3L42YW.audioManager.playSfx("win_ssr", 0.8);
        import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
        this.showEventBanner({
          title: `${vSpec.name}`,
          subtitle: "\u9650\u5B9A\u62D6\u5C3E\u7279\u6548\u4F53\u9A8C\u5361\u5DF2\u539F\u5730\u6362\u88C5\uFF01",
          accent: ev.accent,
          bg: ev.bg,
          icon: "",
          iconKey: vSpec.particleKey,
          duration: 2.2
        });
      } else {
        const dropId = trailPool[Math.floor(Math.random() * trailPool.length)];
        const tSpec = (0, import_chunk_3G3L42YW.getTrailById)(dropId);
        import_chunk_3G3L42YW.storage.recordDiscoveredEvent(`trial_trail:${dropId}`);
        import_chunk_3G3L42YW.storage.addTrialTrail(dropId, 1, true);
        this.activeTrailInfo = { trailId: dropId, isTrial: true, remaining: import_chunk_3G3L42YW.storage.state.trialTrails[dropId] || 1 };
        this.trialTriggeredThisLevel = { kind: "trail", id: dropId };
        const trailW = this.equippedWideWheel ? 1.26 : 1.12;
        this.world.playerTrail.setTrailStyle(dropId, trailW, this.activeVfxInfo.vfxId);
        import_chunk_3G3L42YW.audioManager.playSfx("win_ssr", 0.8);
        import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
        this.showEventBanner({
          title: `${tSpec.name}`,
          subtitle: "\u9650\u5B9A\u8F66\u8F99\u5370\u4F53\u9A8C\u5361\u5DF2\u539F\u5730\u6362\u88C5\uFF01",
          accent: ev.accent,
          bg: ev.bg,
          icon: "",
          iconKey: `icon_trail_${dropId}`,
          duration: 2.2
        });
      }
    } else if (ev.id === "item_supply") {
      const itemId = pickSupplyItemId();
      const item = (0, import_chunk_3G3L42YW.getItemById)(itemId);
      import_chunk_3G3L42YW.storage.addItem(itemId, 1);
      import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.82);
      import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
      this.showEventBanner({
        title: `\u83B7\u5F97\u300C${item.name}\u300D\xD71`,
        subtitle: item.usage === "ingame" || itemId === "shield" ? "\u4E0B\u65B9\u9053\u5177\u680F\u53EF\u968F\u65F6\u4F7F\u7528\uFF01" : "\u5DF2\u653E\u5165\u80CC\u5305\uFF0C\u4E0B\u5C40\u6218\u524D\u53EF\u7528",
        accent: item.accent || ev.accent,
        bg: ev.bg,
        icon: "",
        iconKey: `icon_item_${itemId}`,
        duration: 2.2
      });
    } else if (ev.id === "double_coins") {
      this.doubleCoinsActive = true;
      import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.88);
      import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
      this.showEventBanner({
        title: "\u672C\u5C40\u91D1\u5E01 \xD72\uFF01",
        subtitle: "\u7A33\u4F4F\u51B2\u7EBF\uFF0C\u7ED3\u7B97\u6536\u76CA\u7FFB\u500D\uFF01",
        accent: ev.accent,
        bg: ev.bg,
        icon: "",
        iconKey: ev.iconKey,
        duration: 2.1
      });
    } else if (ev.id === "ink_splat") {
      this.effects.ink = { timer: ev.duration, maxTimer: ev.duration, blobs: createInkBlobs() };
      import_chunk_3G3L42YW.audioManager.playSfx("fail", 0.78);
      import_chunk_3G3L42YW.audioManager.vibrateShort("heavy");
      this.showEventBanner({
        title: "\u58A8\u6C41\u7CCA\u8138\uFF01",
        subtitle: "\u89C6\u7EBF\u53D7\u963B 2.9 \u79D2\uFF0C\u51ED\u611F\u89C9\u5F00\uFF01",
        accent: ev.accent,
        bg: ev.bg,
        icon: "",
        iconKey: ev.iconKey,
        duration: 1.9
      });
    } else if (ev.id === "banana_spin") {
      const dir = Math.random() < 0.5 ? 1 : -1;
      const deflectRad = (0.9 + Math.random() * 0.52) * dir;
      this.effects.banana = {
        timer: ev.duration,
        maxTimer: ev.duration,
        spinDir: dir,
        deflectRad
      };
      import_chunk_3G3L42YW.audioManager.playSfx("fail", 0.82);
      import_chunk_3G3L42YW.audioManager.vibrateShort("heavy");
      this.showEventBanner({
        title: "\u8E29\u5230\u9999\u8549\u76AE\uFF01",
        subtitle: "\u8F66\u5C3E\u5931\u63A7\u7529\u504F\uFF0C\u5FEB\u63B0\u6B63\u65B9\u5411\uFF01",
        accent: ev.accent,
        bg: ev.bg,
        icon: "",
        iconKey: ev.iconKey,
        duration: 2
      });
    } else if (ev.id === "poison_mushroom") {
      this.effects.poison = { timer: ev.duration, maxTimer: ev.duration };
      import_chunk_3G3L42YW.audioManager.playSfx("fail", 0.8);
      import_chunk_3G3L42YW.audioManager.vibrateShort("heavy");
      this.showEventBanner({
        title: "\u6BD2\u8611\u83C7\u81F4\u5E7B\uFF01",
        subtitle: "\u5DE6\u53F3\u64CD\u4F5C\u53CD\u8F6C 3.2 \u79D2\uFF01\u5C0F\u5FC3\u53CD\u6253\uFF01",
        accent: ev.accent,
        bg: ev.bg,
        icon: "",
        iconKey: ev.iconKey,
        duration: 2
      });
    } else if (ev.id === "chili_boost") {
      this.effects.chili = { timer: ev.duration, maxTimer: ev.duration };
      import_chunk_3G3L42YW.audioManager.playSfx("go", 0.9);
      import_chunk_3G3L42YW.audioManager.vibrateShort("heavy");
      this.showEventBanner({
        title: "\u8FA3\u6912\u66B4\u8D70\u52A0\u901F\uFF01",
        subtitle: "\u8F66\u901F\u98D9\u5347 1.65\xD7\uFF01\u6293\u7D27\u65B9\u5411\u76D8\uFF01",
        accent: ev.accent,
        bg: ev.bg,
        icon: "",
        iconKey: ev.iconKey,
        duration: 1.9
      });
    } else if (ev.id === "ice_drift") {
      this.effects.ice = { timer: ev.duration, maxTimer: ev.duration };
      import_chunk_3G3L42YW.audioManager.playSfx("fail", 0.72);
      import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
      this.showEventBanner({
        title: "\u51B0\u51BB\u60EF\u6027\u6253\u6ED1\uFF01",
        subtitle: "\u8F6C\u5F2F\u5E26\u6ED1\u6E9C\u60EF\u6027 3.5 \u79D2\uFF0C\u63D0\u524D\u6536\u65B9\u5411\uFF01",
        accent: ev.accent,
        bg: ev.bg,
        icon: "",
        iconKey: ev.iconKey,
        duration: 2.1
      });
    }
  }
  finishManually() {
    if (this.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING) return;
    this.enterTransitionOut();
  }
  enterTransitionOut() {
    this.state = import_chunk_3G3L42YW.GAME_STATES.TRANSITION_OUT;
    this.stateTime = 0;
    this.peekTimer = 0;
    this.radarPulseTimer = 0;
    this.roulette = null;
    this.eventBanner = null;
    this.bumpCooldown = 0;
    this.bumpShakeTimer = 0;
    this.invulnTimer = 0;
    this.blackHolePull = 0;
    this.lastCountdownBeat = 0;
    this.effects = { ink: null, banana: null, poison: null, chili: null, ice: null };
    this.controller.reset();
    this.transitionFromPose = {
      pos: this.world.camPos.clone(),
      look: this.world.camLook.clone()
    };
    this.transitionToPose = this.world.getResultTopDownPose(this.getActiveStage(), this.playerPoints);
  }
  settlePendingBounty(evalRes) {
    if (!this.pendingBounty) return;
    const b = this.pendingBounty;
    const starStr = "\u2605".repeat(b.requiredStars);
    if (evalRes.passed && evalRes.stars >= b.requiredStars) {
      b.claimed = true;
      b.missed = false;
      if (b.kind === "vehicle") {
        if (import_chunk_3G3L42YW.storage.state.ownedVehicles.includes(b.id)) {
          const c = b.duplicateCoins || 200;
          import_chunk_3G3L42YW.storage.addCoins(c);
          b.resultText = `\u60AC\u8D4F\u8FBE\u6210\uFF01\u5DF2\u62E5\u6709\u300C${b.shortName}\u300D\u6298\u7B97 +${c} \u91D1\u5E01`;
        } else {
          import_chunk_3G3L42YW.storage.unlockVehicle(b.id);
          import_chunk_3G3L42YW.storage.equipVehicle(b.id);
          b.resultText = `\u60AC\u8D4F\u8FBE\u6210 (${starStr})\uFF01\u6C38\u4E45\u89E3\u9501\u8F7D\u5177\u300C${b.shortName}\u300D`;
        }
      } else if (b.kind === "trail") {
        if (import_chunk_3G3L42YW.storage.state.ownedTrails.includes(b.id)) {
          const c = b.duplicateCoins || 180;
          import_chunk_3G3L42YW.storage.addCoins(c);
          b.resultText = `\u60AC\u8D4F\u8FBE\u6210\uFF01\u5DF2\u62E5\u6709\u300C${b.shortName}\u300D\u6298\u7B97 +${c} \u91D1\u5E01`;
        } else {
          import_chunk_3G3L42YW.storage.unlockTrail(b.id);
          import_chunk_3G3L42YW.storage.equipTrail(b.id);
          b.resultText = `\u60AC\u8D4F\u8FBE\u6210 (${starStr})\uFF01\u6C38\u4E45\u89E3\u9501\u8F66\u8F99\u300C${b.shortName}\u300D`;
        }
      } else if (b.kind === "vfx") {
        if (import_chunk_3G3L42YW.storage.state.ownedVfx.includes(b.id)) {
          const c = b.duplicateCoins || 180;
          import_chunk_3G3L42YW.storage.addCoins(c);
          b.resultText = `\u60AC\u8D4F\u8FBE\u6210\uFF01\u5DF2\u62E5\u6709\u300C${b.shortName}\u300D\u6298\u7B97 +${c} \u91D1\u5E01`;
        } else {
          import_chunk_3G3L42YW.storage.unlockVfx(b.id);
          import_chunk_3G3L42YW.storage.equipVfx(b.id);
          b.resultText = `\u60AC\u8D4F\u8FBE\u6210 (${starStr})\uFF01\u6C38\u4E45\u89E3\u9501\u62D6\u5C3E\u300C${b.shortName}\u300D`;
        }
      } else if (b.kind === "trail_trial") {
        import_chunk_3G3L42YW.storage.recordDiscoveredEvent(`trial_trail:${b.id}`);
        import_chunk_3G3L42YW.storage.addTrialTrail(b.id, 2, true);
        b.resultText = `\u60AC\u8D4F\u8FBE\u6210 (${starStr})\uFF01\u5DF2\u83B7\u5F97\u300C${b.shortName}\u300D`;
      } else if (b.kind === "vfx_trial") {
        import_chunk_3G3L42YW.storage.recordDiscoveredEvent(`trial_vfx:${b.id}`);
        import_chunk_3G3L42YW.storage.addTrialVfx(b.id, 2, true);
        b.resultText = `\u60AC\u8D4F\u8FBE\u6210 (${starStr})\uFF01\u5DF2\u83B7\u5F97\u300C${b.shortName}\u300D`;
      }
      import_chunk_3G3L42YW.audioManager.playSfx("win_ssr", 0.92);
    } else {
      b.claimed = false;
      b.missed = true;
      b.resultText = `\u672A\u8FBE ${starStr} \u901A\u5173 \xB7 \u4E34\u65F6\u5927\u5956\u300C${b.shortName}\u300D\u5DF2\u5931\u6548`;
    }
  }
  handleStageCompleted() {
    const active = this.getActiveStage();
    if (this.level.mode === "relay" && !this.crashedOut) {
      const stageEval = (0, import_chunk_3G3L42YW.evaluateRun)({
        targetPoints: active.points,
        playerPoints: this.playerPoints,
        peekCount: this.peeksUsed,
        wideWheel: this.equippedWideWheel,
        mapScale: this.level.mapScale || 1
      });
      if (!stageEval.passed) {
        this.hp = Math.max(0, this.hp - 1);
        this.hpHurtFlash = 0.65;
        import_chunk_3G3L42YW.audioManager.playSfx("fail", 0.8);
        import_chunk_3G3L42YW.audioManager.vibrateShort("heavy");
        if (this.hp <= 0) {
          this.crashedOut = true;
          this.enterResult(stageEval);
          return;
        }
        const stageNum = this.relayStageIndex + 1;
        this.showEventBanner({
          title: `\u7B2C ${stageNum}/${this.relayStageCount} \u6BB5\u672A\u8FBE 60 \u5206\uFF01\u7EA2\u5FC3 -1`,
          subtitle: `\u91CD\u8DD1\u5F53\u524D\u6BB5\u300C${active.name}\u300D\uFF08\u5269\u4F59\u751F\u547D ${this.hp}/${this.maxHp}\uFF09`,
          accent: "#EF4444",
          bg: "rgba(153, 27, 27, 0.94)",
          icon: "",
          iconKey: "px_heart_empty",
          duration: 2.4
        });
        this.loadCurrentStageIntoWorld({ preserveBanner: true });
        return;
      }
      this.relayStageScores[this.relayStageIndex] = stageEval.score;
      if (this.relayStageIndex + 1 < this.relayStageCount) {
        const doneNum = this.relayStageIndex + 1;
        this.relayStageIndex += 1;
        const nextStage = this.getActiveStage();
        import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.88);
        import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
        this.showEventBanner({
          title: `\u7B2C ${doneNum}/${this.relayStageCount} \u6BB5\u901A\u8FC7 (${stageEval.score}\u5206)\uFF01`,
          subtitle: `\u7EE7\u7EED\u63A5\u529B\u7B2C ${this.relayStageIndex + 1} \u6BB5\uFF1A${nextStage.name}`,
          accent: "#16A34A",
          bg: "rgba(6, 78, 59, 0.94)",
          icon: "",
          iconKey: "px_heart_full",
          duration: 2.3
        });
        this.loadCurrentStageIntoWorld({ preserveBanner: true });
        return;
      }
      const avgScore = Math.round(
        this.relayStageScores.reduce((acc, s) => acc + s, 0) / Math.max(1, this.relayStageScores.length)
      );
      const finalRank = import_chunk_3G3L42YW.SCORE_RANKS.find((r) => avgScore >= r.min) || import_chunk_3G3L42YW.SCORE_RANKS[import_chunk_3G3L42YW.SCORE_RANKS.length - 1];
      const finalStars = avgScore >= import_chunk_3G3L42YW.SCORING_CONFIG.THREE_STAR_SCORE ? 3 : avgScore >= import_chunk_3G3L42YW.SCORING_CONFIG.TWO_STAR_SCORE ? 2 : 1;
      this.enterResult({
        ...stageEval,
        score: avgScore,
        stars: finalStars,
        passed: true,
        rank: finalRank,
        relayScores: this.relayStageScores.slice()
      });
      return;
    }
    this.enterResult();
  }
  enterResult(overrideEval = null) {
    const active = this.getActiveStage();
    this.state = import_chunk_3G3L42YW.GAME_STATES.RESULT;
    this.stateTime = 0;
    this.world.setCameraResultTopDown(active, this.playerPoints);
    this.world.setFogOpen();
    this.world.setTargetVisibleOpacity(0.95);
    if (this.activeTrailInfo.isTrial) {
      import_chunk_3G3L42YW.storage.consumeActiveTrialIfAny();
    }
    if (this.activeVfxInfo.isTrial) {
      import_chunk_3G3L42YW.storage.consumeActiveVfxTrialIfAny();
    }
    const evalRes = overrideEval || (0, import_chunk_3G3L42YW.evaluateRun)({
      targetPoints: active.points,
      playerPoints: this.playerPoints,
      peekCount: this.peeksUsed,
      wideWheel: this.equippedWideWheel,
      mapScale: this.level.mapScale || 1
    });
    if (this.crashedOut) {
      evalRes.passed = false;
      evalRes.stars = 0;
      evalRes.score = Math.min(evalRes.score, 59);
      evalRes.crashedOut = true;
      evalRes.rank = {
        ...evalRes.rank,
        stars: 0,
        title: "\u4E09\u5FC3\u8017\u5C3D",
        subtitle: "\u7EA2\u5FC3\u5DF2\u6263\u6EE1\uFF0C\u518D\u6218\u4E00\u5C40"
      };
    }
    this.result = evalRes;
    this.settlePendingBounty(evalRes);
    const record = import_chunk_3G3L42YW.storage.recordLevelResult(this.level.levelId, evalRes.score, evalRes.stars, evalRes.passed);
    this.isFirstClear = record.isFirstClear;
    if (evalRes.passed) {
      this.resultTaunt = pickLevelWinTaunt();
      this.resultTauntDismissed = false;
      const base = import_chunk_3G3L42YW.ECONOMY_CONFIG.PASS_COIN_BASE + evalRes.stars * import_chunk_3G3L42YW.ECONOMY_CONFIG.STAR_COIN_BONUS;
      const firstBonus = record.isFirstClear ? import_chunk_3G3L42YW.ECONOMY_CONFIG.FIRST_CLEAR_BONUS : 0;
      const mult = this.doubleCoinsActive ? 2 : 1;
      this.baseEarnedCoins = base + firstBonus;
      this.earnedCoins = this.baseEarnedCoins * mult;
      import_chunk_3G3L42YW.storage.addCoins(this.earnedCoins);
      import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.85);
      import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
      const unownedTrailTrials = import_chunk_3G3L42YW.TRIAL_DROP_POOL.filter((id) => !import_chunk_3G3L42YW.storage.state.ownedTrails.includes(id)).map((id) => ({ kind: "trail", id }));
      const unownedVfxTrials = import_chunk_3G3L42YW.TRIAL_VFX_DROP_POOL.filter((id) => !import_chunk_3G3L42YW.storage.state.ownedVfx.includes(id)).map((id) => ({ kind: "vfx", id }));
      const dropCandidates = [...unownedTrailTrials, ...unownedVfxTrials];
      if (dropCandidates.length > 0 && Math.random() < import_chunk_3G3L42YW.ECONOMY_CONFIG.TRIAL_DROP_CHANCE) {
        const picked = dropCandidates[Math.floor(Math.random() * dropCandidates.length)];
        this.droppedTrial = picked;
        this.trialTriggeredThisLevel = picked;
        if (picked.kind === "vfx") {
          import_chunk_3G3L42YW.storage.addTrialVfx(picked.id, 1, true);
        } else {
          import_chunk_3G3L42YW.storage.addTrialTrail(picked.id, 1, true);
        }
      }
    } else {
      this.resultTaunt = pickLevelFailTaunt();
      this.resultTauntDismissed = false;
      this.baseEarnedCoins = import_chunk_3G3L42YW.ECONOMY_CONFIG.FAIL_COIN_BASE || 10;
      this.earnedCoins = this.doubleCoinsActive ? this.baseEarnedCoins * 2 : this.baseEarnedCoins;
      import_chunk_3G3L42YW.storage.addCoins(this.earnedCoins);
      import_chunk_3G3L42YW.audioManager.playSfx("fail", 0.8);
      import_chunk_3G3L42YW.audioManager.vibrateShort("heavy");
    }
    adManager.maybeShowInterstitial();
  }
  getSettlementAdMode() {
    if (this.trialTriggeredThisLevel) {
      const trig = this.trialTriggeredThisLevel;
      const spec = trig.kind === "vfx" ? (0, import_chunk_3G3L42YW.getVfxById)(trig.id) : (0, import_chunk_3G3L42YW.getTrailById)(trig.id);
      return {
        mode: "trial_extend",
        trialKind: trig.kind,
        trialId: trig.id,
        label: `\u770B\u89C6\u9891\u518D\u4F53\u9A8C\u300C${spec.name}\u300D\xD71`,
        claimed: this.trialExtendedThisResult
      };
    }
    if (this.result && this.result.passed) {
      const adMult = import_chunk_3G3L42YW.ECONOMY_CONFIG.AD_DOUBLE_MULTIPLIER || 2;
      const bonus = Math.round((this.baseEarnedCoins || this.earnedCoins) * (adMult - 1));
      return {
        mode: "double_coins",
        bonusCoins: bonus,
        label: this.doubleCoinsActive ? `\u770B\u89C6\u9891\u518D\u9886\u57FA\u7840\u7ED3\u7B97 (+${bonus})` : `\u770B\u89C6\u9891\u9886\u53CC\u500D\u91D1\u5E01 (+${bonus})`,
        claimed: this.resultRewardClaimed
      };
    }
    return {
      mode: "assist_item",
      label: "\u770B\u89C6\u9891\u9886\u8F85\u52A9\u9053\u5177 (\u900F\u89C6\u8109\u51B2+\u62A4\u76FE)",
      claimed: this.resultRewardClaimed
    };
  }
  applySettlementAdReward() {
    const adMode = this.getSettlementAdMode();
    if (adMode.claimed) return null;
    if (adMode.mode === "trial_extend") {
      this.trialExtendedThisResult = true;
      if (adMode.trialKind === "vfx") {
        import_chunk_3G3L42YW.storage.addTrialVfx(adMode.trialId, 1, true);
        const vfx = (0, import_chunk_3G3L42YW.getVfxById)(adMode.trialId);
        return `\u5DF2\u589E\u52A0\u300C${vfx.name}\u300D\u62D6\u5C3E\u4F53\u9A8C\u6B21\u6570 +1`;
      }
      import_chunk_3G3L42YW.storage.addTrialTrail(adMode.trialId, 1, true);
      const trail = (0, import_chunk_3G3L42YW.getTrailById)(adMode.trialId);
      return `\u5DF2\u589E\u52A0\u300C${trail.name}\u300D\u8F66\u8F99\u4F53\u9A8C\u6B21\u6570 +1`;
    }
    if (adMode.mode === "double_coins") {
      this.resultRewardClaimed = true;
      const bonus = adMode.bonusCoins || this.baseEarnedCoins || this.earnedCoins;
      import_chunk_3G3L42YW.storage.addCoins(bonus);
      return `\u5DF2\u989D\u5916\u9886\u53D6 ${bonus} \u91D1\u5E01\uFF01`;
    }
    this.resultRewardClaimed = true;
    import_chunk_3G3L42YW.storage.addItem("radarPulse", 1);
    import_chunk_3G3L42YW.storage.addItem("shield", 1);
    return "\u5DF2\u83B7\u5F97 \u900F\u89C6\u8109\u51B2\xD71 + \u62A4\u76FE\u5BB9\u9519\xD71\uFF01";
  }
  getProgressPercent() {
    return Math.min(100, Math.round(this.traveledDist / this.targetLength * 100));
  }
  getSpeed() {
    let base = this.level.difficulty.speedMode === "fast" ? import_chunk_3G3L42YW.PHYSICS.SPEED_FAST : import_chunk_3G3L42YW.PHYSICS.SPEED_NORMAL;
    if (this.level && this.level.mode === "mega") {
      base *= 1.24;
    } else if (this.level && (this.level.mapScale || 1) > 1.35) {
      base *= 1 + Math.min(0.16, ((this.level.mapScale || 1) - 1.35) * 0.28);
    }
    return this.isChiliActive() ? base * 1.65 : base;
  }
  updateRoulettePause(dt) {
    if (!this.roulette) return false;
    this.roulette.elapsed += dt;
    if (this.roulette.elapsed < this.roulette.spinDuration) {
      const step = Math.floor(this.roulette.elapsed / 0.07);
      if (step !== this.roulette.tickStep) {
        this.roulette.tickStep = step;
        this.roulette.displayIdx = (this.roulette.displayIdx + 1) % MYSTERY_EVENTS.length;
        import_chunk_3G3L42YW.audioManager.playSfx("tick", 0.5);
      }
    } else if (!this.roulette.locked) {
      this.roulette.locked = true;
      const targetIdx = MYSTERY_EVENTS.findIndex((e) => e.id === this.roulette.targetEvent.id);
      if (targetIdx >= 0) this.roulette.displayIdx = targetIdx;
      import_chunk_3G3L42YW.audioManager.playSfx("click", 0.85);
      import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
    }
    if (this.roulette.elapsed >= this.roulette.duration) {
      const chosen = this.roulette.targetEvent;
      this.roulette = null;
      this.applyMysteryEvent(chosen);
      return false;
    }
    return true;
  }
  updateMysteryEffects(dt) {
    if (this.bumpCooldown > 0) {
      this.bumpCooldown = Math.max(0, this.bumpCooldown - dt);
    }
    if (this.bumpShakeTimer > 0) {
      this.bumpShakeTimer = Math.max(0, this.bumpShakeTimer - dt);
    }
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }
    if (this.hpHurtFlash > 0) {
      this.hpHurtFlash = Math.max(0, this.hpHurtFlash - dt);
    }
    if (this.radarPulseTimer > 0) {
      this.radarPulseTimer = Math.max(0, this.radarPulseTimer - dt);
    }
    if (this.eventBanner) {
      this.eventBanner.timer -= dt;
      if (this.eventBanner.timer <= 0) this.eventBanner = null;
    }
    for (const key of ["ink", "banana", "poison", "chili", "ice"]) {
      const ef = this.effects[key];
      if (!ef) continue;
      ef.timer -= dt;
      if (ef.timer <= 0) {
        this.effects[key] = null;
      }
    }
  }
  update(dt) {
    this.stateTime += dt;
    this.totalTime += dt;
    const diff = this.level.difficulty;
    const [fogNear, fogFar] = diff.fogRange;
    let spinAngleOffset = 0;
    if (this.state === import_chunk_3G3L42YW.GAME_STATES.PREVIEW) {
      const active = this.getActiveStage();
      this.updateMysteryEffects(dt);
      this.world.hazards.updateAndCheck(dt, this.totalTime, this.carPos, 1.05, false);
      this.world.setCameraTopDown(active, 1);
      this.world.setFogOpen();
      this.world.setTargetVisibleOpacity(0.95);
      this.world.setIntroGuideOpacity(0);
      const remain = Math.max(0, diff.previewTime - this.stateTime);
      const beat = Math.max(1, Math.min(3, Math.ceil(remain)));
      if (remain > 0 && beat !== this.lastCountdownBeat) {
        this.lastCountdownBeat = beat;
        import_chunk_3G3L42YW.audioManager.playSfx("tick", 0.72);
        import_chunk_3G3L42YW.audioManager.vibrateShort("light");
      }
      if (this.stateTime >= diff.previewTime) {
        this.launchNow();
      }
    } else if (this.state === import_chunk_3G3L42YW.GAME_STATES.TRANSITION_IN) {
      this.updateMysteryEffects(dt);
      this.world.hazards.updateAndCheck(dt, this.totalTime, this.carPos, 1.05, false);
      this.world.setIntroGuideOpacity(0);
      const dur = 1;
      const t = Math.min(1, this.stateTime / dur);
      this.world.setCameraInterpolated(this.transitionFromPose, this.transitionToPose, t);
      this.world.setFogLerp(fogNear, fogFar, t);
      if (diff.hideMode === "instant" && !this.equippedGhostGuide) {
        this.world.setTargetVisibleOpacity(Math.max(0, 1 - t * 1.4));
      } else {
        this.world.setTargetVisibleOpacity(0.85);
      }
      if (t >= 1) {
        this.state = import_chunk_3G3L42YW.GAME_STATES.PLAYING;
        this.stateTime = 0;
      }
    } else if (this.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING) {
      if (this.roulette) {
        const stillPaused = this.updateRoulettePause(dt);
        if (stillPaused) {
          this.world.setCameraChase(this.carPos, this.heading);
          this.world.updateWorld(dt, this.totalTime, {
            carPos: this.carPos,
            heading: this.heading,
            speed: 0,
            steerVisual: 0,
            trailFadeMode: diff.trailMode === "fade",
            revealAllTrail: false,
            shieldActive: this.shieldActive,
            spinAngleOffset: 0,
            iceDriftActive: this.isIceDriftActive(),
            paused: true
          });
          return;
        }
      }
      this.updateMysteryEffects(dt);
      const speed = this.getSpeed();
      const iceActive = this.isIceDriftActive();
      if (this.effects.banana) {
        const b = this.effects.banana;
        const frac = dt / Math.max(0.05, b.maxTimer);
        this.heading += b.deflectRad * frac;
        const progressSpin = 1 - Math.max(0, b.timer / b.maxTimer);
        spinAngleOffset = progressSpin * Math.PI * 2 * b.spinDir;
      } else {
        const dHeading = this.controller.consumeHeadingDelta(dt, diff.speedMode, { iceDrift: iceActive });
        this.heading += dHeading;
      }
      const stepDist = speed * dt;
      this.carPos.x += Math.sin(this.heading) * stepDist;
      this.carPos.z += Math.cos(this.heading) * stepDist;
      const bhRes = this.world.blackHoles.applyGravity(this.carPos, this.heading, dt);
      this.blackHolePull = bhRes.pullIntensity;
      this.heading += bhRes.headingDelta;
      if (bhRes.coreHit) {
        this.damagePlayer("\u5377\u5165\u9ED1\u6D1E\u5947\u70B9\uFF01\u751F\u547D -1", `\u88AB\u5F3A\u5F15\u529B\u7529\u51FA \xB7 \u5269\u4F59\u751F\u547D ${Math.max(0, this.hp - 1)}/${this.maxHp}`, "px_heart_empty", false);
        if (this.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING) {
          this.world.setIntroGuideOpacity(0);
          return;
        }
      }
      const hzHit = this.world.hazards.updateAndCheck(
        dt,
        this.totalTime,
        this.carPos,
        import_chunk_3G3L42YW.PHYSICS.CAR_COLLISION_RADIUS || 1.05,
        true
      );
      if (hzHit) {
        this.damagePlayer(
          hzHit.title,
          `\u89E6\u53D1\u3010${hzHit.label}\u3011 \xB7 \u5269\u4F59\u751F\u547D ${Math.max(0, this.hp - 1)}/${this.maxHp}`,
          "px_heart_empty",
          true
        );
        if (this.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING) {
          this.world.setIntroGuideOpacity(0);
          return;
        }
      }
      this.resolveLandmarkCollisions();
      if (this.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING) {
        this.world.setIntroGuideOpacity(0);
        return;
      }
      this.traveledDist += stepDist;
      this.distSinceLastSample += stepDist;
      this.distSinceLastVibrate += stepDist;
      if (!this.roulette) {
        const picked = this.world.mysteryBoxes.checkPickup(this.carPos.x, this.carPos.z, 2.2);
        if (picked) {
          this.startMysteryRoulette();
        }
      }
      if (this.distSinceLastSample >= import_chunk_3G3L42YW.PHYSICS.TRAIL_SAMPLE_DIST) {
        this.distSinceLastSample = 0;
        this.playerPoints.push({ x: this.carPos.x, z: this.carPos.z });
        if (diff.trailMode !== "none") {
          this.world.playerTrail.pushPoint(this.carPos.x, this.carPos.z, this.totalTime, this.heading);
        }
      }
      if (this.distSinceLastVibrate >= import_chunk_3G3L42YW.PHYSICS.VIBRATE_STEP_DIST) {
        this.distSinceLastVibrate = 0;
        import_chunk_3G3L42YW.audioManager.vibrateShort("light");
      }
      if (this.peekTimer > 0) {
        this.peekTimer = Math.max(0, this.peekTimer - dt);
        const totalDur = this.peekIsDrone ? import_chunk_3G3L42YW.SCORING_CONFIG.DRONE_PEEK_DURATION : import_chunk_3G3L42YW.SCORING_CONFIG.PEEK_DURATION;
        const elapsed = totalDur - this.peekTimer;
        const topPose = this.world.getResultTopDownPose(this.getActiveStage(), this.playerPoints);
        const chasePose = this.world.getChasePose(this.carPos, this.heading);
        let blend = 1;
        if (elapsed < 0.25) blend = elapsed / 0.25;
        else if (this.peekTimer < 0.25) blend = this.peekTimer / 0.25;
        this.world.setCameraInterpolated(chasePose, topPose, blend);
        this.world.setFogLerp(fogNear, fogFar, 1 - blend);
        this.world.setTargetVisibleOpacity(0.9 * blend);
      } else {
        this.world.setCameraChase(this.carPos, this.heading);
        this.world.setFogLerp(fogNear, fogFar, 1);
        let targetOp = 0;
        if (this.radarPulseTimer > 0) {
          const fade = this.radarPulseTimer < 0.45 ? this.radarPulseTimer / 0.45 : 1;
          targetOp = Math.max(targetOp, 0.94 * fade);
        }
        const guideDuration = this.equippedGhostGuide ? import_chunk_3G3L42YW.SCORING_CONFIG.GHOST_GUIDE_DURATION : diff.hideMode === "delayed" ? 2 : 0;
        if (guideDuration > 0 && this.stateTime < guideDuration) {
          const fade = Math.max(0, 1 - Math.max(0, this.stateTime - (guideDuration - 0.7)) / 0.7);
          targetOp = Math.max(targetOp, 0.72 * fade);
        }
        this.world.setTargetVisibleOpacity(targetOp);
        if (this.level.levelId === 1) {
          const pFrac = this.traveledDist / this.targetLength;
          const introOp = pFrac <= 0.3 ? 0.94 : Math.max(0, 0.94 * (1 - (pFrac - 0.3) / 0.08));
          this.world.setIntroGuideOpacity(introOp);
        } else {
          this.world.setIntroGuideOpacity(0);
        }
      }
      const activeStage = this.getActiveStage();
      const progress = this.traveledDist / this.targetLength;
      const goal = activeStage.closed ? activeStage.startPoint : activeStage.endPoint;
      const distToGoal = Math.hypot(this.carPos.x - goal.x, this.carPos.z - goal.z);
      if (progress >= import_chunk_3G3L42YW.PHYSICS.FINISH_MIN_PROGRESS && distToGoal <= import_chunk_3G3L42YW.PHYSICS.FINISH_RADIUS || progress >= import_chunk_3G3L42YW.PHYSICS.OVERDRIVE_RATIO) {
        this.playerPoints.push({ x: this.carPos.x, z: this.carPos.z });
        this.world.playerTrail.pushPoint(this.carPos.x, this.carPos.z, this.totalTime, this.heading, true);
        this.enterTransitionOut();
      }
    } else if (this.state === import_chunk_3G3L42YW.GAME_STATES.TRANSITION_OUT) {
      const dur = 0.95;
      const t = Math.min(1, this.stateTime / dur);
      this.world.setCameraInterpolated(this.transitionFromPose, this.transitionToPose, t);
      this.world.setFogLerp(fogNear, fogFar, 1 - t);
      this.world.setTargetVisibleOpacity(t * 0.95);
      this.world.setIntroGuideOpacity(0);
      if (t >= 1) {
        this.handleStageCompleted();
      }
    }
    const isMoving = this.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING;
    const isReveal = this.state === import_chunk_3G3L42YW.GAME_STATES.TRANSITION_OUT || this.state === import_chunk_3G3L42YW.GAME_STATES.RESULT;
    this.world.updateWorld(dt, this.totalTime, {
      carPos: this.carPos,
      heading: this.heading,
      speed: isMoving ? this.getSpeed() : 0,
      steerVisual: isMoving ? this.controller.swipeVisual : 0,
      trailFadeMode: diff.trailMode === "fade",
      revealAllTrail: isReveal,
      shieldActive: this.shieldActive && this.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING,
      spinAngleOffset,
      iceDriftActive: this.isIceDriftActive() && this.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING,
      blinkHurt: this.invulnTimer > 0 && this.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING
    });
  }
};
function buildCodexEntries() {
  const rewards = MYSTERY_EVENTS.filter((e) => e.kind === "reward" && e.id !== "trial_trail").map((e) => ({
    codexId: e.id,
    category: "reward",
    eventId: e.id,
    name: e.name,
    desc: e.desc,
    icon: e.icon,
    iconKey: e.iconKey,
    isGold: e.id === "ssr_permanent" || e.id === "star_jackpot",
    previewKind: "event"
  }));
  const penalties = MYSTERY_EVENTS.filter((e) => e.kind === "penalty").map((e) => ({
    codexId: e.id,
    category: "penalty",
    eventId: e.id,
    name: e.name,
    desc: e.desc,
    icon: e.icon,
    iconKey: e.iconKey,
    isGold: false,
    previewKind: "event"
  }));
  const trialTrails = ["rainbow_prism", "flame_scorch", "cyber_rune"].map((id) => {
    const t = (0, import_chunk_3G3L42YW.getTrailById)(id);
    return {
      codexId: `trial_trail:${id}`,
      category: "trial",
      trialKind: "trail",
      targetId: id,
      name: `${t.name} \xB7 \u4F53\u9A8C\u5361`,
      desc: `\u8F66\u8F99\u4F53\u9A8C \xB7 ${t.desc.replace(/^抽奖限定\s*·\s*/, "")}`,
      icon: "\u2728",
      iconKey: `icon_trail_${id}`,
      isGold: true,
      previewKind: "trial"
    };
  });
  const trialVfx = ["vfx_flame", "vfx_star", "vfx_rune"].map((id) => {
    const v = (0, import_chunk_3G3L42YW.getVfxById)(id);
    return {
      codexId: `trial_vfx:${id}`,
      category: "trial",
      trialKind: "vfx",
      targetId: id,
      name: `${v.name} \xB7 \u4F53\u9A8C\u5361`,
      desc: `\u62D6\u5C3E\u4F53\u9A8C \xB7 ${v.desc.replace(/^抽奖限定\s*·\s*/, "")}`,
      icon: "\u{1F525}",
      iconKey: v.particleKey,
      fallbackKey: v.fallbackKey,
      isGold: true,
      previewKind: "trial"
    };
  });
  return [...rewards, ...penalties, ...trialTrails, ...trialVfx];
}
var CODEX_ENTRIES = buildCodexEntries();
function getCodexProgress() {
  let unlocked = 0;
  for (const e of CODEX_ENTRIES) {
    if (import_chunk_3G3L42YW.storage.hasDiscoveredEvent(e.codexId)) unlocked += 1;
  }
  return { unlocked, total: CODEX_ENTRIES.length };
}
var silhouetteCache = {};
function createOffscreenCanvas(w, h) {
  const c = __douyinInteractBridgeWin.document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}
function getPokemonSilhouette(cacheKey, img) {
  if (!img || !img.width || !img.height) return null;
  if (silhouetteCache[cacheKey]) return silhouetteCache[cacheKey];
  try {
    const size = 48;
    const c = createOffscreenCanvas(size, size);
    const sctx = c.getContext("2d");
    sctx.imageSmoothingEnabled = true;
    sctx.drawImage(img, 0, 0, size, size);
    const imgData = sctx.getImageData(0, 0, size, size);
    const d = imgData.data;
    let transCount = 0;
    for (let i = 3; i < d.length; i += 4) {
      if (d[i] < 40) transCount += 1;
    }
    const isTransparent = transCount > size * size * 0.14;
    if (isTransparent) {
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] > 42) {
          d[i] = 24;
          d[i + 1] = 16;
          d[i + 2] = 12;
          d[i + 3] = 255;
        } else {
          d[i] = 148;
          d[i + 1] = 132;
          d[i + 2] = 110;
          d[i + 3] = 255;
        }
      }
    } else {
      const sampleIdx = [
        0,
        (size - 1) * 4,
        (size - 1) * size * 4,
        (size * size - 1) * 4
      ];
      let bgLum = 0;
      for (const idx of sampleIdx) {
        bgLum += 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
      }
      bgLum /= sampleIdx.length;
      const lumThresh = Math.max(46, Math.min(138, bgLum + 32));
      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = (y * size + x) * 4;
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const sat = Math.max(r, g, b) - Math.min(r, g, b);
          const nx = x / (size - 1) * 2 - 1;
          const ny = y / (size - 1) * 2 - 1;
          const dist = Math.hypot(nx, ny);
          const isForeground = dist < 0.92 && (lum > lumThresh || sat > 58 && lum > bgLum + 14);
          if (isForeground) {
            d[i] = 24;
            d[i + 1] = 16;
            d[i + 2] = 12;
            d[i + 3] = 255;
          } else {
            d[i] = 148;
            d[i + 1] = 132;
            d[i + 2] = 110;
            d[i + 3] = 255;
          }
        }
      }
    }
    sctx.putImageData(imgData, 0, 0);
    silhouetteCache[cacheKey] = c;
    return c;
  } catch (e) {
    return null;
  }
}
var PREVIEW_INK_BLOBS = [
  { nx: 0.48, ny: 0.36, scale: 0.56, rot: 0.4, delay: 0 },
  { nx: 0.24, ny: 0.5, scale: 0.44, rot: 1.9, delay: 0.06 },
  { nx: 0.74, ny: 0.48, scale: 0.48, rot: 3.1, delay: 0.12 },
  { nx: 0.52, ny: 0.62, scale: 0.42, rot: 4.5, delay: 0.18 }
];
var EventCodexView = class {
  constructor() {
    this.tab = "reward";
    this.preview = null;
    this.previewTime = 0;
    this.cameraMode = "chase";
  }
  isPreviewing() {
    return Boolean(this.preview);
  }
  openPreview(entry) {
    this.preview = entry;
    this.previewTime = 0;
    this.cameraMode = "chase";
  }
  closePreview() {
    this.preview = null;
  }
  replayPreview() {
    this.previewTime = 0;
  }
  update(dt) {
    if (!this.preview) return;
    this.previewTime += dt;
  }
  // Parameters passed into worldScene.updateTrailPreview for live 3D event replay
  getPreviewDriveParams() {
    if (!this.preview) return { cameraMode: "chase" };
    if (this.preview.previewKind === "trial") {
      return { cameraMode: this.cameraMode };
    }
    const id = this.preview.eventId;
    const t = this.previewTime;
    if (id === "chili_boost") {
      return { cameraMode: "chase", speedMult: 1.68 };
    }
    if (id === "banana_spin") {
      const cyc = t % 2.2;
      const spin = cyc < 0.72 ? cyc / 0.72 * Math.PI * 2 : 0;
      return { cameraMode: "chase", spinAngleOffset: spin };
    }
    if (id === "ice_drift") {
      return { cameraMode: "chase", iceDriftActive: true };
    }
    if (id === "item_supply") {
      return { cameraMode: "chase", shieldActive: true };
    }
    return { cameraMode: "chase" };
  }
  render(ui, actions) {
    if (this.preview) {
      this.renderPreviewOverlay(ui, actions);
      return;
    }
    const ctx = ui.ctx;
    const w = ui.width;
    const safeTop = ui.safeTop || 44;
    ui.drawPixelBackdrop();
    ui.drawButton({
      id: "codex_back",
      x: 16,
      y: safeTop,
      w: 72,
      h: 34,
      label: "\u2190 \u9996\u9875",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 13,
      onClick: () => {
        this.closePreview();
        actions.onBackHome();
      }
    });
    const prog = getCodexProgress();
    ui.drawPixelPanel(96, safeTop, 114, 34, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, shadow: 2, variant: "dialog" });
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "900 13.5px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`\u6536\u5F55 ${prog.unlocked}/${prog.total}`, 153, safeTop + 17);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 20px sans-serif";
    ctx.lineJoin = "miter";
    ctx.lineWidth = 5;
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.fillText("\u8DD1\u4E86\u4E2A\u5708 \xB7 \u5947\u9047\u4E8B\u4EF6\u56FE\u9274", w / 2 + 2, safeTop + 56);
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.strokeText("\u8DD1\u4E86\u4E2A\u5708 \xB7 \u5947\u9047\u4E8B\u4EF6\u56FE\u9274", w / 2, safeTop + 54);
    ctx.fillStyle = "#FEF08A";
    ctx.fillText("\u8DD1\u4E86\u4E2A\u5708 \xB7 \u5947\u9047\u4E8B\u4EF6\u56FE\u9274", w / 2, safeTop + 54);
    ctx.restore();
    const tabs = [
      { id: "reward", label: "\u5956\u52B1\u9053\u5177" },
      { id: "penalty", label: "\u60E9\u7F5A\u9053\u5177" },
      { id: "trial", label: "\u4F53\u9A8C\u5361" }
    ];
    const pad = 16;
    const gap = 8;
    const tabW = (w - pad * 2 - gap * (tabs.length - 1)) / tabs.length;
    const tabY = safeTop + 78;
    for (let i = 0; i < tabs.length; i++) {
      const active = this.tab === tabs[i].id;
      ui.drawButton({
        id: `codex_tab_${tabs[i].id}`,
        x: pad + i * (tabW + gap),
        y: tabY,
        w: tabW,
        h: 34,
        label: tabs[i].label,
        bg: active ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        textColor: active ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
        fontSize: 13,
        onClick: () => {
          this.tab = tabs[i].id;
        }
      });
    }
    const entries = CODEX_ENTRIES.filter((e) => e.category === this.tab);
    let y = tabY + 46;
    const cardW = w - 32;
    const cardH = 74;
    const btnW = 64;
    const btnX = 16 + cardW - 13 - btnW;
    for (const entry of entries) {
      const unlocked = import_chunk_3G3L42YW.storage.hasDiscoveredEvent(entry.codexId);
      ui.drawPixelPanel(16, y, cardW, cardH, {
        fill: !unlocked ? import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark : entry.isGold ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        shadow: unlocked ? 3 : 2,
        variant: unlocked && entry.isGold ? "gold" : "window"
      });
      const rawImg = import_chunk_3G3L42YW.assetLoader.getImage(entry.iconKey, entry.fallbackKey || null);
      if (unlocked) {
        ui.drawPixelIconBox(29, y + 15, 44, {
          selected: entry.isGold,
          img: rawImg,
          emoji: entry.icon,
          bg: entry.category === "trial" ? import_chunk_3G3L42YW.PIXEL_PALETTE.ink : import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt,
          pad: 5
        });
        ui.registerHit(`codex_card_${entry.codexId}`, 16, y, btnX - 18, cardH, () => {
          actions.onPreviewCodexEntry(entry);
        });
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = entry.isGold ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
        ctx.font = "900 13.5px sans-serif";
        ctx.fillText(entry.name, 81, y + 26);
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
        ctx.font = "600 11px sans-serif";
        const maxDescW = Math.max(70, btnX - 88);
        let descText = entry.desc;
        while (descText.length > 4 && ctx.measureText(descText).width > maxDescW) {
          descText = `${descText.slice(0, -2)}\u2026`;
        }
        ctx.fillText(descText, 81, y + 48);
        ui.drawButton({
          id: `codex_prev_${entry.codexId}`,
          x: btnX,
          y: y + 21,
          w: btnW,
          h: 32,
          label: "\u9884\u89C8",
          bg: import_chunk_3G3L42YW.PIXEL_PALETTE.woodLight,
          textColor: "#FFF8E7",
          variant: "wood",
          fontSize: 12.5,
          onClick: () => actions.onPreviewCodexEntry(entry)
        });
      } else {
        const silImg = rawImg ? getPokemonSilhouette(entry.iconKey, rawImg) : null;
        ui.drawPixelIconBox(29, y + 15, 44, {
          selected: false,
          img: silImg,
          emoji: silImg ? "" : "?",
          bg: "#8C7A63",
          pad: 5
        });
        ctx.save();
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
        ctx.fillRect(59, y + 45, 14, 14);
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
        ctx.font = "900 10.5px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("?", 66, y + 52.5);
        ctx.restore();
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted;
        ctx.font = "900 14.5px sans-serif";
        ctx.fillText("? ? ?", 81, y + 26);
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted;
        ctx.font = "600 11px sans-serif";
        ctx.fillText("\u672A\u89E6\u53D1 \xB7 \u8D5B\u9053\u649E\u51FB\u95EE\u53F7\u7BB1\u89E3\u9501", 81, y + 48);
        ui.drawButton({
          id: `codex_lock_${entry.codexId}`,
          x: btnX,
          y: y + 21,
          w: btnW,
          h: 32,
          label: "\u672A\u89E3\u9501",
          bg: import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark,
          textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted,
          disabled: true,
          fontSize: 11.5
        });
      }
      y += cardH + 9;
    }
  }
  // === FULLSCREEN LIVE 3D + 2D EVENT EFFECT REPLAY OVERLAY ===
  renderPreviewOverlay(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const safeTop = ui.safeTop || 44;
    const safeBot = ui.safeBottom || 16;
    const entry = this.preview;
    if (entry.previewKind === "event") {
      this.renderEventEffectSimulation(ui, entry.eventId, this.previewTime);
    }
    ui.drawButton({
      id: "codex_prev_close",
      x: 16,
      y: safeTop,
      w: 88,
      h: 34,
      label: "\u2190 \u8FD4\u56DE\u56FE\u9274",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12.5,
      onClick: () => {
        this.closePreview();
        if (actions.onCloseCodexPreview) actions.onCloseCodexPreview();
      }
    });
    const segY = safeTop + 42;
    if (entry.previewKind === "trial") {
      const segW = 154;
      const segH = 36;
      const segX = w - 16 - segW;
      const isChase = this.cameraMode === "chase";
      ui.drawPixelPanel(segX, segY, segW, segH, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, shadow: 3, variant: "dialog" });
      ui.drawButton({
        id: "codex_cam_chase",
        x: segX + 3,
        y: segY + 3,
        w: segW / 2 - 4,
        h: segH - 6,
        label: "\u6E38\u73A9\u89C6\u89D2",
        bg: isChase ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : "rgba(0, 0, 0, 0)",
        textColor: isChase ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft,
        fontSize: 11.5,
        onClick: () => {
          this.cameraMode = "chase";
        }
      });
      ui.drawButton({
        id: "codex_cam_result",
        x: segX + segW / 2 + 1,
        y: segY + 3,
        w: segW / 2 - 4,
        h: segH - 6,
        label: "\u7ED3\u7B97\u89C6\u89D2",
        bg: !isChase ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : "rgba(0, 0, 0, 0)",
        textColor: !isChase ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft,
        fontSize: 11.5,
        onClick: () => {
          this.cameraMode = "result";
        }
      });
      const titleW = Math.min(168, segX - 24);
      ui.drawPixelPanel(16, segY, titleW, segH, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, shadow: 3, variant: "dialog" });
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.redDark;
      ctx.font = "900 13px sans-serif";
      ctx.fillText(entry.name, 26, segY + 18);
    } else {
      const badgeW = Math.min(200, w - 32);
      ui.drawPixelPanel(16, segY, badgeW, 36, {
        fill: entry.isGold ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        shadow: 3,
        variant: "dialog"
      });
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = entry.category === "penalty" ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.font = "900 14px sans-serif";
      ctx.fillText(entry.name, 28, segY + 18);
    }
    const cardW = Math.min(332, w - 28);
    const cardH = 112;
    const cardX = (w - cardW) / 2;
    const cardY = h - safeBot - cardH - 10;
    ui.drawPixelPanel(cardX, cardY, cardW, cardH, {
      fill: entry.isGold ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      shadow: 5,
      variant: entry.isGold ? "gold" : "ornate"
    });
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "800 13px sans-serif";
    ctx.fillText(entry.desc, w / 2, cardY + 32);
    ui.drawButton({
      id: "codex_prev_replay",
      x: cardX + 22,
      y: cardY + 54,
      w: cardW - 44,
      h: 42,
      label: entry.previewKind === "trial" ? "\u8FD4\u56DE\u56FE\u9274\u5217\u8868" : "\u91CD\u65B0\u64AD\u653E\u89E6\u53D1\u6548\u679C",
      bg: entry.previewKind === "trial" ? import_chunk_3G3L42YW.PIXEL_PALETTE.cream : import_chunk_3G3L42YW.PIXEL_PALETTE.orange,
      textColor: entry.previewKind === "trial" ? import_chunk_3G3L42YW.PIXEL_PALETTE.ink : "#FFFFFF",
      fontSize: 14,
      onClick: () => {
        if (entry.previewKind === "trial") {
          this.closePreview();
          if (actions.onCloseCodexPreview) actions.onCloseCodexPreview();
        } else {
          this.replayPreview();
        }
      }
    });
  }
  renderEventEffectSimulation(ui, eventId, t) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    if (eventId === "ink_splat") {
      const cyc = t % 3.4;
      const remain = Math.max(0, 2.9 - cyc);
      if (remain <= 0) return;
      const drip = remain < 0.95 ? 1 - remain / 0.95 : 0;
      const alpha = remain < 0.7 ? remain / 0.7 : 1;
      const inkImg = import_chunk_3G3L42YW.assetLoader.getImage("ui_splat_ink");
      ctx.save();
      for (const b of PREVIEW_INK_BLOBS) {
        const localT = cyc - b.delay;
        if (localT < 0) continue;
        const slam = Math.min(1, localT / 0.14);
        const popScale = 1.45 - 0.45 * (1 - Math.pow(1 - slam, 3));
        const bx = b.nx * w;
        const by = b.ny * h + drip * drip * 120;
        const sz = Math.min(w, h) * b.scale * popScale;
        ctx.save();
        ctx.globalAlpha = alpha * 0.92;
        ctx.translate(bx, by);
        ctx.rotate(b.rot);
        if (inkImg) {
          ctx.drawImage(inkImg, -sz / 2, -sz / 2, sz, sz);
        } else {
          ctx.fillStyle = "#3B0764";
          ctx.beginPath();
          ctx.arc(0, 0, sz * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
      return;
    }
    if (eventId === "poison_mushroom") {
      const pulse = 0.76 + 0.24 * Math.sin(t * 9);
      const pvImg = import_chunk_3G3L42YW.assetLoader.getImage("ui_poison_vignette");
      ctx.save();
      ctx.globalAlpha = pulse * 0.92;
      if (pvImg) {
        ctx.drawImage(pvImg, 0, 0, w, h);
      } else {
        ctx.strokeStyle = "#A855F7";
        ctx.lineWidth = 18;
        ctx.strokeRect(0, 0, w, h);
      }
      ctx.globalAlpha = 1;
      const bw = 136;
      const bx = (w - bw) / 2;
      const by = h * 0.25;
      ui.drawPixelPanel(bx, by, bw, 34, { fill: "#581C87", border: "#E879F9", shadow: 3, variant: "solid" });
      ctx.fillStyle = "#FDF4FF";
      ctx.font = "900 14px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("\u25C0 \u8F6C\u5411\u53CD\u8F6C \u25B6", w / 2, by + 17);
      ctx.restore();
      return;
    }
    if (eventId === "ice_drift") {
      const pulse = 0.76 + 0.24 * Math.sin(t * 6);
      const iceImg = import_chunk_3G3L42YW.assetLoader.getImage("ui_ice_vignette");
      ctx.save();
      ctx.globalAlpha = pulse * 0.94;
      if (iceImg) {
        ctx.drawImage(iceImg, 0, 0, w, h);
      } else {
        ctx.strokeStyle = "#38BDF8";
        ctx.lineWidth = 14;
        ctx.strokeRect(4, 4, w - 8, h - 8);
      }
      ctx.restore();
      return;
    }
    if (eventId === "chili_boost") {
      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.strokeStyle = "#FB923C";
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 12; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const x = side > 0 ? 10 + i * 5 % 24 : w - 10 - i * 5 % 24;
        const y = (t * 980 + i * 117) % (h + 120) - 60;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 68);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }
    if (eventId === "item_supply") {
      const u = t % 1.6 / 1.6;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - u) * 0.85;
      ctx.strokeStyle = "#22D3EE";
      ctx.lineWidth = 6 * (1 - u) + 1.5;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.52, 24 + u * Math.max(w, h) * 0.52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }
    if (eventId === "coin_burst") {
      const coinImg = import_chunk_3G3L42YW.assetLoader.getImage("px_coin");
      const cyc = t % 2;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      for (let i = 0; i < 14; i++) {
        const ang = i / 14 * Math.PI * 2 + 0.25;
        const spd = 75 + i % 4 * 38;
        const px = w / 2 + Math.cos(ang) * spd * cyc;
        const py = h * 0.44 + Math.sin(ang) * spd * cyc * 0.7 - 90 * cyc + 180 * cyc * cyc;
        const alpha = Math.max(0, 1 - cyc / 1.85);
        ctx.globalAlpha = alpha;
        if (coinImg) {
          ctx.drawImage(coinImg, Math.round(px - 12), Math.round(py - 12), 24, 24);
        } else {
          ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
          ctx.fillRect(Math.round(px - 8), Math.round(py - 8), 16, 16);
        }
      }
      if (cyc < 1.35) {
        ctx.globalAlpha = Math.max(0, 1 - cyc / 1.35);
        ctx.font = "900 32px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineWidth = 6;
        ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
        ctx.strokeText("+50 \u91D1\u5E01!", w / 2, h * 0.34 - cyc * 32);
        ctx.fillStyle = "#FEF08A";
        ctx.fillText("+50 \u91D1\u5E01!", w / 2, h * 0.34 - cyc * 32);
      }
      ctx.restore();
      return;
    }
    if (eventId === "double_coins") {
      const pulse = 1 + 0.08 * Math.sin(t * 7);
      ctx.save();
      ctx.translate(w / 2, h * 0.3);
      ctx.scale(pulse, pulse);
      ctx.font = "italic 900 44px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 8;
      ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.strokeText("\u91D1\u5E01 \xD72", 0, 0);
      ctx.fillStyle = "#FEF08A";
      ctx.fillText("\u91D1\u5E01 \xD72", 0, 0);
      ctx.restore();
      return;
    }
    if (eventId === "ssr_permanent") {
      const cyc = t % 2.2;
      const colors = [import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright, import_chunk_3G3L42YW.PIXEL_PALETTE.orange, import_chunk_3G3L42YW.PIXEL_PALETTE.red, import_chunk_3G3L42YW.PIXEL_PALETTE.green, import_chunk_3G3L42YW.PIXEL_PALETTE.sky];
      ctx.save();
      for (let i = 0; i < 18; i++) {
        const ang = i / 18 * Math.PI * 2 + cyc * 0.4;
        const rad = 28 + cyc / 2.2 * 145;
        const px = Math.round(w / 2 + Math.cos(ang) * rad);
        const py = Math.round(h * 0.34 + Math.sin(ang) * rad * 0.65);
        const sz = Math.max(4, Math.round(10 * (1 - cyc / 2.2)));
        ctx.globalAlpha = Math.max(0, 1 - cyc / 2.1);
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
        ctx.fillRect(px - sz / 2 - 1, py - sz / 2 - 1, sz + 2, sz + 2);
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
      ctx.font = "900 28px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineWidth = 7;
      ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.strokeText("\u2605 \u6C38\u4E45\u89E3\u9501 SSR \u2605", w / 2, h * 0.28);
      ctx.fillStyle = "#FEF08A";
      ctx.fillText("\u2605 \u6C38\u4E45\u89E3\u9501 SSR \u2605", w / 2, h * 0.28);
      ctx.restore();
    }
  }
};
function pickNoviceGrandPermanentPrize() {
  const ssrSlots = import_chunk_3G3L42YW.LOTTERY_SLOTS.filter((s) => s.rarity === "SSR");
  const unownedSSR = ssrSlots.filter((s) => !import_chunk_3G3L42YW.storage.isLotterySlotOwned(s));
  if (unownedSSR.length > 0) {
    const picked = unownedSSR[Math.floor(Math.random() * unownedSSR.length)];
    if (picked.type === "vehicle") return { kind: "vehicle", id: picked.vehicleId };
    if (picked.type === "trail") return { kind: "trail", id: picked.trailId };
    if (picked.type === "vfx") return { kind: "vfx", id: picked.vfxId };
  }
  const fallbackPool = [];
  for (const v of import_chunk_3G3L42YW.VEHICLE_CATALOG) {
    if (!import_chunk_3G3L42YW.storage.state.ownedVehicles.includes(v.id)) fallbackPool.push({ kind: "vehicle", id: v.id });
  }
  for (const t of import_chunk_3G3L42YW.TRAIL_CATALOG) {
    if (!import_chunk_3G3L42YW.storage.state.ownedTrails.includes(t.id)) fallbackPool.push({ kind: "trail", id: t.id });
  }
  for (const x of import_chunk_3G3L42YW.VFX_CATALOG) {
    if (!import_chunk_3G3L42YW.storage.state.ownedVfx.includes(x.id)) fallbackPool.push({ kind: "vfx", id: x.id });
  }
  if (fallbackPool.length > 0) {
    return fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
  }
  return null;
}
function grantCheckinReward(reward, multiplier = 1) {
  const m = multiplier;
  if (reward.type === "coins") {
    import_chunk_3G3L42YW.storage.addCoins(reward.amount * m);
    return `\u83B7\u5F97\u91D1\u5E01 \xD7${reward.amount * m}`;
  }
  if (reward.type === "items_bundle" && Array.isArray(reward.items)) {
    for (const it of reward.items) {
      import_chunk_3G3L42YW.storage.addItem(it.itemId, it.amount * m);
    }
    return `\u83B7\u5F97 ${reward.label}${m > 1 ? " (\u53CC\u500D!)" : ""}`;
  }
  if (reward.type === "item") {
    import_chunk_3G3L42YW.storage.addItem(reward.itemId, reward.amount * m);
    return `\u83B7\u5F97 ${reward.label}${m > 1 ? ` (\xD7${m}\u53CC\u500D!)` : ""}`;
  }
  if (reward.type === "trial") {
    import_chunk_3G3L42YW.storage.addTrialTrail(reward.trailId, reward.amount * m, true);
    return `\u83B7\u5F97 ${reward.label}${m > 1 ? " (\u53CC\u500D!)" : ""}`;
  }
  if (reward.type === "trial_vfx") {
    import_chunk_3G3L42YW.storage.addTrialVfx(reward.vfxId, reward.amount * m, true);
    return `\u83B7\u5F97 ${reward.label}${m > 1 ? " (\u53CC\u500D!)" : ""}`;
  }
  return "\u9886\u53D6\u6210\u529F";
}
function grantCheckinGrandBonus(round = 1) {
  if (round === 1) {
    const prize = pickNoviceGrandPermanentPrize();
    if (!prize) {
      import_chunk_3G3L42YW.storage.addCoins(300);
      return {
        message: "\u5DF2\u5168\u56FE\u9274\uFF0C\u81EA\u52A8\u6298\u7B97 \u91D1\u5E01 \xD7300",
        revealedPrize: { kind: "coins", id: "coins_300", name: "\u91D1\u5E01\xD7300", iconKey: "icon_coin_lg" }
      };
    }
    if (prize.kind === "vehicle") {
      const v = (0, import_chunk_3G3L42YW.getVehicleById)(prize.id);
      import_chunk_3G3L42YW.storage.unlockVehicle(prize.id);
      import_chunk_3G3L42YW.storage.equipVehicle(prize.id);
      return {
        message: `\u6C38\u4E45\u89E3\u9501\u8F7D\u5177\u300C${v.name}\u300D\u5E76\u5DF2\u88C5\u5907\uFF01`,
        revealedPrize: { kind: "vehicle", id: prize.id, name: v.name, iconKey: `icon_vehicle_${prize.id}` }
      };
    }
    if (prize.kind === "trail") {
      const t = (0, import_chunk_3G3L42YW.getTrailById)(prize.id);
      import_chunk_3G3L42YW.storage.unlockTrail(prize.id);
      import_chunk_3G3L42YW.storage.equipTrail(prize.id);
      return {
        message: `\u6C38\u4E45\u89E3\u9501\u8F66\u8F99\u300C${t.name}\u300D\u5E76\u5DF2\u88C5\u5907\uFF01`,
        revealedPrize: { kind: "trail", id: prize.id, name: t.name, iconKey: `icon_trail_${prize.id}` }
      };
    }
    const x = (0, import_chunk_3G3L42YW.getVfxById)(prize.id);
    import_chunk_3G3L42YW.storage.unlockVfx(prize.id);
    import_chunk_3G3L42YW.storage.equipVfx(prize.id);
    return {
      message: `\u6C38\u4E45\u89E3\u9501\u62D6\u5C3E\u300C${x.name}\u300D\u5E76\u5DF2\u88C5\u5907\uFF01`,
      revealedPrize: { kind: "vfx", id: prize.id, name: x.name, iconKey: x.particleKey }
    };
  }
  const bonusDraws = import_chunk_3G3L42YW.ECONOMY_CONFIG.CHECKIN_REPEAT_ROUND_BONUS_DRAWS || 2;
  import_chunk_3G3L42YW.storage.addBonusFreeDraws(bonusDraws);
  return {
    message: `\u83B7\u5F97 \u514D\u8D39\u62BD\u5956\u673A\u4F1A \xD7${bonusDraws}\uFF01`,
    revealedPrize: null
  };
}
var CheckinView = class {
  // Merged Pokémon-style blacked-out silhouette combining a vehicle + trail/VFX icon + golden '?' stamp
  drawMergedMysterySilhouette(ui, x, y, size) {
    const ctx = ui.ctx;
    const vehImg = import_chunk_3G3L42YW.assetLoader.getImage("icon_vehicle_ufo_saucer");
    const fxImg = import_chunk_3G3L42YW.assetLoader.getImage("particle_flame_ember") || import_chunk_3G3L42YW.assetLoader.getImage("icon_trail_rainbow_prism");
    const vehSil = vehImg ? getPokemonSilhouette("chk_sil_veh", vehImg) : null;
    const fxSil = fxImg ? getPokemonSilhouette("chk_sil_fx", fxImg) : null;
    const subS = Math.round(size * 0.72);
    ui.drawPixelIconBox(x + size - subS + 4, y + 2, subS, {
      selected: false,
      img: fxSil,
      bg: "#8C7A63",
      pad: 4
    });
    ui.drawPixelIconBox(x - 2, y + size - subS, subS, {
      selected: true,
      img: vehSil,
      bg: "#8C7A63",
      pad: 4
    });
    ctx.save();
    const bx = Math.round(x + size - 11);
    const by = Math.round(y + size - 13);
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.fillRect(bx, by, 16, 16);
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
    ctx.fillRect(bx + 2, by + 2, 12, 12);
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "900 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", bx + 8, by + 8.5);
    ctx.restore();
  }
  render(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const safeTop = ui.safeTop || 44;
    const st = import_chunk_3G3L42YW.storage.getCheckinStatus();
    ui.drawPixelBackdrop();
    ui.drawButton({
      id: "chk_back",
      x: 14,
      y: safeTop,
      w: 68,
      h: 34,
      label: "\u2190 \u9996\u9875",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 13,
      onClick: () => actions.onBackHome()
    });
    ui.drawCoinPill(88, safeTop, 104, 34, import_chunk_3G3L42YW.storage.state.coins);
    ui.drawPixelPanel(198, safeTop, 84, 34, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, shadow: 2, variant: "dialog" });
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "800 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`\u7B2C${st.round}\u8F6E \u8865${st.makeupRemaining}/${st.makeupLimit}`, 240, safeTop + 17);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 20px sans-serif";
    ctx.lineJoin = "miter";
    ctx.lineWidth = 5;
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.fillText("\u8DD1\u4E86\u4E2A\u5708 \xB7 7 \u65E5\u7B7E\u5230\u8C6A\u793C", w / 2 + 2, safeTop + 53);
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.strokeText("\u8DD1\u4E86\u4E2A\u5708 \xB7 7 \u65E5\u7B7E\u5230\u8C6A\u793C", w / 2, safeTop + 51);
    ctx.fillStyle = "#FEF08A";
    ctx.fillText("\u8DD1\u4E86\u4E2A\u5708 \xB7 7 \u65E5\u7B7E\u5230\u8C6A\u793C", w / 2, safeTop + 51);
    ctx.restore();
    const pad = 16;
    const bannerW = w - pad * 2;
    const bannerH = 78;
    const bannerY = safeTop + 70;
    const isFirstRound = st.round === 1;
    const bonusDraws = import_chunk_3G3L42YW.ECONOMY_CONFIG.CHECKIN_REPEAT_ROUND_BONUS_DRAWS || 2;
    ui.drawPixelPanel(pad, bannerY, bannerW, bannerH, {
      fill: st.bonusClaimed ? import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark : import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight,
      shadow: st.bonusClaimed ? 2 : 5,
      variant: st.bonusClaimed ? "window" : "gold"
    });
    const iconX = pad + 16;
    const iconY = bannerY + 14;
    if (isFirstRound) {
      if (st.bonusClaimed && st.round1Prize) {
        const revImg = import_chunk_3G3L42YW.assetLoader.getImage(st.round1Prize.iconKey);
        ui.drawPixelIconBox(iconX, iconY, 50, {
          selected: true,
          img: revImg,
          bg: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
          pad: 5
        });
      } else {
        this.drawMergedMysterySilhouette(ui, iconX, iconY, 50);
      }
    } else {
      const drawImg = import_chunk_3G3L42YW.assetLoader.getImage("icon_coin_lg");
      ui.drawPixelIconBox(iconX, iconY, 50, {
        selected: !st.bonusClaimed,
        img: drawImg,
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt,
        pad: 5
      });
      ctx.save();
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.fillRect(iconX + 28, iconY + 33, 24, 15);
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.orange;
      ctx.fillRect(iconX + 30, iconY + 35, 20, 11);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 9.5px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`\xD7${bonusDraws}`, iconX + 40, iconY + 40.5);
      ctx.restore();
    }
    const textX = pad + 78;
    const rightSlotW = 70;
    const barW = Math.max(88, bannerW - 78 - rightSlotW - 18);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = st.bonusClaimed ? import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted : import_chunk_3G3L42YW.PIXEL_PALETTE.redDark;
    ctx.font = "900 14px sans-serif";
    const grandTitle = isFirstRound ? st.bonusClaimed && st.round1Prize ? `\u795E\u79D8\u5927\u793C\uFF1A${st.round1Prize.name}` : "\u7D2F\u7B7E 7 \u6B21 \xB7 \u795E\u79D8\u6C38\u4E45\u5927\u793C" : `\u7D2F\u7B7E 7 \u6B21 \xB7 \u514D\u8D39\u62BD\u5956\u673A\u4F1A \xD7${bonusDraws}`;
    ctx.fillText(grandTitle, textX, bannerY + 22);
    ctx.fillStyle = st.bonusClaimed ? import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted : import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
    ctx.font = "700 11px sans-serif";
    const grandSub = isFirstRound ? st.bonusClaimed ? "\u5DF2\u6C38\u4E45\u89E3\u9501\u5E76\u88C5\u5907" : "\u6C38\u4E45\u9650\u5B9A\u8F7D\u5177\u6216\u7279\u6548\uFF08\u672A\u89E3\u9501\uFF09" : "\u6EE1\u7B7E\u989D\u5916\u8D60\u9001\uFF0C\u53EF\u514D\u8D39\u62C9\u6746";
    ctx.fillText(grandSub, textX, bannerY + 41);
    ui.drawPixelProgressBar(textX, bannerY + 52, barW, 14, st.claimedCount / 7, "xp");
    const rightX = pad + bannerW - 13 - rightSlotW;
    if (st.canClaimGrandBonus) {
      ui.drawButton({
        id: "chk_grand_claim_top",
        x: rightX,
        y: bannerY + 23,
        w: rightSlotW,
        h: 32,
        label: "\u9886\u53D6",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.orange,
        glow: true,
        fontSize: 13,
        onClick: () => actions.onClaimCheckinGrandBonus()
      });
    } else if (st.bonusClaimed) {
      ui.drawButton({
        id: "chk_grand_done",
        x: rightX,
        y: bannerY + 23,
        w: rightSlotW,
        h: 32,
        label: "\u5DF2\u9886\u53D6",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark,
        textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted,
        disabled: true,
        fontSize: 12
      });
    } else {
      ui.drawPixelPanel(rightX, bannerY + 23, rightSlotW, 32, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, shadow: 1, variant: "dialog" });
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.woodLight;
      ctx.font = "900 13px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`${st.claimedCount} / 7`, rightX + rightSlotW / 2, bannerY + 39);
    }
    const gap = 9;
    const cellW = (w - pad * 2 - gap * 2) / 3;
    const cellH = 98;
    const startY = bannerY + bannerH + 10;
    for (let i = 0; i < 6; i++) {
      const r = import_chunk_3G3L42YW.CHECKIN_REWARDS[i];
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = pad + col * (cellW + gap);
      const y = startY + row * (cellH + gap);
      const isDone = st.claimedDays.includes(r.day);
      const isToday = st.canClaimToday && r.day === st.currentDay;
      const isMissed = !isDone && r.day < st.currentDay;
      const isFuture = r.day > st.currentDay;
      ui.drawPixelPanel(x, y, cellW, cellH, {
        fill: isDone || isFuture ? import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark : isToday ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        shadow: isDone || isFuture ? 1 : 3,
        variant: isToday ? "gold" : "window"
      });
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "800 11px sans-serif";
      if (isToday) {
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.orange;
        ctx.fillText(`\u7B2C ${r.day} \u5929 \xB7 \u4ECA\u65E5`, x + cellW / 2, y + 17);
      } else if (isMissed) {
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.redDark;
        ctx.fillText(`\u7B2C ${r.day} \u5929 \xB7 \u6F0F\u7B7E`, x + cellW / 2, y + 17);
      } else {
        ctx.fillStyle = isDone || isFuture ? import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted : import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
        ctx.fillText(`\u7B2C ${r.day} \u5929`, x + cellW / 2, y + 17);
      }
      const rImg = !isDone ? import_chunk_3G3L42YW.assetLoader.getImage(r.iconKey) : null;
      ui.drawPixelIconBox(x + cellW / 2 - 20, y + 28, 40, {
        selected: isToday || r.highlight && !isDone && !isFuture,
        img: rImg,
        bg: isDone ? import_chunk_3G3L42YW.PIXEL_PALETTE.cream : r.type === "trial" || r.type === "trial_vfx" ? import_chunk_3G3L42YW.PIXEL_PALETTE.ink : import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt,
        pad: 4
      });
      if (isDone) {
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.cream;
        ctx.fillRect(Math.round(x + cellW / 2 - 15), Math.round(y + 39), 30, 18);
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark;
        ctx.font = "900 11.5px sans-serif";
        ctx.fillText("\u5DF2\u9886", x + cellW / 2, y + 48);
      } else if (isMissed && st.makeupRemaining > 0) {
        ui.registerHit(`chk_card_makeup_${r.day}`, x, y, cellW, cellH, () => {
          actions.onMakeupCheckin(r);
        });
      }
      ctx.fillStyle = isDone || isFuture ? import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.font = "800 10.5px sans-serif";
      ctx.fillText(r.label, x + cellW / 2, y + 81);
    }
    const d7 = import_chunk_3G3L42YW.CHECKIN_REWARDS[6];
    const d7Y = startY + 2 * (cellH + gap);
    const d7Done = st.claimedDays.includes(7);
    const d7Today = st.canClaimToday && st.currentDay === 7;
    const d7Future = st.currentDay < 7;
    const d7W = w - pad * 2;
    const d7H = 68;
    ui.drawPixelPanel(pad, d7Y, d7W, d7H, {
      fill: d7Done || d7Future ? import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark : d7Today ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      shadow: d7Done || d7Future ? 1 : 4,
      variant: d7Today ? "gold" : "window"
    });
    const d7Img = !d7Done ? import_chunk_3G3L42YW.assetLoader.getImage(d7.iconKey) : null;
    ui.drawPixelIconBox(pad + 16, d7Y + (d7H - 42) / 2, 42, {
      selected: d7Today,
      img: d7Img,
      bg: d7Done ? import_chunk_3G3L42YW.PIXEL_PALETTE.cream : import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt,
      pad: 4
    });
    if (d7Done) {
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.cream;
      ctx.fillRect(Math.round(pad + 21), Math.round(d7Y + d7H / 2 - 9), 32, 18);
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark;
      ctx.font = "900 11.5px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("\u5DF2\u9886", pad + 37, d7Y + d7H / 2);
    }
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = d7Today ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : d7Done || d7Future ? import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "900 14.5px sans-serif";
    ctx.fillText(d7Today ? "\u7B2C 7 \u5929 \xB7 \u4ECA\u65E5\u53EF\u9886" : "\u7B2C 7 \u5929 \xB7 \u6BCF\u65E5\u5956\u52B1", pad + 70, d7Y + 24);
    ctx.fillStyle = d7Done || d7Future ? import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted : import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
    ctx.font = "800 12.5px sans-serif";
    ctx.fillText(`${d7.label}\uFF08\u7B7E\u6EE1 7 \u5929\u5373\u53EF\u5F00\u542F\u9876\u90E8\u5927\u5956\uFF09`, pad + 70, d7Y + 46);
    const btnY = d7Y + d7H + 14;
    const btnW = w - 36;
    const todayReward = import_chunk_3G3L42YW.CHECKIN_REWARDS[st.currentDay - 1];
    const firstMissedDay = st.missedDays.length > 0 ? st.missedDays[0] : null;
    const firstMissedReward = firstMissedDay ? import_chunk_3G3L42YW.CHECKIN_REWARDS[firstMissedDay - 1] : null;
    if (st.canClaimGrandBonus) {
      ui.drawButton({
        id: "chk_grand_claim_bot",
        x: 18,
        y: btnY,
        w: btnW,
        h: 52,
        label: isFirstRound ? "\u5F00\u542F\u7D2F\u7B7E 7 \u6B21\u795E\u79D8\u6C38\u4E45\u5927\u793C" : `\u9886\u53D6\u7D2F\u7B7E 7 \u6B21\u989D\u5916\u5956\u52B1\uFF1A\u514D\u8D39\u62BD\u5956 \xD7${bonusDraws}`,
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.orange,
        glow: true,
        fontSize: 15,
        onClick: () => actions.onClaimCheckinGrandBonus()
      });
    } else if (st.canClaimToday && todayReward) {
      ui.drawButton({
        id: "chk_double",
        x: 18,
        y: btnY,
        w: btnW,
        h: 48,
        label: `\u770B\u89C6\u9891\u53CC\u500D\u9886\u53D6\uFF08\u7B2C ${st.currentDay} \u5929\uFF09`,
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.orange,
        glow: true,
        fontSize: 15,
        onClick: () => actions.onClaimCheckin(todayReward, true)
      });
      ui.drawButton({
        id: "chk_normal",
        x: 18,
        y: btnY + 56,
        w: btnW,
        h: 40,
        label: "\u666E\u901A\u9886\u53D6",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
        fontSize: 14,
        onClick: () => actions.onClaimCheckin(todayReward, false)
      });
      if (firstMissedReward && st.makeupRemaining > 0) {
        ui.drawButton({
          id: "chk_makeup",
          x: 18,
          y: btnY + 104,
          w: btnW,
          h: 40,
          label: `\u770B\u89C6\u9891\u8865\u7B7E\u7B2C ${firstMissedDay} \u5929\uFF08\u5269\u4F59\u8865\u7B7E ${st.makeupRemaining}/${st.makeupLimit}\uFF09`,
          bg: import_chunk_3G3L42YW.PIXEL_PALETTE.sky,
          fontSize: 13.5,
          onClick: () => actions.onMakeupCheckin(firstMissedReward)
        });
      }
    } else if (firstMissedReward && st.makeupRemaining > 0) {
      ui.drawButton({
        id: "chk_makeup",
        x: 18,
        y: btnY,
        w: btnW,
        h: 50,
        label: `\u770B\u89C6\u9891\u8865\u7B7E\u7B2C ${firstMissedDay} \u5929\uFF08\u5269\u4F59\u8865\u7B7E ${st.makeupRemaining}/${st.makeupLimit}\uFF09`,
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.sky,
        glow: true,
        fontSize: 14,
        onClick: () => actions.onMakeupCheckin(firstMissedReward)
      });
    } else {
      ui.drawButton({
        id: "chk_done",
        x: 18,
        y: btnY,
        w: btnW,
        h: 48,
        label: st.currentDay >= 7 ? "\u672C\u8F6E 7 \u65E5\u7B7E\u5230\u5DF2\u7ED3\u675F \xB7 \u660E\u65E5\u5F00\u542F\u65B0\u8F6E\u6B21" : `\u4ECA\u65E5\u5DF2\u7B7E\u5230 \xB7 \u660E\u65E5\u518D\u6765\u9886\u7B2C ${st.currentDay + 1} \u5929`,
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark,
        textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted,
        disabled: true,
        fontSize: 14
      });
    }
  }
};
var HomeView = class {
  constructor() {
    this.time = 0;
    this.levelPage = 0;
  }
  renderHome(ui, actions, dt) {
    this.time += dt;
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const botGrad = ctx.createLinearGradient(0, h * 0.52, 0, h);
    botGrad.addColorStop(0, "rgba(32, 20, 12, 0)");
    botGrad.addColorStop(0.55, "rgba(28, 18, 12, 0.36)");
    botGrad.addColorStop(0.84, "rgba(20, 14, 10, 0.64)");
    botGrad.addColorStop(1, "rgba(16, 11, 8, 0.80)");
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, h * 0.52, w, h * 0.48);
    const topY = ui.safeTop || 54;
    const safeRect = ui.safeRect || { left: 14, right: w - 14, top: topY, bottom: h - (ui.safeBottom || 24) };
    const safeW = Math.max(220, safeRect.right - safeRect.left);
    const barY = topY + 2;
    const pillLeft = Math.max(14, Math.round(safeRect.left));
    ui.drawCoinPill(pillLeft, barY, 108, 34, import_chunk_3G3L42YW.storage.state.coins);
    ui.drawButton({
      id: "home_settings",
      x: pillLeft + 114,
      y: barY,
      w: 52,
      h: 34,
      label: "\u8BBE\u7F6E",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 13.5,
      onClick: () => actions.onOpenSettings()
    });
    const titleY = Math.max(barY + 86, h * 0.19);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const logoImg = import_chunk_3G3L42YW.assetLoader.getImage("ui_logo_title");
    if (logoImg && logoImg.width > 0 && logoImg.height > 0) {
      const maxLogoW = Math.min(316, w - 36);
      const ratio = logoImg.height / logoImg.width;
      const drawW = maxLogoW;
      const drawH = Math.min(118, drawW * ratio);
      const finalW = drawH / ratio;
      ctx.drawImage(logoImg, (w - finalW) / 2, titleY - drawH / 2 - 4, finalW, drawH);
      const tagW = 204;
      const tagH = 26;
      const tagY = titleY + drawH / 2 + 2;
      ui.drawPixelPanel((w - tagW) / 2, tagY, tagW, tagH, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, shadow: 2, bevel: false, variant: "dialog" });
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.font = "900 12px sans-serif";
      ctx.fillText("\u8DD1\u4E86\u4E2A\u5708 \xB7 \u590D\u53E4\u50CF\u7D20\u76F2\u5F00\u6311\u6218", w / 2, tagY + tagH / 2 + 0.5);
    } else {
      ctx.font = "900 38px sans-serif";
      ctx.lineJoin = "miter";
      ctx.lineWidth = 7;
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.fillText("\u8DD1\u4E86\u4E2A\u5708", w / 2 + 3, titleY + 4);
      ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.strokeText("\u8DD1\u4E86\u4E2A\u5708", w / 2, titleY);
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
      ctx.fillText("\u8DD1\u4E86\u4E2A\u5708", w / 2, titleY);
    }
    ctx.restore();
    const safeBot = ui.safeBottom || 24;
    const freeLeft = import_chunk_3G3L42YW.storage.getFreeDrawsRemaining();
    const cardW = Math.min(324, Math.max(230, safeW - 8));
    const cardH = 82;
    const cardX = (w - cardW) / 2;
    const navY = h - safeBot - 56;
    const startY = navY - 74;
    const cardY = startY - cardH - 12;
    this.renderHomeSlotBanner(ui, cardX, cardY, cardW, cardH, freeLeft, actions);
    const curLevel = import_chunk_3G3L42YW.storage.state.unlockedLevel;
    const btnW = cardW;
    const btnX = cardX;
    ui.drawButton({
      id: "home_start",
      x: btnX,
      y: startY,
      w: btnW,
      h: 64,
      label: `\u5F00\u59CB\u76F2\u5F00 \xB7 \u7B2C ${curLevel} \u5173`,
      sublabel: import_chunk_3G3L42YW.LEVELS[curLevel - 1] ? import_chunk_3G3L42YW.LEVELS[curLevel - 1].name : "\u7ECF\u5178\u5927\u5706",
      bg: "#F97316",
      bgEnd: "#C2410C",
      border: "#FED7AA",
      glow: true,
      breatheHz: 1,
      breatheAmp: 0.015,
      fontSize: 19,
      onClick: () => actions.onStartLevel(curLevel)
    });
    const gap = 6;
    const subW = (btnW - gap * 3) / 4;
    const canCheckin = import_chunk_3G3L42YW.storage.canClaimCheckinToday();
    const codexProg = getCodexProgress();
    ui.drawButton({
      id: "home_checkin",
      x: btnX,
      y: navY,
      w: subW,
      h: 44,
      label: "7\u65E5\u7B7E\u5230",
      sublabel: canCheckin ? "\u53EF\u9886\u5956!" : "\u5DF2\u7B7E\u5230",
      bg: canCheckin ? import_chunk_3G3L42YW.PIXEL_PALETTE.green : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      border: canCheckin ? "#86EFAC" : import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      textColor: canCheckin ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12,
      onClick: () => actions.onOpenCheckin()
    });
    ui.drawButton({
      id: "home_codex",
      x: btnX + (subW + gap),
      y: navY,
      w: subW,
      h: 44,
      label: "\u5947\u9047\u56FE\u9274",
      sublabel: `${codexProg.unlocked}/${codexProg.total}`,
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12,
      onClick: () => actions.onOpenCodex()
    });
    ui.drawButton({
      id: "home_levels",
      x: btnX + (subW + gap) * 2,
      y: navY,
      w: subW,
      h: 44,
      label: "\u9009\u5173",
      sublabel: `${curLevel}/${import_chunk_3G3L42YW.TOTAL_LEVELS}`,
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12.5,
      onClick: () => actions.onOpenLevels()
    });
    ui.drawButton({
      id: "home_shop",
      x: btnX + (subW + gap) * 3,
      y: navY,
      w: subW,
      h: 44,
      label: "\u8F66\u5E93\u5546\u5E97",
      sublabel: "\u8F7D\u5177/\u7279\u6548",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12,
      onClick: () => actions.onOpenShop()
    });
  }
  renderHomeSlotBanner(ui, cardX, cardY, cardW, cardH, freeLeft, actions) {
    const ctx = ui.ctx;
    const rx = Math.round(cardX);
    const ry = Math.round(cardY);
    const rw = Math.round(cardW);
    const rh = Math.round(cardH);
    const bulbPhase = Math.floor(this.time * 4.5);
    ctx.save();
    ui.fillRoundRect(rx + 2, ry + 4, rw, rh, 6, "#2A160C");
    const bgGrad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
    bgGrad.addColorStop(0, "#A91D1D");
    bgGrad.addColorStop(0.5, "#7F1515");
    bgGrad.addColorStop(1, "#580E0E");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(rx + 4, ry + 4, rw - 8, rh - 8);
    ctx.fillStyle = "rgba(254, 240, 138, 0.07)";
    ctx.fillRect(rx + 8, ry + 8, rw - 16, 22);
    const cabFrameImg = import_chunk_3G3L42YW.assetLoader.getImage("px_slot_cabinet");
    if (cabFrameImg) {
      ui.draw9Slice(cabFrameImg, rx, ry, rw, rh, 42, 0.28);
    } else {
      ui.drawPixelPanel(rx, ry, rw, rh, {
        fill: import_chunk_3G3L42YW.PIXEL_PALETTE.redDark,
        border: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
        accent: bulbPhase % 2 === 0 ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright : import_chunk_3G3L42YW.PIXEL_PALETTE.gold,
        shadow: 0
      });
    }
    const bulbCount = Math.max(9, Math.floor((rw - 36) / 22));
    for (let i = 0; i < bulbCount; i++) {
      const bx = Math.round(rx + 18 + i * (rw - 36) / Math.max(1, bulbCount - 1));
      const topLit = (i + bulbPhase) % 2 === 0;
      const botLit = (i + bulbPhase + 1) % 2 === 0;
      ctx.fillStyle = topLit ? "#FFFBEB" : "#B45309";
      ctx.fillRect(bx - 2, ry + 3, 4, 4);
      ctx.fillStyle = botLit ? "#FFFBEB" : "#B45309";
      ctx.fillRect(bx - 2, ry + rh - 7, 4, 4);
    }
    const miniW = 66;
    const miniH = 60;
    const miniX = rx + 14;
    const miniY = ry + Math.round((rh - miniH) / 2) + 1;
    if (freeLeft > 0) {
      const glowAlpha = 0.2 + 0.14 * Math.sin(this.time * 5);
      const aura = ctx.createRadialGradient(
        miniX + miniW / 2,
        miniY + miniH / 2,
        4,
        miniX + miniW / 2,
        miniY + miniH / 2,
        40
      );
      aura.addColorStop(0, `rgba(250, 204, 21, ${glowAlpha.toFixed(3)})`);
      aura.addColorStop(1, "rgba(250, 204, 21, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(miniX - 10, miniY - 10, miniW + 20, miniH + 20);
    }
    const miniCabImg = import_chunk_3G3L42YW.assetLoader.getImage("px_home_slot_cabinet");
    ctx.imageSmoothingEnabled = false;
    if (miniCabImg) {
      ctx.drawImage(miniCabImg, miniX, miniY, miniW, miniH);
    } else {
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.red;
      ctx.fillRect(miniX, miniY, miniW, miniH);
      ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
      ctx.lineWidth = 2;
      ctx.strokeRect(miniX, miniY, miniW, miniH);
    }
    const sx = miniW / 48;
    const sy = miniH / 44;
    const coinSprite = import_chunk_3G3L42YW.assetLoader.getImage("px_coin");
    const reelConfigs = [
      { nx: 10, speed: 2.2, phase: 0 },
      { nx: 20, speed: 2.7, phase: 1.3 },
      { nx: 30, speed: 3.1, phase: 2.6 }
    ];
    for (let r = 0; r < 3; r++) {
      const rc = reelConfigs[r];
      const slotX = miniX + rc.nx * sx;
      const slotY = miniY + 16 * sy;
      const slotW = 8 * sx;
      const slotH = 13 * sy;
      ctx.save();
      const scrollPos = this.time * rc.speed + rc.phase;
      const baseIdx = Math.floor(scrollPos);
      const frac = scrollPos - baseIdx;
      const cellH = slotH;
      for (let offset = -1; offset <= 1; offset++) {
        const symIdx = ((baseIdx + offset) % 4 + 4) % 4;
        const cy = slotY + slotH / 2 + (offset - frac) * cellH;
        if (cy < slotY + 3 || cy > slotY + slotH - 3) continue;
        const cx = slotX + slotW / 2;
        if (symIdx === 0 && coinSprite) {
          const cs = Math.min(slotW - 1, 10);
          ctx.drawImage(coinSprite, Math.round(cx - cs / 2), Math.round(cy - cs / 2), cs, cs);
        } else if (symIdx === 1) {
          ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.red;
          ctx.font = "900 11px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("7", cx, cy + 0.5);
        } else if (symIdx === 2) {
          ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.gold;
          ctx.font = "900 10px sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("\u2605", cx, cy + 0.5);
        } else {
          ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.sky;
          ctx.fillRect(Math.round(cx - 3), Math.round(cy - 3), 6, 6);
          ctx.fillStyle = "#BAE6FD";
          ctx.fillRect(Math.round(cx - 2), Math.round(cy - 2), 2, 2);
        }
      }
      ctx.restore();
    }
    const leverPull = Math.pow(Math.max(0, Math.sin(this.time * 2.2)), 6);
    const mountX = miniX + miniW - 1;
    const mountY = miniY + 24;
    const mountImg = import_chunk_3G3L42YW.assetLoader.getImage("px_slot_lever_mount");
    const knobImg = import_chunk_3G3L42YW.assetLoader.getImage("px_slot_lever_knob");
    if (mountImg) {
      ctx.drawImage(mountImg, mountX, mountY, 9, 20);
    } else {
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.gold;
      ctx.fillRect(mountX, mountY, 7, 18);
    }
    const pivotX = mountX + 5;
    const pivotY = mountY + 10;
    const knobX = mountX + 10;
    const knobY = mountY - 8 + leverPull * 24;
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.lineWidth = 4.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(knobX, knobY);
    ctx.stroke();
    ctx.strokeStyle = "#E2E8F0";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(knobX, knobY);
    ctx.stroke();
    if (knobImg) {
      ctx.drawImage(knobImg, Math.round(knobX - 6), Math.round(knobY - 6), 12, 13);
    } else {
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
      ctx.fillRect(Math.round(knobX - 4), Math.round(knobY - 4), 8, 8);
      ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(Math.round(knobX - 4), Math.round(knobY - 4), 8, 8);
    }
    const textX = miniX + miniW + 18;
    const ctaW = freeLeft > 0 ? 64 : 52;
    const textMaxW = Math.max(88, rx + rw - ctaW - 14 - textX);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = "900 17px sans-serif";
    ctx.lineWidth = 3.5;
    ctx.lineJoin = "round";
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.strokeText("\u590D\u53E4\u5E78\u8FD0\u62C9\u6746\u673A", textX, ry + 30, textMaxW);
    ctx.fillStyle = "#FEF08A";
    ctx.fillText("\u590D\u53E4\u5E78\u8FD0\u62C9\u6746\u673A", textX, ry + 30, textMaxW);
    ctx.font = "700 11px sans-serif";
    ctx.fillStyle = freeLeft > 0 ? "#FDE68A" : import_chunk_3G3L42YW.PIXEL_PALETTE.cream;
    const subCopy = freeLeft > 0 ? `\u514D\u8D39\u62C9\u6746 \xD7${freeLeft} \xB7 \u8D62\u9650\u5B9ASSR` : "\u8D62\u9650\u5B9A\u8F7D\u5177 \xB7 \u8F66\u8F99 \xB7 \u62D6\u5C3E";
    ctx.fillText(subCopy, textX, ry + 54, textMaxW);
    ctx.restore();
    ui.registerHit("home_lottery", rx, ry, rw, rh, () => actions.onOpenLottery());
    ui.drawButton({
      id: "home_lottery_cta",
      x: rx + rw - ctaW - 12,
      y: ry + Math.round((rh - 34) / 2),
      w: ctaW,
      h: 34,
      label: freeLeft > 0 ? "\u514D\u8D39\u62C9!" : "\u8FDB\u5165",
      bg: freeLeft > 0 ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      bgEnd: freeLeft > 0 ? "#C2410C" : void 0,
      border: freeLeft > 0 ? "#FED7AA" : import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      textColor: freeLeft > 0 ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12.5,
      onClick: () => actions.onOpenLottery()
    });
  }
  renderLevelSelect(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const safeTop = ui.safeTop || 44;
    ui.drawPixelBackdrop();
    ui.drawButton({
      id: "levels_back",
      x: 16,
      y: safeTop,
      w: 72,
      h: 34,
      label: "\u2190 \u8FD4\u56DE",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 13.5,
      onClick: () => actions.onBackHome()
    });
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 19px sans-serif";
    ctx.lineJoin = "miter";
    ctx.lineWidth = 5;
    const headerLabel = `\u8DD1\u4E86\u4E2A\u5708 \xB7 \u5168\u90E8\u5173\u5361 (${import_chunk_3G3L42YW.TOTAL_LEVELS}\u5173)`;
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.fillText(headerLabel, w / 2 + 2, safeTop + 52);
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.strokeText(headerLabel, w / 2, safeTop + 50);
    ctx.fillStyle = "#FEF08A";
    ctx.fillText(headerLabel, w / 2, safeTop + 50);
    ctx.restore();
    const totalPages = Math.max(1, Math.ceil(import_chunk_3G3L42YW.LEVELS.length / 5));
    this.levelPage = Math.max(0, Math.min(totalPages - 1, this.levelPage));
    const tabY = safeTop + 72;
    const pad = 16;
    const gapX = 6;
    const gapY = 6;
    const cols = 5;
    const tabW = (w - pad * 2 - gapX * (cols - 1)) / cols;
    const tabH = 28;
    const unlocked = import_chunk_3G3L42YW.storage.state.unlockedLevel;
    for (let i = 0; i < totalPages; i++) {
      const row = Math.floor(i / cols);
      const col = i % cols;
      const active = this.levelPage === i;
      const firstId = i * 5 + 1;
      const lastId = Math.min(import_chunk_3G3L42YW.TOTAL_LEVELS, firstId + 4);
      const chapterUnlocked = firstId <= unlocked;
      ui.drawButton({
        id: `lvl_tab_${i}`,
        x: pad + col * (tabW + gapX),
        y: tabY + row * (tabH + gapY),
        w: tabW,
        h: tabH,
        label: `${firstId}-${lastId}`,
        bg: active ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : chapterUnlocked ? import_chunk_3G3L42YW.PIXEL_PALETTE.cream : import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark,
        border: active ? "#FED7AA" : import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
        textColor: active ? "#FFFFFF" : chapterUnlocked ? import_chunk_3G3L42YW.PIXEL_PALETTE.ink : import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted,
        fontSize: 11.5,
        onClick: () => {
          this.levelPage = i;
        }
      });
    }
    const startIdx = this.levelPage * 5;
    const chapterLevels = import_chunk_3G3L42YW.LEVELS.slice(startIdx, startIdx + 5);
    const tabsBottom = tabY + Math.ceil(totalPages / cols) * tabH + (Math.ceil(totalPages / cols) - 1) * gapY;
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
    ctx.font = "800 12.5px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`\u25B6 ${chapterLevels[0].chapter}`, 18, tabsBottom + 16);
    const safeBot = ui.safeBottom || 14;
    let y = tabsBottom + 30;
    const availH = Math.max(330, ui.height - safeBot - y - 6);
    const cardGap = 8;
    const rowH = Math.max(58, Math.min(72, Math.floor((availH - cardGap * 4) / 5)));
    for (const lvl of chapterLevels) {
      const isLocked = lvl.levelId > unlocked;
      const bestScore = import_chunk_3G3L42YW.storage.state.bestScores[lvl.levelId] || 0;
      const stars = import_chunk_3G3L42YW.storage.state.bestStars[lvl.levelId] || 0;
      const cardX = 16;
      const cardW = w - 32;
      ui.drawPixelPanel(cardX, y, cardW, rowH, {
        fill: isLocked ? import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        accent: !isLocked && stars >= 3 ? import_chunk_3G3L42YW.PIXEL_PALETTE.gold : lvl.mode === "mega" && !isLocked ? "#0F766E" : null,
        shadow: isLocked ? 2 : 4,
        variant: !isLocked && stars >= 3 ? "gold" : "window"
      });
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isLocked ? import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.font = "900 14.5px sans-serif";
      const titleText = `\u7B2C ${lvl.levelId} \u5173 \xB7 ${lvl.name}`;
      const titleMaxW = cardW - 166;
      ctx.fillText(titleText, cardX + 14, y + Math.round(rowH * 0.34), titleMaxW);
      const modeMeta = import_chunk_3G3L42YW.LEVEL_MODES[lvl.mode];
      if (modeMeta && modeMeta.label) {
        const titleW = Math.min(ctx.measureText(titleText).width, titleMaxW);
        const tagX = cardX + 20 + titleW;
        const tagW = modeMeta.label.length >= 4 ? 56 : 44;
        const tagH = 18;
        const tagY = y + Math.round(rowH * 0.34) - tagH / 2;
        if (tagX + tagW < cardX + cardW - 88) {
          ctx.fillStyle = isLocked ? import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt : modeMeta.bg;
          ctx.fillRect(tagX, tagY, tagW, tagH);
          ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(tagX, tagY, tagW, tagH);
          ctx.fillStyle = isLocked ? import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted : modeMeta.color;
          ctx.font = "900 9.5px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText(modeMeta.label, tagX + tagW / 2, tagY + tagH / 2 + 0.5);
          ctx.textAlign = "left";
        }
      }
      const scaleLabel = lvl.mode === "mega" ? ` \xB7 ${lvl.mapScale.toFixed(1)}\xD7\u5DE8\u56FE` : (lvl.mapScale || 1) >= 1.25 ? ` \xB7 \u5730\u56FE${lvl.mapScale.toFixed(1)}\xD7` : "";
      const starStr = isLocked ? `\u901A\u8FC7\u524D\u4E00\u5173\u89E3\u9501${scaleLabel}` : `${"\u2605".repeat(stars)}${"\u2606".repeat(3 - stars)}  \u6700\u9AD8 ${bestScore} \u5206${scaleLabel}`;
      ctx.fillStyle = isLocked ? import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted : stars > 0 ? import_chunk_3G3L42YW.PIXEL_PALETTE.woodLight : import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
      ctx.font = "700 12px sans-serif";
      ctx.fillText(starStr, cardX + 14, y + Math.round(rowH * 0.72), cardW - 104);
      if (!isLocked) {
        ui.drawButton({
          id: `lvl_play_${lvl.levelId}`,
          x: cardX + cardW - 12 - 70,
          y: y + Math.round((rowH - 34) / 2),
          w: 70,
          h: 34,
          label: "\u6311\u6218",
          bg: lvl.mode === "mega" ? "#0F766E" : import_chunk_3G3L42YW.PIXEL_PALETTE.sky,
          bgEnd: lvl.mode === "mega" ? "#115E59" : import_chunk_3G3L42YW.PIXEL_PALETTE.blue,
          fontSize: 13,
          onClick: () => actions.onStartLevel(lvl.levelId)
        });
      }
      y += rowH + cardGap;
    }
  }
};
var HudView = class {
  constructor() {
    this.animTime = 0;
  }
  render(ui, runner, actions, dt) {
    this.animTime += dt;
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const topY = ui.safeTop || 44;
    const safeBot = ui.safeBottom || 16;
    if (runner.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING) {
      this.renderActiveScreenEffects(ui, runner);
    }
    ui.drawButton({
      id: "hud_home",
      x: 12,
      y: topY,
      w: 58,
      h: 32,
      label: "\u9996\u9875",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 13,
      onClick: () => actions.onBackHome()
    });
    const lvlPillW = Math.min(204, w - 154);
    const lvlPillX = 76;
    ui.drawPixelPanel(lvlPillX, topY, lvlPillW, 32, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, shadow: 3, bevel: false });
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "900 12px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const activeStage = runner.getActiveStage ? runner.getActiveStage() : runner.level;
    const headerTitle = runner.level.mode === "relay" ? `\u63A5\u529B ${runner.relayStageIndex + 1}/${runner.relayStageCount} \xB7 ${activeStage.name}` : `\u8DD1\u4E86\u4E2A\u5708 \xB7 \u7B2C${runner.level.levelId}\u5173 ${runner.level.name}`;
    ctx.fillText(headerTitle, lvlPillX + lvlPillW / 2, topY + 16, lvlPillW - 14);
    if (runner.state === import_chunk_3G3L42YW.GAME_STATES.PREVIEW) {
      const total = Math.max(1, runner.level.difficulty.previewTime || 3);
      const remain = Math.max(1e-3, total - runner.stateTime);
      const step = Math.max(1, Math.min(3, Math.ceil(remain)));
      const beatElapsed = Math.max(0, Math.min(1, step - remain));
      const palette = step === 3 ? { top: "#FF7A7A", bot: "#DC2626", spark: "#FEF08A" } : step === 2 ? { top: "#FDBA74", bot: "#EA580C", spark: "#FEF08A" } : { top: "#FEF08A", bot: "#F59E0B", spark: "#FFFFFF" };
      this.renderArcadeCountdown(ui, `${step}`, beatElapsed, palette, false, topY);
    } else if (runner.state === import_chunk_3G3L42YW.GAME_STATES.TRANSITION_IN) {
      if (runner.stateTime < 0.82) {
        this.renderArcadeCountdown(
          ui,
          "GO!",
          Math.min(1, runner.stateTime / 0.82),
          { top: "#86EFAC", bot: "#16A34A", spark: "#FEF08A" },
          true,
          topY
        );
      }
    } else if (runner.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING) {
      const pct = runner.getProgressPercent();
      const barW = 148;
      const bx = (w - barW) / 2 + 12;
      const by = topY + 42;
      ui.drawPixelProgressBar(bx, by, barW, 24, pct / 100, "xp");
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.font = "900 11px sans-serif";
      ctx.fillText(`${pct}%`, bx + barW / 2, by + 12.5);
      this.renderMysteryStatusAndRoulette(ui, runner, topY);
    } else if (runner.state === import_chunk_3G3L42YW.GAME_STATES.TRANSITION_OUT) {
      ui.drawPixelPanel(w / 2 - 66, topY + 42, 132, 28, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.orange, border: import_chunk_3G3L42YW.PIXEL_PALETTE.ink, shadow: 3, bevel: false });
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "900 13px sans-serif";
      ctx.fillText("\u822A\u62CD\u9A8C\u6536\u4E2D...", w / 2, topY + 56);
    }
    if (runner.state === import_chunk_3G3L42YW.GAME_STATES.PREVIEW || runner.state === import_chunk_3G3L42YW.GAME_STATES.TRANSITION_IN || runner.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING) {
      this.renderHeartMeter(ui, runner, 12, topY + 40);
      this.renderModeAndBountyBadges(ui, runner, topY);
      if (runner.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING && runner.eventBanner) {
        this.renderEventBanner(ui, runner, topY);
      }
    }
    if (runner.state === import_chunk_3G3L42YW.GAME_STATES.PREVIEW) {
      this.renderPreviewFloatingControls(ui, runner, actions, safeBot);
    } else if (runner.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING || runner.state === import_chunk_3G3L42YW.GAME_STATES.TRANSITION_IN) {
      this.renderPlayingFloatingControls(ui, runner, actions, safeBot);
    }
  }
  // Punchy 16-bit arcade 3-2-1-GO! countdown floating cleanly above the 3D track preview (zero obstruction!)
  renderArcadeCountdown(ui, text, beatT, palette, isGo, topY) {
    const ctx = ui.ctx;
    const cx = ui.width / 2;
    const cy = topY + 86;
    let scale = 1;
    if (beatT < 0.13) {
      const u = beatT / 0.13;
      scale = 2.35 - 1.43 * (1 - Math.pow(1 - u, 3));
    } else if (beatT < 0.25) {
      const u = (beatT - 0.13) / 0.12;
      scale = 0.92 + 0.14 * Math.sin(u * Math.PI);
    } else if (isGo && beatT > 0.65) {
      const u = (beatT - 0.65) / 0.35;
      scale = 1 + u * 0.28;
    }
    const alpha = isGo ? beatT > 0.62 ? Math.max(0, 1 - (beatT - 0.62) / 0.38) : 1 : beatT > 0.84 ? Math.max(0, 1 - (beatT - 0.84) / 0.16) : 1;
    let sx = 0;
    let sy = 0;
    if (beatT < 0.14) {
      const amp = (1 - beatT / 0.14) * (isGo ? 6 : 4);
      sx = Math.round(Math.sin(beatT * 240) * amp);
      sy = Math.round(Math.cos(beatT * 290) * amp * 0.7);
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(cx + sx), Math.round(cy + sy));
    if (beatT < 0.48) {
      const u = beatT / 0.48;
      const ease = 1 - Math.pow(1 - u, 2.5);
      const ringR = (isGo ? 26 : 18) + ease * (isGo ? 64 : 42);
      const ringAlpha = (1 - u) * 0.85;
      ctx.save();
      ctx.globalAlpha = alpha * ringAlpha;
      ctx.strokeStyle = palette.spark;
      ctx.lineWidth = Math.max(2, 5 * (1 - u));
      ctx.beginPath();
      ctx.moveTo(0, -ringR * 0.58);
      ctx.lineTo(ringR, 0);
      ctx.lineTo(0, ringR * 0.58);
      ctx.lineTo(-ringR, 0);
      ctx.closePath();
      ctx.stroke();
      const sparkCount = isGo ? 10 : 8;
      for (let i = 0; i < sparkCount; i++) {
        const ang = i / sparkCount * Math.PI * 2 + (isGo ? 0.15 : 0.39);
        const dist = (isGo ? 22 : 16) + ease * (isGo ? 76 : 48);
        const px = Math.round(Math.cos(ang) * dist);
        const py = Math.round(Math.sin(ang) * dist * 0.62);
        const sz = Math.max(4, Math.round((isGo ? 8 : 6) * (1 - u * 0.6)));
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
        ctx.fillRect(px - sz / 2 - 1, py - sz / 2 - 1, sz + 2, sz + 2);
        ctx.fillStyle = i % 2 === 0 ? palette.spark : palette.top;
        ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
      }
      ctx.restore();
    }
    if (isGo) {
      const streakOff = 68 + beatT * 34;
      ctx.save();
      ctx.globalAlpha = alpha * 0.92;
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const ly = (i - 1) * 12;
          const lw = i === 1 ? 26 : 16;
          const lx = dir > 0 ? streakOff : -streakOff - lw;
          ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
          ctx.fillRect(Math.round(lx) - 1, ly - 3, lw + 2, 6);
          ctx.fillStyle = i === 1 ? "#FEF08A" : "#86EFAC";
          ctx.fillRect(Math.round(lx), ly - 2, lw, 4);
        }
      }
      ctx.restore();
    }
    ctx.scale(scale, scale);
    const fontSize = isGo ? 58 : 56;
    ctx.font = `italic 900 ${fontSize}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "miter";
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.fillText(text, 4, 6);
    ctx.fillText(text, 2, 4);
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.lineWidth = 9;
    ctx.strokeText(text, 0, 0);
    const grad = ctx.createLinearGradient(0, -fontSize * 0.45, 0, fontSize * 0.45);
    grad.addColorStop(0, palette.top);
    grad.addColorStop(1, palette.bot);
    ctx.fillStyle = grad;
    ctx.fillText(text, 0, 0);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.strokeText(text, -1, -1.5);
    ctx.restore();
  }
  renderHeartMeter(ui, runner, x, y) {
    var _a;
    const ctx = ui.ctx;
    const maxHp = runner.maxHp || 3;
    const hp = Math.max(0, (_a = runner.hp) != null ? _a : maxHp);
    const hurt = (runner.hpHurtFlash || 0) > 0;
    const shakeX = hurt ? Math.round(Math.sin(this.animTime * 65) * 3) : 0;
    const pillW = 86;
    const pillH = 28;
    ui.drawPixelPanel(x + shakeX, y, pillW, pillH, {
      fill: hurt ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      shadow: 2,
      variant: hurt ? "solid" : "dialog"
    });
    const fullImg = import_chunk_3G3L42YW.assetLoader.getImage("px_heart_full");
    const emptyImg = import_chunk_3G3L42YW.assetLoader.getImage("px_heart_empty");
    const hs = 20;
    const gap = 4;
    const startX = Math.round(x + shakeX + (pillW - (maxHp * hs + (maxHp - 1) * gap)) / 2);
    const startY = Math.round(y + (pillH - hs) / 2);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < maxHp; i++) {
      const hx = startX + i * (hs + gap);
      const img = i < hp ? fullImg : emptyImg;
      if (img) {
        ctx.drawImage(img, hx, startY, hs, hs);
      } else {
        ctx.fillStyle = i < hp ? import_chunk_3G3L42YW.PIXEL_PALETTE.red : import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted;
        ctx.font = "15px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(i < hp ? "\u2665" : "\u2661", hx + hs / 2, startY + hs / 2);
      }
    }
    ctx.restore();
  }
  renderActiveScreenEffects(ui, runner) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    if (runner.hpHurtFlash > 0) {
      const a = Math.min(1, runner.hpHurtFlash / 0.55) * 0.58;
      ctx.save();
      ctx.strokeStyle = `rgba(220, 38, 38, ${a})`;
      ctx.lineWidth = 14;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.restore();
    }
    if (runner.blackHolePull > 0.08) {
      const a = Math.min(0.62, runner.blackHolePull * 0.65) * (0.8 + 0.2 * Math.sin(this.animTime * 11));
      ctx.save();
      ctx.strokeStyle = `rgba(147, 51, 234, ${a})`;
      ctx.lineWidth = 12;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.restore();
    }
    if (runner.effects.poison) {
      const ef = runner.effects.poison;
      const fade = ef.timer < 0.5 ? ef.timer / 0.5 : 1;
      const pulse = 0.78 + 0.22 * Math.sin(this.animTime * 9);
      const pvImg = import_chunk_3G3L42YW.assetLoader.getImage("ui_poison_vignette");
      ctx.save();
      ctx.globalAlpha = fade * pulse * 0.92;
      if (pvImg) {
        ctx.drawImage(pvImg, 0, 0, w, h);
      } else {
        ctx.strokeStyle = "#A855F7";
        ctx.lineWidth = 18;
        ctx.strokeRect(0, 0, w, h);
      }
      ctx.restore();
    }
    if (runner.effects.ice) {
      const ef = runner.effects.ice;
      const fade = ef.timer < 0.5 ? ef.timer / 0.5 : 1;
      const pulse = 0.76 + 0.24 * Math.sin(this.animTime * 6);
      const iceImg = import_chunk_3G3L42YW.assetLoader.getImage("ui_ice_vignette");
      ctx.save();
      ctx.globalAlpha = fade * pulse * 0.94;
      if (iceImg) {
        ctx.drawImage(iceImg, 0, 0, w, h);
      } else {
        const borderGrad = ctx.createLinearGradient(0, 0, w, h);
        borderGrad.addColorStop(0, "rgba(56, 189, 248, 0.75)");
        borderGrad.addColorStop(0.5, "rgba(186, 230, 253, 0.55)");
        borderGrad.addColorStop(1, "rgba(14, 165, 233, 0.75)");
        ctx.strokeStyle = borderGrad;
        ctx.lineWidth = 14;
        ctx.strokeRect(4, 4, w - 8, h - 8);
      }
      ctx.restore();
    }
    if (runner.effects.chili) {
      const ef = runner.effects.chili;
      const fade = ef.timer < 0.4 ? ef.timer / 0.4 : 1;
      ctx.save();
      ctx.globalAlpha = fade * 0.65;
      ctx.strokeStyle = "#FB923C";
      ctx.lineWidth = 3;
      for (let i = 0; i < 10; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const x = side > 0 ? 10 + i * 5 % 24 : w - 10 - i * 5 % 24;
        const y = (this.animTime * 900 + i * 117) % (h + 120) - 60;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 64);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (runner.radarPulseTimer > 1.2) {
      const u = (1.85 - runner.radarPulseTimer) / 0.65;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - u) * 0.75;
      ctx.strokeStyle = "#22D3EE";
      ctx.lineWidth = 6 * (1 - u) + 1.5;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.5, 24 + u * Math.max(w, h) * 0.65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (runner.effects.ink) {
      const ef = runner.effects.ink;
      const elapsed = ef.maxTimer - ef.timer;
      const dripFactor = ef.timer < 0.95 ? 1 - ef.timer / 0.95 : 0;
      const alpha = ef.timer < 0.8 ? ef.timer / 0.8 : 1;
      const inkImg = import_chunk_3G3L42YW.assetLoader.getImage("ui_splat_ink");
      ctx.save();
      for (const b of ef.blobs) {
        const localT = elapsed - b.delay;
        if (localT < 0) continue;
        const slam = Math.min(1, localT / 0.14);
        const popScale = 1.45 - 0.45 * (1 - Math.pow(1 - slam, 3));
        const bx = b.nx * w;
        const by = b.ny * h + dripFactor * dripFactor * 125;
        const sz = Math.min(w, h) * b.scale * popScale;
        ctx.save();
        ctx.globalAlpha = alpha * 0.94;
        ctx.translate(bx, by);
        ctx.rotate(b.rot);
        if (inkImg) {
          ctx.drawImage(inkImg, -sz / 2, -sz / 2, sz, sz);
        } else {
          ctx.fillStyle = "#3B0764";
          ctx.beginPath();
          ctx.arc(0, 0, sz * 0.36, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }
  }
  renderMysteryStatusAndRoulette(ui, runner, topY) {
    const ctx = ui.ctx;
    const w = ui.width;
    const badges = [];
    if (runner.shieldActive) {
      badges.push({ label: "\u62A4\u76FE", bg: "rgba(6, 78, 59, 0.86)", border: "#FACC15", color: "#FEF08A" });
    }
    if (runner.doubleCoinsActive) {
      badges.push({ label: "\u91D1\u5E01\xD72", bg: "rgba(66, 32, 6, 0.86)", border: "#FACC15", color: "#FEF08A" });
    }
    if (runner.radarPulseTimer > 0) {
      badges.push({ label: `\u900F\u89C6 ${runner.radarPulseTimer.toFixed(1)}s`, bg: "rgba(8, 51, 68, 0.88)", border: "#22D3EE", color: "#CFFAFE" });
    }
    if (runner.effects.poison) {
      badges.push({ label: `\u53CD\u8F6C ${runner.effects.poison.timer.toFixed(1)}s`, bg: "rgba(88, 28, 135, 0.9)", border: "#E879F9", color: "#FDF4FF" });
    }
    if (runner.effects.ice) {
      badges.push({ label: `\u51B0\u51BB ${runner.effects.ice.timer.toFixed(1)}s`, bg: "rgba(12, 74, 110, 0.9)", border: "#38BDF8", color: "#E0F2FE" });
    }
    if (runner.effects.chili) {
      badges.push({ label: `\u66B4\u8D70 ${runner.effects.chili.timer.toFixed(1)}s`, bg: "rgba(127, 29, 29, 0.9)", border: "#FB7185", color: "#FFE4E6" });
    }
    if (runner.blackHolePull > 0.14) {
      badges.push({ label: "\u9ED1\u6D1E\u5F15\u529B\u62C9\u626F", bg: "rgba(88, 28, 135, 0.92)", border: "#C084FC", color: "#F3E8FF" });
    }
    if (badges.length > 0) {
      let bx = w - 12;
      const by = topY + 42;
      ctx.save();
      ctx.font = "700 10.5px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const b of badges) {
        const bw = Math.max(66, ctx.measureText(b.label).width + 18);
        bx -= bw;
        ui.fillRoundRect(bx, by, bw, 22, 11, b.bg);
        ui.strokeRoundRect(bx, by, bw, 22, 11, b.border, 1.2);
        ctx.fillStyle = b.color;
        ctx.fillText(b.label, bx + bw / 2, by + 11);
        bx -= 6;
      }
      ctx.restore();
    }
    if (runner.roulette) {
      const r = runner.roulette;
      const ev = MYSTERY_EVENTS[r.displayIdx % MYSTERY_EVENTS.length];
      const h = ui.height;
      const locked = Boolean(r.locked);
      const flash = locked || Math.sin(r.elapsed * 32) > 0;
      ctx.save();
      ctx.fillStyle = "rgba(42, 26, 16, 0.42)";
      ctx.fillRect(0, 0, w, h);
      const cardW = 224;
      const cardH = 166;
      const cx = (w - cardW) / 2;
      const cy = Math.max(topY + 86, h * 0.34);
      ui.drawPixelPanel(cx, cy, cardW, cardH, {
        fill: locked ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        accent: locked ? ev.kind === "penalty" ? import_chunk_3G3L42YW.PIXEL_PALETTE.red : import_chunk_3G3L42YW.PIXEL_PALETTE.green : import_chunk_3G3L42YW.PIXEL_PALETTE.gold,
        shadow: 6,
        variant: locked ? "gold" : "ornate"
      });
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = locked ? ev.kind === "penalty" ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark : import_chunk_3G3L42YW.PIXEL_PALETTE.woodLight;
      ctx.font = "900 13.5px sans-serif";
      ctx.fillText(locked ? `\u547D\u4E2D\uFF1A${ev.name}` : "\u547D\u8FD0\u4E8B\u4EF6\u62BD\u53D6\u4E2D \xB7 \u5DF2\u6682\u505C", w / 2, cy + 24);
      const boxS = 78;
      const bx = (w - boxS) / 2;
      const by = cy + 44;
      const evImg = ev.iconKey ? import_chunk_3G3L42YW.assetLoader.getImage(ev.iconKey) : null;
      ui.drawPixelIconBox(bx, by, boxS, {
        selected: flash,
        img: evImg,
        emoji: ev.icon,
        bg: flash ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt,
        pad: 9
      });
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.font = "800 12px sans-serif";
      ctx.fillText(locked ? ev.desc : ev.shortName, w / 2, cy + cardH - 22);
      ctx.restore();
      return;
    }
    if (runner.eventBanner) {
      this.renderEventBanner(ui, runner, topY);
    }
  }
  renderModeAndBountyBadges(ui, runner, topY) {
    const ctx = ui.ctx;
    const w = ui.width;
    const modeMeta = import_chunk_3G3L42YW.LEVEL_MODES[runner.level.mode];
    if (runner.state === import_chunk_3G3L42YW.GAME_STATES.PREVIEW && modeMeta && modeMeta.label) {
      const badgeText = runner.level.mode === "mega" ? `${modeMeta.label} ${(runner.level.mapScale || 2).toFixed(1)}\xD7` : modeMeta.label;
      ctx.save();
      ctx.font = "900 11.5px sans-serif";
      const mw = Math.max(60, Math.ceil(ctx.measureText(badgeText).width) + 18);
      const mx = w - mw - 12;
      const my = topY + 42;
      ctx.fillStyle = modeMeta.bg;
      ctx.fillRect(mx, my, mw, 24);
      ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(mx, my, mw, 24);
      ctx.fillStyle = modeMeta.color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(badgeText, mx + mw / 2, my + 12.5);
      ctx.restore();
    }
    if (runner.pendingBounty) {
      const b = runner.pendingBounty;
      const starReq = "\u2605".repeat(b.requiredStars);
      const label = `\u6682\u5B58\u5927\u5956\uFF1A${b.shortName}  [\u9700${starReq}\u901A\u5173]`;
      ctx.save();
      ctx.font = "900 11px sans-serif";
      const tw = ctx.measureText(label).width;
      const bw = Math.min(w - 20, Math.max(232, Math.ceil(tw) + 52));
      const bh = 30;
      const bx = (w - bw) / 2;
      const by = topY + 74;
      ui.drawPixelPanel(bx, by, bw, bh, {
        fill: import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight,
        accent: import_chunk_3G3L42YW.PIXEL_PALETTE.gold,
        shadow: 2,
        variant: "gold"
      });
      const icImg = b.iconKey ? import_chunk_3G3L42YW.assetLoader.getImage(b.iconKey) : null;
      if (icImg) {
        ctx.drawImage(icImg, Math.round(bx + 10), Math.round(by + 5), 20, 20);
      }
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(label, bx + (icImg ? 35 : 14), by + bh / 2 + 0.5, bw - 48);
      ctx.restore();
    }
  }
  renderEventBanner(ui, runner, topY) {
    const ctx = ui.ctx;
    const w = ui.width;
    const b = runner.eventBanner;
    if (!b) return;
    const elapsed = b.maxTimer - b.timer;
    const pop = Math.min(1, elapsed / 0.16);
    const scale = 1.25 - 0.25 * (1 - Math.pow(1 - pop, 3));
    const alpha = b.timer < 0.35 ? Math.max(0, b.timer / 0.35) : 1;
    const bw = Math.min(308, w - 28);
    const bh = 58;
    const bx = (w - bw) / 2;
    const by = topY + (runner.pendingBounty ? 108 : 74);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(w / 2, by + bh / 2);
    ctx.scale(scale, scale);
    ctx.translate(-w / 2, -(by + bh / 2));
    ui.drawPixelPanel(bx, by, bw, bh, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, accent: b.accent, shadow: 4 });
    const iconImg = b.iconKey ? import_chunk_3G3L42YW.assetLoader.getImage(b.iconKey) : null;
    ui.drawPixelIconBox(bx + 8, by + 7, 44, {
      selected: true,
      img: iconImg,
      emoji: b.icon,
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt,
      pad: 5
    });
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "900 14px sans-serif";
    ctx.fillText(b.title, bx + 60, by + 21, bw - 70);
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
    ctx.font = "700 11px sans-serif";
    ctx.fillText(b.subtitle, bx + 60, by + 41, bw - 70);
    ctx.restore();
  }
  renderPreviewFloatingControls(ui, runner, actions, safeBot) {
    const w = ui.width;
    const h = ui.height;
    const items = import_chunk_3G3L42YW.storage.state.items;
    const pad = 14;
    const gap = 8;
    const totalW = Math.min(344, w - pad * 2);
    const startX = (w - totalW) / 2;
    const colW = (totalW - gap * 2) / 3;
    const launchY = h - safeBot - 60;
    const itemY = launchY - 56;
    ui.drawButton({
      id: "pre_ghost",
      x: startX,
      y: itemY,
      w: colW,
      h: 44,
      label: `\u865A\u5F71(${items.ghostGuide || 0})`,
      sublabel: runner.equippedGhostGuide ? "\u5DF2\u88C5\u5907" : "",
      bg: runner.equippedGhostGuide ? import_chunk_3G3L42YW.PIXEL_PALETTE.blue : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: runner.equippedGhostGuide ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12.5,
      disabled: !runner.equippedGhostGuide && (items.ghostGuide || 0) <= 0,
      onClick: () => actions.onToggleItem("ghostGuide")
    });
    ui.drawButton({
      id: "pre_wide",
      x: startX + colW + gap,
      y: itemY,
      w: colW,
      h: 44,
      label: `\u5BBD\u8F6E(${items.wideWheel || 0})`,
      sublabel: runner.equippedWideWheel ? "\u5DF2\u88C5\u5907" : "",
      bg: runner.equippedWideWheel ? import_chunk_3G3L42YW.PIXEL_PALETTE.green : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: runner.equippedWideWheel ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12.5,
      disabled: !runner.equippedWideWheel && (items.wideWheel || 0) <= 0,
      onClick: () => actions.onToggleItem("wideWheel")
    });
    ui.drawButton({
      id: "pre_shield",
      x: startX + (colW + gap) * 2,
      y: itemY,
      w: colW,
      h: 44,
      label: `\u62A4\u76FE(${items.shield || 0})`,
      sublabel: runner.equippedShield ? "\u5DF2\u88C5\u5907" : "",
      bg: runner.equippedShield ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: runner.equippedShield ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12.5,
      disabled: !runner.equippedShield && (items.shield || 0) <= 0,
      onClick: () => actions.onToggleItem("shield")
    });
    ui.drawButton({
      id: "pre_launch",
      x: startX,
      y: launchY,
      w: totalW,
      h: 52,
      label: "\u7ACB\u5373\u53D1\u8F66",
      bg: "#F97316",
      bgEnd: "#C2410C",
      border: "#FED7AA",
      glow: true,
      fontSize: 17.5,
      onClick: () => actions.onLaunchNow()
    });
  }
  renderPlayingFloatingControls(ui, runner, actions, safeBot) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    if (runner.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING && runner.controller.isDragging && runner.controller.touchPos) {
      const { x: tx, y: ty } = runner.controller.touchPos;
      const sv = runner.controller.swipeVisual;
      const isPoison = runner.isPoisonActive();
      const isIce = runner.isIceDriftActive();
      const ringColor = isPoison ? "#E879F9" : isIce ? "#7DD3FC" : "#38BDF8";
      ctx.save();
      ctx.beginPath();
      ctx.arc(tx, ty, 26, 0, Math.PI * 2);
      ctx.fillStyle = isPoison ? "rgba(168, 85, 247, 0.22)" : "rgba(56, 189, 248, 0.16)";
      ctx.fill();
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      if (Math.abs(sv) > 0.08) {
        ctx.fillStyle = ringColor;
        ctx.font = "800 16px sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(sv < 0 ? "\u25C0" : "\u25B6", tx + (sv < 0 ? -38 : 38), ty);
      }
      ctx.restore();
    }
    const pad = 12;
    const gap = 8;
    const barY = h - safeBot - 44;
    const itemRowY = barY - 42;
    const radars = import_chunk_3G3L42YW.storage.state.items.radarPulse || 0;
    const shields = import_chunk_3G3L42YW.storage.state.items.shield || 0;
    const pillW = Math.min(118, (w - pad * 2 - gap) / 2);
    ui.drawButton({
      id: "play_radar",
      x: pad,
      y: itemRowY,
      w: pillW,
      h: 34,
      label: runner.radarPulseTimer > 0 ? `\u663E\u5F62 ${runner.radarPulseTimer.toFixed(1)}s` : `\u900F\u89C6(${radars})`,
      bg: runner.radarPulseTimer > 0 ? import_chunk_3G3L42YW.PIXEL_PALETTE.sky : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: runner.radarPulseTimer > 0 ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12,
      disabled: runner.radarPulseTimer > 0 || radars <= 0 || runner.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING,
      onClick: () => actions.onRadarPulse()
    });
    ui.drawButton({
      id: "play_shield",
      x: w - pad - pillW,
      y: itemRowY,
      w: pillW,
      h: 34,
      label: runner.shieldActive ? "\u62A4\u76FE\u751F\u6548\u4E2D" : `\u62A4\u76FE(${shields})`,
      bg: runner.shieldActive ? import_chunk_3G3L42YW.PIXEL_PALETTE.green : import_chunk_3G3L42YW.PIXEL_PALETTE.orange,
      textColor: "#FFFFFF",
      fontSize: 12,
      disabled: runner.shieldActive || shields <= 0 || runner.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING,
      onClick: () => actions.onActivateShield()
    });
    const totalBarW = w - pad * 2 - gap * 3;
    const restartW = Math.round(totalBarW * 0.19);
    const finishW = Math.round(totalBarW * 0.29);
    const midW = Math.floor((totalBarW - restartW - finishW) / 2);
    const freePeekLeft = Math.max(0, (runner.level.difficulty.peekLimit || 0) - runner.peeksUsed);
    const drones = import_chunk_3G3L42YW.storage.state.items.drone || 0;
    ui.drawButton({
      id: "play_restart",
      x: pad,
      y: barY,
      w: restartW,
      h: 36,
      label: "\u91CD\u5F00",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 11.5,
      onClick: () => actions.onRestart()
    });
    ui.drawButton({
      id: "play_drone",
      x: pad + restartW + gap,
      y: barY,
      w: midW,
      h: 36,
      label: `\u65E0\u4EBA\u673A(${drones})`,
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.sky,
      fontSize: 11.5,
      disabled: drones <= 0 || runner.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING,
      onClick: () => actions.onDronePeek()
    });
    ui.drawButton({
      id: "play_peek",
      x: pad + restartW + midW + gap * 2,
      y: barY,
      w: midW,
      h: 36,
      label: `\u5077\u770B(${freePeekLeft})`,
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 11.5,
      disabled: freePeekLeft <= 0 || runner.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING,
      onClick: () => actions.onFreePeek()
    });
    ui.drawButton({
      id: "play_finish",
      x: w - pad - finishW,
      y: barY - 2,
      w: finishW,
      h: 40,
      label: "\u7ED3\u675F\u6253\u5206",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.green,
      bgEnd: import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark,
      glow: true,
      fontSize: 12.5,
      disabled: runner.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING,
      onClick: () => actions.onFinishNow()
    });
  }
};
var THEME_MAP = {
  level_fail: {
    kickerDefault: "K.O. \u66B4\u51FB\u70B9\u8BC4",
    kickerPrefix: "\u2605 ",
    bgTop: "#B91C1C",
    bgMid: "#991B1B",
    bgBot: "#7F1D1D",
    stripeA: "#FACC15",
    stripeB: "#2A1A10",
    kickerBg: "#FACC15",
    kickerText: "#2A1A10",
    textFill: "#FFF8E7",
    textShadow: "#2A1A10",
    sparkColors: ["#FACC15", "#FB923C", "#FFF8E7", "#EF4444"],
    flashColor: "rgba(254, 226, 226, ",
    speedColor: "rgba(254, 240, 138, "
  },
  level_win: {
    kickerDefault: "STAGE CLEAR!",
    kickerPrefix: "\u2605 ",
    bgTop: "#16A34A",
    bgMid: "#15803D",
    bgBot: "#166534",
    stripeA: "#FACC15",
    stripeB: "#FFF8E7",
    kickerBg: "#FACC15",
    kickerText: "#2A1A10",
    textFill: "#FEF9C3",
    textShadow: "#2A1A10",
    sparkColors: ["#FACC15", "#4ADE80", "#FFF8E7", "#38BDF8"],
    flashColor: "rgba(254, 249, 195, ",
    speedColor: "rgba(255, 248, 231, "
  },
  lottery_fail: {
    kickerDefault: "\u624B\u6C14\u70B9\u8BC4",
    kickerPrefix: "\u2605 ",
    bgTop: "#1D4ED8",
    bgMid: "#1E40AF",
    bgBot: "#1E3A8A",
    stripeA: "#F59E0B",
    stripeB: "#2A1A10",
    kickerBg: "#F59E0B",
    kickerText: "#2A1A10",
    textFill: "#FFF8E7",
    textShadow: "#2A1A10",
    sparkColors: ["#FACC15", "#38BDF8", "#FFF8E7", "#FB923C"],
    flashColor: "rgba(224, 242, 254, ",
    speedColor: "rgba(186, 230, 253, "
  },
  lottery_win: {
    kickerDefault: "JACKPOT! \u6B27\u7687\u964D\u4E34",
    kickerPrefix: "\u2605 ",
    bgTop: "#D97706",
    bgMid: "#B45309",
    bgBot: "#92400E",
    stripeA: "#FEF08A",
    stripeB: "#B91C1C",
    kickerBg: "#DC2626",
    kickerText: "#FEF08A",
    textFill: "#FEF08A",
    textShadow: "#2A1A10",
    sparkColors: ["#FEF08A", "#F59E0B", "#EF4444", "#FFFFFF"],
    flashColor: "rgba(254, 243, 199, ",
    speedColor: "rgba(254, 240, 138, "
  }
};
function wrapTextLines(ctx, text, maxW, maxLines = 3) {
  const lines = [];
  let cur = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const test = cur + ch;
    if (ctx.measureText(test).width > maxW && cur.length > 0) {
      lines.push(cur);
      cur = ch;
      if (lines.length === maxLines - 1) {
        let rest = cur + text.slice(i + 1);
        while (rest.length > 1 && ctx.measureText(rest).width > maxW) {
          rest = `${rest.slice(0, -2)}\u2026`;
        }
        lines.push(rest);
        return lines;
      }
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}
function getImpactShake(elapsed, duration = 0.34, intensity = 11) {
  if (elapsed < 0 || elapsed >= duration) return { x: 0, y: 0 };
  const decay = 1 - elapsed / duration;
  const amp = intensity * decay * decay;
  return {
    x: Math.round(Math.sin(elapsed * 92) * amp),
    y: Math.round(Math.cos(elapsed * 117) * amp * 0.85)
  };
}
function drawPixelCheckerRail(ctx, x, y, width, height, colA, colB, cell = 12, scrollOffset = 0) {
  const shift = (Math.floor(scrollOffset) % (cell * 2) + cell * 2) % (cell * 2);
  ctx.save();
  for (let px = x - shift - cell * 2; px < x + width + cell * 2; px += cell) {
    const startX = Math.max(x, Math.round(px));
    const endX = Math.min(x + width, Math.round(px) + cell + 1);
    if (endX <= startX) continue;
    const idx = Math.floor((px - x + shift) / cell);
    ctx.fillStyle = idx % 2 === 0 ? colA : colB;
    ctx.fillRect(startX, Math.round(y), endX - startX, Math.round(height));
  }
  ctx.restore();
}
function renderTauntSlam(ui, {
  taunt,
  elapsed,
  mode = "level_fail",
  centerY = null,
  holdDuration = 1.95,
  exitDuration = 0.32,
  dismissed = false,
  hitId = "taunt_slam_dismiss",
  fullScreenTapDismiss = false,
  onDismiss = null
}) {
  if (!taunt || dismissed) return false;
  const totalDur = holdDuration + exitDuration;
  if (elapsed < 0 || elapsed >= totalDur) return false;
  const ctx = ui.ctx;
  const w = ui.width;
  const h = ui.height;
  const cy = centerY !== null ? centerY : h * 0.43;
  const theme = THEME_MAP[mode] || THEME_MAP.level_fail;
  let scale = 1;
  let alpha = 1;
  if (elapsed < 0.16) {
    const u = elapsed / 0.16;
    const ease = 1 - Math.pow(1 - u, 3);
    scale = 2.55 - 1.6 * ease;
    alpha = Math.min(1, u * 3.5);
  } else if (elapsed < 0.28) {
    const u = (elapsed - 0.16) / 0.12;
    scale = 0.95 + 0.05 * Math.sin(u * Math.PI * 0.5);
  } else if (elapsed > holdDuration) {
    const u = (elapsed - holdDuration) / exitDuration;
    scale = 1 + 0.12 * u;
    alpha = Math.max(0, 1 - u);
  }
  const shake = getImpactShake(elapsed, 0.32, 9);
  const textLen = taunt.text.length;
  const fontSize = textLen <= 10 ? 29 : textLen <= 17 ? 25 : 22;
  const lineH = Math.round(fontSize * 1.32);
  ctx.save();
  ctx.font = `900 ${fontSize}px sans-serif`;
  const lines = wrapTextLines(ctx, taunt.text, w - 48, 3);
  const bandH = Math.max(130, 72 + lines.length * lineH);
  ctx.globalAlpha = alpha * 0.54;
  ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
  ctx.fillRect(0, 0, w, h);
  if (elapsed < 0.72) {
    const su = elapsed / 0.72;
    const easeOut = 1 - Math.pow(1 - su, 2.2);
    ctx.save();
    ctx.globalAlpha = (1 - su) * alpha;
    for (let i = 0; i < 16; i++) {
      const ang = i / 16 * Math.PI * 2 + 0.18;
      const dist = 42 + i % 3 * 26 + easeOut * (w * 0.44);
      const px = Math.round(w / 2 + shake.x + Math.cos(ang) * dist);
      const py = Math.round(cy + shake.y + Math.sin(ang) * dist * 0.62);
      const sz = Math.max(4, Math.round((12 - i % 3 * 2) * (1 - su * 0.45)));
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.fillRect(px - sz / 2 - 1, py - sz / 2 - 1, sz + 2, sz + 2);
      ctx.fillStyle = theme.sparkColors[i % theme.sparkColors.length];
      ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
    }
    ctx.restore();
  }
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(w / 2 + shake.x, cy + shake.y);
  ctx.rotate(-0.032);
  ctx.scale(scale, scale);
  const bandW = w + 80;
  const halfBW = bandW / 2;
  const halfBH = bandH / 2;
  ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
  ctx.fillRect(-halfBW, -halfBH + 8, bandW, bandH);
  ctx.fillStyle = theme.bgMid;
  ctx.fillRect(-halfBW, -halfBH, bandW, bandH);
  ctx.fillStyle = theme.bgTop;
  ctx.fillRect(-halfBW, -halfBH + 10, bandW, Math.round(bandH * 0.34));
  ctx.fillStyle = theme.bgBot;
  ctx.fillRect(-halfBW, halfBH - Math.round(bandH * 0.26), bandW, Math.round(bandH * 0.26));
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const sy = -halfBH + 16 + i * 29 % Math.max(20, bandH - 34);
    const sx = -halfBW + (i * 97 + elapsed * 360) % bandW - 100;
    const sw = 32 + i % 3 * 28;
    const cx0 = Math.max(-halfBW, Math.round(sx));
    const cx1 = Math.min(halfBW, Math.round(sx + sw));
    if (cx1 <= cx0) continue;
    ctx.fillStyle = `${theme.speedColor}${0.16 + i % 2 * 0.08})`;
    ctx.fillRect(cx0, Math.round(sy), cx1 - cx0, 6);
  }
  ctx.restore();
  const railH = 8;
  drawPixelCheckerRail(ctx, -halfBW, -halfBH + 3, bandW, railH, theme.stripeA, theme.stripeB, 14, elapsed * 90);
  drawPixelCheckerRail(ctx, -halfBW, halfBH - railH - 3, bandW, railH, theme.stripeA, theme.stripeB, 14, -elapsed * 90);
  ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
  ctx.fillRect(-halfBW, -halfBH, bandW, 3);
  ctx.fillRect(-halfBW, -halfBH + railH + 3, bandW, 2.5);
  ctx.fillRect(-halfBW, halfBH - railH - 5.5, bandW, 2.5);
  ctx.fillRect(-halfBW, halfBH - 3, bandW, 3);
  const kickerLabel = taunt.ref ? `${theme.kickerPrefix}${taunt.ref}` : theme.kickerDefault;
  ctx.font = "900 14.5px sans-serif";
  const kW = Math.max(114, ctx.measureText(kickerLabel).width + 28);
  const kH = 28;
  const kY = -halfBH - kH / 2 + 2;
  ui.fillRoundRect(-kW / 2 + 2, kY + 3, kW, kH, 4, import_chunk_3G3L42YW.PIXEL_PALETTE.ink);
  ui.fillRoundRect(-kW / 2, kY, kW, kH, 4, theme.kickerBg);
  ui.strokeRoundRect(-kW / 2, kY, kW, kH, 4, import_chunk_3G3L42YW.PIXEL_PALETTE.ink, 2.4);
  ctx.fillStyle = theme.kickerText;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(kickerLabel, 0, kY + kH / 2 + 0.5);
  ctx.font = `900 ${fontSize}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "miter";
  ctx.miterLimit = 2;
  ctx.lineWidth = 6;
  const totalTextH = lines.length * lineH;
  const startTextY = -totalTextH / 2 + lineH / 2 + 3;
  for (let i = 0; i < lines.length; i++) {
    const ly = Math.round(startTextY + i * lineH);
    ctx.fillStyle = theme.textShadow;
    ctx.fillText(lines[i], 3, ly + 4);
    ctx.strokeStyle = theme.textShadow;
    ctx.strokeText(lines[i], 0, ly);
    ctx.fillStyle = theme.textFill;
    ctx.fillText(lines[i], 0, ly);
  }
  if (elapsed > 0.45 && elapsed < holdDuration && onDismiss) {
    ctx.fillStyle = "rgba(255, 248, 231, 0.72)";
    ctx.font = "700 11px sans-serif";
    ctx.fillText("\u8F7B\u89E6\u8DF3\u8FC7 \u25B6", w / 2 - 48, halfBH - 20);
  }
  ctx.restore();
  if (elapsed < 0.22) {
    const fAlpha = (1 - elapsed / 0.22) * 0.4;
    ctx.fillStyle = `${theme.flashColor}${fAlpha})`;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();
  if (onDismiss && elapsed > 0.18) {
    if (fullScreenTapDismiss) {
      ui.registerHit(hitId, 0, 0, w, h, onDismiss);
    } else {
      ui.registerHit(hitId, 0, cy - bandH / 2 - 18, w, bandH + 36, onDismiss);
    }
  }
  return true;
}
function getSlotIconAssetKey(slot) {
  if (!slot) return null;
  if (slot.type === "vehicle" && slot.vehicleId) return `icon_vehicle_${slot.vehicleId}`;
  if ((slot.type === "trail" || slot.type === "trial") && slot.trailId) return `icon_trail_${slot.trailId}`;
  if ((slot.type === "vfx" || slot.type === "trial_vfx") && slot.vfxId) {
    return (0, import_chunk_3G3L42YW.getVfxById)(slot.vfxId).particleKey;
  }
  if (slot.type === "item" && slot.itemId) return `icon_item_${slot.itemId}`;
  if (slot.id === "slot_coins_lg") return "icon_coin_lg";
  if (slot.type === "coins") return "icon_coin_sm";
  return null;
}
function drawCoverImage(ctx, img, w, h) {
  const iw = img.width || w;
  const ih = img.height || h;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}
var SYMBOL_COUNT = import_chunk_3G3L42YW.LOTTERY_SLOTS.length;
var FLAGSHIP_SSR_IDS = /* @__PURE__ */ new Set([
  "slot_ssr_ufo",
  "slot_ssr_cyber",
  "slot_ssr_trail_rainbow",
  "slot_ssr_vfx_flame"
]);
function pickFromWeightedEntries(entries) {
  let total = 0;
  for (const e of entries) total += e.weight;
  if (total <= 0) return entries[0] ? entries[0].index : 0;
  let r = Math.random() * total;
  for (const e of entries) {
    r -= e.weight;
    if (r <= 0) return e.index;
  }
  return entries[entries.length - 1].index;
}
function pickGuaranteedSSRIndex(preferFlagship = false) {
  const allSSR = [];
  const unownedSSR = [];
  for (let i = 0; i < import_chunk_3G3L42YW.LOTTERY_SLOTS.length; i++) {
    const s = import_chunk_3G3L42YW.LOTTERY_SLOTS[i];
    if (s.rarity !== "SSR") continue;
    const mult = preferFlagship && FLAGSHIP_SSR_IDS.has(s.id) ? 2.2 : 1;
    const entry = { index: i, weight: s.weight * mult };
    allSSR.push(entry);
    if (!import_chunk_3G3L42YW.storage.isLotterySlotOwned(s)) {
      unownedSSR.push(entry);
    }
  }
  return pickFromWeightedEntries(unownedSSR.length > 0 ? unownedSSR : allSSR);
}
function pickWeightedSlotIndex() {
  const stats = import_chunk_3G3L42YW.storage.state.stats || {};
  const drawNum = stats.totalDraws || 1;
  const drawsSinceSSR = stats.drawsSinceLastSSR || 0;
  const onboardingDone = Boolean(stats.onboardingSSRGranted);
  if (drawNum === import_chunk_3G3L42YW.LOTTERY_PITY_CONFIG.ONBOARDING_WARMUP_DRAW && !onboardingDone) {
    const warmupWeights = {
      slot_coins_lg: 30,
      slot_trial_rainbow: 22,
      slot_trial_vfx_flame: 22,
      slot_item_drone: 9,
      slot_item_radar: 9,
      slot_item_shield: 8
    };
    const entries2 = [];
    for (let i = 0; i < import_chunk_3G3L42YW.LOTTERY_SLOTS.length; i++) {
      const w = warmupWeights[import_chunk_3G3L42YW.LOTTERY_SLOTS[i].id];
      if (w > 0) entries2.push({ index: i, weight: w });
    }
    if (entries2.length > 0) return pickFromWeightedEntries(entries2);
  }
  if (drawNum > import_chunk_3G3L42YW.LOTTERY_PITY_CONFIG.ONBOARDING_WARMUP_DRAW && drawNum < import_chunk_3G3L42YW.LOTTERY_PITY_CONFIG.ONBOARDING_HOOK_DRAW && !onboardingDone) {
    const entries2 = [];
    for (let i = 0; i < import_chunk_3G3L42YW.LOTTERY_SLOTS.length; i++) {
      const s = import_chunk_3G3L42YW.LOTTERY_SLOTS[i];
      if (s.rarity === "SSR") continue;
      const w = s.id === "slot_coins_sm" ? 14 : s.weight;
      entries2.push({ index: i, weight: w });
    }
    if (entries2.length > 0) return pickFromWeightedEntries(entries2);
  }
  if (drawNum === import_chunk_3G3L42YW.LOTTERY_PITY_CONFIG.ONBOARDING_HOOK_DRAW && !onboardingDone) {
    return pickGuaranteedSSRIndex(true);
  }
  const nextMissCount = drawsSinceSSR + 1;
  if (nextMissCount >= import_chunk_3G3L42YW.LOTTERY_PITY_CONFIG.HARD_PITY_MAX) {
    return pickGuaranteedSSRIndex(false);
  }
  const softSteps = Math.max(0, nextMissCount - import_chunk_3G3L42YW.LOTTERY_PITY_CONFIG.SOFT_PITY_START + 1);
  const ssrBoostTotal = softSteps * import_chunk_3G3L42YW.LOTTERY_PITY_CONFIG.SOFT_PITY_STEP_WEIGHT;
  let unownedSSRWeight = 0;
  let allSSRWeight = 0;
  for (const s of import_chunk_3G3L42YW.LOTTERY_SLOTS) {
    if (s.rarity === "SSR") {
      allSSRWeight += s.weight;
      if (!import_chunk_3G3L42YW.storage.isLotterySlotOwned(s)) unownedSSRWeight += s.weight;
    }
  }
  const entries = [];
  for (let i = 0; i < import_chunk_3G3L42YW.LOTTERY_SLOTS.length; i++) {
    const s = import_chunk_3G3L42YW.LOTTERY_SLOTS[i];
    let w = s.weight;
    if (ssrBoostTotal > 0 && s.rarity === "SSR") {
      const isUnowned = !import_chunk_3G3L42YW.storage.isLotterySlotOwned(s);
      if (unownedSSRWeight > 0) {
        if (isUnowned) w += ssrBoostTotal * (s.weight / unownedSSRWeight);
      } else if (allSSRWeight > 0) {
        w += ssrBoostTotal * (s.weight / allSSRWeight);
      }
    }
    entries.push({ index: i, weight: w });
  }
  return pickFromWeightedEntries(entries);
}
function randomOtherIndex(excludeA, excludeB = -1) {
  let idx = Math.floor(Math.random() * SYMBOL_COUNT);
  let guard = 0;
  while ((idx === excludeA || idx === excludeB) && guard < 20) {
    idx = (idx + 1) % SYMBOL_COUNT;
    guard += 1;
  }
  return idx;
}
function drawSlotSymbolGraphic(ctx, slot, cx, cy, size, highlight = false) {
  const r = size * 0.34;
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  const isSSR = slot.rarity === "SSR";
  const boxS = Math.round(r * 1.9);
  const bx = -Math.round(boxS / 2);
  const by = -Math.round(boxS / 2) - 5;
  const frameImg = import_chunk_3G3L42YW.assetLoader.getImage(isSSR || highlight ? "px_icon_frame_sel" : "px_icon_frame");
  if (frameImg) {
    ctx.drawImage(frameImg, bx, by, boxS, boxS);
  } else {
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.fillRect(bx + 2, by + 3, boxS, boxS);
    ctx.fillStyle = isSSR ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright : highlight ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt;
    ctx.fillRect(bx, by, boxS, boxS);
    ctx.strokeStyle = isSSR ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.lineWidth = isSSR || highlight ? 2.4 : 1.8;
    ctx.strokeRect(bx, by, boxS, boxS);
  }
  const customIcon = import_chunk_3G3L42YW.assetLoader.getImage(getSlotIconAssetKey(slot));
  if (customIcon) {
    const pad = 4;
    ctx.drawImage(customIcon, bx + pad, by + pad, boxS - pad * 2, boxS - pad * 2);
  } else if (slot.type === "coins") {
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
    ctx.fillRect(bx + 8, by + 8, boxS - 16, boxS - 16);
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 8, by + 8, boxS - 16, boxS - 16);
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = `900 ${Math.round(r * 0.78)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("\xA5", 0, -4);
  } else {
    ctx.font = `${Math.round(r * 1.08)}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(slot.icon, 0, -4);
  }
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = isSSR ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
  ctx.font = `900 ${Math.max(9.5, Math.round(size * 0.135))}px sans-serif`;
  ctx.fillText(slot.shortLabel, 0, r + 6);
  if (isSSR) {
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.red;
    ctx.fillRect(-15, by - 7, 30, 12);
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-15, by - 7, 30, 12);
    ctx.fillStyle = "#FEF08A";
    ctx.font = "900 8px sans-serif";
    ctx.fillText("SSR", 0, by - 0.5);
  }
  ctx.restore();
}
var LotteryView = class {
  constructor() {
    this.time = 0;
    this.phase = "IDLE";
    this.revealTime = 0;
    this.paylineTimer = 0;
    this.reels = [
      this.createReel(0, 0),
      this.createReel(1, 3),
      this.createReel(2, 6)
    ];
    this.leverPull = 0;
    this.leverAnimTime = -1;
    this.leverDragging = false;
    this.leverDragStartY = 0;
    this.leverBounds = null;
    this.pendingLeverCallback = null;
    this.wonSlot = null;
    this.wonIndex = 0;
    this.wonOutcomeText = "";
    this.wonIsDuplicate = false;
    this.revealTaunt = null;
    this.tauntSlamDismissed = false;
    this.isSuspenseThirdReel = false;
    this.shakeX = 0;
    this.shakeY = 0;
    this.vibrateBurstStep = 0;
    this.worldSceneRef = null;
    this.screenCenter = { x: 195, y: 380 };
    this.ambientDust = [];
    for (let i = 0; i < 30; i++) {
      this.ambientDust.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.5 + Math.random() * 2.6,
        speed: 0.025 + Math.random() * 0.05,
        hue: i % 3 === 0 ? "#38BDF8" : i % 3 === 1 ? "#F472B6" : "#FACC15"
      });
    }
    this.particles = [];
  }
  createReel(colIdx, initialIndex) {
    return {
      colIdx,
      pos: initialIndex,
      startPos: initialIndex,
      targetPos: initialIndex,
      elapsed: 0,
      duration: 1.5,
      stopped: true,
      lastStepInt: initialIndex,
      // Displayed strip maps integer step -> LOTTERY_SLOTS index
      targetSymbolIdx: initialIndex % SYMBOL_COUNT,
      topSymbolIdx: (initialIndex + 1) % SYMBOL_COUNT,
      bottomSymbolIdx: (initialIndex + 2) % SYMBOL_COUNT
    };
  }
  isShowing3DShowcase() {
    return this.phase === "REVEAL_SSR" && this.revealTime >= 0.32;
  }
  getShakeOffset() {
    return { x: this.shakeX, y: this.shakeY };
  }
  // Allow physically dragging down the pull lever on touchscreens
  onTouchStart(x, y, onLeverTrigger) {
    if (this.phase !== "IDLE" || !this.leverBounds) return false;
    const b = this.leverBounds;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      this.leverDragging = true;
      this.leverDragStartY = y;
      this.pendingLeverCallback = onLeverTrigger;
      return true;
    }
    return false;
  }
  onTouchMove(x, y) {
    if (!this.leverDragging || !this.leverBounds) return false;
    const dy = Math.max(0, y - this.leverDragStartY);
    this.leverPull = Math.min(1, dy / (this.leverBounds.h * 0.55));
    if (this.leverPull >= 0.72) {
      this.leverDragging = false;
      const cb = this.pendingLeverCallback;
      this.pendingLeverCallback = null;
      if (cb) cb();
    }
    return true;
  }
  onTouchEnd() {
    if (!this.leverDragging) return false;
    const pulled = this.leverPull;
    this.leverDragging = false;
    const cb = this.pendingLeverCallback;
    this.pendingLeverCallback = null;
    if (pulled < 0.72 && cb) {
      cb();
    }
    return true;
  }
  spawnExplosion(cx, cy, count, isSSR) {
    this.particles = [];
    const palette = isSSR ? ["#FFD700", "#F472B6", "#22D3EE", "#A855F7", "#FFFFFF", "#4ADE80"] : ["#FACC15", "#38BDF8", "#F472B6", "#FFFFFF"];
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (isSSR ? 150 : 85) + Math.random() * (isSSR ? 440 : 210);
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - (isSSR ? 90 : 40),
        size: (isSSR ? 4 : 3) + Math.random() * (isSSR ? 7 : 4),
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 12,
        life: 0,
        maxLife: (isSSR ? 1.85 : 0.95) + Math.random() * 0.9,
        color: palette[i % palette.length],
        streak: isSSR && i % 3 === 0
      });
    }
  }
  startSpin(mode, worldScene, screenW, screenH) {
    if (this.phase === "SPINNING" || this.phase === "PAYLINE_WIN") return false;
    if (mode === "free") {
      if (import_chunk_3G3L42YW.storage.getFreeDrawsRemaining() <= 0) return false;
      import_chunk_3G3L42YW.storage.recordDrawUsage("free");
    } else if (mode === "coin") {
      if (import_chunk_3G3L42YW.storage.getCoinDrawsRemaining() <= 0) return false;
      if (!import_chunk_3G3L42YW.storage.spendCoins(import_chunk_3G3L42YW.ECONOMY_CONFIG.COIN_DRAW_COST)) return false;
      import_chunk_3G3L42YW.storage.recordDrawUsage("coin");
    } else if (mode === "video") {
      if (import_chunk_3G3L42YW.storage.getVideoDrawsRemaining() <= 0) return false;
      import_chunk_3G3L42YW.storage.recordDrawUsage("video");
    } else {
      return false;
    }
    this.wonIndex = pickWeightedSlotIndex();
    this.wonSlot = import_chunk_3G3L42YW.LOTTERY_SLOTS[this.wonIndex];
    import_chunk_3G3L42YW.storage.recordLotteryOutcome(this.wonSlot.rarity === "SSR");
    this.revealTaunt = null;
    this.tauntSlamDismissed = false;
    this.phase = "SPINNING";
    this.leverAnimTime = 0;
    this.worldSceneRef = worldScene;
    this.screenCenter = { x: screenW / 2, y: screenH * 0.44 };
    let midSymbols;
    if (this.wonSlot.rarity === "SSR" || this.wonSlot.rarity === "rare") {
      midSymbols = [this.wonIndex, this.wonIndex, this.wonIndex];
    } else {
      midSymbols = [this.wonIndex, this.wonIndex, randomOtherIndex(this.wonIndex)];
    }
    this.isSuspenseThirdReel = this.wonSlot.rarity === "SSR";
    const durations = this.isSuspenseThirdReel ? [1.35, 2.25, 3.85] : [1.25, 2.05, 2.85];
    const loops = [18, 28, this.isSuspenseThirdReel ? 44 : 36];
    for (let c = 0; c < 3; c++) {
      const reel = this.reels[c];
      const baseInt = Math.round(reel.pos);
      reel.startPos = baseInt;
      reel.targetPos = baseInt + loops[c];
      reel.pos = baseInt;
      reel.elapsed = 0;
      reel.duration = durations[c];
      reel.stopped = false;
      reel.lastStepInt = baseInt;
      reel.targetSymbolIdx = midSymbols[c];
      reel.topSymbolIdx = randomOtherIndex(midSymbols[c]);
      reel.bottomSymbolIdx = randomOtherIndex(midSymbols[c], reel.topSymbolIdx);
    }
    import_chunk_3G3L42YW.audioManager.playSfx("riser", 0.85);
    import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
    return true;
  }
  getSymbolAtReelStep(reel, stepInt) {
    const diff = stepInt - reel.targetPos;
    if (diff === 0) return import_chunk_3G3L42YW.LOTTERY_SLOTS[reel.targetSymbolIdx];
    if (diff === -1) return import_chunk_3G3L42YW.LOTTERY_SLOTS[reel.topSymbolIdx];
    if (diff === 1) return import_chunk_3G3L42YW.LOTTERY_SLOTS[reel.bottomSymbolIdx];
    const idx = Math.abs(stepInt * 7 + reel.colIdx * 3) % SYMBOL_COUNT;
    return import_chunk_3G3L42YW.LOTTERY_SLOTS[idx];
  }
  grantWonReward() {
    const slot = this.wonSlot;
    this.wonIsDuplicate = false;
    this.revealTaunt = slot.rarity === "SSR" || slot.rarity === "rare" ? pickLotteryWinTaunt() : pickLotteryTaunt();
    this.tauntSlamDismissed = false;
    if (slot.type === "coins") {
      import_chunk_3G3L42YW.storage.addCoins(slot.amount);
      this.pendingCoinBurstAmount = slot.amount;
      this.wonOutcomeText = `\u83B7\u5F97 ${slot.amount} \u91D1\u5E01`;
    } else if (slot.type === "item") {
      import_chunk_3G3L42YW.storage.addItem(slot.itemId, slot.amount);
      const item = (0, import_chunk_3G3L42YW.getItemById)(slot.itemId);
      this.wonOutcomeText = `\u83B7\u5F97 ${item.name} \xD7${slot.amount}`;
    } else if (slot.type === "trial") {
      import_chunk_3G3L42YW.storage.addTrialTrail(slot.trailId, slot.amount, true);
      const trail = (0, import_chunk_3G3L42YW.getTrailById)(slot.trailId);
      this.wonOutcomeText = `\u83B7\u5F97\u300C${trail.name}\u300D\u8F66\u8F99\u4F53\u9A8C \xD7${slot.amount}`;
    } else if (slot.type === "trial_vfx") {
      import_chunk_3G3L42YW.storage.addTrialVfx(slot.vfxId, slot.amount, true);
      const vfx = (0, import_chunk_3G3L42YW.getVfxById)(slot.vfxId);
      this.wonOutcomeText = `\u83B7\u5F97\u300C${vfx.name}\u300D\u62D6\u5C3E\u4F53\u9A8C \xD7${slot.amount}`;
    } else if (slot.type === "vehicle") {
      const v = (0, import_chunk_3G3L42YW.getVehicleById)(slot.vehicleId);
      const newlyUnlocked = import_chunk_3G3L42YW.storage.unlockVehicle(slot.vehicleId);
      if (newlyUnlocked) {
        this.wonOutcomeText = `\u6C38\u4E45\u89E3\u9501\u9650\u5B9A\u8F7D\u5177\u300C${v.name}\u300D\uFF01`;
      } else {
        this.wonIsDuplicate = true;
        const dup = slot.duplicateCoins || 200;
        import_chunk_3G3L42YW.storage.addCoins(dup);
        this.pendingCoinBurstAmount = dup;
        this.wonOutcomeText = `\u5DF2\u62E5\u6709\u300C${v.name}\u300D\uFF0C\u6298\u7B97 ${dup} \u91D1\u5E01`;
      }
      if (this.worldSceneRef) {
        this.worldSceneRef.setShowcaseItem("vehicle", slot.vehicleId);
      }
    } else if (slot.type === "trail") {
      const t = (0, import_chunk_3G3L42YW.getTrailById)(slot.trailId);
      const newlyUnlocked = import_chunk_3G3L42YW.storage.unlockTrail(slot.trailId);
      if (newlyUnlocked) {
        this.wonOutcomeText = `\u6C38\u4E45\u89E3\u9501\u9650\u5B9A\u8F66\u8F99\u300C${t.name}\u300D\uFF01`;
      } else {
        this.wonIsDuplicate = true;
        const dup = slot.duplicateCoins || 180;
        import_chunk_3G3L42YW.storage.addCoins(dup);
        this.pendingCoinBurstAmount = dup;
        this.wonOutcomeText = `\u5DF2\u62E5\u6709\u300C${t.name}\u300D\uFF0C\u6298\u7B97 ${dup} \u91D1\u5E01`;
      }
      if (this.worldSceneRef) {
        this.worldSceneRef.setShowcaseItem("trail", slot.trailId);
      }
    } else if (slot.type === "vfx") {
      const vfx = (0, import_chunk_3G3L42YW.getVfxById)(slot.vfxId);
      const newlyUnlocked = import_chunk_3G3L42YW.storage.unlockVfx(slot.vfxId);
      if (newlyUnlocked) {
        this.wonOutcomeText = `\u6C38\u4E45\u89E3\u9501\u9650\u5B9A\u62D6\u5C3E\u300C${vfx.name}\u300D\uFF01`;
      } else {
        this.wonIsDuplicate = true;
        const dup = slot.duplicateCoins || 160;
        import_chunk_3G3L42YW.storage.addCoins(dup);
        this.pendingCoinBurstAmount = dup;
        this.wonOutcomeText = `\u5DF2\u62E5\u6709\u300C${vfx.name}\u300D\uFF0C\u6298\u7B97 ${dup} \u91D1\u5E01`;
      }
      if (this.worldSceneRef) {
        this.worldSceneRef.setShowcaseItem("vfx", slot.vfxId);
      }
    }
  }
  update(dt, lowPerf = false) {
    this.time += dt;
    this.shakeX = 0;
    this.shakeY = 0;
    for (const d of this.ambientDust) {
      d.y -= d.speed * dt;
      if (d.y < -0.05) {
        d.y = 1.05;
        d.x = Math.random();
      }
    }
    if (this.leverAnimTime >= 0) {
      this.leverAnimTime += dt;
      if (this.leverAnimTime < 0.16) {
        this.leverPull = this.leverAnimTime / 0.16;
      } else if (this.leverAnimTime < 0.45) {
        const u = (this.leverAnimTime - 0.16) / 0.29;
        this.leverPull = Math.max(0, 1 - u * u);
      } else {
        this.leverPull = 0;
        this.leverAnimTime = -1;
      }
    } else if (!this.leverDragging && this.leverPull > 0) {
      this.leverPull = Math.max(0, this.leverPull - dt * 6);
    }
    if (this.phase === "SPINNING") {
      let allStopped = true;
      for (let c = 0; c < 3; c++) {
        const reel = this.reels[c];
        if (reel.stopped) continue;
        allStopped = false;
        reel.elapsed += dt;
        const t = Math.min(1, reel.elapsed / reel.duration);
        let ease;
        if (t < 0.92) {
          const u = t / 0.92;
          ease = (1 - Math.pow(1 - u, 3.2)) * 1.012;
        } else {
          const u = (t - 0.92) / 0.08;
          ease = 1.012 - 0.012 * u;
        }
        reel.pos = reel.startPos + (reel.targetPos - reel.startPos) * ease;
        const curInt = Math.floor(reel.pos);
        if (curInt !== reel.lastStepInt) {
          reel.lastStepInt = curInt;
          if (c === 2 && this.isSuspenseThirdReel && this.reels[1].stopped && t > 0.65) {
            import_chunk_3G3L42YW.audioManager.duckBgm(0.24);
            import_chunk_3G3L42YW.audioManager.playSfx("heartbeat", 0.78);
            import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
          } else if (c === 0 || this.reels[c - 1].stopped) {
            import_chunk_3G3L42YW.audioManager.playSfx("tick", 0.55);
          }
        }
        if (t >= 1) {
          reel.pos = reel.targetPos;
          reel.stopped = true;
          import_chunk_3G3L42YW.audioManager.playSfx("click", 0.85);
          import_chunk_3G3L42YW.audioManager.vibrateShort(c === 2 && this.isSuspenseThirdReel ? "heavy" : "light");
        }
      }
      if (allStopped) {
        this.phase = "PAYLINE_WIN";
        this.paylineTimer = 0;
        this.grantWonReward();
        import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
      }
    } else if (this.phase === "PAYLINE_WIN") {
      this.paylineTimer += dt;
      if (this.paylineTimer >= 0.52) {
        this.revealTime = 0;
        this.vibrateBurstStep = 0;
        if (this.wonSlot.rarity === "SSR") {
          this.phase = "REVEAL_SSR";
          import_chunk_3G3L42YW.audioManager.duckBgm(0.15);
          import_chunk_3G3L42YW.audioManager.playSfx("win_ssr", 0.95);
          import_chunk_3G3L42YW.audioManager.vibrateLong();
          this.spawnExplosion(this.screenCenter.x, this.screenCenter.y, lowPerf ? 56 : 112, true);
        } else {
          this.phase = "REVEAL_NORMAL";
          import_chunk_3G3L42YW.audioManager.restoreBgmVolume();
          import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.85);
          this.spawnExplosion(this.screenCenter.x, this.screenCenter.y, lowPerf ? 20 : 40, false);
        }
      }
    } else if (this.phase === "REVEAL_SSR") {
      this.revealTime += dt;
      if (this.revealTime >= 0.34 && this.revealTime < 0.95) {
        const intensity = (1 - (this.revealTime - 0.34) / 0.61) * 14;
        this.shakeX = (Math.random() - 0.5) * intensity;
        this.shakeY = (Math.random() - 0.5) * intensity;
        if (this.vibrateBurstStep === 0 && this.revealTime >= 0.35) {
          this.vibrateBurstStep = 1;
          import_chunk_3G3L42YW.audioManager.vibrateShort("heavy");
        } else if (this.vibrateBurstStep === 1 && this.revealTime >= 0.52) {
          this.vibrateBurstStep = 2;
          import_chunk_3G3L42YW.audioManager.vibrateShort("medium");
        }
      }
      if (this.revealTime > 2.2) {
        import_chunk_3G3L42YW.audioManager.restoreBgmVolume();
      }
    } else if (this.phase === "REVEAL_NORMAL") {
      this.revealTime += dt;
    }
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 320 * dt;
      p.vx *= 0.985;
      p.rot += p.vrot * dt;
      if (p.life >= p.maxLife) this.particles.splice(i, 1);
    }
  }
  closeReveal() {
    this.phase = "IDLE";
    this.particles = [];
    this.revealTaunt = null;
    this.tauntSlamDismissed = false;
    import_chunk_3G3L42YW.audioManager.restoreBgmVolume();
  }
  render(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const safeTop = ui.safeTop || 44;
    const beatPhase = this.time * 2.1 % 1;
    const beatPulse = Math.pow(1 - beatPhase, 3);
    if (this.phase === "REVEAL_SSR") {
      this.renderSSRExplosion(ui, actions, beatPulse);
      return;
    }
    const bgImg = import_chunk_3G3L42YW.assetLoader.getImage("px_bg_lottery_retro");
    if (bgImg && bgImg.width > 0 && bgImg.height > 0) {
      drawCoverImage(ctx, bgImg, w, h);
      if (this.phase === "SPINNING") {
        ctx.save();
        const rayCx = w / 2;
        const rayCy = h * 0.42;
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * Math.PI * 2 + this.time * 1.8;
          ctx.beginPath();
          ctx.moveTo(rayCx, rayCy);
          ctx.arc(rayCx, rayCy, Math.max(w, h) * 0.82, a, a + 0.2);
          ctx.closePath();
          ctx.fillStyle = `rgba(254, 240, 138, ${0.08 + beatPulse * 0.06})`;
          ctx.fill();
        }
        ctx.restore();
      }
    } else {
      ctx.fillStyle = "#7F1D1D";
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      const rayCx = w / 2;
      const rayCy = h * 0.42;
      const speedBoost = this.phase === "SPINNING" ? 1.6 : 0.28;
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2 + this.time * speedBoost;
        ctx.beginPath();
        ctx.moveTo(rayCx, rayCy);
        ctx.arc(rayCx, rayCy, Math.max(w, h) * 0.82, a, a + 0.24);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0 ? `rgba(180, 83, 9, ${0.42 + beatPulse * 0.1})` : `rgba(153, 27, 27, ${0.55 + beatPulse * 0.08})`;
        ctx.fill();
      }
      ctx.restore();
    }
    for (const d of this.ambientDust) {
      const sz = Math.max(4, Math.round(d.r * 2.2));
      ctx.fillStyle = d.hue === "#38BDF8" ? "#FEF08A" : d.hue === "#F472B6" ? "#FB923C" : "#FACC15";
      ctx.globalAlpha = 0.52;
      ctx.fillRect(Math.round(d.x * w), Math.round(d.y * h), sz, sz);
    }
    ctx.globalAlpha = 1;
    const busy = this.phase === "SPINNING" || this.phase === "PAYLINE_WIN";
    ui.drawButton({
      id: "lot_back",
      x: 16,
      y: safeTop,
      w: 70,
      h: 34,
      label: "\u2190 \u9996\u9875",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 13,
      disabled: busy,
      onClick: () => actions.onBackHome()
    });
    ui.drawCoinPill(96, safeTop, 114, 34, import_chunk_3G3L42YW.storage.state.coins);
    const titleY = safeTop + 62;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 22px sans-serif";
    ctx.lineJoin = "miter";
    ctx.lineWidth = 6;
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.fillText("\u2605 \u8DD1\u4E86\u4E2A\u5708 \xB7 \u5E78\u8FD0\u62C9\u6746\u673A \u2605", w / 2 + 2, titleY + 3, w - 24);
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.strokeText("\u2605 \u8DD1\u4E86\u4E2A\u5708 \xB7 \u5E78\u8FD0\u62C9\u6746\u673A \u2605", w / 2, titleY, w - 24);
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
    ctx.fillText("\u2605 \u8DD1\u4E86\u4E2A\u5708 \xB7 \u5E78\u8FD0\u62C9\u6746\u673A \u2605", w / 2, titleY, w - 24);
    ctx.restore();
    const cabSize = Math.min(312, w - 52, Math.max(250, Math.round(h * 0.39)));
    const cabW = cabSize;
    const cabH = cabSize;
    const cabX = Math.round((w - cabW - 22) / 2);
    const cabY = titleY + 30;
    this.renderSlotCabinet(ui, cabX, cabY, cabW, cabH, beatPulse, actions);
    const freeLeft = import_chunk_3G3L42YW.storage.getFreeDrawsRemaining();
    const coinLeft = import_chunk_3G3L42YW.storage.getCoinDrawsRemaining();
    const videoLeft = import_chunk_3G3L42YW.storage.getVideoDrawsRemaining();
    const btnY = cabY + cabH + 24;
    const btnW = Math.min(320, w - 36);
    const btnX = (w - btnW) / 2;
    if (freeLeft > 0) {
      ui.drawButton({
        id: "lot_free",
        x: btnX,
        y: btnY,
        w: btnW,
        h: 52,
        label: `\u6BCF\u65E5\u514D\u8D39\u62C9\u6746 (${freeLeft})`,
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.orange,
        textColor: "#FFFFFF",
        glow: true,
        fontSize: 17.5,
        disabled: busy,
        onClick: () => actions.onDrawFree()
      });
    } else {
      ui.drawButton({
        id: "lot_video",
        x: btnX,
        y: btnY,
        w: btnW,
        h: 52,
        label: videoLeft > 0 ? `\u770B\u89C6\u9891\u62C9\u6746 (${videoLeft}/${import_chunk_3G3L42YW.ECONOMY_CONFIG.DAILY_VIDEO_DRAW_LIMIT})` : "\u4ECA\u65E5\u89C6\u9891\u6B21\u6570\u5DF2\u7528\u5B8C",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.orange,
        textColor: "#FFFFFF",
        glow: true,
        fontSize: 16,
        disabled: busy || videoLeft <= 0,
        onClick: () => actions.onDrawVideo()
      });
    }
    const canAffordCoin = import_chunk_3G3L42YW.storage.state.coins >= import_chunk_3G3L42YW.ECONOMY_CONFIG.COIN_DRAW_COST;
    ui.drawButton({
      id: "lot_coin",
      x: btnX,
      y: btnY + 64,
      w: btnW,
      h: 46,
      label: coinLeft > 0 ? `\u{1FA99} ${import_chunk_3G3L42YW.ECONOMY_CONFIG.COIN_DRAW_COST} \u91D1\u5E01\u542F\u52A8\u4E00\u6B21\uFF08\u4ECA\u65E5\u5269 ${coinLeft}/${import_chunk_3G3L42YW.ECONOMY_CONFIG.DAILY_COIN_DRAW_LIMIT} \u6B21\uFF09` : "\u4ECA\u65E5\u91D1\u5E01\u542F\u52A8\u5DF2\u8FBE\u4E0A\u9650 (5/5)",
      bg: coinLeft > 0 && canAffordCoin ? import_chunk_3G3L42YW.PIXEL_PALETTE.cream : import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark,
      border: coinLeft > 0 && canAffordCoin ? import_chunk_3G3L42YW.PIXEL_PALETTE.gold : import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      textColor: coinLeft > 0 && canAffordCoin ? import_chunk_3G3L42YW.PIXEL_PALETTE.ink : import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted,
      fontSize: 13.5,
      disabled: busy || coinLeft <= 0,
      onClick: () => actions.onDrawCoin()
    });
    if (this.phase === "REVEAL_NORMAL" && this.wonSlot) {
      this.renderNormalReveal(ui, actions);
    }
  }
  renderSlotCabinet(ui, x, y, w, h, beatPulse, actions) {
    const ctx = ui.ctx;
    const cabinetImg = import_chunk_3G3L42YW.assetLoader.getImage("px_slot_cabinet");
    ctx.save();
    let winX;
    let winY;
    let winW;
    let winH;
    if (cabinetImg) {
      winX = Math.round(x + w * 0.168);
      winY = Math.round(y + h * 0.172);
      winW = Math.round(w * 0.664);
      winH = Math.round(h * 0.656);
    } else {
      ui.drawPixelPanel(x, y, w, h, {
        fill: "#B91C1C",
        border: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
        accent: this.phase === "PAYLINE_WIN" ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright : import_chunk_3G3L42YW.PIXEL_PALETTE.gold,
        shadow: 6
      });
      const chase = Math.floor(this.time * (this.phase === "SPINNING" ? 20 : 6));
      for (let i = 0; i < 11; i++) {
        const bx = Math.round(x + 18 + i / 10 * (w - 36));
        const litTop = (i + chase) % 3 === 0;
        const litBot = (10 - i + chase) % 3 === 0;
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
        ctx.fillRect(bx - 4, y + 6, 8, 8);
        ctx.fillStyle = litTop ? "#FEF08A" : "#78350F";
        ctx.fillRect(bx - 3, y + 7, 6, 6);
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
        ctx.fillRect(bx - 4, y + h - 14, 8, 8);
        ctx.fillStyle = litBot ? "#FEF08A" : "#78350F";
        ctx.fillRect(bx - 3, y + h - 13, 6, 6);
      }
      const padX = 16;
      const padY = 20;
      winX = x + padX;
      winY = y + padY;
      winW = w - padX * 2;
      winH = h - padY * 2;
    }
    const colGap = 4;
    const colW = (winW - colGap * 2) / 3;
    const cellH = winH / 3;
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.fillRect(winX - 3, winY - 3, winW + 6, winH + 6);
    for (let c = 0; c < 3; c++) {
      const reel = this.reels[c];
      const rx = winX + c * (colW + colGap);
      const isSuspenseCol = c === 2 && this.isSuspenseThirdReel && !reel.stopped && this.reels[1].stopped;
      ctx.save();
      ctx.fillStyle = isSuspenseCol ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream;
      ctx.fillRect(rx, winY, colW, winH);
      const baseInt = Math.floor(reel.pos);
      const frac = reel.pos - baseInt;
      const midCenterY = winY + winH / 2;
      for (let offset = -2; offset <= 2; offset++) {
        const stepInt = baseInt + offset;
        const sym = this.getSymbolAtReelStep(reel, stepInt);
        const sy = midCenterY + (offset - frac) * cellH;
        if (sy < winY + cellH * 0.2 || sy > winY + winH - cellH * 0.2) continue;
        const isMiddleWin = this.phase === "PAYLINE_WIN" && Math.abs(sy - midCenterY) < cellH * 0.35;
        drawSlotSymbolGraphic(ctx, sym, rx + colW / 2, sy, Math.min(colW, cellH), isMiddleWin);
      }
      if (!reel.stopped && reel.elapsed / reel.duration < 0.72) {
        ctx.fillStyle = "rgba(245, 158, 11, 0.22)";
        ctx.fillRect(rx + 4, winY, 4, winH);
        ctx.fillRect(rx + colW - 8, winY, 4, winH);
      }
      const topShade = ctx.createLinearGradient(rx, winY, rx, winY + cellH * 0.65);
      topShade.addColorStop(0, "rgba(42, 26, 16, 0.34)");
      topShade.addColorStop(1, "rgba(42, 26, 16, 0)");
      ctx.fillStyle = topShade;
      ctx.fillRect(rx, winY, colW, cellH * 0.65);
      const botShade = ctx.createLinearGradient(rx, winY + winH - cellH * 0.65, rx, winY + winH);
      botShade.addColorStop(0, "rgba(42, 26, 16, 0)");
      botShade.addColorStop(1, "rgba(42, 26, 16, 0.34)");
      ctx.fillStyle = botShade;
      ctx.fillRect(rx, winY + winH - cellH * 0.65, colW, cellH * 0.65);
      ctx.restore();
      ctx.strokeStyle = isSuspenseCol ? beatPulse > 0.3 ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright : import_chunk_3G3L42YW.PIXEL_PALETTE.red : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.lineWidth = isSuspenseCol ? 3 : 2;
      ctx.strokeRect(rx, winY, colW, winH);
    }
    const payY = winY + cellH;
    const isWinFlash = this.phase === "PAYLINE_WIN";
    if (isWinFlash) {
      ctx.fillStyle = `rgba(250, 204, 21, ${0.24 + 0.16 * Math.sin(this.paylineTimer * 30)})`;
      ctx.fillRect(winX, payY, winW, cellH);
    }
    ctx.strokeStyle = isWinFlash ? "#FEF08A" : import_chunk_3G3L42YW.PIXEL_PALETTE.gold;
    ctx.lineWidth = isWinFlash ? 3.5 : 2.5;
    ctx.strokeRect(winX - 2, payY, winW + 4, cellH);
    if (cabinetImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cabinetImg, x, y, w, h);
    }
    const payMidY = payY + cellH / 2;
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(winX + 4, payMidY);
    ctx.lineTo(winX - 11, payMidY - 9);
    ctx.lineTo(winX - 11, payMidY + 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(winX + winW - 4, payMidY);
    ctx.lineTo(winX + winW + 11, payMidY - 9);
    ctx.lineTo(winX + winW + 11, payMidY + 9);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    const mountW = 24;
    const mountH = 56;
    const baseX = x + w - (cabinetImg ? 18 : 2);
    const baseY = Math.round(y + h * 0.48 - mountH / 2);
    const mountImg = import_chunk_3G3L42YW.assetLoader.getImage("px_slot_lever_mount");
    const knobImg = import_chunk_3G3L42YW.assetLoader.getImage("px_slot_lever_knob");
    ctx.imageSmoothingEnabled = false;
    if (mountImg) {
      ctx.drawImage(mountImg, Math.round(baseX), baseY, mountW, mountH);
    } else {
      ui.drawPixelPanel(baseX, baseY, mountW, mountH, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.wood, shadow: 3, bevel: false });
    }
    const slotX = Math.round(baseX + mountW * 0.52);
    const slotY = Math.round(baseY + 14 + this.leverPull * (mountH - 28));
    const armOutX = Math.round(baseX + mountW + 10);
    const armLen = 72;
    const knobX = armOutX;
    const knobY = Math.round(slotY - armLen * (1 - this.leverPull * 1.9));
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.lineWidth = 10;
    ctx.lineCap = "square";
    ctx.lineJoin = "miter";
    ctx.beginPath();
    ctx.moveTo(slotX, slotY);
    ctx.lineTo(armOutX, slotY);
    ctx.lineTo(knobX, knobY);
    ctx.stroke();
    ctx.strokeStyle = "#D6C7B2";
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.strokeStyle = "#FFF8E7";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(slotX + 1, slotY - 1);
    ctx.lineTo(armOutX - 1, slotY - 1);
    ctx.lineTo(knobX - 1, knobY);
    ctx.stroke();
    const kw = 30;
    const kh = 33;
    if (knobImg) {
      ctx.drawImage(knobImg, Math.round(knobX - kw / 2), Math.round(knobY - kh + 6), kw, kh);
    } else {
      const kr = 14;
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.fillRect(Math.round(knobX - kr), Math.round(knobY - kr + 2), kr * 2, kr * 2);
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.red;
      ctx.fillRect(Math.round(knobX - kr + 2), Math.round(knobY - kr + 2), kr * 2 - 4, kr * 2 - 4);
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
      ctx.fillRect(Math.round(knobX - kr + 5), Math.round(knobY - kr + 5), 6, 6);
    }
    if (this.phase === "IDLE" && !this.leverDragging) {
      const bob = Math.round(Math.sin(this.time * 5) * 3);
      const tagX = Math.round(knobX - 16);
      const tagY = Math.round(knobY + 12 + bob);
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.fillRect(tagX, tagY, 32, 16);
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
      ctx.fillRect(tagX + 2, tagY + 2, 28, 12);
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.font = "900 9.5px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("\u25BC\u62C9", knobX, tagY + 8);
    }
    this.leverBounds = {
      x: baseX - 10,
      y: y + 10,
      w: 62,
      h: h - 20
    };
    if (this.phase === "IDLE") {
      ui.registerHit("lot_lever_tap", this.leverBounds.x, this.leverBounds.y, this.leverBounds.w, this.leverBounds.h, () => {
        actions.onPullLever();
      });
    }
    ctx.restore();
  }
  renderNormalReveal(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    ctx.fillStyle = "rgba(42, 26, 16, 0.72)";
    ctx.fillRect(0, 0, w, h);
    this.renderParticles(ctx);
    const isRare = this.wonSlot.rarity === "rare";
    const hasTaunt = Boolean(this.revealTaunt);
    const slamTotal = 1.65;
    if (hasTaunt && !this.tauntSlamDismissed && this.revealTime < slamTotal) {
      renderTauntSlam(ui, {
        taunt: this.revealTaunt,
        elapsed: this.revealTime,
        mode: isRare ? "lottery_win" : "lottery_fail",
        centerY: h * 0.46,
        holdDuration: 1.35,
        exitDuration: 0.3,
        dismissed: this.tauntSlamDismissed,
        hitId: "lot_normal_slam_dismiss",
        fullScreenTapDismiss: true,
        onDismiss: () => {
          this.tauntSlamDismissed = true;
        }
      });
      return;
    }
    ui.hitBoxes = [];
    const cardElapsed = this.tauntSlamDismissed ? 0.24 : Math.max(0, this.revealTime - slamTotal);
    const pop = Math.min(1, cardElapsed / 0.22);
    const ease = 1 - Math.pow(1 - pop, 3);
    const scale = 0.82 + 0.18 * ease;
    const alpha = Math.min(1, pop * 1.5);
    const cardW = Math.min(316, w - 32);
    const cardH = 248;
    const cx = (w - cardW) / 2;
    const cy = (h - cardH) / 2;
    const btnX = w / 2 - 90;
    const btnY = cy + cardH - 58;
    const btnW = 180;
    const btnH = 44;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(w / 2, h / 2);
    ctx.scale(scale, scale);
    ctx.translate(-w / 2, -h / 2);
    ui.drawPixelPanel(cx, cy, cardW, cardH, {
      fill: isRare ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      shadow: 6,
      variant: isRare ? "gold" : "ornate"
    });
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = isRare ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : import_chunk_3G3L42YW.PIXEL_PALETTE.woodLight;
    ctx.font = "900 16px sans-serif";
    ctx.fillText(isRare ? "\u2605 \u4E09\u8FDE\u7A00\u6709\u597D\u793C \u2605" : "\u606D\u559C\u83B7\u5F97", w / 2, cy + 30);
    drawSlotSymbolGraphic(ctx, this.wonSlot, w / 2, cy + 98, 92, true);
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "900 17px sans-serif";
    ctx.fillText(this.wonOutcomeText, w / 2, cy + 162);
    ui.drawButton({
      id: "lot_normal_ok",
      x: btnX,
      y: btnY,
      w: btnW,
      h: btnH,
      label: "\u5F00\u5FC3\u6536\u4E0B",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.orange,
      bgEnd: "#C2410C",
      fontSize: 16,
      onClick: null
    });
    ctx.restore();
    ui.registerHit("lot_normal_ok", btnX, btnY, btnW, btnH, () => {
      this.closeReveal();
      actions.onRevealClosed();
    });
  }
  renderSSRExplosion(ui, actions, beatPulse) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const t = this.revealTime;
    if (t < 0.35) {
      ctx.fillStyle = "#7F1D1D";
      ctx.fillRect(0, 0, w, h);
      const u = t / 0.35;
      const boxS = Math.max(16, Math.round((1 - u) * 200));
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
      ctx.fillRect(Math.round(w / 2 - boxS / 2), Math.round(h / 2 - boxS / 2), boxS, boxS);
      ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.lineWidth = 4;
      ctx.strokeRect(Math.round(w / 2 - boxS / 2), Math.round(h / 2 - boxS / 2), boxS, boxS);
      return;
    }
    const dropT = t - 0.35;
    ctx.save();
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2 + this.time * 0.7;
      ctx.beginPath();
      ctx.moveTo(w / 2, h * 0.48);
      ctx.arc(w / 2, h * 0.48, Math.max(w, h) * 0.78, a, a + 0.14);
      ctx.closePath();
      ctx.fillStyle = `rgba(254, 240, 138, ${0.14 + beatPulse * 0.1})`;
      ctx.fill();
    }
    ctx.restore();
    this.renderParticles(ctx);
    if (dropT < 0.25) {
      ctx.fillStyle = `rgba(255, 248, 231, ${(1 - dropT / 0.25) * 0.8})`;
      ctx.fillRect(0, 0, w, h);
    }
    const slam = Math.min(1, dropT / 0.22);
    const slamScale = 1.65 - 0.65 * slam;
    ctx.save();
    ctx.translate(w / 2, (ui.safeTop || 44) + 64);
    ctx.scale(slamScale, slamScale);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 28px sans-serif";
    ctx.lineJoin = "miter";
    ctx.lineWidth = 6;
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.fillText("\u2605 \u4E09\u8FDE SSR \u8D85\u7EA7\u5927\u5956 \u2605", 3, 4);
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.strokeText("\u2605 \u4E09\u8FDE SSR \u8D85\u7EA7\u5927\u5956 \u2605", 0, 0);
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
    ctx.fillText("\u2605 \u4E09\u8FDE SSR \u8D85\u7EA7\u5927\u5956 \u2605", 0, 0);
    ui.drawPixelPanel(-118, 22, 236, 30, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.redDark, accent: import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright, shadow: 3, bevel: false });
    ctx.fillStyle = "#FEF08A";
    ctx.font = "900 15px sans-serif";
    ctx.fillText(this.wonSlot.label, 0, 37);
    ctx.restore();
    const ssrSlamElapsed = dropT - 0.12;
    const ssrSlamActive = Boolean(
      this.revealTaunt && !this.tauntSlamDismissed && ssrSlamElapsed >= 0 && ssrSlamElapsed < 1.95
    );
    const safeBot = ui.safeBottom || 18;
    const cardW = Math.min(328, w - 28);
    const cardX = (w - cardW) / 2;
    const cardH = this.wonIsDuplicate ? 104 : 162;
    const cardY = h - safeBot - cardH - 6;
    ui.drawPixelPanel(cardX, cardY, cardW, cardH, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight, accent: import_chunk_3G3L42YW.PIXEL_PALETTE.gold, shadow: 5, variant: "gold" });
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "800 14px sans-serif";
    ctx.fillText(this.wonOutcomeText, w / 2, cardY + 24);
    const btnW = cardW - 28;
    const btnX = cardX + 14;
    if (!this.wonIsDuplicate) {
      ui.drawButton({
        id: "ssr_equip",
        x: btnX,
        y: cardY + 44,
        w: btnW,
        h: 48,
        label: "\u7ACB\u5373\u88C5\u5907\u4E0A\u573A",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.orange,
        bgEnd: "#C2410C",
        border: "#FEF08A",
        glow: true,
        fontSize: 16.5,
        onClick: () => {
          if (this.wonSlot.type === "vehicle") import_chunk_3G3L42YW.storage.equipVehicle(this.wonSlot.vehicleId);
          if (this.wonSlot.type === "trail") import_chunk_3G3L42YW.storage.equipTrail(this.wonSlot.trailId);
          if (this.wonSlot.type === "vfx") import_chunk_3G3L42YW.storage.equipVfx(this.wonSlot.vfxId);
          this.closeReveal();
          actions.onSSREquipped(this.wonSlot.label);
        }
      });
    }
    const rowY = cardY + cardH - 56;
    const halfW = (btnW - 10) / 2;
    ui.drawButton({
      id: "ssr_share",
      x: btnX,
      y: rowY,
      w: halfW,
      h: 44,
      label: "\u70AB\u8000\u7ED9\u597D\u53CB",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.green,
      bgEnd: import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark,
      fontSize: 14.5,
      onClick: () => actions.onShareSSR(this.wonSlot.label)
    });
    ui.drawButton({
      id: "ssr_continue",
      x: btnX + halfW + 10,
      y: rowY,
      w: halfW,
      h: 44,
      label: "\u7EE7\u7EED\u62C9\u6746",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 14.5,
      onClick: () => {
        this.closeReveal();
        actions.onRevealClosed();
      }
    });
    if (ssrSlamActive) {
      renderTauntSlam(ui, {
        taunt: this.revealTaunt,
        elapsed: ssrSlamElapsed,
        mode: "lottery_win",
        centerY: h * 0.46,
        holdDuration: 1.62,
        exitDuration: 0.33,
        dismissed: this.tauntSlamDismissed,
        hitId: "lot_ssr_slam_dismiss",
        onDismiss: () => {
          this.tauntSlamDismissed = true;
        }
      });
    }
  }
  renderParticles(ctx) {
    const retroColors = [import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright, import_chunk_3G3L42YW.PIXEL_PALETTE.orange, import_chunk_3G3L42YW.PIXEL_PALETTE.red, import_chunk_3G3L42YW.PIXEL_PALETTE.green, import_chunk_3G3L42YW.PIXEL_PALETTE.sky, import_chunk_3G3L42YW.PIXEL_PALETTE.cream];
    ctx.save();
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      const sz = Math.max(4, Math.round(p.size * 1.45));
      const px = Math.round(p.x - sz / 2);
      const py = Math.round(p.y - sz / 2);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.fillRect(px - 1, py - 1, sz + 2, sz + 2);
      ctx.fillStyle = retroColors[i % retroColors.length];
      ctx.fillRect(px, py, sz, sz);
    }
    ctx.restore();
  }
};
var RELEASE_CONFIG = {
  appName: "\u8DD1\u4E86\u4E2A\u5708",
  version: "1.0.0",
  ageRating: "8+",
  // 取得著作权登记号 / ICP 备案号后填入下方字段，首页合规底栏将自动拼装展示
  copyrightHolder: "",
  // 示例：'著作权人：XXX'
  softCopyrightNo: "",
  // 示例：'软著登字第XXXXXXXX号'
  icpFilingNo: "",
  // 示例：'粤ICP备XXXXXXXX号-XX'
  // Fill real WeChat Traffic Master adUnitIds here when approved
  adUnitIds: {
    rewardedVideo: "",
    interstitial: ""
  },
  // DevTools/trial automatically mock rewarded video if adUnitId is empty.
  // In formal 'release' envVersion without adUnitId, falls back safely with a friendly message.
  allowDevMockAd: true,
  // 《健康游戏忠告》完整规范文案（微信小游戏首屏必备）
  healthNoticeTitle: "\u5065\u5EB7\u6E38\u620F\u5FE0\u544A",
  healthNoticeLine1: "\u62B5\u5236\u4E0D\u826F\u6E38\u620F\uFF0C\u62D2\u7EDD\u76D7\u7248\u6E38\u620F\u3002\u6CE8\u610F\u81EA\u6211\u4FDD\u62A4\uFF0C\u8C28\u9632\u53D7\u9A97\u4E0A\u5F53\u3002",
  healthNoticeLine2: "\u9002\u5EA6\u6E38\u620F\u76CA\u8111\uFF0C\u6C89\u8FF7\u6E38\u620F\u4F24\u8EAB\u3002\u5408\u7406\u5B89\u6392\u65F6\u95F4\uFF0C\u4EAB\u53D7\u5065\u5EB7\u751F\u6D3B\u3002",
  // 中国音数协《网络游戏适龄提示》8+ 规范说明
  ageAdvisoryTitle: "\u9002\u9F84\u63D0\u793A\u8BF4\u660E",
  ageAdvisorySubtitle: "\u4F9D\u636E\u4E2D\u56FD\u97F3\u6570\u534F\u300A\u7F51\u7EDC\u6E38\u620F\u9002\u9F84\u63D0\u793A\u300B\u6807\u51C6",
  ageAdvisoryLines: [
    "1. \u672C\u6E38\u620F\u662F\u4E00\u6B3E\u4F11\u95F2\u76CA\u667A\u7C7B 3D \u7A7A\u95F4\u8BB0\u5FC6\u4E0E\u7ED8\u7EBF\u5C0F\u6E38\u620F\uFF0C\u9002\u7528\u4E8E\u5E74\u6EE1 8 \u5468\u5C81\u53CA\u4EE5\u4E0A\u7684\u7528\u6237\uFF0C\u5EFA\u8BAE\u672A\u6210\u5E74\u4EBA\u5728\u5BB6\u957F\u76D1\u62A4\u4E0B\u4F7F\u7528\u6E38\u620F\u4EA7\u54C1\u3002",
    "2. \u672C\u6E38\u620F\u91C7\u7528\u660E\u4EAE\u590D\u53E4\u7684 16-bit \u50CF\u7D20\u6C99\u5730\u98CE\u683C\uFF0C\u6838\u5FC3\u73A9\u6CD5\u4E3A\u8BB0\u5FC6\u8F68\u8FF9\u5E76\u63A7\u5236\u8F7D\u5177\u76F2\u5F00\u590D\u73B0\u56FE\u5F62\uFF0C\u753B\u9762\u6E05\u65B0\u53CB\u597D\uFF0C\u4E0D\u542B\u8840\u8165\u66B4\u529B\u3001\u6050\u6016\u60CA\u609A\u53CA\u4E0D\u826F\u8BF1\u5BFC\u5185\u5BB9\u3002",
    "3. \u672C\u6E38\u620F\u4E0D\u8BBE\u771F\u5B9E\u8D27\u5E01\u5145\u503C\u4ED8\u8D39\u4E0E\u73B0\u91D1\u5151\u5956\uFF0C\u4E0D\u542B\u964C\u751F\u4EBA\u804A\u5929\u3001\u8BED\u97F3\u6216\u516C\u5F00\u7ADE\u6280\u793E\u4EA4\u529F\u80FD\uFF1B\u6240\u6709\u8F7D\u5177\u3001\u8F66\u8F99\u4E0E\u62D6\u5C3E\u7279\u6548\u5747\u53EF\u901A\u8FC7\u6B63\u5E38\u95EF\u5173\u3001\u7B7E\u5230\u6216\u81EA\u613F\u89C2\u770B\u6FC0\u52B1\u89C6\u9891\u83B7\u53D6\u3002",
    "4. \u6E38\u620F\u8FDB\u5EA6\u4EC5\u4FDD\u5B58\u5728\u5F53\u524D\u8BBE\u5907\u672C\u5730\u3002\u8BF7\u5408\u7406\u5B89\u6392\u5A31\u4E50\u65F6\u95F4\uFF0C\u4FDD\u62A4\u89C6\u529B\uFF0C\u505A\u5230\u9002\u5EA6\u6E38\u620F\u3001\u5065\u5EB7\u751F\u6D3B\u3002"
  ],
  // 隐私保护与合规说明（首页底栏与系统设置随时可查，无需阻断式首屏强弹窗）
  privacyTitle: "\u9690\u79C1\u4FDD\u62A4\u4E0E\u5408\u89C4\u8BF4\u660E",
  privacyLines: [
    "\u3010\u4FE1\u606F\u6536\u96C6\u8BF4\u660E\u3011\u672C\u6E38\u620F\u4E3A\u8F7B\u5EA6\u4F11\u95F2\u5C0F\u6E38\u620F\uFF0C\u4E0D\u4F1A\u4E3B\u52A8\u6536\u96C6\u3001\u4E0A\u4F20\u6216\u5171\u4EAB\u60A8\u7684\u5FAE\u4FE1\u6635\u79F0\u3001\u5934\u50CF\u3001\u624B\u673A\u53F7\u3001\u7CBE\u786E\u5730\u7406\u4F4D\u7F6E\u6216\u901A\u8BAF\u5F55\u7B49\u4E2A\u4EBA\u654F\u611F\u4FE1\u606F\u3002",
    "\u3010\u672C\u5730\u6570\u636E\u5B58\u50A8\u3011\u6E38\u620F\u4EC5\u4F7F\u7528\u8BBE\u5907\u672C\u5730\u5B58\u50A8\u4FDD\u5B58\u60A8\u7684\u5173\u5361\u8FDB\u5EA6\u3001\u91D1\u5E01\u3001\u8F7D\u5177\u7279\u6548\u6536\u85CF\u3001\u56FE\u9274\u72B6\u6001\u4E0E\u97F3\u6548\u9707\u52A8\u504F\u597D\u3002\u60A8\u53EF\u968F\u65F6\u5728\u300C\u7CFB\u7EDF\u8BBE\u7F6E\u300D\u4E2D\u91CD\u7F6E\u6E38\u620F\u8FDB\u5EA6\u3002",
    "\u3010\u5E7F\u544A\u4E0E\u5206\u4EAB\u8BF4\u660E\u3011\u4EC5\u5F53\u60A8\u4E3B\u52A8\u70B9\u51FB\u89C2\u770B\u6FC0\u52B1\u89C6\u9891\u6216\u8F6C\u53D1\u5206\u4EAB\u7ED9\u597D\u53CB\u65F6\uFF0C\u624D\u4F1A\u8C03\u7528\u5FAE\u4FE1\u5B98\u65B9\u7EC4\u4EF6\uFF0C\u5E76\u4E25\u683C\u9075\u5FAA\u5FAE\u4FE1\u5E73\u53F0\u9690\u79C1\u4FDD\u62A4\u89C4\u8303\u3002",
    "\u3010\u672A\u6210\u5E74\u4EBA\u4FDD\u62A4\u3011\u672C\u6E38\u620F\u9002\u9F84\u7B49\u7EA7\u4E3A 8+\uFF0C\u4E0D\u542B\u4EFB\u4F55\u771F\u5B9E\u8D27\u5E01\u5145\u503C\u4ED8\u8D39\u9879\u76EE\u4E0E\u964C\u751F\u4EBA\u793E\u4EA4\u529F\u80FD\uFF0C\u5021\u5BFC\u7EFF\u8272\u5065\u5EB7\u3001\u9002\u5EA6\u5A31\u4E50\u3002",
    "\u3010\u5065\u5EB7\u6E38\u620F\u5FE0\u544A\u3011\u62B5\u5236\u4E0D\u826F\u6E38\u620F\uFF0C\u62D2\u7EDD\u76D7\u7248\u6E38\u620F\u3002\u6CE8\u610F\u81EA\u6211\u4FDD\u62A4\uFF0C\u8C28\u9632\u53D7\u9A97\u4E0A\u5F53\u3002\u9002\u5EA6\u6E38\u620F\u76CA\u8111\uFF0C\u6C89\u8FF7\u6E38\u620F\u4F24\u8EAB\u3002\u5408\u7406\u5B89\u6392\u65F6\u95F4\uFF0C\u4EAB\u53D7\u5065\u5EB7\u751F\u6D3B\u3002"
  ]
};
function canOpenOfficialPrivacyContract() {
  return false;
}
function drawCadpaAgeBadge(ctx, x, y, w, h) {
  const img = import_chunk_3G3L42YW.assetLoader.getImage("ui_cadpa_age_8");
  if (img && img.width > 0 && img.height > 0) {
    const scale = Math.min(w / img.width, h / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    if ("imageSmoothingQuality" in ctx) ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
    ctx.restore();
    return true;
  }
  ctx.save();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = "#1E1E1E";
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = "#52B836";
  ctx.fillRect(x + 3, y + 3, w - 6, h - 16);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 15px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(RELEASE_CONFIG.ageRating, x + w / 2, y + (h - 14) / 2);
  ctx.fillStyle = "#1E1E1E";
  ctx.font = "800 8px sans-serif";
  ctx.fillText("\u9002\u9F84\u63D0\u793A", x + w / 2, y + h - 7);
  ctx.restore();
  return true;
}
var ModalsView = class {
  constructor() {
    this.activeModal = null;
    this.confirmReset = false;
  }
  open(name) {
    this.activeModal = name;
    this.confirmReset = false;
  }
  close() {
    this.activeModal = null;
    this.confirmReset = false;
  }
  isOpen() {
    return Boolean(this.activeModal);
  }
  render(ui, actions) {
    if (!this.activeModal) return;
    ui.hitBoxes = [];
    if (this.activeModal === "privacy") {
      this.renderPrivacy(ui, actions);
    } else if (this.activeModal === "age") {
      this.renderAgeAdvisory(ui);
    } else if (this.activeModal === "settings") {
      this.renderSettings(ui, actions);
    }
  }
  renderPrivacy(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    ctx.fillStyle = "rgba(28, 20, 14, 0.72)";
    ctx.fillRect(0, 0, w, h);
    const hasOfficialApi = canOpenOfficialPrivacyContract();
    const cardW = Math.min(332, w - 24);
    const cardH = Math.min(hasOfficialApi ? 516 : 482, h - 44);
    const cx = (w - cardW) / 2;
    const cy = (h - cardH) / 2;
    ui.drawPixelPanel(cx, cy, cardW, cardH, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, accent: import_chunk_3G3L42YW.PIXEL_PALETTE.gold, shadow: 6, variant: "ornate" });
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "900 18px sans-serif";
    ctx.fillText(RELEASE_CONFIG.privacyTitle, w / 2, cy + 30);
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted;
    ctx.font = "700 10.5px sans-serif";
    ctx.fillText(`\u300A${RELEASE_CONFIG.appName}\u300B\u7248\u672C ${RELEASE_CONFIG.version}`, w / 2, cy + 51);
    const boxX = cx + 16;
    const boxY = cy + 66;
    const boxW = cardW - 32;
    const footerReserve = hasOfficialApi ? 104 : 68;
    const boxH = Math.max(220, cardH - 66 - footerReserve);
    ui.drawPixelPanel(boxX, boxY, boxW, boxH, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt, shadow: 2, bevel: false, variant: "inset" });
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
    ctx.font = "600 11px sans-serif";
    let ty = boxY + 12;
    for (const para of RELEASE_CONFIG.privacyLines) {
      if (ty > boxY + boxH - 16) break;
      ty = this.drawWrappedLine(ctx, para, boxX + 12, ty, boxW - 24, 16);
      ty += 7;
    }
    ctx.restore();
    if (hasOfficialApi) {
      ui.drawButton({
        id: "priv_wx_contract",
        x: boxX,
        y: cy + cardH - 96,
        w: boxW,
        h: 32,
        label: "\u67E5\u770B\u5FAE\u4FE1\u5B98\u65B9\u300A\u5C0F\u7A0B\u5E8F\u9690\u79C1\u4FDD\u62A4\u6307\u5F15\u300B",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt,
        textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.wood,
        fontSize: 11.5,
        onClick: () => actions.onOpenOfficialPrivacy()
      });
    }
    const btnY = cy + cardH - 54;
    const gap = 10;
    const halfW = (boxW - gap) / 2;
    ui.drawButton({
      id: "priv_open_age",
      x: boxX,
      y: btnY,
      w: halfW,
      h: 40,
      label: "\u67E5\u770B\u9002\u9F84\u63D0\u793A",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 13.5,
      onClick: () => this.open("age")
    });
    ui.drawButton({
      id: "priv_close",
      x: boxX + halfW + gap,
      y: btnY,
      w: halfW,
      h: 40,
      label: "\u6211\u77E5\u9053\u4E86",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.orange,
      bgEnd: "#C2410C",
      border: "#FED7AA",
      fontSize: 14,
      onClick: () => this.close()
    });
  }
  renderAgeAdvisory(ui) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    ctx.fillStyle = "rgba(28, 20, 14, 0.72)";
    ctx.fillRect(0, 0, w, h);
    const cardW = Math.min(332, w - 24);
    const cardH = Math.min(488, h - 44);
    const cx = (w - cardW) / 2;
    const cy = (h - cardH) / 2;
    ui.drawPixelPanel(cx, cy, cardW, cardH, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, accent: import_chunk_3G3L42YW.PIXEL_PALETTE.green, shadow: 6, variant: "ornate" });
    drawCadpaAgeBadge(ctx, cx + 18, cy + 16, 44, 56);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark;
    ctx.font = "900 18px sans-serif";
    ctx.fillText(RELEASE_CONFIG.ageAdvisoryTitle, cx + 72, cy + 33);
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted;
    ctx.font = "700 10px sans-serif";
    ctx.fillText(RELEASE_CONFIG.ageAdvisorySubtitle, cx + 72, cy + 56, cardW - 88);
    const boxX = cx + 16;
    const boxY = cy + 82;
    const boxW = cardW - 32;
    const boxH = Math.max(220, cardH - 82 - 66);
    ui.drawPixelPanel(boxX, boxY, boxW, boxH, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt, shadow: 2, bevel: false, variant: "inset" });
    ctx.save();
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
    ctx.font = "600 11.5px sans-serif";
    let ty = boxY + 14;
    for (const para of RELEASE_CONFIG.ageAdvisoryLines) {
      if (ty > boxY + boxH - 16) break;
      ty = this.drawWrappedLine(ctx, para, boxX + 12, ty, boxW - 24, 17);
      ty += 9;
    }
    ctx.restore();
    ui.drawButton({
      id: "age_close",
      x: w / 2 - 84,
      y: cy + cardH - 54,
      w: 168,
      h: 40,
      label: "\u6211\u77E5\u9053\u4E86",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.green,
      bgEnd: import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark,
      border: "#86EFAC",
      fontSize: 14.5,
      onClick: () => this.close()
    });
  }
  renderSettings(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    ctx.fillStyle = "rgba(28, 20, 14, 0.72)";
    ctx.fillRect(0, 0, w, h);
    const cardW = Math.min(320, w - 32);
    const cardH = 428;
    const cx = (w - cardW) / 2;
    const cy = (h - cardH) / 2;
    ui.drawPixelPanel(cx, cy, cardW, cardH, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, accent: import_chunk_3G3L42YW.PIXEL_PALETTE.gold, shadow: 6, variant: "ornate" });
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "900 19px sans-serif";
    ctx.fillText("\u7CFB\u7EDF\u8BBE\u7F6E", w / 2, cy + 30);
    const s = import_chunk_3G3L42YW.storage.state.settings;
    const rowX = cx + 20;
    const rowW = cardW - 40;
    const rows = [
      { id: "set_bgm", label: "\u80CC\u666F\u97F3\u4E50", val: s.bgmOn, onClick: () => actions.onToggleBgm() },
      { id: "set_sfx", label: "\u6E38\u620F\u97F3\u6548", val: s.sfxOn, onClick: () => actions.onToggleSfx() },
      { id: "set_vib", label: "\u89E6\u89C9\u9707\u52A8", val: s.vibrateOn, onClick: () => actions.onToggleVibrate() }
    ];
    let y = cy + 56;
    for (const r of rows) {
      ui.drawPixelPanel(rowX, y, rowW, 42, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt, shadow: 2, bevel: false, variant: "inset" });
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.font = "800 13.5px sans-serif";
      ctx.fillText(r.label, rowX + 14, y + 21);
      ui.drawButton({
        id: r.id,
        x: rowX + rowW - 74,
        y: y + 6,
        w: 64,
        h: 30,
        label: r.val ? "\u5F00\u542F" : "\u5173\u95ED",
        bg: r.val ? import_chunk_3G3L42YW.PIXEL_PALETTE.green : import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark,
        textColor: r.val ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft,
        fontSize: 12,
        onClick: r.onClick
      });
      y += 50;
    }
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
    ctx.font = "600 11px sans-serif";
    ctx.fillText("\u73A9\u6CD5\uFF1A\u9AD8\u7A7A\u8BB0\u4F4F\u9006\u65F6\u9488\u8DEF\u7EBF\uFF0C\u4EFB\u610F\u5904\u5DE6\u53F3\u6ED1\u52A8\u8F6C\u5411\uFF0C\u677E\u624B\u76F4\u884C\u3002", rowX, y + 8, rowW);
    const linkY = y + 26;
    const halfW = (rowW - 10) / 2;
    ui.drawButton({
      id: "set_age",
      x: rowX,
      y: linkY,
      w: halfW,
      h: 36,
      label: "\u9002\u9F84\u63D0\u793A (8+)",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12.5,
      onClick: () => this.open("age")
    });
    ui.drawButton({
      id: "set_priv",
      x: rowX + halfW + 10,
      y: linkY,
      w: halfW,
      h: 36,
      label: "\u9690\u79C1\u4E0E\u5408\u89C4\u8BF4\u660E",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12.5,
      onClick: () => this.open("privacy")
    });
    const resetY = linkY + 46;
    ui.drawButton({
      id: "set_reset",
      x: rowX,
      y: resetY,
      w: rowW,
      h: 36,
      label: this.confirmReset ? "\u518D\u6B21\u70B9\u51FB\u786E\u8BA4\u6E05\u7A7A\u672C\u5730\u8FDB\u5EA6\uFF01" : "\u91CD\u7F6E\u6E38\u620F\u8FDB\u5EA6",
      bg: this.confirmReset ? import_chunk_3G3L42YW.PIXEL_PALETTE.red : import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt,
      bgEnd: this.confirmReset ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : void 0,
      textColor: this.confirmReset ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft,
      fontSize: 12.5,
      onClick: () => {
        if (!this.confirmReset) {
          this.confirmReset = true;
          return;
        }
        this.confirmReset = false;
        this.close();
        actions.onResetProgress();
      }
    });
    ui.drawButton({
      id: "set_close",
      x: w / 2 - 76,
      y: resetY + 48,
      w: 152,
      h: 38,
      label: "\u5B8C\u6210",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.orange,
      bgEnd: "#C2410C",
      border: "#FED7AA",
      fontSize: 14.5,
      onClick: () => this.close()
    });
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted;
    ctx.font = "600 10px sans-serif";
    ctx.fillText(`\u8BBE\u7F6E\u4E0E\u5B58\u6863\u4EC5\u4FDD\u5B58\u5728\u672C\u5730 \xB7 \u7248\u672C ${RELEASE_CONFIG.version}`, w / 2, cy + cardH - 18);
  }
  drawWrappedLine(ctx, text, x, y, maxW, lineH) {
    let line = "";
    let curY = y;
    for (let i = 0; i < text.length; i++) {
      const test = line + text[i];
      if (ctx.measureText(test).width > maxW && line.length > 0) {
        ctx.fillText(line, x, curY);
        line = text[i];
        curY += lineH;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, curY);
      curY += lineH;
    }
    return curY;
  }
};
var ResultView = class {
  render(ui, runner, actions) {
    const res = runner.result;
    if (!res) return;
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const topY = (ui.safeTop || 44) + 38;
    const safeBot = ui.safeBottom || 16;
    const cardW = Math.min(334, w - 24);
    const cardX = (w - cardW) / 2;
    const tagY = Math.max(12, topY - 34);
    const tagW = Math.min(156, Math.max(132, w - 228));
    ui.drawPixelPanel(cardX, tagY, tagW, 28, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, shadow: 2, bevel: false, variant: "dialog" });
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "900 11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(`\u8DD1\u4E86\u4E2A\u5708 \xB7 \u7B2C${runner.level.levelId}\u5173 \u7ED3\u7B97`, cardX + tagW / 2, tagY + 14, tagW - 10);
    const coinPillW = 98;
    ui.drawCoinPill(cardX + tagW + 6, tagY, coinPillW, 28, import_chunk_3G3L42YW.storage.state.coins);
    ui.drawPixelPanel(cardX, topY, cardW, 74, {
      fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      shadow: 4,
      variant: "window"
    });
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = "900 32px sans-serif";
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.fillText(`${res.score}`, cardX + 21, topY + 36);
    ctx.fillStyle = res.passed ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : import_chunk_3G3L42YW.PIXEL_PALETTE.red;
    ctx.fillText(`${res.score}`, cardX + 19, topY + 34);
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
    ctx.font = "800 13px sans-serif";
    ctx.fillText("\u5206", cardX + 66, topY + 40);
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "900 17px sans-serif";
    ctx.fillText(res.rank.title, cardX + 96, topY + 25);
    const starStr = `${"\u2605".repeat(res.stars)}${"\u2606".repeat(3 - res.stars)}`;
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.woodLight;
    ctx.font = "800 13px sans-serif";
    ctx.fillText(`${starStr}  \u8986\u76D6${res.recall}% \xB7 \u7CBE\u51C6${res.precision}%`, cardX + 96, topY + 51);
    const slamActive = Boolean(
      runner.resultTaunt && !runner.resultTauntDismissed && runner.stateTime < 2.35
    );
    const chest = import_chunk_3G3L42YW.storage.getChestMilestone();
    const zeig = import_chunk_3G3L42YW.UIJuiceEngine.getZeigarnikState(chest.pct);
    const panelH = 178;
    const panelY = h - safeBot - panelH - 6;
    const panelX = 14;
    const panelW = w - 28;
    let stackTopY = panelY;
    const chestH = chest.ready ? 40 : 34;
    const chestY = stackTopY - chestH - 7;
    stackTopY = chestY;
    if (chest.ready) {
      ui.drawButton({
        id: "res_claim_chest",
        x: panelX,
        y: chestY,
        w: panelW,
        h: chestH,
        label: `\u5E78\u8FD0\u8865\u7ED9\u7BB1\u5DF2\u6EE1\uFF01\u70B9\u5F00\u9886 +${chest.rewardCoins} \u91D1\u5E01`,
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.green,
        bgEnd: import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark,
        textColor: "#FFFFFF",
        glow: true,
        breatheHz: 1.8,
        breatheAmp: 0.026,
        urgentGlow: true,
        fontSize: 13.5,
        onClick: () => actions.onClaimChest && actions.onClaimChest()
      });
    } else {
      ui.drawPixelPanel(panelX, chestY, panelW, chestH, {
        fill: zeig.isHot ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        accent: zeig.isHot ? import_chunk_3G3L42YW.PIXEL_PALETTE.gold : null,
        shadow: 2,
        variant: zeig.isHot ? "gold" : "dialog"
      });
      const barPad = 10;
      ui.drawPixelProgressBar(panelX + barPad, chestY + 6, panelW - barPad * 2, chestH - 12, chest.pct, "xp");
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.font = "900 11.5px sans-serif";
      const pctNum = Math.round(chest.pct * 100);
      const chestText = zeig.isHot ? `${pctNum}% \xB7 \u518D\u8DD1 1 \u5C40\u5F00\u5E78\u8FD0\u8865\u7ED9\u7BB1 (+${chest.rewardCoins}\u5E01)\uFF01` : `${pctNum}% \xB7 \u5E78\u8FD0\u8865\u7ED9\u7BB1\u8FDB\u5EA6 (${chest.count}/${chest.max}\u5C40)`;
      ctx.fillText(chestText, w / 2, chestY + chestH / 2 + 0.5, panelW - 28);
      ctx.restore();
    }
    if (runner.pendingBounty && runner.pendingBounty.resultText) {
      const b = runner.pendingBounty;
      const bH = 36;
      const bY = stackTopY - bH - 7;
      ui.drawPixelPanel(panelX, bY, panelW, bH, {
        fill: b.claimed ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        accent: b.claimed ? import_chunk_3G3L42YW.PIXEL_PALETTE.gold : import_chunk_3G3L42YW.PIXEL_PALETTE.red,
        shadow: 3,
        variant: b.claimed ? "gold" : "dialog"
      });
      const bImg = b.iconKey ? import_chunk_3G3L42YW.assetLoader.getImage(b.iconKey) : null;
      if (bImg) {
        ctx.drawImage(bImg, panelX + 10, bY + 6, 24, 24);
      }
      ctx.textAlign = bImg ? "left" : "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = b.claimed ? import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark : import_chunk_3G3L42YW.PIXEL_PALETTE.redDark;
      ctx.font = "900 11.5px sans-serif";
      ctx.fillText(
        b.resultText,
        bImg ? panelX + 40 : w / 2,
        bY + bH / 2 + 0.5,
        panelW - (bImg ? 52 : 20)
      );
    }
    ui.drawPixelPanel(panelX, panelY, panelW, panelH, {
      fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      shadow: 5,
      variant: "ornate"
    });
    const infoY = panelY + 23;
    const coinImg = import_chunk_3G3L42YW.assetLoader.getImage("px_coin");
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    let infoText = "";
    if (runner.droppedTrial) {
      const isVfx = runner.droppedTrial.kind === "vfx";
      const spec = isVfx ? (0, import_chunk_3G3L42YW.getVfxById)(runner.droppedTrial.id) : (0, import_chunk_3G3L42YW.getTrailById)(runner.droppedTrial.id);
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.woodLight;
      ctx.font = "800 12.5px sans-serif";
      infoText = `\u6389\u843D\u300C${spec.name}\u300D\u4F53\u9A8C\xD71  +${runner.earnedCoins}`;
    } else if (res.crashedOut) {
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.redDark;
      ctx.font = "800 13.5px sans-serif";
      infoText = `\u4E09\u9897\u7231\u5FC3\u8017\u5C3D \xB7 \u6311\u6218\u5931\u8D25  +${runner.earnedCoins}`;
    } else {
      ctx.fillStyle = res.passed ? import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark : import_chunk_3G3L42YW.PIXEL_PALETTE.redDark;
      ctx.font = "800 13.5px sans-serif";
      infoText = res.passed ? `\u901A\u5173\u6210\u529F${runner.isFirstClear ? " (\u9996\u901A)" : ""}  +${runner.earnedCoins}` : `\u672A\u8FBE 60 \u5206\u901A\u5173\u7EBF  +${runner.earnedCoins}`;
    }
    if (coinImg) {
      const tw = ctx.measureText(infoText).width;
      const iconS = 16;
      ctx.fillText(infoText, w / 2 - iconS / 2 - 2, infoY);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(coinImg, Math.round(w / 2 + tw / 2 - iconS / 2 + 2), Math.round(infoY - iconS / 2), iconS, iconS);
      ctx.restore();
    } else {
      ctx.fillText(infoText, w / 2, infoY);
    }
    const adMode = runner.getSettlementAdMode();
    const adY = panelY + 40;
    const isTrialExt = adMode.mode === "trial_extend";
    ui.drawButton({
      id: "res_video_ad",
      x: panelX + 12,
      y: adY,
      w: panelW - 24,
      h: 52,
      label: adMode.claimed ? "\u5956\u52B1\u5DF2\u9886\u53D6" : adMode.label,
      bg: isTrialExt ? import_chunk_3G3L42YW.PIXEL_PALETTE.red : import_chunk_3G3L42YW.PIXEL_PALETTE.orange,
      textColor: "#FFFFFF",
      glow: true,
      fontSize: 15,
      disabled: adMode.claimed,
      onClick: () => actions.onWatchSettlementAd()
    });
    const rowY = adY + 62;
    const gap = 8;
    const innerW = panelW - 24;
    const secW = Math.round(innerW * 0.21);
    const mainW = innerW - secW * 2 - gap * 2;
    const hasNext = res.passed && runner.level.levelId < import_chunk_3G3L42YW.TOTAL_LEVELS;
    ui.drawButton({
      id: "res_share",
      x: panelX + 12,
      y: rowY + 10,
      w: secW,
      h: 42,
      label: "\u70AB\u8000",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.green,
      bgEnd: import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark,
      textColor: "#FFFFFF",
      fontSize: 12.5,
      onClick: () => actions.onShare()
    });
    ui.drawButton({
      id: hasNext ? "res_replay" : "res_home",
      x: panelX + 12 + secW + gap,
      y: rowY + 10,
      w: secW,
      h: 42,
      label: hasNext ? "\u91CD\u6765" : "\u9996\u9875",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12.5,
      onClick: () => hasNext ? actions.onReplay() : actions.onBackHome()
    });
    const primaryLabel = hasNext ? "\u4E0B\u4E00\u5173 \u25B6" : "\u518D\u6765\u4E00\u5708 \u25B6";
    const primarySub = zeig.isHot ? "\u5DEE1\u5C40\u5F00\u5E78\u8FD0\u7BB1!" : hasNext ? `\u6311\u6218\u7B2C ${runner.level.levelId + 1} \u5173` : "\u518D\u51B2\u4E00\u6B21\u9AD8\u5206";
    ui.drawButton({
      id: hasNext ? "res_next" : "res_replay_main",
      x: panelX + 12 + (secW + gap) * 2,
      y: rowY,
      w: mainW,
      h: 56,
      label: primaryLabel,
      sublabel: primarySub,
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.sky,
      bgEnd: import_chunk_3G3L42YW.PIXEL_PALETTE.blue,
      textColor: "#FFFFFF",
      glow: true,
      breatheHz: zeig.breatheHz,
      breatheAmp: zeig.breatheAmp,
      urgentGlow: zeig.isHot,
      fontSize: 16,
      onClick: () => hasNext ? actions.onNextLevel() : actions.onReplay()
    });
    if (slamActive) {
      renderTauntSlam(ui, {
        taunt: runner.resultTaunt,
        elapsed: runner.stateTime,
        mode: res.passed ? "level_win" : "level_fail",
        centerY: Math.min(panelY - 96, h * 0.43),
        holdDuration: 2,
        exitDuration: 0.35,
        dismissed: runner.resultTauntDismissed,
        hitId: "res_taunt_slam_dismiss",
        onDismiss: () => {
          runner.resultTauntDismissed = true;
        }
      });
    }
  }
};
var ShopView = class {
  constructor() {
    this.tab = "vehicles";
    this.preview = null;
    this.previewTime = 0;
    this.trailCameraMode = "chase";
    this.isDraggingOrbit = false;
    this.lastDragX = 0;
  }
  isPreviewing() {
    return Boolean(this.preview);
  }
  isPreviewingVehicle() {
    return Boolean(this.preview && this.preview.kind === "vehicle");
  }
  isPreviewingTrail() {
    return Boolean(this.preview && this.preview.kind === "trail");
  }
  isPreviewingVfx() {
    return Boolean(this.preview && this.preview.kind === "vfx");
  }
  isPreviewingDrive3D() {
    return Boolean(this.preview && (this.preview.kind === "trail" || this.preview.kind === "vfx"));
  }
  openPreview(kind, spec) {
    this.preview = { kind, spec };
    this.previewTime = 0;
    this.trailCameraMode = "chase";
    this.isDraggingOrbit = false;
  }
  closePreview() {
    this.preview = null;
    this.isDraggingOrbit = false;
  }
  onTouchStart(x, _y) {
    if (!this.isPreviewingVehicle()) return false;
    this.isDraggingOrbit = true;
    this.lastDragX = x;
    return true;
  }
  onTouchMove(x, _y, worldScene) {
    if (!this.isDraggingOrbit || !this.isPreviewingVehicle()) return false;
    const dx = x - this.lastDragX;
    this.lastDragX = x;
    if (worldScene) {
      worldScene.dragShowcaseOrbit(dx, 0);
    }
    return true;
  }
  onTouchEnd() {
    if (!this.isDraggingOrbit) return false;
    this.isDraggingOrbit = false;
    return true;
  }
  update(dt) {
    if (!this.preview) return;
    this.previewTime += dt;
  }
  render(ui, actions) {
    if (this.isPreviewingVehicle()) {
      this.renderVehiclePreviewOverlay(ui, actions);
      return;
    }
    if (this.isPreviewingDrive3D()) {
      this.renderDrivePreviewOverlay(ui, actions);
      return;
    }
    const ctx = ui.ctx;
    const w = ui.width;
    const safeTop = ui.safeTop || 44;
    ui.drawPixelBackdrop();
    ui.drawButton({
      id: "shop_back",
      x: 16,
      y: safeTop,
      w: 72,
      h: 34,
      label: "\u2190 \u9996\u9875",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 13,
      onClick: () => {
        this.closePreview();
        actions.onBackHome();
      }
    });
    ui.drawCoinPill(96, safeTop, 112, 34, import_chunk_3G3L42YW.storage.state.coins);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 20px sans-serif";
    ctx.lineJoin = "miter";
    ctx.lineWidth = 5;
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.fillText("\u8DD1\u4E86\u4E2A\u5708 \xB7 \u8F66\u5E93\u5546\u5E97", w / 2 + 2, safeTop + 56);
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.strokeText("\u8DD1\u4E86\u4E2A\u5708 \xB7 \u8F66\u5E93\u5546\u5E97", w / 2, safeTop + 54);
    ctx.fillStyle = "#FEF08A";
    ctx.fillText("\u8DD1\u4E86\u4E2A\u5708 \xB7 \u8F66\u5E93\u5546\u5E97", w / 2, safeTop + 54);
    ctx.restore();
    const tabs = [
      { id: "vehicles", label: "\u8F7D\u5177" },
      { id: "trails", label: "\u8F66\u8F99\u5370" },
      { id: "vfx", label: "\u62D6\u5C3E\u7279\u6548" },
      { id: "items", label: "\u9053\u5177" }
    ];
    const pad = 16;
    const gap = 6;
    const tabW = (w - pad * 2 - gap * (tabs.length - 1)) / tabs.length;
    const tabY = safeTop + 78;
    for (let i = 0; i < tabs.length; i++) {
      const active = this.tab === tabs[i].id;
      ui.drawButton({
        id: `shop_tab_${tabs[i].id}`,
        x: pad + i * (tabW + gap),
        y: tabY,
        w: tabW,
        h: 34,
        label: tabs[i].label,
        bg: active ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        textColor: active ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
        fontSize: 12.5,
        onClick: () => {
          this.tab = tabs[i].id;
        }
      });
    }
    const listY = tabY + 44;
    if (this.tab === "items") {
      this.renderItems(ui, actions, listY);
    } else if (this.tab === "vehicles") {
      this.renderVehicles(ui, actions, listY);
    } else if (this.tab === "trails") {
      this.renderTrails(ui, actions, listY);
    } else {
      this.renderVfx(ui, actions, listY);
    }
  }
  renderItems(ui, actions, startY) {
    const ctx = ui.ctx;
    const w = ui.width;
    let y = startY;
    const cardW = w - 32;
    const cardH = 74;
    const btnW = 74;
    const btnX = 16 + cardW - 13 - btnW;
    for (const item of import_chunk_3G3L42YW.ITEM_CATALOG) {
      const owned = import_chunk_3G3L42YW.storage.state.items[item.id] || 0;
      ui.drawPixelPanel(16, y, cardW, cardH, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, shadow: 3, variant: "window" });
      const itemImg = import_chunk_3G3L42YW.assetLoader.getImage(`icon_item_${item.id}`);
      ui.drawPixelIconBox(29, y + 15, 44, {
        selected: owned > 0,
        img: itemImg,
        emoji: item.icon,
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt,
        pad: 5
      });
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.font = "900 14px sans-serif";
      ctx.fillText(`${item.name}  (\u62E5\u6709 ${owned})`, 81, y + 26);
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
      ctx.font = "600 11px sans-serif";
      const maxDescW = Math.max(80, btnX - 88);
      let descText = item.desc;
      while (descText.length > 4 && ctx.measureText(descText).width > maxDescW) {
        descText = `${descText.slice(0, -2)}\u2026`;
      }
      ctx.fillText(descText, 81, y + 48);
      const canAfford = import_chunk_3G3L42YW.storage.state.coins >= item.price;
      ui.drawButton({
        id: `buy_item_${item.id}`,
        x: btnX,
        y: y + 21,
        w: btnW,
        h: 32,
        label: `\u{1FA99} ${item.price}`,
        bg: canAfford ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark,
        textColor: canAfford ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted,
        disabled: !canAfford,
        fontSize: 13,
        onClick: () => actions.onBuyItem(item)
      });
      y += cardH + 9;
    }
    return y;
  }
  renderVehicles(ui, actions, startY) {
    const ctx = ui.ctx;
    const w = ui.width;
    let y = startY;
    const cardW = w - 32;
    const cardH = 74;
    const actW = 68;
    const prevW = 46;
    const actX = 16 + cardW - 13 - actW;
    const prevX = actX - 6 - prevW;
    for (const v of import_chunk_3G3L42YW.VEHICLE_CATALOG) {
      const owned = import_chunk_3G3L42YW.storage.state.ownedVehicles.includes(v.id);
      const equipped = import_chunk_3G3L42YW.storage.state.equippedVehicle === v.id;
      const isLottery = v.tier === "lottery";
      ui.drawPixelPanel(16, y, cardW, cardH, {
        fill: isLottery ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        shadow: 3,
        variant: isLottery ? "gold" : "window"
      });
      ui.registerHit(`veh_card_prev_${v.id}`, 16, y, prevX - 18, cardH, () => {
        actions.onPreviewVehicle(v);
      });
      const vehImg = import_chunk_3G3L42YW.assetLoader.getImage(`icon_vehicle_${v.id}`);
      ui.drawPixelIconBox(29, y + 15, 44, {
        selected: equipped || isLottery,
        img: vehImg,
        bg: vehImg ? import_chunk_3G3L42YW.PIXEL_PALETTE.creamAlt : v.primaryColor,
        pad: 5
      });
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isLottery ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.font = "900 13.5px sans-serif";
      ctx.fillText(`${v.name}${isLottery ? " [SSR]" : ""}`, 81, y + 26);
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
      ctx.font = "600 11px sans-serif";
      const maxDescW = Math.max(70, prevX - 88);
      let descText = v.desc;
      while (descText.length > 4 && ctx.measureText(descText).width > maxDescW) {
        descText = `${descText.slice(0, -2)}\u2026`;
      }
      ctx.fillText(descText, 81, y + 48);
      ui.drawButton({
        id: `veh_prev_${v.id}`,
        x: prevX,
        y: y + 21,
        w: prevW,
        h: 32,
        label: "\u9884\u89C8",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.woodLight,
        textColor: "#FFF8E7",
        variant: "wood",
        fontSize: 12,
        onClick: () => actions.onPreviewVehicle(v)
      });
      this.drawVehicleActionButton(ui, v, owned, equipped, isLottery, actX, y + 21, actW, 32, actions);
      y += cardH + 9;
    }
    return y;
  }
  drawVehicleActionButton(ui, v, owned, equipped, isLottery, x, y, w, h, actions) {
    if (equipped) {
      ui.drawButton({
        id: `veh_eq_${v.id}`,
        x,
        y,
        w,
        h,
        label: "\u5DF2\u88C5\u5907",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark,
        border: "#86EFAC",
        fontSize: 12.5,
        disabled: true
      });
    } else if (owned) {
      ui.drawButton({
        id: `veh_use_${v.id}`,
        x,
        y,
        w,
        h,
        label: "\u88C5\u5907",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.sky,
        bgEnd: import_chunk_3G3L42YW.PIXEL_PALETTE.blue,
        fontSize: 12.5,
        onClick: () => actions.onEquipVehicle(v)
      });
    } else if (isLottery) {
      ui.drawButton({
        id: `veh_lot_${v.id}`,
        x,
        y,
        w,
        h,
        label: "\u53BB\u62BD\u5956",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.red,
        bgEnd: import_chunk_3G3L42YW.PIXEL_PALETTE.redDark,
        border: import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright,
        fontSize: 12.5,
        onClick: () => {
          this.closePreview();
          actions.onGoLottery();
        }
      });
    } else {
      const canAfford = import_chunk_3G3L42YW.storage.state.coins >= v.price;
      ui.drawButton({
        id: `veh_buy_${v.id}`,
        x,
        y,
        w,
        h,
        label: `\u{1FA99} ${v.price}`,
        bg: canAfford ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark,
        textColor: canAfford ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted,
        disabled: !canAfford,
        fontSize: 12.5,
        onClick: () => actions.onBuyVehicle(v)
      });
    }
  }
  renderTrails(ui, actions, startY) {
    const ctx = ui.ctx;
    const w = ui.width;
    let y = startY;
    const cardW = w - 32;
    const cardH = 74;
    const actW = 68;
    const prevW = 46;
    const actX = 16 + cardW - 13 - actW;
    const prevX = actX - 6 - prevW;
    const eff = import_chunk_3G3L42YW.storage.getEffectiveTrailId();
    for (const t of import_chunk_3G3L42YW.TRAIL_CATALOG) {
      const owned = import_chunk_3G3L42YW.storage.state.ownedTrails.includes(t.id);
      const trialCount = import_chunk_3G3L42YW.storage.state.trialTrails[t.id] || 0;
      const equipped = eff.trailId === t.id;
      const isLottery = t.tier === "lottery";
      ui.drawPixelPanel(16, y, cardW, cardH, {
        fill: isLottery ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        shadow: 3,
        variant: isLottery ? "gold" : "window"
      });
      ui.registerHit(`trl_card_prev_${t.id}`, 16, y, prevX - 18, cardH, () => {
        actions.onPreviewTrail(t);
      });
      const trlImg = import_chunk_3G3L42YW.assetLoader.getImage(`icon_trail_${t.id}`);
      ui.drawPixelIconBox(29, y + 15, 44, {
        selected: equipped || isLottery,
        img: trlImg,
        bg: trlImg ? import_chunk_3G3L42YW.PIXEL_PALETTE.ink : t.color,
        pad: 5
      });
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isLottery ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.font = "900 13.5px sans-serif";
      const badge = isLottery ? " [SSR]" : "";
      const trialTag = !owned && trialCount > 0 ? ` \xD7${trialCount}` : "";
      ctx.fillText(`${t.name}${badge}${trialTag}`, 81, y + 26);
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
      ctx.font = "600 11px sans-serif";
      const maxDescW = Math.max(70, prevX - 88);
      let descText = t.desc;
      while (descText.length > 4 && ctx.measureText(descText).width > maxDescW) {
        descText = `${descText.slice(0, -2)}\u2026`;
      }
      ctx.fillText(descText, 81, y + 48);
      ui.drawButton({
        id: `trl_prev_${t.id}`,
        x: prevX,
        y: y + 21,
        w: prevW,
        h: 32,
        label: "\u9884\u89C8",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.woodLight,
        textColor: "#FFF8E7",
        variant: "wood",
        fontSize: 12,
        onClick: () => actions.onPreviewTrail(t)
      });
      this.drawTrailActionButton(ui, t, owned, trialCount, equipped, eff.isTrial, isLottery, actX, y + 21, actW, 32, actions);
      y += cardH + 9;
    }
    return y;
  }
  drawTrailActionButton(ui, t, owned, trialCount, equipped, isTrialActive, isLottery, x, y, w, h, actions) {
    if (equipped) {
      ui.drawButton({
        id: `trl_eq_${t.id}`,
        x,
        y,
        w,
        h,
        label: isTrialActive ? "\u4F53\u9A8C\u4E2D" : "\u5DF2\u88C5\u5907",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark,
        border: "#86EFAC",
        fontSize: 12,
        disabled: true
      });
    } else if (owned || trialCount > 0) {
      ui.drawButton({
        id: `trl_use_${t.id}`,
        x,
        y,
        w,
        h,
        label: owned ? "\u88C5\u5907" : "\u7528\u4F53\u9A8C",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.sky,
        bgEnd: import_chunk_3G3L42YW.PIXEL_PALETTE.blue,
        fontSize: 12,
        onClick: () => actions.onEquipTrail(t)
      });
    } else if (isLottery) {
      ui.drawButton({
        id: `trl_lot_${t.id}`,
        x,
        y,
        w,
        h,
        label: "\u53BB\u62BD\u5956",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.red,
        bgEnd: import_chunk_3G3L42YW.PIXEL_PALETTE.redDark,
        border: import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright,
        fontSize: 12.5,
        onClick: () => {
          this.closePreview();
          actions.onGoLottery();
        }
      });
    } else {
      const canAfford = import_chunk_3G3L42YW.storage.state.coins >= t.price;
      ui.drawButton({
        id: `trl_buy_${t.id}`,
        x,
        y,
        w,
        h,
        label: `\u{1FA99} ${t.price}`,
        bg: canAfford ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark,
        textColor: canAfford ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted,
        disabled: !canAfford,
        fontSize: 12.5,
        onClick: () => actions.onBuyTrail(t)
      });
    }
  }
  renderVfx(ui, actions, startY) {
    const ctx = ui.ctx;
    const w = ui.width;
    let y = startY;
    const cardW = w - 32;
    const cardH = 74;
    const actW = 68;
    const prevW = 46;
    const actX = 16 + cardW - 13 - actW;
    const prevX = actX - 6 - prevW;
    const eff = import_chunk_3G3L42YW.storage.getEffectiveVfxId();
    for (const vfx of import_chunk_3G3L42YW.VFX_CATALOG) {
      const owned = import_chunk_3G3L42YW.storage.state.ownedVfx.includes(vfx.id);
      const trialCount = import_chunk_3G3L42YW.storage.state.trialVfx[vfx.id] || 0;
      const equipped = eff.vfxId === vfx.id;
      const isLottery = vfx.tier === "lottery";
      ui.drawPixelPanel(16, y, cardW, cardH, {
        fill: isLottery ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        shadow: 3,
        variant: isLottery ? "gold" : "window"
      });
      ui.registerHit(`vfx_card_prev_${vfx.id}`, 16, y, prevX - 18, cardH, () => {
        actions.onPreviewVfx(vfx);
      });
      const vfxImg = import_chunk_3G3L42YW.assetLoader.getImage(vfx.particleKey, vfx.fallbackKey);
      ui.drawPixelIconBox(29, y + 15, 44, {
        selected: equipped || isLottery,
        img: vfxImg,
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
        pad: 6
      });
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillStyle = isLottery ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      ctx.font = "900 13.5px sans-serif";
      const badge = isLottery ? " [SSR]" : "";
      const trialTag = !owned && trialCount > 0 ? ` \xD7${trialCount}` : "";
      ctx.fillText(`${vfx.name}${badge}${trialTag}`, 81, y + 26);
      ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
      ctx.font = "600 11px sans-serif";
      const maxDescW = Math.max(70, prevX - 88);
      let descText = vfx.desc;
      while (descText.length > 4 && ctx.measureText(descText).width > maxDescW) {
        descText = `${descText.slice(0, -2)}\u2026`;
      }
      ctx.fillText(descText, 81, y + 48);
      ui.drawButton({
        id: `vfx_prev_${vfx.id}`,
        x: prevX,
        y: y + 21,
        w: prevW,
        h: 32,
        label: "\u9884\u89C8",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.woodLight,
        textColor: "#FFF8E7",
        variant: "wood",
        fontSize: 12,
        onClick: () => actions.onPreviewVfx(vfx)
      });
      this.drawVfxActionButton(ui, vfx, owned, trialCount, equipped, eff.isTrial, isLottery, actX, y + 21, actW, 32, actions);
      y += cardH + 9;
    }
    return y;
  }
  drawVfxActionButton(ui, vfx, owned, trialCount, equipped, isTrialActive, isLottery, x, y, w, h, actions) {
    if (equipped) {
      ui.drawButton({
        id: `vfx_eq_${vfx.id}`,
        x,
        y,
        w,
        h,
        label: isTrialActive ? "\u4F53\u9A8C\u4E2D" : "\u5DF2\u88C5\u5907",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.greenDark,
        border: "#86EFAC",
        fontSize: 12,
        disabled: true
      });
    } else if (owned || trialCount > 0) {
      ui.drawButton({
        id: `vfx_use_${vfx.id}`,
        x,
        y,
        w,
        h,
        label: owned ? "\u88C5\u5907" : "\u7528\u4F53\u9A8C",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.sky,
        bgEnd: import_chunk_3G3L42YW.PIXEL_PALETTE.blue,
        fontSize: 12,
        onClick: () => actions.onEquipVfx(vfx)
      });
    } else if (isLottery) {
      ui.drawButton({
        id: `vfx_lot_${vfx.id}`,
        x,
        y,
        w,
        h,
        label: "\u53BB\u62BD\u5956",
        bg: import_chunk_3G3L42YW.PIXEL_PALETTE.red,
        bgEnd: import_chunk_3G3L42YW.PIXEL_PALETTE.redDark,
        border: import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright,
        fontSize: 12.5,
        onClick: () => {
          this.closePreview();
          actions.onGoLottery();
        }
      });
    } else {
      const canAfford = import_chunk_3G3L42YW.storage.state.coins >= vfx.price;
      ui.drawButton({
        id: `vfx_buy_${vfx.id}`,
        x,
        y,
        w,
        h,
        label: `\u{1FA99} ${vfx.price}`,
        bg: canAfford ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : import_chunk_3G3L42YW.PIXEL_PALETTE.creamDark,
        textColor: canAfford ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.inkMuted,
        disabled: !canAfford,
        fontSize: 12.5,
        onClick: () => actions.onBuyVfx(vfx)
      });
    }
  }
  // === FULLSCREEN 3D VEHICLE 360° FINGER-DRAG PREVIEW OVERLAY (SUNLIT RETRO GARAGE) ===
  renderVehiclePreviewOverlay(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const safeTop = ui.safeTop || 44;
    const safeBot = ui.safeBottom || 16;
    const v = this.preview.spec;
    const isLottery = v.tier === "lottery";
    ui.drawButton({
      id: "prev_veh_close",
      x: 16,
      y: safeTop,
      w: 88,
      h: 34,
      label: "\u2190 \u8FD4\u56DE\u5546\u5E97",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12.5,
      onClick: () => this.closePreview()
    });
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 22px sans-serif";
    ctx.lineJoin = "miter";
    ctx.lineWidth = 5;
    ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.strokeText(`\u8DD1\u4E86\u4E2A\u5708 \xB7 ${v.name}`, w / 2, safeTop + 62);
    ctx.fillStyle = isLottery ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright : import_chunk_3G3L42YW.PIXEL_PALETTE.cream;
    ctx.fillText(`\u8DD1\u4E86\u4E2A\u5708 \xB7 ${v.name}`, w / 2, safeTop + 62);
    ui.drawPixelPanel(w / 2 - 104, safeTop + 82, 208, 26, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, shadow: 2, bevel: false });
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "800 11.5px sans-serif";
    ctx.fillText("\u6307\u5C16\u5DE6\u53F3\u62D6\u52A8 \xB7 360\xB0 \u73AF\u7ED5\u89C2\u8D4F", w / 2, safeTop + 95);
    const cardW = Math.min(332, w - 28);
    const cardH = 122;
    const cardX = (w - cardW) / 2;
    const cardY = h - safeBot - cardH - 10;
    ui.drawPixelPanel(cardX, cardY, cardW, cardH, {
      fill: isLottery ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      accent: isLottery ? import_chunk_3G3L42YW.PIXEL_PALETTE.gold : null,
      shadow: 5,
      variant: isLottery ? "gold" : "ornate"
    });
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
    ctx.font = "700 13px sans-serif";
    ctx.fillText(v.desc, w / 2, cardY + 30);
    const owned = import_chunk_3G3L42YW.storage.state.ownedVehicles.includes(v.id);
    const equipped = import_chunk_3G3L42YW.storage.state.equippedVehicle === v.id;
    this.drawVehicleActionButton(
      ui,
      v,
      owned,
      equipped,
      isLottery,
      cardX + 18,
      cardY + 56,
      cardW - 36,
      48,
      actions
    );
  }
  // === FULLSCREEN LIVE 3D TRAIL / VFX PREVIEW OVERLAY (CHASE / RESULT TOGGLE) ===
  renderDrivePreviewOverlay(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const safeTop = ui.safeTop || 44;
    const safeBot = ui.safeBottom || 16;
    const isVfx = this.preview.kind === "vfx";
    const spec = this.preview.spec;
    const isLottery = spec.tier === "lottery";
    const isChase = this.trailCameraMode === "chase";
    ui.drawButton({
      id: "prev_trl_close",
      x: 16,
      y: safeTop,
      w: 88,
      h: 34,
      label: "\u2190 \u8FD4\u56DE\u5546\u5E97",
      bg: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      textColor: import_chunk_3G3L42YW.PIXEL_PALETTE.ink,
      fontSize: 12.5,
      onClick: () => this.closePreview()
    });
    const segW = 154;
    const segH = 36;
    const segX = w - 16 - segW;
    const segY = safeTop + 42;
    ui.drawPixelPanel(segX, segY, segW, segH, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, shadow: 3, bevel: false });
    ui.drawButton({
      id: "prev_trl_cam_chase",
      x: segX + 3,
      y: segY + 3,
      w: segW / 2 - 4,
      h: segH - 6,
      label: "\u6E38\u73A9\u89C6\u89D2",
      bg: isChase ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : "rgba(0, 0, 0, 0)",
      textColor: isChase ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft,
      fontSize: 11.5,
      onClick: () => {
        this.trailCameraMode = "chase";
      }
    });
    ui.drawButton({
      id: "prev_trl_cam_result",
      x: segX + segW / 2 + 1,
      y: segY + 3,
      w: segW / 2 - 4,
      h: segH - 6,
      label: "\u7ED3\u7B97\u89C6\u89D2",
      bg: !isChase ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : "rgba(0, 0, 0, 0)",
      textColor: !isChase ? "#FFFFFF" : import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft,
      fontSize: 11.5,
      onClick: () => {
        this.trailCameraMode = "result";
      }
    });
    const titleW = Math.min(156, segX - 24);
    ui.drawPixelPanel(16, segY, titleW, segH, { fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream, shadow: 3, bevel: false });
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = isLottery ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
    ctx.font = "900 14px sans-serif";
    ctx.fillText(spec.name, 24, segY + 13);
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
    ctx.font = "700 10px sans-serif";
    ctx.fillText(isVfx ? "\u62D6\u5C3E\u7279\u6548" : "\u8F66\u8F99\u5370", 24, segY + 27);
    const cardW = Math.min(332, w - 28);
    const cardH = 122;
    const cardX = (w - cardW) / 2;
    const cardY = h - safeBot - cardH - 10;
    ui.drawPixelPanel(cardX, cardY, cardW, cardH, {
      fill: isLottery ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
      accent: isLottery ? import_chunk_3G3L42YW.PIXEL_PALETTE.gold : null,
      shadow: 5,
      variant: isLottery ? "gold" : "ornate"
    });
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkSoft;
    ctx.font = "700 13px sans-serif";
    ctx.fillText(spec.desc, w / 2, cardY + 30);
    if (isVfx) {
      const eff = import_chunk_3G3L42YW.storage.getEffectiveVfxId();
      const owned = import_chunk_3G3L42YW.storage.state.ownedVfx.includes(spec.id);
      const trialCount = import_chunk_3G3L42YW.storage.state.trialVfx[spec.id] || 0;
      const equipped = eff.vfxId === spec.id;
      this.drawVfxActionButton(
        ui,
        spec,
        owned,
        trialCount,
        equipped,
        eff.isTrial,
        isLottery,
        cardX + 18,
        cardY + 56,
        cardW - 36,
        48,
        actions
      );
    } else {
      const eff = import_chunk_3G3L42YW.storage.getEffectiveTrailId();
      const owned = import_chunk_3G3L42YW.storage.state.ownedTrails.includes(spec.id);
      const trialCount = import_chunk_3G3L42YW.storage.state.trialTrails[spec.id] || 0;
      const equipped = eff.trailId === spec.id;
      this.drawTrailActionButton(
        ui,
        spec,
        owned,
        trialCount,
        equipped,
        eff.isTrial,
        isLottery,
        cardX + 18,
        cardY + 56,
        cardW - 36,
        48,
        actions
      );
    }
  }
};
async function createDetail({ world, ui, requestUIRedraw }) {
  let screen = import_chunk_3G3L42YW.SCREENS.HOME;
  let visitedHome = false;
  let uiAccumDt = 0;
  let lastRunnerState = null;
  let hadToast = false;
  let hadJuice = false;
  let fpsSmooth = 60;
  let lowPerfMode = false;
  const runner = new LevelRunner(world, import_chunk_3G3L42YW.dyEnv.screenWidth);
  const homeView = new HomeView();
  const hudView = new HudView();
  const resultView = new ResultView();
  const lotteryView = new LotteryView();
  const shopView = new ShopView();
  const codexView = new EventCodexView();
  const checkinView = new CheckinView();
  const modalsView = new ModalsView();
  function goHome() {
    screen = import_chunk_3G3L42YW.SCREENS.HOME;
    visitedHome = true;
    lotteryView.closeReveal();
    shopView.closePreview();
    codexView.closePreview();
    modalsView.close();
    runner.controller.reset();
    import_chunk_3G3L42YW.audioManager.playBgm("bgm_desert");
    world.loadLevel((0, import_chunk_3G3L42YW.getLevelById)(import_chunk_3G3L42YW.storage.state.unlockedLevel), {
      vehicleId: import_chunk_3G3L42YW.storage.state.equippedVehicle,
      trailId: import_chunk_3G3L42YW.storage.getEffectiveTrailId().trailId,
      vfxId: import_chunk_3G3L42YW.storage.getEffectiveVfxId().vfxId
    });
    world.updateHomeBackdrop(0.016);
    requestUIRedraw();
  }
  function openLottery() {
    screen = import_chunk_3G3L42YW.SCREENS.LOTTERY;
    lotteryView.closeReveal();
    shopView.closePreview();
    world.resetShowcaseOrbit({ yaw: 0.5, pitch: 0.52, autoSpinSpeed: 1.15 });
    import_chunk_3G3L42YW.assetLoader.preloadGroup("lottery");
    import_chunk_3G3L42YW.assetLoader.preloadGroup("icons");
    import_chunk_3G3L42YW.assetLoader.preloadGroup("game");
    import_chunk_3G3L42YW.audioManager.playBgm("bgm_lottery");
    requestUIRedraw();
  }
  function startLevel(levelId, options = {}) {
    screen = import_chunk_3G3L42YW.SCREENS.GAME;
    import_chunk_3G3L42YW.assetLoader.preloadGroup("game");
    import_chunk_3G3L42YW.assetLoader.preloadGroup("icons");
    import_chunk_3G3L42YW.audioManager.playBgm("bgm_desert");
    runner.controller.setScreenWidth(import_chunk_3G3L42YW.dyEnv.screenWidth);
    runner.startLevel(levelId, options);
    lastRunnerState = runner.state;
    requestUIRedraw();
  }
  function triggerSmartLeverPull() {
    if (lotteryView.phase !== "IDLE") return;
    if (import_chunk_3G3L42YW.storage.getFreeDrawsRemaining() > 0) {
      lotteryView.startSpin("free", world, import_chunk_3G3L42YW.dyEnv.screenWidth, import_chunk_3G3L42YW.dyEnv.screenHeight);
      return;
    }
    if (import_chunk_3G3L42YW.storage.getCoinDrawsRemaining() > 0 && import_chunk_3G3L42YW.storage.state.coins >= import_chunk_3G3L42YW.ECONOMY_CONFIG.COIN_DRAW_COST) {
      lotteryView.startSpin("coin", world, import_chunk_3G3L42YW.dyEnv.screenWidth, import_chunk_3G3L42YW.dyEnv.screenHeight);
      return;
    }
    if (import_chunk_3G3L42YW.storage.getVideoDrawsRemaining() > 0) {
      adManager.showRewardedVideo("\u542F\u52A8\u590D\u53E4\u5E78\u8FD0\u62C9\u6746\u673A +1 \u6B21").then(() => {
        lotteryView.startSpin("video", world, import_chunk_3G3L42YW.dyEnv.screenWidth, import_chunk_3G3L42YW.dyEnv.screenHeight);
        requestUIRedraw();
      });
      return;
    }
    if (import_chunk_3G3L42YW.storage.getCoinDrawsRemaining() <= 0) {
      ui.showToast("\u4ECA\u65E5\u62BD\u5956\u6B21\u6570\u5DF2\u5168\u90E8\u7528\u5B8C\uFF0C\u660E\u5929\u518D\u6765\uFF01", 1.8);
    } else {
      ui.showToast(`\u91D1\u5E01\u4E0D\u8DB3 ${import_chunk_3G3L42YW.ECONOMY_CONFIG.COIN_DRAW_COST}\uFF0C\u5FEB\u53BB\u95EF\u5173\u8D5A\u91D1\u5E01\u5427\uFF01`, 1.8);
    }
  }
  const actions = {
    onOpenPrivacy: () => modalsView.open("privacy"),
    onOpenAgeAdvisory: () => modalsView.open("age"),
    onOpenOfficialPrivacy: () => {
    },
    onAcceptPrivacy: () => {
      import_chunk_3G3L42YW.storage.acceptPrivacy();
      modalsView.close();
      requestUIRedraw();
    },
    onOpenSettings: () => modalsView.open("settings"),
    onResetProgress: () => {
      import_chunk_3G3L42YW.storage.resetProgress();
      import_chunk_3G3L42YW.audioManager.playSfx("click", 0.7);
      goHome();
      ui.showToast("\u5DF2\u91CD\u7F6E\u6E38\u620F\u8FDB\u5EA6", 2);
    },
    onToggleBgm: () => {
      const on = import_chunk_3G3L42YW.audioManager.toggleBgm();
      ui.showToast(on ? "\u80CC\u666F\u97F3\u4E50\u5DF2\u5F00\u542F" : "\u80CC\u666F\u97F3\u4E50\u5DF2\u5173\u95ED", 1.2);
    },
    onToggleSfx: () => {
      const on = import_chunk_3G3L42YW.audioManager.toggleSfx();
      ui.showToast(on ? "\u6E38\u620F\u97F3\u6548\u5DF2\u5F00\u542F" : "\u6E38\u620F\u97F3\u6548\u5DF2\u5173\u95ED", 1.2);
    },
    onToggleVibrate: () => {
      const on = import_chunk_3G3L42YW.storage.toggleVibrate();
      ui.showToast(on ? "\u89E6\u89C9\u9707\u52A8\u5DF2\u5F00\u542F" : "\u89E6\u89C9\u9707\u52A8\u5DF2\u5173\u95ED", 1.2);
    },
    onStartLevel: (levelId) => startLevel(levelId),
    onOpenLevels: () => {
      screen = import_chunk_3G3L42YW.SCREENS.LEVELS;
      const maxPage = Math.max(0, Math.ceil(import_chunk_3G3L42YW.TOTAL_LEVELS / 5) - 1);
      homeView.levelPage = Math.min(maxPage, Math.floor(Math.max(0, import_chunk_3G3L42YW.storage.state.unlockedLevel - 1) / 5));
      import_chunk_3G3L42YW.assetLoader.preloadGroup("icons");
      requestUIRedraw();
    },
    onOpenShop: () => {
      screen = import_chunk_3G3L42YW.SCREENS.SHOP;
      shopView.closePreview();
      import_chunk_3G3L42YW.assetLoader.preloadGroup("icons");
      import_chunk_3G3L42YW.assetLoader.preloadGroup("game");
      requestUIRedraw();
    },
    onOpenCodex: () => {
      screen = import_chunk_3G3L42YW.SCREENS.CODEX;
      codexView.closePreview();
      import_chunk_3G3L42YW.assetLoader.preloadGroup("icons");
      import_chunk_3G3L42YW.assetLoader.preloadGroup("game");
      import_chunk_3G3L42YW.assetLoader.preloadGroup("lottery");
      requestUIRedraw();
    },
    onOpenCheckin: () => {
      screen = import_chunk_3G3L42YW.SCREENS.CHECKIN;
      import_chunk_3G3L42YW.assetLoader.preloadGroup("icons");
      import_chunk_3G3L42YW.assetLoader.preloadGroup("game");
      requestUIRedraw();
    },
    onOpenLottery: () => openLottery(),
    onBackHome: () => goHome(),
    onToggleItem: (itemId) => runner.togglePregameItem(itemId),
    onLaunchNow: () => runner.launchNow(),
    onDronePeek: () => {
      if (!runner.triggerDronePeek()) ui.showToast("\u65E0\u4EBA\u673A\u6570\u91CF\u4E0D\u8DB3", 1.4);
    },
    onRadarPulse: () => {
      if (!runner.triggerRadarPulse()) {
        ui.showToast("\u900F\u89C6\u8109\u51B2\u6570\u91CF\u4E0D\u8DB3\u6216\u6B63\u5728\u751F\u6548", 1.4);
      }
    },
    onActivateShield: () => {
      if (!runner.triggerShieldItem()) {
        ui.showToast(runner.shieldActive ? "\u62A4\u76FE\u5DF2\u751F\u6548\u4E2D" : "\u62A4\u76FE\u5BB9\u9519\u6570\u91CF\u4E0D\u8DB3", 1.4);
      }
    },
    onFreePeek: () => {
      if (!runner.triggerFreePeek()) ui.showToast("\u672C\u5C40\u514D\u8D39\u5077\u770B\u6B21\u6570\u5DF2\u7528\u5B8C", 1.4);
    },
    onFinishNow: () => runner.finishManually(),
    onRestart: () => startLevel(runner.level.levelId, { ghostPoints: runner.ghostPoints }),
    onReplay: () => startLevel(runner.level.levelId),
    onNextLevel: () => startLevel(Math.min(import_chunk_3G3L42YW.TOTAL_LEVELS, runner.level.levelId + 1)),
    onShare: () => {
      ui.showToast("\u6218\u7EE9\u5DF2\u8BB0\u5F55\uFF0C\u7EE7\u7EED\u51B2\u523A\u4E0B\u4E00\u5173\uFF01", 1.6);
    },
    onWatchSettlementAd: () => {
      const mode = runner.getSettlementAdMode();
      if (mode.claimed) return;
      adManager.showRewardedVideo(mode.label).then(() => {
        const msg = runner.applySettlementAdReward();
        if (msg) {
          if (mode.mode === "double_coins") {
            const bonus = mode.bonusCoins || runner.baseEarnedCoins || runner.earnedCoins || 0;
            ui.spawnCoinRewardFromButton("res_video_ad", bonus, 18);
          } else {
            import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.8);
          }
          ui.showToast(msg, 2.2);
          requestUIRedraw();
        }
      });
    },
    onClaimChest: () => {
      const res = import_chunk_3G3L42YW.storage.claimChestMilestone();
      if (!res.claimed) return;
      ui.spawnCoinRewardFromButton("res_claim_chest", res.coins, 16);
      ui.showToast(`\u5F00\u542F\u5E78\u8FD0\u8865\u7ED9\u7BB1\uFF1A\u83B7\u5F97 +${res.coins} \u91D1\u5E01\uFF01`, 2.2);
      requestUIRedraw();
    },
    onPullLever: () => triggerSmartLeverPull(),
    onDrawFree: () => lotteryView.startSpin("free", world, import_chunk_3G3L42YW.dyEnv.screenWidth, import_chunk_3G3L42YW.dyEnv.screenHeight),
    onDrawCoin: () => {
      if (import_chunk_3G3L42YW.storage.getCoinDrawsRemaining() <= 0) {
        ui.showToast("\u4ECA\u65E5\u91D1\u5E01\u542F\u52A8\u6B21\u6570\u5DF2\u8FBE\u4E0A\u9650 (5\u6B21)", 1.8);
        return;
      }
      if (import_chunk_3G3L42YW.storage.state.coins < import_chunk_3G3L42YW.ECONOMY_CONFIG.COIN_DRAW_COST) {
        ui.showToast(`\u91D1\u5E01\u4E0D\u8DB3 ${import_chunk_3G3L42YW.ECONOMY_CONFIG.COIN_DRAW_COST}\uFF0C\u5FEB\u53BB\u95EF\u5173\u8D5A\u91D1\u5E01\u5427`, 1.8);
        return;
      }
      lotteryView.startSpin("coin", world, import_chunk_3G3L42YW.dyEnv.screenWidth, import_chunk_3G3L42YW.dyEnv.screenHeight);
    },
    onDrawVideo: () => {
      adManager.showRewardedVideo("\u542F\u52A8\u590D\u53E4\u5E78\u8FD0\u62C9\u6746\u673A +1 \u6B21").then(() => {
        lotteryView.startSpin("video", world, import_chunk_3G3L42YW.dyEnv.screenWidth, import_chunk_3G3L42YW.dyEnv.screenHeight);
        requestUIRedraw();
      });
    },
    onSSREquipped: (label) => ui.showToast(`\u5DF2\u88C5\u5907 ${label}\uFF01`, 2),
    onShareSSR: (label) => ui.showToast(`\u6B27\u7687\u9AD8\u5149\u300C${label}\u300D\u5DF2\u6536\u85CF\uFF01`, 1.8),
    onRevealClosed: () => {
    },
    onBuyItem: (item) => {
      if (!import_chunk_3G3L42YW.storage.spendCoins(item.price)) {
        ui.showToast("\u91D1\u5E01\u4E0D\u8DB3\uFF01", 1.5);
        return;
      }
      import_chunk_3G3L42YW.storage.addItem(item.id, 1);
      import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.7);
      ui.showToast(`\u8D2D\u4E70\u6210\u529F\uFF1A${item.name} \xD71`, 1.6);
    },
    onBuyVehicle: (v) => {
      if (!import_chunk_3G3L42YW.storage.spendCoins(v.price)) {
        ui.showToast("\u91D1\u5E01\u4E0D\u8DB3\uFF01", 1.5);
        return;
      }
      import_chunk_3G3L42YW.storage.unlockVehicle(v.id);
      import_chunk_3G3L42YW.storage.equipVehicle(v.id);
      import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.8);
      ui.showToast(`\u5DF2\u8D2D\u4E70\u5E76\u88C5\u5907\u300C${v.name}\u300D\uFF01`, 1.8);
    },
    onEquipVehicle: (v) => {
      import_chunk_3G3L42YW.storage.equipVehicle(v.id);
      ui.showToast(`\u5DF2\u88C5\u5907\u300C${v.name}\u300D`, 1.4);
    },
    onBuyTrail: (t) => {
      if (!import_chunk_3G3L42YW.storage.spendCoins(t.price)) {
        ui.showToast("\u91D1\u5E01\u4E0D\u8DB3\uFF01", 1.5);
        return;
      }
      import_chunk_3G3L42YW.storage.unlockTrail(t.id);
      import_chunk_3G3L42YW.storage.equipTrail(t.id);
      import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.8);
      ui.showToast(`\u5DF2\u8D2D\u4E70\u5E76\u88C5\u5907\u8F66\u8F99\u300C${t.name}\u300D\uFF01`, 1.8);
    },
    onEquipTrail: (t) => {
      import_chunk_3G3L42YW.storage.equipTrail(t.id);
      ui.showToast(`\u5DF2\u5207\u6362\u8F66\u8F99\u300C${t.name}\u300D`, 1.4);
    },
    onBuyVfx: (vfx) => {
      if (!import_chunk_3G3L42YW.storage.spendCoins(vfx.price)) {
        ui.showToast("\u91D1\u5E01\u4E0D\u8DB3\uFF01", 1.5);
        return;
      }
      import_chunk_3G3L42YW.storage.unlockVfx(vfx.id);
      import_chunk_3G3L42YW.storage.equipVfx(vfx.id);
      import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.8);
      ui.showToast(`\u5DF2\u8D2D\u4E70\u5E76\u88C5\u5907\u62D6\u5C3E\u300C${vfx.name}\u300D\uFF01`, 1.8);
    },
    onEquipVfx: (vfx) => {
      import_chunk_3G3L42YW.storage.equipVfx(vfx.id);
      ui.showToast(`\u5DF2\u5207\u6362\u62D6\u5C3E\u300C${vfx.name}\u300D`, 1.4);
    },
    onPreviewVehicle: (v) => {
      import_chunk_3G3L42YW.assetLoader.preloadGroup("lottery");
      world.setShowcaseItem("vehicle", v.id);
      world.resetShowcaseOrbit({ yaw: 0.65, pitch: 0.58, autoSpinSpeed: 0 });
      shopView.openPreview("vehicle", v);
      requestUIRedraw();
    },
    onPreviewTrail: (t) => {
      import_chunk_3G3L42YW.assetLoader.preloadGroup("game");
      import_chunk_3G3L42YW.assetLoader.preloadGroup("lottery");
      world.startTrailPreview({
        vehicleId: import_chunk_3G3L42YW.storage.state.equippedVehicle,
        trailId: t.id,
        vfxId: import_chunk_3G3L42YW.storage.getEffectiveVfxId().vfxId
      });
      shopView.openPreview("trail", t);
      requestUIRedraw();
    },
    onPreviewVfx: (vfx) => {
      import_chunk_3G3L42YW.assetLoader.preloadGroup("game");
      import_chunk_3G3L42YW.assetLoader.preloadGroup("lottery");
      world.startTrailPreview({
        vehicleId: import_chunk_3G3L42YW.storage.state.equippedVehicle,
        trailId: import_chunk_3G3L42YW.storage.getEffectiveTrailId().trailId,
        vfxId: vfx.id
      });
      shopView.openPreview("vfx", vfx);
      requestUIRedraw();
    },
    onGoLottery: () => openLottery(),
    onPreviewCodexEntry: (entry) => {
      import_chunk_3G3L42YW.assetLoader.preloadGroup("game");
      import_chunk_3G3L42YW.assetLoader.preloadGroup("lottery");
      if (entry.previewKind === "trial" && entry.trialKind === "trail") {
        world.startTrailPreview({
          vehicleId: import_chunk_3G3L42YW.storage.state.equippedVehicle,
          trailId: entry.targetId,
          vfxId: import_chunk_3G3L42YW.storage.getEffectiveVfxId().vfxId
        });
      } else if (entry.previewKind === "trial" && entry.trialKind === "vfx") {
        world.startTrailPreview({
          vehicleId: import_chunk_3G3L42YW.storage.state.equippedVehicle,
          trailId: import_chunk_3G3L42YW.storage.getEffectiveTrailId().trailId,
          vfxId: entry.targetId
        });
      } else if (entry.eventId === "ssr_permanent") {
        world.startTrailPreview({
          vehicleId: "ufo_saucer",
          trailId: "rainbow_prism",
          vfxId: "vfx_star"
        });
      } else {
        world.startTrailPreview({
          vehicleId: import_chunk_3G3L42YW.storage.state.equippedVehicle,
          trailId: import_chunk_3G3L42YW.storage.getEffectiveTrailId().trailId,
          vfxId: import_chunk_3G3L42YW.storage.getEffectiveVfxId().vfxId
        });
      }
      codexView.openPreview(entry);
      requestUIRedraw();
    },
    onCloseCodexPreview: () => requestUIRedraw(),
    onClaimCheckin: (reward, isDouble) => {
      const st = import_chunk_3G3L42YW.storage.getCheckinStatus();
      if (!st.canClaimToday || reward.day !== st.currentDay) {
        ui.showToast("\u4ECA\u65E5\u5DF2\u7B7E\u5230\uFF0C\u8BF7\u660E\u65E5\u518D\u6765\uFF01", 1.6);
        return;
      }
      const mult = isDouble ? 2 : 1;
      const msg = grantCheckinReward(reward, mult);
      import_chunk_3G3L42YW.storage.markCheckinClaimed(reward.day, false);
      if (reward.type === "coins") {
        ui.spawnCoinRewardFromPoint(import_chunk_3G3L42YW.dyEnv.screenWidth / 2, import_chunk_3G3L42YW.dyEnv.screenHeight * 0.72, reward.amount * mult, isDouble ? 16 : 14);
      } else {
        import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.85);
      }
      ui.showToast(`${isDouble ? "\u53CC\u500D\u9886\u53D6\u6210\u529F" : "\u7B7E\u5230\u6210\u529F"}\uFF1A${msg}`, 2);
    },
    onClaimCheckinGrandBonus: () => {
      const st = import_chunk_3G3L42YW.storage.getCheckinStatus();
      if (!st.canClaimGrandBonus) {
        ui.showToast(`\u7D2F\u8BA1\u7B7E\u6EE1 7 \u5929\u5373\u53EF\u9886\u53D6\uFF08\u5F53\u524D ${st.claimedCount}/7\uFF09`, 1.8);
        return;
      }
      const res = grantCheckinGrandBonus(st.round);
      import_chunk_3G3L42YW.storage.markCheckinGrandBonusClaimed(res.revealedPrize);
      import_chunk_3G3L42YW.audioManager.playSfx("win_ssr", 0.95);
      import_chunk_3G3L42YW.audioManager.vibrateLong();
      ui.showToast(`\u6EE1\u7B7E 7 \u5929\u5927\u793C\uFF1A${res.message}`, 2.6);
    },
    onMakeupCheckin: (reward) => {
      const st = import_chunk_3G3L42YW.storage.getCheckinStatus();
      if (!st.missedDays.includes(reward.day)) {
        ui.showToast("\u4EC5\u652F\u6301\u8865\u7B7E\u5DF2\u6F0F\u7B7E\u7684\u65E5\u671F\uFF01", 1.6);
        return;
      }
      if (st.makeupRemaining <= 0) {
        ui.showToast("\u672C\u8F6E\u8865\u7B7E\u6B21\u6570\u5DF2\u7528\u5B8C\uFF08\u6700\u591A 2 \u6B21\uFF09", 1.8);
        return;
      }
      const msg = grantCheckinReward(reward, 1);
      import_chunk_3G3L42YW.storage.markCheckinClaimed(reward.day, true);
      if (reward.type === "coins") {
        ui.spawnCoinRewardFromPoint(import_chunk_3G3L42YW.dyEnv.screenWidth / 2, import_chunk_3G3L42YW.dyEnv.screenHeight * 0.56, reward.amount, 14);
      } else {
        import_chunk_3G3L42YW.audioManager.playSfx("win_normal", 0.85);
      }
      ui.showToast(`\u8865\u7B7E\u6210\u529F\uFF1A${msg}`, 2);
    }
  };
  function getUIThrottleInterval() {
    if (ui.hasActiveJuice()) return 0;
    if (modalsView.isOpen()) return Infinity;
    if (screen === import_chunk_3G3L42YW.SCREENS.LEVELS || screen === import_chunk_3G3L42YW.SCREENS.SHOP || screen === import_chunk_3G3L42YW.SCREENS.CHECKIN) {
      return Infinity;
    }
    if (screen === import_chunk_3G3L42YW.SCREENS.CODEX) {
      if (codexView.isPreviewing() && codexView.preview.previewKind === "event") return 0;
      return Infinity;
    }
    if (screen === import_chunk_3G3L42YW.SCREENS.HOME) {
      return lowPerfMode ? 0.08 : 0.033;
    }
    if (screen === import_chunk_3G3L42YW.SCREENS.GAME) {
      if (runner.state === import_chunk_3G3L42YW.GAME_STATES.RESULT) {
        const slamming = Boolean(
          runner.resultTaunt && !runner.resultTauntDismissed && runner.stateTime < 2.45
        );
        return slamming ? 0 : 0.033;
      }
      if (runner.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING) {
        if (runner.controller.isDragging || runner.stateTime < 3.3 || runner.hasActiveVisualEffect()) {
          return 0;
        }
        return 0.066;
      }
      if (runner.state === import_chunk_3G3L42YW.GAME_STATES.PREVIEW || runner.state === import_chunk_3G3L42YW.GAME_STATES.TRANSITION_IN) {
        return 0;
      }
      return 0.066;
    }
    if (screen === import_chunk_3G3L42YW.SCREENS.LOTTERY) {
      return lotteryView.phase === "IDLE" ? 0.05 : 0;
    }
    return 0.066;
  }
  return {
    mount() {
      runner.controller.setScreenWidth(import_chunk_3G3L42YW.dyEnv.screenWidth);
      import_chunk_3G3L42YW.assetLoader.preloadGroup("icons");
      import_chunk_3G3L42YW.assetLoader.preloadGroup("game");
      const isNewPlayer = !visitedHome && import_chunk_3G3L42YW.storage.state.unlockedLevel <= 1 && (import_chunk_3G3L42YW.storage.state.stats.gamesPlayed || 0) === 0 && !import_chunk_3G3L42YW.storage.state.bestStars[1];
      if (isNewPlayer) {
        startLevel(1);
      } else {
        goHome();
      }
    },
    unmount() {
      runner.controller.reset();
      ui.cancelActivePress();
      shopView.onTouchEnd();
      lotteryView.onTouchEnd();
    },
    cancel() {
      runner.controller.reset();
      ui.cancelActivePress();
      shopView.onTouchEnd();
      lotteryView.onTouchEnd();
    },
    onLayoutChange() {
      runner.controller.setScreenWidth(import_chunk_3G3L42YW.dyEnv.screenWidth);
      requestUIRedraw();
    },
    dispose() {
      runner.controller.reset();
      ui.cancelActivePress();
    },
    update(dt) {
      if (dt > 1e-3) {
        fpsSmooth = fpsSmooth * 0.92 + 1 / dt * 0.08;
        lowPerfMode = fpsSmooth < 32;
      }
      ui.updateToast(dt);
      ui.updateJuice(dt);
      const hasToast = Boolean(ui.toast);
      const hasJuice = ui.hasActiveJuice();
      if (hasToast || hadToast || hasJuice || hadJuice) {
        requestUIRedraw();
      }
      hadToast = hasToast;
      hadJuice = hasJuice;
      if (modalsView.isOpen()) return;
      if (screen === import_chunk_3G3L42YW.SCREENS.HOME) {
        world.updateHomeBackdrop(dt);
      } else if (screen === import_chunk_3G3L42YW.SCREENS.GAME) {
        runner.update(dt);
        if (runner.state !== lastRunnerState) {
          const prevState = lastRunnerState;
          lastRunnerState = runner.state;
          requestUIRedraw();
          if (prevState !== import_chunk_3G3L42YW.GAME_STATES.RESULT && runner.state === import_chunk_3G3L42YW.GAME_STATES.RESULT && runner.earnedCoins > 0) {
            ui.spawnCoinRewardFromPoint(
              import_chunk_3G3L42YW.dyEnv.screenWidth / 2,
              import_chunk_3G3L42YW.dyEnv.screenHeight * 0.42,
              runner.earnedCoins,
              runner.earnedCoins >= 100 ? 16 : 12
            );
          }
        }
      } else if (screen === import_chunk_3G3L42YW.SCREENS.LOTTERY) {
        lotteryView.update(dt, lowPerfMode);
        if (lotteryView.pendingCoinBurstAmount > 0) {
          const amt = lotteryView.pendingCoinBurstAmount;
          lotteryView.pendingCoinBurstAmount = 0;
          ui.spawnCoinRewardFromPoint(
            import_chunk_3G3L42YW.dyEnv.screenWidth / 2,
            import_chunk_3G3L42YW.dyEnv.screenHeight * 0.44,
            amt,
            amt >= 180 ? 18 : 14
          );
        }
        if (lotteryView.isShowing3DShowcase()) {
          world.updateShowcase(dt, lotteryView.time);
        }
      } else if (screen === import_chunk_3G3L42YW.SCREENS.SHOP) {
        shopView.update(dt);
        if (shopView.isPreviewingVehicle()) {
          world.updateShowcase(dt, shopView.previewTime, { isDragging: shopView.isDraggingOrbit });
        } else if (shopView.isPreviewingDrive3D()) {
          world.updateTrailPreview(dt, { cameraMode: shopView.trailCameraMode });
        }
      } else if (screen === import_chunk_3G3L42YW.SCREENS.CODEX) {
        codexView.update(dt);
        if (codexView.isPreviewing()) {
          world.updateTrailPreview(dt, codexView.getPreviewDriveParams());
        }
      }
    },
    shouldRedrawUI(dt) {
      uiAccumDt += dt;
      const minInterval = getUIThrottleInterval();
      if (minInterval === 0 || uiAccumDt >= minInterval) {
        return true;
      }
      return false;
    },
    getWorldRenderConfig() {
      let worldMode = "NONE";
      let shake = { x: 0, y: 0 };
      if (screen === import_chunk_3G3L42YW.SCREENS.HOME) {
        worldMode = "HOME";
      } else if (screen === import_chunk_3G3L42YW.SCREENS.GAME) {
        worldMode = "GAME";
        if (runner.state === import_chunk_3G3L42YW.GAME_STATES.RESULT && !runner.resultTauntDismissed) {
          shake = getImpactShake(runner.stateTime, 0.34, 10);
        } else if (runner.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING) {
          shake = runner.getBumpShakeOffset();
        }
      } else if (screen === import_chunk_3G3L42YW.SCREENS.LOTTERY && lotteryView.isShowing3DShowcase()) {
        worldMode = "SHOWCASE";
        shake = lotteryView.getShakeOffset();
      } else if (screen === import_chunk_3G3L42YW.SCREENS.SHOP && shopView.isPreviewingVehicle()) {
        worldMode = "SHOWCASE";
      } else if (screen === import_chunk_3G3L42YW.SCREENS.SHOP && shopView.isPreviewingDrive3D()) {
        worldMode = "GAME";
      } else if (screen === import_chunk_3G3L42YW.SCREENS.CODEX && codexView.isPreviewing()) {
        worldMode = "GAME";
      }
      return { mode: worldMode, shakeX: shake.x, shakeY: shake.y };
    },
    renderUI(dt) {
      const uiDt = Math.max(dt, uiAccumDt);
      uiAccumDt = 0;
      ui.beginFrame();
      if (screen === import_chunk_3G3L42YW.SCREENS.HOME) {
        homeView.renderHome(ui, actions, uiDt);
      } else if (screen === import_chunk_3G3L42YW.SCREENS.LEVELS) {
        homeView.renderLevelSelect(ui, actions);
      } else if (screen === import_chunk_3G3L42YW.SCREENS.GAME) {
        if (runner.state === import_chunk_3G3L42YW.GAME_STATES.RESULT) {
          resultView.render(ui, runner, actions);
        } else {
          hudView.render(ui, runner, actions, uiDt);
        }
      } else if (screen === import_chunk_3G3L42YW.SCREENS.LOTTERY) {
        lotteryView.render(ui, actions);
      } else if (screen === import_chunk_3G3L42YW.SCREENS.SHOP) {
        shopView.render(ui, actions);
      } else if (screen === import_chunk_3G3L42YW.SCREENS.CODEX) {
        codexView.render(ui, actions);
      } else if (screen === import_chunk_3G3L42YW.SCREENS.CHECKIN) {
        checkinView.render(ui, actions);
      }
      modalsView.render(ui, actions);
      ui.drawJuiceOverlay();
      ui.drawToast();
    },
    input(type, x, y, event) {
      if (type === "pointerdown") {
        if (screen === import_chunk_3G3L42YW.SCREENS.LOTTERY && !modalsView.isOpen() && lotteryView.onTouchStart(x, y, () => triggerSmartLeverPull())) {
          requestUIRedraw();
          return;
        }
        const isDrivingHud = screen === import_chunk_3G3L42YW.SCREENS.GAME && runner.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING && !modalsView.isOpen();
        const pressRes = ui.handleTouchStart(x, y, { immediate: isDrivingHud });
        if (pressRes) {
          requestUIRedraw();
          if (pressRes.fired) import_chunk_3G3L42YW.audioManager.playSfx("click", 0.65);
          return;
        }
        if (modalsView.isOpen()) return;
        if (screen === import_chunk_3G3L42YW.SCREENS.SHOP && shopView.isPreviewingVehicle()) {
          shopView.onTouchStart(x, y);
          return;
        }
        if (screen === import_chunk_3G3L42YW.SCREENS.GAME && runner.state === import_chunk_3G3L42YW.GAME_STATES.PLAYING && !runner.isEventPaused()) {
          runner.controller.onTouchStart(event.pointerId, x, y);
          requestUIRedraw();
        }
        return;
      }
      if (type === "pointermove") {
        if (screen === import_chunk_3G3L42YW.SCREENS.LOTTERY && lotteryView.onTouchMove(x, y)) {
          requestUIRedraw();
          return;
        }
        if (screen === import_chunk_3G3L42YW.SCREENS.SHOP && shopView.onTouchMove(x, y, world)) {
          return;
        }
        if (screen !== import_chunk_3G3L42YW.SCREENS.GAME || runner.state !== import_chunk_3G3L42YW.GAME_STATES.PLAYING || runner.isEventPaused()) return;
        runner.controller.onTouchMove(
          event.pointerId,
          x,
          y,
          runner.level.difficulty.speedMode,
          {
            inverted: runner.isPoisonActive(),
            iceDrift: runner.isIceDriftActive()
          }
        );
        return;
      }
      if (type === "pointerup" || type === "pointercancel") {
        if (ui.activePressId) {
          const clickedId = type === "pointerup" ? ui.handleTouchEnd(x, y) : (ui.cancelActivePress(), null);
          requestUIRedraw();
          if (clickedId) import_chunk_3G3L42YW.audioManager.playSfx("click", 0.65);
          return;
        }
        if (screen === import_chunk_3G3L42YW.SCREENS.LOTTERY && lotteryView.onTouchEnd()) {
          requestUIRedraw();
          return;
        }
        if (screen === import_chunk_3G3L42YW.SCREENS.SHOP && shopView.onTouchEnd()) {
          return;
        }
        runner.controller.onTouchEnd(event.pointerId, {
          iceDrift: runner.isIceDriftActive()
        });
        requestUIRedraw();
      }
    }
  };
}

}).call(this, __douyinInteractBridgeEnv.win, __douyinInteractBridgeEnv.loadDetail);

};
})(void 0, (typeof GameGlobal !== 'undefined' && GameGlobal || globalThis).dy).call(this);
