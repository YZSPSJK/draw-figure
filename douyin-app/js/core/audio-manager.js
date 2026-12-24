import { storage } from './storage.js';

// All tracks are offline pre-rendered 44.1 kHz MP3 assets (zero runtime audio synthesis!)
const AUDIO_PATHS = {
  bgm_desert: 'audio/bgm_desert.mp3',
  bgm_lottery: 'audio/bgm_lottery.mp3',
  click: 'audio/sfx_click.mp3',
  tick: 'audio/sfx_tick.mp3',
  riser: 'audio/sfx_riser.mp3',
  heartbeat: 'audio/sfx_heartbeat.mp3',
  win_normal: 'audio/sfx_win_normal.mp3',
  win_ssr: 'audio/sfx_win_ssr.mp3',
  fail: 'audio/sfx_fail.mp3',
  go: 'audio/sfx_go.mp3',
  coin_0: 'audio/sfx_coin_0.mp3',
  coin_1: 'audio/sfx_coin_1.mp3',
  coin_2: 'audio/sfx_coin_2.mp3',
  coin_3: 'audio/sfx_coin_3.mp3',
  coin_4: 'audio/sfx_coin_4.mp3',
  coin_5: 'audio/sfx_coin_5.mp3',
};

const POOL_SIZE_BY_SFX = {
  tick: 3,
  click: 2,
  coin_0: 2,
  coin_1: 2,
  coin_2: 2,
  coin_3: 2,
  coin_4: 2,
  coin_5: 2,
};

function createPooledElement(src, loop = false, volume = 1) {
  if (typeof Audio === 'undefined') return null;
  try {
    const el = new Audio();
    el.preload = 'auto';
    el.loop = loop;
    el.volume = Math.max(0, Math.min(1, volume));
    el.src = src;
    return el;
  } catch (e) {
    return null;
  }
}

class AudioManager {
  constructor() {
    this.unlocked = false;
    this.pausedByLifecycle = false;
    this.currentBgmName = null;
    this.bgmPool = {};
    this.sfxPool = {};
    this.desiredBgm = 'bgm_desert';
  }

  unlockByUserGesture() {
    if (this.unlocked) return;
    this.unlocked = true;
    if (!this.pausedByLifecycle && storage.state.settings.bgmOn && this.desiredBgm) {
      this.playBgm(this.desiredBgm);
    }
  }

  onLifecyclePause() {
    this.pausedByLifecycle = true;
    const cur = this.currentBgmName ? this.bgmPool[this.currentBgmName] : null;
    if (cur) {
      try {
        cur.pause();
      } catch (e) {}
    }
  }

  onLifecycleResume() {
    this.pausedByLifecycle = false;
    if (this.unlocked && storage.state.settings.bgmOn && this.desiredBgm) {
      this.playBgm(this.desiredBgm);
    }
  }

  playBgm(name) {
    this.desiredBgm = name;
    if (!storage.state.settings.bgmOn) {
      this.stopBgm();
      return;
    }
    if (!this.unlocked || this.pausedByLifecycle) return;

    const src = AUDIO_PATHS[name];
    if (!src) return;
    const vol = name === 'bgm_lottery' ? 0.55 : 0.36;

    if (this.currentBgmName && this.currentBgmName !== name) {
      const prev = this.bgmPool[this.currentBgmName];
      if (prev) {
        try {
          prev.pause();
          prev.currentTime = 0;
        } catch (e) {}
      }
    }

    let el = this.bgmPool[name];
    if (!el) {
      el = createPooledElement(src, true, vol);
      if (!el) return;
      this.bgmPool[name] = el;
    }
    this.currentBgmName = name;
    try {
      el.volume = vol;
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {}
  }

  duckBgm(factor = 0.2) {
    const el = this.currentBgmName ? this.bgmPool[this.currentBgmName] : null;
    if (el) {
      try {
        const base = this.currentBgmName === 'bgm_lottery' ? 0.55 : 0.36;
        el.volume = Math.max(0.04, base * factor);
      } catch (e) {}
    }
  }

  restoreBgmVolume() {
    const el = this.currentBgmName ? this.bgmPool[this.currentBgmName] : null;
    if (el) {
      try {
        el.volume = this.currentBgmName === 'bgm_lottery' ? 0.55 : 0.36;
      } catch (e) {}
    }
  }

  stopBgm() {
    if (this.currentBgmName && this.bgmPool[this.currentBgmName]) {
      try {
        this.bgmPool[this.currentBgmName].pause();
        this.bgmPool[this.currentBgmName].currentTime = 0;
      } catch (e) {}
    }
    this.currentBgmName = null;
  }

  toggleBgm() {
    storage.state.settings.bgmOn = !storage.state.settings.bgmOn;
    storage.save();
    if (storage.state.settings.bgmOn) {
      this.unlocked = true;
      this.playBgm(this.desiredBgm || 'bgm_desert');
    } else {
      this.stopBgm();
    }
    return storage.state.settings.bgmOn;
  }

  toggleSfx() {
    storage.state.settings.sfxOn = !storage.state.settings.sfxOn;
    storage.save();
    return storage.state.settings.sfxOn;
  }

  playSfx(name, volume = 0.85) {
    if (!storage.state.settings.sfxOn || !this.unlocked || this.pausedByLifecycle) return;
    const src = AUDIO_PATHS[name];
    if (!src) return;

    // Fixed-size round-robin audio pool (2-3 slots, zero per-play allocation!)
    let bucket = this.sfxPool[name];
    if (!bucket) {
      const cap = POOL_SIZE_BY_SFX[name] || 2;
      const items = [];
      for (let i = 0; i < cap; i++) {
        const el = createPooledElement(src, false, volume);
        if (el) items.push(el);
      }
      bucket = { idx: 0, items };
      this.sfxPool[name] = bucket;
    }
    if (!bucket.items.length) return;
    const el = bucket.items[bucket.idx];
    bucket.idx = (bucket.idx + 1) % bucket.items.length;
    try {
      el.volume = Math.max(0, Math.min(1, volume));
      el.currentTime = 0;
      const p = el.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch (e) {}
  }

  // Offline pre-rendered 6-step ascending 16-bit chiptune coin chime (MP3)
  playCoinChime(stepIdx = 0) {
    const idx = Math.min(5, Math.max(0, stepIdx));
    this.playSfx(`coin_${idx}`, 0.72);
  }

  vibrateShort(type = 'light') {
    if (!storage.state.settings.vibrateOn || this.pausedByLifecycle) return;
    try {
      if (typeof dy !== 'undefined' && typeof dy.vibrateShort === 'function') {
        dy.vibrateShort({ type });
      }
    } catch (e) {}
  }

  vibrateLong() {
    if (!storage.state.settings.vibrateOn || this.pausedByLifecycle) return;
    try {
      if (typeof dy !== 'undefined' && typeof dy.vibrateLong === 'function') {
        dy.vibrateLong({});
      }
    } catch (e) {}
  }

  dispose() {
    this.stopBgm();
    this.bgmPool = {};
    this.sfxPool = {};
  }
}

export const audioManager = new AudioManager();
