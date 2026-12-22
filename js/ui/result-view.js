import { getTrailById, getVfxById } from '../config/assets-catalog';
import { assetLoader } from '../core/asset-loader';
import { renderTauntSlam } from './taunt-slam';
import { PIXEL_PALETTE as P } from './ui-renderer';

export class ResultView {
  render(ui, runner, actions) {
    const res = runner.result;
    if (!res) return;

    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const topY = (ui.safeTop || 44) + 38;
    const safeBot = ui.safeBottom || 16;

    // === 1. FLOATING RETRO PIXEL SCORE HEADER (cleanly below WeChat capsule) ===
    const cardW = Math.min(324, w - 28);
    const cardX = (w - cardW) / 2;
    ui.drawPixelPanel(cardX, topY, cardW, 74, {
      fill: P.cream,
      shadow: 4,
      variant: 'window',
    });

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '900 32px sans-serif';
    ctx.fillStyle = P.ink;
    ctx.fillText(`${res.score}`, cardX + 21, topY + 36);
    ctx.fillStyle = res.passed ? P.orange : P.red;
    ctx.fillText(`${res.score}`, cardX + 19, topY + 34);
    ctx.fillStyle = P.inkSoft;
    ctx.font = '800 13px sans-serif';
    ctx.fillText('分', cardX + 66, topY + 40);

    ctx.fillStyle = P.ink;
    ctx.font = '900 17px sans-serif';
    ctx.fillText(res.rank.title, cardX + 96, topY + 25);

    const starStr = `${'★'.repeat(res.stars)}${'☆'.repeat(3 - res.stars)}`;
    ctx.fillStyle = P.woodLight;
    ctx.font = '800 13px sans-serif';
    ctx.fillText(`${starStr}  覆盖${res.recall}% · 精准${res.precision}%`, cardX + 96, topY + 51);

    const slamActive = Boolean(
      runner.resultTaunt &&
      !runner.resultTauntDismissed &&
      runner.stateTime < 2.35
    );

    // === 2. COMPACT FLOATING RETRO PARCHMENT SETTLEMENT CARD AT BOTTOM ===
    const panelH = 164;
    const panelY = h - safeBot - panelH - 6;
    const panelX = 14;
    const panelW = w - 28;

    ui.drawPixelPanel(panelX, panelY, panelW, panelH, {
      fill: P.cream,
      shadow: 5,
      variant: 'ornate',
    });

    const infoY = panelY + 23;
    const coinImg = assetLoader.getImage('px_coin');
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    let infoText = '';
    if (runner.droppedTrial) {
      const isVfx = runner.droppedTrial.kind === 'vfx';
      const spec = isVfx ? getVfxById(runner.droppedTrial.id) : getTrailById(runner.droppedTrial.id);
      ctx.fillStyle = P.woodLight;
      ctx.font = '800 12.5px sans-serif';
      infoText = `掉落「${spec.name}」体验×1  +${runner.earnedCoins}`;
    } else if (res.crashedOut) {
      ctx.fillStyle = P.redDark;
      ctx.font = '800 13.5px sans-serif';
      infoText = `三颗爱心耗尽 · 挑战失败  +${runner.earnedCoins}`;
    } else {
      ctx.fillStyle = res.passed ? P.greenDark : P.redDark;
      ctx.font = '800 13.5px sans-serif';
      infoText = res.passed
        ? `通关成功${runner.isFirstClear ? ' (首通)' : ''}  +${runner.earnedCoins}`
        : `未达 60 分通关线  +${runner.earnedCoins}`;
    }
    if (coinImg) {
      const tw = ctx.measureText(infoText).width;
      const iconS = 16;
      ctx.fillText(infoText, w / 2 - iconS / 2 - 2, infoY);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(coinImg, Math.round(w / 2 + tw / 2 - iconS / 2 + 2), Math.round(infoY - iconS / 2), iconS, iconS);
      ctx.restore();
    } else {
      ctx.fillText(infoText, w / 2, infoY);
    }

    // Single Mutually-Exclusive Rewarded Ad Slot
    const adMode = runner.getSettlementAdMode();
    const adY = panelY + 41;
    const isTrialExt = adMode.mode === 'trial_extend';
    ui.drawButton({
      id: 'res_video_ad',
      x: panelX + 12,
      y: adY,
      w: panelW - 24,
      h: 48,
      label: adMode.claimed ? '✅ 奖励已领取' : `🎬 ${adMode.label}`,
      bg: isTrialExt ? P.red : P.goldBright,
      bgEnd: isTrialExt ? P.redDark : P.gold,
      border: isTrialExt ? P.goldBright : '#FEF08A',
      textColor: isTrialExt ? '#FEF08A' : P.ink,
      glow: true,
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
      label: '再来一圈',
      bg: P.creamAlt,
      textColor: P.ink,
      fontSize: 13.5,
      onClick: () => actions.onReplay(),
    });

    ui.drawButton({
      id: 'res_next',
      x: panelX + 12 + btnW + gap,
      y: rowY,
      w: btnW,
      h: 44,
      label: hasNext ? '下一关 ▶' : '首页',
      bg: hasNext ? P.sky : P.creamDark,
      bgEnd: hasNext ? P.blue : null,
      textColor: hasNext ? '#FFFFFF' : P.ink,
      fontSize: 13.5,
      onClick: () => (hasNext ? actions.onNextLevel() : actions.onBackHome()),
    });

    ui.drawButton({
      id: 'res_share',
      x: panelX + 12 + (btnW + gap) * 2,
      y: rowY,
      w: btnW,
      h: 44,
      label: '炫耀挑战',
      bg: P.green,
      bgEnd: P.greenDark,
      fontSize: 13.5,
      onClick: () => actions.onShare(),
    });

    // === 3. RETRO PIXEL ARCADE IN-YOUR-FACE SLAM OVERLAY ===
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
