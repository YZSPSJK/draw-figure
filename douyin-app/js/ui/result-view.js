import { getTrailById, getVfxById } from '../config/assets-catalog.js';
import { TOTAL_LEVELS } from '../config/levels.js';
import { assetLoader } from '../core/asset-loader.js';
import { storage } from '../core/storage.js';
import { renderTauntSlam } from './taunt-slam.js';
import { UIJuiceEngine } from './ui-juice.js';
import { PIXEL_PALETTE as P } from './ui-renderer.js';

export class ResultView {
  render(ui, runner, actions) {
    const res = runner.result;
    if (!res) return;

    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const topY = (ui.safeTop || 44) + 38;
    const safeBot = ui.safeBottom || 16;

    // === 1. FLOATING RETRO PIXEL SCORE HEADER + LIVE 1.2x POPPING COIN PILL (100% clear of WeChat capsule!) ===
    const cardW = Math.min(334, w - 24);
    const cardX = (w - cardW) / 2;
    const tagY = Math.max(12, topY - 34);
    const tagW = Math.min(156, Math.max(132, w - 228));
    ui.drawPixelPanel(cardX, tagY, tagW, 28, { fill: P.cream, shadow: 2, bevel: false, variant: 'dialog' });
    ctx.fillStyle = P.ink;
    ctx.font = '900 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`跑了个圈 · 第${runner.level.levelId}关 结算`, cardX + tagW / 2, tagY + 14, tagW - 10);

    // Live animated coin pill cleanly beside tag (ends <= 278px, well left of WeChat top-right capsule!)
    const coinPillW = 98;
    ui.drawCoinPill(cardX + tagW + 6, tagY, coinPillW, 28, storage.state.coins);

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

    // === 2. COMPACT FLOATING RETRO PARCHMENT SETTLEMENT CARD AT BOTTOM (THUMB HOT ZONE) ===
    const chest = storage.getChestMilestone();
    const zeig = UIJuiceEngine.getZeigarnikState(chest.pct);

    const panelH = 178;
    const panelY = h - safeBot - panelH - 6;
    const panelX = 14;
    const panelW = w - 28;
    let stackTopY = panelY;

    // 2A. Zeigarnik 3-Run Lucky Supply Chest Progress Bar (92% anchor -> 2Hz CTA pulse; 100% -> tap to burst +120 coins!)
    const chestH = chest.ready ? 40 : 34;
    const chestY = stackTopY - chestH - 7;
    stackTopY = chestY;
    if (chest.ready) {
      ui.drawButton({
        id: 'res_claim_chest',
        x: panelX,
        y: chestY,
        w: panelW,
        h: chestH,
        label: `幸运补给箱已满！点开领 +${chest.rewardCoins} 金币`,
        bg: P.green,
        bgEnd: P.greenDark,
        textColor: '#FFFFFF',
        glow: true,
        breatheHz: 1.8,
        breatheAmp: 0.026,
        urgentGlow: true,
        fontSize: 13.5,
        onClick: () => actions.onClaimChest && actions.onClaimChest(),
      });
    } else {
      ui.drawPixelPanel(panelX, chestY, panelW, chestH, {
        fill: zeig.isHot ? P.goldLight : P.cream,
        accent: zeig.isHot ? P.gold : null,
        shadow: 2,
        variant: zeig.isHot ? 'gold' : 'dialog',
      });
      const barPad = 10;
      ui.drawPixelProgressBar(panelX + barPad, chestY + 6, panelW - barPad * 2, chestH - 12, chest.pct, 'xp');
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = P.ink;
      ctx.font = '900 11.5px sans-serif';
      const pctNum = Math.round(chest.pct * 100);
      const chestText = zeig.isHot
        ? `${pctNum}% · 再跑 1 局开幸运补给箱 (+${chest.rewardCoins}币)！`
        : `${pctNum}% · 幸运补给箱进度 (${chest.count}/${chest.max}局)`;
      ctx.fillText(chestText, w / 2, chestY + chestH / 2 + 0.5, panelW - 28);
      ctx.restore();
    }

    // 2B. Optional Star-Gated Temporary Bounty Outcome Ribbon cleanly above chest strip
    if (runner.pendingBounty && runner.pendingBounty.resultText) {
      const b = runner.pendingBounty;
      const bH = 36;
      const bY = stackTopY - bH - 7;
      ui.drawPixelPanel(panelX, bY, panelW, bH, {
        fill: b.claimed ? P.goldLight : P.cream,
        accent: b.claimed ? P.gold : P.red,
        shadow: 3,
        variant: b.claimed ? 'gold' : 'dialog',
      });
      const bImg = b.iconKey ? assetLoader.getImage(b.iconKey) : null;
      if (bImg) {
        ctx.drawImage(bImg, panelX + 10, bY + 6, 24, 24);
      }
      ctx.textAlign = bImg ? 'left' : 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = b.claimed ? P.greenDark : P.redDark;
      ctx.font = '900 11.5px sans-serif';
      ctx.fillText(
        b.resultText,
        bImg ? panelX + 40 : w / 2,
        bY + bH / 2 + 0.5,
        panelW - (bImg ? 52 : 20)
      );
    }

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

    // Single Mutually-Exclusive Rewarded Ad Slot (Tall 52px hot-zone monetization CTA)
    const adMode = runner.getSettlementAdMode();
    const adY = panelY + 40;
    const isTrialExt = adMode.mode === 'trial_extend';
    ui.drawButton({
      id: 'res_video_ad',
      x: panelX + 12,
      y: adY,
      w: panelW - 24,
      h: 52,
      label: adMode.claimed ? '奖励已领取' : adMode.label,
      bg: isTrialExt ? P.red : P.orange,
      textColor: '#FFFFFF',
      glow: true,
      fontSize: 15,
      disabled: adMode.claimed,
      onClick: () => actions.onWatchSettlementAd(),
    });

    // Asymmetric Right-Thumb Action Row:
    // Left 2 compact secondary buttons (42px tall) + Right Giant Primary CTA (56px tall, ~54% width = ~1.85x area!)
    // Primary CTA pulses at 2.0Hz when chest progress is in the 90%–94% Zeigarnik sweet spot!
    const rowY = adY + 62;
    const gap = 8;
    const innerW = panelW - 24;
    const secW = Math.round(innerW * 0.21);
    const mainW = innerW - secW * 2 - gap * 2;
    const hasNext = res.passed && runner.level.levelId < TOTAL_LEVELS;

    ui.drawButton({
      id: 'res_share',
      x: panelX + 12,
      y: rowY + 10,
      w: secW,
      h: 42,
      label: '炫耀',
      bg: P.green,
      bgEnd: P.greenDark,
      textColor: '#FFFFFF',
      fontSize: 12.5,
      onClick: () => actions.onShare(),
    });

    ui.drawButton({
      id: hasNext ? 'res_replay' : 'res_home',
      x: panelX + 12 + secW + gap,
      y: rowY + 10,
      w: secW,
      h: 42,
      label: hasNext ? '重来' : '首页',
      bg: P.creamAlt,
      textColor: P.ink,
      fontSize: 12.5,
      onClick: () => (hasNext ? actions.onReplay() : actions.onBackHome()),
    });

    const primaryLabel = hasNext ? '下一关 ▶' : '再来一圈 ▶';
    const primarySub = zeig.isHot ? '差1局开幸运箱!' : (hasNext ? `挑战第 ${runner.level.levelId + 1} 关` : '再冲一次高分');
    ui.drawButton({
      id: hasNext ? 'res_next' : 'res_replay_main',
      x: panelX + 12 + (secW + gap) * 2,
      y: rowY,
      w: mainW,
      h: 56,
      label: primaryLabel,
      sublabel: primarySub,
      bg: P.sky,
      bgEnd: P.blue,
      textColor: '#FFFFFF',
      glow: true,
      breatheHz: zeig.breatheHz,
      breatheAmp: zeig.breatheAmp,
      urgentGlow: zeig.isHot,
      fontSize: 16,
      onClick: () => (hasNext ? actions.onNextLevel() : actions.onReplay()),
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
