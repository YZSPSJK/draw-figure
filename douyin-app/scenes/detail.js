import { ECONOMY_CONFIG, GAME_STATES, SCREENS } from '../js/config/game-config.js';
import { getLevelById, TOTAL_LEVELS } from '../js/config/levels.js';
import { adManager } from '../js/core/ad-manager.js';
import { assetLoader } from '../js/core/asset-loader.js';
import { audioManager } from '../js/core/audio-manager.js';
import { storage } from '../js/core/storage.js';
import { LevelRunner } from '../js/gameplay/level-runner.js';
import { dyEnv } from '../js/libs/dy-env.js';
import { CheckinView, grantCheckinGrandBonus, grantCheckinReward } from '../js/ui/checkin-view.js';
import { EventCodexView } from '../js/ui/codex-view.js';
import { HomeView } from '../js/ui/home-view.js';
import { HudView } from '../js/ui/hud-view.js';
import { LotteryView } from '../js/ui/lottery-view.js';
import { ModalsView } from '../js/ui/modals-view.js';
import { ResultView } from '../js/ui/result-view.js';
import { ShopView } from '../js/ui/shop-view.js';
import { getImpactShake } from '../js/ui/taunt-slam.js';

/**
 * Detail Scene (详情页分包):
 *  Full 50-level 3D blind-driving experience (Classic, Relay, Adventure, Black Hole, 2-3x Mega Maps),
 *  Garage Shop (360° draggable voxel turntable & 3D trail preview), 3x3 Slot Machine, Event Codex,
 *  7-Day Check-In, 92% Zeigarnik Lucky Supply Chest & 150ms Bezier coin bursts.
 *  Supports both Feed -> Detail handoff and independent Detail cold-start!
 */
export async function createDetail({ world, ui, requestUIRedraw }) {
  let screen = SCREENS.HOME;
  let visitedHome = false;
  let uiAccumDt = 0;
  let lastRunnerState = null;
  let hadToast = false;
  let hadJuice = false;
  let fpsSmooth = 60;
  let lowPerfMode = false;

  const runner = new LevelRunner(world, dyEnv.screenWidth);
  const homeView = new HomeView();
  const hudView = new HudView();
  const resultView = new ResultView();
  const lotteryView = new LotteryView();
  const shopView = new ShopView();
  const codexView = new EventCodexView();
  const checkinView = new CheckinView();
  const modalsView = new ModalsView();

  function goHome() {
    screen = SCREENS.HOME;
    visitedHome = true;
    lotteryView.closeReveal();
    shopView.closePreview();
    codexView.closePreview();
    modalsView.close();
    runner.controller.reset();
    audioManager.playBgm('bgm_desert');
    world.loadLevel(getLevelById(storage.state.unlockedLevel), {
      vehicleId: storage.state.equippedVehicle,
      trailId: storage.getEffectiveTrailId().trailId,
      vfxId: storage.getEffectiveVfxId().vfxId,
    });
    world.updateHomeBackdrop(0.016);
    requestUIRedraw();
  }

  function openLottery() {
    screen = SCREENS.LOTTERY;
    lotteryView.closeReveal();
    shopView.closePreview();
    world.resetShowcaseOrbit({ yaw: 0.5, pitch: 0.52, autoSpinSpeed: 1.15 });
    assetLoader.preloadGroup('lottery');
    assetLoader.preloadGroup('icons');
    assetLoader.preloadGroup('game');
    audioManager.playBgm('bgm_lottery');
    requestUIRedraw();
  }

  function startLevel(levelId, options = {}) {
    screen = SCREENS.GAME;
    assetLoader.preloadGroup('game');
    assetLoader.preloadGroup('icons');
    audioManager.playBgm('bgm_desert');
    runner.controller.setScreenWidth(dyEnv.screenWidth);
    runner.startLevel(levelId, options);
    lastRunnerState = runner.state;
    requestUIRedraw();
  }

  function triggerSmartLeverPull() {
    if (lotteryView.phase !== 'IDLE') return;
    if (storage.getFreeDrawsRemaining() > 0) {
      lotteryView.startSpin('free', world, dyEnv.screenWidth, dyEnv.screenHeight);
      return;
    }
    if (storage.getCoinDrawsRemaining() > 0 && storage.state.coins >= ECONOMY_CONFIG.COIN_DRAW_COST) {
      lotteryView.startSpin('coin', world, dyEnv.screenWidth, dyEnv.screenHeight);
      return;
    }
    if (storage.getVideoDrawsRemaining() > 0) {
      adManager.showRewardedVideo('启动复古幸运拉杆机 +1 次').then(() => {
        lotteryView.startSpin('video', world, dyEnv.screenWidth, dyEnv.screenHeight);
        requestUIRedraw();
      });
      return;
    }
    if (storage.getCoinDrawsRemaining() <= 0) {
      ui.showToast('今日抽奖次数已全部用完，明天再来！', 1.8);
    } else {
      ui.showToast(`金币不足 ${ECONOMY_CONFIG.COIN_DRAW_COST}，快去闯关赚金币吧！`, 1.8);
    }
  }

  const actions = {
    onOpenPrivacy: () => modalsView.open('privacy'),
    onOpenAgeAdvisory: () => modalsView.open('age'),
    onOpenOfficialPrivacy: () => {},
    onAcceptPrivacy: () => {
      storage.acceptPrivacy();
      modalsView.close();
      requestUIRedraw();
    },
    onOpenSettings: () => modalsView.open('settings'),
    onResetProgress: () => {
      storage.resetProgress();
      audioManager.playSfx('click', 0.7);
      goHome();
      ui.showToast('已重置游戏进度', 2.0);
    },
    onToggleBgm: () => {
      const on = audioManager.toggleBgm();
      ui.showToast(on ? '背景音乐已开启' : '背景音乐已关闭', 1.2);
    },
    onToggleSfx: () => {
      const on = audioManager.toggleSfx();
      ui.showToast(on ? '游戏音效已开启' : '游戏音效已关闭', 1.2);
    },
    onToggleVibrate: () => {
      const on = storage.toggleVibrate();
      ui.showToast(on ? '触觉震动已开启' : '触觉震动已关闭', 1.2);
    },

    onStartLevel: (levelId) => startLevel(levelId),
    onOpenLevels: () => {
      screen = SCREENS.LEVELS;
      const maxPage = Math.max(0, Math.ceil(TOTAL_LEVELS / 5) - 1);
      homeView.levelPage = Math.min(maxPage, Math.floor(Math.max(0, storage.state.unlockedLevel - 1) / 5));
      assetLoader.preloadGroup('icons');
      requestUIRedraw();
    },
    onOpenShop: () => {
      screen = SCREENS.SHOP;
      shopView.closePreview();
      assetLoader.preloadGroup('icons');
      assetLoader.preloadGroup('game');
      requestUIRedraw();
    },
    onOpenCodex: () => {
      screen = SCREENS.CODEX;
      codexView.closePreview();
      assetLoader.preloadGroup('icons');
      assetLoader.preloadGroup('game');
      assetLoader.preloadGroup('lottery');
      requestUIRedraw();
    },
    onOpenCheckin: () => {
      screen = SCREENS.CHECKIN;
      assetLoader.preloadGroup('icons');
      assetLoader.preloadGroup('game');
      requestUIRedraw();
    },
    onOpenLottery: () => openLottery(),
    onBackHome: () => goHome(),

    onToggleItem: (itemId) => runner.togglePregameItem(itemId),
    onLaunchNow: () => runner.launchNow(),
    onDronePeek: () => {
      if (!runner.triggerDronePeek()) ui.showToast('无人机数量不足', 1.4);
    },
    onRadarPulse: () => {
      if (!runner.triggerRadarPulse()) {
        ui.showToast('透视脉冲数量不足或正在生效', 1.4);
      }
    },
    onActivateShield: () => {
      if (!runner.triggerShieldItem()) {
        ui.showToast(runner.shieldActive ? '护盾已生效中' : '护盾容错数量不足', 1.4);
      }
    },
    onFreePeek: () => {
      if (!runner.triggerFreePeek()) ui.showToast('本局免费偷看次数已用完', 1.4);
    },
    onFinishNow: () => runner.finishManually(),
    onRestart: () => startLevel(runner.level.levelId, { ghostPoints: runner.ghostPoints }),

    onReplay: () => startLevel(runner.level.levelId),
    onNextLevel: () => startLevel(Math.min(TOTAL_LEVELS, runner.level.levelId + 1)),
    onShare: () => {
      ui.showToast('战绩已记录，继续冲刺下一关！', 1.6);
    },
    onWatchSettlementAd: () => {
      const mode = runner.getSettlementAdMode();
      if (mode.claimed) return;
      adManager.showRewardedVideo(mode.label).then(() => {
        const msg = runner.applySettlementAdReward();
        if (msg) {
          if (mode.mode === 'double_coins') {
            const bonus = mode.bonusCoins || runner.baseEarnedCoins || runner.earnedCoins || 0;
            ui.spawnCoinRewardFromButton('res_video_ad', bonus, 18);
          } else {
            audioManager.playSfx('win_normal', 0.8);
          }
          ui.showToast(msg, 2.2);
          requestUIRedraw();
        }
      });
    },
    onClaimChest: () => {
      const res = storage.claimChestMilestone();
      if (!res.claimed) return;
      ui.spawnCoinRewardFromButton('res_claim_chest', res.coins, 16);
      ui.showToast(`开启幸运补给箱：获得 +${res.coins} 金币！`, 2.2);
      requestUIRedraw();
    },

    onPullLever: () => triggerSmartLeverPull(),
    onDrawFree: () => lotteryView.startSpin('free', world, dyEnv.screenWidth, dyEnv.screenHeight),
    onDrawCoin: () => {
      if (storage.getCoinDrawsRemaining() <= 0) {
        ui.showToast('今日金币启动次数已达上限 (5次)', 1.8);
        return;
      }
      if (storage.state.coins < ECONOMY_CONFIG.COIN_DRAW_COST) {
        ui.showToast(`金币不足 ${ECONOMY_CONFIG.COIN_DRAW_COST}，快去闯关赚金币吧`, 1.8);
        return;
      }
      lotteryView.startSpin('coin', world, dyEnv.screenWidth, dyEnv.screenHeight);
    },
    onDrawVideo: () => {
      adManager.showRewardedVideo('启动复古幸运拉杆机 +1 次').then(() => {
        lotteryView.startSpin('video', world, dyEnv.screenWidth, dyEnv.screenHeight);
        requestUIRedraw();
      });
    },
    onSSREquipped: (label) => ui.showToast(`已装备 ${label}！`, 2.0),
    onShareSSR: (label) => ui.showToast(`欧皇高光「${label}」已收藏！`, 1.8),
    onRevealClosed: () => {},

    onBuyItem: (item) => {
      if (!storage.spendCoins(item.price)) {
        ui.showToast('金币不足！', 1.5);
        return;
      }
      storage.addItem(item.id, 1);
      audioManager.playSfx('win_normal', 0.7);
      ui.showToast(`购买成功：${item.name} ×1`, 1.6);
    },
    onBuyVehicle: (v) => {
      if (!storage.spendCoins(v.price)) {
        ui.showToast('金币不足！', 1.5);
        return;
      }
      storage.unlockVehicle(v.id);
      storage.equipVehicle(v.id);
      audioManager.playSfx('win_normal', 0.8);
      ui.showToast(`已购买并装备「${v.name}」！`, 1.8);
    },
    onEquipVehicle: (v) => {
      storage.equipVehicle(v.id);
      ui.showToast(`已装备「${v.name}」`, 1.4);
    },
    onBuyTrail: (t) => {
      if (!storage.spendCoins(t.price)) {
        ui.showToast('金币不足！', 1.5);
        return;
      }
      storage.unlockTrail(t.id);
      storage.equipTrail(t.id);
      audioManager.playSfx('win_normal', 0.8);
      ui.showToast(`已购买并装备车辙「${t.name}」！`, 1.8);
    },
    onEquipTrail: (t) => {
      storage.equipTrail(t.id);
      ui.showToast(`已切换车辙「${t.name}」`, 1.4);
    },
    onBuyVfx: (vfx) => {
      if (!storage.spendCoins(vfx.price)) {
        ui.showToast('金币不足！', 1.5);
        return;
      }
      storage.unlockVfx(vfx.id);
      storage.equipVfx(vfx.id);
      audioManager.playSfx('win_normal', 0.8);
      ui.showToast(`已购买并装备拖尾「${vfx.name}」！`, 1.8);
    },
    onEquipVfx: (vfx) => {
      storage.equipVfx(vfx.id);
      ui.showToast(`已切换拖尾「${vfx.name}」`, 1.4);
    },
    onPreviewVehicle: (v) => {
      assetLoader.preloadGroup('lottery');
      world.setShowcaseItem('vehicle', v.id);
      world.resetShowcaseOrbit({ yaw: 0.65, pitch: 0.58, autoSpinSpeed: 0 });
      shopView.openPreview('vehicle', v);
      requestUIRedraw();
    },
    onPreviewTrail: (t) => {
      assetLoader.preloadGroup('game');
      assetLoader.preloadGroup('lottery');
      world.startTrailPreview({
        vehicleId: storage.state.equippedVehicle,
        trailId: t.id,
        vfxId: storage.getEffectiveVfxId().vfxId,
      });
      shopView.openPreview('trail', t);
      requestUIRedraw();
    },
    onPreviewVfx: (vfx) => {
      assetLoader.preloadGroup('game');
      assetLoader.preloadGroup('lottery');
      world.startTrailPreview({
        vehicleId: storage.state.equippedVehicle,
        trailId: storage.getEffectiveTrailId().trailId,
        vfxId: vfx.id,
      });
      shopView.openPreview('vfx', vfx);
      requestUIRedraw();
    },
    onGoLottery: () => openLottery(),

    onPreviewCodexEntry: (entry) => {
      assetLoader.preloadGroup('game');
      assetLoader.preloadGroup('lottery');
      if (entry.previewKind === 'trial' && entry.trialKind === 'trail') {
        world.startTrailPreview({
          vehicleId: storage.state.equippedVehicle,
          trailId: entry.targetId,
          vfxId: storage.getEffectiveVfxId().vfxId,
        });
      } else if (entry.previewKind === 'trial' && entry.trialKind === 'vfx') {
        world.startTrailPreview({
          vehicleId: storage.state.equippedVehicle,
          trailId: storage.getEffectiveTrailId().trailId,
          vfxId: entry.targetId,
        });
      } else if (entry.eventId === 'ssr_permanent') {
        world.startTrailPreview({
          vehicleId: 'ufo_saucer',
          trailId: 'rainbow_prism',
          vfxId: 'vfx_star',
        });
      } else {
        world.startTrailPreview({
          vehicleId: storage.state.equippedVehicle,
          trailId: storage.getEffectiveTrailId().trailId,
          vfxId: storage.getEffectiveVfxId().vfxId,
        });
      }
      codexView.openPreview(entry);
      requestUIRedraw();
    },
    onCloseCodexPreview: () => requestUIRedraw(),

    onClaimCheckin: (reward, isDouble) => {
      const st = storage.getCheckinStatus();
      if (!st.canClaimToday || reward.day !== st.currentDay) {
        ui.showToast('今日已签到，请明日再来！', 1.6);
        return;
      }
      const mult = isDouble ? 2 : 1;
      const msg = grantCheckinReward(reward, mult);
      storage.markCheckinClaimed(reward.day, false);
      if (reward.type === 'coins') {
        ui.spawnCoinRewardFromPoint(dyEnv.screenWidth / 2, dyEnv.screenHeight * 0.72, reward.amount * mult, isDouble ? 16 : 14);
      } else {
        audioManager.playSfx('win_normal', 0.85);
      }
      ui.showToast(`${isDouble ? '双倍领取成功' : '签到成功'}：${msg}`, 2.0);
    },
    onClaimCheckinGrandBonus: () => {
      const st = storage.getCheckinStatus();
      if (!st.canClaimGrandBonus) {
        ui.showToast(`累计签满 7 天即可领取（当前 ${st.claimedCount}/7）`, 1.8);
        return;
      }
      const res = grantCheckinGrandBonus(st.round);
      storage.markCheckinGrandBonusClaimed(res.revealedPrize);
      audioManager.playSfx('win_ssr', 0.95);
      audioManager.vibrateLong();
      ui.showToast(`满签 7 天大礼：${res.message}`, 2.6);
    },
    onMakeupCheckin: (reward) => {
      const st = storage.getCheckinStatus();
      if (!st.missedDays.includes(reward.day)) {
        ui.showToast('仅支持补签已漏签的日期！', 1.6);
        return;
      }
      if (st.makeupRemaining <= 0) {
        ui.showToast('本轮补签次数已用完（最多 2 次）', 1.8);
        return;
      }
      const msg = grantCheckinReward(reward, 1);
      storage.markCheckinClaimed(reward.day, true);
      if (reward.type === 'coins') {
        ui.spawnCoinRewardFromPoint(dyEnv.screenWidth / 2, dyEnv.screenHeight * 0.56, reward.amount, 14);
      } else {
        audioManager.playSfx('win_normal', 0.85);
      }
      ui.showToast(`补签成功：${msg}`, 2.0);
    },
  };

  function getUIThrottleInterval() {
    if (ui.hasActiveJuice()) return 0;
    if (modalsView.isOpen()) return Infinity;
    if (screen === SCREENS.LEVELS || screen === SCREENS.SHOP || screen === SCREENS.CHECKIN) {
      return Infinity;
    }
    if (screen === SCREENS.CODEX) {
      if (codexView.isPreviewing() && codexView.preview.previewKind === 'event') return 0;
      return Infinity;
    }
    if (screen === SCREENS.HOME) {
      return lowPerfMode ? 0.08 : 0.033;
    }
    if (screen === SCREENS.GAME) {
      if (runner.state === GAME_STATES.RESULT) {
        const slamming = Boolean(
          runner.resultTaunt &&
          !runner.resultTauntDismissed &&
          runner.stateTime < 2.45
        );
        return slamming ? 0 : 0.033;
      }
      if (runner.state === GAME_STATES.PLAYING) {
        if (runner.controller.isDragging || runner.stateTime < 3.3 || runner.hasActiveVisualEffect()) {
          return 0;
        }
        return 0.066;
      }
      if (runner.state === GAME_STATES.PREVIEW || runner.state === GAME_STATES.TRANSITION_IN) {
        return 0;
      }
      return 0.066;
    }
    if (screen === SCREENS.LOTTERY) {
      return lotteryView.phase === 'IDLE' ? 0.05 : 0;
    }
    return 0.066;
  }

  return {
    mount() {
      runner.controller.setScreenWidth(dyEnv.screenWidth);
      assetLoader.preloadGroup('icons');
      assetLoader.preloadGroup('game');
      // New players skip the home menu and jump straight into Level 1 blind-driving!
      const isNewPlayer =
        !visitedHome &&
        storage.state.unlockedLevel <= 1 &&
        (storage.state.stats.gamesPlayed || 0) === 0 &&
        !storage.state.bestStars[1];
      if (isNewPlayer) {
        startLevel(1);
      } else {
        goHome();
      }
    },
    unmount() {
      runner.controller.reset();
      ui.cancelActivePress();
      shopView.onTouchEnd();
      lotteryView.onTouchEnd();
    },
    cancel() {
      runner.controller.reset();
      ui.cancelActivePress();
      shopView.onTouchEnd();
      lotteryView.onTouchEnd();
    },
    onLayoutChange() {
      runner.controller.setScreenWidth(dyEnv.screenWidth);
      requestUIRedraw();
    },
    dispose() {
      runner.controller.reset();
      ui.cancelActivePress();
    },
    update(dt) {
      if (dt > 0.001) {
        fpsSmooth = fpsSmooth * 0.92 + (1 / dt) * 0.08;
        lowPerfMode = fpsSmooth < 32;
      }
      ui.updateToast(dt);
      ui.updateJuice(dt);

      const hasToast = Boolean(ui.toast);
      const hasJuice = ui.hasActiveJuice();
      if (hasToast || hadToast || hasJuice || hadJuice) {
        requestUIRedraw();
      }
      hadToast = hasToast;
      hadJuice = hasJuice;

      if (modalsView.isOpen()) return;

      if (screen === SCREENS.HOME) {
        world.updateHomeBackdrop(dt);
      } else if (screen === SCREENS.GAME) {
        runner.update(dt);
        if (runner.state !== lastRunnerState) {
          const prevState = lastRunnerState;
          lastRunnerState = runner.state;
          requestUIRedraw();
          if (prevState !== GAME_STATES.RESULT && runner.state === GAME_STATES.RESULT && runner.earnedCoins > 0) {
            ui.spawnCoinRewardFromPoint(
              dyEnv.screenWidth / 2,
              dyEnv.screenHeight * 0.42,
              runner.earnedCoins,
              runner.earnedCoins >= 100 ? 16 : 12
            );
          }
        }
      } else if (screen === SCREENS.LOTTERY) {
        lotteryView.update(dt, lowPerfMode);
        if (lotteryView.pendingCoinBurstAmount > 0) {
          const amt = lotteryView.pendingCoinBurstAmount;
          lotteryView.pendingCoinBurstAmount = 0;
          ui.spawnCoinRewardFromPoint(
            dyEnv.screenWidth / 2,
            dyEnv.screenHeight * 0.44,
            amt,
            amt >= 180 ? 18 : 14
          );
        }
        if (lotteryView.isShowing3DShowcase()) {
          world.updateShowcase(dt, lotteryView.time);
        }
      } else if (screen === SCREENS.SHOP) {
        shopView.update(dt);
        if (shopView.isPreviewingVehicle()) {
          world.updateShowcase(dt, shopView.previewTime, { isDragging: shopView.isDraggingOrbit });
        } else if (shopView.isPreviewingDrive3D()) {
          world.updateTrailPreview(dt, { cameraMode: shopView.trailCameraMode });
        }
      } else if (screen === SCREENS.CODEX) {
        codexView.update(dt);
        if (codexView.isPreviewing()) {
          world.updateTrailPreview(dt, codexView.getPreviewDriveParams());
        }
      }
    },
    shouldRedrawUI(dt) {
      uiAccumDt += dt;
      const minInterval = getUIThrottleInterval();
      if (minInterval === 0 || uiAccumDt >= minInterval) {
        return true;
      }
      return false;
    },
    getWorldRenderConfig() {
      let worldMode = 'NONE';
      let shake = { x: 0, y: 0 };
      if (screen === SCREENS.HOME) {
        worldMode = 'HOME';
      } else if (screen === SCREENS.GAME) {
        worldMode = 'GAME';
        if (runner.state === GAME_STATES.RESULT && !runner.resultTauntDismissed) {
          shake = getImpactShake(runner.stateTime, 0.34, 10);
        } else if (runner.state === GAME_STATES.PLAYING) {
          shake = runner.getBumpShakeOffset();
        }
      } else if (screen === SCREENS.LOTTERY && lotteryView.isShowing3DShowcase()) {
        worldMode = 'SHOWCASE';
        shake = lotteryView.getShakeOffset();
      } else if (screen === SCREENS.SHOP && shopView.isPreviewingVehicle()) {
        worldMode = 'SHOWCASE';
      } else if (screen === SCREENS.SHOP && shopView.isPreviewingDrive3D()) {
        worldMode = 'GAME';
      } else if (screen === SCREENS.CODEX && codexView.isPreviewing()) {
        worldMode = 'GAME';
      }
      return { mode: worldMode, shakeX: shake.x, shakeY: shake.y };
    },
    renderUI(dt) {
      const uiDt = Math.max(dt, uiAccumDt);
      uiAccumDt = 0;
      ui.beginFrame();

      if (screen === SCREENS.HOME) {
        homeView.renderHome(ui, actions, uiDt);
      } else if (screen === SCREENS.LEVELS) {
        homeView.renderLevelSelect(ui, actions);
      } else if (screen === SCREENS.GAME) {
        if (runner.state === GAME_STATES.RESULT) {
          resultView.render(ui, runner, actions);
        } else {
          hudView.render(ui, runner, actions, uiDt);
        }
      } else if (screen === SCREENS.LOTTERY) {
        lotteryView.render(ui, actions);
      } else if (screen === SCREENS.SHOP) {
        shopView.render(ui, actions);
      } else if (screen === SCREENS.CODEX) {
        codexView.render(ui, actions);
      } else if (screen === SCREENS.CHECKIN) {
        checkinView.render(ui, actions);
      }

      modalsView.render(ui, actions);
      ui.drawJuiceOverlay();
      ui.drawToast();
    },
    input(type, x, y, event) {
      if (type === 'pointerdown') {
        if (
          screen === SCREENS.LOTTERY &&
          !modalsView.isOpen() &&
          lotteryView.onTouchStart(x, y, () => triggerSmartLeverPull())
        ) {
          requestUIRedraw();
          return;
        }

        const isDrivingHud =
          screen === SCREENS.GAME &&
          runner.state === GAME_STATES.PLAYING &&
          !modalsView.isOpen();
        const pressRes = ui.handleTouchStart(x, y, { immediate: isDrivingHud });
        if (pressRes) {
          requestUIRedraw();
          if (pressRes.fired) audioManager.playSfx('click', 0.65);
          return;
        }
        if (modalsView.isOpen()) return;

        if (screen === SCREENS.SHOP && shopView.isPreviewingVehicle()) {
          shopView.onTouchStart(x, y);
          return;
        }

        if (screen === SCREENS.GAME && runner.state === GAME_STATES.PLAYING && !runner.isEventPaused()) {
          runner.controller.onTouchStart(event.pointerId, x, y);
          requestUIRedraw();
        }
        return;
      }

      if (type === 'pointermove') {
        if (screen === SCREENS.LOTTERY && lotteryView.onTouchMove(x, y)) {
          requestUIRedraw();
          return;
        }
        if (screen === SCREENS.SHOP && shopView.onTouchMove(x, y, world)) {
          return;
        }
        if (screen !== SCREENS.GAME || runner.state !== GAME_STATES.PLAYING || runner.isEventPaused()) return;
        runner.controller.onTouchMove(
          event.pointerId,
          x,
          y,
          runner.level.difficulty.speedMode,
          {
            inverted: runner.isPoisonActive(),
            iceDrift: runner.isIceDriftActive(),
          }
        );
        return;
      }

      if (type === 'pointerup' || type === 'pointercancel') {
        if (ui.activePressId) {
          const clickedId = type === 'pointerup' ? ui.handleTouchEnd(x, y) : (ui.cancelActivePress(), null);
          requestUIRedraw();
          if (clickedId) audioManager.playSfx('click', 0.65);
          return;
        }
        if (screen === SCREENS.LOTTERY && lotteryView.onTouchEnd()) {
          requestUIRedraw();
          return;
        }
        if (screen === SCREENS.SHOP && shopView.onTouchEnd()) {
          return;
        }
        runner.controller.onTouchEnd(event.pointerId, {
          iceDrift: runner.isIceDriftActive(),
        });
        requestUIRedraw();
      }
    },
  };
}
