import { GAME_STATES } from '../config/game-config';
import { getTrailById } from '../config/assets-catalog';
import { storage } from '../core/storage';

export class HudView {
  constructor() {
    this.animTime = 0;
  }

  render(ui, runner, actions, dt) {
    this.animTime += dt;
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const topY = ui.safeTop || 44;
    const safeBot = ui.safeBottom || 16;

    // === 1. MINIMALIST TOP FLOATING HUD ===
    ui.drawButton({
      id: 'hud_home',
      x: 12,
      y: topY,
      w: 58,
      h: 32,
      r: 16,
      label: '首页',
      bg: 'rgba(15, 23, 42, 0.72)',
      border: 'rgba(148, 163, 184, 0.35)',
      fontSize: 13,
      onClick: () => actions.onBackHome(),
    });

    const lvlPillW = Math.min(182, w - 165);
    const lvlPillX = 78;
    ui.fillRoundRect(lvlPillX, topY, lvlPillW, 32, 16, 'rgba(15, 23, 42, 0.72)');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`第${runner.level.levelId}关 · ${runner.level.name}`, lvlPillX + lvlPillW / 2, topY + 16);

    // Phase banner / Progress bar
    if (runner.state === GAME_STATES.PREVIEW) {
      const remain = Math.max(0, runner.level.difficulty.previewTime - runner.stateTime);
      ui.fillRoundRect(w / 2 - 102, topY + 42, 204, 30, 15, 'rgba(14, 116, 144, 0.88)');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 13px sans-serif';
      ctx.fillText(`👀 记住逆时针路线 · ${remain.toFixed(1)}s`, w / 2, topY + 57);
    } else if (runner.state === GAME_STATES.PLAYING) {
      const pct = runner.getProgressPercent();
      const barW = 152;
      const bx = (w - barW) / 2;
      const by = topY + 44;
      ui.fillRoundRect(bx, by, barW, 16, 8, 'rgba(15, 23, 42, 0.72)');
      ui.fillRoundRect(bx + 2, by + 2, (barW - 4) * (pct / 100), 12, 6, '#38BDF8');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 10.5px sans-serif';
      ctx.fillText(`进度 ${pct}%`, w / 2, by + 8);
    } else if (runner.state === GAME_STATES.TRANSITION_OUT) {
      ui.fillRoundRect(w / 2 - 74, topY + 42, 148, 30, 15, 'rgba(249, 115, 22, 0.9)');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 13px sans-serif';
      ctx.fillText('🚁 航拍升空验收中...', w / 2, topY + 57);
    }

    // Active trial trail subtle badge
    if (runner.activeTrailInfo.isTrial && runner.state !== GAME_STATES.RESULT) {
      const tSpec = getTrailById(runner.activeTrailInfo.trailId);
      ui.fillRoundRect(12, topY + 42, 134, 24, 12, 'rgba(88, 28, 135, 0.82)');
      ui.strokeRoundRect(12, topY + 42, 134, 24, 12, '#F472B6', 1);
      ctx.fillStyle = '#FDE68A';
      ctx.font = '700 10.5px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`✨ ${tSpec.name}`, 20, topY + 54);
    }

    // === 2. FULLSCREEN SWIPE FEEDBACK & COMPACT FLOATING CONTROLS (NO RESERVED BAR) ===
    if (runner.state === GAME_STATES.PREVIEW) {
      this.renderPreviewFloatingControls(ui, runner, actions, safeBot);
    } else if (runner.state === GAME_STATES.PLAYING || runner.state === GAME_STATES.TRANSITION_IN) {
      this.renderPlayingFloatingControls(ui, runner, actions, safeBot);
    }
  }

  renderPreviewFloatingControls(ui, runner, actions, safeBot) {
    const w = ui.width;
    const h = ui.height;
    const items = storage.state.items;
    const halfW = Math.min(162, (w - 44) / 2);
    const leftX = w / 2 - halfW - 6;
    const rightX = w / 2 + 6;
    const launchY = h - safeBot - 60;
    const itemY = launchY - 56;

    ui.drawButton({
      id: 'pre_ghost',
      x: leftX,
      y: itemY,
      w: halfW,
      h: 44,
      r: 14,
      label: `👻 起步虚影 (${items.ghostGuide || 0})`,
      sublabel: runner.equippedGhostGuide ? '已装备' : '战前可选',
      bg: runner.equippedGhostGuide ? 'rgba(91, 33, 182, 0.92)' : 'rgba(15, 23, 42, 0.78)',
      border: runner.equippedGhostGuide ? '#C4B5FD' : 'rgba(148,163,184,0.38)',
      fontSize: 12,
      disabled: !runner.equippedGhostGuide && (items.ghostGuide || 0) <= 0,
      onClick: () => actions.onToggleItem('ghostGuide'),
    });

    ui.drawButton({
      id: 'pre_wide',
      x: rightX,
      y: itemY,
      w: halfW,
      h: 44,
      r: 14,
      label: `🛡️ 宽轮容错 (${items.wideWheel || 0})`,
      sublabel: runner.equippedWideWheel ? '已装备' : '战前可选',
      bg: runner.equippedWideWheel ? 'rgba(6, 95, 70, 0.92)' : 'rgba(15, 23, 42, 0.78)',
      border: runner.equippedWideWheel ? '#6EE7B7' : 'rgba(148,163,184,0.38)',
      fontSize: 12,
      disabled: !runner.equippedWideWheel && (items.wideWheel || 0) <= 0,
      onClick: () => actions.onToggleItem('wideWheel'),
    });

    ui.drawButton({
      id: 'pre_launch',
      x: leftX,
      y: launchY,
      w: halfW * 2 + 12,
      h: 52,
      r: 18,
      label: '🚀 记好了，马上发车！',
      bg: '#F97316',
      bgEnd: '#EA580C',
      border: '#FED7AA',
      glow: 'rgba(249,115,22,0.55)',
      fontSize: 17,
      onClick: () => actions.onLaunchNow(),
    });
  }

  renderPlayingFloatingControls(ui, runner, actions, safeBot) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;

    // Gentle fading hint during first 3.2s of driving (doesn't clutter screen afterward)
    if (runner.state === GAME_STATES.PLAYING && runner.stateTime < 3.2) {
      const alpha = runner.stateTime > 2.4 ? (3.2 - runner.stateTime) / 0.8 : 0.88;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ui.fillRoundRect(w / 2 - 124, h - safeBot - 92, 248, 28, 14, 'rgba(15, 23, 42, 0.65)');
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('◀ 任意处左右滑转向 · 停手直行 ▶', w / 2, h - safeBot - 78);
      ctx.restore();
    }

    // Translucent live finger feedback ring anywhere on screen while swiping
    if (runner.state === GAME_STATES.PLAYING && runner.controller.isDragging && runner.controller.touchPos) {
      const { x: tx, y: ty } = runner.controller.touchPos;
      const sv = runner.controller.swipeVisual;
      ctx.save();
      ctx.beginPath();
      ctx.arc(tx, ty, 26, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.lineWidth = 2;
      ctx.stroke();

      if (Math.abs(sv) > 0.08) {
        ctx.fillStyle = '#38BDF8';
        ctx.font = '800 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sv < 0 ? '◀' : '▶', tx + (sv < 0 ? -38 : 38), ty);
      }
      ctx.restore();
    }

    // Compact translucent bottom floating action pills (leaving 90%+ of screen pure 3D touch space)
    const barY = h - safeBot - 44;
    const gap = 8;
    const pad = 12;
    const bw = (w - pad * 2 - gap * 3) / 4;
    const freePeekLeft = Math.max(0, (runner.level.difficulty.peekLimit || 0) - runner.peeksUsed);
    const drones = storage.state.items.drone || 0;

    ui.drawButton({
      id: 'play_drone',
      x: pad,
      y: barY,
      w: bw,
      h: 36,
      r: 18,
      label: `📡 无人机(${drones})`,
      bg: 'rgba(3, 105, 161, 0.82)',
      border: 'rgba(125, 211, 252, 0.7)',
      fontSize: 10.5,
      disabled: drones <= 0 || runner.state !== GAME_STATES.PLAYING,
      onClick: () => actions.onDronePeek(),
    });

    ui.drawButton({
      id: 'play_peek',
      x: pad + (bw + gap),
      y: barY,
      w: bw,
      h: 36,
      r: 18,
      label: `👁 偷看(${freePeekLeft})`,
      bg: 'rgba(15, 23, 42, 0.76)',
      border: 'rgba(148,163,184,0.45)',
      fontSize: 10.5,
      disabled: freePeekLeft <= 0 || runner.state !== GAME_STATES.PLAYING,
      onClick: () => actions.onFreePeek(),
    });

    ui.drawButton({
      id: 'play_finish',
      x: pad + (bw + gap) * 2,
      y: barY,
      w: bw,
      h: 36,
      r: 18,
      label: '🏁 结束打分',
      bg: 'rgba(4, 120, 87, 0.85)',
      border: 'rgba(110, 231, 183, 0.75)',
      fontSize: 10.5,
      disabled: runner.state !== GAME_STATES.PLAYING,
      onClick: () => actions.onFinishNow(),
    });

    ui.drawButton({
      id: 'play_restart',
      x: pad + (bw + gap) * 3,
      y: barY,
      w: bw,
      h: 36,
      r: 18,
      label: '↻ 重开',
      bg: 'rgba(30, 41, 59, 0.78)',
      border: 'rgba(148,163,184,0.4)',
      fontSize: 10.5,
      onClick: () => actions.onRestart(),
    });
  }
}
