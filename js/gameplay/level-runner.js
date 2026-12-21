import { ECONOMY_CONFIG, GAME_STATES, PHYSICS, SCORING_CONFIG } from '../config/game-config';
import { TRIAL_DROP_POOL, getTrailById } from '../config/assets-catalog';
import { pickLevelFailTaunt, pickLevelWinTaunt } from '../config/taunts';
import { getLevelById } from '../config/levels';
import { computePathLength, evaluateRun } from '../core/scoring';
import { storage } from '../core/storage';
import { audioManager } from '../core/audio-manager';
import { adManager } from '../core/ad-manager';
import { SwipeSteeringController } from './controller';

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
    this.peeksUsed = 0;
    this.peekTimer = 0;
    this.peekIsDrone = false;
    this.peekFromPose = null;

    // Trial trail & post-level outcome
    this.activeTrailInfo = { trailId: 'sand_orange', isTrial: false, remaining: 0 };
    this.trialTriggeredThisLevel = null; // trailId if current level ran with or dropped a trial effect
    this.droppedTrialId = null;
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
    this.droppedTrialId = null;
    this.earnedCoins = 0;
    this.isFirstClear = false;
    this.resultTaunt = null;
    this.resultTauntDismissed = false;

    this.activeTrailInfo = storage.getEffectiveTrailId();
    this.trialTriggeredThisLevel = this.activeTrailInfo.isTrial ? this.activeTrailInfo.trailId : null;

    this.world.loadLevel(this.level, {
      vehicleId: storage.state.equippedVehicle,
      trailId: this.activeTrailInfo.trailId,
      wideWheel: this.equippedWideWheel,
      ghostPoints: this.ghostPoints,
    });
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
    return false;
  }

  launchNow() {
    if (this.state !== GAME_STATES.PREVIEW) return;
    // Consume selected pregame items when departing
    if (this.equippedGhostGuide) {
      if (!storage.consumeItem('ghostGuide')) this.equippedGhostGuide = false;
    }
    if (this.equippedWideWheel) {
      if (!storage.consumeItem('wideWheel')) {
        this.equippedWideWheel = false;
      } else {
        this.world.playerTrail.setTrailStyle(this.activeTrailInfo.trailId, 1.18);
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

  finishManually() {
    if (this.state !== GAME_STATES.PLAYING) return;
    this.enterTransitionOut();
  }

  enterTransitionOut() {
    this.state = GAME_STATES.TRANSITION_OUT;
    this.stateTime = 0;
    this.peekTimer = 0;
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

    // Consume 1 use of active trial trail if this run used one
    if (this.activeTrailInfo.isTrial) {
      storage.consumeActiveTrialIfAny();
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
      this.earnedCoins = base + firstBonus;
      storage.addCoins(this.earnedCoins);
      audioManager.playSfx('win_normal', 0.85);
      audioManager.vibrateShort('medium');

      // Random trial effect drop on level clear (only for unowned lottery trails)
      const unownedTrials = TRIAL_DROP_POOL.filter((id) => !storage.state.ownedTrails.includes(id));
      if (unownedTrials.length > 0 && Math.random() < ECONOMY_CONFIG.TRIAL_DROP_CHANCE) {
        const dropId = unownedTrials[Math.floor(Math.random() * unownedTrials.length)];
        this.droppedTrialId = dropId;
        this.trialTriggeredThisLevel = dropId;
        storage.addTrialTrail(dropId, 1, true);
      }
    } else {
      this.resultTaunt = pickLevelFailTaunt();
      this.resultTauntDismissed = false;
      this.earnedCoins = 12; // Small participation coins
      storage.addCoins(this.earnedCoins);
      audioManager.playSfx('fail', 0.8);
      audioManager.vibrateShort('heavy');
    }

    adManager.maybeShowInterstitial();
  }

  getSettlementAdMode() {
    // PRD 9.1: Single mutually-exclusive primary rewarded ad slot
    if (this.trialTriggeredThisLevel) {
      const trail = getTrailById(this.trialTriggeredThisLevel);
      return {
        mode: 'trial_extend',
        trailId: this.trialTriggeredThisLevel,
        label: `看视频再体验「${trail.name}」×1`,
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
      label: '看视频领辅助道具 (起步虚影+宽轮)',
      claimed: this.resultRewardClaimed,
    };
  }

  applySettlementAdReward() {
    const adMode = this.getSettlementAdMode();
    if (adMode.claimed) return null;

    if (adMode.mode === 'trial_extend') {
      this.trialExtendedThisResult = true;
      storage.addTrialTrail(adMode.trailId, 1, true);
      const trail = getTrailById(adMode.trailId);
      return `已增加「${trail.name}」体验次数 +1`;
    }
    if (adMode.mode === 'double_coins') {
      this.resultRewardClaimed = true;
      storage.addCoins(this.earnedCoins);
      return `已额外领取 ${this.earnedCoins} 金币！`;
    }
    this.resultRewardClaimed = true;
    storage.addItem('ghostGuide', 1);
    storage.addItem('wideWheel', 1);
    return '已获得 起步虚影×1 + 宽轮容错×1！';
  }

  getProgressPercent() {
    return Math.min(100, Math.round((this.traveledDist / this.targetLength) * 100));
  }

  getSpeed() {
    return this.level.difficulty.speedMode === 'fast' ? PHYSICS.SPEED_FAST : PHYSICS.SPEED_NORMAL;
  }

  update(dt) {
    this.stateTime += dt;
    this.totalTime += dt;
    const diff = this.level.difficulty;
    const [fogNear, fogFar] = diff.fogRange;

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
      const speed = this.getSpeed();
      const dHeading = this.controller.consumeHeadingDelta(dt, diff.speedMode);
      this.heading += dHeading;

      const stepDist = speed * dt;
      this.carPos.x += Math.sin(this.heading) * stepDist;
      this.carPos.z += Math.cos(this.heading) * stepDist;
      this.traveledDist += stepDist;
      this.distSinceLastSample += stepDist;
      this.distSinceLastVibrate += stepDist;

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

      // Guide curve visibility (Ghost Guide item / delayed hide / peek)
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

        const guideDuration = this.equippedGhostGuide
          ? SCORING_CONFIG.GHOST_GUIDE_DURATION
          : (diff.hideMode === 'delayed' ? 2.0 : 0);
        if (guideDuration > 0 && this.stateTime < guideDuration) {
          const fade = Math.max(0, 1 - Math.max(0, this.stateTime - (guideDuration - 0.7)) / 0.7);
          this.world.setTargetVisibleOpacity(0.72 * fade);
        } else {
          this.world.setTargetVisibleOpacity(0);
        }
      }

      // Auto-finish conditions (PRD Section 2)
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
    });
  }
}
