import { audioManager } from '../core/audio-manager';
import { storage } from '../core/storage';
import { UIJuiceEngine } from './ui-juice';
import { PIXEL_PALETTE as P } from './ui-renderer';

/**
 * Standalone interactive UI Juice Test Lab (does NOT modify real gameplay screens or save data).
 * Demonstrates all 3 rules from docs/ui-juice-rules.md:
 *  1) Zeigarnik 90%–94% chest bar + 1Hz / 2Hz dual-speed CTA breathing light
 *  2) Thumb anatomy cold/hot zone overlay + bottom 15%–35% asymmetric >=1.4x CTA layout
 *  3) 0ms (-8% squish + spring) -> 50ms Bezier coin flight -> <=150ms top 1.2x pop + ascending chime
 */
export class JuiceLabView {
  constructor() {
    this.juice = new UIJuiceEngine();
    this.chestPct = 0.92; // Default to the Zeigarnik 92% sweet spot so user sees 2Hz urgency immediately
    this.showThumbZones = false;
    this.stageHighlightTimer = 0; // Tracks 0ms -> 50ms -> 150ms live timeline indicator
    this.stageHighlightActive = false;
    this.activePressId = null;
    this.lastButtonRects = new Map();
    this.runStepIdx = 1; // 0: 48%, 1: 92%, 2: 100%
  }

  enter() {
    this.juice = new UIJuiceEngine();
    this.juice.setCoinsImmediate(storage.state.coins || 1280);
    this.chestPct = 0.92;
    this.runStepIdx = 1;
    this.stageHighlightActive = false;
    this.stageHighlightTimer = 0;
    this.activePressId = null;
  }

  update(dt) {
    this.juice.update(dt);
    if (this.stageHighlightActive) {
      this.stageHighlightTimer += dt;
      if (this.stageHighlightTimer > 1.2) {
        this.stageHighlightActive = false;
      }
    }
  }

  // Real 0ms touch-down compression (-8%) when finger lands on any button in the lab
  onTouchStart(x, y, ui) {
    const boxes = ui.hitBoxes || [];
    for (let i = boxes.length - 1; i >= 0; i--) {
      const b = boxes[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        this.activePressId = b.id;
        this.juice.pressButton(b.id);
        audioManager.vibrateShort('light');
        return true;
      }
    }
    return false;
  }

  onTouchEnd(x, y, ui) {
    const prevId = this.activePressId;
    this.activePressId = null;
    if (!prevId) return false;
    this.juice.releaseButton(prevId, { bounce: true });

    // Fire button onClick if finger released inside the same hitbox
    const boxes = ui.hitBoxes || [];
    for (let i = boxes.length - 1; i >= 0; i--) {
      const b = boxes[i];
      if (b.id === prevId && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        audioManager.playSfx('click', 0.65);
        if (b.onClick) b.onClick();
        return true;
      }
    }
    return true;
  }

  triggerCoinDemo(btnId, amount, count) {
    this.juice.triggerTapBounce(btnId);
    const rect = this.lastButtonRects.get(btnId);
    const fromX = rect ? rect.x + rect.w / 2 : 195;
    const fromY = rect ? rect.y + rect.h / 2 : 540;
    this.stageHighlightActive = true;
    this.stageHighlightTimer = 0;
    this.juice.spawnCoinBurst({
      fromX,
      fromY,
      amount,
      count,
      startDelay: 0.05, // 50ms
      stagger: 0.018,
      flightDuration: 0.145, // <=150ms first impact
    });
  }

  advanceRunSimulation(btnId) {
    const steps = [0.48, 0.92, 1.0];
    if (this.chestPct >= 0.999) {
      // Open chest -> juicy reward + wrap to next cycle 48%
      this.triggerCoinDemo(btnId, 180, 18);
      this.runStepIdx = 0;
      this.chestPct = steps[0];
      return;
    }
    this.runStepIdx = Math.min(steps.length - 1, this.runStepIdx + 1);
    this.chestPct = steps[this.runStepIdx];
    this.triggerCoinDemo(btnId, 90, 10);
  }

  drawJuicyButton(ui, cfg, { breatheHz = 0, breatheAmp = 0.02, urgentGlow = false } = {}) {
    const ctx = ui.ctx;
    const scale = this.juice.getButtonScale(cfg.id, { breatheHz, breatheAmp });
    const cx = cfg.x + cfg.w / 2;
    const cy = cfg.y + cfg.h / 2;
    this.lastButtonRects.set(cfg.id, { x: cfg.x, y: cfg.y, w: cfg.w, h: cfg.h });

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -cy);

    if (urgentGlow && !cfg.disabled) {
      const glowAlpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(this.juice.time * Math.PI * 2 * breatheHz));
      ui.strokeRoundRect(cfg.x - 3, cfg.y - 3, cfg.w + 6, cfg.h + 6, 8, `rgba(250, 204, 21, ${glowAlpha.toFixed(2)})`, 3.5);
    }

    // Draw button visually inside transformed context, then register untransformed hitbox cleanly
    const savedOnClick = cfg.onClick;
    ui.drawButton({ ...cfg, onClick: null });
    ctx.restore();

    if (savedOnClick && !cfg.disabled) {
      ui.registerHit(cfg.id, cfg.x, cfg.y, cfg.w, cfg.h, savedOnClick);
    }
  }

  render(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const topY = ui.safeTop || 44;
    const safeBot = ui.safeBottom || 16;
    const pad = 14;
    const cardW = w - pad * 2;
    const zeig = UIJuiceEngine.getZeigarnikState(this.chestPct);

    ui.drawPixelBackdrop();

    // === 1. TOP COLD ZONE BAR (Return + Animated 1.2x Coin Pill + Hot-Zone Visualizer Toggle) ===
    this.drawJuicyButton(ui, {
      id: 'jlab_back',
      x: pad,
      y: topY,
      w: 68,
      h: 34,
      label: '← 返回',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 13,
      onClick: () => actions.onBackHome(),
    });

    this.juice.drawJuicyCoinPill(ui, pad + 74, topY, 114, 34);

    this.drawJuicyButton(ui, {
      id: 'jlab_toggle_zones',
      x: pad + 194,
      y: topY,
      w: 76,
      h: 34,
      label: this.showThumbZones ? '隐藏热区' : '热区图示',
      bg: this.showThumbZones ? P.orange : P.cream,
      textColor: this.showThumbZones ? '#FFFFFF' : P.ink,
      fontSize: 12,
      onClick: () => {
        this.showThumbZones = !this.showThumbZones;
      },
    });

    // Title
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 18px sans-serif';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = 4;
    ctx.strokeStyle = P.ink;
    ctx.strokeText('UI 爽感交互实验室', w / 2, topY + 54);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText('UI 爽感交互实验室', w / 2, topY + 54);
    ctx.fillStyle = P.inkSoft;
    ctx.font = '700 11px sans-serif';
    ctx.fillText('独立测试场 · 不影响正式界面与金币存档', w / 2, topY + 73);
    ctx.restore();

    // === 2. CARD A: ZEIGARNIK 90%–94% PROGRESS BAR + DUAL-SPEED BREATHING LIGHT ===
    const card1Y = topY + 88;
    const card1H = 128;
    ui.drawPixelPanel(pad, card1Y, cardW, card1H, {
      fill: P.cream,
      accent: zeig.isHot ? P.gold : (zeig.isReady ? P.green : null),
      shadow: 4,
      variant: zeig.isHot ? 'gold' : 'window',
    });

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.ink;
    ctx.font = '900 13.5px sans-serif';
    ctx.fillText('1. 蔡格尼克宝箱进度', pad + 14, card1Y + 21);

    // Live breathing speed indicator pill
    const rateLabel = zeig.isHot
      ? '临门一脚 · 呼吸 2.0Hz'
      : (zeig.isReady ? '满格可开箱!' : '常规 · 呼吸 1.0Hz');
    ctx.textAlign = 'right';
    ctx.fillStyle = zeig.isHot ? P.red : (zeig.isReady ? P.greenDark : P.inkMuted);
    ctx.font = '900 11px sans-serif';
    ctx.fillText(rateLabel, pad + cardW - 14, card1Y + 21);
    ctx.restore();

    // Pixel progress bar
    const barX = pad + 14;
    const barY = card1Y + 38;
    const barW = cardW - 28;
    const barH = 26;
    ui.drawPixelProgressBar(barX, barY, barW, barH, this.chestPct, zeig.isReady ? 'prog' : 'xp');
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.ink;
    ctx.font = '900 12px sans-serif';
    const pctNum = Math.round(this.chestPct * 100);
    const barCaption = zeig.isReady
      ? '100% · 幸运宝箱已满！点右下主按钮开箱'
      : (zeig.isHot ? `${pctNum}% · 就差 1 局开幸运箱！` : `${pctNum}% · 距离开箱还有进度`);
    ctx.fillText(barCaption, barX + barW / 2, barY + barH / 2 + 0.5);
    ctx.restore();

    // 4 preset switcher buttons
    const pGap = 6;
    const pW = (cardW - 28 - pGap * 3) / 4;
    const pY = card1Y + 76;
    const presets = [
      { id: 'jlab_p50', label: '50% 无感', pct: 0.5, idx: 0 },
      { id: 'jlab_p92', label: '92% 卡点', pct: 0.92, idx: 1 },
      { id: 'jlab_p100', label: '100% 满箱', pct: 1.0, idx: 2 },
    ];
    presets.forEach((p, idx) => {
      const active = Math.abs(this.chestPct - p.pct) < 0.02;
      this.drawJuicyButton(ui, {
        id: p.id,
        x: barX + idx * (pW + pGap),
        y: pY,
        w: pW,
        h: 36,
        label: p.label,
        bg: active ? P.orange : P.creamAlt,
        textColor: active ? '#FFFFFF' : P.ink,
        fontSize: 11.5,
        onClick: () => {
          this.chestPct = p.pct;
          this.runStepIdx = p.idx;
        },
      });
    });
    this.drawJuicyButton(ui, {
      id: 'jlab_step_run',
      x: barX + 3 * (pW + pGap),
      y: pY,
      w: pW,
      h: 36,
      label: '+1局推进',
      bg: P.sky,
      textColor: '#FFFFFF',
      fontSize: 11.5,
      onClick: () => this.advanceRunSimulation('jlab_step_run'),
    });

    // === 3. CARD B: 150ms THREE-STAGE COIN REWARD LOOP ===
    const card2Y = card1Y + card1H + 12;
    const card2H = 128;
    ui.drawPixelPanel(pad, card2Y, cardW, card2H, {
      fill: P.cream,
      shadow: 4,
      variant: 'window',
    });

    ctx.save();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.ink;
    ctx.font = '900 13.5px sans-serif';
    ctx.fillText('2. 150ms 三段式爽感闭环 (按压→飞币→升调)', pad + 14, card2Y + 21);
    ctx.restore();

    // 3 live millisecond-stage badges
    const tMs = this.stageHighlightActive ? this.stageHighlightTimer * 1000 : -1;
    const stages = [
      { label: '0ms 下压-8%', active: tMs >= 0 && tMs < 140 },
      { label: '50ms 贝塞尔飞币', active: tMs >= 45 && tMs < 420 },
      { label: '150ms 1.2×升调', active: tMs >= 145 && tMs < 950 },
    ];
    const stGap = 6;
    const stW = (cardW - 28 - stGap * 2) / 3;
    const stY = card2Y + 38;
    stages.forEach((s, idx) => {
      const sx = barX + idx * (stW + stGap);
      ui.drawPixelPanel(sx, stY, stW, 24, {
        fill: s.active ? P.goldLight : P.creamAlt,
        accent: s.active ? P.orange : null,
        shadow: 1,
        bevel: false,
        variant: 'dialog',
      });
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = s.active ? P.redDark : P.inkSoft;
      ctx.font = '900 10.5px sans-serif';
      ctx.fillText(s.label, sx + stW / 2, stY + 12.5);
      ctx.restore();
    });

    const bGap = 10;
    const halfW = (cardW - 28 - bGap) / 2;
    this.drawJuicyButton(ui, {
      id: 'jlab_claim_120',
      x: barX,
      y: card2Y + 72,
      w: halfW,
      h: 42,
      label: '领取 +120 金币',
      bg: P.green,
      textColor: '#FFFFFF',
      fontSize: 13,
      onClick: () => this.triggerCoinDemo('jlab_claim_120', 120, 14),
    });

    this.drawJuicyButton(ui, {
      id: 'jlab_claim_240',
      x: barX + halfW + bGap,
      y: card2Y + 72,
      w: halfW,
      h: 42,
      label: '连爆 +240 金币',
      bg: P.orange,
      textColor: '#FFFFFF',
      fontSize: 13,
      onClick: () => this.triggerCoinDemo('jlab_claim_240', 240, 20),
    });

    // === 4. BOTTOM 15%–35% GOLDEN THUMB ARC MOCK SETTLEMENT DOCK (ASYMMETRIC >=1.4x CTA) ===
    const dockH = 166;
    // Anchor right inside the bottom 15%–35% golden thumb zone!
    const idealDockY = Math.round(h * 0.665);
    const maxDockY = h - safeBot - dockH - 8;
    const dockY = Math.max(card2Y + card2H + 14, Math.min(idealDockY, maxDockY));

    ui.drawPixelPanel(pad, dockY, cardW, dockH, {
      fill: P.cream,
      accent: P.gold,
      shadow: 5,
      variant: 'ornate',
    });

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.woodLight;
    ctx.font = '900 12px sans-serif';
    ctx.fillText('3. 黄金拇指热区结算模拟 (主按钮面积 1.85× 次级按钮)', w / 2, dockY + 20);
    ctx.restore();

    // Upper hot-zone tall monetization CTA (54px tall, full width)
    const adBtnY = dockY + 36;
    this.drawJuicyButton(ui, {
      id: 'jlab_hot_double',
      x: pad + 12,
      y: adBtnY,
      w: cardW - 24,
      h: 52,
      label: '看视频双倍领取 (+240 金币)',
      bg: P.orange,
      textColor: '#FFFFFF',
      glow: true,
      fontSize: 15,
      onClick: () => this.triggerCoinDemo('jlab_hot_double', 240, 18),
    });

    // Asymmetric bottom row: compact left secondary (42px tall) + giant right-thumb CTA (56px tall, 55% width!)
    const rowBotY = adBtnY + 62;
    const innerW = cardW - 24;
    const secW = Math.round(innerW * 0.21);
    const rGap = 8;
    const mainW = innerW - secW * 2 - rGap * 2;

    this.drawJuicyButton(ui, {
      id: 'jlab_sec_share',
      x: pad + 12,
      y: rowBotY + 10,
      w: secW,
      h: 42,
      label: '炫耀',
      bg: P.creamAlt,
      textColor: P.ink,
      fontSize: 12.5,
      onClick: () => {
        this.juice.triggerTapBounce('jlab_sec_share');
        ui.showToast('左侧冷区次级按钮（面积小、防误触）', 1.6);
      },
    });

    this.drawJuicyButton(ui, {
      id: 'jlab_sec_reset',
      x: pad + 12 + secW + rGap,
      y: rowBotY + 10,
      w: secW,
      h: 42,
      label: '重置',
      bg: P.creamAlt,
      textColor: P.ink,
      fontSize: 12.5,
      onClick: () => {
        this.juice.triggerTapBounce('jlab_sec_reset');
        this.juice.setCoinsImmediate(storage.state.coins || 1280);
        this.chestPct = 0.92;
        this.runStepIdx = 1;
        ui.showToast('已重置测试数值', 1.2);
      },
    });

    // Giant Right-Thumb Primary CTA wired to Zeigarnik 1Hz / 2Hz breathing pulse!
    const mainLabel = zeig.isReady ? '立即开幸运箱!' : '再来一圈 ▶';
    const mainSub = zeig.isHot ? '差1局开箱 · 2Hz呼吸' : (zeig.isReady ? '点我爆出18枚飞币' : '大拇指热区 1.85×');
    this.drawJuicyButton(
      ui,
      {
        id: 'jlab_hot_primary',
        x: pad + 12 + (secW + rGap) * 2,
        y: rowBotY,
        w: mainW,
        h: 56,
        label: mainLabel,
        sublabel: mainSub,
        bg: zeig.isReady ? P.green : P.sky,
        bgEnd: zeig.isReady ? P.greenDark : P.blue,
        textColor: '#FFFFFF',
        glow: true,
        fontSize: 15.5,
        onClick: () => this.advanceRunSimulation('jlab_hot_primary'),
      },
      {
        breatheHz: zeig.breatheHz,
        breatheAmp: zeig.breatheAmp,
        urgentGlow: zeig.isHot || zeig.isReady,
      }
    );

    // Optional Thumb Zone Engineering Overlay (cold top-left vs golden bottom-right arc)
    if (this.showThumbZones) {
      UIJuiceEngine.drawThumbZoneOverlay(ctx, w, h, topY, safeBot);
    }

    // Always draw flying Bezier coins & impact bursts ON TOP of everything
    this.juice.renderOverlay(ctx);
  }
}
