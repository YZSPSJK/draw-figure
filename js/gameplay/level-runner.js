import { ECONOMY_CONFIG, GAME_STATES, PHYSICS, SCORING_CONFIG } from '../config/game-config';
import { TRIAL_DROP_POOL, TRIAL_VFX_DROP_POOL, getItemById, getTrailById, getVfxById } from '../config/assets-catalog';
import { MYSTERY_EVENTS, pickMysteryEvent, pickSupplyItemId } from '../config/mystery-events';
import { pickLevelFailTaunt, pickLevelWinTaunt } from '../config/taunts';
import { getLevelById } from '../config/levels';
import { computePathLength, evaluateRun } from '../core/scoring';
import { storage } from '../core/storage';
import { audioManager } from '../core/audio-manager';
import { adManager } from '../core/ad-manager';
import { SwipeSteeringController } from './controller';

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

    // Mystery box roulette & active event effects
    this.roulette = null; // { elapsed, duration, targetEvent, displayIdx, tickStep }
    this.eventBanner = null; // { title, subtitle, accent, bg, icon, iconKey, timer, maxTimer }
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

    // Trial trail/vfx & post-level outcome
    this.activeTrailInfo = { trailId: 'sand_orange', isTrial: false, remaining: 0 };
    this.activeVfxInfo = { vfxId: 'vfx_dust', isTrial: false, remaining: 0 };
    this.trialTriggeredThisLevel = null; // { kind: 'trail' | 'vfx', id }
    this.droppedTrial = null; // { kind: 'trail' | 'vfx', id }
    this.result = null;
    this.resultRewardClaimed = false;
    this.trialExtendedThisResult = false;
    this.earnedCoins = 0;
    this.isFirstClear = false;
    this.resultTaunt = null;
    this.resultTauntDismissed = false;
    this.ghostPoints = null;

    this.transitionFromPose = null;
    this.transitionToPose = null;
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

    this.roulette = null;
    this.eventBanner = null;
    this.effects = { ink: null, banana: null, poison: null, chili: null, ice: null };

    this.controller.reset();
    this.state = GAME_STATES.PREVIEW;
    this.stateTime = 0;
    this.totalTime = 0;

    this.carPos = { x: this.level.startPoint.x, z: this.level.startPoint.z };
    this.heading = this.level.startHeading;
    this.targetLength = Math.max(10, computePathLength(this.level.points));
    this.traveledDist = 0;
    this.distSinceLastSample = 0;
    this.distSinceLastVibrate = 0;
    this.playerPoints = [{ x: this.carPos.x, z: this.carPos.z }];

    this.peeksUsed = 0;
    this.peekTimer = 0;
    this.peekIsDrone = false;
    this.result = null;
    this.resultRewardClaimed = false;
    this.trialExtendedThisResult = false;
    this.droppedTrial = null;
    this.earnedCoins = 0;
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

    this.world.loadLevel(this.level, {
      vehicleId: storage.state.equippedVehicle,
      trailId: this.activeTrailInfo.trailId,
      vfxId: this.activeVfxInfo.vfxId,
      wideWheel: this.equippedWideWheel,
      ghostPoints: this.ghostPoints,
    });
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

  hasActiveVisualEffect() {
    return Boolean(
      this.roulette ||
      this.eventBanner ||
      this.radarPulseTimer > 0 ||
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
    this.transitionFromPose = this.world.getTopDownPose(this.level);
    this.transitionToPose = this.world.getChasePose(this.carPos, this.heading);
    audioManager.playSfx('go', 0.8);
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
      title: '⚡ 透视脉冲启动！',
      subtitle: '标准路线原地显形 1.8 秒',
      accent: '#22D3EE',
      bg: 'rgba(8, 51, 68, 0.90)',
      icon: '⚡',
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
      title: '🛡️ 护盾容错已开启！',
      subtitle: '自动抵消下一次问号箱惩罚',
      accent: '#FACC15',
      bg: 'rgba(6, 78, 59, 0.90)',
      icon: '🛡️',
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
      icon: icon || '❓',
      iconKey: iconKey || null,
      timer: duration,
      maxTimer: duration,
    };
  }

  startMysteryRoulette() {
    const hasControlPenalty = Boolean(
      this.effects.banana || this.effects.poison || this.effects.ice
    );
    const targetEvent = pickMysteryEvent({
      levelId: this.level.levelId,
      hasActiveControlPenalty: hasControlPenalty,
      hasDoubleCoins: this.doubleCoinsActive,
    });

    this.roulette = {
      elapsed: 0,
      duration: 0.62,
      targetEvent,
      displayIdx: Math.floor(Math.random() * MYSTERY_EVENTS.length),
      tickStep: 0,
    };
    audioManager.playSfx('tick', 0.75);
    audioManager.vibrateShort('medium');
  }

  applyMysteryEvent(ev) {
    if (!ev) return;

    // Protective Shield negates ANY Mystery Box penalty automatically!
    if (ev.kind === 'penalty' && this.shieldActive) {
      this.shieldActive = false;
      audioManager.playSfx('win_normal', 0.88);
      audioManager.vibrateShort('heavy');
      this.showEventBanner({
        title: '🛡️ 护盾抵消惩罚！',
        subtitle: `完美挡下【${ev.name}】`,
        accent: '#34D399',
        bg: 'rgba(6, 78, 59, 0.94)',
        icon: '🛡️',
        iconKey: 'icon_item_shield',
        duration: 2.1,
      });
      return;
    }

    if (ev.id === 'coin_burst') {
      const amount = 40 + Math.floor(Math.random() * 5) * 10; // 40..80
      storage.addCoins(amount);
      this.mysteryBonusCoins += amount;
      audioManager.playSfx('win_normal', 0.85);
      audioManager.vibrateShort('medium');
      this.showEventBanner({
        title: `🪙 ${ev.name} +${amount}`,
        subtitle: '意外之财已存入钱包！',
        accent: ev.accent,
        bg: ev.bg,
        icon: ev.icon,
        iconKey: ev.iconKey,
        duration: 2.0,
      });
    } else if (ev.id === 'trial_trail') {
      const giveVfx = Math.random() < 0.5;
      if (giveVfx) {
        const dropId = TRIAL_VFX_DROP_POOL[Math.floor(Math.random() * TRIAL_VFX_DROP_POOL.length)];
        const vSpec = getVfxById(dropId);
        storage.addTrialVfx(dropId, 1, true);
        this.activeVfxInfo = { vfxId: dropId, isTrial: true, remaining: storage.state.trialVfx[dropId] || 1 };
        this.trialTriggeredThisLevel = { kind: 'vfx', id: dropId };
        this.world.playerTrail.setVfxStyle(dropId);
        audioManager.playSfx('win_ssr', 0.8);
        audioManager.vibrateShort('medium');
        this.showEventBanner({
          title: `✨ ${vSpec.name}`,
          subtitle: '限定拖尾特效体验卡已原地换装！',
          accent: ev.accent,
          bg: ev.bg,
          icon: '✨',
          iconKey: vSpec.particleKey,
          duration: 2.2,
        });
      } else {
        const dropId = TRIAL_DROP_POOL[Math.floor(Math.random() * TRIAL_DROP_POOL.length)];
        const tSpec = getTrailById(dropId);
        storage.addTrialTrail(dropId, 1, true);
        this.activeTrailInfo = { trailId: dropId, isTrial: true, remaining: storage.state.trialTrails[dropId] || 1 };
        this.trialTriggeredThisLevel = { kind: 'trail', id: dropId };
        const trailW = this.equippedWideWheel ? 1.26 : 1.12;
        this.world.playerTrail.setTrailStyle(dropId, trailW, this.activeVfxInfo.vfxId);
        audioManager.playSfx('win_ssr', 0.8);
        audioManager.vibrateShort('medium');
        this.showEventBanner({
          title: `✨ ${tSpec.name}`,
          subtitle: '限定车辙印体验卡已原地换装！',
          accent: ev.accent,
          bg: ev.bg,
          icon: '✨',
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
        title: `${item.icon} 获得「${item.name}」×1`,
        subtitle: item.usage === 'ingame' || itemId === 'shield' ? '下方道具栏可随时使用！' : '已放入背包，下局战前可用',
        accent: item.accent || ev.accent,
        bg: ev.bg,
        icon: item.icon,
        iconKey: `icon_item_${itemId}`,
        duration: 2.2,
      });
    } else if (ev.id === 'double_coins') {
      this.doubleCoinsActive = true;
      audioManager.playSfx('win_normal', 0.88);
      audioManager.vibrateShort('medium');
      this.showEventBanner({
        title: '💎 本局金币 ×2！',
        subtitle: '稳住冲线，结算收益翻倍！',
        accent: ev.accent,
        bg: ev.bg,
        icon: ev.icon,
        iconKey: ev.iconKey,
        duration: 2.1,
      });
    } else if (ev.id === 'ink_splat') {
      this.effects.ink = { timer: ev.duration, maxTimer: ev.duration, blobs: createInkBlobs() };
      audioManager.playSfx('fail', 0.78);
      audioManager.vibrateShort('heavy');
      this.showEventBanner({
        title: '🦑 墨汁糊脸！',
        subtitle: '视线受阻 2.9 秒，凭感觉开！',
        accent: ev.accent,
        bg: ev.bg,
        icon: ev.icon,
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
        title: '🍌 踩到香蕉皮！',
        subtitle: '车尾失控甩偏，快掰正方向！',
        accent: ev.accent,
        bg: ev.bg,
        icon: ev.icon,
        iconKey: ev.iconKey,
        duration: 2.0,
      });
    } else if (ev.id === 'poison_mushroom') {
      this.effects.poison = { timer: ev.duration, maxTimer: ev.duration };
      audioManager.playSfx('fail', 0.8);
      audioManager.vibrateShort('heavy');
      this.showEventBanner({
        title: '🍄 毒蘑菇致幻！',
        subtitle: '左右操作反转 3.2 秒！小心反打！',
        accent: ev.accent,
        bg: ev.bg,
        icon: ev.icon,
        iconKey: ev.iconKey,
        duration: 2.0,
      });
    } else if (ev.id === 'chili_boost') {
      this.effects.chili = { timer: ev.duration, maxTimer: ev.duration };
      audioManager.playSfx('go', 0.9);
      audioManager.vibrateShort('heavy');
      this.showEventBanner({
        title: '🌶️ 辣椒暴走加速！',
        subtitle: '车速飙升 1.65×！抓紧方向盘！',
        accent: ev.accent,
        bg: ev.bg,
        icon: ev.icon,
        iconKey: ev.iconKey,
        duration: 1.9,
      });
    } else if (ev.id === 'ice_drift') {
      this.effects.ice = { timer: ev.duration, maxTimer: ev.duration };
      audioManager.playSfx('fail', 0.72);
      audioManager.vibrateShort('medium');
      this.showEventBanner({
        title: '🧊 冰冻惯性打滑！',
        subtitle: '转弯带滑溜惯性 3.5 秒，提前收方向！',
        accent: ev.accent,
        bg: ev.bg,
        icon: ev.icon,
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
    this.effects = { ink: null, banana: null, poison: null, chili: null, ice: null };
    this.controller.reset();
    this.transitionFromPose = {
      pos: this.world.camPos.clone(),
      look: this.world.camLook.clone(),
    };
    this.transitionToPose = this.world.getResultTopDownPose(this.level, this.playerPoints);
  }

  enterResult() {
    this.state = GAME_STATES.RESULT;
    this.stateTime = 0;
    this.world.setCameraResultTopDown(this.level, this.playerPoints);
    this.world.setFogOpen();
    this.world.setTargetVisibleOpacity(0.95);

    if (this.activeTrailInfo.isTrial) {
      storage.consumeActiveTrialIfAny();
    }
    if (this.activeVfxInfo.isTrial) {
      storage.consumeActiveVfxTrialIfAny();
    }

    const evalRes = evaluateRun({
      targetPoints: this.level.points,
      playerPoints: this.playerPoints,
      peekCount: this.peeksUsed,
      wideWheel: this.equippedWideWheel,
    });
    this.result = evalRes;

    const record = storage.recordLevelResult(this.level.levelId, evalRes.score, evalRes.stars, evalRes.passed);
    this.isFirstClear = record.isFirstClear;

    if (evalRes.passed) {
      this.resultTaunt = pickLevelWinTaunt();
      this.resultTauntDismissed = false;
      const base = ECONOMY_CONFIG.PASS_COIN_BASE + evalRes.stars * ECONOMY_CONFIG.STAR_COIN_BONUS;
      const firstBonus = record.isFirstClear ? ECONOMY_CONFIG.FIRST_CLEAR_BONUS : 0;
      const mult = this.doubleCoinsActive ? 2 : 1;
      this.earnedCoins = (base + firstBonus) * mult;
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
      this.earnedCoins = this.doubleCoinsActive ? 24 : 12;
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
      return {
        mode: 'double_coins',
        label: `看视频领双倍金币 (+${this.earnedCoins})`,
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
      storage.addCoins(this.earnedCoins);
      return `已额外领取 ${this.earnedCoins} 金币！`;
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
    const base = this.level.difficulty.speedMode === 'fast' ? PHYSICS.SPEED_FAST : PHYSICS.SPEED_NORMAL;
    return this.isChiliActive() ? base * 1.65 : base;
  }

  updateMysteryEffects(dt) {
    if (this.radarPulseTimer > 0) {
      this.radarPulseTimer = Math.max(0, this.radarPulseTimer - dt);
    }

    if (this.eventBanner) {
      this.eventBanner.timer -= dt;
      if (this.eventBanner.timer <= 0) this.eventBanner = null;
    }

    if (this.roulette) {
      this.roulette.elapsed += dt;
      const step = Math.floor(this.roulette.elapsed / 0.075);
      if (step !== this.roulette.tickStep) {
        this.roulette.tickStep = step;
        this.roulette.displayIdx = (this.roulette.displayIdx + 1) % MYSTERY_EVENTS.length;
        audioManager.playSfx('tick', 0.45);
      }
      if (this.roulette.elapsed >= this.roulette.duration) {
        const chosen = this.roulette.targetEvent;
        this.roulette = null;
        this.applyMysteryEvent(chosen);
      }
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
      this.world.setCameraTopDown(this.level, 1);
      this.world.setFogOpen();
      this.world.setTargetVisibleOpacity(0.95);
      if (this.stateTime >= diff.previewTime) {
        this.launchNow();
      }
    } else if (this.state === GAME_STATES.TRANSITION_IN) {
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
      this.traveledDist += stepDist;
      this.distSinceLastSample += stepDist;
      this.distSinceLastVibrate += stepDist;

      // Check floating "?" Mystery Box pickup
      if (!this.roulette) {
        const picked = this.world.mysteryBoxes.checkPickup(this.carPos.x, this.carPos.z, 2.05);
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
        const topPose = this.world.getResultTopDownPose(this.level, this.playerPoints);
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
      }

      // Auto-finish conditions
      const progress = this.traveledDist / this.targetLength;
      const goal = this.level.closed ? this.level.startPoint : this.level.endPoint;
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
      if (t >= 1) {
        this.enterResult();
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
    });
  }
}
