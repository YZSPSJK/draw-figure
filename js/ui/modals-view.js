import { RELEASE_CONFIG } from '../config/release-config';
import { assetLoader } from '../core/asset-loader';
import { storage } from '../core/storage';
import { canOpenOfficialPrivacyContract } from '../core/wx-platform';
import { PIXEL_PALETTE as P } from './ui-renderer';

// Draw official CADPA 8+ standard age-rating badge (preserving exact official aspect ratio,
// with crisp vector fallback if image is still decoding)
export function drawCadpaAgeBadge(ctx, x, y, w, h) {
  const img = assetLoader.getImage('ui_cadpa_age_8');
  if (img && img.width > 0 && img.height > 0) {
    const scale = Math.min(w / img.width, h / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = x + (w - dw) / 2;
    const dy = y + (h - dh) / 2;
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh));
    ctx.restore();
    return true;
  }

  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#1E1E1E';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#52B836';
  ctx.fillRect(x + 3, y + 3, w - 6, h - 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(RELEASE_CONFIG.ageRating, x + w / 2, y + (h - 14) / 2);
  ctx.fillStyle = '#1E1E1E';
  ctx.font = '800 8px sans-serif';
  ctx.fillText('适龄提示', x + w / 2, y + h - 7);
  ctx.restore();
  return true;
}

export class ModalsView {
  constructor() {
    this.activeModal = null; // null | 'privacy' | 'age' | 'settings'
    this.confirmReset = false;
  }

  open(name) {
    this.activeModal = name;
    this.confirmReset = false;
  }

  close() {
    this.activeModal = null;
    this.confirmReset = false;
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

    ctx.fillStyle = 'rgba(28, 20, 14, 0.72)';
    ctx.fillRect(0, 0, w, h);

    const hasOfficialApi = canOpenOfficialPrivacyContract();
    const cardW = Math.min(332, w - 24);
    const cardH = Math.min(hasOfficialApi ? 516 : 482, h - 44);
    const cx = (w - cardW) / 2;
    const cy = (h - cardH) / 2;

    ui.drawPixelPanel(cx, cy, cardW, cardH, { fill: P.cream, accent: P.gold, shadow: 6, variant: 'ornate' });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.ink;
    ctx.font = '900 18px sans-serif';
    ctx.fillText(RELEASE_CONFIG.privacyTitle, w / 2, cy + 30);

    ctx.fillStyle = P.inkMuted;
    ctx.font = '700 10.5px sans-serif';
    ctx.fillText(`《${RELEASE_CONFIG.appName}》版本 ${RELEASE_CONFIG.version}`, w / 2, cy + 51);

    const boxX = cx + 16;
    const boxY = cy + 66;
    const boxW = cardW - 32;
    const footerReserve = hasOfficialApi ? 104 : 68;
    const boxH = Math.max(220, cardH - 66 - footerReserve);
    ui.drawPixelPanel(boxX, boxY, boxW, boxH, { fill: P.creamAlt, shadow: 2, bevel: false, variant: 'inset' });

    ctx.save();
    ctx.beginPath();
    ctx.rect(boxX + 6, boxY + 6, boxW - 12, boxH - 12);
    ctx.clip();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = P.inkSoft;
    ctx.font = '600 11px sans-serif';
    let ty = boxY + 12;
    for (const para of RELEASE_CONFIG.privacyLines) {
      ty = this.drawWrappedLine(ctx, para, boxX + 12, ty, boxW - 24, 16);
      ty += 7;
    }
    ctx.restore();

    if (hasOfficialApi) {
      ui.drawButton({
        id: 'priv_wx_contract',
        x: boxX,
        y: cy + cardH - 96,
        w: boxW,
        h: 32,
        label: '查看微信官方《小程序隐私保护指引》',
        bg: P.creamAlt,
        textColor: P.wood,
        fontSize: 11.5,
        onClick: () => actions.onOpenOfficialPrivacy(),
      });
    }

    const btnY = cy + cardH - 54;
    const gap = 10;
    const halfW = (boxW - gap) / 2;

    ui.drawButton({
      id: 'priv_open_age',
      x: boxX,
      y: btnY,
      w: halfW,
      h: 40,
      label: '查看适龄提示',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 13.5,
      onClick: () => this.open('age'),
    });

    ui.drawButton({
      id: 'priv_close',
      x: boxX + halfW + gap,
      y: btnY,
      w: halfW,
      h: 40,
      label: '我知道了',
      bg: P.orange,
      bgEnd: '#C2410C',
      border: '#FED7AA',
      fontSize: 14,
      onClick: () => this.close(),
    });
  }

  renderAgeAdvisory(ui) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;

    ctx.fillStyle = 'rgba(28, 20, 14, 0.72)';
    ctx.fillRect(0, 0, w, h);

    const cardW = Math.min(332, w - 24);
    const cardH = Math.min(488, h - 44);
    const cx = (w - cardW) / 2;
    const cy = (h - cardH) / 2;

    ui.drawPixelPanel(cx, cy, cardW, cardH, { fill: P.cream, accent: P.green, shadow: 6, variant: 'ornate' });

    // Official CADPA 8+ Badge + Standard Header (matching save-princess layout)
    drawCadpaAgeBadge(ctx, cx + 18, cy + 16, 44, 56);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.greenDark;
    ctx.font = '900 18px sans-serif';
    ctx.fillText(RELEASE_CONFIG.ageAdvisoryTitle, cx + 72, cy + 33);

    ctx.fillStyle = P.inkMuted;
    ctx.font = '700 10px sans-serif';
    ctx.fillText(RELEASE_CONFIG.ageAdvisorySubtitle, cx + 72, cy + 56, cardW - 88);

    const boxX = cx + 16;
    const boxY = cy + 82;
    const boxW = cardW - 32;
    const boxH = Math.max(220, cardH - 82 - 66);
    ui.drawPixelPanel(boxX, boxY, boxW, boxH, { fill: P.creamAlt, shadow: 2, bevel: false, variant: 'inset' });

    ctx.save();
    ctx.beginPath();
    ctx.rect(boxX + 6, boxY + 6, boxW - 12, boxH - 12);
    ctx.clip();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = P.inkSoft;
    ctx.font = '600 11.5px sans-serif';
    let ty = boxY + 14;
    for (const para of RELEASE_CONFIG.ageAdvisoryLines) {
      ty = this.drawWrappedLine(ctx, para, boxX + 12, ty, boxW - 24, 17);
      ty += 9;
    }
    ctx.restore();

    ui.drawButton({
      id: 'age_close',
      x: w / 2 - 84,
      y: cy + cardH - 54,
      w: 168,
      h: 40,
      label: '我知道了',
      bg: P.green,
      bgEnd: P.greenDark,
      border: '#86EFAC',
      fontSize: 14.5,
      onClick: () => this.close(),
    });
  }

  renderSettings(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;

    ctx.fillStyle = 'rgba(28, 20, 14, 0.72)';
    ctx.fillRect(0, 0, w, h);

    const cardW = Math.min(320, w - 32);
    const cardH = 428;
    const cx = (w - cardW) / 2;
    const cy = (h - cardH) / 2;

    ui.drawPixelPanel(cx, cy, cardW, cardH, { fill: P.cream, accent: P.gold, shadow: 6, variant: 'ornate' });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.ink;
    ctx.font = '900 19px sans-serif';
    ctx.fillText('系统设置', w / 2, cy + 30);

    const s = storage.state.settings;
    const rowX = cx + 20;
    const rowW = cardW - 40;

    const rows = [
      { id: 'set_bgm', label: '背景音乐', val: s.bgmOn, onClick: () => actions.onToggleBgm() },
      { id: 'set_sfx', label: '游戏音效', val: s.sfxOn, onClick: () => actions.onToggleSfx() },
      { id: 'set_vib', label: '触觉震动', val: s.vibrateOn, onClick: () => actions.onToggleVibrate() },
    ];

    let y = cy + 56;
    for (const r of rows) {
      ui.drawPixelPanel(rowX, y, rowW, 42, { fill: P.creamAlt, shadow: 2, bevel: false, variant: 'inset' });
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = P.ink;
      ctx.font = '800 13.5px sans-serif';
      ctx.fillText(r.label, rowX + 14, y + 21);

      ui.drawButton({
        id: r.id,
        x: rowX + rowW - 74,
        y: y + 6,
        w: 64,
        h: 30,
        label: r.val ? '开启' : '关闭',
        bg: r.val ? P.green : P.creamDark,
        textColor: r.val ? '#FFFFFF' : P.inkSoft,
        fontSize: 12,
        onClick: r.onClick,
      });
      y += 50;
    }

    // Gameplay quick rule hint
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.inkSoft;
    ctx.font = '600 11px sans-serif';
    ctx.fillText('玩法：高空记住逆时针路线，任意处左右滑动转向，松手直行。', rowX, y + 8, rowW);

    // Compliance quick links (Age Notice & Privacy Policy)
    const linkY = y + 26;
    const halfW = (rowW - 10) / 2;
    ui.drawButton({
      id: 'set_age',
      x: rowX,
      y: linkY,
      w: halfW,
      h: 36,
      label: '适龄提示 (8+)',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 12.5,
      onClick: () => this.open('age'),
    });
    ui.drawButton({
      id: 'set_priv',
      x: rowX + halfW + 10,
      y: linkY,
      w: halfW,
      h: 36,
      label: '隐私与合规说明',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 12.5,
      onClick: () => this.open('privacy'),
    });

    // Two-step Reset Local Progress button (matches save-princess & backs up Privacy Policy commitment)
    const resetY = linkY + 46;
    ui.drawButton({
      id: 'set_reset',
      x: rowX,
      y: resetY,
      w: rowW,
      h: 36,
      label: this.confirmReset ? '再次点击确认清空本地进度！' : '重置游戏进度',
      bg: this.confirmReset ? P.red : P.creamAlt,
      bgEnd: this.confirmReset ? P.redDark : undefined,
      textColor: this.confirmReset ? '#FFFFFF' : P.inkSoft,
      fontSize: 12.5,
      onClick: () => {
        if (!this.confirmReset) {
          this.confirmReset = true;
          return;
        }
        this.confirmReset = false;
        this.close();
        actions.onResetProgress();
      },
    });

    ui.drawButton({
      id: 'set_close',
      x: w / 2 - 76,
      y: resetY + 48,
      w: 152,
      h: 38,
      label: '完成',
      bg: P.orange,
      bgEnd: '#C2410C',
      border: '#FED7AA',
      fontSize: 14.5,
      onClick: () => this.close(),
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.inkMuted;
    ctx.font = '600 10px sans-serif';
    ctx.fillText(`设置与存档仅保存在本地 · 版本 ${RELEASE_CONFIG.version}`, w / 2, cy + cardH - 18);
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
