import { LEVELS } from '../config/levels';
import { RELEASE_CONFIG } from '../config/release-config';
import { assetLoader } from '../core/asset-loader';
import { storage } from '../core/storage';
import { getCodexProgress } from './codex-view';
import { PIXEL_PALETTE as P } from './ui-renderer';

export class HomeView {
  constructor() {
    this.time = 0;
    this.levelPage = 0; // 0..3 (4 chapters of 5 levels)
  }

  renderHome(ui, actions, dt) {
    this.time += dt;
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;

    // Gentle sunlit bottom warm scrim only so the 3D pixel-stacked desert stays bright & airy
    const botGrad = ctx.createLinearGradient(0, h * 0.56, 0, h);
    botGrad.addColorStop(0, 'rgba(42, 26, 16, 0)');
    botGrad.addColorStop(0.62, 'rgba(42, 26, 16, 0.28)');
    botGrad.addColorStop(1, 'rgba(42, 26, 16, 0.58)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, h * 0.56, w, h * 0.44);

    // Top Status Bar (classic pixel parchment pills with crisp pixel gold coin)
    const topY = ui.safeTop || 44;
    ui.drawCoinPill(16, topY, 114, 34, storage.state.coins);

    // Settings button (clean text — avoids broken gear emoji on WeChat Canvas)
    ui.drawButton({
      id: 'home_settings',
      x: 136,
      y: topY,
      w: 50,
      h: 34,
      label: '设置',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 13.5,
      onClick: () => actions.onOpenSettings(),
    });

    // Clickable CADPA 8+ Age Rating Badge (WeChat submission compliance)
    ui.drawButton({
      id: 'home_age',
      x: 192,
      y: topY,
      w: 44,
      h: 34,
      label: RELEASE_CONFIG.ageRating,
      bg: P.green,
      border: '#86EFAC',
      fontSize: 14,
      onClick: () => actions.onOpenAgeAdvisory(),
    });

    // Title Banner (AI art logo + crisp pixel subtitle ribbon)
    const titleY = Math.max(topY + 74, h * 0.17);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const logoImg = assetLoader.getImage('ui_logo_title');
    if (logoImg && logoImg.width > 0 && logoImg.height > 0) {
      const maxLogoW = Math.min(316, w - 36);
      const ratio = logoImg.height / logoImg.width;
      const drawW = maxLogoW;
      const drawH = Math.min(118, drawW * ratio);
      const finalW = drawH / ratio;
      ctx.drawImage(logoImg, (w - finalW) / 2, titleY - drawH / 2 - 4, finalW, drawH);
    } else {
      ctx.font = '900 38px sans-serif';
      ctx.lineJoin = 'miter';
      ctx.lineWidth = 7;
      ctx.fillStyle = P.ink;
      ctx.fillText('跑了个圈', w / 2 + 3, titleY + 4);
      ctx.strokeStyle = P.ink;
      ctx.strokeText('跑了个圈', w / 2, titleY);
      ctx.fillStyle = P.goldBright;
      ctx.fillText('跑了个圈', w / 2, titleY);
    }
    ctx.restore();

    // === PROMINENT HOMEPAGE 3x3 RETRO ARCADE SLOT ENTRY ===
    const safeBot = ui.safeBottom || 16;
    const freeLeft = storage.getFreeDrawsRemaining();
    const cardW = Math.min(318, w - 38);
    const cardH = 74;
    const cardX = (w - cardW) / 2;
    const cardY = h - safeBot - 284;
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 4.5);

    ctx.save();
    // Classic Crimson & Gold 16-bit Arcade Cabinet Entry Card
    ui.drawPixelPanel(cardX, cardY, cardW, cardH, {
      fill: P.redDark,
      border: P.ink,
      accent: pulse > 0.5 ? P.goldBright : P.gold,
      shadow: 4,
    });
    // Upper brighter red band for crisp retro bevel
    ctx.fillStyle = '#B91C1C';
    ctx.fillRect(cardX + 5, cardY + 5, cardW - 10, 30);

    // Mini animated 3x3 pixel slot reels + lever on left
    const iconX = cardX + 14;
    const iconY = cardY + 15;
    ui.fillRoundRect(iconX, iconY, 42, 44, 4, P.cream);
    ui.strokeRoundRect(iconX, iconY, 42, 44, 4, P.ink, 2);
    const miniColors = [P.gold, P.orange, P.green, P.sky];
    const tick = Math.floor(this.time * 5);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = miniColors[(r + c + tick) % miniColors.length];
        ctx.fillRect(iconX + 5 + c * 11, iconY + 6 + r * 11, 8, 8);
      }
    }
    // Mini pixel pull lever
    ctx.strokeStyle = P.cream;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(iconX + 43, iconY + 24);
    ctx.lineTo(iconX + 48, iconY + 11 + pulse * 6);
    ctx.stroke();
    ctx.fillStyle = P.goldBright;
    ctx.fillRect(iconX + 44, Math.round(iconY + 7 + pulse * 6), 8, 8);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(iconX + 44, Math.round(iconY + 7 + pulse * 6), 8, 8);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.ink;
    ctx.font = '900 17.5px sans-serif';
    ctx.fillText('复古幸运拉杆机', cardX + 73, cardY + 27);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText('复古幸运拉杆机', cardX + 72, cardY + 25.5);

    ctx.fillStyle = P.cream;
    ctx.font = '700 11.5px sans-serif';
    ctx.fillText('赢限定载具 · 车辙 · 拖尾', cardX + 72, cardY + 50);

    // Free badge or GO pill
    if (freeLeft > 0) {
      const bx = cardX + cardW - 68;
      const by = cardY + 22;
      ui.fillRoundRect(bx, by + 2, 56, 28, 4, P.ink);
      ui.fillRoundRect(bx, by, 56, 28, 4, P.goldBright);
      ui.strokeRoundRect(bx, by, 56, 28, 4, P.ink, 2);
      ctx.fillStyle = P.ink;
      ctx.textAlign = 'center';
      ctx.font = '900 12px sans-serif';
      ctx.fillText('免费拉!', bx + 28, by + 14);
    } else {
      const bx = cardX + cardW - 56;
      const by = cardY + 23;
      ui.fillRoundRect(bx, by, 44, 28, 4, P.cream);
      ui.strokeRoundRect(bx, by, 44, 28, 4, P.ink, 2);
      ctx.fillStyle = P.ink;
      ctx.textAlign = 'center';
      ctx.font = '800 12px sans-serif';
      ctx.fillText('进入', bx + 22, by + 14);
    }
    ctx.restore();

    ui.registerHit('home_lottery', cardX, cardY, cardW, cardH, () => actions.onOpenLottery());

    // === MAIN START CTA ===
    const curLevel = storage.state.unlockedLevel;
    const btnW = cardW;
    const btnX = cardX;
    const startY = h - safeBot - 196;
    ui.drawButton({
      id: 'home_start',
      x: btnX,
      y: startY,
      w: btnW,
      h: 58,
      label: `开始盲开 · 第 ${curLevel} 关`,
      sublabel: LEVELS[curLevel - 1] ? LEVELS[curLevel - 1].name : '经典大圆',
      bg: '#F97316',
      bgEnd: '#C2410C',
      border: '#FED7AA',
      glow: true,
      fontSize: 18.5,
      onClick: () => actions.onStartLevel(curLevel),
    });

    // === BOTTOM 4 NAV BUTTONS (选关 | 车库商店 | 奇遇图鉴 | 7日签到) ===
    const navY = h - safeBot - 122;
    const gap = 6;
    const subW = (btnW - gap * 3) / 4;
    const canCheckin = storage.canClaimCheckinToday();
    const codexProg = getCodexProgress();

    ui.drawButton({
      id: 'home_levels',
      x: btnX,
      y: navY,
      w: subW,
      h: 50,
      label: '选关',
      sublabel: `${curLevel}/20`,
      bg: P.cream,
      textColor: P.ink,
      fontSize: 13,
      onClick: () => actions.onOpenLevels(),
    });

    ui.drawButton({
      id: 'home_shop',
      x: btnX + (subW + gap),
      y: navY,
      w: subW,
      h: 50,
      label: '车库商店',
      sublabel: '载具/特效',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 12.5,
      onClick: () => actions.onOpenShop(),
    });

    ui.drawButton({
      id: 'home_codex',
      x: btnX + (subW + gap) * 2,
      y: navY,
      w: subW,
      h: 50,
      label: '奇遇图鉴',
      sublabel: `${codexProg.unlocked}/${codexProg.total}`,
      bg: P.cream,
      textColor: P.ink,
      fontSize: 12.5,
      onClick: () => actions.onOpenCodex(),
    });

    ui.drawButton({
      id: 'home_checkin',
      x: btnX + (subW + gap) * 3,
      y: navY,
      w: subW,
      h: 50,
      label: '7日签到',
      sublabel: canCheckin ? '可领奖!' : '已签到',
      bg: canCheckin ? P.green : P.cream,
      border: canCheckin ? '#86EFAC' : P.ink,
      textColor: canCheckin ? '#FFFFFF' : P.ink,
      fontSize: 12.5,
      onClick: () => actions.onOpenCheckin(),
    });

    // Full WeChat Health Gaming Notice (required for review)
    ctx.fillStyle = 'rgba(255, 248, 231, 0.85)';
    ctx.font = '600 9.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(RELEASE_CONFIG.healthNoticeLine1, w / 2, h - safeBot - 44);
    ctx.fillText(RELEASE_CONFIG.healthNoticeLine2, w / 2, h - safeBot - 28);
  }

  renderLevelSelect(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const safeTop = ui.safeTop || 44;

    ui.drawPixelBackdrop();

    // Floating top bar over sunlit pixel desert sky
    ui.drawButton({
      id: 'levels_back',
      x: 16,
      y: safeTop,
      w: 72,
      h: 34,
      label: '← 返回',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 13.5,
      onClick: () => actions.onBackHome(),
    });

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 20px sans-serif';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = 5;
    ctx.fillStyle = P.ink;
    ctx.fillText('全部关卡 (20关)', w / 2 + 2, safeTop + 56);
    ctx.strokeStyle = P.ink;
    ctx.strokeText('全部关卡 (20关)', w / 2, safeTop + 54);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText('全部关卡 (20关)', w / 2, safeTop + 54);
    ctx.restore();

    // Chapter tabs (4 chapters)
    const tabY = safeTop + 78;
    const chapters = ['第一章', '第二章', '第三章', '第四章'];
    const pad = 16;
    const gap = 8;
    const tabW = (w - pad * 2 - gap * 3) / 4;
    for (let i = 0; i < 4; i++) {
      const active = this.levelPage === i;
      ui.drawButton({
        id: `lvl_tab_${i}`,
        x: pad + i * (tabW + gap),
        y: tabY,
        w: tabW,
        h: 36,
        label: chapters[i],
        bg: active ? P.orange : P.cream,
        border: active ? '#FED7AA' : P.ink,
        textColor: active ? '#FFFFFF' : P.ink,
        fontSize: 13,
        onClick: () => { this.levelPage = i; },
      });
    }

    const startIdx = this.levelPage * 5;
    const chapterLevels = LEVELS.slice(startIdx, startIdx + 5);
    ctx.fillStyle = P.inkSoft;
    ctx.font = '800 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`▶ ${chapterLevels[0].chapter}`, 18, tabY + 54);

    const unlocked = storage.state.unlockedLevel;
    let y = tabY + 72;
    const rowH = 74;
    for (const lvl of chapterLevels) {
      const isLocked = lvl.levelId > unlocked;
      const bestScore = storage.state.bestScores[lvl.levelId] || 0;
      const stars = storage.state.bestStars[lvl.levelId] || 0;
      const cardX = 16;
      const cardW = w - 32;

      ui.drawPixelPanel(cardX, y, cardW, rowH, {
        fill: isLocked ? P.creamDark : P.cream,
        accent: !isLocked && stars >= 3 ? P.gold : null,
        shadow: isLocked ? 2 : 4,
        variant: !isLocked && stars >= 3 ? 'gold' : 'window',
      });

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isLocked ? P.inkMuted : P.ink;
      ctx.font = '900 15.5px sans-serif';
      ctx.fillText(`第 ${lvl.levelId} 关 · ${lvl.name}`, cardX + 16, y + 26);

      const starStr = isLocked
        ? '通过前一关解锁'
        : `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}  最高 ${bestScore} 分`;
      ctx.fillStyle = isLocked ? P.inkMuted : (stars > 0 ? P.woodLight : P.inkSoft);
      ctx.font = '700 12.5px sans-serif';
      ctx.fillText(starStr, cardX + 16, y + 51);

      if (!isLocked) {
        ui.drawButton({
          id: `lvl_play_${lvl.levelId}`,
          x: cardX + cardW - 14 - 72,
          y: y + 20,
          w: 72,
          h: 34,
          label: '挑战',
          bg: P.sky,
          bgEnd: P.blue,
          fontSize: 13.5,
          onClick: () => actions.onStartLevel(lvl.levelId),
        });
      }
      y += rowH + 11;
    }
  }
}
