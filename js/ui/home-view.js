import { LEVELS } from '../config/levels';
import { RELEASE_CONFIG, buildFilingFooterLine } from '../config/release-config';
import { assetLoader } from '../core/asset-loader';
import { storage } from '../core/storage';
import { getCodexProgress } from './codex-view';
import { drawCadpaAgeBadge } from './modals-view';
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
    const botGrad = ctx.createLinearGradient(0, h * 0.52, 0, h);
    botGrad.addColorStop(0, 'rgba(32, 20, 12, 0)');
    botGrad.addColorStop(0.55, 'rgba(28, 18, 12, 0.36)');
    botGrad.addColorStop(0.84, 'rgba(20, 14, 10, 0.64)');
    botGrad.addColorStop(1, 'rgba(16, 11, 8, 0.80)');
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, h * 0.52, w, h * 0.48);

    // Top Status Bar: Official CADPA 8+ Badge + Crisp Pixel Coin Pill + Settings
    const topY = ui.safeTop || 44;
    const badgeX = 14;
    const badgeY = topY;
    const badgeW = 38;
    const badgeH = 48;
    drawCadpaAgeBadge(ctx, badgeX, badgeY, badgeW, badgeH);
    ui.registerHit('home_age', badgeX - 4, badgeY - 4, badgeW + 8, badgeH + 8, () => actions.onOpenAgeAdvisory());

    const barY = topY + 7;
    ui.drawCoinPill(60, barY, 108, 34, storage.state.coins);

    // Settings button (clean text — avoids broken gear emoji on WeChat Canvas)
    ui.drawButton({
      id: 'home_settings',
      x: 174,
      y: barY,
      w: 52,
      h: 34,
      label: '设置',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 13.5,
      onClick: () => actions.onOpenSettings(),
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
    const cardW = Math.min(324, w - 32);
    const cardH = 82;
    const cardX = (w - cardW) / 2;
    const cardY = h - safeBot - 294;
    this.renderHomeSlotBanner(ui, cardX, cardY, cardW, cardH, freeLeft, actions);

    // === MAIN START CTA ===
    const curLevel = storage.state.unlockedLevel;
    const btnW = cardW;
    const btnX = cardX;
    const startY = h - safeBot - 200;
    ui.drawButton({
      id: 'home_start',
      x: btnX,
      y: startY,
      w: btnW,
      h: 56,
      label: `开始盲开 · 第 ${curLevel} 关`,
      sublabel: LEVELS[curLevel - 1] ? LEVELS[curLevel - 1].name : '经典大圆',
      bg: '#F97316',
      bgEnd: '#C2410C',
      border: '#FED7AA',
      glow: true,
      fontSize: 18,
      onClick: () => actions.onStartLevel(curLevel),
    });

    // === BOTTOM 4 NAV BUTTONS (选关 | 车库商店 | 奇遇图鉴 | 7日签到) ===
    const navY = h - safeBot - 134;
    const gap = 6;
    const subW = (btnW - gap * 3) / 4;
    const canCheckin = storage.canClaimCheckinToday();
    const codexProg = getCodexProgress();

    ui.drawButton({
      id: 'home_levels',
      x: btnX,
      y: navY,
      w: subW,
      h: 48,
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
      h: 48,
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
      h: 48,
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
      h: 48,
      label: '7日签到',
      sublabel: canCheckin ? '可领奖!' : '已签到',
      bg: canCheckin ? P.green : P.cream,
      border: canCheckin ? '#86EFAC' : P.ink,
      textColor: canCheckin ? '#FFFFFF' : P.ink,
      fontSize: 12.5,
      onClick: () => actions.onOpenCheckin(),
    });

    // === WECHAT REVIEW COMPLIANCE FOOTER (Health Notice + Filing/Version + Clickable Privacy Policy) ===
    const footerBaseY = h - safeBot;
    const drawFooterLine = (str, yPos, fontSize, color, bold = false) => {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `${bold ? '800' : '600'} ${fontSize}px sans-serif`;
      ctx.fillStyle = 'rgba(18, 12, 8, 0.72)';
      ctx.fillText(str, w / 2, yPos + 1, w - 20);
      ctx.fillStyle = color;
      ctx.fillText(str, w / 2, yPos, w - 20);
      ctx.restore();
    };

    drawFooterLine(RELEASE_CONFIG.healthNoticeTitle, footerBaseY - 68, 9.5, '#FFE5A3', true);
    drawFooterLine(RELEASE_CONFIG.healthNoticeLine1, footerBaseY - 54, 8.6, 'rgba(255, 248, 234, 0.94)', false);
    drawFooterLine(RELEASE_CONFIG.healthNoticeLine2, footerBaseY - 41, 8.6, 'rgba(255, 248, 234, 0.94)', false);
    drawFooterLine(buildFilingFooterLine(), footerBaseY - 26, 8.2, 'rgba(255, 244, 220, 0.80)', false);
    drawFooterLine('隐私保护说明（点击查看）', footerBaseY - 10, 9.2, '#FFD978', true);
    ui.registerHit('home_privacy', w / 2 - 96, footerBaseY - 20, 192, 22, () => actions.onOpenPrivacy());
  }

  renderHomeSlotBanner(ui, cardX, cardY, cardW, cardH, freeLeft, actions) {
    const ctx = ui.ctx;
    const rx = Math.round(cardX);
    const ry = Math.round(cardY);
    const rw = Math.round(cardW);
    const rh = Math.round(cardH);
    const bulbPhase = Math.floor(this.time * 4.5);

    ctx.save();
    // 1. Deep arcade cabinet drop shadow + rich velvet-crimson interior fill
    ui.fillRoundRect(rx + 2, ry + 4, rw, rh, 6, 'rgba(30, 16, 10, 0.42)');
    const bgGrad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
    bgGrad.addColorStop(0, '#A91D1D');
    bgGrad.addColorStop(0.5, '#7F1515');
    bgGrad.addColorStop(1, '#580E0E');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(rx + 4, ry + 4, rw - 8, rh - 8);

    // Subtle pixel stripe sheen across interior
    ctx.fillStyle = 'rgba(254, 240, 138, 0.07)';
    ctx.fillRect(rx + 8, ry + 8, rw - 16, 22);

    // 2. Ornate 16-bit crimson-gold arcade frame (real pixel art slot_cabinet_frame.png 9-sliced!)
    const cabFrameImg = assetLoader.getImage('px_slot_cabinet');
    if (cabFrameImg) {
      ui.draw9Slice(cabFrameImg, rx, ry, rw, rh, 42, 0.28);
    } else {
      ui.drawPixelPanel(rx, ry, rw, rh, {
        fill: P.redDark,
        border: P.ink,
        accent: bulbPhase % 2 === 0 ? P.goldBright : P.gold,
        shadow: 0,
      });
    }

    // Animated golden chasing marquee bulbs overlaid neatly on top & bottom frame rims
    const bulbCount = Math.max(9, Math.floor((rw - 36) / 22));
    for (let i = 0; i < bulbCount; i++) {
      const bx = Math.round(rx + 18 + (i * (rw - 36)) / Math.max(1, bulbCount - 1));
      const topLit = (i + bulbPhase) % 2 === 0;
      const botLit = (i + bulbPhase + 1) % 2 === 0;
      ctx.fillStyle = topLit ? '#FFFBEB' : '#B45309';
      ctx.fillRect(bx - 2, ry + 3, 4, 4);
      ctx.fillStyle = botLit ? '#FFFBEB' : '#B45309';
      ctx.fillRect(bx - 2, ry + rh - 7, 4, 4);
    }

    // 3. Left Showcase: Hand-crafted 16-bit Pixel Mini Slot Machine Cabinet + Live Spinning Reels + Real Pixel Lever
    const miniW = 66;
    const miniH = 60;
    const miniX = rx + 14;
    const miniY = ry + Math.round((rh - miniH) / 2) + 1;

    // Warm golden aura behind the mini slot machine when free draws are available
    if (freeLeft > 0) {
      const glowAlpha = 0.20 + 0.14 * Math.sin(this.time * 5.0);
      const aura = ctx.createRadialGradient(
        miniX + miniW / 2, miniY + miniH / 2, 4,
        miniX + miniW / 2, miniY + miniH / 2, 40
      );
      aura.addColorStop(0, `rgba(250, 204, 21, ${glowAlpha.toFixed(3)})`);
      aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(miniX - 10, miniY - 10, miniW + 20, miniH + 20);
    }

    const miniCabImg = assetLoader.getImage('px_home_slot_cabinet');
    ctx.imageSmoothingEnabled = false;
    if (miniCabImg) {
      ctx.drawImage(miniCabImg, miniX, miniY, miniW, miniH);
    } else {
      ctx.fillStyle = P.red;
      ctx.fillRect(miniX, miniY, miniW, miniH);
      ctx.strokeStyle = P.goldBright;
      ctx.lineWidth = 2;
      ctx.strokeRect(miniX, miniY, miniW, miniH);
    }

    // Live vertical-scrolling pixel prize symbols inside the 3 recessed ivory reels!
    // Native cabinet grid is 48x44; reel slots at x=10,20,30 (w=8), y=16..28 (h=13)
    const sx = miniW / 48;
    const sy = miniH / 44;
    const coinSprite = assetLoader.getImage('px_coin');
    const reelConfigs = [
      { nx: 10, speed: 2.2, phase: 0.0 },
      { nx: 20, speed: 2.7, phase: 1.3 },
      { nx: 30, speed: 3.1, phase: 2.6 },
    ];
    for (let r = 0; r < 3; r++) {
      const rc = reelConfigs[r];
      const slotX = miniX + rc.nx * sx;
      const slotY = miniY + 16 * sy;
      const slotW = 8 * sx;
      const slotH = 13 * sy;
      ctx.save();
      ctx.beginPath();
      ctx.rect(slotX, slotY, slotW, slotH);
      ctx.clip();

      const scrollPos = this.time * rc.speed + rc.phase;
      const baseIdx = Math.floor(scrollPos);
      const frac = scrollPos - baseIdx;
      const cellH = slotH;

      for (let offset = -1; offset <= 1; offset++) {
        const symIdx = ((baseIdx + offset) % 4 + 4) % 4;
        const cy = slotY + slotH / 2 + (offset - frac) * cellH;
        const cx = slotX + slotW / 2;
        if (symIdx === 0 && coinSprite) {
          const cs = Math.min(slotW - 1, 10);
          ctx.drawImage(coinSprite, Math.round(cx - cs / 2), Math.round(cy - cs / 2), cs, cs);
        } else if (symIdx === 1) {
          // Classic lucky red "7"
          ctx.fillStyle = P.red;
          ctx.font = '900 11px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('7', cx, cy + 0.5);
        } else if (symIdx === 2) {
          // Crisp golden star
          ctx.fillStyle = P.gold;
          ctx.font = '900 10px sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('★', cx, cy + 0.5);
        } else {
          // Crisp pixel emerald gem
          ctx.fillStyle = P.sky;
          ctx.fillRect(Math.round(cx - 3), Math.round(cy - 3), 6, 6);
          ctx.fillStyle = '#BAE6FD';
          ctx.fillRect(Math.round(cx - 2), Math.round(cy - 2), 2, 2);
        }
      }
      ctx.restore();
    }

    // Animated real pixel pull lever attached to the right side of the mini cabinet
    const leverPull = Math.pow(Math.max(0, Math.sin(this.time * 2.2)), 6); // crisp periodic pull pulse
    const mountX = miniX + miniW - 1;
    const mountY = miniY + 24;
    const mountImg = assetLoader.getImage('px_slot_lever_mount');
    const knobImg = assetLoader.getImage('px_slot_lever_knob');
    if (mountImg) {
      ctx.drawImage(mountImg, mountX, mountY, 9, 20);
    } else {
      ctx.fillStyle = P.gold;
      ctx.fillRect(mountX, mountY, 7, 18);
    }
    const pivotX = mountX + 5;
    const pivotY = mountY + 10;
    const knobX = mountX + 10;
    const knobY = mountY - 8 + leverPull * 24;
    // Metallic shaft with dark outline
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(knobX, knobY);
    ctx.stroke();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(knobX, knobY);
    ctx.stroke();

    if (knobImg) {
      ctx.drawImage(knobImg, Math.round(knobX - 6), Math.round(knobY - 6), 12, 13);
    } else {
      ctx.fillStyle = P.goldBright;
      ctx.fillRect(Math.round(knobX - 4), Math.round(knobY - 4), 8, 8);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(Math.round(knobX - 4), Math.round(knobY - 4), 8, 8);
    }

    // 4. Center Title & Dynamic Subtitle (high-contrast pixel gold over deep crimson)
    const textX = miniX + miniW + 18;
    const ctaW = freeLeft > 0 ? 64 : 52;
    const textMaxW = Math.max(88, rx + rw - ctaW - 14 - textX);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '900 17px sans-serif';
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = P.ink;
    ctx.strokeText('复古幸运拉杆机', textX, ry + 30, textMaxW);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText('复古幸运拉杆机', textX, ry + 30, textMaxW);

    ctx.font = '700 11px sans-serif';
    ctx.fillStyle = freeLeft > 0 ? '#FDE68A' : P.cream;
    const subCopy = freeLeft > 0
      ? `免费拉杆 ×${freeLeft} · 赢限定SSR`
      : '赢限定载具 · 车辙 · 拖尾';
    ctx.fillText(subCopy, textX, ry + 54, textMaxW);

    ctx.restore();

    // Register full banner hitbox first, then draw the right-side CC0 pixel CTA button visually
    ui.registerHit('home_lottery', rx, ry, rw, rh, () => actions.onOpenLottery());
    ui.drawButton({
      id: 'home_lottery_cta',
      x: rx + rw - ctaW - 12,
      y: ry + Math.round((rh - 34) / 2),
      w: ctaW,
      h: 34,
      label: freeLeft > 0 ? '免费拉!' : '进入',
      bg: freeLeft > 0 ? P.orange : P.cream,
      bgEnd: freeLeft > 0 ? '#C2410C' : undefined,
      border: freeLeft > 0 ? '#FED7AA' : P.ink,
      textColor: freeLeft > 0 ? '#FFFFFF' : P.ink,
      fontSize: 12.5,
      onClick: () => actions.onOpenLottery(),
    });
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
