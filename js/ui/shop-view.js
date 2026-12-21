import { ITEM_CATALOG, TRAIL_CATALOG, VEHICLE_CATALOG, VFX_CATALOG } from '../config/assets-catalog';
import { assetLoader } from '../core/asset-loader';
import { storage } from '../core/storage';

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
    // Fullscreen interactive 3D Vehicle 360° Preview overlay
    if (this.isPreviewingVehicle()) {
      this.renderVehiclePreviewOverlay(ui, actions);
      return;
    }
    // Fullscreen live 3D Trail / VFX Preview overlay (Chase / Result camera toggle)
    if (this.isPreviewingDrive3D()) {
      this.renderDrivePreviewOverlay(ui, actions);
      return;
    }

    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const safeTop = ui.safeTop || 44;

    ctx.fillStyle = 'rgba(9, 13, 26, 0.96)';
    ctx.fillRect(0, 0, w, h);

    // Header
    ui.drawButton({
      id: 'shop_back',
      x: 16,
      y: safeTop,
      w: 70,
      h: 34,
      r: 17,
      label: '← 首页',
      bg: '#1E293B',
      border: 'rgba(148,163,184,0.35)',
      fontSize: 13,
      onClick: () => {
        this.closePreview();
        actions.onBackHome();
      },
    });

    ui.fillRoundRect(96, safeTop, 114, 34, 17, '#1E293B');
    ui.strokeRoundRect(96, safeTop, 114, 34, 17, 'rgba(250, 204, 21, 0.55)', 1.2);
    ctx.fillStyle = '#FACC15';
    ctx.font = '700 14px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🪙 ${storage.state.coins}`, 108, safeTop + 17);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('车库商店', w / 2, safeTop + 56);

    // Category Tabs (4 independent tabs: 载具 | 车辙印 | 拖尾特效 | 道具)
    const tabs = [
      { id: 'vehicles', label: '载具' },
      { id: 'trails', label: '车辙印' },
      { id: 'vfx', label: '拖尾特效' },
      { id: 'items', label: '道具' },
    ];
    const pad = 16;
    const gap = 6;
    const tabW = (w - pad * 2 - gap * (tabs.length - 1)) / tabs.length;
    const tabY = safeTop + 76;
    for (let i = 0; i < tabs.length; i++) {
      const active = this.tab === tabs[i].id;
      ui.drawButton({
        id: `shop_tab_${tabs[i].id}`,
        x: pad + i * (tabW + gap),
        y: tabY,
        w: tabW,
        h: 36,
        r: 11,
        label: tabs[i].label,
        bg: active ? '#2563EB' : '#1E293B',
        border: active ? '#7DD3FC' : 'rgba(148,163,184,0.25)',
        fontSize: 12.5,
        onClick: () => { this.tab = tabs[i].id; },
      });
    }

    const listY = tabY + 48;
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

    for (const item of ITEM_CATALOG) {
      const owned = storage.state.items[item.id] || 0;
      ui.fillRoundRect(16, y, cardW, cardH, 14, '#1E293B');
      ui.strokeRoundRect(16, y, cardW, cardH, 14, 'rgba(148,163,184,0.3)', 1.2);

      const itemImg = assetLoader.getImage(`icon_item_${item.id}`);
      if (itemImg) {
        ctx.save();
        ui.roundRectPath(26, y + 15, 44, 44, 10);
        ctx.clip();
        ctx.drawImage(itemImg, 26, y + 15, 44, 44);
        ctx.restore();
      } else {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '30px sans-serif';
        ctx.fillText(item.icon, 48, y + cardH / 2);
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 15px sans-serif';
      ctx.fillText(`${item.name}  (拥有 ${owned})`, 80, y + 26);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 11.5px sans-serif';
      ctx.fillText(item.desc, 80, y + 49);

      ui.drawButton({
        id: `buy_item_${item.id}`,
        x: w - 104,
        y: y + 19,
        w: 78,
        h: 36,
        r: 12,
        label: `🪙 ${item.price}`,
        bg: storage.state.coins >= item.price ? '#F59E0B' : '#334155',
        textColor: storage.state.coins >= item.price ? '#1E1B4B' : '#94A3B8',
        fontSize: 13.5,
        onClick: () => actions.onBuyItem(item),
      });

      y += cardH + 10;
    }
  }

  renderVehicles(ui, actions, startY) {
    const ctx = ui.ctx;
    const w = ui.width;
    let y = startY;
    const cardW = w - 32;
    const cardH = 74;

    for (const v of VEHICLE_CATALOG) {
      const owned = storage.state.ownedVehicles.includes(v.id);
      const equipped = storage.state.equippedVehicle === v.id;
      const isLottery = v.tier === 'lottery';

      ui.fillRoundRect(16, y, cardW, cardH, 14, isLottery ? 'rgba(88, 28, 135, 0.35)' : '#1E293B');
      ui.strokeRoundRect(
        16,
        y,
        cardW,
        cardH,
        14,
        equipped ? '#22C55E' : (isLottery ? '#F472B6' : 'rgba(148,163,184,0.28)'),
        equipped ? 2 : 1.2
      );

      // Tapping left info / icon area opens 360° 3D Preview directly!
      ui.registerHit(`veh_card_prev_${v.id}`, 16, y, cardW - 148, cardH, () => {
        actions.onPreviewVehicle(v);
      });

      const vehImg = assetLoader.getImage(`icon_vehicle_${v.id}`);
      if (vehImg) {
        ctx.save();
        ui.roundRectPath(24, y + 15, 44, 44, 10);
        ctx.clip();
        ctx.drawImage(vehImg, 24, y + 15, 44, 44);
        ctx.restore();
      } else {
        ui.fillRoundRect(26, y + 17, 40, 40, 10, v.primaryColor);
      }

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isLottery ? '#FEF08A' : '#FFFFFF';
      ctx.font = '700 14px sans-serif';
      ctx.fillText(`${v.name}${isLottery ? ' [SSR]' : ''}`, 76, y + 25);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 11px sans-serif';
      const maxDescW = cardW - 216;
      let descText = v.desc;
      while (descText.length > 4 && ctx.measureText(descText).width > maxDescW) {
        descText = `${descText.slice(0, -2)}…`;
      }
      ctx.fillText(descText, 76, y + 48);

      // Dedicated "预览" button (clean text, no extra icon)
      ui.drawButton({
        id: `veh_prev_${v.id}`,
        x: w - 150,
        y: y + 20,
        w: 50,
        h: 34,
        r: 10,
        label: '预览',
        bg: 'rgba(14, 116, 144, 0.72)',
        border: 'rgba(56, 189, 248, 0.65)',
        fontSize: 12,
        onClick: () => actions.onPreviewVehicle(v),
      });

      // Right primary action button
      this.drawVehicleActionButton(ui, v, owned, equipped, isLottery, w - 94, y + 20, 70, 34, actions);
      y += cardH + 10;
    }
  }

  drawVehicleActionButton(ui, v, owned, equipped, isLottery, x, y, w, h, actions) {
    if (equipped) {
      ui.drawButton({
        id: `veh_eq_${v.id}`,
        x, y, w, h, r: 11,
        label: '已装备',
        bg: '#065F46',
        border: '#6EE7B7',
        fontSize: 12.5,
        disabled: true,
      });
    } else if (owned) {
      ui.drawButton({
        id: `veh_use_${v.id}`,
        x, y, w, h, r: 11,
        label: '装备',
        bg: '#2563EB',
        fontSize: 12.5,
        onClick: () => actions.onEquipVehicle(v),
      });
    } else if (isLottery) {
      ui.drawButton({
        id: `veh_lot_${v.id}`,
        x, y, w, h, r: 11,
        label: '去抽奖',
        bg: '#DB2777',
        bgEnd: '#7C3AED',
        fontSize: 12.5,
        onClick: () => {
          this.closePreview();
          actions.onGoLottery();
        },
      });
    } else {
      ui.drawButton({
        id: `veh_buy_${v.id}`,
        x, y, w, h, r: 11,
        label: `🪙 ${v.price}`,
        bg: storage.state.coins >= v.price ? '#F59E0B' : '#334155',
        textColor: storage.state.coins >= v.price ? '#1E1B4B' : '#94A3B8',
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
    const eff = storage.getEffectiveTrailId();

    for (const t of TRAIL_CATALOG) {
      const owned = storage.state.ownedTrails.includes(t.id);
      const trialCount = storage.state.trialTrails[t.id] || 0;
      const equipped = eff.trailId === t.id;
      const isLottery = t.tier === 'lottery';

      ui.fillRoundRect(16, y, cardW, cardH, 14, isLottery ? 'rgba(88, 28, 135, 0.35)' : '#1E293B');
      ui.strokeRoundRect(
        16,
        y,
        cardW,
        cardH,
        14,
        equipped ? '#22C55E' : (isLottery ? '#38BDF8' : 'rgba(148,163,184,0.28)'),
        equipped ? 2 : 1.2
      );

      // Tapping left info / icon area opens Animated Motion Preview directly!
      ui.registerHit(`trl_card_prev_${t.id}`, 16, y, cardW - 148, cardH, () => {
        actions.onPreviewTrail(t);
      });

      const trlImg = assetLoader.getImage(`icon_trail_${t.id}`);
      if (trlImg) {
        ctx.save();
        ui.roundRectPath(24, y + 15, 44, 44, 10);
        ctx.clip();
        ctx.drawImage(trlImg, 24, y + 15, 44, 44);
        ctx.restore();
      } else {
        const g = ctx.createLinearGradient(26, y + 17, 66, y + 57);
        g.addColorStop(0, t.color);
        g.addColorStop(1, t.glowColor);
        ui.fillRoundRect(26, y + 17, 40, 40, 10, g);
      }

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isLottery ? '#FEF08A' : '#FFFFFF';
      ctx.font = '700 14px sans-serif';
      const badge = isLottery ? ' [SSR]' : '';
      const trialTag = !owned && trialCount > 0 ? ` ×${trialCount}` : '';
      ctx.fillText(`${t.name}${badge}${trialTag}`, 76, y + 25);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 11px sans-serif';
      const maxDescW = cardW - 216;
      let descText = t.desc;
      while (descText.length > 4 && ctx.measureText(descText).width > maxDescW) {
        descText = `${descText.slice(0, -2)}…`;
      }
      ctx.fillText(descText, 76, y + 48);

      // Dedicated "预览" button (clean text, no extra icon)
      ui.drawButton({
        id: `trl_prev_${t.id}`,
        x: w - 150,
        y: y + 20,
        w: 50,
        h: 34,
        r: 10,
        label: '预览',
        bg: 'rgba(126, 34, 206, 0.72)',
        border: 'rgba(244, 114, 182, 0.7)',
        fontSize: 12,
        onClick: () => actions.onPreviewTrail(t),
      });

      this.drawTrailActionButton(ui, t, owned, trialCount, equipped, eff.isTrial, isLottery, w - 94, y + 20, 70, 34, actions);
      y += cardH + 10;
    }
  }

  drawTrailActionButton(ui, t, owned, trialCount, equipped, isTrialActive, isLottery, x, y, w, h, actions) {
    if (equipped) {
      ui.drawButton({
        id: `trl_eq_${t.id}`,
        x, y, w, h, r: 11,
        label: isTrialActive ? '体验中' : '已装备',
        bg: '#065F46',
        border: '#6EE7B7',
        fontSize: 12,
        disabled: true,
      });
    } else if (owned || trialCount > 0) {
      ui.drawButton({
        id: `trl_use_${t.id}`,
        x, y, w, h, r: 11,
        label: owned ? '装备' : '用体验',
        bg: '#2563EB',
        fontSize: 12,
        onClick: () => actions.onEquipTrail(t),
      });
    } else if (isLottery) {
      ui.drawButton({
        id: `trl_lot_${t.id}`,
        x, y, w, h, r: 11,
        label: '去抽奖',
        bg: '#DB2777',
        bgEnd: '#7C3AED',
        fontSize: 12.5,
        onClick: () => {
          this.closePreview();
          actions.onGoLottery();
        },
      });
    } else {
      ui.drawButton({
        id: `trl_buy_${t.id}`,
        x, y, w, h, r: 11,
        label: `🪙 ${t.price}`,
        bg: storage.state.coins >= t.price ? '#F59E0B' : '#334155',
        textColor: storage.state.coins >= t.price ? '#1E1B4B' : '#94A3B8',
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
    const eff = storage.getEffectiveVfxId();

    for (const vfx of VFX_CATALOG) {
      const owned = storage.state.ownedVfx.includes(vfx.id);
      const trialCount = storage.state.trialVfx[vfx.id] || 0;
      const equipped = eff.vfxId === vfx.id;
      const isLottery = vfx.tier === 'lottery';

      ui.fillRoundRect(16, y, cardW, cardH, 14, isLottery ? 'rgba(88, 28, 135, 0.35)' : '#1E293B');
      ui.strokeRoundRect(
        16,
        y,
        cardW,
        cardH,
        14,
        equipped ? '#22C55E' : (isLottery ? '#FACC15' : 'rgba(148,163,184,0.28)'),
        equipped ? 2 : 1.2
      );

      // Tapping left info / icon area opens live 3D VFX Preview directly!
      ui.registerHit(`vfx_card_prev_${vfx.id}`, 16, y, cardW - 148, cardH, () => {
        actions.onPreviewVfx(vfx);
      });

      const vfxImg = assetLoader.getImage(vfx.particleKey, vfx.fallbackKey);
      ui.fillRoundRect(24, y + 15, 44, 44, 10, '#0F172A');
      if (vfxImg) {
        ctx.save();
        ui.roundRectPath(24, y + 15, 44, 44, 10);
        ctx.clip();
        ctx.drawImage(vfxImg, 27, y + 18, 38, 38);
        ctx.restore();
      } else {
        const g = ctx.createRadialGradient(46, y + 37, 2, 46, y + 37, 18);
        g.addColorStop(0, vfx.glowColor);
        g.addColorStop(1, vfx.color);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(46, y + 37, 14, 0, Math.PI * 2);
        ctx.fill();
      }
      ui.strokeRoundRect(24, y + 15, 44, 44, 10, 'rgba(255,255,255,0.16)', 1);

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isLottery ? '#FEF08A' : '#FFFFFF';
      ctx.font = '700 14px sans-serif';
      const badge = isLottery ? ' [SSR]' : '';
      const trialTag = !owned && trialCount > 0 ? ` ×${trialCount}` : '';
      ctx.fillText(`${vfx.name}${badge}${trialTag}`, 76, y + 25);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 11px sans-serif';
      const maxDescW = cardW - 216;
      let descText = vfx.desc;
      while (descText.length > 4 && ctx.measureText(descText).width > maxDescW) {
        descText = `${descText.slice(0, -2)}…`;
      }
      ctx.fillText(descText, 76, y + 48);

      // Dedicated "预览" button (clean text, no extra icon)
      ui.drawButton({
        id: `vfx_prev_${vfx.id}`,
        x: w - 150,
        y: y + 20,
        w: 50,
        h: 34,
        r: 10,
        label: '预览',
        bg: 'rgba(126, 34, 206, 0.72)',
        border: 'rgba(244, 114, 182, 0.7)',
        fontSize: 12,
        onClick: () => actions.onPreviewVfx(vfx),
      });

      this.drawVfxActionButton(ui, vfx, owned, trialCount, equipped, eff.isTrial, isLottery, w - 94, y + 20, 70, 34, actions);
      y += cardH + 10;
    }
  }

  drawVfxActionButton(ui, vfx, owned, trialCount, equipped, isTrialActive, isLottery, x, y, w, h, actions) {
    if (equipped) {
      ui.drawButton({
        id: `vfx_eq_${vfx.id}`,
        x, y, w, h, r: 11,
        label: isTrialActive ? '体验中' : '已装备',
        bg: '#065F46',
        border: '#6EE7B7',
        fontSize: 12,
        disabled: true,
      });
    } else if (owned || trialCount > 0) {
      ui.drawButton({
        id: `vfx_use_${vfx.id}`,
        x, y, w, h, r: 11,
        label: owned ? '装备' : '用体验',
        bg: '#2563EB',
        fontSize: 12,
        onClick: () => actions.onEquipVfx(vfx),
      });
    } else if (isLottery) {
      ui.drawButton({
        id: `vfx_lot_${vfx.id}`,
        x, y, w, h, r: 11,
        label: '去抽奖',
        bg: '#DB2777',
        bgEnd: '#7C3AED',
        fontSize: 12.5,
        onClick: () => {
          this.closePreview();
          actions.onGoLottery();
        },
      });
    } else {
      ui.drawButton({
        id: `vfx_buy_${vfx.id}`,
        x, y, w, h, r: 11,
        label: `🪙 ${vfx.price}`,
        bg: storage.state.coins >= vfx.price ? '#F59E0B' : '#334155',
        textColor: storage.state.coins >= vfx.price ? '#1E1B4B' : '#94A3B8',
        fontSize: 12.5,
        onClick: () => actions.onBuyVfx(vfx),
      });
    }
  }

  // === FULLSCREEN 3D VEHICLE 360° FINGER-DRAG PREVIEW OVERLAY ===
  renderVehiclePreviewOverlay(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const safeTop = ui.safeTop || 44;
    const safeBot = ui.safeBottom || 16;
    const v = this.preview.spec;

    // Soft top & bottom gradient scrims so the center 3D rotating vehicle stays crystal clear
    const topScrim = ctx.createLinearGradient(0, 0, 0, safeTop + 120);
    topScrim.addColorStop(0, 'rgba(6, 5, 22, 0.92)');
    topScrim.addColorStop(1, 'rgba(6, 5, 22, 0)');
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, w, safeTop + 120);

    const botScrim = ctx.createLinearGradient(0, h - safeBot - 190, 0, h);
    botScrim.addColorStop(0, 'rgba(6, 5, 22, 0)');
    botScrim.addColorStop(0.45, 'rgba(6, 5, 22, 0.88)');
    botScrim.addColorStop(1, 'rgba(6, 5, 22, 0.98)');
    ctx.fillStyle = botScrim;
    ctx.fillRect(0, h - safeBot - 190, w, safeBot + 190);

    ui.drawButton({
      id: 'prev_veh_close',
      x: 16,
      y: safeTop,
      w: 84,
      h: 34,
      r: 17,
      label: '← 返回商店',
      bg: 'rgba(15, 23, 42, 0.85)',
      border: 'rgba(56, 189, 248, 0.6)',
      fontSize: 12.5,
      onClick: () => this.closePreview(),
    });

    const isLottery = v.tier === 'lottery';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isLottery ? '#FEF08A' : '#FFFFFF';
    ctx.font = '900 22px sans-serif';
    ctx.fillText(v.name, w / 2, safeTop + 62);

    // Drag-360 interactive cue pill (horizontal only for sprite-stacking clarity)
    ui.fillRoundRect(w / 2 - 104, safeTop + 82, 208, 26, 13, 'rgba(15, 23, 42, 0.72)');
    ui.strokeRoundRect(w / 2 - 104, safeTop + 82, 208, 26, 13, 'rgba(56, 189, 248, 0.45)', 1);
    ctx.fillStyle = '#BAE6FD';
    ctx.font = '600 11.5px sans-serif';
    ctx.fillText('指尖左右拖动 · 360° 环绕观赏', w / 2, safeTop + 95);

    // Bottom info & direct Equip/Buy CTA card
    const cardW = Math.min(332, w - 28);
    const cardH = 122;
    const cardX = (w - cardW) / 2;
    const cardY = h - safeBot - cardH - 10;

    ui.fillRoundRect(cardX, cardY, cardW, cardH, 20, 'rgba(15, 23, 42, 0.90)');
    ui.strokeRoundRect(cardX, cardY, cardW, cardH, 20, isLottery ? '#FACC15' : 'rgba(56, 189, 248, 0.55)', 1.6);

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 13px sans-serif';
    ctx.fillText(v.desc, w / 2, cardY + 30);

    const owned = storage.state.ownedVehicles.includes(v.id);
    const equipped = storage.state.equippedVehicle === v.id;
    this.drawVehicleActionButton(
      ui,
      v,
      owned,
      equipped,
      isLottery,
      cardX + 18,
      cardY + 56,
      cardW - 36,
      48,
      actions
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

    // Soft top & bottom gradient scrims so the live 3D desert drift stays crisp
    const topScrim = ctx.createLinearGradient(0, 0, 0, safeTop + 115);
    topScrim.addColorStop(0, 'rgba(10, 14, 28, 0.82)');
    topScrim.addColorStop(1, 'rgba(10, 14, 28, 0)');
    ctx.fillStyle = topScrim;
    ctx.fillRect(0, 0, w, safeTop + 115);

    const botScrim = ctx.createLinearGradient(0, h - safeBot - 190, 0, h);
    botScrim.addColorStop(0, 'rgba(10, 14, 28, 0)');
    botScrim.addColorStop(0.45, 'rgba(10, 14, 28, 0.85)');
    botScrim.addColorStop(1, 'rgba(10, 14, 28, 0.96)');
    ctx.fillStyle = botScrim;
    ctx.fillRect(0, h - safeBot - 190, w, safeBot + 190);

    // Top-left back button
    ui.drawButton({
      id: 'prev_trl_close',
      x: 16,
      y: safeTop,
      w: 84,
      h: 34,
      r: 17,
      label: '← 返回商店',
      bg: 'rgba(15, 23, 42, 0.84)',
      border: 'rgba(148, 163, 184, 0.45)',
      fontSize: 12.5,
      onClick: () => this.closePreview(),
    });

    // Top-right view toggle (positioned cleanly beneath WeChat capsule at safeTop + 42)
    const segW = 152;
    const segH = 34;
    const segX = w - 16 - segW;
    const segY = safeTop + 42;
    ui.fillRoundRect(segX, segY, segW, segH, 17, 'rgba(15, 23, 42, 0.84)');
    ui.strokeRoundRect(segX, segY, segW, segH, 17, 'rgba(56, 189, 248, 0.5)', 1.2);

    ui.drawButton({
      id: 'prev_trl_cam_chase',
      x: segX + 3,
      y: segY + 3,
      w: segW / 2 - 4,
      h: segH - 6,
      r: 14,
      label: '游玩视角',
      bg: isChase ? '#2563EB' : 'rgba(15, 23, 42, 0)',
      textColor: isChase ? '#FFFFFF' : '#94A3B8',
      fontSize: 11.5,
      onClick: () => {
        this.trailCameraMode = 'chase';
      },
    });
    ui.drawButton({
      id: 'prev_trl_cam_result',
      x: segX + segW / 2 + 1,
      y: segY + 3,
      w: segW / 2 - 4,
      h: segH - 6,
      r: 14,
      label: '结算视角',
      bg: !isChase ? '#2563EB' : 'rgba(15, 23, 42, 0)',
      textColor: !isChase ? '#FFFFFF' : '#94A3B8',
      fontSize: 11.5,
      onClick: () => {
        this.trailCameraMode = 'result';
      },
    });

    // Title + kind tag (left-aligned cleanly beside the top-right toggle)
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isLottery ? '#FEF08A' : '#FFFFFF';
    ctx.font = '900 19px sans-serif';
    ctx.fillText(spec.name, 16, segY + 12);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 11px sans-serif';
    ctx.fillText(isVfx ? '拖尾特效' : '车辙印', 16, segY + 31);

    // Bottom info & direct Equip / Trial / Buy CTA card
    const cardW = Math.min(332, w - 28);
    const cardH = 122;
    const cardX = (w - cardW) / 2;
    const cardY = h - safeBot - cardH - 10;

    ui.fillRoundRect(cardX, cardY, cardW, cardH, 20, 'rgba(15, 23, 42, 0.90)');
    ui.strokeRoundRect(cardX, cardY, cardW, cardH, 20, isLottery ? '#FACC15' : spec.color, 1.8);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#CBD5E1';
    ctx.font = '600 13px sans-serif';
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
