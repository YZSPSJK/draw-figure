import { CHECKIN_REWARDS, getVfxById } from '../config/assets-catalog';
import { assetLoader } from '../core/asset-loader';
import { storage } from '../core/storage';

function getCheckinIconKey(r) {
  if (r.type === 'item') return `icon_item_${r.itemId}`;
  if (r.type === 'trial' || r.type === 'bundle') return `icon_trail_${r.trailId}`;
  if (r.type === 'trial_vfx' || r.type === 'bundle_vfx') return getVfxById(r.vfxId).particleKey;
  if (r.type === 'coins') return r.amount >= 200 ? 'icon_coin_lg' : 'icon_coin_sm';
  return null;
}

export function grantCheckinReward(reward, multiplier = 1) {
  const m = multiplier;
  if (reward.type === 'coins') {
    storage.addCoins(reward.amount * m);
    return `获得金币 ×${reward.amount * m}`;
  }
  if (reward.type === 'item') {
    storage.addItem(reward.itemId, reward.amount * m);
    return `获得 ${reward.label}${m > 1 ? ` (×${m}双倍!)` : ''}`;
  }
  if (reward.type === 'trial') {
    storage.addTrialTrail(reward.trailId, reward.amount * m, true);
    return `获得 ${reward.label}${m > 1 ? ` (×${m}双倍!)` : ''}`;
  }
  if (reward.type === 'bundle') {
    storage.addTrialTrail(reward.trailId, reward.trialAmount * m, true);
    storage.addCoins(reward.coins * m);
    return `获得 烈焰车辙×${reward.trialAmount * m} + 金币×${reward.coins * m}`;
  }
  if (reward.type === 'bundle_vfx') {
    storage.addTrialVfx(reward.vfxId, reward.trialAmount * m, true);
    storage.addCoins(reward.coins * m);
    return `获得 炽焰拖尾×${reward.trialAmount * m} + 金币×${reward.coins * m}`;
  }
  return '领取成功';
}

export class CheckinView {
  render(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const safeTop = ui.safeTop || 44;

    ctx.fillStyle = 'rgba(7, 11, 24, 0.94)';
    ctx.fillRect(0, 0, w, h);

    ui.drawButton({
      id: 'chk_back',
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

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FEF08A';
    ctx.font = '800 24px sans-serif';
    ctx.fillText('📅 7 日签到豪礼', w / 2, safeTop + 62);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 13px sans-serif';
    ctx.fillText('次日送彩虹车辙体验 · 第7天送炽焰拖尾体验+海量金币', w / 2, safeTop + 90);

    const claimed = storage.state.checkin.claimedDays;
    const nextDay = storage.getNextCheckinDay();
    const canClaim = storage.canClaimCheckinToday();

    // Days 1-6 in 3x2 grid
    const pad = 18;
    const gap = 10;
    const cellW = (w - pad * 2 - gap * 2) / 3;
    const cellH = 100;
    const startY = safeTop + 114;

    for (let i = 0; i < 6; i++) {
      const r = CHECKIN_REWARDS[i];
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = pad + col * (cellW + gap);
      const y = startY + row * (cellH + gap);

      const isDone = claimed.includes(r.day);
      const isToday = canClaim && r.day === nextDay;

      ui.fillRoundRect(
        x,
        y,
        cellW,
        cellH,
        14,
        isDone ? 'rgba(15, 23, 42, 0.7)' : (isToday ? 'rgba(14, 116, 144, 0.48)' : '#1E293B')
      );
      ui.strokeRoundRect(
        x,
        y,
        cellW,
        cellH,
        14,
        isToday ? '#FACC15' : (r.highlight ? '#F472B6' : 'rgba(148,163,184,0.3)'),
        isToday ? 2.2 : 1.2
      );

      ctx.textAlign = 'center';
      ctx.fillStyle = isDone ? '#64748B' : '#CBD5E1';
      ctx.font = '700 12px sans-serif';
      ctx.fillText(`第 ${r.day} 天`, x + cellW / 2, y + 18);

      const rImg = !isDone ? assetLoader.getImage(getCheckinIconKey(r)) : null;
      if (rImg) {
        ctx.save();
        ui.roundRectPath(x + cellW / 2 - 20, y + 34, 40, 40, 10);
        ctx.clip();
        ctx.drawImage(rImg, x + cellW / 2 - 20, y + 34, 40, 40);
        ctx.restore();
      } else {
        ctx.font = '28px sans-serif';
        ctx.fillText(isDone ? '✅' : r.icon, x + cellW / 2, y + 54);
      }

      ctx.fillStyle = isDone ? '#64748B' : '#FFFFFF';
      ctx.font = '700 11.5px sans-serif';
      ctx.fillText(r.label, x + cellW / 2, y + 88);
    }

    // Day 7 wide spotlight card
    const d7 = CHECKIN_REWARDS[6];
    const d7Y = startY + 2 * (cellH + gap);
    const d7Done = claimed.includes(7);
    const d7Today = canClaim && nextDay === 7;
    const d7W = w - pad * 2;
    const d7H = 84;
    const d7Grad = ctx.createLinearGradient(pad, d7Y, pad + d7W, d7Y + d7H);
    d7Grad.addColorStop(0, '#581C87');
    d7Grad.addColorStop(1, '#B45309');
    ui.fillRoundRect(pad, d7Y, d7W, d7H, 16, d7Done ? '#1E293B' : d7Grad);
    ui.strokeRoundRect(pad, d7Y, d7W, d7H, 16, d7Today ? '#FEF08A' : '#F59E0B', d7Today ? 2.5 : 1.5);

    const d7Img = !d7Done ? assetLoader.getImage(getCheckinIconKey(d7)) : null;
    if (d7Img) {
      ctx.save();
      ui.roundRectPath(pad + 16, d7Y + (d7H - 46) / 2, 46, 46, 12);
      ctx.clip();
      ctx.drawImage(d7Img, pad + 16, d7Y + (d7H - 46) / 2, 46, 46);
      ctx.restore();
    } else {
      ctx.textAlign = 'left';
      ctx.font = '34px sans-serif';
      ctx.fillText(d7Done ? '✅' : d7.icon, pad + 20, d7Y + d7H / 2);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = '#FEF08A';
    ctx.font = '800 16px sans-serif';
    ctx.fillText('第 7 天 · 终极大奖', pad + 72, d7Y + 28);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 13px sans-serif';
    ctx.fillText(d7.label, pad + 72, d7Y + 54);

    // Bottom Claim Buttons
    const btnY = d7Y + d7H + 28;
    const btnW = w - 40;
    const targetReward = CHECKIN_REWARDS[nextDay - 1];

    if (canClaim && targetReward) {
      ui.drawButton({
        id: 'chk_double',
        x: 20,
        y: btnY,
        w: btnW,
        h: 54,
        r: 18,
        label: `🎬 看视频双倍领取（第 ${nextDay} 天）`,
        bg: '#F59E0B',
        bgEnd: '#EC4899',
        border: '#FEF08A',
        glow: 'rgba(245,158,11,0.5)',
        fontSize: 16,
        onClick: () => actions.onClaimCheckin(targetReward, true),
      });

      ui.drawButton({
        id: 'chk_normal',
        x: 20,
        y: btnY + 66,
        w: btnW,
        h: 44,
        r: 14,
        label: '普通领取',
        bg: '#1E293B',
        border: 'rgba(148,163,184,0.35)',
        fontSize: 14,
        onClick: () => actions.onClaimCheckin(targetReward, false),
      });
    } else if (claimed.length < 7 && targetReward) {
      ui.drawButton({
        id: 'chk_makeup',
        x: 20,
        y: btnY,
        w: btnW,
        h: 52,
        r: 16,
        label: `🎬 今日已签 · 看视频提前领第 ${nextDay} 天`,
        bg: '#0E7490',
        border: '#67E8F9',
        fontSize: 15,
        onClick: () => actions.onMakeupCheckin(targetReward),
      });
    } else {
      ui.drawButton({
        id: 'chk_done',
        x: 20,
        y: btnY,
        w: btnW,
        h: 50,
        r: 16,
        label: '✅ 本轮 7 日奖励已全部领完',
        bg: '#1E293B',
        disabled: true,
        fontSize: 15,
      });
    }
  }
}
