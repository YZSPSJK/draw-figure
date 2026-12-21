import { getTrailById, getVfxById } from '../config/assets-catalog';
import { renderTauntSlam, wrapTextLines } from './taunt-slam';

export class ResultView {
  render(ui, runner, actions) {
    const res = runner.result;
    if (!res) return;

    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const topY = ui.safeTop || 44;
    const safeBot = ui.safeBottom || 16;

    // === 1. FLOATING SCORE HEADER OVER FULLSCREEN 3D REVEAL ===
    const cardW = Math.min(324, w - 28);
    const cardX = (w - cardW) / 2;
    ui.fillRoundRect(cardX, topY, cardW, 74, 18, 'rgba(15, 23, 42, 0.84)');
    ui.strokeRoundRect(cardX, topY, cardW, 74, 18, res.rank.color, 1.8);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = res.rank.color;
    ctx.font = '900 32px sans-serif';
    ctx.fillText(`${res.score}`, cardX + 18, topY + 34);
    ctx.font = '700 13px sans-serif';
    ctx.fillText('分', cardX + 64, topY + 40);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 17px sans-serif';
    ctx.fillText(res.rank.title, cardX + 94, topY + 24);

    const starStr = `${'★'.repeat(res.stars)}${'☆'.repeat(3 - res.stars)}`;
    ctx.fillStyle = '#FACC15';
    ctx.font = '700 13.5px sans-serif';
    ctx.fillText(`${starStr}  覆盖${res.recall}% · 精准${res.precision}%`, cardX + 94, topY + 50);

    // Compact track legend right under top card
    ui.fillRoundRect(w / 2 - 118, topY + 82, 236, 22, 11, 'rgba(15, 23, 42, 0.72)');
    ctx.textAlign = 'center';
    ctx.font = '600 11px sans-serif';
    ctx.fillStyle = '#22D3EE';
    ctx.fillText('▶ 推荐履带轨迹', w / 2 - 54, topY + 93);
    ctx.fillStyle = '#FB923C';
    ctx.fillText('▶ 你的实际车辙', w / 2 + 52, topY + 93);

    // Compact docked quote strip (shown AFTER the giant in-your-face slam finishes or is dismissed)
    const slamActive = Boolean(
      runner.resultTaunt &&
      !runner.resultTauntDismissed &&
      runner.stateTime < 2.35
    );
    if (runner.resultTaunt && !slamActive) {
      const taunt = runner.resultTaunt;
      const isWin = res.passed;
      const bubbleW = Math.min(332, w - 24);
      const bubbleX = (w - bubbleW) / 2;
      const bubbleY = topY + 110;
      const prefix = taunt.ref ? `「${taunt.ref}」` : (isWin ? '🏆 ' : '💀 ');
      const fullText = `${prefix}${taunt.text}`;

      ctx.save();
      ctx.font = '800 14.5px sans-serif';
      const lines = wrapTextLines(ctx, fullText, bubbleW - 24, 2);
      const bubbleH = lines.length > 1 ? 52 : 36;

      ui.fillRoundRect(
        bubbleX,
        bubbleY,
        bubbleW,
        bubbleH,
        14,
        isWin ? 'rgba(6, 46, 38, 0.88)' : 'rgba(48, 10, 26, 0.90)'
      );
      ui.strokeRoundRect(
        bubbleX,
        bubbleY,
        bubbleW,
        bubbleH,
        14,
        isWin ? 'rgba(250, 204, 21, 0.85)' : 'rgba(255, 42, 95, 0.85)',
        1.6
      );

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isWin ? '#FEF08A' : '#FFFFFF';
      if (lines.length === 1) {
        ctx.fillText(lines[0], w / 2, bubbleY + bubbleH / 2);
      } else {
        ctx.fillText(lines[0], w / 2, bubbleY + 17);
        ctx.fillText(lines[1], w / 2, bubbleY + 36);
      }
      ctx.restore();
    }

    // === 2. COMPACT FLOATING GLASS SETTLEMENT CARD AT BOTTOM ===
    const panelH = 162;
    const panelY = h - safeBot - panelH - 6;
    const panelX = 14;
    const panelW = w - 28;

    ui.fillRoundRect(panelX, panelY, panelW, panelH, 20, 'rgba(15, 23, 42, 0.88)');
    ui.strokeRoundRect(panelX, panelY, panelW, panelH, 20, res.passed ? 'rgba(34,197,94,0.65)' : 'rgba(244,63,94,0.65)', 1.6);

    // Outcome + coin / dropped trial notification
    const infoY = panelY + 22;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (runner.droppedTrial) {
      const isVfx = runner.droppedTrial.kind === 'vfx';
      const spec = isVfx ? getVfxById(runner.droppedTrial.id) : getTrailById(runner.droppedTrial.id);
      ctx.fillStyle = '#FDE047';
      ctx.font = '700 12.5px sans-serif';
      ctx.fillText(`🎉 过关掉落${isVfx ? '拖尾' : '车辙'}体验: 「${spec.name}」×1  |  🪙 +${runner.earnedCoins}`, w / 2, infoY);
    } else {
      ctx.fillStyle = res.passed ? '#86EFAC' : '#FDA4AF';
      ctx.font = '700 13.5px sans-serif';
      const note = res.passed
        ? `通关成功！获得 🪙 +${runner.earnedCoins}${runner.isFirstClear ? ' (含首通奖)' : ''}`
        : `未达 60 分通关线 · ${res.rank.subtitle} (🪙 +${runner.earnedCoins})`;
      ctx.fillText(note, w / 2, infoY);
    }

    // Single Mutually-Exclusive Rewarded Ad Slot (PRD 9.1)
    const adMode = runner.getSettlementAdMode();
    const adY = panelY + 40;
    const isTrialExt = adMode.mode === 'trial_extend';
    ui.drawButton({
      id: 'res_video_ad',
      x: panelX + 12,
      y: adY,
      w: panelW - 24,
      h: 48,
      r: 14,
      label: adMode.claimed ? '✅ 奖励已领取' : `🎬 ${adMode.label}`,
      bg: isTrialExt ? '#9333EA' : '#D97706',
      bgEnd: isTrialExt ? '#EC4899' : '#F59E0B',
      border: isTrialExt ? '#F5D0FE' : '#FDE68A',
      glow: isTrialExt ? 'rgba(236,72,153,0.45)' : 'rgba(245,158,11,0.45)',
      fontSize: 14.5,
      disabled: adMode.claimed,
      onClick: () => actions.onWatchSettlementAd(),
    });

    // Action Row
    const rowY = adY + 58;
    const gap = 8;
    const btnW = (panelW - 24 - gap * 2) / 3;
    const hasNext = res.passed && runner.level.levelId < 20;

    ui.drawButton({
      id: 'res_replay',
      x: panelX + 12,
      y: rowY,
      w: btnW,
      h: 44,
      r: 13,
      label: '再来一圈',
      bg: '#1E293B',
      border: 'rgba(148,163,184,0.35)',
      fontSize: 13.5,
      onClick: () => actions.onReplay(),
    });

    ui.drawButton({
      id: 'res_next',
      x: panelX + 12 + btnW + gap,
      y: rowY,
      w: btnW,
      h: 44,
      r: 13,
      label: hasNext ? '下一关 ▶' : '首页',
      bg: hasNext ? '#2563EB' : '#334155',
      bgEnd: hasNext ? '#0284C7' : null,
      border: hasNext ? '#7DD3FC' : 'rgba(148,163,184,0.3)',
      fontSize: 13.5,
      onClick: () => (hasNext ? actions.onNextLevel() : actions.onBackHome()),
    });

    ui.drawButton({
      id: 'res_share',
      x: panelX + 12 + (btnW + gap) * 2,
      y: rowY,
      w: btnW,
      h: 44,
      r: 13,
      label: '炫耀挑战',
      bg: '#059669',
      border: '#6EE7B7',
      fontSize: 13.5,
      onClick: () => actions.onShare(),
    });

    // === 3. IN-YOUR-FACE SLAM OVERLAY (0.0s .. 2.35s, tappable to dismiss early) ===
    if (slamActive) {
      renderTauntSlam(ui, {
        taunt: runner.resultTaunt,
        elapsed: runner.stateTime,
        mode: res.passed ? 'level_win' : 'level_fail',
        centerY: Math.min(panelY - 96, h * 0.43),
        holdDuration: 2.0,
        exitDuration: 0.35,
        dismissed: runner.resultTauntDismissed,
        hitId: 'res_taunt_slam_dismiss',
        onDismiss: () => {
          runner.resultTauntDismissed = true;
        },
      });
    }
  }
}
