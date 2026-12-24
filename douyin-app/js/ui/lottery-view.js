import { ECONOMY_CONFIG, LOTTERY_PITY_CONFIG } from '../config/game-config.js';
import { LOTTERY_SLOTS, getItemById, getTrailById, getVehicleById, getVfxById } from '../config/assets-catalog.js';
import { pickLotteryTaunt, pickLotteryWinTaunt } from '../config/taunts.js';
import { renderTauntSlam } from './taunt-slam.js';
import { PIXEL_PALETTE as P } from './ui-renderer.js';
import { storage } from '../core/storage.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';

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

const FLAGSHIP_SSR_IDS = new Set([
  'slot_ssr_ufo',
  'slot_ssr_cyber',
  'slot_ssr_trail_rainbow',
  'slot_ssr_vfx_flame',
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
  for (let i = 0; i < LOTTERY_SLOTS.length; i++) {
    const s = LOTTERY_SLOTS[i];
    if (s.rarity !== 'SSR') continue;
    const mult = preferFlagship && FLAGSHIP_SSR_IDS.has(s.id) ? 2.2 : 1.0;
    const entry = { index: i, weight: s.weight * mult };
    allSSR.push(entry);
    if (!storage.isLotterySlotOwned(s)) {
      unownedSSR.push(entry);
    }
  }
  // Always prioritize unowned SSRs so players never hit duplicate conversion on a milestone/pity pull
  return pickFromWeightedEntries(unownedSSR.length > 0 ? unownedSSR : allSSR);
}

// 4-stage Onboarding + Long-term Soft/Hard Pity Selector
function pickWeightedSlotIndex() {
  const stats = storage.state.stats || {};
  const drawNum = stats.totalDraws || 1; // already incremented by recordDrawUsage()
  const drawsSinceSSR = stats.drawsSinceLastSSR || 0;
  const onboardingDone = Boolean(stats.onboardingSSRGranted);

  // Stage 1 (Draw #1 — Warmup): Guaranteed high-value usable reward (200 coins / trial / utility item)
  if (drawNum === LOTTERY_PITY_CONFIG.ONBOARDING_WARMUP_DRAW && !onboardingDone) {
    const warmupWeights = {
      slot_coins_lg: 30,
      slot_trial_rainbow: 22,
      slot_trial_vfx_flame: 22,
      slot_item_drone: 9,
      slot_item_radar: 9,
      slot_item_shield: 8,
    };
    const entries = [];
    for (let i = 0; i < LOTTERY_SLOTS.length; i++) {
      const w = warmupWeights[LOTTERY_SLOTS[i].id];
      if (w > 0) entries.push({ index: i, weight: w });
    }
    if (entries.length > 0) return pickFromWeightedEntries(entries);
  }

  // Stage 2 (Draws #2..4 — Buildup): Positive usable pool (items + trials + moderate coins), holding SSR for hook
  if (drawNum > LOTTERY_PITY_CONFIG.ONBOARDING_WARMUP_DRAW && drawNum < LOTTERY_PITY_CONFIG.ONBOARDING_HOOK_DRAW && !onboardingDone) {
    const entries = [];
    for (let i = 0; i < LOTTERY_SLOTS.length; i++) {
      const s = LOTTERY_SLOTS[i];
      if (s.rarity === 'SSR') continue;
      // Slightly trim 60-coin filler during buildup so early pulls feel rewarding
      const w = s.id === 'slot_coins_sm' ? 14 : s.weight;
      entries.push({ index: i, weight: w });
    }
    if (entries.length > 0) return pickFromWeightedEntries(entries);
  }

  // Stage 3 (Draw #5 — Onboarding Hook): Guaranteed unowned SSR prioritizing flagship vehicle/trail/vfx
  if (drawNum === LOTTERY_PITY_CONFIG.ONBOARDING_HOOK_DRAW && !onboardingDone) {
    return pickGuaranteedSSRIndex(true);
  }

  // Stage 4 (Normal + Long-term Soft/Hard Pity)
  const nextMissCount = drawsSinceSSR + 1;
  if (nextMissCount >= LOTTERY_PITY_CONFIG.HARD_PITY_MAX) {
    return pickGuaranteedSSRIndex(false);
  }

  // Soft pity ramp from draw 30..39 since last SSR (hard pity guarantees unowned SSR at draw 40)
  const softSteps = Math.max(0, nextMissCount - LOTTERY_PITY_CONFIG.SOFT_PITY_START + 1);
  const ssrBoostTotal = softSteps * LOTTERY_PITY_CONFIG.SOFT_PITY_STEP_WEIGHT;

  let unownedSSRWeight = 0;
  let allSSRWeight = 0;
  for (const s of LOTTERY_SLOTS) {
    if (s.rarity === 'SSR') {
      allSSRWeight += s.weight;
      if (!storage.isLotterySlotOwned(s)) unownedSSRWeight += s.weight;
    }
  }

  const entries = [];
  for (let i = 0; i < LOTTERY_SLOTS.length; i++) {
    const s = LOTTERY_SLOTS[i];
    let w = s.weight;
    if (ssrBoostTotal > 0 && s.rarity === 'SSR') {
      const isUnowned = !storage.isLotterySlotOwned(s);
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

// Crisp 16-bit retro pixel badge renderer for the 3x3 slot reels
function drawSlotSymbolGraphic(ctx, slot, cx, cy, size, highlight = false) {
  const r = size * 0.34;
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));

  const isSSR = slot.rarity === 'SSR';
  const boxS = Math.round(r * 1.9);
  const bx = -Math.round(boxS / 2);
  const by = -Math.round(boxS / 2) - 5;

  // CC0 Pocket Panels Oak Cream icon frame (gold selected for SSR / payline highlight)
  const frameImg = assetLoader.getImage(isSSR || highlight ? 'px_icon_frame_sel' : 'px_icon_frame');
  if (frameImg) {
    ctx.drawImage(frameImg, bx, by, boxS, boxS);
  } else {
    ctx.fillStyle = P.ink;
    ctx.fillRect(bx + 2, by + 3, boxS, boxS);
    ctx.fillStyle = isSSR ? P.goldBright : (highlight ? P.goldLight : P.creamAlt);
    ctx.fillRect(bx, by, boxS, boxS);
    ctx.strokeStyle = isSSR ? P.redDark : P.ink;
    ctx.lineWidth = isSSR || highlight ? 2.4 : 1.8;
    ctx.strokeRect(bx, by, boxS, boxS);
  }

  const customIcon = assetLoader.getImage(getSlotIconAssetKey(slot));
  if (customIcon) {
    const pad = 4;
    ctx.drawImage(customIcon, bx + pad, by + pad, boxS - pad * 2, boxS - pad * 2);
  } else if (slot.type === 'coins') {
    ctx.fillStyle = P.goldBright;
    ctx.fillRect(bx + 8, by + 8, boxS - 16, boxS - 16);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(bx + 8, by + 8, boxS - 16, boxS - 16);
    ctx.fillStyle = P.ink;
    ctx.font = `900 ${Math.round(r * 0.78)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('¥', 0, -4);
  } else {
    ctx.font = `${Math.round(r * 1.08)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(slot.icon, 0, -4);
  }

  // Crisp dark-ink label below badge (high contrast on cream reel drum!)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isSSR ? P.redDark : P.ink;
  ctx.font = `900 ${Math.max(9.5, Math.round(size * 0.135))}px sans-serif`;
  ctx.fillText(slot.shortLabel, 0, r + 6);

  if (isSSR) {
    ctx.fillStyle = P.red;
    ctx.fillRect(-15, by - 7, 30, 12);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1.4;
    ctx.strokeRect(-15, by - 7, 30, 12);
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 8px sans-serif';
    ctx.fillText('SSR', 0, by - 0.5);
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
    storage.recordLotteryOutcome(this.wonSlot.rarity === 'SSR');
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
      this.pendingCoinBurstAmount = slot.amount;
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
        const dup = slot.duplicateCoins || 200;
        storage.addCoins(dup);
        this.pendingCoinBurstAmount = dup;
        this.wonOutcomeText = `已拥有「${v.name}」，折算 ${dup} 金币`;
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
        const dup = slot.duplicateCoins || 180;
        storage.addCoins(dup);
        this.pendingCoinBurstAmount = dup;
        this.wonOutcomeText = `已拥有「${t.name}」，折算 ${dup} 金币`;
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
        const dup = slot.duplicateCoins || 160;
        storage.addCoins(dup);
        this.pendingCoinBurstAmount = dup;
        this.wonOutcomeText = `已拥有「${vfx.name}」，折算 ${dup} 金币`;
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

    // === 1. CLASSIC 16-BIT RETRO ARCADE CARNIVAL BACKGROUND (pixel art JPG + dynamic spin rays) ===
    const bgImg = assetLoader.getImage('px_bg_lottery_retro');
    if (bgImg && bgImg.width > 0 && bgImg.height > 0) {
      drawCoverImage(ctx, bgImg, w, h);
      if (this.phase === 'SPINNING') {
        ctx.save();
        const rayCx = w / 2;
        const rayCy = h * 0.42;
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2 + this.time * 1.8;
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
      ctx.fillStyle = '#7F1D1D';
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      const rayCx = w / 2;
      const rayCy = h * 0.42;
      const speedBoost = this.phase === 'SPINNING' ? 1.6 : 0.28;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + this.time * speedBoost;
        ctx.beginPath();
        ctx.moveTo(rayCx, rayCy);
        ctx.arc(rayCx, rayCy, Math.max(w, h) * 0.82, a, a + 0.24);
        ctx.closePath();
        ctx.fillStyle = i % 2 === 0
          ? `rgba(180, 83, 9, ${0.42 + beatPulse * 0.1})`
          : `rgba(153, 27, 27, ${0.55 + beatPulse * 0.08})`;
        ctx.fill();
      }
      ctx.restore();
    }

    for (const d of this.ambientDust) {
      const sz = Math.max(4, Math.round(d.r * 2.2));
      ctx.fillStyle = d.hue === '#38BDF8' ? '#FEF08A' : (d.hue === '#F472B6' ? '#FB923C' : '#FACC15');
      ctx.globalAlpha = 0.52;
      ctx.fillRect(Math.round(d.x * w), Math.round(d.y * h), sz, sz);
    }
    ctx.globalAlpha = 1;

    // === 2. TOP BAR & RETRO ARCADE MARQUEE TITLE ===
    const busy = this.phase === 'SPINNING' || this.phase === 'PAYLINE_WIN';
    ui.drawButton({
      id: 'lot_back',
      x: 16,
      y: safeTop,
      w: 70,
      h: 34,
      label: '← 首页',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 13,
      disabled: busy,
      onClick: () => actions.onBackHome(),
    });

    ui.drawCoinPill(96, safeTop, 114, 34, storage.state.coins);

    // Classic Retro Arcade Marquee Plaque
    const titleY = safeTop + 62;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 22px sans-serif';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = 6;
    ctx.fillStyle = P.ink;
    ctx.fillText('★ 跑了个圈 · 幸运拉杆机 ★', w / 2 + 2, titleY + 3, w - 24);
    ctx.strokeStyle = P.ink;
    ctx.strokeText('★ 跑了个圈 · 幸运拉杆机 ★', w / 2, titleY, w - 24);
    ctx.fillStyle = P.goldBright;
    ctx.fillText('★ 跑了个圈 · 幸运拉杆机 ★', w / 2, titleY, w - 24);
    ctx.restore();

    // === 3. 3x3 RETRO SLOT CABINET + RIGHT PULL LEVER ===
    const cabSize = Math.min(312, w - 52, Math.max(250, Math.round(h * 0.39)));
    const cabW = cabSize;
    const cabH = cabSize;
    const cabX = Math.round((w - cabW - 22) / 2);
    const cabY = titleY + 30;

    this.renderSlotCabinet(ui, cabX, cabY, cabW, cabH, beatPulse, actions);

    // === 4. ACTION BUTTONS BELOW CABINET ===
    const freeLeft = storage.getFreeDrawsRemaining();
    const coinLeft = storage.getCoinDrawsRemaining();
    const videoLeft = storage.getVideoDrawsRemaining();

    const btnY = cabY + cabH + 24;
    const btnW = Math.min(320, w - 36);
    const btnX = (w - btnW) / 2;

    if (freeLeft > 0) {
      ui.drawButton({
        id: 'lot_free',
        x: btnX,
        y: btnY,
        w: btnW,
        h: 52,
        label: `每日免费拉杆 (${freeLeft})`,
        bg: P.orange,
        textColor: '#FFFFFF',
        glow: true,
        fontSize: 17.5,
        disabled: busy,
        onClick: () => actions.onDrawFree(),
      });
    } else {
      ui.drawButton({
        id: 'lot_video',
        x: btnX,
        y: btnY,
        w: btnW,
        h: 52,
        label: videoLeft > 0 ? `看视频拉杆 (${videoLeft}/${ECONOMY_CONFIG.DAILY_VIDEO_DRAW_LIMIT})` : '今日视频次数已用完',
        bg: P.orange,
        textColor: '#FFFFFF',
        glow: true,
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
      label: coinLeft > 0
        ? `🪙 ${ECONOMY_CONFIG.COIN_DRAW_COST} 金币启动一次（今日剩 ${coinLeft}/${ECONOMY_CONFIG.DAILY_COIN_DRAW_LIMIT} 次）`
        : '今日金币启动已达上限 (5/5)',
      bg: coinLeft > 0 && canAffordCoin ? P.cream : P.creamDark,
      border: coinLeft > 0 && canAffordCoin ? P.gold : P.ink,
      textColor: coinLeft > 0 && canAffordCoin ? P.ink : P.inkMuted,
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
    const cabinetImg = assetLoader.getImage('px_slot_cabinet');

    ctx.save();
    let winX;
    let winY;
    let winW;
    let winH;

    if (cabinetImg) {
      // Exact transparent inner window measured from slot_cabinet_frame.png (X: 0.172..0.824, Y: 0.176..0.824)
      winX = Math.round(x + w * 0.168);
      winY = Math.round(y + h * 0.172);
      winW = Math.round(w * 0.664);
      winH = Math.round(h * 0.656);
    } else {
      ui.drawPixelPanel(x, y, w, h, {
        fill: '#B91C1C',
        border: P.ink,
        accent: this.phase === 'PAYLINE_WIN' ? P.goldBright : P.gold,
        shadow: 6,
      });

      const chase = Math.floor(this.time * (this.phase === 'SPINNING' ? 20 : 6));
      for (let i = 0; i < 11; i++) {
        const bx = Math.round(x + 18 + (i / 10) * (w - 36));
        const litTop = (i + chase) % 3 === 0;
        const litBot = (10 - i + chase) % 3 === 0;
        ctx.fillStyle = P.ink;
        ctx.fillRect(bx - 4, y + 6, 8, 8);
        ctx.fillStyle = litTop ? '#FEF08A' : '#78350F';
        ctx.fillRect(bx - 3, y + 7, 6, 6);

        ctx.fillStyle = P.ink;
        ctx.fillRect(bx - 4, y + h - 14, 8, 8);
        ctx.fillStyle = litBot ? '#FEF08A' : '#78350F';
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

    ctx.fillStyle = P.ink;
    ctx.fillRect(winX - 3, winY - 3, winW + 6, winH + 6);

    for (let c = 0; c < 3; c++) {
      const reel = this.reels[c];
      const rx = winX + c * (colW + colGap);
      const isSuspenseCol = c === 2 && this.isSuspenseThirdReel && !reel.stopped && this.reels[1].stopped;

      ctx.save();
      ctx.fillStyle = isSuspenseCol ? P.goldLight : P.cream;
      ctx.fillRect(rx, winY, colW, winH);

      const baseInt = Math.floor(reel.pos);
      const frac = reel.pos - baseInt;
      const midCenterY = winY + winH / 2;

      for (let offset = -2; offset <= 2; offset++) {
        const stepInt = baseInt + offset;
        const sym = this.getSymbolAtReelStep(reel, stepInt);
        const sy = midCenterY + (offset - frac) * cellH;
        if (sy < winY + cellH * 0.2 || sy > winY + winH - cellH * 0.2) continue;
        const isMiddleWin = this.phase === 'PAYLINE_WIN' && Math.abs(sy - midCenterY) < cellH * 0.35;
        drawSlotSymbolGraphic(ctx, sym, rx + colW / 2, sy, Math.min(colW, cellH), isMiddleWin);
      }

      if (!reel.stopped && (reel.elapsed / reel.duration) < 0.72) {
        ctx.fillStyle = 'rgba(245, 158, 11, 0.22)';
        ctx.fillRect(rx + 4, winY, 4, winH);
        ctx.fillRect(rx + colW - 8, winY, 4, winH);
      }

      const topShade = ctx.createLinearGradient(rx, winY, rx, winY + cellH * 0.65);
      topShade.addColorStop(0, 'rgba(42, 26, 16, 0.34)');
      topShade.addColorStop(1, 'rgba(42, 26, 16, 0)');
      ctx.fillStyle = topShade;
      ctx.fillRect(rx, winY, colW, cellH * 0.65);

      const botShade = ctx.createLinearGradient(rx, winY + winH - cellH * 0.65, rx, winY + winH);
      botShade.addColorStop(0, 'rgba(42, 26, 16, 0)');
      botShade.addColorStop(1, 'rgba(42, 26, 16, 0.34)');
      ctx.fillStyle = botShade;
      ctx.fillRect(rx, winY + winH - cellH * 0.65, colW, cellH * 0.65);
      ctx.restore();

      ctx.strokeStyle = isSuspenseCol ? (beatPulse > 0.3 ? P.goldBright : P.red) : P.ink;
      ctx.lineWidth = isSuspenseCol ? 3 : 2;
      ctx.strokeRect(rx, winY, colW, winH);
    }

    const payY = winY + cellH;
    const isWinFlash = this.phase === 'PAYLINE_WIN';
    if (isWinFlash) {
      ctx.fillStyle = `rgba(250, 204, 21, ${0.24 + 0.16 * Math.sin(this.paylineTimer * 30)})`;
      ctx.fillRect(winX, payY, winW, cellH);
    }

    ctx.strokeStyle = isWinFlash ? '#FEF08A' : P.gold;
    ctx.lineWidth = isWinFlash ? 3.5 : 2.5;
    ctx.strokeRect(winX - 2, payY, winW + 4, cellH);

    // Draw ornate crimson-gold pixel cabinet bezel cleanly OVER the reels!
    if (cabinetImg) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(cabinetImg, x, y, w, h);
    }

    const payMidY = payY + cellH / 2;
    ctx.fillStyle = P.goldBright;
    ctx.strokeStyle = P.ink;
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

    // === 16-BIT PIXEL ART PULL LEVER (brass mount + chrome shaft + glossy ruby knob) ===
    const mountW = 24;
    const mountH = 56;
    const baseX = x + w - (cabinetImg ? 18 : 2);
    const baseY = Math.round(y + h * 0.48 - mountH / 2);

    const mountImg = assetLoader.getImage('px_slot_lever_mount');
    const knobImg = assetLoader.getImage('px_slot_lever_knob');
    ctx.imageSmoothingEnabled = false;

    if (mountImg) {
      ctx.drawImage(mountImg, Math.round(baseX), baseY, mountW, mountH);
    } else {
      ui.drawPixelPanel(baseX, baseY, mountW, mountH, { fill: P.wood, shadow: 3, bevel: false });
    }

    // Track socket center moves vertically inside dark slot groove as player pulls lever!
    const slotX = Math.round(baseX + mountW * 0.52);
    const slotY = Math.round(baseY + 14 + this.leverPull * (mountH - 28));
    const armOutX = Math.round(baseX + mountW + 10);
    const armLen = 72;
    const knobX = armOutX;
    const knobY = Math.round(slotY - armLen * (1 - this.leverPull * 1.9));

    // Pixel-stepped horizontal hinge + vertical metallic chrome shaft with #2a1b14 outline
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 10;
    ctx.lineCap = 'square';
    ctx.lineJoin = 'miter';
    ctx.beginPath();
    ctx.moveTo(slotX, slotY);
    ctx.lineTo(armOutX, slotY);
    ctx.lineTo(knobX, knobY);
    ctx.stroke();

    ctx.strokeStyle = '#D6C7B2';
    ctx.lineWidth = 6;
    ctx.stroke();

    ctx.strokeStyle = '#FFF8E7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(slotX + 1, slotY - 1);
    ctx.lineTo(armOutX - 1, slotY - 1);
    ctx.lineTo(knobX - 1, knobY);
    ctx.stroke();

    // Glossy 16-bit ruby-red arcade ball knob + golden ferrule collar
    const kw = 30;
    const kh = 33;
    if (knobImg) {
      ctx.drawImage(knobImg, Math.round(knobX - kw / 2), Math.round(knobY - kh + 6), kw, kh);
    } else {
      const kr = 14;
      ctx.fillStyle = P.ink;
      ctx.fillRect(Math.round(knobX - kr), Math.round(knobY - kr + 2), kr * 2, kr * 2);
      ctx.fillStyle = P.red;
      ctx.fillRect(Math.round(knobX - kr + 2), Math.round(knobY - kr + 2), kr * 2 - 4, kr * 2 - 4);
      ctx.fillStyle = P.goldBright;
      ctx.fillRect(Math.round(knobX - kr + 5), Math.round(knobY - kr + 5), 6, 6);
    }

    // Subtle animated pixel "下拉" cue beneath knob when IDLE
    if (this.phase === 'IDLE' && !this.leverDragging) {
      const bob = Math.round(Math.sin(this.time * 5) * 3);
      const tagX = Math.round(knobX - 16);
      const tagY = Math.round(knobY + 12 + bob);
      ctx.fillStyle = P.ink;
      ctx.fillRect(tagX, tagY, 32, 16);
      ctx.fillStyle = P.goldBright;
      ctx.fillRect(tagX + 2, tagY + 2, 28, 12);
      ctx.fillStyle = P.ink;
      ctx.font = '900 9.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('▼拉', knobX, tagY + 8);
    }

    this.leverBounds = {
      x: baseX - 10,
      y: y + 10,
      w: 62,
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

    ctx.fillStyle = 'rgba(42, 26, 16, 0.72)';
    ctx.fillRect(0, 0, w, h);

    this.renderParticles(ctx);

    const isRare = this.wonSlot.rarity === 'rare';
    const hasTaunt = Boolean(this.revealTaunt);

    // Stage 1 (0.0s .. 1.65s): Full-width IN-YOUR-FACE retro pixel arcade slam!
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

    // Stage 2: Unified warm retro parchment reward popup (card + icon + text + button animate together as one!)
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
      fill: isRare ? P.goldLight : P.cream,
      shadow: 6,
      variant: isRare ? 'gold' : 'ornate',
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isRare ? P.redDark : P.woodLight;
    ctx.font = '900 16px sans-serif';
    ctx.fillText(isRare ? '★ 三连稀有好礼 ★' : '恭喜获得', w / 2, cy + 30);

    drawSlotSymbolGraphic(ctx, this.wonSlot, w / 2, cy + 98, 92, true);

    ctx.fillStyle = P.ink;
    ctx.font = '900 17px sans-serif';
    ctx.fillText(this.wonOutcomeText, w / 2, cy + 162);

    // Draw button inside the exact same transform so card & button pop in together as one piece
    ui.drawButton({
      id: 'lot_normal_ok',
      x: btnX,
      y: btnY,
      w: btnW,
      h: btnH,
      label: '开心收下',
      bg: P.orange,
      bgEnd: '#C2410C',
      fontSize: 16,
      onClick: null,
    });
    ctx.restore();

    ui.registerHit('lot_normal_ok', btnX, btnY, btnW, btnH, () => {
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
      ctx.fillStyle = '#7F1D1D';
      ctx.fillRect(0, 0, w, h);
      const u = t / 0.35;
      const boxS = Math.max(16, Math.round((1 - u) * 200));
      ctx.fillStyle = P.goldBright;
      ctx.fillRect(Math.round(w / 2 - boxS / 2), Math.round(h / 2 - boxS / 2), boxS, boxS);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 4;
      ctx.strokeRect(Math.round(w / 2 - boxS / 2), Math.round(h / 2 - boxS / 2), boxS, boxS);
      return;
    }

    const dropT = t - 0.35;

    ctx.save();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + this.time * 0.7;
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
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 28px sans-serif';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = 6;
    ctx.fillStyle = P.ink;
    ctx.fillText('★ 三连 SSR 超级大奖 ★', 3, 4);
    ctx.strokeStyle = P.ink;
    ctx.strokeText('★ 三连 SSR 超级大奖 ★', 0, 0);
    ctx.fillStyle = P.goldBright;
    ctx.fillText('★ 三连 SSR 超级大奖 ★', 0, 0);

    ui.drawPixelPanel(-118, 22, 236, 30, { fill: P.redDark, accent: P.goldBright, shadow: 3, bevel: false });
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 15px sans-serif';
    ctx.fillText(this.wonSlot.label, 0, 37);
    ctx.restore();

    const ssrSlamElapsed = dropT - 0.12;
    const ssrSlamActive = Boolean(
      this.revealTaunt &&
      !this.tauntSlamDismissed &&
      ssrSlamElapsed >= 0 &&
      ssrSlamElapsed < 1.95
    );

    const safeBot = ui.safeBottom || 18;
    const cardW = Math.min(328, w - 28);
    const cardX = (w - cardW) / 2;
    const cardH = this.wonIsDuplicate ? 104 : 162;
    const cardY = h - safeBot - cardH - 6;
    ui.drawPixelPanel(cardX, cardY, cardW, cardH, { fill: P.goldLight, accent: P.gold, shadow: 5, variant: 'gold' });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.ink;
    ctx.font = '800 14px sans-serif';
    ctx.fillText(this.wonOutcomeText, w / 2, cardY + 24);

    const btnW = cardW - 28;
    const btnX = cardX + 14;

    if (!this.wonIsDuplicate) {
      ui.drawButton({
        id: 'ssr_equip',
        x: btnX,
        y: cardY + 44,
        w: btnW,
        h: 48,
        label: '立即装备上场',
        bg: P.orange,
        bgEnd: '#C2410C',
        border: '#FEF08A',
        glow: true,
        fontSize: 16.5,
        onClick: () => {
          if (this.wonSlot.type === 'vehicle') storage.equipVehicle(this.wonSlot.vehicleId);
          if (this.wonSlot.type === 'trail') storage.equipTrail(this.wonSlot.trailId);
          if (this.wonSlot.type === 'vfx') storage.equipVfx(this.wonSlot.vfxId);
          this.closeReveal();
          actions.onSSREquipped(this.wonSlot.label);
        },
      });
    }

    const rowY = cardY + cardH - 56;
    const halfW = (btnW - 10) / 2;
    ui.drawButton({
      id: 'ssr_share',
      x: btnX,
      y: rowY,
      w: halfW,
      h: 44,
      label: '炫耀给好友',
      bg: P.green,
      bgEnd: P.greenDark,
      fontSize: 14.5,
      onClick: () => actions.onShareSSR(this.wonSlot.label),
    });

    ui.drawButton({
      id: 'ssr_continue',
      x: btnX + halfW + 10,
      y: rowY,
      w: halfW,
      h: 44,
      label: '继续拉杆',
      bg: P.creamAlt,
      textColor: P.ink,
      fontSize: 14.5,
      onClick: () => {
        this.closeReveal();
        actions.onRevealClosed();
      },
    });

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
    const retroColors = [P.goldBright, P.orange, P.red, P.green, P.sky, P.cream];
    ctx.save();
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const alpha = Math.max(0, 1 - p.life / p.maxLife);
      const sz = Math.max(4, Math.round(p.size * 1.45));
      const px = Math.round(p.x - sz / 2);
      const py = Math.round(p.y - sz / 2);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = P.ink;
      ctx.fillRect(px - 1, py - 1, sz + 2, sz + 2);
      ctx.fillStyle = retroColors[i % retroColors.length];
      ctx.fillRect(px, py, sz, sz);
    }
    ctx.restore();
  }
}
