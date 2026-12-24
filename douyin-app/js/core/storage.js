import { ECONOMY_CONFIG } from '../config/game-config.js';
import { TOTAL_LEVELS } from '../config/levels.js';

const ARCHIVE_MIN_SAVE_INTERVAL_MS = 3200;

function mergeUnique(a, b) {
  const set = new Set(Array.isArray(a) ? a : []);
  if (Array.isArray(b)) {
    for (const item of b) set.add(item);
  }
  return Array.from(set);
}

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseDateKeyToUtcDay(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  return Math.floor(Date.UTC(parts[0], parts[1] - 1, parts[2]) / 86400000);
}

function daysBetweenDateKeys(startKey, endKey) {
  const s = parseDateKeyToUtcDay(startKey);
  const e = parseDateKeyToUtcDay(endKey);
  if (s === null || e === null) return 0;
  return e - s;
}

function createDefaultState() {
  return {
    coins: ECONOMY_CONFIG.INITIAL_COINS,
    unlockedLevel: 1,
    bestScores: {},
    bestStars: {},
    ownedVehicles: ['desert_kart'],
    ownedTrails: ['sand_orange'],
    ownedVfx: ['vfx_dust'],
    equippedVehicle: 'desert_kart',
    equippedTrail: 'sand_orange',
    equippedVfx: 'vfx_dust',
    items: {
      drone: 2,
      ghostGuide: 1,
      wideWheel: 1,
      radarPulse: 1,
      shield: 1,
    },
    trialTrails: {}, // { trailId: remainingUses }
    activeTrialTrailId: null,
    trialVfx: {}, // { vfxId: remainingUses }
    activeTrialVfxId: null,
    discoveredEvents: [], // Pokédex-style discovered Mystery Box event & trial IDs
    checkin: {
      round: 1, // 1 = novice 7-day cycle (7/7 cumulative = mystery permanent vehicle/effect), >=2 = repeat cycle (7/7 = 2 free draws)
      claimedDays: [], // 1..7
      lastClaimDate: '',
      cycleStartDate: getTodayKey(),
      makeupUsed: 0, // max ECONOMY_CONFIG.CHECKIN_MAX_MAKEUP_PER_ROUND per 7-day round
      bonusClaimed: false, // whether this round's 7/7 cumulative grand reward has been claimed
      round1Prize: null, // { kind, id, name, iconKey } revealed after claiming Round 1 mystery prize
    },
    bonusFreeDraws: 0, // Persistent free lottery pulls granted by check-in full-attendance bonus
    daily: {
      date: getTodayKey(),
      freeDrawsUsed: 0,
      coinDrawsUsed: 0,
      videoDrawsUsed: 0,
    },
    settings: {
      bgmOn: true,
      sfxOn: true,
      vibrateOn: true,
    },
    privacyAccepted: false,
    stats: {
      gamesPlayed: 0,
      chestProgress: 0, // 0..3 runs toward Lucky Supply Chest (1/3=46%, 2/3=92% Zeigarnik anchor, 3/3=100% open!)
      totalDraws: 0,
      drawsSinceLastSSR: 0,
      onboardingSSRGranted: false,
      totalMysteryEvents: 0,
      firstLaunchTs: Date.now(),
    },
  };
}

class StorageManager {
  constructor() {
    this.state = createDefaultState();
    this.cloudLoaded = false;
    this.cloudFailed = false;
    this.saveTimer = null;
    this.lastSaveTs = 0;
    this.saveInFlight = false;
    this.pendingSave = false;
    this.sessionToken = 0;
    this.ensureDailyReset();
  }

  async syncFromCloud() {
    if (typeof dy === 'undefined' || typeof dy.loadArchive !== 'function') {
      this.cloudLoaded = true;
      this.cloudFailed = false;
      return;
    }
    const token = this.sessionToken;
    try {
      const res = await dy.loadArchive();
      if (token !== this.sessionToken) return;
      if (!res || !res.ok) {
        this.cloudFailed = true;
        console.warn('[archive] loadArchive failed', res && res.code, res && res.logid);
        return;
      }
      this.cloudLoaded = true;
      this.cloudFailed = false;
      if (!res.exist || !res.data) {
        if (this.pendingSave) this.scheduleCloudSave();
        return;
      }
      let parsed = null;
      try {
        parsed = JSON.parse(res.data);
      } catch (e) {
        this.cloudFailed = true;
        console.warn('[archive] corrupt JSON, keeping in-memory state');
        return;
      }
      if (!parsed || typeof parsed !== 'object') return;
      this.mergeArchiveIntoState(parsed);
      this.ensureDailyReset();
      if (this.pendingSave) this.scheduleCloudSave();
    } catch (e) {
      if (token !== this.sessionToken) return;
      this.cloudFailed = true;
      console.warn('[archive] loadArchive exception', e);
    }
  }

  mergeArchiveIntoState(parsed) {
    const cur = this.state;
    const def = createDefaultState();
    const mergedScores = { ...(parsed.bestScores || {}) };
    for (const [k, v] of Object.entries(cur.bestScores || {})) {
      mergedScores[k] = Math.max(mergedScores[k] || 0, v || 0);
    }
    const mergedStars = { ...(parsed.bestStars || {}) };
    for (const [k, v] of Object.entries(cur.bestStars || {})) {
      mergedStars[k] = Math.max(mergedStars[k] || 0, v || 0);
    }
    const ownedVfx = mergeUnique(parsed.ownedVfx || def.ownedVfx, cur.ownedVfx);
    if (!ownedVfx.includes('vfx_dust')) ownedVfx.unshift('vfx_dust');
    const equippedVfx = ownedVfx.includes(cur.equippedVfx)
      ? cur.equippedVfx
      : (ownedVfx.includes(parsed.equippedVfx) ? parsed.equippedVfx : 'vfx_dust');

    this.state = {
      ...def,
      ...parsed,
      coins: Math.max(parsed.coins ?? def.coins, cur.coins ?? def.coins),
      unlockedLevel: Math.min(TOTAL_LEVELS, Math.max(parsed.unlockedLevel || 1, cur.unlockedLevel || 1)),
      bestScores: mergedScores,
      bestStars: mergedStars,
      ownedVehicles: mergeUnique(parsed.ownedVehicles || def.ownedVehicles, cur.ownedVehicles),
      ownedTrails: mergeUnique(parsed.ownedTrails || def.ownedTrails, cur.ownedTrails),
      ownedVfx,
      equippedVfx,
      discoveredEvents: mergeUnique(parsed.discoveredEvents || [], cur.discoveredEvents),
      items: { ...def.items, ...(parsed.items || {}) },
      trialTrails: { ...(parsed.trialTrails || {}), ...(cur.trialTrails || {}) },
      trialVfx: { ...(parsed.trialVfx || {}), ...(cur.trialVfx || {}) },
      checkin: { ...def.checkin, ...(parsed.checkin || {}) },
      bonusFreeDraws: Math.max(0, Number(parsed.bonusFreeDraws) || 0, Number(cur.bonusFreeDraws) || 0),
      daily: { ...def.daily, ...(parsed.daily || {}) },
      settings: { ...def.settings, ...(parsed.settings || {}) },
      stats: {
        ...def.stats,
        ...(parsed.stats || {}),
        gamesPlayed: Math.max((parsed.stats && parsed.stats.gamesPlayed) || 0, (cur.stats && cur.stats.gamesPlayed) || 0),
        chestProgress: Math.max((parsed.stats && parsed.stats.chestProgress) || 0, (cur.stats && cur.stats.chestProgress) || 0),
      },
    };
  }

  resetSessionForReload() {
    this.sessionToken += 1;
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
      this.saveTimer = null;
    }
    this.saveInFlight = false;
    this.pendingSave = false;
    this.cloudLoaded = false;
    this.cloudFailed = false;
    this.state = createDefaultState();
    this.ensureDailyReset();
  }

  load() {
    return createDefaultState();
  }

  save() {
    this.pendingSave = true;
    if (!this.cloudLoaded || this.cloudFailed) return;
    this.scheduleCloudSave();
  }

  scheduleCloudSave() {
    if (typeof dy === 'undefined' || typeof dy.saveArchive !== 'function') return;
    if (this.saveInFlight || this.saveTimer) return;
    const now = Date.now();
    const wait = Math.max(0, ARCHIVE_MIN_SAVE_INTERVAL_MS - (now - this.lastSaveTs));
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      this.flushCloudSave();
    }, wait);
  }

  async flushCloudSave() {
    if (!this.pendingSave || this.saveInFlight || !this.cloudLoaded || this.cloudFailed) return;
    if (typeof dy === 'undefined' || typeof dy.saveArchive !== 'function') return;
    const token = this.sessionToken;
    this.saveInFlight = true;
    this.pendingSave = false;
    this.lastSaveTs = Date.now();
    try {
      const res = await dy.saveArchive(JSON.stringify(this.state));
      if (token !== this.sessionToken) return;
      if (!res || !res.ok) {
        this.pendingSave = true;
        console.warn('[archive] saveArchive failed', res && res.code, res && res.logid);
      }
    } catch (e) {
      if (token !== this.sessionToken) return;
      this.pendingSave = true;
      console.warn('[archive] saveArchive exception', e);
    } finally {
      if (token === this.sessionToken) {
        this.saveInFlight = false;
        if (this.pendingSave) this.scheduleCloudSave();
      }
    }
  }

  ensureDailyReset() {
    const today = getTodayKey();
    let changed = false;

    if (this.state.daily.date !== today) {
      this.state.daily = {
        date: today,
        freeDrawsUsed: 0,
        coinDrawsUsed: 0,
        videoDrawsUsed: 0,
      };
      changed = true;
    }

    // Personal 7-day rolling check-in cycle:
    // Day 1 starts on cycleStartDate; once >= 7 days elapsed (or clock jumped backwards), start next round!
    const chk = this.state.checkin;
    if (!chk.cycleStartDate) {
      chk.cycleStartDate = today;
      changed = true;
    }
    const diff = daysBetweenDateKeys(chk.cycleStartDate, today);
    if (diff >= 7) {
      chk.round = (chk.round || 1) + 1;
      chk.cycleStartDate = today;
      chk.claimedDays = [];
      chk.makeupUsed = 0;
      chk.bonusClaimed = false;
      chk.lastClaimDate = '';
      changed = true;
    } else if (diff < 0) {
      chk.cycleStartDate = today;
      changed = true;
    }

    if (changed) {
      this.save();
    }
  }

  getFreeDrawsRemaining() {
    this.ensureDailyReset();
    const dailyFree = Math.max(0, ECONOMY_CONFIG.DAILY_FREE_DRAWS - this.state.daily.freeDrawsUsed);
    return dailyFree + Math.max(0, this.state.bonusFreeDraws || 0);
  }

  addBonusFreeDraws(amount) {
    this.state.bonusFreeDraws = Math.max(0, (this.state.bonusFreeDraws || 0) + Math.round(amount));
    this.save();
    return this.state.bonusFreeDraws;
  }

  getCoinDrawsRemaining() {
    this.ensureDailyReset();
    return Math.max(0, ECONOMY_CONFIG.DAILY_COIN_DRAW_LIMIT - this.state.daily.coinDrawsUsed);
  }

  getVideoDrawsRemaining() {
    this.ensureDailyReset();
    return Math.max(0, ECONOMY_CONFIG.DAILY_VIDEO_DRAW_LIMIT - this.state.daily.videoDrawsUsed);
  }

  addCoins(amount) {
    this.state.coins = Math.max(0, this.state.coins + Math.round(amount));
    this.save();
    return this.state.coins;
  }

  spendCoins(amount) {
    if (this.state.coins < amount) return false;
    this.state.coins -= amount;
    this.save();
    return true;
  }

  addItem(itemId, amount = 1) {
    this.state.items[itemId] = (this.state.items[itemId] || 0) + amount;
    this.save();
  }

  consumeItem(itemId) {
    if ((this.state.items[itemId] || 0) <= 0) return false;
    this.state.items[itemId] -= 1;
    this.save();
    return true;
  }

  addTrialTrail(trailId, uses = 1, activate = true) {
    this.state.trialTrails[trailId] = (this.state.trialTrails[trailId] || 0) + uses;
    if (activate) {
      this.state.activeTrialTrailId = trailId;
    }
    this.save();
  }

  getEffectiveTrailId() {
    const active = this.state.activeTrialTrailId;
    if (active && (this.state.trialTrails[active] || 0) > 0) {
      return { trailId: active, isTrial: true, remaining: this.state.trialTrails[active] };
    }
    return { trailId: this.state.equippedTrail, isTrial: false, remaining: 0 };
  }

  consumeActiveTrialIfAny() {
    const active = this.state.activeTrialTrailId;
    if (!active || (this.state.trialTrails[active] || 0) <= 0) {
      this.state.activeTrialTrailId = null;
      return null;
    }
    this.state.trialTrails[active] -= 1;
    const remaining = this.state.trialTrails[active];
    if (remaining <= 0) {
      delete this.state.trialTrails[active];
      this.state.activeTrialTrailId = null;
    }
    this.save();
    return { trailId: active, remaining };
  }

  addTrialVfx(vfxId, uses = 1, activate = true) {
    this.state.trialVfx[vfxId] = (this.state.trialVfx[vfxId] || 0) + uses;
    if (activate) {
      this.state.activeTrialVfxId = vfxId;
    }
    this.save();
  }

  getEffectiveVfxId() {
    const active = this.state.activeTrialVfxId;
    if (active && (this.state.trialVfx[active] || 0) > 0) {
      return { vfxId: active, isTrial: true, remaining: this.state.trialVfx[active] };
    }
    return { vfxId: this.state.equippedVfx || 'vfx_dust', isTrial: false, remaining: 0 };
  }

  consumeActiveVfxTrialIfAny() {
    const active = this.state.activeTrialVfxId;
    if (!active || (this.state.trialVfx[active] || 0) <= 0) {
      this.state.activeTrialVfxId = null;
      return null;
    }
    this.state.trialVfx[active] -= 1;
    const remaining = this.state.trialVfx[active];
    if (remaining <= 0) {
      delete this.state.trialVfx[active];
      this.state.activeTrialVfxId = null;
    }
    this.save();
    return { vfxId: active, remaining };
  }

  unlockVehicle(vehicleId) {
    if (this.state.ownedVehicles.includes(vehicleId)) return false;
    this.state.ownedVehicles.push(vehicleId);
    this.save();
    return true;
  }

  unlockTrail(trailId) {
    if (this.state.ownedTrails.includes(trailId)) return false;
    this.state.ownedTrails.push(trailId);
    this.save();
    return true;
  }

  unlockVfx(vfxId) {
    if (this.state.ownedVfx.includes(vfxId)) return false;
    this.state.ownedVfx.push(vfxId);
    this.save();
    return true;
  }

  equipVehicle(vehicleId) {
    if (!this.state.ownedVehicles.includes(vehicleId)) return false;
    this.state.equippedVehicle = vehicleId;
    this.save();
    return true;
  }

  equipTrail(trailId) {
    if (this.state.ownedTrails.includes(trailId)) {
      this.state.equippedTrail = trailId;
      this.state.activeTrialTrailId = null;
      this.save();
      return true;
    }
    if ((this.state.trialTrails[trailId] || 0) > 0) {
      this.state.activeTrialTrailId = trailId;
      this.save();
      return true;
    }
    return false;
  }

  equipVfx(vfxId) {
    if (this.state.ownedVfx.includes(vfxId)) {
      this.state.equippedVfx = vfxId;
      this.state.activeTrialVfxId = null;
      this.save();
      return true;
    }
    if ((this.state.trialVfx[vfxId] || 0) > 0) {
      this.state.activeTrialVfxId = vfxId;
      this.save();
      return true;
    }
    return false;
  }

  recordLevelResult(levelId, score, stars, passed) {
    const prevBest = this.state.bestScores[levelId] || 0;
    const prevStars = this.state.bestStars[levelId] || 0;
    const isFirstClear = passed && prevStars === 0;
    if (score > prevBest) this.state.bestScores[levelId] = score;
    if (stars > prevStars) this.state.bestStars[levelId] = stars;
    if (passed && levelId >= this.state.unlockedLevel && levelId < TOTAL_LEVELS) {
      this.state.unlockedLevel = levelId + 1;
    }
    this.state.stats.gamesPlayed += 1;
    this.state.stats.chestProgress = Math.min(3, (this.state.stats.chestProgress || 0) + 1);
    this.save();
    return { isFirstClear, isNewBest: score > prevBest };
  }

  getChestMilestone() {
    const count = Math.max(0, Math.min(3, this.state.stats.chestProgress || 0));
    // Non-linear visual anchor: 0/3->0%, 1/3->46%, 2/3->92% (Zeigarnik 90-94% sweet spot!), 3/3->100%
    const pctMap = [0, 0.46, 0.92, 1.0];
    return {
      count,
      max: 3,
      pct: pctMap[count] ?? 0,
      ready: count >= 3,
      rewardCoins: 120,
    };
  }

  claimChestMilestone() {
    const cur = this.getChestMilestone();
    if (!cur.ready) return { claimed: false, coins: 0 };
    this.state.stats.chestProgress = 0;
    this.state.coins += cur.rewardCoins;
    this.save();
    return { claimed: true, coins: cur.rewardCoins };
  }

  getCheckinStatus() {
    this.ensureDailyReset();
    const today = getTodayKey();
    const chk = this.state.checkin;
    const diff = Math.max(0, Math.min(6, daysBetweenDateKeys(chk.cycleStartDate, today)));
    const currentDay = diff + 1; // 1..7
    const claimed = Array.isArray(chk.claimedDays) ? chk.claimedDays : [];
    const missedDays = [];
    for (let d = 1; d < currentDay; d++) {
      if (!claimed.includes(d)) missedDays.push(d);
    }
    const makeupLimit = ECONOMY_CONFIG.CHECKIN_MAX_MAKEUP_PER_ROUND || 2;
    const makeupUsed = chk.makeupUsed || 0;
    const makeupRemaining = Math.max(0, makeupLimit - makeupUsed);
    const canClaimToday = !claimed.includes(currentDay);
    const claimedCount = [1, 2, 3, 4, 5, 6, 7].filter((d) => claimed.includes(d)).length;
    const bonusClaimed = Boolean(chk.bonusClaimed);
    const canClaimGrandBonus = claimedCount >= 7 && !bonusClaimed;

    return {
      round: chk.round || 1,
      currentDay,
      claimedDays: claimed,
      claimedCount,
      missedDays,
      makeupUsed,
      makeupLimit,
      makeupRemaining,
      canClaimToday,
      bonusClaimed,
      canClaimGrandBonus,
      round1Prize: chk.round1Prize || null,
    };
  }

  canClaimCheckinToday() {
    const st = this.getCheckinStatus();
    return st.canClaimToday || st.canClaimGrandBonus;
  }

  markCheckinClaimed(day, isMakeup = false) {
    this.ensureDailyReset();
    const chk = this.state.checkin;
    if (!chk.claimedDays.includes(day)) {
      chk.claimedDays.push(day);
    }
    if (isMakeup) {
      chk.makeupUsed = (chk.makeupUsed || 0) + 1;
    } else {
      chk.lastClaimDate = getTodayKey();
    }
    this.save();
  }

  markCheckinGrandBonusClaimed(revealedPrize = null) {
    this.ensureDailyReset();
    this.state.checkin.bonusClaimed = true;
    if (revealedPrize && (this.state.checkin.round || 1) === 1) {
      this.state.checkin.round1Prize = revealedPrize;
    }
    this.save();
  }

  recordDrawUsage(mode) {
    this.ensureDailyReset();
    if (mode === 'free') {
      const dailyFreeLeft = Math.max(0, ECONOMY_CONFIG.DAILY_FREE_DRAWS - this.state.daily.freeDrawsUsed);
      if (dailyFreeLeft > 0) {
        this.state.daily.freeDrawsUsed += 1;
      } else if ((this.state.bonusFreeDraws || 0) > 0) {
        this.state.bonusFreeDraws -= 1;
      }
    }
    if (mode === 'coin') this.state.daily.coinDrawsUsed += 1;
    if (mode === 'video') this.state.daily.videoDrawsUsed += 1;
    this.state.stats.totalDraws += 1;
    this.save();
  }

  recordLotteryOutcome(isSSR) {
    if (isSSR) {
      this.state.stats.drawsSinceLastSSR = 0;
      this.state.stats.onboardingSSRGranted = true;
    } else {
      this.state.stats.drawsSinceLastSSR = (this.state.stats.drawsSinceLastSSR || 0) + 1;
    }
    this.save();
  }

  isLotterySlotOwned(slot) {
    if (!slot) return false;
    if (slot.type === 'vehicle' && slot.vehicleId) {
      return this.state.ownedVehicles.includes(slot.vehicleId);
    }
    if (slot.type === 'trail' && slot.trailId) {
      return this.state.ownedTrails.includes(slot.trailId);
    }
    if (slot.type === 'vfx' && slot.vfxId) {
      return this.state.ownedVfx.includes(slot.vfxId);
    }
    return false;
  }

  recordMysteryEventTrigger() {
    this.state.stats.totalMysteryEvents = (this.state.stats.totalMysteryEvents || 0) + 1;
    this.save();
    return this.state.stats.totalMysteryEvents;
  }

  recordDiscoveredEvent(codexId) {
    if (!codexId) return false;
    if (!Array.isArray(this.state.discoveredEvents)) {
      this.state.discoveredEvents = [];
    }
    if (this.state.discoveredEvents.includes(codexId)) return false;
    this.state.discoveredEvents.push(codexId);
    this.save();
    return true;
  }

  hasDiscoveredEvent(codexId) {
    return Array.isArray(this.state.discoveredEvents) && this.state.discoveredEvents.includes(codexId);
  }

  acceptPrivacy() {
    this.state.privacyAccepted = true;
    this.save();
  }

  toggleVibrate() {
    this.state.settings.vibrateOn = !this.state.settings.vibrateOn;
    this.save();
    return this.state.settings.vibrateOn;
  }

  resetProgress() {
    const prevSettings = this.state && this.state.settings
      ? { ...this.state.settings }
      : { bgmOn: true, sfxOn: true, vibrateOn: true };
    const fresh = createDefaultState();
    fresh.settings = prevSettings;
    fresh.privacyAccepted = true;
    this.state = fresh;
    this.save();
    return this.state;
  }
}

export const storage = new StorageManager();
