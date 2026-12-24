import { storage } from './storage';

const AUDIO_PATHS = {
  bgm_desert: 'audio/bgm_desert.m4a',
  bgm_lottery: 'audio/bgm_lottery.m4a',
  click: 'audio/sfx_click.m4a',
  tick: 'audio/sfx_tick.m4a',
  riser: 'audio/sfx_riser.m4a',
  heartbeat: 'audio/sfx_heartbeat.m4a',
  win_normal: 'audio/sfx_win_normal.m4a',
  win_ssr: 'audio/sfx_win_ssr.m4a',
  fail: 'audio/sfx_fail.m4a',
  go: 'audio/sfx_go.m4a',
};

class AudioManager {
  constructor() {
    this.unlocked = false;
    this.currentBgmName = null;
    this.bgmCtx = null;
    this.sfxPool = {};
    this.desiredBgm = 'bgm_desert';
    this.webAudioCtx = null;
  }

  unlockByUserGesture() {
    if (this.unlocked) return;
    this.unlocked = true;
    if (storage.state.settings.bgmOn && this.desiredBgm) {
      this.playBgm(this.desiredBgm);
    }
  }

  createAudio(src, loop = false, volume = 1) {
    if (typeof wx === 'undefined' || !wx.createInnerAudioContext) return null;
    try {
      const ctx = wx.createInnerAudioContext();
      ctx.src = src;
      ctx.loop = loop;
      ctx.volume = volume;
      ctx.onError(() => {});
      return ctx;
    } catch (e) {
      return null;
    }
  }

  playBgm(name) {
    this.desiredBgm = name;
    if (!storage.state.settings.bgmOn) {
      this.stopBgm();
      return;
    }
    if (!this.unlocked) return;
    if (this.currentBgmName === name && this.bgmCtx) {
      try {
        this.bgmCtx.play();
      } catch (e) {}
      return;
    }

    this.stopBgm();
    const src = AUDIO_PATHS[name];
    if (!src) return;
    const vol = name === 'bgm_lottery' ? 0.58 : 0.38;
    this.bgmCtx = this.createAudio(src, true, vol);
    this.currentBgmName = name;
    if (this.bgmCtx) {
      try {
        this.bgmCtx.play();
      } catch (e) {}
    }
  }

  duckBgm(factor = 0.2) {
    if (this.bgmCtx) {
      try {
        const base = this.currentBgmName === 'bgm_lottery' ? 0.58 : 0.38;
        this.bgmCtx.volume = Math.max(0.04, base * factor);
      } catch (e) {}
    }
  }

  restoreBgmVolume() {
    if (this.bgmCtx) {
      try {
        this.bgmCtx.volume = this.currentBgmName === 'bgm_lottery' ? 0.58 : 0.38;
      } catch (e) {}
    }
  }

  stopBgm() {
    if (this.bgmCtx) {
      try {
        this.bgmCtx.stop();
        this.bgmCtx.destroy();
      } catch (e) {}
      this.bgmCtx = null;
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
    if (!storage.state.settings.sfxOn || !this.unlocked) return;
    const src = AUDIO_PATHS[name];
    if (!src) return;

    // Small round-robin pool for rapid sounds like wheel tick
    if (!this.sfxPool[name]) {
      this.sfxPool[name] = { idx: 0, items: [] };
    }
    const bucket = this.sfxPool[name];
    const maxSlots = name === 'tick' ? 4 : 2;
    let ctx = bucket.items[bucket.idx];
    if (!ctx) {
      ctx = this.createAudio(src, false, volume);
      if (!ctx) return;
      bucket.items[bucket.idx] = ctx;
    }
    bucket.idx = (bucket.idx + 1) % maxSlots;
    try {
      ctx.volume = volume;
      ctx.stop();
      ctx.play();
    } catch (e) {}
  }

  // Ascending-pitch 16-bit chiptune coin chime (zero bundle size, climbs major pentatonic on combo impacts)
  playCoinChime(stepIdx = 0) {
    if (!storage.state.settings.sfxOn) return;
    try {
      if (!this.webAudioCtx) {
        if (typeof wx !== 'undefined' && typeof wx.createWebAudioContext === 'function') {
          this.webAudioCtx = wx.createWebAudioContext();
        } else if (typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)) {
          const AC = window.AudioContext || window.webkitAudioContext;
          this.webAudioCtx = new AC();
        }
      }
      const ac = this.webAudioCtx;
      if (!ac || typeof ac.createOscillator !== 'function') {
        this.playSfx('tick', 0.65);
        return;
      }
      if (ac.state === 'suspended' && typeof ac.resume === 'function') {
        ac.resume().catch(() => {});
      }
      // Bright C-major pentatonic climb: C6, D6, E6, G6, A6, C7, D7, E7...
      const semitones = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
      const semi = semitones[Math.min(semitones.length - 1, Math.max(0, stepIdx))];
      const baseFreq = 880 * Math.pow(2, semi / 12);
      const now = ac.currentTime;

      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.498, now + 0.045);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } catch (e) {
      this.playSfx('tick', 0.65);
    }
  }

  vibrateShort(type = 'light') {
    if (!storage.state.settings.vibrateOn) return;
    if (typeof wx !== 'undefined' && wx.vibrateShort) {
      try {
        wx.vibrateShort({ type });
      } catch (e) {}
    }
  }

  vibrateLong() {
    if (!storage.state.settings.vibrateOn) return;
    if (typeof wx !== 'undefined' && wx.vibrateLong) {
      try {
        wx.vibrateLong({});
      } catch (e) {}
    }
  }
}

export const audioManager = new AudioManager();
