import { weappEnv } from '../libs/weapp-three-adapter';

export class UIRenderer {
  constructor() {
    const { screenWidth, screenHeight, pixelRatio, safeTop, safeBottom } = weappEnv;
    this.width = screenWidth;
    this.height = screenHeight;
    // Cap offscreen 2D UI canvas DPR at 1.5x to cut WebGL texImage2D upload bandwidth by ~44%
    this.dpr = Math.min(pixelRatio || 2, 1.5);
    this.safeTop = safeTop || 44;
    this.safeBottom = safeBottom || 16;

    this.canvas = typeof wx !== 'undefined' && wx.createCanvas
      ? wx.createCanvas()
      : document.createElement('canvas');
    this.canvas.width = Math.round(screenWidth * this.dpr);
    this.canvas.height = Math.round(screenHeight * this.dpr);

    this.ctx = this.canvas.getContext('2d');
    this.hitBoxes = [];
    this.toast = null; // { text, timer, duration }
  }

  beginFrame() {
    const ctx = this.ctx;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, this.width, this.height);
    this.hitBoxes = [];
  }

  registerHit(id, x, y, w, h, onClick) {
    this.hitBoxes.push({ id, x, y, w, h, onClick });
  }

  handleTap(x, y) {
    // Check topmost registered hitbox first
    for (let i = this.hitBoxes.length - 1; i >= 0; i--) {
      const b = this.hitBoxes[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (b.onClick) b.onClick();
        return b.id;
      }
    }
    return null;
  }

  showToast(text, duration = 2.0) {
    this.toast = { text, timer: duration, duration };
  }

  updateToast(dt) {
    if (!this.toast) return;
    this.toast.timer -= dt;
    if (this.toast.timer <= 0) this.toast = null;
  }

  roundRectPath(x, y, w, h, r = 12) {
    const ctx = this.ctx;
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  fillRoundRect(x, y, w, h, r, fillStyle) {
    const ctx = this.ctx;
    this.roundRectPath(x, y, w, h, r);
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }

  strokeRoundRect(x, y, w, h, r, strokeStyle, lineWidth = 1.5) {
    const ctx = this.ctx;
    this.roundRectPath(x, y, w, h, r);
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }

  drawButton({
    id,
    x,
    y,
    w,
    h,
    r = 14,
    label,
    sublabel = '',
    bg = '#2563EB',
    bgEnd = null,
    border = null,
    textColor = '#FFFFFF',
    fontSize = 16,
    glow = null,
    disabled = false,
    onClick = null,
  }) {
    const ctx = this.ctx;
    ctx.save();
    if (disabled) ctx.globalAlpha = 0.45;
    // Lightweight soft outer glow (avoids expensive CPU shadowBlur Gaussian kernel on mobile)
    if (glow && !disabled) {
      ctx.save();
      ctx.globalAlpha = 0.2;
      this.fillRoundRect(x - 4, y - 4, w + 8, h + 8, r + 4, glow);
      ctx.globalAlpha = 0.34;
      this.fillRoundRect(x - 2, y - 2, w + 4, h + 4, r + 2, glow);
      ctx.restore();
    }

    let fill = bg;
    if (bgEnd) {
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, bg);
      grad.addColorStop(1, bgEnd);
      fill = grad;
    }
    this.fillRoundRect(x, y, w, h, r, fill);

    if (border) {
      this.strokeRoundRect(x, y, w, h, r, border, 1.8);
    }

    // Subtle top specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    this.roundRectPath(x + 2, y + 2, w - 4, h * 0.42, Math.max(4, r - 2));
    ctx.fill();

    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    if (sublabel) {
      ctx.font = `700 ${fontSize}px sans-serif`;
      ctx.fillText(label, x + w / 2, y + h * 0.4);
      ctx.font = `500 ${Math.max(10, fontSize - 5)}px sans-serif`;
      ctx.fillStyle = 'rgba(255,255,255,0.86)';
      ctx.fillText(sublabel, x + w / 2, y + h * 0.72);
    } else {
      ctx.font = `700 ${fontSize}px sans-serif`;
      ctx.fillText(label, x + w / 2, y + h / 2);
    }
    ctx.restore();

    if (!disabled && onClick) {
      this.registerHit(id, x, y, w, h, onClick);
    }
  }

  drawToast() {
    if (!this.toast) return;
    const ctx = this.ctx;
    const alpha = Math.min(1, this.toast.timer * 2.5);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = '600 14px sans-serif';
    const textW = ctx.measureText(this.toast.text).width;
    const padX = 20;
    const boxW = Math.min(this.width - 36, textW + padX * 2);
    const boxH = 38;
    const bx = (this.width - boxW) / 2;
    const by = 82;
    this.fillRoundRect(bx, by, boxW, boxH, 19, 'rgba(15, 23, 42, 0.92)');
    this.strokeRoundRect(bx, by, boxW, boxH, 19, 'rgba(250, 204, 21, 0.65)', 1.2);
    ctx.fillStyle = '#FEF08A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.toast.text, this.width / 2, by + boxH / 2);
    ctx.restore();
  }

  drawMockAdOverlay(adManager) {
    const mock = adManager.mockState;
    if (!mock) return;
    // Block taps on underlying UI while ad modal is open
    this.hitBoxes = [];
    const ctx = this.ctx;
    const w = this.width;
    const h = this.height;
    ctx.save();
    ctx.fillStyle = 'rgba(5, 8, 22, 0.92)';
    ctx.fillRect(0, 0, w, h);

    const cardW = Math.min(310, w - 44);
    const cardH = 220;
    const cx = (w - cardW) / 2;
    const cy = (h - cardH) / 2;
    this.fillRoundRect(cx, cy, cardW, cardH, 20, '#0F172A');
    this.strokeRoundRect(cx, cy, cardW, cardH, 20, '#38BDF8', 2);

    ctx.fillStyle = '#38BDF8';
    ctx.font = '700 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('微信激励视频广告 · 开发模拟态', w / 2, cy + 36);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 18px sans-serif';
    ctx.fillText(mock.title, w / 2, cy + 78);

    const remain = Math.max(0, mock.duration - mock.elapsed).toFixed(1);
    ctx.fillStyle = '#FACC15';
    ctx.font = '700 24px sans-serif';
    ctx.fillText(`${remain}s 后自动发放奖励`, w / 2, cy + 122);

    const pct = Math.min(1, mock.elapsed / mock.duration);
    this.fillRoundRect(cx + 28, cy + 150, cardW - 56, 10, 5, '#1E293B');
    this.fillRoundRect(cx + 28, cy + 150, (cardW - 56) * pct, 10, 5, '#22D3EE');

    this.drawButton({
      id: 'mock_ad_cancel',
      x: w / 2 - 64,
      y: cy + 174,
      w: 128,
      h: 32,
      r: 16,
      label: '取消模拟',
      bg: '#334155',
      fontSize: 13,
      onClick: () => adManager.cancelMockAd(),
    });
    ctx.restore();
  }
}
