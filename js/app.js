import { weappEnv } from './libs/weapp-three-adapter';
import { ECONOMY_CONFIG, GAME_STATES, SCREENS } from './config/game-config';
import { getLevelById, TOTAL_LEVELS } from './config/levels';
import { storage } from './core/storage';
import { assetLoader } from './core/asset-loader';
import { audioManager } from './core/audio-manager';
import { adManager } from './core/ad-manager';
import {
  getLaunchChallenge,
  initWeChatShareMenu,
  shareLotterySSR,
  shareResultCard,
} from './core/share-manager';
import {
  initRuntimeGuards,
  initUpdateManager,
  openOfficialPrivacyContract,
} from './core/wx-platform';
import { WorldScene } from './scene3d/world-scene';
import { LevelRunner } from './gameplay/level-runner';
import { UIRenderer } from './ui/ui-renderer';
import { HomeView } from './ui/home-view';
import { HudView } from './ui/hud-view';
import { ResultView } from './ui/result-view';
import { getImpactShake } from './ui/taunt-slam';
import { LotteryView } from './ui/lottery-view';
import { ShopView } from './ui/shop-view';
import { EventCodexView } from './ui/codex-view';
import { CheckinView, grantCheckinGrandBonus, grantCheckinReward } from './ui/checkin-view';
import { ModalsView } from './ui/modals-view';
import { JuiceLabView } from './ui/juice-lab-view';

export class GameApp {
  constructor() {
    assetLoader.preloadAll();
    this.screen = SCREENS.HOME;
    this.world = new WorldScene();
    this.ui = new UIRenderer();
    this.world.attachUICanvas(this.ui.canvas);

    this.runner = new LevelRunner(this.world, weappEnv.screenWidth);
    this.homeView = new HomeView();
    this.hudView = new HudView();
    this.resultView = new ResultView();
    this.lotteryView = new LotteryView();
    this.shopView = new ShopView();
    this.codexView = new EventCodexView();
    this.checkinView = new CheckinView();
    this.modalsView = new ModalsView();
    this.juiceLabView = new JuiceLabView();

    this.paused = false;
    this.lastFrameTs = Date.now();
    this.fpsSmooth = 60;
    this.lowPerfMode = false;
    this.aniId = 0;

    // UI redraw throttling state (avoids 60fps 5MB CanvasTexture uploads on static/home screens)
    this.uiDirty = true;
    this.uiAccumDt = 0;
    this.lastRunnerState = null;
    this.hadToast = false;
    this.hadMockAd = false;
    this.hadJuice = false;

    // Cache actions once instead of allocating ~40 closures every frame
    this.actions = this.buildActions();

    assetLoader.setOnAnyImageLoaded(() => this.requestUIRedraw());

    // Load live desert scene for Home backdrop
    this.world.loadLevel(getLevelById(storage.state.unlockedLevel), {
      vehicleId: storage.state.equippedVehicle,
      trailId: storage.getEffectiveTrailId().trailId,
      vfxId: storage.getEffectiveVfxId().vfxId,
    });

    initWeChatShareMenu();
    this.updateController = initUpdateManager(() => (
      this.screen === SCREENS.HOME && !this.modalsView.isOpen()
    ));
    initRuntimeGuards({
      onLowMemory: () => {
        this.lowPerfMode = true;
      },
      onRuntimeError: () => {
        this.runner.controller.reset();
        this.ui.cancelActivePress();
        this.shopView.onTouchEnd();
        this.lotteryView.onTouchEnd();
      },
    });
    this.bindLifecycleEvents();
    this.bindTouchEvents();

    // Enter Home directly (aligned with save-princess WeChat review compliance:
    // CADPA 8+ badge, full Health Gaming Notice & clickable Privacy Policy on Home + Settings)
    this.checkLaunchChallenge();

    this.startLoop();
  }

  bindLifecycleEvents() {
    if (typeof wx === 'undefined') return;
    try {
      if (wx.onHide) {
        wx.onHide(() => {
          this.paused = true;
          audioManager.stopBgm();
          this.runner.controller.reset();
        });
      }
      if (wx.onShow) {
        wx.onShow(() => {
          this.paused = false;
          this.lastFrameTs = Date.now();
          if (storage.state.settings.bgmOn && audioManager.unlocked) {
            audioManager.playBgm(this.screen === SCREENS.LOTTERY ? 'bgm_lottery' : 'bgm_desert');
          }
        });
      }
      if (wx.onAudioInterruptionBegin) {
        wx.onAudioInterruptionBegin(() => {
          audioManager.stopBgm();
        });
      }
      if (wx.onAudioInterruptionEnd) {
        wx.onAudioInterruptionEnd(() => {
          if (!this.paused && storage.state.settings.bgmOn && audioManager.unlocked) {
            audioManager.playBgm(this.screen === SCREENS.LOTTERY ? 'bgm_lottery' : 'bgm_desert');
          }
        });
      }
    } catch (e) {
      console.warn('Lifecycle hook setup warning:', e);
    }
  }

  checkLaunchChallenge() {
    const challenge = getLaunchChallenge();
    if (challenge && challenge.ghostPoints) {
      this.ui.showToast(`收到好友挑战：第${challenge.levelId}关 (${challenge.challengerScore}分)！`, 3.0);
      this.startLevel(challenge.levelId, { ghostPoints: challenge.ghostPoints });
    }
  }

  triggerSmartLeverPull() {
    const actions = this.actions;
    if (storage.getFreeDrawsRemaining() > 0) {
      actions.onDrawFree();
    } else if (storage.getVideoDrawsRemaining() > 0) {
      actions.onDrawVideo();
    } else if (storage.getCoinDrawsRemaining() > 0) {
      actions.onDrawCoin();
    } else {
      this.ui.showToast('今日拉杆次数已用完，明天再来吧！', 1.8);
    }
  }

  bindTouchEvents() {
    if (typeof wx === 'undefined') return;

    wx.onTouchStart((e) => {
      audioManager.unlockByUserGesture();
      const touch = e.changedTouches && e.changedTouches[0];
      if (!touch) return;
      const x = touch.clientX;
      const y = touch.clientY;

      // Support physically dragging down the 3x3 slot machine lever
      if (
        this.screen === SCREENS.LOTTERY &&
        !this.modalsView.isOpen() &&
        !adManager.isShowingMock() &&
        this.lotteryView.onTouchStart(x, y, () => this.triggerSmartLeverPull())
      ) {
        this.requestUIRedraw();
        return;
      }

      // In UI Juice Lab, route touchStart directly for real 0ms -8% press squish!
      if (this.screen === SCREENS.JUICE_LAB && !adManager.isShowingMock() && !this.modalsView.isOpen()) {
        if (this.juiceLabView.onTouchStart(x, y, this.ui)) {
          this.requestUIRedraw();
        }
        return;
      }

      // Let active UI hitboxes handle taps with 0ms -8% press squish (immediate dispatch during fast driving HUD!)
      const isDrivingHud =
        this.screen === SCREENS.GAME &&
        this.runner.state === GAME_STATES.PLAYING &&
        !adManager.isShowingMock() &&
        !this.modalsView.isOpen();
      const pressRes = this.ui.handleTouchStart(x, y, { immediate: isDrivingHud });
      if (pressRes) {
        this.requestUIRedraw();
        if (pressRes.fired) {
          audioManager.playSfx('click', 0.65);
        }
        return;
      }
      if (adManager.isShowingMock() || this.modalsView.isOpen()) return;

      // In Shop 360° Vehicle Preview, dragging anywhere outside buttons orbits the 3D turntable
      if (this.screen === SCREENS.SHOP && this.shopView.isPreviewingVehicle()) {
        this.shopView.onTouchStart(x, y);
        return;
      }

      // In PLAYING state, touching ANY point on screen immediately starts swipe steering (unless paused by event roulette!)
      if (this.screen === SCREENS.GAME && this.runner.state === GAME_STATES.PLAYING && !this.runner.isEventPaused()) {
        this.runner.controller.onTouchStart(touch.identifier, x, y);
        this.requestUIRedraw();
      }
    });

    wx.onTouchMove((e) => {
      const touch = e.changedTouches && e.changedTouches[0];
      if (!touch) return;

      if (this.screen === SCREENS.LOTTERY && this.lotteryView.onTouchMove(touch.clientX, touch.clientY)) {
        this.requestUIRedraw();
        return;
      }
      if (this.screen === SCREENS.SHOP && this.shopView.onTouchMove(touch.clientX, touch.clientY, this.world)) {
        return;
      }
      if (this.screen !== SCREENS.GAME || this.runner.state !== GAME_STATES.PLAYING || this.runner.isEventPaused()) return;
      this.runner.controller.onTouchMove(
        touch.identifier,
        touch.clientX,
        touch.clientY,
        this.runner.level.difficulty.speedMode,
        {
          inverted: this.runner.isPoisonActive(),
          iceDrift: this.runner.isIceDriftActive(),
        }
      );
    });

    const onEnd = (e) => {
      const touch = e.changedTouches && e.changedTouches[0];
      if (!touch) return;
      if (this.screen === SCREENS.JUICE_LAB) {
        if (this.juiceLabView.onTouchEnd(touch.clientX, touch.clientY, this.ui)) {
          this.requestUIRedraw();
        }
        return;
      }
      // Dispatch 0ms-squished button release spring bounce & onClick
      if (this.ui.activePressId) {
        const clickedId = this.ui.handleTouchEnd(touch.clientX, touch.clientY);
        this.requestUIRedraw();
        if (clickedId) {
          audioManager.playSfx('click', 0.65);
        }
        return;
      }
      if (this.screen === SCREENS.LOTTERY && this.lotteryView.onTouchEnd()) {
        this.requestUIRedraw();
        return;
      }
      if (this.screen === SCREENS.SHOP && this.shopView.onTouchEnd()) {
        return;
      }
      this.runner.controller.onTouchEnd(touch.identifier, {
        iceDrift: this.runner.isIceDriftActive(),
      });
      this.requestUIRedraw();
    };
    wx.onTouchEnd(onEnd);
    wx.onTouchCancel(onEnd);
  }

  requestUIRedraw() {
    this.uiDirty = true;
  }

  goHome() {
    this.screen = SCREENS.HOME;
    this.lotteryView.closeReveal();
    this.shopView.closePreview();
    this.codexView.closePreview();
    audioManager.playBgm('bgm_desert');
    this.world.loadLevel(getLevelById(storage.state.unlockedLevel), {
      vehicleId: storage.state.equippedVehicle,
      trailId: storage.getEffectiveTrailId().trailId,
      vfxId: storage.getEffectiveVfxId().vfxId,
    });
    this.requestUIRedraw();
    if (this.updateController) {
      this.updateController.tryPrompt();
    }
  }

  openLottery() {
    this.screen = SCREENS.LOTTERY;
    this.lotteryView.closeReveal();
    this.shopView.closePreview();
    this.world.resetShowcaseOrbit({ yaw: 0.5, pitch: 0.52, autoSpinSpeed: 1.15 });
    assetLoader.preloadGroup('lottery');
    assetLoader.preloadGroup('icons');
    assetLoader.preloadGroup('game');
    audioManager.playBgm('bgm_lottery');
    this.requestUIRedraw();
    if (this.updateController) {
      this.updateController.tryPrompt();
    }
  }

  startLevel(levelId, options = {}) {
    this.screen = SCREENS.GAME;
    assetLoader.preloadGroup('game');
    audioManager.playBgm('bgm_desert');
    this.runner.startLevel(levelId, options);
    this.requestUIRedraw();
    if (this.updateController) {
      this.updateController.tryPrompt();
    }
  }

  handleAdOutcome(res, onSuccess) {
    if (res && res.completed) {
      onSuccess();
    } else if (res && (res.failed || res.unconfigured)) {
      this.ui.showToast('视频广告暂不可用，请稍后再试', 2.0);
    }
    this.requestUIRedraw();
    if (this.updateController) {
      this.updateController.tryPrompt();
    }
  }

  buildActions() {
    return {
      // Compliance & settings actions
      onOpenAgeAdvisory: () => this.modalsView.open('age'),
      onOpenPrivacy: () => this.modalsView.open('privacy'),
      onOpenOfficialPrivacy: () => {
        openOfficialPrivacyContract({
          onFail: () => this.ui.showToast('当前环境暂不支持打开微信官方隐私页', 1.8),
        });
      },
      onOpenSettings: () => this.modalsView.open('settings'),
      onResetProgress: () => {
        storage.resetProgress();
        audioManager.playSfx('click', 0.7);
        this.goHome();
        this.ui.showToast('已重置本地游戏进度', 2.0);
      },
      onToggleBgm: () => {
        const on = audioManager.toggleBgm();
        this.ui.showToast(on ? '背景音乐已开启' : '背景音乐已关闭', 1.2);
      },
      onToggleSfx: () => {
        const on = audioManager.toggleSfx();
        this.ui.showToast(on ? '游戏音效已开启' : '游戏音效已关闭', 1.2);
      },
      onToggleVibrate: () => {
        const on = storage.toggleVibrate();
        this.ui.showToast(on ? '触觉震动已开启' : '触觉震动已关闭', 1.2);
      },

      // Home navigation
      onStartLevel: (levelId) => this.startLevel(levelId),
      onOpenLevels: () => {
        this.screen = SCREENS.LEVELS;
        const maxPage = Math.max(0, Math.ceil(TOTAL_LEVELS / 5) - 1);
        this.homeView.levelPage = Math.min(maxPage, Math.floor(Math.max(0, storage.state.unlockedLevel - 1) / 5));
        assetLoader.preloadGroup('icons');
        this.requestUIRedraw();
      },
      onOpenShop: () => {
        this.screen = SCREENS.SHOP;
        this.shopView.closePreview();
        assetLoader.preloadGroup('icons');
        assetLoader.preloadGroup('game');
        this.requestUIRedraw();
      },
      onOpenCodex: () => {
        this.screen = SCREENS.CODEX;
        this.codexView.closePreview();
        assetLoader.preloadGroup('icons');
        assetLoader.preloadGroup('game');
        assetLoader.preloadGroup('lottery');
        this.requestUIRedraw();
      },
      onOpenCheckin: () => {
        this.screen = SCREENS.CHECKIN;
        assetLoader.preloadGroup('icons');
        assetLoader.preloadGroup('game');
        this.requestUIRedraw();
      },
      onOpenLottery: () => this.openLottery(),
      onOpenJuiceLab: () => {
        this.screen = SCREENS.JUICE_LAB;
        this.juiceLabView.enter();
        assetLoader.preloadGroup('icons');
        this.requestUIRedraw();
      },
      onBackHome: () => this.goHome(),

      // Gameplay HUD actions
      onToggleItem: (itemId) => {
        this.runner.togglePregameItem(itemId);
      },
      onLaunchNow: () => this.runner.launchNow(),
      onDronePeek: () => {
        if (!this.runner.triggerDronePeek()) {
          this.ui.showToast('无人机数量不足', 1.4);
        }
      },
      onRadarPulse: () => {
        if (!this.runner.triggerRadarPulse()) {
          this.ui.showToast('透视脉冲数量不足或正在生效', 1.4);
        }
      },
      onActivateShield: () => {
        if (!this.runner.triggerShieldItem()) {
          this.ui.showToast(this.runner.shieldActive ? '护盾已生效中' : '护盾容错数量不足', 1.4);
        }
      },
      onFreePeek: () => {
        if (!this.runner.triggerFreePeek()) {
          this.ui.showToast('本局免费偷看次数已用完', 1.4);
        }
      },
      onFinishNow: () => this.runner.finishManually(),
      onRestart: () => this.startLevel(this.runner.level.levelId, { ghostPoints: this.runner.ghostPoints }),

      // Result actions
      onReplay: () => this.startLevel(this.runner.level.levelId),
      onNextLevel: () => this.startLevel(Math.min(TOTAL_LEVELS, this.runner.level.levelId + 1)),
      onShare: () => {
        // Render 1 fresh frame synchronously before snapshot since preserveDrawingBuffer is false
        this.world.render({ mode: 'GAME', shakeX: 0, shakeY: 0 });
        shareResultCard({
          levelId: this.runner.level.levelId,
          levelName: this.runner.level.name,
          score: this.runner.result.score,
          rankTitle: this.runner.result.rank.title,
          playerPoints: this.runner.playerPoints,
          canvas: weappEnv.canvas,
        });
      },
      onWatchSettlementAd: () => {
        const mode = this.runner.getSettlementAdMode();
        if (mode.claimed) return;
        adManager.showRewardedVideo(mode.label).then((res) => {
          this.handleAdOutcome(res, () => {
            const msg = this.runner.applySettlementAdReward();
            if (msg) {
              if (mode.mode === 'double_coins') {
                const bonus = mode.bonusCoins || this.runner.baseEarnedCoins || this.runner.earnedCoins || 0;
                this.ui.spawnCoinRewardFromButton('res_video_ad', bonus, 18);
              } else {
                audioManager.playSfx('win_normal', 0.8);
              }
              this.ui.showToast(msg, 2.2);
            }
          });
        });
      },
      onClaimChest: () => {
        const res = storage.claimChestMilestone();
        if (!res.claimed) return;
        this.ui.spawnCoinRewardFromButton('res_claim_chest', res.coins, 16);
        this.ui.showToast(`开启幸运补给箱：获得 +${res.coins} 金币！`, 2.2);
        this.requestUIRedraw();
      },

      // 3x3 Slot Machine actions
      onPullLever: () => this.triggerSmartLeverPull(),
      onDrawFree: () => {
        this.lotteryView.startSpin('free', this.world, weappEnv.screenWidth, weappEnv.screenHeight);
      },
      onDrawCoin: () => {
        if (storage.getCoinDrawsRemaining() <= 0) {
          this.ui.showToast('今日金币启动次数已达上限 (5次)', 1.8);
          return;
        }
        if (storage.state.coins < ECONOMY_CONFIG.COIN_DRAW_COST) {
          this.ui.showToast(`金币不足 ${ECONOMY_CONFIG.COIN_DRAW_COST}，快去闯关赚金币吧`, 1.8);
          return;
        }
        this.lotteryView.startSpin('coin', this.world, weappEnv.screenWidth, weappEnv.screenHeight);
      },
      onDrawVideo: () => {
        adManager.showRewardedVideo('启动复古幸运拉杆机 +1 次').then((res) => {
          this.handleAdOutcome(res, () => {
            this.lotteryView.startSpin('video', this.world, weappEnv.screenWidth, weappEnv.screenHeight);
          });
        });
      },
      onSSREquipped: (label) => {
        this.ui.showToast(`已装备 ${label}！`, 2.0);
      },
      onShareSSR: (label) => {
        this.world.render({ mode: 'SHOWCASE', shakeX: 0, shakeY: 0 });
        shareLotterySSR({ rewardLabel: label, canvas: weappEnv.canvas });
      },
      onRevealClosed: () => {},

      // Shop actions
      onBuyItem: (item) => {
        if (!storage.spendCoins(item.price)) {
          this.ui.showToast('金币不足！', 1.5);
          return;
        }
        storage.addItem(item.id, 1);
        audioManager.playSfx('win_normal', 0.7);
        this.ui.showToast(`购买成功：${item.name} ×1`, 1.6);
      },
      onBuyVehicle: (v) => {
        if (!storage.spendCoins(v.price)) {
          this.ui.showToast('金币不足！', 1.5);
          return;
        }
        storage.unlockVehicle(v.id);
        storage.equipVehicle(v.id);
        audioManager.playSfx('win_normal', 0.8);
        this.ui.showToast(`已购买并装备「${v.name}」！`, 1.8);
      },
      onEquipVehicle: (v) => {
        storage.equipVehicle(v.id);
        this.ui.showToast(`已装备「${v.name}」`, 1.4);
      },
      onBuyTrail: (t) => {
        if (!storage.spendCoins(t.price)) {
          this.ui.showToast('金币不足！', 1.5);
          return;
        }
        storage.unlockTrail(t.id);
        storage.equipTrail(t.id);
        audioManager.playSfx('win_normal', 0.8);
        this.ui.showToast(`已购买并装备车辙「${t.name}」！`, 1.8);
      },
      onEquipTrail: (t) => {
        storage.equipTrail(t.id);
        this.ui.showToast(`已切换车辙「${t.name}」`, 1.4);
      },
      onBuyVfx: (vfx) => {
        if (!storage.spendCoins(vfx.price)) {
          this.ui.showToast('金币不足！', 1.5);
          return;
        }
        storage.unlockVfx(vfx.id);
        storage.equipVfx(vfx.id);
        audioManager.playSfx('win_normal', 0.8);
        this.ui.showToast(`已购买并装备拖尾「${vfx.name}」！`, 1.8);
      },
      onEquipVfx: (vfx) => {
        storage.equipVfx(vfx.id);
        this.ui.showToast(`已切换拖尾「${vfx.name}」`, 1.4);
      },
      onPreviewVehicle: (v) => {
        assetLoader.preloadGroup('lottery');
        this.world.setShowcaseItem('vehicle', v.id);
        this.world.resetShowcaseOrbit({ yaw: 0.65, pitch: 0.58, autoSpinSpeed: 0 });
        this.shopView.openPreview('vehicle', v);
        this.requestUIRedraw();
      },
      onPreviewTrail: (t) => {
        assetLoader.preloadGroup('game');
        assetLoader.preloadGroup('lottery');
        this.world.startTrailPreview({
          vehicleId: storage.state.equippedVehicle,
          trailId: t.id,
          vfxId: storage.getEffectiveVfxId().vfxId,
        });
        this.shopView.openPreview('trail', t);
        this.requestUIRedraw();
      },
      onPreviewVfx: (vfx) => {
        assetLoader.preloadGroup('game');
        assetLoader.preloadGroup('lottery');
        this.world.startTrailPreview({
          vehicleId: storage.state.equippedVehicle,
          trailId: storage.getEffectiveTrailId().trailId,
          vfxId: vfx.id,
        });
        this.shopView.openPreview('vfx', vfx);
        this.requestUIRedraw();
      },
      onGoLottery: () => this.openLottery(),

      // Event Codex live 3D+2D preview actions
      onPreviewCodexEntry: (entry) => {
        assetLoader.preloadGroup('game');
        assetLoader.preloadGroup('lottery');
        if (entry.previewKind === 'trial' && entry.trialKind === 'trail') {
          this.world.startTrailPreview({
            vehicleId: storage.state.equippedVehicle,
            trailId: entry.targetId,
            vfxId: storage.getEffectiveVfxId().vfxId,
          });
        } else if (entry.previewKind === 'trial' && entry.trialKind === 'vfx') {
          this.world.startTrailPreview({
            vehicleId: storage.state.equippedVehicle,
            trailId: storage.getEffectiveTrailId().trailId,
            vfxId: entry.targetId,
          });
        } else if (entry.eventId === 'ssr_permanent') {
          this.world.startTrailPreview({
            vehicleId: 'ufo_saucer',
            trailId: 'rainbow_prism',
            vfxId: 'vfx_star',
          });
        } else {
          this.world.startTrailPreview({
            vehicleId: storage.state.equippedVehicle,
            trailId: storage.getEffectiveTrailId().trailId,
            vfxId: storage.getEffectiveVfxId().vfxId,
          });
        }
        this.codexView.openPreview(entry);
        this.requestUIRedraw();
      },
      onCloseCodexPreview: () => {
        this.requestUIRedraw();
      },

      // Check-in actions (strict personal 7-day cycle; 7 daily rewards + cumulative 7/7 grand prize; max 2 video makeups)
      onClaimCheckin: (reward, isDouble) => {
        const st = storage.getCheckinStatus();
        if (!st.canClaimToday || reward.day !== st.currentDay) {
          this.ui.showToast('今日已签到，请明日再来！', 1.6);
          return;
        }
        if (isDouble) {
          adManager.showRewardedVideo('双倍领取每日签到奖励').then((res) => {
            this.handleAdOutcome(res, () => {
              const msg = grantCheckinReward(reward, 2);
              storage.markCheckinClaimed(reward.day, false);
              if (reward.type === 'coins') {
                this.ui.spawnCoinRewardFromPoint(weappEnv.screenWidth / 2, weappEnv.screenHeight * 0.72, reward.amount * 2, 16);
              } else {
                audioManager.playSfx('win_normal', 0.85);
              }
              this.ui.showToast(`双倍领取成功：${msg}`, 2.2);
            });
          });
        } else {
          const msg = grantCheckinReward(reward, 1);
          storage.markCheckinClaimed(reward.day, false);
          if (reward.type === 'coins') {
            this.ui.spawnCoinRewardFromPoint(weappEnv.screenWidth / 2, weappEnv.screenHeight * 0.72, reward.amount, 14);
          } else {
            audioManager.playSfx('win_normal', 0.8);
          }
          this.ui.showToast(`签到成功：${msg}`, 2.0);
        }
      },
      onClaimCheckinGrandBonus: () => {
        const st = storage.getCheckinStatus();
        if (!st.canClaimGrandBonus) {
          this.ui.showToast(`累计签满 7 天即可领取（当前 ${st.claimedCount}/7）`, 1.8);
          return;
        }
        const res = grantCheckinGrandBonus(st.round);
        storage.markCheckinGrandBonusClaimed(res.revealedPrize);
        audioManager.playSfx('win_ssr', 0.95);
        audioManager.vibrateLong();
        this.ui.showToast(`满签 7 天大礼：${res.message}`, 2.6);
      },
      onMakeupCheckin: (reward) => {
        const st = storage.getCheckinStatus();
        if (!st.missedDays.includes(reward.day)) {
          this.ui.showToast('仅支持补签已漏签的日期！', 1.6);
          return;
        }
        if (st.makeupRemaining <= 0) {
          this.ui.showToast('本轮补签次数已用完（最多 2 次）', 1.8);
          return;
        }
        adManager.showRewardedVideo(`补签第 ${reward.day} 天奖励`).then((res) => {
          this.handleAdOutcome(res, () => {
            const msg = grantCheckinReward(reward, 1);
            storage.markCheckinClaimed(reward.day, true);
            if (reward.type === 'coins') {
              this.ui.spawnCoinRewardFromPoint(weappEnv.screenWidth / 2, weappEnv.screenHeight * 0.56, reward.amount, 14);
            } else {
              audioManager.playSfx('win_normal', 0.85);
            }
            this.ui.showToast(`补签成功：${msg}`, 2.0);
          });
        });
      },
    };
  }

  update(dt) {
    if (this.paused) return;

    if (dt > 0.001) {
      this.fpsSmooth = this.fpsSmooth * 0.92 + (1 / dt) * 0.08;
      this.lowPerfMode = this.fpsSmooth < 32;
    }

    adManager.update(dt);
    this.ui.updateToast(dt);
    this.ui.updateJuice(dt);

    const hasToast = Boolean(this.ui.toast);
    const hasMockAd = adManager.isShowingMock();
    const hasJuice = this.ui.hasActiveJuice();
    if (hasToast || this.hadToast || hasMockAd || this.hadMockAd || hasJuice || this.hadJuice) {
      this.uiDirty = true;
    }
    this.hadToast = hasToast;
    this.hadMockAd = hasMockAd;
    this.hadJuice = hasJuice;

    if (this.modalsView.isOpen()) return;

    if (this.screen === SCREENS.HOME) {
      this.world.updateHomeBackdrop(dt);
    } else if (this.screen === SCREENS.GAME) {
      this.runner.update(dt);
      if (this.runner.state !== this.lastRunnerState) {
        const prevState = this.lastRunnerState;
        this.lastRunnerState = this.runner.state;
        this.uiDirty = true;
        // Fire 150ms Bezier coin flight upon entering Result screen!
        if (prevState !== GAME_STATES.RESULT && this.runner.state === GAME_STATES.RESULT && this.runner.earnedCoins > 0) {
          this.ui.spawnCoinRewardFromPoint(
            weappEnv.screenWidth / 2,
            weappEnv.screenHeight * 0.42,
            this.runner.earnedCoins,
            this.runner.earnedCoins >= 100 ? 16 : 12
          );
        }
      }
    } else if (this.screen === SCREENS.LOTTERY) {
      this.lotteryView.update(dt, this.lowPerfMode);
      if (this.lotteryView.pendingCoinBurstAmount > 0) {
        const amt = this.lotteryView.pendingCoinBurstAmount;
        this.lotteryView.pendingCoinBurstAmount = 0;
        this.ui.spawnCoinRewardFromPoint(
          weappEnv.screenWidth / 2,
          weappEnv.screenHeight * 0.44,
          amt,
          amt >= 180 ? 18 : 14
        );
      }
      if (this.lotteryView.isShowing3DShowcase()) {
        this.world.updateShowcase(dt, this.lotteryView.time);
      }
    } else if (this.screen === SCREENS.SHOP) {
      this.shopView.update(dt);
      if (this.shopView.isPreviewingVehicle()) {
        this.world.updateShowcase(dt, this.shopView.previewTime, {
          isDragging: this.shopView.isDraggingOrbit,
        });
      } else if (this.shopView.isPreviewingDrive3D()) {
        this.world.updateTrailPreview(dt, {
          cameraMode: this.shopView.trailCameraMode,
        });
      }
    } else if (this.screen === SCREENS.CODEX) {
      this.codexView.update(dt);
      if (this.codexView.isPreviewing()) {
        this.world.updateTrailPreview(dt, this.codexView.getPreviewDriveParams());
      }
    } else if (this.screen === SCREENS.JUICE_LAB) {
      this.juiceLabView.update(dt);
    }
  }

  getUIThrottleInterval() {
    if (this.ui.hasActiveJuice()) return 0; // 60fps during button squish, Bezier coin flight & 1.2x pill pop
    if (this.modalsView.isOpen()) return Infinity; // Purely event-driven when idle
    if (this.screen === SCREENS.LEVELS || this.screen === SCREENS.SHOP || this.screen === SCREENS.CHECKIN) {
      return Infinity; // Static UI pages & 3D preview overlays: 0fps idle UI while 3D renders at 60fps
    }
    if (this.screen === SCREENS.CODEX) {
      if (this.codexView.isPreviewing() && this.codexView.preview.previewKind === 'event') {
        return 0; // 60fps for live 2D screen event effects (ink splat, coin rain, speed lines, poison/ice pulse)
      }
      return Infinity;
    }
    if (this.screen === SCREENS.HOME) {
      return this.lowPerfMode ? 0.08 : 0.033; // Smooth 30fps inviting CTA breathing while 3D orbits at 60fps
    }
    if (this.screen === SCREENS.GAME) {
      if (this.runner.state === GAME_STATES.RESULT) {
        const slamming = Boolean(
          this.runner.resultTaunt &&
          !this.runner.resultTauntDismissed &&
          this.runner.stateTime < 2.45
        );
        return slamming ? 0 : 0.033; // 60fps during slam, smooth 30fps for Zeigarnik 1Hz/2Hz CTA breathing light
      }
      if (this.runner.state === GAME_STATES.PLAYING) {
        if (
          this.runner.controller.isDragging ||
          this.runner.stateTime < 3.3 ||
          this.runner.hasActiveVisualEffect()
        ) {
          return 0;
        }
        return 0.066; // ~15fps progress bar refresh while cruising cleanly
      }
      if (this.runner.state === GAME_STATES.PREVIEW || this.runner.state === GAME_STATES.TRANSITION_IN) {
        return 0; // 60fps for punchy 3-2-1-GO! arcade countdown slam & sparks
      }
      return 0.066; // ~15fps for TRANSITION_OUT
    }
    if (this.screen === SCREENS.JUICE_LAB) {
      return 0; // Full 60fps in UI Juice Lab for 0ms squish, 2Hz breathing light & 150ms Bezier coin flight
    }
    if (this.screen === SCREENS.LOTTERY) {
      return this.lotteryView.phase === 'IDLE' ? 0.05 : 0; // 20fps idle marquee, 60fps spinning & reveal
    }
    return 0.066;
  }

  render(dt) {
    let worldMode = 'NONE';
    let shake = { x: 0, y: 0 };

    if (this.screen === SCREENS.HOME) {
      worldMode = 'HOME';
    } else if (this.screen === SCREENS.GAME) {
      worldMode = 'GAME';
      if (this.runner.state === GAME_STATES.RESULT && !this.runner.resultTauntDismissed) {
        shake = getImpactShake(this.runner.stateTime, 0.34, 10);
      } else if (this.runner.state === GAME_STATES.PLAYING) {
        shake = this.runner.getBumpShakeOffset();
      }
    } else if (this.screen === SCREENS.LOTTERY && this.lotteryView.isShowing3DShowcase()) {
      worldMode = 'SHOWCASE';
      shake = this.lotteryView.getShakeOffset();
    } else if (this.screen === SCREENS.SHOP && this.shopView.isPreviewingVehicle()) {
      worldMode = 'SHOWCASE';
    } else if (this.screen === SCREENS.SHOP && this.shopView.isPreviewingDrive3D()) {
      worldMode = 'GAME';
    } else if (this.screen === SCREENS.CODEX && this.codexView.isPreviewing()) {
      worldMode = 'GAME';
    }

    this.uiAccumDt += dt;
    const minInterval = this.getUIThrottleInterval();
    const shouldRedrawUI = this.uiDirty || (minInterval === 0) || (this.uiAccumDt >= minInterval);

    if (shouldRedrawUI) {
      const uiDt = this.uiAccumDt;
      this.uiAccumDt = 0;
      this.uiDirty = false;

      const actions = this.actions;
      this.ui.beginFrame();

      if (this.screen === SCREENS.HOME) {
        this.homeView.renderHome(this.ui, actions, uiDt);
      } else if (this.screen === SCREENS.LEVELS) {
        this.homeView.renderLevelSelect(this.ui, actions);
      } else if (this.screen === SCREENS.GAME) {
        if (this.runner.state === GAME_STATES.RESULT) {
          this.resultView.render(this.ui, this.runner, actions);
        } else {
          this.hudView.render(this.ui, this.runner, actions, uiDt);
        }
      } else if (this.screen === SCREENS.LOTTERY) {
        this.lotteryView.render(this.ui, actions);
      } else if (this.screen === SCREENS.SHOP) {
        this.shopView.render(this.ui, actions);
      } else if (this.screen === SCREENS.CODEX) {
        this.codexView.render(this.ui, actions);
      } else if (this.screen === SCREENS.CHECKIN) {
        this.checkinView.render(this.ui, actions);
      } else if (this.screen === SCREENS.JUICE_LAB) {
        this.juiceLabView.render(this.ui, actions);
      }

      // Modals, Flying Coins Juice Overlay & Mock Ad render strictly above base screen
      this.modalsView.render(this.ui, actions);
      this.ui.drawJuiceOverlay();
      this.ui.drawToast();
      this.ui.drawMockAdOverlay(adManager);

      this.world.markUIDirty();
    }

    this.world.render({ mode: worldMode, shakeX: shake.x, shakeY: shake.y });
  }

  startLoop() {
    const tick = () => {
      const now = Date.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTs) / 1000));
      this.lastFrameTs = now;

      this.update(dt);
      this.render(dt);

      this.aniId = requestAnimationFrame(tick);
    };
    this.aniId = requestAnimationFrame(tick);
  }
}
