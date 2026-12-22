// Mario-Kart-style floating "?" Mystery Box random events for《跑了个圈》
// Rewards (50%): ssr_permanent (2%), trial_trail (10%), item_supply (17%), coin_burst (13%), double_coins (8%)
// Penalties (50%, all blockable by shield): ink_splat (11%), banana_spin (10%), poison_mushroom (10%), ice_drift (10%), chili_boost (9%)

export const MYSTERY_EVENTS = [
  // === Positive Rewards (subtotal = 50) ===
  {
    id: 'ssr_permanent',
    kind: 'reward',
    name: '永久 SSR 大奖',
    shortName: '永久SSR',
    icon: '👑',
    iconKey: 'icon_vehicle_ufo_saucer',
    accent: '#FACC15',
    bg: 'rgba(120, 53, 15, 0.94)',
    weight: 2,
    desc: '直接永久解锁限定 SSR 并原地换装！',
  },
  {
    id: 'coin_burst',
    kind: 'reward',
    name: '金币爆棚',
    shortName: '金币雨',
    icon: '🪙',
    iconKey: 'icon_coin_lg',
    accent: '#FACC15',
    bg: 'rgba(66, 32, 6, 0.90)',
    weight: 13,
    desc: '天降惊喜金币！',
  },
  {
    id: 'trial_trail',
    kind: 'reward',
    name: '限定车辙体验',
    shortName: '特效体验',
    icon: '✨',
    iconKey: 'icon_trail_rainbow_prism',
    accent: '#F472B6',
    bg: 'rgba(88, 28, 135, 0.90)',
    weight: 10,
    desc: '限定特效原地换装！',
  },
  {
    id: 'item_supply',
    kind: 'reward',
    name: '道具补给箱',
    shortName: '道具补给',
    icon: '⚡',
    iconKey: 'icon_item_radarPulse',
    accent: '#22D3EE',
    bg: 'rgba(8, 51, 68, 0.90)',
    weight: 17,
    desc: '随机补给实用道具（含透视脉冲/护盾）！',
  },
  {
    id: 'double_coins',
    kind: 'reward',
    name: '双倍金币',
    shortName: '金币×2',
    icon: '💎',
    iconKey: 'icon_coin_sm',
    accent: '#34D399',
    bg: 'rgba(6, 78, 59, 0.90)',
    weight: 8,
    desc: '本局结算金币翻倍！',
  },

  // === Chaotic Mario-Kart Penalties (subtotal = 50; blockable by Shield item!) ===
  {
    id: 'ink_splat',
    kind: 'penalty',
    name: '墨汁糊脸',
    shortName: '墨汁糊脸',
    icon: '🦑',
    iconKey: 'icon_event_ink',
    accent: '#C084FC',
    bg: 'rgba(46, 16, 101, 0.92)',
    weight: 11,
    duration: 2.9,
    desc: '视线被墨汁糊住了！',
  },
  {
    id: 'banana_spin',
    kind: 'penalty',
    name: '香蕉皮打滑',
    shortName: '香蕉甩尾',
    icon: '🍌',
    iconKey: 'icon_event_banana',
    accent: '#FACC15',
    bg: 'rgba(113, 63, 18, 0.92)',
    weight: 10,
    duration: 0.72,
    controlPenalty: true,
    desc: '踩到香蕉皮！方向甩偏了！',
  },
  {
    id: 'poison_mushroom',
    kind: 'penalty',
    name: '毒蘑菇致幻',
    shortName: '操作反转',
    icon: '🍄',
    iconKey: 'icon_event_mushroom',
    accent: '#A855F7',
    bg: 'rgba(59, 7, 100, 0.92)',
    weight: 10,
    duration: 3.2,
    controlPenalty: true,
    desc: '左右操作已颠倒！稳住！',
  },
  {
    id: 'chili_boost',
    kind: 'penalty',
    name: '辣椒暴走',
    shortName: '失控加速',
    icon: '🌶️',
    iconKey: 'icon_event_chili',
    accent: '#FB7185',
    bg: 'rgba(127, 29, 29, 0.92)',
    weight: 9,
    duration: 2.4,
    desc: '车速暴走 1.65×！抓紧方向盘！',
  },
  {
    id: 'ice_drift',
    kind: 'penalty',
    name: '冰冻打滑',
    shortName: '冰面惯性',
    icon: '🧊',
    iconKey: 'icon_event_ice',
    accent: '#38BDF8',
    bg: 'rgba(12, 74, 110, 0.92)',
    weight: 10,
    duration: 3.5,
    controlPenalty: true,
    desc: '冰面惯性漂移！转弯刹不住！',
  },
];

export const ITEM_SUPPLY_POOL = [
  { itemId: 'radarPulse', weight: 28 },
  { itemId: 'shield', weight: 28 },
  { itemId: 'drone', weight: 16 },
  { itemId: 'ghostGuide', weight: 14 },
  { itemId: 'wideWheel', weight: 14 },
];

export function pickSupplyItemId() {
  let total = 0;
  for (const x of ITEM_SUPPLY_POOL) total += x.weight;
  let r = Math.random() * total;
  for (const x of ITEM_SUPPLY_POOL) {
    r -= x.weight;
    if (r <= 0) return x.itemId;
  }
  return 'radarPulse';
}

export function pickMysteryEvent({
  levelId = 1,
  hasActiveControlPenalty = false,
  hasDoubleCoins = false,
  eventCount = 999,
} = {}) {
  const byId = (id) => MYSTERY_EVENTS.find((ev) => ev.id === id);

  // === Onboarding Curve for first 5 Mystery Box triggers ===
  // Stage 1 (Trigger #1 — Warmup): Instant usable positive reward (coin_burst 55% / item_supply 45%)
  if (eventCount === 1) {
    return Math.random() < 0.55 ? byId('coin_burst') : byId('item_supply');
  }

  // Stage 2 (Triggers #2..4 — Buildup): Positive utility pool (coins / items / double_coins), saving trial_trail for #5 hook
  if (eventCount >= 2 && eventCount <= 4) {
    const buildupIds = hasDoubleCoins
      ? ['coin_burst', 'item_supply']
      : ['coin_burst', 'item_supply', 'double_coins'];
    const pool = MYSTERY_EVENTS.filter((ev) => buildupIds.includes(ev.id));
    let total = 0;
    for (const ev of pool) total += ev.weight;
    let r = Math.random() * total;
    for (const ev of pool) {
      r -= ev.weight;
      if (r <= 0) return ev;
    }
    return pool[0];
  }

  // Stage 3 (Trigger #5 — Trial Hook): Guaranteed SSR Trail/VFX instant equip showcase!
  if (eventCount === 5) {
    return byId('trial_trail') || MYSTERY_EVENTS[2];
  }

  // Stage 3B (Trigger #10 — Permanent SSR Hook): Guaranteed Permanent SSR unlock & instant equip!
  if (eventCount === 10) {
    return byId('ssr_permanent') || MYSTERY_EVENTS[0];
  }

  // === Stage 4 (Normal Level-Scaled Logic: 50% reward / 50% penalty at L6+) ===
  // Levels 1-2: Novice protection (100% rewards)
  // Levels 3-5: Soft penalty ramp (0.5x penalty weight -> ~66.7% reward / 33.3% penalty)
  // Levels 6+: Full 50% reward (incl. 2% permanent SSR & 10% trial) / 50% penalty balance
  const allowPenalties = levelId >= 3;
  const penaltyScale = levelId <= 5 ? 0.5 : 1.0;

  const candidates = MYSTERY_EVENTS.filter((ev) => {
    if (!allowPenalties && ev.kind === 'penalty') return false;
    if (hasActiveControlPenalty && ev.controlPenalty) return false;
    if (hasDoubleCoins && ev.id === 'double_coins') return false;
    return true;
  });

  const effWeight = (ev) => (ev.kind === 'penalty' ? ev.weight * penaltyScale : ev.weight);
  let total = 0;
  for (const ev of candidates) total += effWeight(ev);
  let r = Math.random() * total;
  for (const ev of candidates) {
    r -= effWeight(ev);
    if (r <= 0) return ev;
  }
  return candidates[0] || MYSTERY_EVENTS[0];
}
