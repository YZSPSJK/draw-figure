import { RELEASE_CONFIG } from '../config/release-config';
import { storage } from '../core/storage';
import { PIXEL_PALETTE as P } from './ui-renderer';

export class ModalsView {
  constructor() {
    this.activeModal = null; // null | 'privacy' | 'age' | 'settings'
  }

  open(name) {
    this.activeModal = name;
  }

  close() {
    this.activeModal = null;
  }

  isOpen() {
    return Boolean(this.activeModal);
  }

  render(ui, actions) {
    if (!this.activeModal) return;
    ui.hitBoxes = [];

    if (this.activeModal === 'privacy') {
      this.renderPrivacy(ui, actions);
    } else if (this.activeModal === 'age') {
      this.renderAgeAdvisory(ui);
    } else if (this.activeModal === 'settings') {
      this.renderSettings(ui, actions);
    }
  }

  renderPrivacy(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;

    ctx.fillStyle = 'rgba(42, 26, 16, 0.72)';
    ctx.fillRect(0, 0, w, h);

    const cardW = Math.min(324, w - 32);
    const cardH = 336;
    const cx = (w - cardW) / 2;
    const cy = (h - cardH) / 2;

    ui.drawPixelPanel(cx, cy, cardW, cardH, { fill: P.cream, accent: P.gold, shadow: 6, variant: 'ornate' });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.ink;
    ctx.font = '900 18px sans-serif';
    ctx.fillText('用户隐私保护指引', w / 2, cy + 32);

    ctx.textAlign = 'left';
    ctx.fillStyle = P.inkSoft;
    ctx.font = '600 12.5px sans-serif';
    let ty = cy + 68;
    for (const line of RELEASE_CONFIG.privacyLines) {
      ty = this.drawWrappedLine(ctx, line, cx + 20, ty, cardW - 40, 20);
      ty += 6;
    }

    const btnY = cy + cardH - 64;
    const gap = 10;
    const halfW = (cardW - 40 - gap) / 2;

    ui.drawButton({
      id: 'priv_decline',
      x: cx + 20,
      y: btnY,
      w: halfW,
      h: 44,
      label: '暂不同意',
      bg: P.creamDark,
      textColor: P.ink,
      fontSize: 14,
      onClick: () => actions.onDeclinePrivacy(),
    });

    ui.drawButton({
      id: 'priv_accept',
      x: cx + 20 + halfW + gap,
      y: btnY,
      w: halfW,
      h: 44,
      label: '同意并进入',
      bg: P.green,
      bgEnd: P.greenDark,
      border: '#86EFAC',
      fontSize: 15,
      onClick: () => {
        this.close();
        actions.onAcceptPrivacy();
      },
    });
  }

  renderAgeAdvisory(ui) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;

    ctx.fillStyle = 'rgba(42, 26, 16, 0.72)';
    ctx.fillRect(0, 0, w, h);

    const cardW = Math.min(324, w - 32);
    const cardH = 326;
    const cx = (w - cardW) / 2;
    const cy = (h - cardH) / 2;

    ui.drawPixelPanel(cx, cy, cardW, cardH, { fill: P.cream, accent: P.green, shadow: 6, variant: 'ornate' });

    ui.drawPixelPanel(w / 2 - 26, cy + 18, 52, 30, { fill: P.green, shadow: 2, bevel: false });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 16px sans-serif';
    ctx.fillText(RELEASE_CONFIG.ageRating, w / 2, cy + 33);

    ctx.fillStyle = P.ink;
    ctx.font = '900 16px sans-serif';
    ctx.fillText(RELEASE_CONFIG.ageAdvisoryTitle, w / 2, cy + 64);

    ctx.textAlign = 'left';
    ctx.fillStyle = P.inkSoft;
    ctx.font = '600 12px sans-serif';
    let ty = cy + 92;
    for (const line of RELEASE_CONFIG.ageAdvisoryLines) {
      ty = this.drawWrappedLine(ctx, line, cx + 18, ty, cardW - 36, 19);
      ty += 3;
    }

    ui.drawButton({
      id: 'age_close',
      x: w / 2 - 74,
      y: cy + cardH - 56,
      w: 148,
      h: 40,
      label: '我知道了',
      bg: P.sky,
      bgEnd: P.blue,
      fontSize: 14,
      onClick: () => this.close(),
    });
  }

  renderSettings(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;

    ctx.fillStyle = 'rgba(42, 26, 16, 0.72)';
    ctx.fillRect(0, 0, w, h);

    const cardW = Math.min(316, w - 36);
    const cardH = 356;
    const cx = (w - cardW) / 2;
    const cy = (h - cardH) / 2;

    ui.drawPixelPanel(cx, cy, cardW, cardH, { fill: P.cream, accent: P.gold, shadow: 6, variant: 'ornate' });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.ink;
    ctx.font = '900 19px sans-serif';
    ctx.fillText('游戏设置与说明', w / 2, cy + 32);

    const s = storage.state.settings;
    const rowX = cx + 22;
    const rowW = cardW - 44;

    const rows = [
      { id: 'set_bgm', label: '🎵 背景音乐', val: s.bgmOn, onClick: () => actions.onToggleBgm() },
      { id: 'set_sfx', label: '🔔 游戏音效', val: s.sfxOn, onClick: () => actions.onToggleSfx() },
      { id: 'set_vib', label: '📳 触觉震动', val: s.vibrateOn, onClick: () => actions.onToggleVibrate() },
    ];

    let y = cy + 62;
    for (const r of rows) {
      ui.drawPixelPanel(rowX, y, rowW, 44, { fill: P.creamAlt, shadow: 2, bevel: false, variant: 'inset' });
      ctx.textAlign = 'left';
      ctx.fillStyle = P.ink;
      ctx.font = '800 14px sans-serif';
      ctx.fillText(r.label, rowX + 14, y + 22);

      ui.drawButton({
        id: r.id,
        x: rowX + rowW - 76,
        y: y + 7,
        w: 66,
        h: 30,
        label: r.val ? '已开' : '已关',
        bg: r.val ? P.green : P.creamDark,
        textColor: r.val ? '#FFFFFF' : P.inkSoft,
        fontSize: 12,
        onClick: r.onClick,
      });
      y += 54;
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = P.inkSoft;
    ctx.font = '600 11px sans-serif';
    ctx.fillText('• 玩法：高空记住逆时针路线，任意处左右滑动转向，停手直行。', rowX, y + 8);
    ctx.fillText(`• 版本：v${RELEASE_CONFIG.version}（无真实充值 · 纯休闲小游戏）`, rowX, y + 27);

    const linkY = y + 46;
    const halfW = (rowW - 10) / 2;
    ui.drawButton({
      id: 'set_age',
      x: rowX,
      y: linkY,
      w: halfW,
      h: 36,
      label: '适龄提示 (8+)',
      bg: P.creamAlt,
      textColor: P.ink,
      fontSize: 12,
      onClick: () => this.open('age'),
    });
    ui.drawButton({
      id: 'set_priv',
      x: rowX + halfW + 10,
      y: linkY,
      w: halfW,
      h: 36,
      label: '隐私保护指引',
      bg: P.creamAlt,
      textColor: P.ink,
      fontSize: 12,
      onClick: () => this.open('privacy'),
    });

    ui.drawButton({
      id: 'set_close',
      x: w / 2 - 72,
      y: cy + cardH - 52,
      w: 144,
      h: 38,
      label: '关闭',
      bg: P.orange,
      bgEnd: '#C2410C',
      fontSize: 14,
      onClick: () => this.close(),
    });
  }

  drawWrappedLine(ctx, text, x, y, maxW, lineH) {
    let line = '';
    let curY = y;
    for (let i = 0; i < text.length; i++) {
      const test = line + text[i];
      if (ctx.measureText(test).width > maxW && line.length > 0) {
        ctx.fillText(line, x, curY);
        line = text[i];
        curY += lineH;
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, curY);
      curY += lineH;
    }
    return curY;
  }
}
