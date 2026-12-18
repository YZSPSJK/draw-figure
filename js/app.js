import { weappEnv } from './libs/weapp-three-adapter';
import { ECONOMY_CONFIG, GAME_STATES, SCREENS } from './config/game-config';
import { getLevelById } from './config/levels';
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
import { WorldScene } from './scene3d/world-scene';
import { LevelRunner } from './gameplay/level-runner';
import { UIRenderer } from './ui/ui-renderer';
import { HomeView } from './ui/home-view';
import { HudView } from './ui/hud-view';
import { ResultView } from './ui/result-view';
import { LotteryView } from './ui/lottery-view';
import { ShopView } from './ui/shop-view';
import { CheckinView, grantCheckinReward } from './ui/checkin-view';
import { ModalsView } from './ui/modals-view';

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
    this.checkinView = new CheckinView();
    this.modalsView = new ModalsView();

    this.paused = false;
    this.lastFrameTs = Date.now();
    this.fpsSmooth = 60;
    this.lowPerfMode = false;
    this.aniId = 0;

    // Load live desert scene for Home backdrop
    this.world.loadLevel(getLevelById(storage.state.unlockedLevel), {
      vehicleId: storage.state.equippedVehicle,
      trailId: storage.getEffectiveTrailId().trailId,
    });

    initWeChatShareMenu();
    this.bindLifecycleEvents();
    this.bindTouchEvents();

    // First-launch privacy consent modal (WeChat review compliance)
    if (!storage.state.privacyAccepted) {
      this.modalsView.open('privacy');
    } else {
      this.checkLaunchChallenge();
    }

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
    const actions = this.buildActions();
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
        return;
      }

      // Let active UI hitboxes handle taps first (HUD pills, modals, mock ad)
      const hitId = this.ui.handleTap(x, y);
      if (hitId) {
        audioManager.playSfx('click', 0.65);
        return;
      }
      if (adManager.isShowingMock() || this.modalsView.isOpen()) return;

      // In PLAYING state, touching ANY point on screen immediately starts swipe steering
      if (this.screen === SCREENS.GAME && this.runner.state === GAME_STATES.PLAYING) {
        this.runner.controller.onTouchStart(touch.identifier, x, y);
      }
    });

    wx.onTouchMove((e) => {
      const touch = e.changedTouches && e.changedTouches[0];
      if (!touch) return;

      if (this.screen === SCREENS.LOTTERY && this.lotteryView.onTouchMove(touch.clientX, touch.clientY)) {
        return;
      }
      if (this.screen !== SCREENS.GAME || this.runner.state !== GAME_STATES.PLAYING) return;
      this.runner.controller.onTouchMove(
        touch.identifier,
        touch.clientX,
        touch.clientY,
        this.runner.level.difficulty.speedMode
      );
    });

    const onEnd = (e) => {
      const touch = e.changedTouches && e.changedTouches[0];
      if (!touch) return;
      if (this.screen === SCREENS.LOTTERY && this.lotteryView.onTouchEnd()) {
        return;
      }
      this.runner.controller.onTouchEnd(touch.identifier);
    };
    wx.onTouchEnd(onEnd);
    wx.onTouchCancel(onEnd);
  }

  goHome() {
    this.screen = SCREENS.HOME;
    this.lotteryView.closeReveal();
    audioManager.playBgm('bgm_desert');
    this.world.loadLevel(getLevelById(storage.state.unlockedLevel), {
      vehicleId: storage.state.equippedVehicle,
      trailId: storage.getEffectiveTrailId().trailId,
    });
  }

  openLottery() {
    this.screen = SCREENS.LOTTERY;
    this.lotteryView.closeReveal();
    audioManager.playBgm('bgm_lottery');
  }

  startLevel(levelId, options = {}) {
    this.screen = SCREENS.GAME;
    audioManager.playBgm('bgm_desert');
    this.runner.startLevel(levelId, options);
  }

  handleAdOutcome(res, onSuccess) {
    if (res && res.completed) {
      onSuccess();
    } else if (res && (res.failed || res.unconfigured)) {
      this.ui.showToast('视频广告暂不可用，请稍后再试', 2.0);
    }
  }

  buildActions() {
    return {
      // Compliance & settings actions
      onAcceptPrivacy: () => {
        storage.acceptPrivacy();
        this.checkLaunchChallenge();
      },
      onDeclinePrivacy: () => {
        if (typeof wx !== 'undefined' && wx.exitMiniProgram) {
          wx.exitMiniProgram({});
        } else {
          this.ui.showToast('需同意隐私指引后方可开始游戏', 2.0);
        }
      },
      onOpenAgeAdvisory: () => this.modalsView.open('age'),
      onOpenSettings: () => this.modalsView.open('settings'),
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
      onOpenLevels: () => { this.screen = SCREENS.LEVELS; },
      onOpenShop: () => { this.screen = SCREENS.SHOP; },
      onOpenCheckin: () => { this.screen = SCREENS.CHECKIN; },
      onOpenLottery: () => this.openLottery(),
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
      onFreePeek: () => {
        if (!this.runner.triggerFreePeek()) {
          this.ui.showToast('本局免费偷看次数已用完', 1.4);
        }
      },
      onFinishNow: () => this.runner.finishManually(),
      onRestart: () => this.startLevel(this.runner.level.levelId, { ghostPoints: this.runner.ghostPoints }),

      // Result actions
      onReplay: () => this.startLevel(this.runner.level.levelId),
      onNextLevel: () => this.startLevel(Math.min(20, this.runner.level.levelId + 1)),
      onShare: () => {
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
              audioManager.playSfx('win_normal', 0.8);
              this.ui.showToast(msg, 2.2);
            }
          });
        });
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
        adManager.showRewardedVideo('启动霓虹幸运拉杆机 +1 次').then((res) => {
          this.handleAdOutcome(res, () => {
            this.lotteryView.startSpin('video', this.world, weappEnv.screenWidth, weappEnv.screenHeight);
          });
        });
      },
      onSSREquipped: (label) => {
        this.ui.showToast(`已装备 ${label}！`, 2.0);
      },
      onShareSSR: (label) => {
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
        this.ui.showToast(`已购买并装备「${t.name}」！`, 1.8);
      },
      onEquipTrail: (t) => {
        storage.equipTrail(t.id);
        this.ui.showToast(`已切换车辙「${t.name}」`, 1.4);
      },
      onGoLottery: () => this.openLottery(),

      // Check-in actions
      onClaimCheckin: (reward, isDouble) => {
        if (isDouble) {
          adManager.showRewardedVideo('双倍领取每日签到奖励').then((res) => {
            this.handleAdOutcome(res, () => {
              const msg = grantCheckinReward(reward, 2);
              storage.markCheckinClaimed(reward.day, false);
              audioManager.playSfx('win_normal', 0.85);
              this.ui.showToast(`双倍领取成功：${msg}`, 2.2);
            });
          });
        } else {
          const msg = grantCheckinReward(reward, 1);
          storage.markCheckinClaimed(reward.day, false);
          audioManager.playSfx('win_normal', 0.8);
          this.ui.showToast(`签到成功：${msg}`, 2.0);
        }
      },
      onMakeupCheckin: (reward) => {
        adManager.showRewardedVideo(`提前领取第 ${reward.day} 天奖励`).then((res) => {
          this.handleAdOutcome(res, () => {
            const msg = grantCheckinReward(reward, 1);
            storage.markCheckinClaimed(reward.day, true);
            audioManager.playSfx('win_normal', 0.85);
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

    if (this.modalsView.isOpen()) return;

    if (this.screen === SCREENS.HOME) {
      this.world.updateHomeBackdrop(dt);
    } else if (this.screen === SCREENS.GAME) {
      this.runner.update(dt);
    } else if (this.screen === SCREENS.LOTTERY) {
      this.lotteryView.update(dt, this.lowPerfMode);
      if (this.lotteryView.isShowing3DShowcase()) {
        this.world.updateShowcase(dt, this.lotteryView.time);
      }
    }
  }

  render(dt) {
    const actions = this.buildActions();
    this.ui.beginFrame();

    let worldMode = 'NONE';
    let shake = { x: 0, y: 0 };

    if (this.screen === SCREENS.HOME) {
      worldMode = 'HOME';
      this.homeView.renderHome(this.ui, actions, dt);
    } else if (this.screen === SCREENS.LEVELS) {
      this.homeView.renderLevelSelect(this.ui, actions);
    } else if (this.screen === SCREENS.GAME) {
      worldMode = 'GAME';
      if (this.runner.state === GAME_STATES.RESULT) {
        this.resultView.render(this.ui, this.runner, actions);
      } else {
        this.hudView.render(this.ui, this.runner, actions, dt);
      }
    } else if (this.screen === SCREENS.LOTTERY) {
      if (this.lotteryView.isShowing3DShowcase()) {
        worldMode = 'SHOWCASE';
        shake = this.lotteryView.getShakeOffset();
      }
      this.lotteryView.render(this.ui, actions);
    } else if (this.screen === SCREENS.SHOP) {
      this.shopView.render(this.ui, actions);
    } else if (this.screen === SCREENS.CHECKIN) {
      this.checkinView.render(this.ui, actions);
    }

    // Modals & Mock Ad render strictly above base screen & intercept all underlying touches
    this.modalsView.render(this.ui, actions);
    this.ui.drawToast();
    this.ui.drawMockAdOverlay(adManager);

    this.world.markUIDirty();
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
