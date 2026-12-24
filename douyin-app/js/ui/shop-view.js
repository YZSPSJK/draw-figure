import { ITEM_CATALOG, TRAIL_CATALOG, VEHICLE_CATALOG, VFX_CATALOG } from '../config/assets-catalog.js';
import { assetLoader } from '../core/asset-loader.js';
import { storage } from '../core/storage.js';
import { PIXEL_PALETTE as P } from './ui-renderer.js';

export class ShopView {
  constructor() {
    this.tab = 'vehicles'; // vehicles | trails | vfx | items
    this.preview = null; // null | { kind: 'vehicle' | 'trail' | 'vfx', spec }
    this.previewTime = 0;
    this.trailCameraMode = 'chase'; // 'chase' (游玩视角, 默认) | 'result' (结算视角, 半速)

    // 360° horizontal finger-drag orbit state for vehicle preview
    this.isDraggingOrbit = false;
    this.lastDragX = 0;
  }

  isPreviewing() {
    return Boolean(this.preview);
  }

  isPreviewingVehicle() {
    return Boolean(this.preview && this.preview.kind === 'vehicle');
  }

  isPreviewingTrail() {
    return Boolean(this.preview && this.preview.kind === 'trail');
  }

  isPreviewingVfx() {
    return Boolean(this.preview && this.preview.kind === 'vfx');
  }

  isPreviewingDrive3D() {
    return Boolean(this.preview && (this.preview.kind === 'trail' || this.preview.kind === 'vfx'));
  }

  openPreview(kind, spec) {
    this.preview = { kind, spec };
    this.previewTime = 0;
    this.trailCameraMode = 'chase';
    this.isDraggingOrbit = false;
  }

  closePreview() {
    this.preview = null;
    this.isDraggingOrbit = false;
  }

  onTouchStart(x, _y) {
    if (!this.isPreviewingVehicle()) return false;
    this.isDraggingOrbit = true;
    this.lastDragX = x;
    return true;
  }

  onTouchMove(x, _y, worldScene) {
    if (!this.isDraggingOrbit || !this.isPreviewingVehicle()) return false;
    const dx = x - this.lastDragX;
    this.lastDragX = x;
    if (worldScene) {
      worldScene.dragShowcaseOrbit(dx, 0);
    }
    return true;
  }

  onTouchEnd() {
    if (!this.isDraggingOrbit) return false;
    this.isDraggingOrbit = false;
    return true;
  }

  update(dt) {
    if (!this.preview) return;
    this.previewTime += dt;
  }

  render(ui, actions) {
    if (this.isPreviewingVehicle()) {
      this.renderVehiclePreviewOverlay(ui, actions);
      return;
    }
    if (this.isPreviewingDrive3D()) {
      this.renderDrivePreviewOverlay(ui, actions);
      return;
    }

    const ctx = ui.ctx;
    const w = ui.width;
    const safeTop = ui.safeTop || 44;

    ui.drawPixelBackdrop();

    // Floating transparent top bar over gorgeous sunlit desert pixel sky (no ugly solid rectangle!)
    ui.drawButton({
      id: 'shop_back',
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

    ui.drawCoinPill(96, safeTop, 112, 34, storage.state.coins);

    // Crisp 16-bit stroked pixel title floating over sunlit sky
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 20px sans-serif';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = 5;
    ctx.fillStyle = P.ink;
    ctx.fillText('跑了个圈 · 车库商店', w / 2 + 2, safeTop + 56);
    ctx.strokeStyle = P.ink;
    ctx.strokeText('跑了个圈 · 车库商店', w / 2, safeTop + 54);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText('跑了个圈 · 车库商店', w / 2, safeTop + 54);
    ctx.restore();

    // 4 independent retro pixel tabs
    const tabs = [
      { id: 'vehicles', label: '载具' },
      { id: 'trails', label: '车辙印' },
      { id: 'vfx', label: '拖尾特效' },
      { id: 'items', label: '道具' },
    ];
    const pad = 16;
    const gap = 6;
    const tabW = (w - pad * 2 - gap * (tabs.length - 1)) / tabs.length;
    const tabY = safeTop + 78;
    for (let i = 0; i < tabs.length; i++) {
      const active = this.tab === tabs[i].id;
      ui.drawButton({
        id: `shop_tab_${tabs[i].id}`,
        x: pad + i * (tabW + gap),
        y: tabY,
        w: tabW,
        h: 34,
        label: tabs[i].label,
        bg: active ? P.orange : P.cream,
        textColor: active ? '#FFFFFF' : P.ink,
        fontSize: 12.5,
        onClick: () => { this.tab = tabs[i].id; },
      });
    }

    const listY = tabY + 44;
    if (this.tab === 'items') {
      this.renderItems(ui, actions, listY);
    } else if (this.tab === 'vehicles') {
      this.renderVehicles(ui, actions, listY);
    } else if (this.tab === 'trails') {
      this.renderTrails(ui, actions, listY);
    } else {
      this.renderVfx(ui, actions, listY);
    }
  }

  renderItems(ui, actions, startY) {
    const ctx = ui.ctx;
    const w = ui.width;
    let y = startY;
    const cardW = w - 32;
    const cardH = 74;
    const btnW = 74;
    const btnX = 16 + cardW - 13 - btnW;

    for (const item of ITEM_CATALOG) {
      const owned = storage.state.items[item.id] || 0;
      ui.drawPixelPanel(16, y, cardW, cardH, { fill: P.cream, shadow: 3, variant: 'window' });

      const itemImg = assetLoader.getImage(`icon_item_${item.id}`);
      ui.drawPixelIconBox(29, y + 15, 44, {
        selected: owned > 0,
        img: itemImg,
        emoji: item.icon,
        bg: P.creamAlt,
        pad: 5,
      });

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = P.ink;
      ctx.font = '900 14px sans-serif';
      ctx.fillText(`${item.name}  (拥有 ${owned})`, 81, y + 26);

      ctx.fillStyle = P.inkSoft;
      ctx.font = '600 11px sans-serif';
      const maxDescW = Math.max(80, btnX - 88);
      let descText = item.desc;
      while (descText.length > 4 && ctx.measureText(descText).width > maxDescW) {
        descText = `${descText.slice(0, -2)}…`;
      }
      ctx.fillText(descText, 81, y + 48);

      const canAfford = storage.state.coins >= item.price;
      ui.drawButton({
        id: `buy_item_${item.id}`,
        x: btnX,
        y: y + 21,
        w: btnW,
        h: 32,
        label: `🪙 ${item.price}`,
        bg: canAfford ? P.orange : P.creamDark,
        textColor: canAfford ? '#FFFFFF' : P.inkMuted,
        disabled: !canAfford,
        fontSize: 13,
        onClick: () => actions.onBuyItem(item),
      });

      y += cardH + 9;
    }
    return y;
  }

  renderVehicles(ui, actions, startY) {
    const ctx = ui.ctx;
    const w = ui.width;
    let y = startY;
    const cardW = w - 32;
    const cardH = 74;
    const actW = 68;
    const prevW = 46;
    const actX = 16 + cardW - 13 - actW;
    const prevX = actX - 6 - prevW;

    for (const v of VEHICLE_CATALOG) {
      const owned = storage.state.ownedVehicles.includes(v.id);
      const equipped = storage.state.equippedVehicle === v.id;
      const isLottery = v.tier === 'lottery';

      ui.drawPixelPanel(16, y, cardW, cardH, {
        fill: isLottery ? P.goldLight : P.cream,
        shadow: 3,
        variant: isLottery ? 'gold' : 'window',
      });

      ui.registerHit(`veh_card_prev_${v.id}`, 16, y, prevX - 18, cardH, () => {
        actions.onPreviewVehicle(v);
      });

      const vehImg = assetLoader.getImage(`icon_vehicle_${v.id}`);
      ui.drawPixelIconBox(29, y + 15, 44, {
        selected: equipped || isLottery,
        img: vehImg,
        bg: vehImg ? P.creamAlt : v.primaryColor,
        pad: 5,
      });

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isLottery ? P.redDark : P.ink;
      ctx.font = '900 13.5px sans-serif';
      ctx.fillText(`${v.name}${isLottery ? ' [SSR]' : ''}`, 81, y + 26);

      ctx.fillStyle = P.inkSoft;
      ctx.font = '600 11px sans-serif';
      const maxDescW = Math.max(70, prevX - 88);
      let descText = v.desc;
      while (descText.length > 4 && ctx.measureText(descText).width > maxDescW) {
        descText = `${descText.slice(0, -2)}…`;
      }
      ctx.fillText(descText, 81, y + 48);

      ui.drawButton({
        id: `veh_prev_${v.id}`,
        x: prevX,
        y: y + 21,
        w: prevW,
        h: 32,
        label: '预览',
        bg: P.woodLight,
        textColor: '#FFF8E7',
        variant: 'wood',
        fontSize: 12,
        onClick: () => actions.onPreviewVehicle(v),
      });

      this.drawVehicleActionButton(ui, v, owned, equipped, isLottery, actX, y + 21, actW, 32, actions);
      y += cardH + 9;
    }
    return y;
  }

  drawVehicleActionButton(ui, v, owned, equipped, isLottery, x, y, w, h, actions) {
    if (equipped) {
      ui.drawButton({
        id: `veh_eq_${v.id}`,
        x, y, w, h,
        label: '已装备',
        bg: P.greenDark,
        border: '#86EFAC',
        fontSize: 12.5,
        disabled: true,
      });
    } else if (owned) {
      ui.drawButton({
        id: `veh_use_${v.id}`,
        x, y, w, h,
        label: '装备',
        bg: P.sky,
        bgEnd: P.blue,
        fontSize: 12.5,
        onClick: () => actions.onEquipVehicle(v),
      });
    } else if (isLottery) {
      ui.drawButton({
        id: `veh_lot_${v.id}`,
        x, y, w, h,
        label: '去抽奖',
        bg: P.red,
        bgEnd: P.redDark,
        border: P.goldBright,
        fontSize: 12.5,
        onClick: () => {
          this.closePreview();
          actions.onGoLottery();
        },
      });
    } else {
      const canAfford = storage.state.coins >= v.price;
      ui.drawButton({
        id: `veh_buy_${v.id}`,
        x, y, w, h,
        label: `🪙 ${v.price}`,
        bg: canAfford ? P.orange : P.creamDark,
        textColor: canAfford ? '#FFFFFF' : P.inkMuted,
        disabled: !canAfford,
        fontSize: 12.5,
        onClick: () => actions.onBuyVehicle(v),
      });
    }
  }

  renderTrails(ui, actions, startY) {
    const ctx = ui.ctx;
    const w = ui.width;
    let y = startY;
    const cardW = w - 32;
    const cardH = 74;
    const actW = 68;
    const prevW = 46;
    const actX = 16 + cardW - 13 - actW;
    const prevX = actX - 6 - prevW;
    const eff = storage.getEffectiveTrailId();

    for (const t of TRAIL_CATALOG) {
      const owned = storage.state.ownedTrails.includes(t.id);
      const trialCount = storage.state.trialTrails[t.id] || 0;
      const equipped = eff.trailId === t.id;
      const isLottery = t.tier === 'lottery';

      ui.drawPixelPanel(16, y, cardW, cardH, {
        fill: isLottery ? P.goldLight : P.cream,
        shadow: 3,
        variant: isLottery ? 'gold' : 'window',
      });

      ui.registerHit(`trl_card_prev_${t.id}`, 16, y, prevX - 18, cardH, () => {
        actions.onPreviewTrail(t);
      });

      const trlImg = assetLoader.getImage(`icon_trail_${t.id}`);
      ui.drawPixelIconBox(29, y + 15, 44, {
        selected: equipped || isLottery,
        img: trlImg,
        bg: trlImg ? P.ink : t.color,
        pad: 5,
      });

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isLottery ? P.redDark : P.ink;
      ctx.font = '900 13.5px sans-serif';
      const badge = isLottery ? ' [SSR]' : '';
      const trialTag = !owned && trialCount > 0 ? ` ×${trialCount}` : '';
      ctx.fillText(`${t.name}${badge}${trialTag}`, 81, y + 26);

      ctx.fillStyle = P.inkSoft;
      ctx.font = '600 11px sans-serif';
      const maxDescW = Math.max(70, prevX - 88);
      let descText = t.desc;
      while (descText.length > 4 && ctx.measureText(descText).width > maxDescW) {
        descText = `${descText.slice(0, -2)}…`;
      }
      ctx.fillText(descText, 81, y + 48);

      ui.drawButton({
        id: `trl_prev_${t.id}`,
        x: prevX,
        y: y + 21,
        w: prevW,
        h: 32,
        label: '预览',
        bg: P.woodLight,
        textColor: '#FFF8E7',
        variant: 'wood',
        fontSize: 12,
        onClick: () => actions.onPreviewTrail(t),
      });

      this.drawTrailActionButton(ui, t, owned, trialCount, equipped, eff.isTrial, isLottery, actX, y + 21, actW, 32, actions);
      y += cardH + 9;
    }
    return y;
  }

  drawTrailActionButton(ui, t, owned, trialCount, equipped, isTrialActive, isLottery, x, y, w, h, actions) {
    if (equipped) {
      ui.drawButton({
        id: `trl_eq_${t.id}`,
        x, y, w, h,
        label: isTrialActive ? '体验中' : '已装备',
        bg: P.greenDark,
        border: '#86EFAC',
        fontSize: 12,
        disabled: true,
      });
    } else if (owned || trialCount > 0) {
      ui.drawButton({
        id: `trl_use_${t.id}`,
        x, y, w, h,
        label: owned ? '装备' : '用体验',
        bg: P.sky,
        bgEnd: P.blue,
        fontSize: 12,
        onClick: () => actions.onEquipTrail(t),
      });
    } else if (isLottery) {
      ui.drawButton({
        id: `trl_lot_${t.id}`,
        x, y, w, h,
        label: '去抽奖',
        bg: P.red,
        bgEnd: P.redDark,
        border: P.goldBright,
        fontSize: 12.5,
        onClick: () => {
          this.closePreview();
          actions.onGoLottery();
        },
      });
    } else {
      const canAfford = storage.state.coins >= t.price;
      ui.drawButton({
        id: `trl_buy_${t.id}`,
        x, y, w, h,
        label: `🪙 ${t.price}`,
        bg: canAfford ? P.orange : P.creamDark,
        textColor: canAfford ? '#FFFFFF' : P.inkMuted,
        disabled: !canAfford,
        fontSize: 12.5,
        onClick: () => actions.onBuyTrail(t),
      });
    }
  }

  renderVfx(ui, actions, startY) {
    const ctx = ui.ctx;
    const w = ui.width;
    let y = startY;
    const cardW = w - 32;
    const cardH = 74;
    const actW = 68;
    const prevW = 46;
    const actX = 16 + cardW - 13 - actW;
    const prevX = actX - 6 - prevW;
    const eff = storage.getEffectiveVfxId();

    for (const vfx of VFX_CATALOG) {
      const owned = storage.state.ownedVfx.includes(vfx.id);
      const trialCount = storage.state.trialVfx[vfx.id] || 0;
      const equipped = eff.vfxId === vfx.id;
      const isLottery = vfx.tier === 'lottery';

      ui.drawPixelPanel(16, y, cardW, cardH, {
        fill: isLottery ? P.goldLight : P.cream,
        shadow: 3,
        variant: isLottery ? 'gold' : 'window',
      });

      ui.registerHit(`vfx_card_prev_${vfx.id}`, 16, y, prevX - 18, cardH, () => {
        actions.onPreviewVfx(vfx);
      });

      const vfxImg = assetLoader.getImage(vfx.particleKey, vfx.fallbackKey);
      ui.drawPixelIconBox(29, y + 15, 44, {
        selected: equipped || isLottery,
        img: vfxImg,
        bg: P.ink,
        pad: 6,
      });

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isLottery ? P.redDark : P.ink;
      ctx.font = '900 13.5px sans-serif';
      const badge = isLottery ? ' [SSR]' : '';
      const trialTag = !owned && trialCount > 0 ? ` ×${trialCount}` : '';
      ctx.fillText(`${vfx.name}${badge}${trialTag}`, 81, y + 26);

      ctx.fillStyle = P.inkSoft;
      ctx.font = '600 11px sans-serif';
      const maxDescW = Math.max(70, prevX - 88);
      let descText = vfx.desc;
      while (descText.length > 4 && ctx.measureText(descText).width > maxDescW) {
        descText = `${descText.slice(0, -2)}…`;
      }
      ctx.fillText(descText, 81, y + 48);

      ui.drawButton({
        id: `vfx_prev_${vfx.id}`,
        x: prevX,
        y: y + 21,
        w: prevW,
        h: 32,
        label: '预览',
        bg: P.woodLight,
        textColor: '#FFF8E7',
        variant: 'wood',
        fontSize: 12,
        onClick: () => actions.onPreviewVfx(vfx),
      });

      this.drawVfxActionButton(ui, vfx, owned, trialCount, equipped, eff.isTrial, isLottery, actX, y + 21, actW, 32, actions);
      y += cardH + 9;
    }
    return y;
  }

  drawVfxActionButton(ui, vfx, owned, trialCount, equipped, isTrialActive, isLottery, x, y, w, h, actions) {
    if (equipped) {
      ui.drawButton({
        id: `vfx_eq_${vfx.id}`,
        x, y, w, h,
        label: isTrialActive ? '体验中' : '已装备',
        bg: P.greenDark,
        border: '#86EFAC',
        fontSize: 12,
        disabled: true,
      });
    } else if (owned || trialCount > 0) {
      ui.drawButton({
        id: `vfx_use_${vfx.id}`,
        x, y, w, h,
        label: owned ? '装备' : '用体验',
        bg: P.sky,
        bgEnd: P.blue,
        fontSize: 12,
        onClick: () => actions.onEquipVfx(vfx),
      });
    } else if (isLottery) {
      ui.drawButton({
        id: `vfx_lot_${vfx.id}`,
        x, y, w, h,
        label: '去抽奖',
        bg: P.red,
        bgEnd: P.redDark,
        border: P.goldBright,
        fontSize: 12.5,
        onClick: () => {
          this.closePreview();
          actions.onGoLottery();
        },
      });
    } else {
      const canAfford = storage.state.coins >= vfx.price;
      ui.drawButton({
        id: `vfx_buy_${vfx.id}`,
        x, y, w, h,
        label: `🪙 ${vfx.price}`,
        bg: canAfford ? P.orange : P.creamDark,
        textColor: canAfford ? '#FFFFFF' : P.inkMuted,
        disabled: !canAfford,
        fontSize: 12.5,
        onClick: () => actions.onBuyVfx(vfx),
      });
    }
  }

  // === FULLSCREEN 3D VEHICLE 360° FINGER-DRAG PREVIEW OVERLAY (SUNLIT RETRO GARAGE) ===
  renderVehiclePreviewOverlay(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const safeTop = ui.safeTop || 44;
    const safeBot = ui.safeBottom || 16;
    const v = this.preview.spec;
    const isLottery = v.tier === 'lottery';

    ui.drawButton({
      id: 'prev_veh_close',
      x: 16,
      y: safeTop,
      w: 88,
      h: 34,
      label: '← 返回商店',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 12.5,
      onClick: () => this.closePreview(),
    });

    // Bold retro stroked title over sunny sky
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 22px sans-serif';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = 5;
    ctx.strokeStyle = P.ink;
    ctx.strokeText(`跑了个圈 · ${v.name}`, w / 2, safeTop + 62);
    ctx.fillStyle = isLottery ? P.goldBright : P.cream;
    ctx.fillText(`跑了个圈 · ${v.name}`, w / 2, safeTop + 62);

    // Drag-360 interactive cue pill
    ui.drawPixelPanel(w / 2 - 104, safeTop + 82, 208, 26, { fill: P.cream, shadow: 2, bevel: false });
    ctx.fillStyle = P.ink;
    ctx.font = '800 11.5px sans-serif';
    ctx.fillText('指尖左右拖动 · 360° 环绕观赏', w / 2, safeTop + 95);

    // Bottom info & direct Equip/Buy CTA card
    const cardW = Math.min(332, w - 28);
    const cardH = 122;
    const cardX = (w - cardW) / 2;
    const cardY = h - safeBot - cardH - 10;

    ui.drawPixelPanel(cardX, cardY, cardW, cardH, {
      fill: isLottery ? P.goldLight : P.cream,
      accent: isLottery ? P.gold : null,
      shadow: 5,
      variant: isLottery ? 'gold' : 'ornate',
    });

    ctx.fillStyle = P.inkSoft;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(v.desc, w / 2, cardY + 30);

    const owned = storage.state.ownedVehicles.includes(v.id);
    const equipped = storage.state.equippedVehicle === v.id;
    this.drawVehicleActionButton(
      ui, v, owned, equipped, isLottery,
      cardX + 18, cardY + 56, cardW - 36, 48, actions
    );
  }

  // === FULLSCREEN LIVE 3D TRAIL / VFX PREVIEW OVERLAY (CHASE / RESULT TOGGLE) ===
  renderDrivePreviewOverlay(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const safeTop = ui.safeTop || 44;
    const safeBot = ui.safeBottom || 16;
    const isVfx = this.preview.kind === 'vfx';
    const spec = this.preview.spec;
    const isLottery = spec.tier === 'lottery';
    const isChase = this.trailCameraMode === 'chase';

    ui.drawButton({
      id: 'prev_trl_close',
      x: 16,
      y: safeTop,
      w: 88,
      h: 34,
      label: '← 返回商店',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 12.5,
      onClick: () => this.closePreview(),
    });

    // Top-right view toggle (cleanly beneath WeChat capsule at safeTop + 42)
    const segW = 154;
    const segH = 36;
    const segX = w - 16 - segW;
    const segY = safeTop + 42;
    ui.drawPixelPanel(segX, segY, segW, segH, { fill: P.cream, shadow: 3, bevel: false });

    ui.drawButton({
      id: 'prev_trl_cam_chase',
      x: segX + 3,
      y: segY + 3,
      w: segW / 2 - 4,
      h: segH - 6,
      label: '游玩视角',
      bg: isChase ? P.orange : 'rgba(0, 0, 0, 0)',
      textColor: isChase ? '#FFFFFF' : P.inkSoft,
      fontSize: 11.5,
      onClick: () => { this.trailCameraMode = 'chase'; },
    });
    ui.drawButton({
      id: 'prev_trl_cam_result',
      x: segX + segW / 2 + 1,
      y: segY + 3,
      w: segW / 2 - 4,
      h: segH - 6,
      label: '结算视角',
      bg: !isChase ? P.orange : 'rgba(0, 0, 0, 0)',
      textColor: !isChase ? '#FFFFFF' : P.inkSoft,
      fontSize: 11.5,
      onClick: () => { this.trailCameraMode = 'result'; },
    });

    // Retro pixel title badge on top-left beneath back button
    const titleW = Math.min(156, segX - 24);
    ui.drawPixelPanel(16, segY, titleW, segH, { fill: P.cream, shadow: 3, bevel: false });
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isLottery ? P.redDark : P.ink;
    ctx.font = '900 14px sans-serif';
    ctx.fillText(spec.name, 24, segY + 13);
    ctx.fillStyle = P.inkSoft;
    ctx.font = '700 10px sans-serif';
    ctx.fillText(isVfx ? '拖尾特效' : '车辙印', 24, segY + 27);

    // Bottom info & direct Equip / Trial / Buy CTA card
    const cardW = Math.min(332, w - 28);
    const cardH = 122;
    const cardX = (w - cardW) / 2;
    const cardY = h - safeBot - cardH - 10;

    ui.drawPixelPanel(cardX, cardY, cardW, cardH, {
      fill: isLottery ? P.goldLight : P.cream,
      accent: isLottery ? P.gold : null,
      shadow: 5,
      variant: isLottery ? 'gold' : 'ornate',
    });

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.inkSoft;
    ctx.font = '700 13px sans-serif';
    ctx.fillText(spec.desc, w / 2, cardY + 30);

    if (isVfx) {
      const eff = storage.getEffectiveVfxId();
      const owned = storage.state.ownedVfx.includes(spec.id);
      const trialCount = storage.state.trialVfx[spec.id] || 0;
      const equipped = eff.vfxId === spec.id;
      this.drawVfxActionButton(
        ui, spec, owned, trialCount, equipped, eff.isTrial, isLottery,
        cardX + 18, cardY + 56, cardW - 36, 48, actions
      );
    } else {
      const eff = storage.getEffectiveTrailId();
      const owned = storage.state.ownedTrails.includes(spec.id);
      const trialCount = storage.state.trialTrails[spec.id] || 0;
      const equipped = eff.trailId === spec.id;
      this.drawTrailActionButton(
        ui, spec, owned, trialCount, equipped, eff.isTrial, isLottery,
        cardX + 18, cardY + 56, cardW - 36, 48, actions
      );
    }
  }
}
