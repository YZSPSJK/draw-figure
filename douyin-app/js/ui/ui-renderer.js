import { dyEnv } from '../libs/dy-env.js';
import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';
import { storage } from '../core/storage.js';
import { UIJuiceEngine } from './ui-juice.js';

// Classic 16-bit Retro Pixel UI Palette & Renderer
export const PIXEL_PALETTE = {
  ink: '#2A1A10',
  inkSoft: '#5C3D22',
  inkMuted: '#8B6B47',
  sandBg: '#EAD098',
  sandCheck: '#DFC080',
  cream: '#FFF8E7',
  creamAlt: '#F7E7C4',
  creamDark: '#E5CFA3',
  gold: '#F59E0B',
  goldBright: '#FACC15',
  goldLight: '#FEF3C7',
  orange: '#EA580C',
  orangeLight: '#FB923C',
  red: '#DC2626',
  redDark: '#991B1B',
  green: '#16A34A',
  greenDark: '#15803D',
  blue: '#2563EB',
  sky: '#0284C7',
  wood: '#78350F',
  woodLight: '#B45309',
};

export class UIRenderer {
  constructor() {
    const { screenWidth, screenHeight, pixelRatio, safeTop, safeBottom, safeRect } = dyEnv;
    this.width = screenWidth;
    this.height = screenHeight;
    this.dpr = Math.min(Math.max(1, pixelRatio || 1.5), 1.5);
    this.safeTop = safeTop || 54;
    this.safeBottom = safeBottom || 24;
    this.safeRect = safeRect;
    this.fontFamily = 'sans-serif';

    this.canvas = document.createElement('canvas');
    this.canvas.width = Math.min(2048, Math.max(1, Math.round(screenWidth * this.dpr)));
    this.canvas.height = Math.min(2048, Math.max(1, Math.round(screenHeight * this.dpr)));

    this.ctx = this.canvas.getContext('2d');
    this.ctx.imageSmoothingEnabled = false;
    this.hitBoxes = [];
    this.toast = null; // { text, timer, duration }
    this.juice = new UIJuiceEngine();
    this.juice.setCoinsImmediate(storage.state.coins || 0);
    this.activePressId = null;
    this.lastButtonRects = new Map();
  }

  setFontFamily(family) {
    if (family) this.fontFamily = family;
  }

  resize(width, height, pixelRatio, safeTop, safeBottom, safeRect) {
    this.width = Math.max(240, Math.round(width));
    this.height = Math.max(320, Math.round(height));
    this.dpr = Math.min(Math.max(1, pixelRatio || 1.5), 1.5);
    this.safeTop = safeTop || 54;
    this.safeBottom = safeBottom || 24;
    if (safeRect) this.safeRect = safeRect;

    const nextW = Math.min(2048, Math.max(1, Math.round(this.width * this.dpr)));
    const nextH = Math.min(2048, Math.max(1, Math.round(this.height * this.dpr)));
    if (this.canvas.width !== nextW || this.canvas.height !== nextH) {
      this.canvas.width = nextW;
      this.canvas.height = nextH;
      this.ctx = this.canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      return true;
    }
    return false;
  }

  beginFrame() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, this.width, this.height);
    this.hitBoxes = [];
  }

  registerHit(id, x, y, w, h, onClick) {
    this.hitBoxes.push({ id, x, y, w, h, onClick });
  }

  handleTap(x, y) {
    for (let i = this.hitBoxes.length - 1; i >= 0; i--) {
      const b = this.hitBoxes[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        this.juice.triggerTapBounce(b.id);
        if (b.onClick) b.onClick();
        return b.id;
      }
    }
    return null;
  }

  // 0ms touch-down compression (-8%) for tactile arcade buttons
  handleTouchStart(x, y, { immediate = false } = {}) {
    for (let i = this.hitBoxes.length - 1; i >= 0; i--) {
      const b = this.hitBoxes[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (immediate) {
          this.juice.triggerTapBounce(b.id);
          audioManager.vibrateShort('light');
          if (b.onClick) b.onClick();
          return { hitId: b.id, fired: true };
        }
        this.activePressId = b.id;
        this.juice.pressButton(b.id);
        audioManager.vibrateShort('light');
        return { hitId: b.id, fired: false };
      }
    }
    return null;
  }

  // Finger-up damped spring overshoot (0.92 -> 1.05 -> 1.00) & click dispatch
  handleTouchEnd(x, y) {
    const prevId = this.activePressId;
    this.activePressId = null;
    if (!prevId) return null;
    this.juice.releaseButton(prevId, { bounce: true });

    const pad = 18;
    for (let i = this.hitBoxes.length - 1; i >= 0; i--) {
      const b = this.hitBoxes[i];
      if (b.id === prevId && x >= b.x - pad && x <= b.x + b.w + pad && y >= b.y - pad && y <= b.y + b.h + pad) {
        if (b.onClick) b.onClick();
        return prevId;
      }
    }
    return null;
  }

  cancelActivePress() {
    if (this.activePressId) {
      this.juice.releaseButton(this.activePressId, { bounce: false });
      this.activePressId = null;
    }
  }

  updateJuice(dt) {
    this.juice.update(dt);
    // Keep coin display tightly synced with real storage when no coin flight is in progress
    if (this.juice.coins.length === 0 && !this.juice.hasActiveAnimation()) {
      const realCoins = storage.state.coins || 0;
      if (this.juice.displayCoins !== realCoins || this.juice.targetCoins !== realCoins) {
        this.juice.setCoinsImmediate(realCoins);
      }
    }
  }

  hasActiveJuice() {
    return this.juice.hasActiveAnimation();
  }

  // Fire 50ms staggered Bezier coin burst from a button or point into the live top coin pill!
  // Assumes `amount` has ALREADY been added to storage.state.coins.
  spawnCoinRewardFromButton(btnId, amount, count = 14) {
    if (!amount || amount <= 0) return;
    const rect = this.lastButtonRects.get(btnId);
    const fromX = rect ? rect.x + rect.w / 2 : this.width / 2;
    const fromY = rect ? rect.y + rect.h / 2 : this.height * 0.72;
    this.spawnCoinRewardFromPoint(fromX, fromY, amount, count);
  }

  spawnCoinRewardFromPoint(fromX, fromY, amount, count = 14) {
    if (!amount || amount <= 0) return;
    const realCoins = storage.state.coins || 0;
    const preBalance = Math.max(0, realCoins - amount);
    // Only reset preBalance if no earlier flight is already animating upward toward realCoins
    if (this.juice.coins.length === 0) {
      this.juice.displayCoins = preBalance;
      this.juice.targetCoins = preBalance;
    } else {
      this.juice.targetCoins = Math.max(this.juice.displayCoins, realCoins - amount);
    }
    this.juice.spawnCoinBurst({
      fromX,
      fromY,
      amount,
      count,
      startDelay: 0.05,
      stagger: 0.018,
      flightDuration: 0.145,
    });
  }

  drawJuiceOverlay() {
    this.juice.renderOverlay(this.ctx);
  }

  showToast(text, duration = 2.0) {
    this.toast = { text, timer: duration, duration };
  }

  updateToast(dt) {
    if (!this.toast) return;
    this.toast.timer -= dt;
    if (this.toast.timer <= 0) this.toast = null;
  }

  // Crisp 16-bit chamfered / pixel-notched corner path (replaces smooth rounded glass pills)
  roundRectPath(x, y, w, h, r = 6) {
    const ctx = this.ctx;
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    const cut = r <= 0 ? 0 : Math.min(Math.max(2, Math.min(4, Math.round(r * 0.28))), Math.floor(rw / 4), Math.floor(rh / 4));

    ctx.beginPath();
    if (cut <= 0) {
      ctx.rect(rx, ry, rw, rh);
    } else {
      ctx.moveTo(rx + cut, ry);
      ctx.lineTo(rx + rw - cut, ry);
      ctx.lineTo(rx + rw, ry + cut);
      ctx.lineTo(rx + rw, ry + rh - cut);
      ctx.lineTo(rx + rw - cut, ry + rh);
      ctx.lineTo(rx + cut, ry + rh);
      ctx.lineTo(rx, ry + rh - cut);
      ctx.lineTo(rx, ry + cut);
    }
    ctx.closePath();
  }

  fillRoundRect(x, y, w, h, r, fillStyle) {
    const ctx = this.ctx;
    this.roundRectPath(x, y, w, h, r);
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }

  strokeRoundRect(x, y, w, h, r, strokeStyle, lineWidth = 2) {
    const ctx = this.ctx;
    this.roundRectPath(x, y, w, h, r);
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  // Seam-free 9-slice crisp pixel-art renderer (1px overlap back-to-front prevents sub-pixel white lines at any DPR)
  draw9Slice(img, x, y, w, h, slice = 12, borderScale = 1) {
    if (!img || !img.width || !img.height) return false;
    const ctx = this.ctx;
    const iw = img.width;
    const ih = img.height;

    const slRaw = typeof slice === 'number' ? slice : (slice.l || 12);
    const stRaw = typeof slice === 'number' ? slice : (slice.t || 12);
    const srRaw = typeof slice === 'number' ? slice : (slice.r || 12);
    const sbRaw = typeof slice === 'number' ? slice : (slice.b || 12);

    const sl = Math.min(slRaw, Math.floor(iw / 2) - 1);
    const sr = Math.min(srRaw, Math.floor(iw / 2) - 1);
    const st = Math.min(stRaw, Math.floor(ih / 2) - 1);
    const sb = Math.min(sbRaw, Math.floor(ih / 2) - 1);

    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);

    const dl = Math.min(Math.max(2, Math.round(sl * borderScale)), Math.floor(rw / 2));
    const dr = Math.min(Math.max(2, Math.round(sr * borderScale)), Math.floor(rw / 2));
    const dt = Math.min(Math.max(2, Math.round(st * borderScale)), Math.floor(rh / 2));
    const db = Math.min(Math.max(2, Math.round(sb * borderScale)), Math.floor(rh / 2));

    const swMid = Math.max(1, iw - sl - sr);
    const shMid = Math.max(1, ih - st - sb);
    const dwMid = Math.max(0, rw - dl - dr);
    const dhMid = Math.max(0, rh - dt - db);

    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // Layer 1: Center (overlapped 1px under edges so ZERO sub-pixel seam can ever appear)
    if (dwMid > 0 && dhMid > 0) {
      ctx.drawImage(img, sl, st, swMid, shMid, rx + dl - 1, ry + dt - 1, dwMid + 2, dhMid + 2);
    }

    // Layer 2: 4 Stretched Edges (overlapped 1px under corners)
    if (dwMid > 0) {
      ctx.drawImage(img, sl, 0, swMid, st, rx + dl - 1, ry, dwMid + 2, dt);
      ctx.drawImage(img, sl, ih - sb, swMid, sb, rx + dl - 1, ry + rh - db, dwMid + 2, db);
    }
    if (dhMid > 0) {
      ctx.drawImage(img, 0, st, sl, shMid, rx, ry + dt - 1, dl, dhMid + 2);
      ctx.drawImage(img, iw - sr, st, sr, shMid, rx + rw - dr, ry + dt - 1, dr, dhMid + 2);
    }

    // Layer 3: 4 Crisp Corners ON TOP
    ctx.drawImage(img, 0, 0, sl, st, rx, ry, dl, dt);
    ctx.drawImage(img, iw - sr, 0, sr, st, rx + rw - dr, ry, dr, dt);
    ctx.drawImage(img, 0, ih - sb, sl, sb, rx, ry + rh - db, dl, db);
    ctx.drawImage(img, iw - sr, ih - sb, sr, sb, rx + rw - dr, ry + rh - db, dr, db);

    ctx.restore();
    return true;
  }

  // Crisp 16-bit pixel coin pill with 1.2x impact pop, golden flash & rolling counter
  drawCoinPill(x, y, w, h, coins) {
    const ctx = this.ctx;
    const iconS = Math.min(20, h - 12);
    const ix = Math.round(x + 9);
    const iy = Math.round(y + (h - iconS) / 2);
    this.juice.setCoinPillAnchor(ix + iconS / 2, iy + iconS / 2);

    const flash = this.juice.coinPillFlash || 0;
    this.drawPixelPanel(x, y, w, h, {
      fill: flash > 0.2 ? PIXEL_PALETTE.goldLight : PIXEL_PALETTE.cream,
      accent: flash > 0.2 ? PIXEL_PALETTE.gold : null,
      shadow: 2,
      variant: 'dialog',
    });

    const coinImg = assetLoader.getImage('px_coin');
    const popScale = this.juice.coinPillScale || 1;
    ctx.save();
    ctx.translate(Math.round(ix + iconS / 2), Math.round(iy + iconS / 2));
    ctx.scale(popScale, popScale);
    ctx.imageSmoothingEnabled = false;
    if (coinImg) {
      ctx.drawImage(coinImg, -iconS / 2, -iconS / 2, iconS, iconS);
    } else {
      ctx.fillStyle = PIXEL_PALETTE.goldBright;
      ctx.fillRect(-iconS / 2 + 2, -iconS / 2 + 2, iconS - 4, iconS - 4);
    }
    ctx.restore();

    const showVal = (this.juice.coins.length > 0 || this.juice.displayCoins !== this.juice.targetCoins)
      ? Math.round(this.juice.displayCoins)
      : coins;
    ctx.save();
    ctx.fillStyle = flash > 0.35 ? PIXEL_PALETTE.woodLight : PIXEL_PALETTE.ink;
    ctx.font = '900 14.5px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${showVal}`, ix + iconS + 6, y + h / 2 + 0.5);
    ctx.restore();
  }

  // Classic retro sunlit desert pixel backdrop (real pixel art JPG without washing out the sky!)
  drawPixelBackdrop(base = PIXEL_PALETTE.sandBg, alt = PIXEL_PALETTE.sandCheck, tile = 20) {
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    const bgImg = assetLoader.getImage('px_bg_menu_desert');
    if (bgImg && bgImg.width > 0 && bgImg.height > 0) {
      const scale = Math.max(w / bgImg.width, h / bgImg.height);
      const dw = bgImg.width * scale;
      const dh = bgImg.height * scale;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.restore();
      return;
    }

    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = alt;
    const cols = Math.ceil(w / tile);
    const rows = Math.ceil(h / tile);
    for (let r = 0; r < rows; r++) {
      for (let c = (r % 2); c < cols; c += 2) {
        ctx.fillRect(c * tile, r * tile, tile, tile);
      }
    }
  }

  // Classic 16-bit beveled pixel panel backed by unified CC0 Pocket Panels Oak Cream 9-slice sprites
  drawPixelPanel(x, y, w, h, {
    fill = PIXEL_PALETTE.cream,
    border = PIXEL_PALETTE.ink,
    accent = null,
    shadow = 4,
    bevel = true,
    variant = 'auto',
  } = {}) {
    const ctx = this.ctx;
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);

    const isNeutralFill =
      fill === PIXEL_PALETTE.cream ||
      fill === PIXEL_PALETTE.creamAlt ||
      fill === PIXEL_PALETTE.creamDark ||
      fill === PIXEL_PALETTE.goldLight;

    let spriteKey = null;
    let slicePx = 16;
    let borderScale = 1;

    if (variant === 'ornate') {
      spriteKey = 'px_panel_ornate';
      slicePx = 18;
      borderScale = rh < 140 ? 0.72 : 0.9;
    } else if (variant === 'gold') {
      // Compact cards (< 130px) use CC0-grid pack_panel_gold (100% same pixel scale as window cards!);
      // Big spotlight modals (>= 130px) can use ornate panel_gold_ssr
      if (rh < 130) {
        spriteKey = 'px_panel_gold_card';
        slicePx = 16;
        borderScale = 0.68;
      } else {
        spriteKey = 'px_panel_gold';
        slicePx = 22;
        borderScale = 0.78;
      }
    } else if (variant === 'inset') {
      spriteKey = 'px_panel_inset';
      slicePx = 6;
      borderScale = 1;
    } else if (variant === 'dialog') {
      spriteKey = 'px_panel_dialog';
      slicePx = 12;
      borderScale = rh <= 34 ? 0.68 : 0.8;
    } else if (variant === 'window') {
      spriteKey = 'px_panel_window';
      slicePx = 16;
      borderScale = rh < 110 ? 0.68 : 0.85;
    } else if (variant === 'auto' && isNeutralFill) {
      if (fill === PIXEL_PALETTE.goldLight && accent === PIXEL_PALETTE.gold) {
        spriteKey = rh < 130 ? 'px_panel_gold_card' : 'px_panel_gold';
        slicePx = rh < 130 ? 16 : 22;
        borderScale = rh < 130 ? 0.68 : 0.78;
      } else if (fill === PIXEL_PALETTE.creamAlt && !bevel) {
        spriteKey = 'px_panel_inset';
        slicePx = 6;
        borderScale = 1;
      } else if (rh <= 42) {
        spriteKey = 'px_panel_dialog';
        slicePx = 12;
        borderScale = rh <= 34 ? 0.68 : 0.8;
      } else {
        spriteKey = 'px_panel_window';
        slicePx = 16;
        borderScale = rh < 110 ? 0.68 : 0.85;
      }
    }

    const panelImg = spriteKey ? assetLoader.getImage(spriteKey) : null;
    if (panelImg) {
      ctx.save();
      if (shadow > 0) {
        this.fillRoundRect(rx + 1, ry + Math.min(3, shadow), rw, rh, 4, 'rgba(42, 27, 20, 0.24)');
      }
      if (fill === PIXEL_PALETTE.creamDark) {
        ctx.globalAlpha = 0.84;
      }
      this.draw9Slice(panelImg, rx, ry, rw, rh, slicePx, borderScale);
      if (fill === PIXEL_PALETTE.creamDark) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = 'rgba(139, 107, 71, 0.16)';
        ctx.fillRect(rx + 8, ry + 8, Math.max(0, rw - 16), Math.max(0, rh - 16));
      }
      ctx.restore();
      return;
    }

    // Fallback: procedural 16-bit beveled pixel panel (used for crimson/emerald/blue semantic banners)
    if (shadow > 0) {
      this.fillRoundRect(rx + shadow * 0.5, ry + shadow, rw, rh, 6, 'rgba(42, 26, 16, 0.34)');
    }
    this.fillRoundRect(rx, ry, rw, rh, 6, fill);

    if (bevel) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.fillRect(rx + 4, ry + 2, rw - 8, 3);
      ctx.fillStyle = 'rgba(42, 26, 16, 0.12)';
      ctx.fillRect(rx + 4, ry + rh - 5, rw - 8, 3);
    }

    if (accent) {
      this.strokeRoundRect(rx + 2.5, ry + 2.5, rw - 5, rh - 5, 4, accent, 2);
    }
    this.strokeRoundRect(rx, ry, rw, rh, 6, border, 2.4);
  }

  // CC0 Pocket Panels Oak Cream pixel icon slot box (normal oak / golden selected)
  drawPixelIconBox(x, y, size, {
    selected = false,
    img = null,
    bg = null,
    emoji = '',
    pad = 5,
  } = {}) {
    const ctx = this.ctx;
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rs = Math.round(size);
    const frameImg = assetLoader.getImage(selected ? 'px_icon_frame_sel' : 'px_icon_frame');

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (bg) {
      ctx.fillStyle = bg;
      ctx.fillRect(rx + 3, ry + 3, rs - 6, rs - 6);
    }
    if (frameImg) {
      ctx.drawImage(frameImg, rx, ry, rs, rs);
    } else {
      this.fillRoundRect(rx, ry, rs, rs, 4, bg || PIXEL_PALETTE.creamAlt);
      this.strokeRoundRect(rx, ry, rs, rs, 4, selected ? PIXEL_PALETTE.gold : PIXEL_PALETTE.ink, 2);
    }

    const inner = Math.max(8, rs - pad * 2);
    if (img) {
      ctx.drawImage(img, rx + pad, ry + pad, inner, inner);
    } else if (emoji) {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `${Math.round(rs * 0.54)}px sans-serif`;
      ctx.fillText(emoji, rx + rs / 2, ry + rs / 2 + 1);
    }
    ctx.restore();
  }

  // CC0 Pocket Panels pixel progress bar (frame + golden XP or green progress fill)
  drawPixelProgressBar(x, y, w, h, pct01, kind = 'xp') {
    const ctx = this.ctx;
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    const pct = Math.max(0, Math.min(1, pct01));

    const frameImg = assetLoader.getImage('px_bar_frame');
    const fillImg = assetLoader.getImage(kind === 'prog' ? 'px_bar_fill_prog' : 'px_bar_fill_xp');

    if (frameImg && fillImg) {
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      this.draw9Slice(frameImg, rx, ry, rw, rh, 6);
      const insetX = 4;
      const insetY = 3;
      const fillMaxW = Math.max(0, rw - insetX * 2);
      const fillW = Math.round(fillMaxW * pct);
      if (fillW > 2) {
        ctx.drawImage(fillImg, rx + insetX, ry + insetY, fillW, Math.max(2, rh - insetY * 2));
      }
      ctx.restore();
      return;
    }

    this.fillRoundRect(rx, ry, rw, rh, 3, PIXEL_PALETTE.cream);
    if (pct > 0) {
      this.fillRoundRect(rx + 2, ry + 2, (rw - 4) * pct, rh - 4, 2, kind === 'prog' ? PIXEL_PALETTE.green : PIXEL_PALETTE.orange);
    }
    this.strokeRoundRect(rx, ry, rw, rh, 3, PIXEL_PALETTE.ink, 2);
  }

  resolveButtonSprite(bg, disabled, variant) {
    // Official Pocket Panels 2x button_large_normal exact slice margins: { l:8, t:6, r:8, b:8 }
    const S = { l: 8, t: 6, r: 8, b: 8 };
    if (variant === 'solid') return null;
    if (variant === 'wood') return { key: 'px_btn_wood', slice: S };
    if (variant === 'disabled') return { key: 'px_btn_disabled', slice: S };
    if (variant === 'orange') return { key: 'px_btn_orange', slice: S };
    if (variant === 'blue') return { key: 'px_btn_blue', slice: S };
    if (variant === 'green') return { key: 'px_btn_green', slice: S };
    if (variant === 'red') return { key: 'px_btn_red', slice: S };
    if (variant === 'cream') return { key: 'px_btn_cream', slice: S };

    const isTransparent = typeof bg === 'string' && bg.indexOf(', 0)') !== -1;
    if (isTransparent) return null;

    if (disabled && bg !== PIXEL_PALETTE.greenDark && bg !== PIXEL_PALETTE.green) {
      return { key: 'px_btn_disabled', slice: S };
    }
    if (bg === PIXEL_PALETTE.red || bg === PIXEL_PALETTE.redDark) {
      return { key: 'px_btn_red', slice: S };
    }
    if (bg === '#F97316' || bg === PIXEL_PALETTE.orange || bg === PIXEL_PALETTE.goldBright || bg === PIXEL_PALETTE.gold) {
      return { key: 'px_btn_orange', slice: S };
    }
    if (bg === PIXEL_PALETTE.sky || bg === PIXEL_PALETTE.blue) {
      return { key: 'px_btn_blue', slice: S };
    }
    if (bg === PIXEL_PALETTE.green || bg === PIXEL_PALETTE.greenDark) {
      return { key: 'px_btn_green', slice: S };
    }
    if (bg === PIXEL_PALETTE.wood || bg === PIXEL_PALETTE.woodLight) {
      return { key: 'px_btn_wood', slice: S };
    }
    if (bg === PIXEL_PALETTE.cream || bg === PIXEL_PALETTE.creamAlt || bg === PIXEL_PALETTE.creamDark) {
      if (bg === PIXEL_PALETTE.creamDark && disabled) {
        return { key: 'px_btn_disabled', slice: S };
      }
      return { key: 'px_btn_cream', slice: S };
    }
    return null;
  }

  drawButton({
    id,
    x,
    y,
    w,
    h,
    r = 6,
    label,
    sublabel = '',
    bg = PIXEL_PALETTE.blue,
    bgEnd = null,
    border = PIXEL_PALETTE.ink,
    textColor = '#FFFFFF',
    fontSize = 15,
    glow = null,
    disabled = false,
    variant = 'auto',
    breatheHz = 0,
    breatheAmp = 0.02,
    urgentGlow = false,
    onClick = null,
  }) {
    const ctx = this.ctx;
    const rx = Math.round(x);
    const ry = Math.round(y);
    const rw = Math.round(w);
    const rh = Math.round(h);
    if (id) {
      this.lastButtonRects.set(id, { x: rx, y: ry, w: rw, h: rh });
    }

    const juiceScale = (!disabled && id)
      ? this.juice.getButtonScale(id, { breatheHz, breatheAmp })
      : 1;

    ctx.save();
    if (Math.abs(juiceScale - 1) > 0.001) {
      const cx = rx + rw / 2;
      const cy = ry + rh / 2;
      ctx.translate(cx, cy);
      ctx.scale(juiceScale, juiceScale);
      ctx.translate(-cx, -cy);
    }
    if (urgentGlow && !disabled) {
      const hz = breatheHz || 2.0;
      const pulse = 0.35 + 0.48 * (0.5 + 0.5 * Math.sin(this.juice.time * Math.PI * 2 * hz));
      this.strokeRoundRect(rx - 3, ry - 3, rw + 6, rh + 6, 8, `rgba(250, 204, 21, ${pulse.toFixed(2)})`, 3.5);
    }
    const isTransparent = typeof bg === 'string' && bg.indexOf(', 0)') !== -1;
    const spriteSpec = this.resolveButtonSprite(bg, disabled, variant);
    const btnImg = spriteSpec ? assetLoader.getImage(spriteSpec.key) : null;

    if (disabled && !(spriteSpec && spriteSpec.key === 'px_btn_disabled')) {
      ctx.globalAlpha = 0.72;
    }

    if (btnImg) {
      if (!disabled && glow) {
        this.fillRoundRect(rx, ry + 3, rw, rh, 4, 'rgba(42, 27, 20, 0.34)');
      }
      this.draw9Slice(btnImg, rx, ry, rw, rh, spriteSpec.slice, 1);
    } else {
      // Fallback / transparent button
      if (!disabled && !isTransparent) {
        const shadowY = glow ? 4 : 3;
        this.fillRoundRect(rx, ry + shadowY, rw, rh, r, PIXEL_PALETTE.ink);
      }

      let fill = bg;
      if (bgEnd) {
        const grad = ctx.createLinearGradient(rx, ry, rx, ry + rh);
        grad.addColorStop(0, bg);
        grad.addColorStop(1, bgEnd);
        fill = grad;
      }
      this.fillRoundRect(rx, ry, rw, rh, r, fill);

      if (!isTransparent) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.34)';
        ctx.fillRect(rx + 4, ry + 2, Math.max(0, rw - 8), 3);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
        ctx.fillRect(rx + 4, ry + rh - 5, Math.max(0, rw - 8), 3);

        if (border && border !== PIXEL_PALETTE.ink) {
          this.strokeRoundRect(rx + 2, ry + 2, rw - 4, rh - 4, Math.max(2, r - 2), border, 1.5);
        }
        this.strokeRoundRect(rx, ry, rw, rh, r, PIXEL_PALETTE.ink, 2.2);
      }
    }

    // Crisp retro arcade text (automatically swaps leading '🪙 ' emoji for crisp 16-bit px_coin sprite!)
    const effectiveTextColor =
      btnImg && spriteSpec.key === 'px_btn_disabled' ? PIXEL_PALETTE.inkSoft : textColor;
    const isLightText =
      effectiveTextColor === '#FFFFFF' ||
      effectiveTextColor === '#FEF08A' ||
      effectiveTextColor === '#FFF8E7' ||
      effectiveTextColor === '#F8FAFC';

    const drawLabelLine = (txt, cy) => {
      const hasCoinPrefix = typeof txt === 'string' && txt.startsWith('🪙 ');
      if (hasCoinPrefix) {
        const rest = txt.slice(3);
        const coinImg = assetLoader.getImage('px_coin');
        if (coinImg) {
          const iconS = Math.max(13, Math.round(fontSize * 1.15));
          const gap = 4;
          const textW = ctx.measureText(rest).width;
          const totalW = iconS + gap + textW;
          const startX = rx + (rw - totalW) / 2;
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(coinImg, Math.round(startX), Math.round(cy - iconS / 2), iconS, iconS);
          ctx.textAlign = 'left';
          if (isLightText && !isTransparent) {
            ctx.fillStyle = 'rgba(42, 26, 16, 0.72)';
            ctx.fillText(rest, startX + iconS + gap, cy + 1.5);
          }
          ctx.fillStyle = effectiveTextColor;
          ctx.fillText(rest, startX + iconS + gap, cy);
          ctx.textAlign = 'center';
          return;
        }
        // Never draw raw '🪙' emoji if px_coin isn't decoded yet
        txt = rest;
      }

      ctx.textAlign = 'center';
      if (isLightText && !isTransparent) {
        ctx.fillStyle = 'rgba(42, 26, 16, 0.72)';
        ctx.fillText(txt, rx + rw / 2, cy + 1.5);
      }
      ctx.fillStyle = effectiveTextColor;
      ctx.fillText(txt, rx + rw / 2, cy);
    };

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (sublabel) {
      ctx.font = `900 ${fontSize}px sans-serif`;
      drawLabelLine(label, ry + rh * 0.37);

      ctx.font = `700 ${Math.max(10, fontSize - 4.5)}px sans-serif`;
      ctx.fillStyle = isLightText ? 'rgba(255, 248, 231, 0.94)' : PIXEL_PALETTE.inkSoft;
      ctx.fillText(sublabel, rx + rw / 2, ry + rh * 0.71);
    } else {
      ctx.font = `900 ${fontSize}px sans-serif`;
      drawLabelLine(label, ry + rh / 2 - 0.5);
    }
    ctx.restore();

    if (!disabled && onClick) {
      this.registerHit(id, rx, ry, rw, rh, onClick);
    }
  }

  drawToast() {
    if (!this.toast) return;
    const ctx = this.ctx;
    const alpha = Math.min(1, this.toast.timer * 2.5);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '800 13.5px sans-serif';
    const textW = ctx.measureText(this.toast.text).width;
    const padX = 20;
    const boxW = Math.min(this.width - 32, textW + padX * 2);
    const boxH = 38;
    const bx = (this.width - boxW) / 2;
    const by = 82;
    this.drawPixelPanel(bx, by, boxW, boxH, {
      fill: PIXEL_PALETTE.ink,
      border: PIXEL_PALETTE.goldBright,
      shadow: 3,
      bevel: false,
    });
    ctx.fillStyle = '#FEF08A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.toast.text, this.width / 2, by + boxH / 2);
    ctx.restore();
  }

  drawMockAdOverlay(adManager) {
    const mock = adManager.mockState;
    if (!mock) return;
    this.hitBoxes = [];
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.save();
    ctx.fillStyle = 'rgba(42, 26, 16, 0.78)';
    ctx.fillRect(0, 0, w, h);

    const cardW = Math.min(312, w - 40);
    const cardH = 224;
    const cx = (w - cardW) / 2;
    const cy = (h - cardH) / 2;
    this.drawPixelPanel(cx, cy, cardW, cardH, {
      fill: PIXEL_PALETTE.cream,
      border: PIXEL_PALETTE.ink,
      accent: PIXEL_PALETTE.gold,
      shadow: 6,
      variant: 'ornate',
    });

    ctx.fillStyle = PIXEL_PALETTE.woodLight;
    ctx.font = '800 12.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('微信激励视频广告 · 开发模拟态', w / 2, cy + 34);

    ctx.fillStyle = PIXEL_PALETTE.ink;
    ctx.font = '900 17px sans-serif';
    ctx.fillText(mock.title, w / 2, cy + 74);

    const remain = Math.max(0, mock.duration - mock.elapsed).toFixed(1);
    ctx.fillStyle = PIXEL_PALETTE.orange;
    ctx.font = '900 22px sans-serif';
    ctx.fillText(`${remain}s 后自动发放奖励`, w / 2, cy + 116);

    const pct = Math.min(1, mock.elapsed / mock.duration);
    this.drawPixelProgressBar(cx + 26, cy + 142, cardW - 52, 18, pct, 'prog');

    this.drawButton({
      id: 'mock_ad_cancel',
      x: w / 2 - 64,
      y: cy + 172,
      w: 128,
      h: 34,
      label: '取消模拟',
      bg: PIXEL_PALETTE.creamAlt,
      textColor: PIXEL_PALETTE.ink,
      fontSize: 13,
      onClick: () => adManager.cancelMockAd(),
    });
    ctx.restore();
  }
}
