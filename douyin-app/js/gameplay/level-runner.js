import { ECONOMY_CONFIG, GAME_STATES, PHYSICS, SCORE_RANKS, SCORING_CONFIG } from '../config/game-config.js';
import { LOTTERY_SLOTS, TRIAL_DROP_POOL, TRIAL_VFX_DROP_POOL, getItemById, getTrailById, getVehicleById, getVfxById } from '../config/assets-catalog.js';
import { MYSTERY_EVENTS, pickMysteryEvent, pickSupplyItemId, rollStarJackpotBounty } from '../config/mystery-events.js';
import { pickLevelFailTaunt, pickLevelWinTaunt } from '../config/taunts.js';
import { getLevelById } from '../config/levels.js';
import { getLandmarkCollisionRadius } from '../scene3d/landmarks.js';
import { computePathLength, evaluateRun } from '../core/scoring.js';
import { storage } from '../core/storage.js';
import { audioManager } from '../core/audio-manager.js';
import { adManager } from '../core/ad-manager.js';
import { SwipeSteeringController } from './controller.js';

function createInkBlobs() {
  return [
    { nx: 0.48 + (Math.random() - 0.5) * 0.14, ny: 0.36 + (Math.random() - 0.5) * 0.08, scale: 0.62, rot: Math.random() * Math.PI * 2, delay: 0 },
    { nx: 0.24 + (Math.random() - 0.5) * 0.10, ny: 0.52 + (Math.random() - 0.5) * 0.10, scale: 0.48, rot: Math.random() * Math.PI * 2, delay: 0.05 },
    { nx: 0.74 + (Math.random() - 0.5) * 0.10, ny: 0.50 + (Math.random() - 0.5) * 0.10, scale: 0.52, rot: Math.random() * Math.PI * 2, delay: 0.09 },
    { nx: 0.52 + (Math.random() - 0.5) * 0.16, ny: 0.64 + (Math.random() - 0.5) * 0.08, scale: 0.44, rot: Math.random() * Math.PI * 2, delay: 0.13 },
  ];
}

export class LevelRunner {
  constructor(worldScene, screenWidth) {
    this.world = worldScene;
    this.controller = new SwipeSteeringController(screenWidth);

    this.level = getLevelById(1);
    this.state = GAME_STATES.PREVIEW;
    this.stateTime = 0;
    this.totalTime = 0;

    this.carPos = { x: 0, z: 0 };
    this.heading = 0;
    this.targetLength = 80;
    this.traveledDist = 0;
    this.distSinceLastSample = 0;
    this.distSinceLastVibrate = 0;
    this.playerPoints = [];

    // Per-run power-ups & state
    this.equippedGhostGuide = false;
    this.equippedWideWheel = false;
    this.equippedShield = false;
    this.shieldActive = false;
    this.radarPulseTimer = 0;
    this.doubleCoinsActive = false;
    this.mysteryBonusCoins = 0;

    // Mystery box roulette (pauses world!) & active event effects & landmark bump physics
    this.roulette = null; // { elapsed, spinDuration, duration, targetEvent, displayIdx, tickStep, locked }
    this.eventBanner = null; // { title, subtitle, accent, bg, icon, iconKey, timer, maxTimer }
    this.bumpCooldown = 0;
    this.bumpShakeTimer = 0;
    this.effects = {
      ink: null,    // { timer, maxTimer, blobs }
      banana: null, // { timer, maxTimer, spinDir, deflectRad }
      poison: null, // { timer, maxTimer }
      chili: null,  // { timer, maxTimer }
      ice: null,    // { timer, maxTimer }
    };

    this.peeksUsed = 0;
    this.peekTimer = 0;
    this.peekIsDrone = false;
    this.peekFromPose = null;

    // 3-Heart vehicle HP state
    this.maxHp = 3;
    this.hp = 3;
    this.invulnTimer = 0;
    this.hpHurtFlash = 0;
    this.crashedOut = false;
    this.lastCountdownBeat = 0;

    // Multi-stage Relay, Black Hole pull feedback & Star-Gated Temporary Bounty
    this.relayStageIndex = 0;
    this.relayStageCount = 1;
    this.relayStageScores = [];
    this.blackHolePull = 0;
    this.pendingBounty = null; // { tier, kind, id, name, shortName, iconKey, requiredStars, claimed, missed, resultText }

    // Trial trail/vfx & post-level outcome
    this.activeTrailInfo = { trailId: 'sand_orange', isTrial: false, remaining: 0 };
    this.activeVfxInfo = { vfxId: 'vfx_dust', isTrial: false, remaining: 0 };
    this.trialTriggeredThisLevel = null; // { kind: 'trail' | 'vfx', id }
    this.droppedTrial = null; // { kind: 'trail' | 'vfx', id }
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
    if (this.level && this.level.mode === 'relay' && Array.isArray(this.level.stages) && this.level.stages.length > 0) {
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
    this.state = GAME_STATES.PREVIEW;
    this.stateTime = 0;

    this.carPos = { x: active.startPoint.x, z: active.startPoint.z };
    this.heading = active.startHeading;
    this.targetLength = Math.max(10, computePathLength(active.points));
    this.traveledDist = 0;
    this.distSinceLastSample = 0;
    this.distSinceLastVibrate = 0;
    this.playerPoints = [{ x: this.carPos.x, z: this.carPos.z }];

    this.peeksUsed = 0;
    this.peekTimer = 0;
    this.peekIsDrone = false;

    this.world.loadLevel(this.level, {
      vehicleId: storage.state.equippedVehicle,
      trailId: this.activeTrailInfo.trailId,
      vfxId: this.activeVfxInfo.vfxId,
      wideWheel: this.equippedWideWheel,
      ghostPoints: this.relayStageIndex === 0 ? this.ghostPoints : null,
      stage: active,
    });
  }

  startLevel(levelId, options = {}) {
    this.level = getLevelById(levelId);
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
    this.relayStageCount = (this.level.mode === 'relay' && Array.isArray(this.level.stages))
      ? this.level.stages.length
      : 1;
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

    this.activeTrailInfo = storage.getEffectiveTrailId();
    this.activeVfxInfo = storage.getEffectiveVfxId();
    if (this.activeTrailInfo.isTrial) {
      this.trialTriggeredThisLevel = { kind: 'trail', id: this.activeTrailInfo.trailId };
    } else if (this.activeVfxInfo.isTrial) {
      this.trialTriggeredThisLevel = { kind: 'vfx', id: this.activeVfxInfo.vfxId };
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
    return Boolean(this.state === GAME_STATES.PLAYING && this.roulette);
  }

  getBumpShakeOffset() {
    if (this.bumpShakeTimer <= 0) return { x: 0, y: 0 };
    const u = this.bumpShakeTimer / 0.24;
    const amp = 8.5 * u * u;
    return {
      x: Math.round(Math.sin(this.totalTime * 110) * amp),
      y: Math.round(Math.cos(this.totalTime * 135) * amp * 0.8),
    };
  }

  damagePlayer(title, subtitle, iconKey = 'px_heart_empty', blockableByShield = false) {
    if (this.invulnTimer > 0) return false;
    if (blockableByShield && this.shieldActive) {
      this.shieldActive = false;
      this.invulnTimer = 0.85;
      audioManager.playSfx('win_normal', 0.88);
      audioManager.vibrateShort('medium');
      this.showEventBanner({
        title: '护盾挡下危险！',
        subtitle: '已免疫本次红心扣除',
        accent: '#34D399',
        bg: 'rgba(6, 78, 59, 0.94)',
        icon: '',
        iconKey: 'icon_item_shield',
        duration: 1.7,
      });
      return false;
    }

    this.hp = Math.max(0, this.hp - 1);
    this.invulnTimer = 1.15;
    this.hpHurtFlash = 0.55;
    this.bumpCooldown = 0.42;
    this.bumpShakeTimer = 0.28;
    audioManager.playSfx('fail', 0.68);
    audioManager.vibrateShort('heavy');

    if (this.hp <= 0) {
      this.crashedOut = true;
      this.playerPoints.push({ x: this.carPos.x, z: this.carPos.z });
      this.world.playerTrail.pushPoint(this.carPos.x, this.carPos.z, this.totalTime, this.heading, true);
      this.enterTransitionOut();
      return true;
    }

    this.showEventBanner({
      title,
      subtitle: subtitle || `剩余生命 ${this.hp}/${this.maxHp}`,
      accent: '#EA580C',
      bg: 'rgba(154, 52, 18, 0.92)',
      icon: '',
      iconKey,
      duration: 1.4,
    });
    return true;
  }

  resolveLandmarkCollisions() {
    const active = this.getActiveStage();
    const pool = active && active.landmarksPool;
    if (!pool || pool.length === 0) return false;

    const carR = PHYSICS.CAR_COLLISION_RADIUS || 1.05;
    let bumped = false;

    for (let i = 0; i < pool.length; i++) {
      const lm = pool[i];
      const minDist = carR + getLandmarkCollisionRadius(lm.type, lm.scale || 1);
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
        const side = (fx * t1x + fz * t1z) >= 0 ? 1 : -1;
        const outX = t1x * side * 0.88 + nx * 0.48;
        const outZ = t1z * side * 0.88 + nz * 0.48;
        this.heading = Math.atan2(outX, outZ);
      }
      bumped = true;
    }

    if (bumped) {
      this.damagePlayer('撞到障碍！生命 -1', `剩余生命 ${Math.max(0, this.hp - 1)}/${this.maxHp}`, 'px_heart_empty', false);
    }
    return bumped;
  }

  hasActiveVisualEffect() {
    return Boolean(
      this.roulette ||
      this.eventBanner ||
      this.hpHurtFlash > 0 ||
      this.invulnTimer > 0 ||
      this.radarPulseTimer > 0 ||
      this.blackHolePull > 0.05 ||
      this.effects.ink ||
      this.effects.banana ||
      this.effects.poison ||
      this.effects.chili ||
      this.effects.ice
    );
  }

  togglePregameItem(itemId) {
    if (this.state !== GAME_STATES.PREVIEW) return false;
    if (itemId === 'ghostGuide') {
      if (this.equippedGhostGuide) {
        this.equippedGhostGuide = false;
        return true;
      }
      if ((storage.state.items.ghostGuide || 0) > 0) {
        this.equippedGhostGuide = true;
        return true;
      }
    }
    if (itemId === 'wideWheel') {
      if (this.equippedWideWheel) {
        this.equippedWideWheel = false;
        return true;
      }
      if ((storage.state.items.wideWheel || 0) > 0) {
        this.equippedWideWheel = true;
        return true;
      }
    }
    if (itemId === 'shield') {
      if (this.equippedShield) {
        this.equippedShield = false;
        return true;
      }
      if ((storage.state.items.shield || 0) > 0) {
        this.equippedShield = true;
        return true;
      }
    }
    return false;
  }

  launchNow() {
    if (this.state !== GAME_STATES.PREVIEW) return;
    if (this.equippedGhostGuide) {
      if (!storage.consumeItem('ghostGuide')) this.equippedGhostGuide = false;
    }
    if (this.equippedWideWheel) {
      if (!storage.consumeItem('wideWheel')) {
        this.equippedWideWheel = false;
      } else {
        this.world.playerTrail.setTrailStyle(this.activeTrailInfo.trailId, 1.26, this.activeVfxInfo.vfxId);
      }
    }
    if (this.equippedShield) {
      if (!storage.consumeItem('shield')) {
        this.equippedShield = false;
      } else {
        this.shieldActive = true;
      }
    }

    this.state = GAME_STATES.TRANSITION_IN;
    this.stateTime = 0;
    this.transitionFromPose = this.world.getTopDownPose(this.getActiveStage());
    this.transitionToPose = this.world.getChasePose(this.carPos, this.heading);
    audioManager.playSfx('go', 0.92);
    audioManager.vibrateShort('medium');
  }

  triggerFreePeek() {
    if (this.state !== GAME_STATES.PLAYING || this.peekTimer > 0) return false;
    const limit = this.level.difficulty.peekLimit || 0;
    if (this.peeksUsed >= limit) return false;
    this.peeksUsed += 1;
    this.peekIsDrone = false;
    this.peekTimer = SCORING_CONFIG.PEEK_DURATION;
    this.peekFromPose = this.world.getChasePose(this.carPos, this.heading);
    audioManager.playSfx('click', 0.7);
    return true;
  }

  triggerDronePeek() {
    if (this.state !== GAME_STATES.PLAYING || this.peekTimer > 0) return false;
    if (!storage.consumeItem('drone')) return false;
    this.peekIsDrone = true;
    this.peekTimer = SCORING_CONFIG.DRONE_PEEK_DURATION;
    this.peekFromPose = this.world.getChasePose(this.carPos, this.heading);
    audioManager.playSfx('win_normal', 0.6);
    return true;
  }

  // New in-game item: Radar Pulse reveals preset track in-place for 1.85s (no camera cut, no penalty)
  triggerRadarPulse() {
    if (this.state !== GAME_STATES.PLAYING || this.radarPulseTimer > 0) return false;
    if (!storage.consumeItem('radarPulse')) return false;
    this.radarPulseTimer = 1.85;
    audioManager.playSfx('win_normal', 0.75);
    audioManager.vibrateShort('medium');
    this.showEventBanner({
      title: '透视脉冲启动！',
      subtitle: '标准路线原地显形 1.8 秒',
      accent: '#22D3EE',
      bg: 'rgba(8, 51, 68, 0.90)',
      icon: '',
      iconKey: 'icon_item_radarPulse',
      duration: 1.7,
    });
    return true;
  }

  // New in-game item: Activate Shield mid-run to block the next Mystery Box penalty
  triggerShieldItem() {
    if (this.state !== GAME_STATES.PLAYING || this.shieldActive) return false;
    if (!storage.consumeItem('shield')) return false;
    this.shieldActive = true;
    audioManager.playSfx('win_normal', 0.72);
    audioManager.vibrateShort('light');
    this.showEventBanner({
      title: '护盾容错已开启！',
      subtitle: '自动抵消下一次问号箱惩罚',
      accent: '#FACC15',
      bg: 'rgba(6, 78, 59, 0.90)',
      icon: '',
      iconKey: 'icon_item_shield',
      duration: 1.7,
    });
    return true;
  }

  showEventBanner({ title, subtitle, accent, bg, icon, iconKey, duration = 2.0 }) {
    this.eventBanner = {
      title,
      subtitle,
      accent: accent || '#FACC15',
      bg: bg || 'rgba(15, 23, 42, 0.92)',
      icon: icon || '',
      iconKey: iconKey || null,
      timer: duration,
      maxTimer: duration,
    };
  }

  startMysteryRoulette() {
    const hasControlPenalty = Boolean(
      this.effects.banana || this.effects.poison || this.effects.ice
    );
    const eventCount = storage.recordMysteryEventTrigger();
    const targetEvent = pickMysteryEvent({
      levelId: this.level.levelId,
      hasActiveControlPenalty: hasControlPenalty,
      hasDoubleCoins: this.doubleCoinsActive,
      hasPendingBounty: Boolean(this.pendingBounty),
      eventCount,
    });

    // Freeze steering & world immediately until roulette finishes & locks result!
    this.controller.reset();
    this.roulette = {
      elapsed: 0,
      spinDuration: 0.88,
      duration: 1.24,
      targetEvent,
      displayIdx: Math.floor(Math.random() * MYSTERY_EVENTS.length),
      tickStep: -1,
      locked: false,
    };
    audioManager.playSfx('tick', 0.75);
    audioManager.vibrateShort('medium');
  }

  applyMysteryEvent(ev) {
    if (!ev) return;

    // Record discovery for the Pokédex-style Event Codex (rewards & penalties; trials record exact card below)
    if (ev.id !== 'trial_trail') {
      storage.recordDiscoveredEvent(ev.id);
    }

    // Protective Shield negates ANY Mystery Box penalty automatically!
    if (ev.kind === 'penalty' && this.shieldActive) {
      this.shieldActive = false;
      audioManager.playSfx('win_normal', 0.88);
      audioManager.vibrateShort('heavy');
      this.showEventBanner({
        title: '护盾抵消惩罚！',
        subtitle: `完美挡下【${ev.name}】`,
        accent: '#34D399',
        bg: 'rgba(6, 78, 59, 0.94)',
        icon: '',
        iconKey: 'icon_item_shield',
        duration: 2.1,
      });
      return;
    }

    if (ev.id === 'star_jackpot') {
      const rolled = rollStarJackpotBounty(storage.state);
      this.pendingBounty = {
        ...rolled,
        claimed: false,
        missed: false,
        resultText: '',
      };
      const starReqStr = '★'.repeat(rolled.requiredStars);
      audioManager.playSfx('win_ssr', 0.95);
      audioManager.vibrateLong();
      this.showEventBanner({
        title: `悬赏大奖：${rolled.shortName}`,
        subtitle: `临时锁定！需本关 ${starReqStr} 通关即可带走`,
        accent: '#FACC15',
        bg: ev.bg,
        icon: '',
        iconKey: rolled.iconKey,
        duration: 2.8,
      });
    } else if (ev.id === 'ssr_permanent') {
      const ssrSlots = LOTTERY_SLOTS.filter((s) => s.rarity === 'SSR');
      const unowned = ssrSlots.filter((s) => !storage.isLotterySlotOwned(s));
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

      audioManager.playSfx('win_ssr', 0.95);
      audioManager.vibrateLong();

      if (unowned.length === 0) {
        const dupCoins = picked.duplicateCoins || 180;
        storage.addCoins(dupCoins);
        this.mysteryBonusCoins += dupCoins;
        this.showEventBanner({
          title: `满图鉴 SSR 折算 +${dupCoins}`,
          subtitle: '已拥有全部限定，自动折算金币！',
          accent: '#FACC15',
          bg: ev.bg,
          icon: '',
          iconKey: 'icon_coin_lg',
          duration: 2.5,
        });
      } else if (picked.type === 'vehicle') {
        const vSpec = getVehicleById(picked.vehicleId);
        storage.unlockVehicle(picked.vehicleId);
        storage.equipVehicle(picked.vehicleId);
        this.world.setVehicle(picked.vehicleId);
        if (this.world.vehicleMesh) {
          this.world.vehicleMesh.position.set(this.carPos.x, 0, this.carPos.z);
          this.world.vehicleMesh.rotation.set(0, this.heading, 0);
        }
        this.showEventBanner({
          title: `永久解锁「${vSpec.name}」`,
          subtitle: '限定 SSR 载具已永久入库并换装！',
          accent: '#FACC15',
          bg: ev.bg,
          icon: '',
          iconKey: `icon_vehicle_${picked.vehicleId}`,
          duration: 2.6,
        });
      } else if (picked.type === 'trail') {
        const tSpec = getTrailById(picked.trailId);
        storage.unlockTrail(picked.trailId);
        storage.equipTrail(picked.trailId);
        this.activeTrailInfo = { trailId: picked.trailId, isTrial: false, remaining: 0 };
        const trailW = this.equippedWideWheel ? 1.26 : 1.12;
        this.world.playerTrail.setTrailStyle(picked.trailId, trailW, this.activeVfxInfo.vfxId);
        this.showEventBanner({
          title: `永久解锁「${tSpec.name}」`,
          subtitle: '限定 SSR 车辙印已永久入库并换装！',
          accent: '#FACC15',
          bg: ev.bg,
          icon: '',
          iconKey: `icon_trail_${picked.trailId}`,
          duration: 2.6,
        });
      } else if (picked.type === 'vfx') {
        const vfxSpec = getVfxById(picked.vfxId);
        storage.unlockVfx(picked.vfxId);
        storage.equipVfx(picked.vfxId);
        this.activeVfxInfo = { vfxId: picked.vfxId, isTrial: false, remaining: 0 };
        this.world.playerTrail.setVfxStyle(picked.vfxId);
        this.showEventBanner({
          title: `永久解锁「${vfxSpec.name}」`,
          subtitle: '限定 SSR 拖尾已永久入库并换装！',
          accent: '#FACC15',
          bg: ev.bg,
          icon: '',
          iconKey: vfxSpec.particleKey,
          duration: 2.6,
        });
      }
    } else if (ev.id === 'coin_burst') {
      const pool = ECONOMY_CONFIG.COIN_BURST_POOL || [30, 40, 50, 60, 70];
      const amount = pool[Math.floor(Math.random() * pool.length)];
      storage.addCoins(amount);
      this.mysteryBonusCoins += amount;
      audioManager.playSfx('win_normal', 0.85);
      audioManager.vibrateShort('medium');
      this.showEventBanner({
        title: `${ev.name} +${amount}`,
        subtitle: '意外之财已存入钱包！',
        accent: ev.accent,
        bg: ev.bg,
        icon: '',
        iconKey: ev.iconKey,
        duration: 2.0,
      });
    } else if (ev.id === 'trial_trail') {
      const unownedVfx = TRIAL_VFX_DROP_POOL.filter((id) => !storage.state.ownedVfx.includes(id));
      const unownedTrails = TRIAL_DROP_POOL.filter((id) => !storage.state.ownedTrails.includes(id));
      const vfxPool = unownedVfx.length > 0 ? unownedVfx : TRIAL_VFX_DROP_POOL;
      const trailPool = unownedTrails.length > 0 ? unownedTrails : TRIAL_DROP_POOL;
      const giveVfx = unownedVfx.length > 0 && unownedTrails.length === 0
        ? true
        : (unownedTrails.length > 0 && unownedVfx.length === 0 ? false : Math.random() < 0.5);
      if (giveVfx) {
        const dropId = vfxPool[Math.floor(Math.random() * vfxPool.length)];
        const vSpec = getVfxById(dropId);
        storage.recordDiscoveredEvent(`trial_vfx:${dropId}`);
        storage.addTrialVfx(dropId, 1, true);
        this.activeVfxInfo = { vfxId: dropId, isTrial: true, remaining: storage.state.trialVfx[dropId] || 1 };
        this.trialTriggeredThisLevel = { kind: 'vfx', id: dropId };
        this.world.playerTrail.setVfxStyle(dropId);
        audioManager.playSfx('win_ssr', 0.8);
        audioManager.vibrateShort('medium');
        this.showEventBanner({
          title: `${vSpec.name}`,
          subtitle: '限定拖尾特效体验卡已原地换装！',
          accent: ev.accent,
          bg: ev.bg,
          icon: '',
          iconKey: vSpec.particleKey,
          duration: 2.2,
        });
      } else {
        const dropId = trailPool[Math.floor(Math.random() * trailPool.length)];
        const tSpec = getTrailById(dropId);
        storage.recordDiscoveredEvent(`trial_trail:${dropId}`);
        storage.addTrialTrail(dropId, 1, true);
        this.activeTrailInfo = { trailId: dropId, isTrial: true, remaining: storage.state.trialTrails[dropId] || 1 };
        this.trialTriggeredThisLevel = { kind: 'trail', id: dropId };
        const trailW = this.equippedWideWheel ? 1.26 : 1.12;
        this.world.playerTrail.setTrailStyle(dropId, trailW, this.activeVfxInfo.vfxId);
        audioManager.playSfx('win_ssr', 0.8);
        audioManager.vibrateShort('medium');
        this.showEventBanner({
          title: `${tSpec.name}`,
          subtitle: '限定车辙印体验卡已原地换装！',
          accent: ev.accent,
          bg: ev.bg,
          icon: '',
          iconKey: `icon_trail_${dropId}`,
          duration: 2.2,
        });
      }
    } else if (ev.id === 'item_supply') {
      const itemId = pickSupplyItemId();
      const item = getItemById(itemId);
      storage.addItem(itemId, 1);
      audioManager.playSfx('win_normal', 0.82);
      audioManager.vibrateShort('medium');
      this.showEventBanner({
        title: `获得「${item.name}」×1`,
        subtitle: item.usage === 'ingame' || itemId === 'shield' ? '下方道具栏可随时使用！' : '已放入背包，下局战前可用',
        accent: item.accent || ev.accent,
        bg: ev.bg,
        icon: '',
        iconKey: `icon_item_${itemId}`,
        duration: 2.2,
      });
    } else if (ev.id === 'double_coins') {
      this.doubleCoinsActive = true;
      audioManager.playSfx('win_normal', 0.88);
      audioManager.vibrateShort('medium');
      this.showEventBanner({
        title: '本局金币 ×2！',
        subtitle: '稳住冲线，结算收益翻倍！',
        accent: ev.accent,
        bg: ev.bg,
        icon: '',
        iconKey: ev.iconKey,
        duration: 2.1,
      });
    } else if (ev.id === 'ink_splat') {
      this.effects.ink = { timer: ev.duration, maxTimer: ev.duration, blobs: createInkBlobs() };
      audioManager.playSfx('fail', 0.78);
      audioManager.vibrateShort('heavy');
      this.showEventBanner({
        title: '墨汁糊脸！',
        subtitle: '视线受阻 2.9 秒，凭感觉开！',
        accent: ev.accent,
        bg: ev.bg,
        icon: '',
        iconKey: ev.iconKey,
        duration: 1.9,
      });
    } else if (ev.id === 'banana_spin') {
      const dir = Math.random() < 0.5 ? 1 : -1;
      // Forced direction deviation of 52°..82° while doing a comical 360° chassis spin
      const deflectRad = (0.9 + Math.random() * 0.52) * dir;
      this.effects.banana = {
        timer: ev.duration,
        maxTimer: ev.duration,
        spinDir: dir,
        deflectRad,
      };
      audioManager.playSfx('fail', 0.82);
      audioManager.vibrateShort('heavy');
      this.showEventBanner({
        title: '踩到香蕉皮！',
        subtitle: '车尾失控甩偏，快掰正方向！',
        accent: ev.accent,
        bg: ev.bg,
        icon: '',
        iconKey: ev.iconKey,
        duration: 2.0,
      });
    } else if (ev.id === 'poison_mushroom') {
      this.effects.poison = { timer: ev.duration, maxTimer: ev.duration };
      audioManager.playSfx('fail', 0.8);
      audioManager.vibrateShort('heavy');
      this.showEventBanner({
        title: '毒蘑菇致幻！',
        subtitle: '左右操作反转 3.2 秒！小心反打！',
        accent: ev.accent,
        bg: ev.bg,
        icon: '',
        iconKey: ev.iconKey,
        duration: 2.0,
      });
    } else if (ev.id === 'chili_boost') {
      this.effects.chili = { timer: ev.duration, maxTimer: ev.duration };
      audioManager.playSfx('go', 0.9);
      audioManager.vibrateShort('heavy');
      this.showEventBanner({
        title: '辣椒暴走加速！',
        subtitle: '车速飙升 1.65×！抓紧方向盘！',
        accent: ev.accent,
        bg: ev.bg,
        icon: '',
        iconKey: ev.iconKey,
        duration: 1.9,
      });
    } else if (ev.id === 'ice_drift') {
      this.effects.ice = { timer: ev.duration, maxTimer: ev.duration };
      audioManager.playSfx('fail', 0.72);
      audioManager.vibrateShort('medium');
      this.showEventBanner({
        title: '冰冻惯性打滑！',
        subtitle: '转弯带滑溜惯性 3.5 秒，提前收方向！',
        accent: ev.accent,
        bg: ev.bg,
        icon: '',
        iconKey: ev.iconKey,
        duration: 2.1,
      });
    }
  }

  finishManually() {
    if (this.state !== GAME_STATES.PLAYING) return;
    this.enterTransitionOut();
  }

  enterTransitionOut() {
    this.state = GAME_STATES.TRANSITION_OUT;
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
      look: this.world.camLook.clone(),
    };
    this.transitionToPose = this.world.getResultTopDownPose(this.getActiveStage(), this.playerPoints);
  }

  settlePendingBounty(evalRes) {
    if (!this.pendingBounty) return;
    const b = this.pendingBounty;
    const starStr = '★'.repeat(b.requiredStars);
    if (evalRes.passed && evalRes.stars >= b.requiredStars) {
      b.claimed = true;
      b.missed = false;
      if (b.kind === 'vehicle') {
        if (storage.state.ownedVehicles.includes(b.id)) {
          const c = b.duplicateCoins || 200;
          storage.addCoins(c);
          b.resultText = `悬赏达成！已拥有「${b.shortName}」折算 +${c} 金币`;
        } else {
          storage.unlockVehicle(b.id);
          storage.equipVehicle(b.id);
          b.resultText = `悬赏达成 (${starStr})！永久解锁载具「${b.shortName}」`;
        }
      } else if (b.kind === 'trail') {
        if (storage.state.ownedTrails.includes(b.id)) {
          const c = b.duplicateCoins || 180;
          storage.addCoins(c);
          b.resultText = `悬赏达成！已拥有「${b.shortName}」折算 +${c} 金币`;
        } else {
          storage.unlockTrail(b.id);
          storage.equipTrail(b.id);
          b.resultText = `悬赏达成 (${starStr})！永久解锁车辙「${b.shortName}」`;
        }
      } else if (b.kind === 'vfx') {
        if (storage.state.ownedVfx.includes(b.id)) {
          const c = b.duplicateCoins || 180;
          storage.addCoins(c);
          b.resultText = `悬赏达成！已拥有「${b.shortName}」折算 +${c} 金币`;
        } else {
          storage.unlockVfx(b.id);
          storage.equipVfx(b.id);
          b.resultText = `悬赏达成 (${starStr})！永久解锁拖尾「${b.shortName}」`;
        }
      } else if (b.kind === 'trail_trial') {
        storage.recordDiscoveredEvent(`trial_trail:${b.id}`);
        storage.addTrialTrail(b.id, 2, true);
        b.resultText = `悬赏达成 (${starStr})！已获得「${b.shortName}」`;
      } else if (b.kind === 'vfx_trial') {
        storage.recordDiscoveredEvent(`trial_vfx:${b.id}`);
        storage.addTrialVfx(b.id, 2, true);
        b.resultText = `悬赏达成 (${starStr})！已获得「${b.shortName}」`;
      }
      audioManager.playSfx('win_ssr', 0.92);
    } else {
      b.claimed = false;
      b.missed = true;
      b.resultText = `未达 ${starStr} 通关 · 临时大奖「${b.shortName}」已失效`;
    }
  }

  handleStageCompleted() {
    const active = this.getActiveStage();
    if (this.level.mode === 'relay' && !this.crashedOut) {
      const stageEval = evaluateRun({
        targetPoints: active.points,
        playerPoints: this.playerPoints,
        peekCount: this.peeksUsed,
        wideWheel: this.equippedWideWheel,
        mapScale: this.level.mapScale || 1,
      });

      if (!stageEval.passed) {
        // Relay rule: failing a stage deducts 1 red heart and retries THIS SAME STAGE (not from Stage 1!)
        this.hp = Math.max(0, this.hp - 1);
        this.hpHurtFlash = 0.65;
        audioManager.playSfx('fail', 0.8);
        audioManager.vibrateShort('heavy');

        if (this.hp <= 0) {
          this.crashedOut = true;
          this.enterResult(stageEval);
          return;
        }

        const stageNum = this.relayStageIndex + 1;
        this.showEventBanner({
          title: `第 ${stageNum}/${this.relayStageCount} 段未达 60 分！红心 -1`,
          subtitle: `重跑当前段「${active.name}」（剩余生命 ${this.hp}/${this.maxHp}）`,
          accent: '#EF4444',
          bg: 'rgba(153, 27, 27, 0.94)',
          icon: '',
          iconKey: 'px_heart_empty',
          duration: 2.4,
        });
        this.loadCurrentStageIntoWorld({ preserveBanner: true });
        return;
      }

      // Stage passed!
      this.relayStageScores[this.relayStageIndex] = stageEval.score;
      if (this.relayStageIndex + 1 < this.relayStageCount) {
        const doneNum = this.relayStageIndex + 1;
        this.relayStageIndex += 1;
        const nextStage = this.getActiveStage();
        audioManager.playSfx('win_normal', 0.88);
        audioManager.vibrateShort('medium');
        this.showEventBanner({
          title: `第 ${doneNum}/${this.relayStageCount} 段通过 (${stageEval.score}分)！`,
          subtitle: `继续接力第 ${this.relayStageIndex + 1} 段：${nextStage.name}`,
          accent: '#16A34A',
          bg: 'rgba(6, 78, 59, 0.94)',
          icon: '',
          iconKey: 'px_heart_full',
          duration: 2.3,
        });
        this.loadCurrentStageIntoWorld({ preserveBanner: true });
        return;
      }

      // All relay stages passed! Blend average score across stages cleanly
      const avgScore = Math.round(
        this.relayStageScores.reduce((acc, s) => acc + s, 0) / Math.max(1, this.relayStageScores.length)
      );
      const finalRank = SCORE_RANKS.find((r) => avgScore >= r.min) || SCORE_RANKS[SCORE_RANKS.length - 1];
      const finalStars = avgScore >= SCORING_CONFIG.THREE_STAR_SCORE
        ? 3
        : (avgScore >= SCORING_CONFIG.TWO_STAR_SCORE ? 2 : 1);
      this.enterResult({
        ...stageEval,
        score: avgScore,
        stars: finalStars,
        passed: true,
        rank: finalRank,
        relayScores: this.relayStageScores.slice(),
      });
      return;
    }

    this.enterResult();
  }

  enterResult(overrideEval = null) {
    const active = this.getActiveStage();
    this.state = GAME_STATES.RESULT;
    this.stateTime = 0;
    this.world.setCameraResultTopDown(active, this.playerPoints);
    this.world.setFogOpen();
    this.world.setTargetVisibleOpacity(0.95);

    if (this.activeTrailInfo.isTrial) {
      storage.consumeActiveTrialIfAny();
    }
    if (this.activeVfxInfo.isTrial) {
      storage.consumeActiveVfxTrialIfAny();
    }

    const evalRes = overrideEval || evaluateRun({
      targetPoints: active.points,
      playerPoints: this.playerPoints,
      peekCount: this.peeksUsed,
      wideWheel: this.equippedWideWheel,
      mapScale: this.level.mapScale || 1,
    });
    if (this.crashedOut) {
      evalRes.passed = false;
      evalRes.stars = 0;
      evalRes.score = Math.min(evalRes.score, 59);
      evalRes.crashedOut = true;
      evalRes.rank = {
        ...evalRes.rank,
        stars: 0,
        title: '三心耗尽',
        subtitle: '红心已扣满，再战一局',
      };
    }
    this.result = evalRes;

    // Settle Star-Gated Temporary Bounty against final stars!
    this.settlePendingBounty(evalRes);

    const record = storage.recordLevelResult(this.level.levelId, evalRes.score, evalRes.stars, evalRes.passed);
    this.isFirstClear = record.isFirstClear;

    if (evalRes.passed) {
      this.resultTaunt = pickLevelWinTaunt();
      this.resultTauntDismissed = false;
      const base = ECONOMY_CONFIG.PASS_COIN_BASE + evalRes.stars * ECONOMY_CONFIG.STAR_COIN_BONUS;
      const firstBonus = record.isFirstClear ? ECONOMY_CONFIG.FIRST_CLEAR_BONUS : 0;
      const mult = this.doubleCoinsActive ? 2 : 1;
      this.baseEarnedCoins = base + firstBonus;
      this.earnedCoins = this.baseEarnedCoins * mult;
      storage.addCoins(this.earnedCoins);
      audioManager.playSfx('win_normal', 0.85);
      audioManager.vibrateShort('medium');

      const unownedTrailTrials = TRIAL_DROP_POOL
        .filter((id) => !storage.state.ownedTrails.includes(id))
        .map((id) => ({ kind: 'trail', id }));
      const unownedVfxTrials = TRIAL_VFX_DROP_POOL
        .filter((id) => !storage.state.ownedVfx.includes(id))
        .map((id) => ({ kind: 'vfx', id }));
      const dropCandidates = [...unownedTrailTrials, ...unownedVfxTrials];
      if (dropCandidates.length > 0 && Math.random() < ECONOMY_CONFIG.TRIAL_DROP_CHANCE) {
        const picked = dropCandidates[Math.floor(Math.random() * dropCandidates.length)];
        this.droppedTrial = picked;
        this.trialTriggeredThisLevel = picked;
        if (picked.kind === 'vfx') {
          storage.addTrialVfx(picked.id, 1, true);
        } else {
          storage.addTrialTrail(picked.id, 1, true);
        }
      }
    } else {
      this.resultTaunt = pickLevelFailTaunt();
      this.resultTauntDismissed = false;
      this.baseEarnedCoins = ECONOMY_CONFIG.FAIL_COIN_BASE || 10;
      this.earnedCoins = this.doubleCoinsActive ? this.baseEarnedCoins * 2 : this.baseEarnedCoins;
      storage.addCoins(this.earnedCoins);
      audioManager.playSfx('fail', 0.8);
      audioManager.vibrateShort('heavy');
    }

    adManager.maybeShowInterstitial();
  }

  getSettlementAdMode() {
    if (this.trialTriggeredThisLevel) {
      const trig = this.trialTriggeredThisLevel;
      const spec = trig.kind === 'vfx' ? getVfxById(trig.id) : getTrailById(trig.id);
      return {
        mode: 'trial_extend',
        trialKind: trig.kind,
        trialId: trig.id,
        label: `看视频再体验「${spec.name}」×1`,
        claimed: this.trialExtendedThisResult,
      };
    }
    if (this.result && this.result.passed) {
      const adMult = ECONOMY_CONFIG.AD_DOUBLE_MULTIPLIER || 2.0;
      const bonus = Math.round((this.baseEarnedCoins || this.earnedCoins) * (adMult - 1));
      return {
        mode: 'double_coins',
        bonusCoins: bonus,
        label: this.doubleCoinsActive
          ? `看视频再领基础结算 (+${bonus})`
          : `看视频领双倍金币 (+${bonus})`,
        claimed: this.resultRewardClaimed,
      };
    }
    return {
      mode: 'assist_item',
      label: '看视频领辅助道具 (透视脉冲+护盾)',
      claimed: this.resultRewardClaimed,
    };
  }

  applySettlementAdReward() {
    const adMode = this.getSettlementAdMode();
    if (adMode.claimed) return null;

    if (adMode.mode === 'trial_extend') {
      this.trialExtendedThisResult = true;
      if (adMode.trialKind === 'vfx') {
        storage.addTrialVfx(adMode.trialId, 1, true);
        const vfx = getVfxById(adMode.trialId);
        return `已增加「${vfx.name}」拖尾体验次数 +1`;
      }
      storage.addTrialTrail(adMode.trialId, 1, true);
      const trail = getTrailById(adMode.trialId);
      return `已增加「${trail.name}」车辙体验次数 +1`;
    }
    if (adMode.mode === 'double_coins') {
      this.resultRewardClaimed = true;
      const bonus = adMode.bonusCoins || this.baseEarnedCoins || this.earnedCoins;
      storage.addCoins(bonus);
      return `已额外领取 ${bonus} 金币！`;
    }
    this.resultRewardClaimed = true;
    storage.addItem('radarPulse', 1);
    storage.addItem('shield', 1);
    return '已获得 透视脉冲×1 + 护盾容错×1！';
  }

  getProgressPercent() {
    return Math.min(100, Math.round((this.traveledDist / this.targetLength) * 100));
  }

  getSpeed() {
    let base = this.level.difficulty.speedMode === 'fast' ? PHYSICS.SPEED_FAST : PHYSICS.SPEED_NORMAL;
    // Mega Maps (2-3x scale) get an exhilarating 1.24x cruise boost so huge expeditions feel snappy!
    if (this.level && this.level.mode === 'mega') {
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
        audioManager.playSfx('tick', 0.5);
      }
    } else if (!this.roulette.locked) {
      this.roulette.locked = true;
      const targetIdx = MYSTERY_EVENTS.findIndex((e) => e.id === this.roulette.targetEvent.id);
      if (targetIdx >= 0) this.roulette.displayIdx = targetIdx;
      audioManager.playSfx('click', 0.85);
      audioManager.vibrateShort('medium');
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

    for (const key of ['ink', 'banana', 'poison', 'chili', 'ice']) {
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

    if (this.state === GAME_STATES.PREVIEW) {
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
        audioManager.playSfx('tick', 0.72);
        audioManager.vibrateShort('light');
      }
      if (this.stateTime >= diff.previewTime) {
        this.launchNow();
      }
    } else if (this.state === GAME_STATES.TRANSITION_IN) {
      this.updateMysteryEffects(dt);
      this.world.hazards.updateAndCheck(dt, this.totalTime, this.carPos, 1.05, false);
      this.world.setIntroGuideOpacity(0);
      const dur = 1.0;
      const t = Math.min(1, this.stateTime / dur);
      this.world.setCameraInterpolated(this.transitionFromPose, this.transitionToPose, t);
      this.world.setFogLerp(fogNear, fogFar, t);

      if (diff.hideMode === 'instant' && !this.equippedGhostGuide) {
        this.world.setTargetVisibleOpacity(Math.max(0, 1 - t * 1.4));
      } else {
        this.world.setTargetVisibleOpacity(0.85);
      }

      if (t >= 1) {
        this.state = GAME_STATES.PLAYING;
        this.stateTime = 0;
      }
    } else if (this.state === GAME_STATES.PLAYING) {
      // Event Roulette FREEZES the entire 3D world until selection completes & triggers!
      if (this.roulette) {
        const stillPaused = this.updateRoulettePause(dt);
        if (stillPaused) {
          this.world.setCameraChase(this.carPos, this.heading);
          this.world.updateWorld(dt, this.totalTime, {
            carPos: this.carPos,
            heading: this.heading,
            speed: 0,
            steerVisual: 0,
            trailFadeMode: diff.trailMode === 'fade',
            revealAllTrail: false,
            shieldActive: this.shieldActive,
            spinAngleOffset: 0,
            iceDriftActive: this.isIceDriftActive(),
            paused: true,
          });
          return;
        }
      }

      this.updateMysteryEffects(dt);

      const speed = this.getSpeed();
      const iceActive = this.isIceDriftActive();

      if (this.effects.banana) {
        // Banana peel spin-out: smoothly deflects real heading & spins chassis 360°!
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

      // Black Hole Gravity Pull (bends trajectory & pulls toward vortex!)
      const bhRes = this.world.blackHoles.applyGravity(this.carPos, this.heading, dt);
      this.blackHolePull = bhRes.pullIntensity;
      this.heading += bhRes.headingDelta;
      if (bhRes.coreHit) {
        this.damagePlayer('卷入黑洞奇点！生命 -1', `被强引力甩出 · 剩余生命 ${Math.max(0, this.hp - 1)}/${this.maxHp}`, 'px_heart_empty', false);
        if (this.state !== GAME_STATES.PLAYING) {
          this.world.setIntroGuideOpacity(0);
          return;
        }
      }

      // Adventure Proximity-Triggered Red-Ring Traps (meteor / spike / bomb / mine)
      const hzHit = this.world.hazards.updateAndCheck(
        dt,
        this.totalTime,
        this.carPos,
        PHYSICS.CAR_COLLISION_RADIUS || 1.05,
        true
      );
      if (hzHit) {
        this.damagePlayer(
          hzHit.title,
          `触发【${hzHit.label}】 · 剩余生命 ${Math.max(0, this.hp - 1)}/${this.maxHp}`,
          'px_heart_empty',
          true
        );
        if (this.state !== GAME_STATES.PLAYING) {
          this.world.setIntroGuideOpacity(0);
          return;
        }
      }

      // Solid physical collision resolution against all desert landmarks (crashes out if HP reaches 0!)
      this.resolveLandmarkCollisions();
      if (this.state !== GAME_STATES.PLAYING) {
        this.world.setIntroGuideOpacity(0);
        return;
      }

      this.traveledDist += stepDist;
      this.distSinceLastSample += stepDist;
      this.distSinceLastVibrate += stepDist;

      // Check floating "?" Mystery Box pickup
      if (!this.roulette) {
        const picked = this.world.mysteryBoxes.checkPickup(this.carPos.x, this.carPos.z, 2.2);
        if (picked) {
          this.startMysteryRoulette();
        }
      }

      if (this.distSinceLastSample >= PHYSICS.TRAIL_SAMPLE_DIST) {
        this.distSinceLastSample = 0;
        this.playerPoints.push({ x: this.carPos.x, z: this.carPos.z });
        if (diff.trailMode !== 'none') {
          this.world.playerTrail.pushPoint(this.carPos.x, this.carPos.z, this.totalTime, this.heading);
        }
      }

      if (this.distSinceLastVibrate >= PHYSICS.VIBRATE_STEP_DIST) {
        this.distSinceLastVibrate = 0;
        audioManager.vibrateShort('light');
      }

      // Guide curve visibility (Drone/Free Peek, Radar Pulse, Ghost Guide, delayed hide)
      if (this.peekTimer > 0) {
        this.peekTimer = Math.max(0, this.peekTimer - dt);
        const totalDur = this.peekIsDrone ? SCORING_CONFIG.DRONE_PEEK_DURATION : SCORING_CONFIG.PEEK_DURATION;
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
        const guideDuration = this.equippedGhostGuide
          ? SCORING_CONFIG.GHOST_GUIDE_DURATION
          : (diff.hideMode === 'delayed' ? 2.0 : 0);
        if (guideDuration > 0 && this.stateTime < guideDuration) {
          const fade = Math.max(0, 1 - Math.max(0, this.stateTime - (guideDuration - 0.7)) / 0.7);
          targetOp = Math.max(targetOp, 0.72 * fade);
        }
        this.world.setTargetVisibleOpacity(targetOp);

        // Level 1 first-30% illuminated onboarding guide (smoothly fades across 30%..38%)
        if (this.level.levelId === 1) {
          const pFrac = this.traveledDist / this.targetLength;
          const introOp = pFrac <= 0.30
            ? 0.94
            : Math.max(0, 0.94 * (1 - (pFrac - 0.30) / 0.08));
          this.world.setIntroGuideOpacity(introOp);
        } else {
          this.world.setIntroGuideOpacity(0);
        }
      }

      // Auto-finish conditions
      const activeStage = this.getActiveStage();
      const progress = this.traveledDist / this.targetLength;
      const goal = activeStage.closed ? activeStage.startPoint : activeStage.endPoint;
      const distToGoal = Math.hypot(this.carPos.x - goal.x, this.carPos.z - goal.z);
      if (
        (progress >= PHYSICS.FINISH_MIN_PROGRESS && distToGoal <= PHYSICS.FINISH_RADIUS) ||
        progress >= PHYSICS.OVERDRIVE_RATIO
      ) {
        this.playerPoints.push({ x: this.carPos.x, z: this.carPos.z });
        this.world.playerTrail.pushPoint(this.carPos.x, this.carPos.z, this.totalTime, this.heading, true);
        this.enterTransitionOut();
      }
    } else if (this.state === GAME_STATES.TRANSITION_OUT) {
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

    const isMoving = this.state === GAME_STATES.PLAYING;
    const isReveal = this.state === GAME_STATES.TRANSITION_OUT || this.state === GAME_STATES.RESULT;
    this.world.updateWorld(dt, this.totalTime, {
      carPos: this.carPos,
      heading: this.heading,
      speed: isMoving ? this.getSpeed() : 0,
      steerVisual: isMoving ? this.controller.swipeVisual : 0,
      trailFadeMode: diff.trailMode === 'fade',
      revealAllTrail: isReveal,
      shieldActive: this.shieldActive && this.state === GAME_STATES.PLAYING,
      spinAngleOffset,
      iceDriftActive: this.isIceDriftActive() && this.state === GAME_STATES.PLAYING,
      blinkHurt: this.invulnTimer > 0 && this.state === GAME_STATES.PLAYING,
    });
  }
}
