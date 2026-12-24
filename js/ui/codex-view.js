import { getTrailById, getVfxById } from '../config/assets-catalog';
import { MYSTERY_EVENTS } from '../config/mystery-events';
import { assetLoader } from '../core/asset-loader';
import { storage } from '../core/storage';
import { PIXEL_PALETTE as P } from './ui-renderer';

function buildCodexEntries() {
  const rewards = MYSTERY_EVENTS
    .filter((e) => e.kind === 'reward' && e.id !== 'trial_trail')
    .map((e) => ({
      codexId: e.id,
      category: 'reward',
      eventId: e.id,
      name: e.name,
      desc: e.desc,
      icon: e.icon,
      iconKey: e.iconKey,
      isGold: e.id === 'ssr_permanent' || e.id === 'star_jackpot',
      previewKind: 'event',
    }));

  const penalties = MYSTERY_EVENTS
    .filter((e) => e.kind === 'penalty')
    .map((e) => ({
      codexId: e.id,
      category: 'penalty',
      eventId: e.id,
      name: e.name,
      desc: e.desc,
      icon: e.icon,
      iconKey: e.iconKey,
      isGold: false,
      previewKind: 'event',
    }));

  const trialTrails = ['rainbow_prism', 'flame_scorch', 'cyber_rune'].map((id) => {
    const t = getTrailById(id);
    return {
      codexId: `trial_trail:${id}`,
      category: 'trial',
      trialKind: 'trail',
      targetId: id,
      name: `${t.name} · 体验卡`,
      desc: `车辙体验 · ${t.desc.replace(/^抽奖限定\s*·\s*/, '')}`,
      icon: '✨',
      iconKey: `icon_trail_${id}`,
      isGold: true,
      previewKind: 'trial',
    };
  });

  const trialVfx = ['vfx_flame', 'vfx_star', 'vfx_rune'].map((id) => {
    const v = getVfxById(id);
    return {
      codexId: `trial_vfx:${id}`,
      category: 'trial',
      trialKind: 'vfx',
      targetId: id,
      name: `${v.name} · 体验卡`,
      desc: `拖尾体验 · ${v.desc.replace(/^抽奖限定\s*·\s*/, '')}`,
      icon: '🔥',
      iconKey: v.particleKey,
      fallbackKey: v.fallbackKey,
      isGold: true,
      previewKind: 'trial',
    };
  });

  return [...rewards, ...penalties, ...trialTrails, ...trialVfx];
}

export const CODEX_ENTRIES = buildCodexEntries();

export function getCodexProgress() {
  let unlocked = 0;
  for (const e of CODEX_ENTRIES) {
    if (storage.hasDiscoveredEvent(e.codexId)) unlocked += 1;
  }
  return { unlocked, total: CODEX_ENTRIES.length };
}

// Cached Pokémon-style silhouette generator (handles both transparent sprites AND opaque square icon badges!)
const silhouetteCache = {};

function createOffscreenCanvas(w, h) {
  const c = typeof wx !== 'undefined' && wx.createCanvas
    ? wx.createCanvas()
    : document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function getPokemonSilhouette(cacheKey, img) {
  if (!img || !img.width || !img.height) return null;
  if (silhouetteCache[cacheKey]) return silhouetteCache[cacheKey];

  try {
    const size = 48;
    const c = createOffscreenCanvas(size, size);
    const sctx = c.getContext('2d');
    sctx.imageSmoothingEnabled = true;
    sctx.drawImage(img, 0, 0, size, size);

    const imgData = sctx.getImageData(0, 0, size, size);
    const d = imgData.data;

    // Detect if icon has a transparent background or is an opaque badge
    let transCount = 0;
    for (let i = 3; i < d.length; i += 4) {
      if (d[i] < 40) transCount += 1;
    }
    const isTransparent = transCount > (size * size) * 0.14;

    if (isTransparent) {
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] > 42) {
          d[i] = 24;
          d[i + 1] = 16;
          d[i + 2] = 12;
          d[i + 3] = 255;
        } else {
          // Subtle vintage Pokédex stone backdrop
          d[i] = 148;
          d[i + 1] = 132;
          d[i + 2] = 110;
          d[i + 3] = 255;
        }
      }
    } else {
      // Sample 4 corners to estimate dark radial badge background luminance
      const sampleIdx = [
        0,
        (size - 1) * 4,
        (size - 1) * size * 4,
        (size * size - 1) * 4,
      ];
      let bgLum = 0;
      for (const idx of sampleIdx) {
        bgLum += 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
      }
      bgLum /= sampleIdx.length;
      const lumThresh = Math.max(46, Math.min(138, bgLum + 32));

      for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
          const i = (y * size + x) * 4;
          const r = d[i];
          const g = d[i + 1];
          const b = d[i + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          const sat = Math.max(r, g, b) - Math.min(r, g, b);
          const nx = (x / (size - 1)) * 2 - 1;
          const ny = (y / (size - 1)) * 2 - 1;
          const dist = Math.hypot(nx, ny);
          const isForeground = dist < 0.92 && (lum > lumThresh || (sat > 58 && lum > bgLum + 14));
          if (isForeground) {
            // Pure charcoal Pokémon silhouette!
            d[i] = 24;
            d[i + 1] = 16;
            d[i + 2] = 12;
            d[i + 3] = 255;
          } else {
            // Muted dusty parchment background
            d[i] = 148;
            d[i + 1] = 132;
            d[i + 2] = 110;
            d[i + 3] = 255;
          }
        }
      }
    }

    sctx.putImageData(imgData, 0, 0);
    silhouetteCache[cacheKey] = c;
    return c;
  } catch (e) {
    return null;
  }
}

const PREVIEW_INK_BLOBS = [
  { nx: 0.48, ny: 0.36, scale: 0.56, rot: 0.4, delay: 0 },
  { nx: 0.24, ny: 0.50, scale: 0.44, rot: 1.9, delay: 0.06 },
  { nx: 0.74, ny: 0.48, scale: 0.48, rot: 3.1, delay: 0.12 },
  { nx: 0.52, ny: 0.62, scale: 0.42, rot: 4.5, delay: 0.18 },
];

export class EventCodexView {
  constructor() {
    this.tab = 'reward'; // reward | penalty | trial
    this.preview = null; // null | codexEntry
    this.previewTime = 0;
    this.cameraMode = 'chase'; // chase | result (for trial previews)
  }

  isPreviewing() {
    return Boolean(this.preview);
  }

  openPreview(entry) {
    this.preview = entry;
    this.previewTime = 0;
    this.cameraMode = 'chase';
  }

  closePreview() {
    this.preview = null;
  }

  replayPreview() {
    this.previewTime = 0;
  }

  update(dt) {
    if (!this.preview) return;
    this.previewTime += dt;
  }

  // Parameters passed into worldScene.updateTrailPreview for live 3D event replay
  getPreviewDriveParams() {
    if (!this.preview) return { cameraMode: 'chase' };
    if (this.preview.previewKind === 'trial') {
      return { cameraMode: this.cameraMode };
    }
    const id = this.preview.eventId;
    const t = this.previewTime;
    if (id === 'chili_boost') {
      return { cameraMode: 'chase', speedMult: 1.68 };
    }
    if (id === 'banana_spin') {
      const cyc = t % 2.2;
      const spin = cyc < 0.72 ? (cyc / 0.72) * Math.PI * 2 : 0;
      return { cameraMode: 'chase', spinAngleOffset: spin };
    }
    if (id === 'ice_drift') {
      return { cameraMode: 'chase', iceDriftActive: true };
    }
    if (id === 'item_supply') {
      return { cameraMode: 'chase', shieldActive: true };
    }
    return { cameraMode: 'chase' };
  }

  render(ui, actions) {
    if (this.preview) {
      this.renderPreviewOverlay(ui, actions);
      return;
    }

    const ctx = ui.ctx;
    const w = ui.width;
    const safeTop = ui.safeTop || 44;

    ui.drawPixelBackdrop();

    // Floating top bar over sunlit pixel desert sky
    ui.drawButton({
      id: 'codex_back',
      x: 16,
      y: safeTop,
      w: 72,
      h: 34,
      label: '← 首页',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 13,
      onClick: () => {
        this.closePreview();
        actions.onBackHome();
      },
    });

    const prog = getCodexProgress();
    ui.drawPixelPanel(96, safeTop, 114, 34, { fill: P.cream, shadow: 2, variant: 'dialog' });
    ctx.fillStyle = P.ink;
    ctx.font = '900 13.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`收录 ${prog.unlocked}/${prog.total}`, 153, safeTop + 17);

    // Bold retro stroked pixel title
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 20px sans-serif';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = 5;
    ctx.fillStyle = P.ink;
    ctx.fillText('跑了个圈 · 奇遇事件图鉴', w / 2 + 2, safeTop + 56);
    ctx.strokeStyle = P.ink;
    ctx.strokeText('跑了个圈 · 奇遇事件图鉴', w / 2, safeTop + 54);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText('跑了个圈 · 奇遇事件图鉴', w / 2, safeTop + 54);
    ctx.restore();

    // 3 category tabs: 奖励道具 | 惩罚道具 | 体验卡
    const tabs = [
      { id: 'reward', label: '奖励道具' },
      { id: 'penalty', label: '惩罚道具' },
      { id: 'trial', label: '体验卡' },
    ];
    const pad = 16;
    const gap = 8;
    const tabW = (w - pad * 2 - gap * (tabs.length - 1)) / tabs.length;
    const tabY = safeTop + 78;
    for (let i = 0; i < tabs.length; i++) {
      const active = this.tab === tabs[i].id;
      ui.drawButton({
        id: `codex_tab_${tabs[i].id}`,
        x: pad + i * (tabW + gap),
        y: tabY,
        w: tabW,
        h: 34,
        label: tabs[i].label,
        bg: active ? P.orange : P.cream,
        textColor: active ? '#FFFFFF' : P.ink,
        fontSize: 13,
        onClick: () => { this.tab = tabs[i].id; },
      });
    }

    // List entries for active tab
    const entries = CODEX_ENTRIES.filter((e) => e.category === this.tab);
    let y = tabY + 46;
    const cardW = w - 32;
    const cardH = 74;
    const btnW = 64;
    const btnX = 16 + cardW - 13 - btnW;

    for (const entry of entries) {
      const unlocked = storage.hasDiscoveredEvent(entry.codexId);

      ui.drawPixelPanel(16, y, cardW, cardH, {
        fill: !unlocked ? P.creamDark : (entry.isGold ? P.goldLight : P.cream),
        shadow: unlocked ? 3 : 2,
        variant: unlocked && entry.isGold ? 'gold' : 'window',
      });

      const rawImg = assetLoader.getImage(entry.iconKey, entry.fallbackKey || null);
      if (unlocked) {
        ui.drawPixelIconBox(29, y + 15, 44, {
          selected: entry.isGold,
          img: rawImg,
          emoji: entry.icon,
          bg: entry.category === 'trial' ? P.ink : P.creamAlt,
          pad: 5,
        });

        ui.registerHit(`codex_card_${entry.codexId}`, 16, y, btnX - 18, cardH, () => {
          actions.onPreviewCodexEntry(entry);
        });

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = entry.isGold ? P.redDark : P.ink;
        ctx.font = '900 13.5px sans-serif';
        ctx.fillText(entry.name, 81, y + 26);

        ctx.fillStyle = P.inkSoft;
        ctx.font = '600 11px sans-serif';
        const maxDescW = Math.max(70, btnX - 88);
        let descText = entry.desc;
        while (descText.length > 4 && ctx.measureText(descText).width > maxDescW) {
          descText = `${descText.slice(0, -2)}…`;
        }
        ctx.fillText(descText, 81, y + 48);

        ui.drawButton({
          id: `codex_prev_${entry.codexId}`,
          x: btnX,
          y: y + 21,
          w: btnW,
          h: 32,
          label: '预览',
          bg: P.woodLight,
          textColor: '#FFF8E7',
          variant: 'wood',
          fontSize: 12.5,
          onClick: () => actions.onPreviewCodexEntry(entry),
        });
      } else {
        // Pokémon-style blacked-out silhouette icon + masked ??? identity (non-previewable!)
        const silImg = rawImg ? getPokemonSilhouette(entry.iconKey, rawImg) : null;
        ui.drawPixelIconBox(29, y + 15, 44, {
          selected: false,
          img: silImg,
          emoji: silImg ? '' : '?',
          bg: '#8C7A63',
          pad: 5,
        });

        // Subtle pixel '?' stamp in bottom-right of silhouette box
        ctx.save();
        ctx.fillStyle = P.ink;
        ctx.fillRect(59, y + 45, 14, 14);
        ctx.fillStyle = P.goldBright;
        ctx.font = '900 10.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('?', 66, y + 52.5);
        ctx.restore();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = P.inkMuted;
        ctx.font = '900 14.5px sans-serif';
        ctx.fillText('? ? ?', 81, y + 26);

        ctx.fillStyle = P.inkMuted;
        ctx.font = '600 11px sans-serif';
        ctx.fillText('未触发 · 赛道撞击问号箱解锁', 81, y + 48);

        ui.drawButton({
          id: `codex_lock_${entry.codexId}`,
          x: btnX,
          y: y + 21,
          w: btnW,
          h: 32,
          label: '未解锁',
          bg: P.creamDark,
          textColor: P.inkMuted,
          disabled: true,
          fontSize: 11.5,
        });
      }

      y += cardH + 9;
    }
  }

  // === FULLSCREEN LIVE 3D + 2D EVENT EFFECT REPLAY OVERLAY ===
  renderPreviewOverlay(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const safeTop = ui.safeTop || 44;
    const safeBot = ui.safeBottom || 16;
    const entry = this.preview;

    // 1. Live 2D screen VFX simulation matching real in-game triggers!
    if (entry.previewKind === 'event') {
      this.renderEventEffectSimulation(ui, entry.eventId, this.previewTime);
    }

    // 2. Top-left back button
    ui.drawButton({
      id: 'codex_prev_close',
      x: 16,
      y: safeTop,
      w: 88,
      h: 34,
      label: '← 返回图鉴',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 12.5,
      onClick: () => {
        this.closePreview();
        if (actions.onCloseCodexPreview) actions.onCloseCodexPreview();
      },
    });

    const segY = safeTop + 42;
    if (entry.previewKind === 'trial') {
      // Top-right view toggle (identical to Shop Trail/VFX preview!)
      const segW = 154;
      const segH = 36;
      const segX = w - 16 - segW;
      const isChase = this.cameraMode === 'chase';
      ui.drawPixelPanel(segX, segY, segW, segH, { fill: P.cream, shadow: 3, variant: 'dialog' });

      ui.drawButton({
        id: 'codex_cam_chase',
        x: segX + 3,
        y: segY + 3,
        w: segW / 2 - 4,
        h: segH - 6,
        label: '游玩视角',
        bg: isChase ? P.orange : 'rgba(0, 0, 0, 0)',
        textColor: isChase ? '#FFFFFF' : P.inkSoft,
        fontSize: 11.5,
        onClick: () => { this.cameraMode = 'chase'; },
      });
      ui.drawButton({
        id: 'codex_cam_result',
        x: segX + segW / 2 + 1,
        y: segY + 3,
        w: segW / 2 - 4,
        h: segH - 6,
        label: '结算视角',
        bg: !isChase ? P.orange : 'rgba(0, 0, 0, 0)',
        textColor: !isChase ? '#FFFFFF' : P.inkSoft,
        fontSize: 11.5,
        onClick: () => { this.cameraMode = 'result'; },
      });

      const titleW = Math.min(168, segX - 24);
      ui.drawPixelPanel(16, segY, titleW, segH, { fill: P.cream, shadow: 3, variant: 'dialog' });
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = P.redDark;
      ctx.font = '900 13px sans-serif';
      ctx.fillText(entry.name, 26, segY + 18);
    } else {
      const badgeW = Math.min(200, w - 32);
      ui.drawPixelPanel(16, segY, badgeW, 36, {
        fill: entry.isGold ? P.goldLight : P.cream,
        shadow: 3,
        variant: 'dialog',
      });
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = entry.category === 'penalty' ? P.redDark : P.ink;
      ctx.font = '900 14px sans-serif';
      ctx.fillText(entry.name, 28, segY + 18);
    }

    // 3. Bottom ornate info & replay card
    const cardW = Math.min(332, w - 28);
    const cardH = 112;
    const cardX = (w - cardW) / 2;
    const cardY = h - safeBot - cardH - 10;

    ui.drawPixelPanel(cardX, cardY, cardW, cardH, {
      fill: entry.isGold ? P.goldLight : P.cream,
      shadow: 5,
      variant: entry.isGold ? 'gold' : 'ornate',
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.ink;
    ctx.font = '800 13px sans-serif';
    ctx.fillText(entry.desc, w / 2, cardY + 32);

    ui.drawButton({
      id: 'codex_prev_replay',
      x: cardX + 22,
      y: cardY + 54,
      w: cardW - 44,
      h: 42,
      label: entry.previewKind === 'trial' ? '返回图鉴列表' : '重新播放触发效果',
      bg: entry.previewKind === 'trial' ? P.cream : P.orange,
      textColor: entry.previewKind === 'trial' ? P.ink : '#FFFFFF',
      fontSize: 14,
      onClick: () => {
        if (entry.previewKind === 'trial') {
          this.closePreview();
          if (actions.onCloseCodexPreview) actions.onCloseCodexPreview();
        } else {
          this.replayPreview();
        }
      },
    });
  }

  renderEventEffectSimulation(ui, eventId, t) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;

    if (eventId === 'ink_splat') {
      const cyc = t % 3.4;
      const remain = Math.max(0, 2.9 - cyc);
      if (remain <= 0) return;
      const drip = remain < 0.95 ? (1 - remain / 0.95) : 0;
      const alpha = remain < 0.7 ? remain / 0.7 : 1;
      const inkImg = assetLoader.getImage('ui_splat_ink');
      ctx.save();
      for (const b of PREVIEW_INK_BLOBS) {
        const localT = cyc - b.delay;
        if (localT < 0) continue;
        const slam = Math.min(1, localT / 0.14);
        const popScale = 1.45 - 0.45 * (1 - Math.pow(1 - slam, 3));
        const bx = b.nx * w;
        const by = b.ny * h + drip * drip * 120;
        const sz = Math.min(w, h) * b.scale * popScale;
        ctx.save();
        ctx.globalAlpha = alpha * 0.92;
        ctx.translate(bx, by);
        ctx.rotate(b.rot);
        if (inkImg) {
          ctx.drawImage(inkImg, -sz / 2, -sz / 2, sz, sz);
        } else {
          ctx.fillStyle = '#3B0764';
          ctx.beginPath();
          ctx.arc(0, 0, sz * 0.35, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    if (eventId === 'poison_mushroom') {
      const pulse = 0.76 + 0.24 * Math.sin(t * 9);
      const pvImg = assetLoader.getImage('ui_poison_vignette');
      ctx.save();
      ctx.globalAlpha = pulse * 0.92;
      if (pvImg) {
        ctx.drawImage(pvImg, 0, 0, w, h);
      } else {
        ctx.strokeStyle = '#A855F7';
        ctx.lineWidth = 18;
        ctx.strokeRect(0, 0, w, h);
      }
      ctx.globalAlpha = 1;
      // Reversed steering visual badge
      const bw = 136;
      const bx = (w - bw) / 2;
      const by = h * 0.25;
      ui.drawPixelPanel(bx, by, bw, 34, { fill: '#581C87', border: '#E879F9', shadow: 3, variant: 'solid' });
      ctx.fillStyle = '#FDF4FF';
      ctx.font = '900 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('◀ 转向反转 ▶', w / 2, by + 17);
      ctx.restore();
      return;
    }

    if (eventId === 'ice_drift') {
      const pulse = 0.76 + 0.24 * Math.sin(t * 6);
      const iceImg = assetLoader.getImage('ui_ice_vignette');
      ctx.save();
      ctx.globalAlpha = pulse * 0.94;
      if (iceImg) {
        ctx.drawImage(iceImg, 0, 0, w, h);
      } else {
        ctx.strokeStyle = '#38BDF8';
        ctx.lineWidth = 14;
        ctx.strokeRect(4, 4, w - 8, h - 8);
      }
      ctx.restore();
      return;
    }

    if (eventId === 'chili_boost') {
      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.strokeStyle = '#FB923C';
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 12; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const x = side > 0 ? 10 + (i * 5) % 24 : w - 10 - (i * 5) % 24;
        const y = ((t * 980 + i * 117) % (h + 120)) - 60;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 68);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (eventId === 'item_supply') {
      // Expanding cyan Radar Pulse ring repeating cleanly
      const u = (t % 1.6) / 1.6;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - u) * 0.85;
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 6 * (1 - u) + 1.5;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.52, 24 + u * Math.max(w, h) * 0.52, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      return;
    }

    if (eventId === 'coin_burst') {
      const coinImg = assetLoader.getImage('px_coin');
      const cyc = t % 2.0;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      for (let i = 0; i < 14; i++) {
        const ang = (i / 14) * Math.PI * 2 + 0.25;
        const spd = 75 + (i % 4) * 38;
        const px = w / 2 + Math.cos(ang) * spd * cyc;
        const py = h * 0.44 + Math.sin(ang) * spd * cyc * 0.7 - 90 * cyc + 180 * cyc * cyc;
        const alpha = Math.max(0, 1 - cyc / 1.85);
        ctx.globalAlpha = alpha;
        if (coinImg) {
          ctx.drawImage(coinImg, Math.round(px - 12), Math.round(py - 12), 24, 24);
        } else {
          ctx.fillStyle = P.goldBright;
          ctx.fillRect(Math.round(px - 8), Math.round(py - 8), 16, 16);
        }
      }
      if (cyc < 1.35) {
        ctx.globalAlpha = Math.max(0, 1 - cyc / 1.35);
        ctx.font = '900 32px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 6;
        ctx.strokeStyle = P.ink;
        ctx.strokeText('+50 金币!', w / 2, h * 0.34 - cyc * 32);
        ctx.fillStyle = '#FEF08A';
        ctx.fillText('+50 金币!', w / 2, h * 0.34 - cyc * 32);
      }
      ctx.restore();
      return;
    }

    if (eventId === 'double_coins') {
      const pulse = 1 + 0.08 * Math.sin(t * 7);
      ctx.save();
      ctx.translate(w / 2, h * 0.30);
      ctx.scale(pulse, pulse);
      ctx.font = 'italic 900 44px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 8;
      ctx.strokeStyle = P.ink;
      ctx.strokeText('金币 ×2', 0, 0);
      ctx.fillStyle = '#FEF08A';
      ctx.fillText('金币 ×2', 0, 0);
      ctx.restore();
      return;
    }

    if (eventId === 'ssr_permanent') {
      // 8-bit retro celebration pixel burst + SSR crown banner
      const cyc = t % 2.2;
      const colors = [P.goldBright, P.orange, P.red, P.green, P.sky];
      ctx.save();
      for (let i = 0; i < 18; i++) {
        const ang = (i / 18) * Math.PI * 2 + cyc * 0.4;
        const rad = 28 + (cyc / 2.2) * 145;
        const px = Math.round(w / 2 + Math.cos(ang) * rad);
        const py = Math.round(h * 0.34 + Math.sin(ang) * rad * 0.65);
        const sz = Math.max(4, Math.round(10 * (1 - cyc / 2.2)));
        ctx.globalAlpha = Math.max(0, 1 - cyc / 2.1);
        ctx.fillStyle = P.ink;
        ctx.fillRect(px - sz / 2 - 1, py - sz / 2 - 1, sz + 2, sz + 2);
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
      }
      ctx.globalAlpha = 1;
      ctx.font = '900 28px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 7;
      ctx.strokeStyle = P.ink;
      ctx.strokeText('★ 永久解锁 SSR ★', w / 2, h * 0.28);
      ctx.fillStyle = '#FEF08A';
      ctx.fillText('★ 永久解锁 SSR ★', w / 2, h * 0.28);
      ctx.restore();
    }
  }
}
