import { ECONOMY_CONFIG } from '../config/game-config';

const STORAGE_KEY = 'blind_drift_3d_save_v1';

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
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
      claimedDays: [], // 1..7
      lastClaimDate: '',
      cycleStartDate: getTodayKey(),
    },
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
      totalDraws: 0,
      drawsSinceLastSSR: 0,
      onboardingSSRGranted: false,
      totalMysteryEvents: 0,
      firstLaunchTs: Date.now(),
    },
  };
}

let memoryFallback = null;

function readRaw() {
  try {
    if (typeof wx !== 'undefined' && wx.getStorageSync) {
      const raw = wx.getStorageSync(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    }
  } catch (e) {
    console.warn('Storage read failed:', e);
  }
  return memoryFallback;
}

function writeRaw(data) {
  memoryFallback = data;
  try {
    if (typeof wx !== 'undefined' && wx.setStorageSync) {
      wx.setStorageSync(STORAGE_KEY, JSON.stringify(data));
    }
  } catch (e) {
    console.warn('Storage write failed:', e);
  }
}

class StorageManager {
  constructor() {
    this.state = this.load();
    this.ensureDailyReset();
  }

  load() {
    const def = createDefaultState();
    const saved = readRaw();
    if (!saved || typeof saved !== 'object') {
      writeRaw(def);
      return def;
    }
    const ownedVfx = Array.isArray(saved.ownedVfx) && saved.ownedVfx.length > 0
      ? saved.ownedVfx
      : [...def.ownedVfx];
    if (!ownedVfx.includes('vfx_dust')) ownedVfx.unshift('vfx_dust');
    const equippedVfx = ownedVfx.includes(saved.equippedVfx) ? saved.equippedVfx : 'vfx_dust';

    return {
      ...def,
      ...saved,
      ownedVfx,
      equippedVfx,
      items: { ...def.items, ...(saved.items || {}) },
      trialTrails: { ...(saved.trialTrails || {}) },
      trialVfx: { ...(saved.trialVfx || {}) },
      discoveredEvents: Array.isArray(saved.discoveredEvents) ? [...saved.discoveredEvents] : [],
      checkin: { ...def.checkin, ...(saved.checkin || {}) },
      daily: { ...def.daily, ...(saved.daily || {}) },
      settings: { ...def.settings, ...(saved.settings || {}) },
      stats: { ...def.stats, ...(saved.stats || {}) },
    };
  }

  save() {
    writeRaw(this.state);
  }

  ensureDailyReset() {
    const today = getTodayKey();
    if (this.state.daily.date !== today) {
      this.state.daily = {
        date: today,
        freeDrawsUsed: 0,
        coinDrawsUsed: 0,
        videoDrawsUsed: 0,
      };
      if (this.state.checkin.claimedDays.length >= 7 && this.state.checkin.lastClaimDate !== today) {
        this.state.checkin.claimedDays = [];
        this.state.checkin.cycleStartDate = today;
      }
      this.save();
    }
  }

  getFreeDrawsRemaining() {
    this.ensureDailyReset();
    return Math.max(0, ECONOMY_CONFIG.DAILY_FREE_DRAWS - this.state.daily.freeDrawsUsed);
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
    if (passed && levelId >= this.state.unlockedLevel && levelId < 20) {
      this.state.unlockedLevel = levelId + 1;
    }
    this.state.stats.gamesPlayed += 1;
    this.save();
    return { isFirstClear, isNewBest: score > prevBest };
  }

  canClaimCheckinToday() {
    this.ensureDailyReset();
    const today = getTodayKey();
    return this.state.checkin.lastClaimDate !== today && this.state.checkin.claimedDays.length < 7;
  }

  getNextCheckinDay() {
    this.ensureDailyReset();
    return Math.min(7, this.state.checkin.claimedDays.length + 1);
  }

  markCheckinClaimed(day, isMakeup = false) {
    if (!this.state.checkin.claimedDays.includes(day)) {
      this.state.checkin.claimedDays.push(day);
    }
    if (!isMakeup) {
      this.state.checkin.lastClaimDate = getTodayKey();
    }
    this.save();
  }

  recordDrawUsage(mode) {
    this.ensureDailyReset();
    if (mode === 'free') this.state.daily.freeDrawsUsed += 1;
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
}

export const storage = new StorageManager();
