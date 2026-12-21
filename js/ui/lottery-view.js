import { ECONOMY_CONFIG } from '../config/game-config';
import { LOTTERY_SLOTS, getItemById, getTrailById, getVehicleById, getVfxById } from '../config/assets-catalog';
import { pickLotteryTaunt, pickLotteryWinTaunt } from '../config/taunts';
import { renderTauntSlam, wrapTextLines } from './taunt-slam';
import { storage } from '../core/storage';
import { assetLoader } from '../core/asset-loader';
import { audioManager } from '../core/audio-manager';

function getSlotIconAssetKey(slot) {
  if (!slot) return null;
  if (slot.type === 'vehicle' && slot.vehicleId) return `icon_vehicle_${slot.vehicleId}`;
  if ((slot.type === 'trail' || slot.type === 'trial') && slot.trailId) return `icon_trail_${slot.trailId}`;
  if ((slot.type === 'vfx' || slot.type === 'trial_vfx') && slot.vfxId) {
    return getVfxById(slot.vfxId).particleKey;
  }
  if (slot.type === 'item' && slot.itemId) return `icon_item_${slot.itemId}`;
  if (slot.id === 'slot_coins_lg') return 'icon_coin_lg';
  if (slot.type === 'coins') return 'icon_coin_sm';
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

const SYMBOL_COUNT = LOTTERY_SLOTS.length;

function pickWeightedSlotIndex() {
  let total = 0;
  for (const s of LOTTERY_SLOTS) total += s.weight;
  let r = Math.random() * total;
  for (let i = 0; i < LOTTERY_SLOTS.length; i++) {
    r -= LOTTERY_SLOTS[i].weight;
    if (r <= 0) return i;
  }
  return 0;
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

// Crisp custom glowing vector symbol renderer for the 3x3 slot reels (looks great on all devices)
function drawSlotSymbolGraphic(ctx, slot, cx, cy, size, highlight = false) {
  const r = size * 0.36;
  ctx.save();
  ctx.translate(cx, cy);

  // Glowing emblem backing disc
  const isSSR = slot.rarity === 'SSR';
  const bgGrad = ctx.createRadialGradient(0, -r * 0.2, 2, 0, 0, r * 1.15);
  if (isSSR) {
    bgGrad.addColorStop(0, '#FEF08A');
    bgGrad.addColorStop(0.55, '#A855F7');
    bgGrad.addColorStop(1, '#581C87');
  } else {
    bgGrad.addColorStop(0, slot.accent);
    bgGrad.addColorStop(0.65, slot.color);
    bgGrad.addColorStop(1, '#0F172A');
  }

  if (highlight || isSSR) {
    ctx.beginPath();
    ctx.arc(0, -4, r + (highlight ? 4.5 : 2.5), 0, Math.PI * 2);
    ctx.fillStyle = isSSR ? 'rgba(250, 204, 21, 0.28)' : 'rgba(56, 189, 248, 0.25)';
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(0, -4, r, 0, Math.PI * 2);
  ctx.fillStyle = bgGrad;
  ctx.fill();
  ctx.lineWidth = isSSR ? 2.4 : 1.5;
  ctx.strokeStyle = isSSR ? '#FEF08A' : 'rgba(255,255,255,0.45)';
  ctx.stroke();

  // Custom image icon (if user placed icon PNG per ASSETS_MANIFEST.md) or crisp vector fallback
  const customIcon = assetLoader.getImage(getSlotIconAssetKey(slot));
  if (customIcon) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -4, r * 0.88, 0, Math.PI * 2);
    ctx.clip();
    const iconSize = r * 1.76;
    ctx.drawImage(customIcon, -iconSize / 2, -4 - iconSize / 2, iconSize, iconSize);
    ctx.restore();
  } else if (slot.id === 'slot_ssr_ufo') {
    // Glowing UFO saucer
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.arc(0, -8, r * 0.42, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#E879F9';
    ctx.beginPath();
    ctx.ellipse(0, -5, r * 0.72, r * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4ADE80';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.45, -5);
    ctx.lineTo(r * 0.45, -5);
    ctx.stroke();
  } else if (slot.id === 'slot_ssr_cyber') {
    // Cyber neon bike silhouette
    ctx.strokeStyle = '#22D3EE';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-r * 0.36, -1, r * 0.22, 0, Math.PI * 2);
    ctx.arc(r * 0.36, -1, r * 0.22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#F43F5E';
    ctx.beginPath();
    ctx.moveTo(-r * 0.42, -5);
    ctx.lineTo(0, -14);
    ctx.lineTo(r * 0.46, -6);
    ctx.lineTo(r * 0.15, -1);
    ctx.closePath();
    ctx.fill();
  } else if (slot.id === 'slot_ssr_trail_rainbow' || slot.id === 'slot_trial_rainbow') {
    // Luminous rainbow arcs
    const bands = ['#F43F5E', '#FACC15', '#4ADE80', '#38BDF8'];
    for (let i = 0; i < bands.length; i++) {
      ctx.beginPath();
      ctx.arc(0, 3, r * (0.64 - i * 0.12), Math.PI, 0);
      ctx.strokeStyle = bands[i];
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  } else if (slot.id === 'slot_trial_vfx_flame' || slot.id === 'slot_ssr_vfx_flame' || slot.id === 'slot_ssr_trail_flame') {
    // Stylized flame
    ctx.fillStyle = '#FB923C';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.72);
    ctx.quadraticCurveTo(r * 0.55, -2, 0, r * 0.42);
    ctx.quadraticCurveTo(-r * 0.55, -2, 0, -r * 0.72);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.35);
    ctx.quadraticCurveTo(r * 0.26, 0, 0, r * 0.28);
    ctx.quadraticCurveTo(-r * 0.26, 0, 0, -r * 0.35);
    ctx.fill();
  } else if (slot.type === 'coins') {
    // Shiny gold coin emblem
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, -4, r * 0.56, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#92400E';
    ctx.font = `900 ${Math.round(r * 0.75)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('¥', 0, -3);
  } else {
    // Item badge icon
    ctx.font = `${Math.round(r * 1.08)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(slot.icon, 0, -3);
  }

  // Crisp label below icon
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isSSR ? '#FEF08A' : '#F8FAFC';
  ctx.font = `800 ${Math.max(9.5, Math.round(size * 0.135))}px sans-serif`;
  ctx.fillText(slot.shortLabel, 0, r + 6);

  if (isSSR) {
    ctx.fillStyle = '#FACC15';
    ctx.font = '900 8px sans-serif';
    ctx.fillText('SSR', 0, -r - 2);
  }

  ctx.restore();
}

export class LotteryView {
  constructor() {
    this.time = 0;
    this.phase = 'IDLE'; // IDLE | SPINNING | PAYLINE_WIN | REVEAL_NORMAL | REVEAL_SSR
    this.revealTime = 0;
    this.paylineTimer = 0;

    // 3 vertical reels (each reel is a virtual strip of symbols)
    // reel.pos is in symbol-units (fractional index at the center middle row)
    this.reels = [
      this.createReel(0, 0),
      this.createReel(1, 3),
      this.createReel(2, 6),
    ];

    // Interactive pull lever state (0 = up rest, 1 = fully pulled down)
    this.leverPull = 0;
    this.leverAnimTime = -1;
    this.leverDragging = false;
    this.leverDragStartY = 0;
    this.leverBounds = null;
    this.pendingLeverCallback = null;

    this.wonSlot = null;
    this.wonIndex = 0;
    this.wonOutcomeText = '';
    this.wonIsDuplicate = false;
    this.revealTaunt = null;
    this.tauntSlamDismissed = false;
    this.isSuspenseThirdReel = false;
    this.shakeX = 0;
    this.shakeY = 0;
    this.vibrateBurstStep = 0;
    this.worldSceneRef = null;
    this.screenCenter = { x: 195, y: 380 };

    // Ambient neon dust
    this.ambientDust = [];
    for (let i = 0; i < 30; i++) {
      this.ambientDust.push({
        x: Math.random(),
        y: Math.random(),
        r: 1.5 + Math.random() * 2.6,
        speed: 0.025 + Math.random() * 0.05,
        hue: i % 3 === 0 ? '#38BDF8' : (i % 3 === 1 ? '#F472B6' : '#FACC15'),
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
      bottomSymbolIdx: (initialIndex + 2) % SYMBOL_COUNT,
    };
  }

  isShowing3DShowcase() {
    return this.phase === 'REVEAL_SSR' && this.revealTime >= 0.32;
  }

  getShakeOffset() {
    return { x: this.shakeX, y: this.shakeY };
  }

  // Allow physically dragging down the pull lever on touchscreens
  onTouchStart(x, y, onLeverTrigger) {
    if (this.phase !== 'IDLE' || !this.leverBounds) return false;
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
    // Tap or slight pull on lever also fires spin cleanly!
    if (pulled < 0.72 && cb) {
      cb();
    }
    return true;
  }

  spawnExplosion(cx, cy, count, isSSR) {
    this.particles = [];
    const palette = isSSR
      ? ['#FFD700', '#F472B6', '#22D3EE', '#A855F7', '#FFFFFF', '#4ADE80']
      : ['#FACC15', '#38BDF8', '#F472B6', '#FFFFFF'];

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
        streak: isSSR && i % 3 === 0,
      });
    }
  }

  startSpin(mode, worldScene, screenW, screenH) {
    if (this.phase === 'SPINNING' || this.phase === 'PAYLINE_WIN') return false;

    if (mode === 'free') {
      if (storage.getFreeDrawsRemaining() <= 0) return false;
      storage.recordDrawUsage('free');
    } else if (mode === 'coin') {
      if (storage.getCoinDrawsRemaining() <= 0) return false;
      if (!storage.spendCoins(ECONOMY_CONFIG.COIN_DRAW_COST)) return false;
      storage.recordDrawUsage('coin');
    } else if (mode === 'video') {
      if (storage.getVideoDrawsRemaining() <= 0) return false;
      storage.recordDrawUsage('video');
    } else {
      return false;
    }

    this.wonIndex = pickWeightedSlotIndex();
    this.wonSlot = LOTTERY_SLOTS[this.wonIndex];
    this.revealTaunt = null;
    this.tauntSlamDismissed = false;
    this.phase = 'SPINNING';
    this.leverAnimTime = 0;
    this.worldSceneRef = worldScene;
    this.screenCenter = { x: screenW / 2, y: screenH * 0.44 };

    // Determine final middle-row 3 symbols based on reward tier:
    // - SSR & Rare: 3-of-a-kind matching across the center payline!
    // - Normal: 2 matching winning symbols (col 0 & col 1) + accent symbol on col 2 (or 3 matching for big coins)
    let midSymbols;
    if (this.wonSlot.rarity === 'SSR' || this.wonSlot.rarity === 'rare') {
      midSymbols = [this.wonIndex, this.wonIndex, this.wonIndex];
    } else {
      midSymbols = [this.wonIndex, this.wonIndex, randomOtherIndex(this.wonIndex)];
    }

    this.isSuspenseThirdReel = this.wonSlot.rarity === 'SSR';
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

    audioManager.playSfx('riser', 0.85);
    audioManager.vibrateShort('medium');
    return true;
  }

  getSymbolAtReelStep(reel, stepInt) {
    // At exact targetPos, return our deterministic 3-row landing symbols so the 3x3 grid matches the prize cleanly
    const diff = stepInt - reel.targetPos;
    if (diff === 0) return LOTTERY_SLOTS[reel.targetSymbolIdx];
    if (diff === -1) return LOTTERY_SLOTS[reel.topSymbolIdx];
    if (diff === 1) return LOTTERY_SLOTS[reel.bottomSymbolIdx];
    // Deterministic pseudo-random rolling sequence for spinning frames
    const idx = Math.abs(stepInt * 7 + reel.colIdx * 3) % SYMBOL_COUNT;
    return LOTTERY_SLOTS[idx];
  }

  grantWonReward() {
    const slot = this.wonSlot;
    this.wonIsDuplicate = false;
    // Rare & SSR trigger lucky-draw celebration quotes; normal triggers cyber/gacha roast quotes
    this.revealTaunt = (slot.rarity === 'SSR' || slot.rarity === 'rare')
      ? pickLotteryWinTaunt()
      : pickLotteryTaunt();
    this.tauntSlamDismissed = false;

    if (slot.type === 'coins') {
      storage.addCoins(slot.amount);
      this.wonOutcomeText = `获得 ${slot.amount} 金币`;
    } else if (slot.type === 'item') {
      storage.addItem(slot.itemId, slot.amount);
      const item = getItemById(slot.itemId);
      this.wonOutcomeText = `获得 ${item.name} ×${slot.amount}`;
    } else if (slot.type === 'trial') {
      storage.addTrialTrail(slot.trailId, slot.amount, true);
      const trail = getTrailById(slot.trailId);
      this.wonOutcomeText = `获得「${trail.name}」车辙体验 ×${slot.amount}`;
    } else if (slot.type === 'trial_vfx') {
      storage.addTrialVfx(slot.vfxId, slot.amount, true);
      const vfx = getVfxById(slot.vfxId);
      this.wonOutcomeText = `获得「${vfx.name}」拖尾体验 ×${slot.amount}`;
    } else if (slot.type === 'vehicle') {
      const v = getVehicleById(slot.vehicleId);
      const newlyUnlocked = storage.unlockVehicle(slot.vehicleId);
      if (newlyUnlocked) {
        this.wonOutcomeText = `永久解锁限定载具「${v.name}」！`;
      } else {
        this.wonIsDuplicate = true;
        storage.addCoins(slot.duplicateCoins || 360);
        this.wonOutcomeText = `已拥有「${v.name}」，自动折算 🪙 ${slot.duplicateCoins || 360}`;
      }
      if (this.worldSceneRef) {
        this.worldSceneRef.setShowcaseItem('vehicle', slot.vehicleId);
      }
    } else if (slot.type === 'trail') {
      const t = getTrailById(slot.trailId);
      const newlyUnlocked = storage.unlockTrail(slot.trailId);
      if (newlyUnlocked) {
        this.wonOutcomeText = `永久解锁限定车辙「${t.name}」！`;
      } else {
        this.wonIsDuplicate = true;
        storage.addCoins(slot.duplicateCoins || 320);
        this.wonOutcomeText = `已拥有「${t.name}」，自动折算 🪙 ${slot.duplicateCoins || 320}`;
      }
      if (this.worldSceneRef) {
        this.worldSceneRef.setShowcaseItem('trail', slot.trailId);
      }
    } else if (slot.type === 'vfx') {
      const vfx = getVfxById(slot.vfxId);
      const newlyUnlocked = storage.unlockVfx(slot.vfxId);
      if (newlyUnlocked) {
        this.wonOutcomeText = `永久解锁限定拖尾「${vfx.name}」！`;
      } else {
        this.wonIsDuplicate = true;
        storage.addCoins(slot.duplicateCoins || 300);
        this.wonOutcomeText = `已拥有「${vfx.name}」，自动折算 🪙 ${slot.duplicateCoins || 300}`;
      }
      if (this.worldSceneRef) {
        this.worldSceneRef.setShowcaseItem('vfx', slot.vfxId);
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

    // Pull lever spring animation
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

    if (this.phase === 'SPINNING') {
      let allStopped = true;
      for (let c = 0; c < 3; c++) {
        const reel = this.reels[c];
        if (reel.stopped) continue;
        allStopped = false;
        reel.elapsed += dt;
        const t = Math.min(1, reel.elapsed / reel.duration);

        // Smooth cubic/quartic deceleration with crisp slot overshoot settle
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
            audioManager.duckBgm(0.24);
            audioManager.playSfx('heartbeat', 0.78);
            audioManager.vibrateShort('medium');
          } else if (c === 0 || this.reels[c - 1].stopped) {
            audioManager.playSfx('tick', 0.55);
          }
        }

        if (t >= 1) {
          reel.pos = reel.targetPos;
          reel.stopped = true;
          audioManager.playSfx('click', 0.85);
          audioManager.vibrateShort(c === 2 && this.isSuspenseThirdReel ? 'heavy' : 'light');
        }
      }

      if (allStopped) {
        this.phase = 'PAYLINE_WIN';
        this.paylineTimer = 0;
        this.grantWonReward();
        audioManager.vibrateShort('medium');
      }
    } else if (this.phase === 'PAYLINE_WIN') {
      this.paylineTimer += dt;
      // Show glowing payline flash across 3x3 grid for 0.52s so player sees exact winning match!
      if (this.paylineTimer >= 0.52) {
        this.revealTime = 0;
        this.vibrateBurstStep = 0;
        if (this.wonSlot.rarity === 'SSR') {
          this.phase = 'REVEAL_SSR';
          audioManager.duckBgm(0.15);
          audioManager.playSfx('win_ssr', 0.95);
          audioManager.vibrateLong();
          this.spawnExplosion(this.screenCenter.x, this.screenCenter.y, lowPerf ? 56 : 112, true);
        } else {
          this.phase = 'REVEAL_NORMAL';
          audioManager.restoreBgmVolume();
          audioManager.playSfx('win_normal', 0.85);
          this.spawnExplosion(this.screenCenter.x, this.screenCenter.y, lowPerf ? 20 : 40, false);
        }
      }
    } else if (this.phase === 'REVEAL_SSR') {
      this.revealTime += dt;
      if (this.revealTime >= 0.34 && this.revealTime < 0.95) {
        const intensity = (1 - (this.revealTime - 0.34) / 0.61) * 14;
        this.shakeX = (Math.random() - 0.5) * intensity;
        this.shakeY = (Math.random() - 0.5) * intensity;
        if (this.vibrateBurstStep === 0 && this.revealTime >= 0.35) {
          this.vibrateBurstStep = 1;
          audioManager.vibrateShort('heavy');
        } else if (this.vibrateBurstStep === 1 && this.revealTime >= 0.52) {
          this.vibrateBurstStep = 2;
          audioManager.vibrateShort('medium');
        }
      }
      if (this.revealTime > 2.2) {
        audioManager.restoreBgmVolume();
      }
    } else if (this.phase === 'REVEAL_NORMAL') {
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
    this.phase = 'IDLE';
    this.particles = [];
    this.revealTaunt = null;
    this.tauntSlamDismissed = false;
    audioManager.restoreBgmVolume();
  }

  render(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const safeTop = ui.safeTop || 44;

    const beatPhase = (this.time * 2.1) % 1;
    const beatPulse = Math.pow(1 - beatPhase, 3);

    if (this.phase === 'REVEAL_SSR') {
      this.renderSSRExplosion(ui, actions, beatPulse);
      return;
    }

    // === 1. COSMIC NEON ARCADE BACKGROUND ===
    const bgImg = assetLoader.getImage('ui_lottery_bg');
    if (bgImg) {
      drawCoverImage(ctx, bgImg, w, h);
    } else {
      const bgGrad = ctx.createRadialGradient(w / 2, h * 0.42, 24, w / 2, h * 0.46, h * 0.74);
      bgGrad.addColorStop(0, '#3B0764');
      bgGrad.addColorStop(0.45, '#11092B');
      bgGrad.addColorStop(1, '#050614');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);
    }

    // Beat-synced additive light rays & floating dust
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const rayCx = w / 2;
    const rayCy = h * 0.42;
    const speedBoost = this.phase === 'SPINNING' ? 2.1 : 0.42;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + this.time * speedBoost;
      ctx.beginPath();
      ctx.moveTo(rayCx, rayCy);
      ctx.arc(rayCx, rayCy, Math.max(w, h) * 0.78, a, a + 0.13);
      ctx.closePath();
      ctx.fillStyle = i % 2 === 0
        ? `rgba(236, 72, 153, ${0.05 + beatPulse * 0.06})`
        : `rgba(34, 211, 238, ${0.05 + beatPulse * 0.06})`;
      ctx.fill();
    }
    for (const d of this.ambientDust) {
      ctx.beginPath();
      ctx.arc(d.x * w, d.y * h, d.r * (1 + beatPulse * 0.35), 0, Math.PI * 2);
      ctx.fillStyle = d.hue;
      ctx.globalAlpha = 0.42;
      ctx.fill();
    }
    ctx.restore();

    // === 2. TOP BAR ===
    const busy = this.phase === 'SPINNING' || this.phase === 'PAYLINE_WIN';
    ui.drawButton({
      id: 'lot_back',
      x: 16,
      y: safeTop,
      w: 70,
      h: 34,
      r: 17,
      label: '← 首页',
      bg: 'rgba(15, 23, 42, 0.78)',
      border: 'rgba(56, 189, 248, 0.5)',
      fontSize: 13,
      disabled: busy,
      onClick: () => actions.onBackHome(),
    });

    ui.fillRoundRect(96, safeTop, 114, 34, 17, 'rgba(15, 23, 42, 0.84)');
    ui.strokeRoundRect(96, safeTop, 114, 34, 17, 'rgba(250, 204, 21, 0.65)', 1.2);
    ctx.fillStyle = '#FACC15';
    ctx.font = '700 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🪙 ${storage.state.coins}`, 108, safeTop + 17);

    // Neon Header Plaque (lightweight stroked glow instead of CPU shadowBlur)
    const titleY = safeTop + 62;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const tGrad = ctx.createLinearGradient(w * 0.2, titleY - 14, w * 0.8, titleY + 14);
    tGrad.addColorStop(0, '#FEF08A');
    tGrad.addColorStop(0.5, '#F472B6');
    tGrad.addColorStop(1, '#22D3EE');
    ctx.font = '900 26px sans-serif';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(236, 72, 153, 0.45)';
    ctx.strokeText('⚡ 霓虹幸运拉杆机 ⚡', w / 2, titleY);
    ctx.fillStyle = tGrad;
    ctx.fillText('⚡ 霓虹幸运拉杆机 ⚡', w / 2, titleY);
    ctx.fillStyle = 'rgba(226, 232, 240, 0.85)';
    ctx.font = '600 12px sans-serif';
    ctx.fillText('一拉 3×3 滚动 · 中排连线赢载具、车辙印与拖尾特效', w / 2, titleY + 26);
    ctx.restore();

    // === 3. 3x3 SLOT MACHINE CABINET + RIGHT PULL LEVER ===
    const cabW = Math.min(286, w - 64);
    const cabH = Math.min(286, Math.max(230, h * 0.36));
    const cabX = Math.round((w - cabW - 26) / 2);
    const cabY = titleY + 48;

    this.renderSlotCabinet(ui, cabX, cabY, cabW, cabH, beatPulse, actions);

    // === 4. ACTION BUTTONS BELOW CABINET ===
    const freeLeft = storage.getFreeDrawsRemaining();
    const coinLeft = storage.getCoinDrawsRemaining();
    const videoLeft = storage.getVideoDrawsRemaining();

    const btnY = cabY + cabH + 26;
    const btnW = Math.min(320, w - 36);
    const btnX = (w - btnW) / 2;

    if (freeLeft > 0) {
      ui.drawButton({
        id: 'lot_free',
        x: btnX,
        y: btnY,
        w: btnW,
        h: 54,
        r: 18,
        label: `🎰 每日免费拉杆 (${freeLeft})`,
        sublabel: '点击按钮或下拉右侧拉杆启动',
        bg: '#EC4899',
        bgEnd: '#8B5CF6',
        border: '#FDE047',
        glow: 'rgba(236, 72, 153, 0.65)',
        fontSize: 18,
        disabled: busy,
        onClick: () => actions.onDrawFree(),
      });
    } else {
      ui.drawButton({
        id: 'lot_video',
        x: btnX,
        y: btnY,
        w: btnW,
        h: 54,
        r: 18,
        label: videoLeft > 0 ? `🎬 看视频启动拉杆 (${videoLeft}/${ECONOMY_CONFIG.DAILY_VIDEO_DRAW_LIMIT})` : '今日视频启动次数已用完',
        sublabel: videoLeft > 0 ? '看完视频立得 1 次 3×3 抽取机会' : '明天再来试试手气吧',
        bg: '#D946EF',
        bgEnd: '#06B6D4',
        border: '#F5D0FE',
        glow: 'rgba(34, 211, 238, 0.55)',
        fontSize: 16,
        disabled: busy || videoLeft <= 0,
        onClick: () => actions.onDrawVideo(),
      });
    }

    const canAffordCoin = storage.state.coins >= ECONOMY_CONFIG.COIN_DRAW_COST;
    ui.drawButton({
      id: 'lot_coin',
      x: btnX,
      y: btnY + 64,
      w: btnW,
      h: 46,
      r: 15,
      label: coinLeft > 0
        ? `🪙 ${ECONOMY_CONFIG.COIN_DRAW_COST} 金币启动一次（今日剩 ${coinLeft}/${ECONOMY_CONFIG.DAILY_COIN_DRAW_LIMIT} 次）`
        : '今日金币启动已达上限 (5/5)',
      bg: '#1E293B',
      bgEnd: '#334155',
      border: coinLeft > 0 && canAffordCoin ? '#FACC15' : 'rgba(148,163,184,0.25)',
      textColor: coinLeft > 0 && canAffordCoin ? '#FEF08A' : '#94A3B8',
      fontSize: 13.5,
      disabled: busy || coinLeft <= 0,
      onClick: () => actions.onDrawCoin(),
    });

    if (this.phase === 'REVEAL_NORMAL' && this.wonSlot) {
      this.renderNormalReveal(ui, actions);
    }
  }

  renderSlotCabinet(ui, x, y, w, h, beatPulse, actions) {
    const ctx = ui.ctx;

    // Outer neon aura glow (layered cheap rounded rects instead of 36px CPU shadowBlur)
    ctx.save();
    const auraColor = this.phase === 'PAYLINE_WIN'
      ? 'rgba(250, 204, 21, 0.24)'
      : `rgba(236, 72, 153, ${0.14 + beatPulse * 0.14})`;
    ui.fillRoundRect(x - 7, y - 7, w + 14, h + 14, 29, auraColor);
    ui.fillRoundRect(x - 3, y - 3, w + 6, h + 6, 25, auraColor);
    const frameGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    frameGrad.addColorStop(0, '#1E1B4B');
    frameGrad.addColorStop(0.5, '#0F172A');
    frameGrad.addColorStop(1, '#311042');
    ui.fillRoundRect(x, y, w, h, 22, frameGrad);

    // Metallic neon border
    const borderGrad = ctx.createLinearGradient(x, y, x + w, y + h);
    borderGrad.addColorStop(0, '#FACC15');
    borderGrad.addColorStop(0.5, '#EC4899');
    borderGrad.addColorStop(1, '#22D3EE');
    ui.strokeRoundRect(x, y, w, h, 22, borderGrad, 3.2);

    // Chasing marquee bulbs along top & bottom edges of cabinet
    const chase = Math.floor(this.time * (this.phase === 'SPINNING' ? 20 : 6));
    for (let i = 0; i < 11; i++) {
      const bx = x + 20 + (i / 10) * (w - 40);
      const litTop = (i + chase) % 3 === 0;
      const litBot = (10 - i + chase) % 3 === 0;
      ctx.beginPath();
      ctx.arc(bx, y + 9, litTop ? 3.2 : 2.1, 0, Math.PI * 2);
      ctx.fillStyle = litTop ? (i % 2 === 0 ? '#FEF08A' : '#38BDF8') : 'rgba(148,163,184,0.35)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(bx, y + h - 9, litBot ? 3.2 : 2.1, 0, Math.PI * 2);
      ctx.fillStyle = litBot ? (i % 2 === 0 ? '#F472B6' : '#FEF08A') : 'rgba(148,163,184,0.35)';
      ctx.fill();
    }

    // Inner 3x3 Reel Viewport Window
    const padX = 16;
    const padY = 20;
    const winX = x + padX;
    const winY = y + padY;
    const winW = w - padX * 2;
    const winH = h - padY * 2;
    const colGap = 6;
    const colW = (winW - colGap * 2) / 3;
    const cellH = winH / 3;

    ui.fillRoundRect(winX - 2, winY - 2, winW + 4, winH + 4, 14, '#050816');

    for (let c = 0; c < 3; c++) {
      const reel = this.reels[c];
      const rx = winX + c * (colW + colGap);
      const isSuspenseCol = c === 2 && this.isSuspenseThirdReel && !reel.stopped && this.reels[1].stopped;

      ctx.save();
      ui.roundRectPath(rx, winY, colW, winH, 10);
      ctx.clip();

      // Column background
      ctx.fillStyle = isSuspenseCol ? '#2E1065' : '#0B1120';
      ctx.fillRect(rx, winY, colW, winH);

      // Draw visible symbols (-2 .. +2 relative to reel.pos)
      const baseInt = Math.floor(reel.pos);
      const frac = reel.pos - baseInt;
      const midCenterY = winY + winH / 2;

      for (let offset = -2; offset <= 2; offset++) {
        const stepInt = baseInt + offset;
        const sym = this.getSymbolAtReelStep(reel, stepInt);
        const sy = midCenterY + (offset - frac) * cellH;
        const isMiddleWin = this.phase === 'PAYLINE_WIN' && Math.abs(sy - midCenterY) < cellH * 0.35;
        drawSlotSymbolGraphic(ctx, sym, rx + colW / 2, sy, Math.min(colW, cellH), isMiddleWin);
      }

      // Vertical speed-blur neon streaks while rolling fast
      if (!reel.stopped && (reel.elapsed / reel.duration) < 0.72) {
        ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
        ctx.fillRect(rx + 4, winY, 3, winH);
        ctx.fillRect(rx + colW - 7, winY, 3, winH);
      }

      // Cylindrical glass shadow at top & bottom of drum
      const topShade = ctx.createLinearGradient(rx, winY, rx, winY + cellH * 0.75);
      topShade.addColorStop(0, 'rgba(2, 6, 23, 0.78)');
      topShade.addColorStop(1, 'rgba(2, 6, 23, 0)');
      ctx.fillStyle = topShade;
      ctx.fillRect(rx, winY, colW, cellH * 0.75);

      const botShade = ctx.createLinearGradient(rx, winY + winH - cellH * 0.75, rx, winY + winH);
      botShade.addColorStop(0, 'rgba(2, 6, 23, 0)');
      botShade.addColorStop(1, 'rgba(2, 6, 23, 0.78)');
      ctx.fillStyle = botShade;
      ctx.fillRect(rx, winY + winH - cellH * 0.75, colW, cellH * 0.75);
      ctx.restore();

      // Column glass frame (flashes gold on SSR suspense third reel!)
      ui.strokeRoundRect(
        rx,
        winY,
        colW,
        winH,
        10,
        isSuspenseCol ? (beatPulse > 0.3 ? '#FACC15' : '#EC4899') : 'rgba(56, 189, 248, 0.3)',
        isSuspenseCol ? 2.6 : 1.2
      );
    }

    // === CENTER PAYLINE LASER FRAME (Middle row of 3x3) ===
    const payY = winY + cellH;
    const isWinFlash = this.phase === 'PAYLINE_WIN';
    ctx.save();
    if (isWinFlash) {
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(250, 204, 21, ${0.22 + 0.18 * Math.sin(this.paylineTimer * 30)})`;
      ctx.fillRect(winX, payY, winW, cellH);
    }
    ctx.restore();

    ui.strokeRoundRect(
      winX - 2,
      payY,
      winW + 4,
      cellH,
      10,
      isWinFlash ? '#FEF08A' : 'rgba(250, 204, 21, 0.78)',
      isWinFlash ? 3 : 2
    );

    // Left & Right Payline Pointer Triangles
    const payMidY = payY + cellH / 2;
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(winX + 4, payMidY);
    ctx.lineTo(winX - 10, payMidY - 8);
    ctx.lineTo(winX - 10, payMidY + 8);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(winX + winW - 4, payMidY);
    ctx.lineTo(winX + winW + 10, payMidY - 8);
    ctx.lineTo(winX + winW + 10, payMidY + 8);
    ctx.closePath();
    ctx.fill();

    // === RIGHT-SIDE TACTILE PULL LEVER ===
    const baseW = 14;
    const baseH = 54;
    const baseX = x + w;
    const baseY = y + h * 0.44 - baseH / 2;
    ui.fillRoundRect(baseX - 2, baseY, baseW, baseH, 6, '#334155');
    ui.strokeRoundRect(baseX - 2, baseY, baseW, baseH, 6, '#94A3B8', 1.2);

    const pivotX = baseX + baseW - 2;
    const pivotY = baseY + baseH / 2;
    const armLen = 78;
    // Lever moves from UP (-armLen) down to DOWN (+armLen * 0.85) as leverPull goes 0 -> 1
    const knobX = pivotX + 10;
    const knobY = pivotY - armLen * (1 - this.leverPull * 1.85);

    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(knobX, knobY);
    ctx.stroke();

    // Glowing Red/Gold Pull Knob
    ctx.save();
    ctx.shadowColor = '#F43F5E';
    ctx.shadowBlur = 14 + beatPulse * 6;
    const knobGrad = ctx.createRadialGradient(knobX - 4, knobY - 4, 2, knobX, knobY, 17);
    knobGrad.addColorStop(0, '#FEF08A');
    knobGrad.addColorStop(0.45, '#F43F5E');
    knobGrad.addColorStop(1, '#881337');
    ctx.beginPath();
    ctx.arc(knobX, knobY, 16, 0, Math.PI * 2);
    ctx.fillStyle = knobGrad;
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // Save generous touch hitbox around lever for dragging or tapping
    this.leverBounds = {
      x: baseX - 10,
      y: y + 10,
      w: 58,
      h: h - 20,
    };
    if (this.phase === 'IDLE') {
      ui.registerHit('lot_lever_tap', this.leverBounds.x, this.leverBounds.y, this.leverBounds.w, this.leverBounds.h, () => {
        actions.onPullLever();
      });
    }

    ctx.restore();
  }

  renderNormalReveal(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;

    ctx.fillStyle = 'rgba(5, 8, 22, 0.78)';
    ctx.fillRect(0, 0, w, h);

    this.renderParticles(ctx);

    const isRare = this.wonSlot.rarity === 'rare';
    const hasTaunt = Boolean(this.revealTaunt);

    // Stage 1 (0.0s .. 1.65s): Full-width IN-YOUR-FACE arcade slam before revealing card!
    const slamTotal = 1.65;
    if (hasTaunt && !this.tauntSlamDismissed && this.revealTime < slamTotal) {
      renderTauntSlam(ui, {
        taunt: this.revealTaunt,
        elapsed: this.revealTime,
        mode: isRare ? 'lottery_win' : 'lottery_fail',
        centerY: h * 0.46,
        holdDuration: 1.35,
        exitDuration: 0.30,
        dismissed: this.tauntSlamDismissed,
        hitId: 'lot_normal_slam_dismiss',
        fullScreenTapDismiss: true,
        onDismiss: () => {
          this.tauntSlamDismissed = true;
        },
      });
      return;
    }

    // Stage 2: Reward card pops in cleanly with a larger, bold 15px quote callout
    const cardElapsed = this.tauntSlamDismissed ? 0.3 : Math.max(0, this.revealTime - slamTotal);
    const pop = Math.min(1, cardElapsed / 0.24);
    const scale = 0.78 + 0.22 * (1 - Math.pow(1 - pop, 3));
    const cardW = Math.min(316, w - 32);
    const cardH = hasTaunt ? 318 : 252;

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(scale, scale);
    ctx.translate(-w / 2, -h / 2);

    const cx = (w - cardW) / 2;
    const cy = (h - cardH) / 2;
    ui.fillRoundRect(cx, cy, cardW, cardH, 22, '#0F172A');
    ui.strokeRoundRect(cx, cy, cardW, cardH, 22, this.wonSlot.accent, 2.4);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = this.wonSlot.accent;
    ctx.font = '800 16px sans-serif';
    ctx.fillText(isRare ? '✨ 三连稀有好礼 ✨' : '🎉 恭喜获得', w / 2, cy + 30);

    drawSlotSymbolGraphic(ctx, this.wonSlot, w / 2, cy + 98, 92, true);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 17px sans-serif';
    ctx.fillText(this.wonOutcomeText, w / 2, cy + 160);

    if (hasTaunt) {
      const boxX = cx + 14;
      const boxY = cy + 178;
      const boxW = cardW - 28;
      const boxH = 62;
      ui.fillRoundRect(
        boxX,
        boxY,
        boxW,
        boxH,
        14,
        isRare ? 'rgba(66, 32, 6, 0.88)' : 'rgba(54, 14, 76, 0.88)'
      );
      ui.strokeRoundRect(
        boxX,
        boxY,
        boxW,
        boxH,
        14,
        isRare ? 'rgba(250, 204, 21, 0.88)' : 'rgba(236, 72, 153, 0.78)',
        1.6
      );

      ctx.font = '800 15px sans-serif';
      const lines = wrapTextLines(ctx, `${isRare ? '👑 ' : '🎰 '}${this.revealTaunt.text}`, boxW - 22, 2);
      ctx.fillStyle = isRare ? '#FEF08A' : '#FFFFFF';
      if (lines.length === 1) {
        ctx.fillText(lines[0], w / 2, boxY + boxH / 2);
      } else {
        ctx.fillText(lines[0], w / 2, boxY + 21);
        ctx.fillText(lines[1], w / 2, boxY + 43);
      }
    }
    ctx.restore();

    const btnY = (h - cardH) / 2 + cardH - 58;
    ui.drawButton({
      id: 'lot_normal_ok',
      x: w / 2 - 90,
      y: btnY,
      w: 180,
      h: 44,
      r: 22,
      label: '开心收下',
      bg: '#2563EB',
      bgEnd: '#06B6D4',
      border: '#BAE6FD',
      fontSize: 16,
      onClick: () => {
        this.closeReveal();
        actions.onRevealClosed();
      },
    });
  }

  renderSSRExplosion(ui, actions, beatPulse) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const t = this.revealTime;

    if (t < 0.35) {
      ctx.fillStyle = 'rgba(4, 3, 18, 0.96)';
      ctx.fillRect(0, 0, w, h);
      const u = t / 0.35;
      const orbR = Math.max(8, (1 - u) * 140);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const flareImg = assetLoader.getImage('ui_ssr_flare', 'particle_glow_orb');
      if (flareImg) {
        const s = orbR * 3.8;
        ctx.translate(w / 2, h / 2);
        ctx.rotate(t * 4.2);
        ctx.drawImage(flareImg, -s / 2, -s / 2, s, s);
      } else {
        const g = ctx.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, orbR * 2.2);
        g.addColorStop(0, '#FFFFFF');
        g.addColorStop(0.35, '#FACC15');
        g.addColorStop(0.7, '#A855F7');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, orbR * 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    const dropT = t - 0.35;

    const topScrim = ctx.createLinearGradient(0, 0, 0, h * 0.34);
    topScrim.addColorStop(0, 'rgba(6, 4, 24, 0.94)');
    topScrim.addColorStop(1, 'rgba(6, 4, 24, 0)');
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, w, h * 0.34);

    const botScrim = ctx.createLinearGradient(0, h * 0.66, 0, h);
    botScrim.addColorStop(0, 'rgba(6, 4, 24, 0)');
    botScrim.addColorStop(0.4, 'rgba(6, 4, 24, 0.88)');
    botScrim.addColorStop(1, 'rgba(6, 4, 24, 0.98)');
    ctx.fillStyle = botScrim;
    ctx.fillRect(0, h * 0.66, w, h * 0.34);

    // Twin Golden & Purple Vertical Energy Pillars (AI texture if present, else gradient fallback)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pillarW = Math.min(260, w * 0.68) * (0.85 + beatPulse * 0.25);
    const pillarImg = assetLoader.getImage('ui_light_pillar');
    if (pillarImg) {
      ctx.globalAlpha = 0.78 + beatPulse * 0.22;
      ctx.drawImage(pillarImg, w / 2 - pillarW * 0.65, 0, pillarW * 1.3, h);
      ctx.globalAlpha = 1;
    } else {
      const pGrad = ctx.createLinearGradient(w / 2 - pillarW / 2, 0, w / 2 + pillarW / 2, 0);
      pGrad.addColorStop(0, 'rgba(168, 85, 247, 0)');
      pGrad.addColorStop(0.28, 'rgba(168, 85, 247, 0.34)');
      pGrad.addColorStop(0.5, 'rgba(254, 240, 138, 0.52)');
      pGrad.addColorStop(0.72, 'rgba(34, 211, 238, 0.34)');
      pGrad.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = pGrad;
      ctx.fillRect(w / 2 - pillarW / 2, 0, pillarW, h);
    }

    // Rotating SSR Flare behind center 3D showcase
    const ssrFlareImg = assetLoader.getImage('ui_ssr_flare');
    if (ssrFlareImg) {
      ctx.save();
      ctx.translate(w / 2, h * 0.5);
      ctx.rotate(this.time * 0.65);
      const flareS = Math.min(w, h) * (0.82 + beatPulse * 0.14);
      ctx.globalAlpha = 0.52;
      ctx.drawImage(ssrFlareImg, -flareS / 2, -flareS / 2, flareS, flareS);
      ctx.restore();
    }

    if (dropT < 0.75) {
      const su = dropT / 0.75;
      const shockImg = assetLoader.getImage('ui_shockwave_ring', 'world_showcase_holo');
      if (shockImg) {
        const ringS = (60 + su * w * 1.9);
        ctx.save();
        ctx.globalAlpha = (1 - su) * 0.92;
        ctx.translate(w / 2, h * 0.5);
        ctx.rotate(su * 1.8);
        ctx.drawImage(shockImg, -ringS / 2, -ringS / 2, ringS, ringS);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(w / 2, h * 0.5, 30 + su * w * 0.95, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(254, 240, 138, ${(1 - su) * 0.9})`;
        ctx.lineWidth = 10 * (1 - su) + 2;
        ctx.stroke();
      }
    }
    ctx.restore();

    this.renderParticles(ctx);

    if (dropT < 0.28) {
      ctx.fillStyle = `rgba(255, 252, 230, ${(1 - dropT / 0.28) * 0.85})`;
      ctx.fillRect(0, 0, w, h);
    }

    const slam = Math.min(1, dropT / 0.22);
    const slamScale = 1.65 - 0.65 * slam;
    ctx.save();
    ctx.translate(w / 2, (ui.safeTop || 44) + 72);
    ctx.scale(slamScale, slamScale);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = '#FFD700';
    ctx.shadowBlur = 24;
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 32px sans-serif';
    ctx.fillText('★ 三连 SSR 超级大奖 ★', 0, 0);
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#F472B6';
    ctx.font = '800 18px sans-serif';
    ctx.fillText(this.wonSlot.label, 0, 36);
    ctx.restore();

    // Lucky-draw SSR celebration quote: docked bold pill after the giant slam finishes
    const ssrSlamElapsed = dropT - 0.12;
    const ssrSlamActive = Boolean(
      this.revealTaunt &&
      !this.tauntSlamDismissed &&
      ssrSlamElapsed >= 0 &&
      ssrSlamElapsed < 1.95
    );
    if (this.revealTaunt && !ssrSlamActive && dropT >= 0.12) {
      const pillW = Math.min(324, w - 28);
      const pillX = (w - pillW) / 2;
      const pillY = (ui.safeTop || 44) + 126;
      ctx.save();
      ctx.font = '800 15px sans-serif';
      const lines = wrapTextLines(ctx, `👑 ${this.revealTaunt.text}`, pillW - 24, 2);
      const pillH = lines.length > 1 ? 52 : 36;
      ui.fillRoundRect(pillX, pillY, pillW, pillH, 14, 'rgba(46, 16, 101, 0.88)');
      ui.strokeRoundRect(pillX, pillY, pillW, pillH, 14, 'rgba(250, 204, 21, 0.88)', 1.6);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FEF08A';
      if (lines.length === 1) {
        ctx.fillText(lines[0], w / 2, pillY + pillH / 2);
      } else {
        ctx.fillText(lines[0], w / 2, pillY + 17);
        ctx.fillText(lines[1], w / 2, pillY + 36);
      }
      ctx.restore();
    }

    const safeBot = ui.safeBottom || 18;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '700 15px sans-serif';
    ctx.fillText(this.wonOutcomeText, w / 2, h - safeBot - 150);

    const btnW = Math.min(310, w - 40);
    const btnX = (w - btnW) / 2;

    if (!this.wonIsDuplicate) {
      ui.drawButton({
        id: 'ssr_equip',
        x: btnX,
        y: h - safeBot - 128,
        w: btnW,
        h: 52,
        r: 18,
        label: '⚡ 立即装备上场',
        bg: '#F59E0B',
        bgEnd: '#EC4899',
        border: '#FEF08A',
        glow: 'rgba(250, 204, 21, 0.7)',
        fontSize: 18,
        onClick: () => {
          if (this.wonSlot.type === 'vehicle') storage.equipVehicle(this.wonSlot.vehicleId);
          if (this.wonSlot.type === 'trail') storage.equipTrail(this.wonSlot.trailId);
          if (this.wonSlot.type === 'vfx') storage.equipVfx(this.wonSlot.vfxId);
          this.closeReveal();
          actions.onSSREquipped(this.wonSlot.label);
        },
      });
    }

    const rowY = h - safeBot - 62;
    const halfW = (btnW - 12) / 2;
    ui.drawButton({
      id: 'ssr_share',
      x: btnX,
      y: rowY,
      w: halfW,
      h: 46,
      r: 14,
      label: '🔥 炫耀给好友',
      bg: '#7C3AED',
      border: '#DDD6FE',
      fontSize: 15,
      onClick: () => actions.onShareSSR(this.wonSlot.label),
    });

    ui.drawButton({
      id: 'ssr_continue',
      x: btnX + halfW + 12,
      y: rowY,
      w: halfW,
      h: 46,
      r: 14,
      label: '继续拉杆',
      bg: '#1E293B',
      border: 'rgba(148,163,184,0.4)',
      fontSize: 15,
      onClick: () => {
        this.closeReveal();
        actions.onRevealClosed();
      },
    });

    // Giant IN-YOUR-FACE golden SSR slam across the screen center (tappable to dismiss early)
    if (ssrSlamActive) {
      renderTauntSlam(ui, {
        taunt: this.revealTaunt,
        elapsed: ssrSlamElapsed,
        mode: 'lottery_win',
        centerY: h * 0.46,
        holdDuration: 1.62,
        exitDuration: 0.33,
        dismissed: this.tauntSlamDismissed,
        hitId: 'lot_ssr_slam_dismiss',
        onDismiss: () => {
          this.tauntSlamDismissed = true;
        },
      });
    }
  }

  renderParticles(ctx) {
    const sparkSprite = assetLoader.getImage('particle_star_spark', 'particle_glow_orb');
    const runeSprite = assetLoader.getImage('particle_cyber_rune');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.globalAlpha = alpha;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      if (sparkSprite && !p.streak) {
        const img = (runeSprite && i % 5 === 0) ? runeSprite : sparkSprite;
        const s = p.size * 3.1;
        ctx.drawImage(img, -s / 2, -s / 2, s, s);
      } else {
        ctx.fillStyle = p.color;
        if (p.streak) {
          ctx.fillRect(-p.size * 1.8, -1.5, p.size * 3.6, 3);
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        }
      }
      ctx.restore();
    }
    ctx.restore();
  }
}
