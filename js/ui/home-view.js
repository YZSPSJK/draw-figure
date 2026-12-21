import { LEVELS } from '../config/levels';
import { RELEASE_CONFIG } from '../config/release-config';
import { assetLoader } from '../core/asset-loader';
import { storage } from '../core/storage';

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

    // Soft top & bottom scrim over live 3D desert backdrop
    const topGrad = ctx.createLinearGradient(0, 0, 0, h * 0.42);
    topGrad.addColorStop(0, 'rgba(15, 23, 42, 0.72)');
    topGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, h * 0.42);

    const botGrad = ctx.createLinearGradient(0, h * 0.52, 0, h);
    botGrad.addColorStop(0, 'rgba(15, 23, 42, 0)');
    botGrad.addColorStop(0.55, 'rgba(15, 23, 42, 0.78)');
    botGrad.addColorStop(1, 'rgba(10, 14, 28, 0.94)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, h * 0.52, w, h * 0.48);

    // Top Status Bar (respect WeChat capsule & notch safeTop)
    const topY = ui.safeTop || 44;
    ui.fillRoundRect(16, topY, 114, 34, 17, 'rgba(15, 23, 42, 0.78)');
    ui.strokeRoundRect(16, topY, 114, 34, 17, 'rgba(250, 204, 21, 0.55)', 1.2);
    ctx.fillStyle = '#FACC15';
    ctx.font = '700 15px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🪙 ${storage.state.coins}`, 28, topY + 17);

    // Settings button
    ui.drawButton({
      id: 'home_settings',
      x: 138,
      y: topY,
      w: 40,
      h: 34,
      r: 17,
      label: '⚙️',
      bg: 'rgba(15, 23, 42, 0.78)',
      border: 'rgba(148, 163, 184, 0.4)',
      fontSize: 15,
      onClick: () => actions.onOpenSettings(),
    });

    // Clickable CADPA 8+ Age Rating Badge (WeChat submission compliance)
    ui.drawButton({
      id: 'home_age',
      x: 186,
      y: topY,
      w: 44,
      h: 34,
      r: 10,
      label: RELEASE_CONFIG.ageRating,
      bg: '#16A34A',
      border: '#86EFAC',
      fontSize: 14,
      onClick: () => actions.onOpenAgeAdvisory(),
    });

    // Title Banner (AI stylized art Logo with crisp stroked text fallback)
    const titleY = Math.max(topY + 72, h * 0.17);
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
      ctx.fillStyle = 'rgba(248, 250, 252, 0.94)';
      ctx.font = '700 13px sans-serif';
      ctx.fillText('高空记图 · 盲开绘线 · 航拍验收', w / 2, titleY + drawH / 2 + 8);
    } else {
      const titleGrad = ctx.createLinearGradient(w * 0.2, titleY - 20, w * 0.8, titleY + 20);
      titleGrad.addColorStop(0, '#FEF08A');
      titleGrad.addColorStop(0.5, '#FB923C');
      titleGrad.addColorStop(1, '#F472B6');
      ctx.font = '900 38px sans-serif';
      ctx.lineJoin = 'round';
      ctx.lineWidth = 7;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.strokeText('寻迹漂移 3D', w / 2, titleY + 2);
      ctx.fillStyle = titleGrad;
      ctx.fillText('寻迹漂移 3D', w / 2, titleY);

      ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
      ctx.font = '600 13px sans-serif';
      ctx.fillText('高空记图 · 盲开绘线 · 航拍验收', w / 2, titleY + 34);
    }
    ctx.restore();

    // === PROMINENT HOMEPAGE 3x3 SLOT MACHINE ENTRY (Neon Pulsing Card) ===
    const safeBot = ui.safeBottom || 16;
    const freeLeft = storage.getFreeDrawsRemaining();
    const cardW = Math.min(316, w - 40);
    const cardH = 74;
    const cardX = (w - cardW) / 2;
    const cardY = h - safeBot - 284;
    const pulse = 0.5 + 0.5 * Math.sin(this.time * 4.5);

    ctx.save();
    // Cheap multi-ring neon aura (replaces heavy 30px CPU shadowBlur)
    const auraPad = 5 + pulse * 3;
    ui.fillRoundRect(
      cardX - auraPad,
      cardY - auraPad,
      cardW + auraPad * 2,
      cardH + auraPad * 2,
      18 + auraPad,
      `rgba(236, 72, 153, ${0.14 + pulse * 0.12})`
    );
    ui.fillRoundRect(
      cardX - 3,
      cardY - 3,
      cardW + 6,
      cardH + 6,
      21,
      `rgba(236, 72, 153, ${0.22 + pulse * 0.16})`
    );
    const lotGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    lotGrad.addColorStop(0, '#581C87');
    lotGrad.addColorStop(0.5, '#BE185D');
    lotGrad.addColorStop(1, '#0E7490');
    ui.fillRoundRect(cardX, cardY, cardW, cardH, 18, lotGrad);

    // Animated specular sweep across the lottery card
    ctx.save();
    ui.roundRectPath(cardX, cardY, cardW, cardH, 18);
    ctx.clip();
    const sweepX = cardX - 60 + ((this.time * 145) % (cardW + 140));
    const sweepGrad = ctx.createLinearGradient(sweepX, cardY, sweepX + 55, cardY + cardH);
    sweepGrad.addColorStop(0, 'rgba(255,255,255,0)');
    sweepGrad.addColorStop(0.5, 'rgba(255,255,255,0.28)');
    sweepGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sweepGrad;
    ctx.fillRect(sweepX, cardY, 55, cardH);
    ctx.restore();

    ui.strokeRoundRect(cardX, cardY, cardW, cardH, 18, pulse > 0.5 ? '#FACC15' : '#38BDF8', 2.2);

    // Mini animated 3x3 slot reels + tiny pull lever badge on left
    const iconX = cardX + 16;
    const iconY = cardY + 15;
    ui.fillRoundRect(iconX, iconY, 42, 44, 8, '#0F172A');
    ui.strokeRoundRect(iconX, iconY, 42, 44, 8, '#FACC15', 1.6);
    const miniColors = ['#FACC15', '#38BDF8', '#F472B6', '#4ADE80'];
    const tick = Math.floor(this.time * 5);
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = miniColors[(r + c + tick) % miniColors.length];
        ctx.fillRect(iconX + 5 + c * 11, iconY + 6 + r * 11, 8, 8);
      }
    }
    // Mini pull lever beside the 3x3 icon
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(iconX + 43, iconY + 24);
    ctx.lineTo(iconX + 48, iconY + 11 + pulse * 6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(iconX + 48, iconY + 10 + pulse * 6, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#F43F5E';
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 18px sans-serif';
    ctx.fillText('霓虹幸运拉杆机', cardX + 74, cardY + 26);
    ctx.fillStyle = '#FDE68A';
    ctx.font = '600 11.5px sans-serif';
    ctx.fillText('一拉 3×3 滚动 · 赢外星UFO与彩虹特效', cardX + 74, cardY + 50);

    // Free badge or GO pill
    if (freeLeft > 0) {
      const bx = cardX + cardW - 72;
      const by = cardY + 21;
      ui.fillRoundRect(bx, by, 60, 30, 15, '#FACC15');
      ctx.fillStyle = '#1E1B4B';
      ctx.textAlign = 'center';
      ctx.font = '800 12.5px sans-serif';
      ctx.fillText('免费拉!', bx + 30, by + 15);
    } else {
      const bx = cardX + cardW - 58;
      const by = cardY + 22;
      ui.fillRoundRect(bx, by, 46, 28, 14, 'rgba(15, 23, 42, 0.65)');
      ctx.fillStyle = '#38BDF8';
      ctx.textAlign = 'center';
      ctx.font = '700 12.5px sans-serif';
      ctx.fillText('进入', bx + 23, by + 14);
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
      r: 18,
      label: `开始盲开 · 第 ${curLevel} 关`,
      sublabel: LEVELS[curLevel - 1] ? LEVELS[curLevel - 1].name : '经典大圆',
      bg: '#F97316',
      bgEnd: '#EA580C',
      border: '#FED7AA',
      glow: 'rgba(249, 115, 22, 0.55)',
      fontSize: 19,
      onClick: () => actions.onStartLevel(curLevel),
    });

    // === BOTTOM 3 NAV BUTTONS ===
    const navY = h - safeBot - 122;
    const gap = 10;
    const subW = (btnW - gap * 2) / 3;
    const canCheckin = storage.canClaimCheckinToday();

    ui.drawButton({
      id: 'home_levels',
      x: btnX,
      y: navY,
      w: subW,
      h: 50,
      r: 14,
      label: '🗺️ 选关',
      sublabel: `${curLevel}/20`,
      bg: '#1E293B',
      border: 'rgba(148, 163, 184, 0.35)',
      fontSize: 14,
      onClick: () => actions.onOpenLevels(),
    });

    ui.drawButton({
      id: 'home_shop',
      x: btnX + subW + gap,
      y: navY,
      w: subW,
      h: 50,
      r: 14,
      label: '🛒 车库商店',
      sublabel: '皮肤/道具',
      bg: '#1E293B',
      border: 'rgba(56, 189, 248, 0.4)',
      fontSize: 14,
      onClick: () => actions.onOpenShop(),
    });

    ui.drawButton({
      id: 'home_checkin',
      x: btnX + (subW + gap) * 2,
      y: navY,
      w: subW,
      h: 50,
      r: 14,
      label: '📅 7日签到',
      sublabel: canCheckin ? '可领奖!' : '已签到',
      bg: canCheckin ? '#0F766E' : '#1E293B',
      border: canCheckin ? '#5EEAD4' : 'rgba(148, 163, 184, 0.35)',
      fontSize: 14,
      onClick: () => actions.onOpenCheckin(),
    });

    // Full WeChat Health Gaming Notice (required for review)
    ctx.fillStyle = 'rgba(203, 213, 225, 0.58)';
    ctx.font = '400 9.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(RELEASE_CONFIG.healthNoticeLine1, w / 2, h - safeBot - 44);
    ctx.fillText(RELEASE_CONFIG.healthNoticeLine2, w / 2, h - safeBot - 28);
  }

  renderLevelSelect(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const safeTop = ui.safeTop || 44;

    ctx.fillStyle = 'rgba(9, 13, 26, 0.94)';
    ctx.fillRect(0, 0, w, h);

    // Header
    ui.drawButton({
      id: 'levels_back',
      x: 16,
      y: safeTop,
      w: 72,
      h: 34,
      r: 17,
      label: '← 返回',
      bg: '#1E293B',
      border: 'rgba(148,163,184,0.35)',
      fontSize: 14,
      onClick: () => actions.onBackHome(),
    });

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('全部关卡 (20关)', w / 2, safeTop + 17);

    // Chapter tabs (4 chapters)
    const tabY = safeTop + 54;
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
        r: 12,
        label: chapters[i],
        bg: active ? '#F97316' : '#1E293B',
        border: active ? '#FED7AA' : 'rgba(148,163,184,0.25)',
        fontSize: 13,
        onClick: () => { this.levelPage = i; },
      });
    }

    const startIdx = this.levelPage * 5;
    const chapterLevels = LEVELS.slice(startIdx, startIdx + 5);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(chapterLevels[0].chapter, 20, 158);

    const unlocked = storage.state.unlockedLevel;
    let y = 176;
    const rowH = 74;
    for (const lvl of chapterLevels) {
      const isLocked = lvl.levelId > unlocked;
      const bestScore = storage.state.bestScores[lvl.levelId] || 0;
      const stars = storage.state.bestStars[lvl.levelId] || 0;
      const cardX = 16;
      const cardW = w - 32;

      ui.fillRoundRect(cardX, y, cardW, rowH, 16, isLocked ? 'rgba(30,41,59,0.5)' : 'rgba(30,41,59,0.92)');
      ui.strokeRoundRect(cardX, y, cardW, rowH, 16, isLocked ? 'rgba(71,85,105,0.3)' : 'rgba(56,189,248,0.4)', 1.2);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isLocked ? '#64748B' : '#FFFFFF';
      ctx.font = '700 16px sans-serif';
      ctx.fillText(`第 ${lvl.levelId} 关 · ${lvl.name}`, cardX + 16, y + 26);

      const starStr = isLocked
        ? '🔒 通过前一关解锁'
        : `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}  最高 ${bestScore} 分`;
      ctx.fillStyle = isLocked ? '#64748B' : (stars > 0 ? '#FACC15' : '#94A3B8');
      ctx.font = '600 13px sans-serif';
      ctx.fillText(starStr, cardX + 16, y + 52);

      if (!isLocked) {
        ui.drawButton({
          id: `lvl_play_${lvl.levelId}`,
          x: cardX + cardW - 86,
          y: y + 19,
          w: 72,
          h: 36,
          r: 12,
          label: '挑战',
          bg: '#2563EB',
          bgEnd: '#0284C7',
          fontSize: 14,
          onClick: () => actions.onStartLevel(lvl.levelId),
        });
      }
      y += rowH + 12;
    }
  }
}
