import { ITEM_CATALOG, TRAIL_CATALOG, VEHICLE_CATALOG } from '../config/assets-catalog';
import { assetLoader } from '../core/asset-loader';
import { storage } from '../core/storage';

export class ShopView {
  constructor() {
    this.tab = 'vehicles'; // items | vehicles | trails
  }

  render(ui, actions) {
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
      onClick: () => actions.onBackHome(),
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

    // Category Tabs
    const tabs = [
      { id: 'vehicles', label: '🏎️ 载具皮肤' },
      { id: 'trails', label: '✨ 车辙特效' },
      { id: 'items', label: '🎒 局内道具' },
    ];
    const pad = 16;
    const gap = 8;
    const tabW = (w - pad * 2 - gap * 2) / 3;
    const tabY = safeTop + 76;
    for (let i = 0; i < tabs.length; i++) {
      const active = this.tab === tabs[i].id;
      ui.drawButton({
        id: `shop_tab_${tabs[i].id}`,
        x: pad + i * (tabW + gap),
        y: tabY,
        w: tabW,
        h: 38,
        r: 12,
        label: tabs[i].label,
        bg: active ? '#2563EB' : '#1E293B',
        border: active ? '#7DD3FC' : 'rgba(148,163,184,0.25)',
        fontSize: 13,
        onClick: () => { this.tab = tabs[i].id; },
      });
    }

    const listY = tabY + 52;
    if (this.tab === 'items') {
      this.renderItems(ui, actions, listY);
    } else if (this.tab === 'vehicles') {
      this.renderVehicles(ui, actions, listY);
    } else {
      this.renderTrails(ui, actions, listY);
    }
  }

  renderItems(ui, actions, startY) {
    const ctx = ui.ctx;
    const w = ui.width;
    let y = startY;
    const cardW = w - 32;
    const cardH = 88;

    for (const item of ITEM_CATALOG) {
      const owned = storage.state.items[item.id] || 0;
      ui.fillRoundRect(16, y, cardW, cardH, 16, '#1E293B');
      ui.strokeRoundRect(16, y, cardW, cardH, 16, 'rgba(148,163,184,0.3)', 1.2);

      const itemImg = assetLoader.getImage(`icon_item_${item.id}`);
      if (itemImg) {
        ctx.save();
        ui.roundRectPath(26, y + 20, 46, 46, 12);
        ctx.clip();
        ctx.drawImage(itemImg, 26, y + 20, 46, 46);
        ctx.restore();
      } else {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '32px sans-serif';
        ctx.fillText(item.icon, 48, y + cardH / 2);
      }

      ctx.textAlign = 'left';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 16px sans-serif';
      ctx.fillText(`${item.name}  (拥有 ${owned})`, 80, y + 30);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 12px sans-serif';
      ctx.fillText(item.desc, 80, y + 56);

      ui.drawButton({
        id: `buy_item_${item.id}`,
        x: w - 108,
        y: y + 25,
        w: 82,
        h: 38,
        r: 12,
        label: `🪙 ${item.price}`,
        bg: storage.state.coins >= item.price ? '#F59E0B' : '#334155',
        textColor: storage.state.coins >= item.price ? '#1E1B4B' : '#94A3B8',
        fontSize: 14,
        onClick: () => actions.onBuyItem(item),
      });

      y += cardH + 12;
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

      // Vehicle icon thumbnail (auto-loads AI icon if present, else color swatch)
      const vehImg = assetLoader.getImage(`icon_vehicle_${v.id}`);
      if (vehImg) {
        ctx.save();
        ui.roundRectPath(26, y + 15, 44, 44, 10);
        ctx.clip();
        ctx.drawImage(vehImg, 26, y + 15, 44, 44);
        ctx.restore();
      } else {
        ui.fillRoundRect(28, y + 17, 40, 40, 10, v.primaryColor);
      }
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isLottery ? '#FEF08A' : '#FFFFFF';
      ctx.font = '700 15px sans-serif';
      ctx.fillText(`${v.name}${isLottery ? ' [抽奖限定]' : ''}`, 80, y + 26);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 11.5px sans-serif';
      ctx.fillText(v.desc, 80, y + 49);

      if (equipped) {
        ui.drawButton({
          id: `veh_eq_${v.id}`,
          x: w - 104,
          y: y + 19,
          w: 78,
          h: 36,
          r: 12,
          label: '已装备',
          bg: '#065F46',
          border: '#6EE7B7',
          fontSize: 13,
          disabled: true,
        });
      } else if (owned) {
        ui.drawButton({
          id: `veh_use_${v.id}`,
          x: w - 104,
          y: y + 19,
          w: 78,
          h: 36,
          r: 12,
          label: '装备',
          bg: '#2563EB',
          fontSize: 13,
          onClick: () => actions.onEquipVehicle(v),
        });
      } else if (isLottery) {
        ui.drawButton({
          id: `veh_lot_${v.id}`,
          x: w - 104,
          y: y + 19,
          w: 78,
          h: 36,
          r: 12,
          label: '去抽奖',
          bg: '#DB2777',
          bgEnd: '#7C3AED',
          fontSize: 13,
          onClick: () => actions.onGoLottery(),
        });
      } else {
        ui.drawButton({
          id: `veh_buy_${v.id}`,
          x: w - 104,
          y: y + 19,
          w: 78,
          h: 36,
          r: 12,
          label: `🪙 ${v.price}`,
          bg: storage.state.coins >= v.price ? '#F59E0B' : '#334155',
          textColor: storage.state.coins >= v.price ? '#1E1B4B' : '#94A3B8',
          fontSize: 13,
          onClick: () => actions.onBuyVehicle(v),
        });
      }
      y += cardH + 10;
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

      // Trail icon thumbnail (auto-loads AI icon if present, else gradient swatch)
      const trlImg = assetLoader.getImage(`icon_trail_${t.id}`);
      if (trlImg) {
        ctx.save();
        ui.roundRectPath(26, y + 15, 44, 44, 10);
        ctx.clip();
        ctx.drawImage(trlImg, 26, y + 15, 44, 44);
        ctx.restore();
      } else {
        const g = ctx.createLinearGradient(28, y + 17, 68, y + 57);
        g.addColorStop(0, t.color);
        g.addColorStop(1, t.glowColor);
        ui.fillRoundRect(28, y + 17, 40, 40, 10, g);
      }

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isLottery ? '#FEF08A' : '#FFFFFF';
      ctx.font = '700 15px sans-serif';
      const badge = isLottery ? ' [抽奖限定]' : '';
      const trialTag = !owned && trialCount > 0 ? ` (体验×${trialCount})` : '';
      ctx.fillText(`${t.name}${badge}${trialTag}`, 80, y + 26);

      ctx.fillStyle = '#94A3B8';
      ctx.font = '500 11.5px sans-serif';
      ctx.fillText(t.desc, 80, y + 49);

      if (equipped) {
        ui.drawButton({
          id: `trl_eq_${t.id}`,
          x: w - 104,
          y: y + 19,
          w: 78,
          h: 36,
          r: 12,
          label: eff.isTrial ? '体验中' : '已装备',
          bg: '#065F46',
          border: '#6EE7B7',
          fontSize: 12,
          disabled: true,
        });
      } else if (owned || trialCount > 0) {
        ui.drawButton({
          id: `trl_use_${t.id}`,
          x: w - 104,
          y: y + 19,
          w: 78,
          h: 36,
          r: 12,
          label: owned ? '装备' : '用体验卡',
          bg: '#2563EB',
          fontSize: 12,
          onClick: () => actions.onEquipTrail(t),
        });
      } else if (isLottery) {
        ui.drawButton({
          id: `trl_lot_${t.id}`,
          x: w - 104,
          y: y + 19,
          w: 78,
          h: 36,
          r: 12,
          label: '去抽奖',
          bg: '#DB2777',
          bgEnd: '#7C3AED',
          fontSize: 13,
          onClick: () => actions.onGoLottery(),
        });
      } else {
        ui.drawButton({
          id: `trl_buy_${t.id}`,
          x: w - 104,
          y: y + 19,
          w: 78,
          h: 36,
          r: 12,
          label: `🪙 ${t.price}`,
          bg: storage.state.coins >= t.price ? '#F59E0B' : '#334155',
          textColor: storage.state.coins >= t.price ? '#1E1B4B' : '#94A3B8',
          fontSize: 13,
          onClick: () => actions.onBuyTrail(t),
        });
      }
      y += cardH + 10;
    }
  }
}
