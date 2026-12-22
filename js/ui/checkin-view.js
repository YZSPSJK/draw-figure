import { CHECKIN_REWARDS, getVfxById } from '../config/assets-catalog';
import { assetLoader } from '../core/asset-loader';
import { storage } from '../core/storage';
import { PIXEL_PALETTE as P } from './ui-renderer';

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
    const safeTop = ui.safeTop || 44;

    ui.drawPixelBackdrop();

    // Floating top bar over sunlit pixel desert sky
    ui.drawButton({
      id: 'chk_back',
      x: 16,
      y: safeTop,
      w: 72,
      h: 34,
      label: '← 首页',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 13,
      onClick: () => actions.onBackHome(),
    });

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 22px sans-serif';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = 5;
    ctx.fillStyle = P.ink;
    ctx.fillText('7 日签到豪礼', w / 2 + 2, safeTop + 56);
    ctx.strokeStyle = P.ink;
    ctx.strokeText('7 日签到豪礼', w / 2, safeTop + 54);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText('7 日签到豪礼', w / 2, safeTop + 54);
    ctx.restore();

    const claimed = storage.state.checkin.claimedDays;
    const nextDay = storage.getNextCheckinDay();
    const canClaim = storage.canClaimCheckinToday();

    // Days 1-6 in 3x2 grid
    const pad = 16;
    const gap = 10;
    const cellW = (w - pad * 2 - gap * 2) / 3;
    const cellH = 102;
    const startY = safeTop + 88;

    for (let i = 0; i < 6; i++) {
      const r = CHECKIN_REWARDS[i];
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = pad + col * (cellW + gap);
      const y = startY + row * (cellH + gap);

      const isDone = claimed.includes(r.day);
      const isToday = canClaim && r.day === nextDay;

      ui.drawPixelPanel(x, y, cellW, cellH, {
        fill: isDone ? P.creamDark : (isToday ? P.goldLight : P.cream),
        accent: isToday ? P.orange : (r.highlight && !isDone ? P.gold : null),
        shadow: isDone ? 1 : 4,
      });

      ctx.textAlign = 'center';
      ctx.fillStyle = isDone ? P.inkMuted : (isToday ? P.orange : P.inkSoft);
      ctx.font = '800 12px sans-serif';
      ctx.fillText(`第 ${r.day} 天`, x + cellW / 2, y + 17);

      const rImg = !isDone ? assetLoader.getImage(getCheckinIconKey(r)) : null;
      ui.drawPixelIconBox(x + cellW / 2 - 22, y + 30, 44, {
        selected: isToday || (r.highlight && !isDone),
        img: rImg,
        bg: P.creamAlt,
        pad: 5,
      });
      if (isDone) {
        ctx.fillStyle = P.greenDark;
        ctx.font = '900 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('已领', x + cellW / 2, y + 52);
      }

      ctx.fillStyle = isDone ? P.inkMuted : P.ink;
      ctx.font = '800 11px sans-serif';
      ctx.fillText(r.label, x + cellW / 2, y + 88);
    }

    // Day 7 wide spotlight retro crimson-gold treasure card
    const d7 = CHECKIN_REWARDS[6];
    const d7Y = startY + 2 * (cellH + gap);
    const d7Done = claimed.includes(7);
    const d7Today = canClaim && nextDay === 7;
    const d7W = w - pad * 2;
    const d7H = 84;
    ui.drawPixelPanel(pad, d7Y, d7W, d7H, {
      fill: d7Done ? P.creamDark : P.goldLight,
      accent: d7Today ? P.orange : (d7Done ? null : P.gold),
      shadow: d7Done ? 2 : 5,
      variant: d7Done ? 'window' : 'gold',
    });

    const d7Img = !d7Done ? assetLoader.getImage(getCheckinIconKey(d7)) : null;
    ui.drawPixelIconBox(pad + 16, d7Y + (d7H - 50) / 2, 50, {
      selected: !d7Done,
      img: d7Img,
      bg: d7Done ? P.creamAlt : P.ink,
      pad: 5,
    });
    if (d7Done) {
      ctx.fillStyle = P.greenDark;
      ctx.font = '900 12.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('已领', pad + 41, d7Y + d7H / 2);
    }
    ctx.textAlign = 'left';
    ctx.fillStyle = d7Done ? P.inkMuted : P.redDark;
    ctx.font = '900 16px sans-serif';
    ctx.fillText('第 7 天 · 终极大奖', pad + 76, d7Y + 29);
    ctx.fillStyle = d7Done ? P.inkMuted : P.ink;
    ctx.font = '800 13px sans-serif';
    ctx.fillText(d7.label, pad + 76, d7Y + 55);

    // Bottom Claim Buttons
    const btnY = d7Y + d7H + 24;
    const btnW = w - 36;
    const targetReward = CHECKIN_REWARDS[nextDay - 1];

    if (canClaim && targetReward) {
      ui.drawButton({
        id: 'chk_double',
        x: 18,
        y: btnY,
        w: btnW,
        h: 54,
        label: `看视频双倍领取（第 ${nextDay} 天）`,
        bg: P.orange,
        bgEnd: '#C2410C',
        border: '#FEF08A',
        glow: true,
        fontSize: 15.5,
        onClick: () => actions.onClaimCheckin(targetReward, true),
      });

      ui.drawButton({
        id: 'chk_normal',
        x: 18,
        y: btnY + 66,
        w: btnW,
        h: 44,
        label: '普通领取',
        bg: P.cream,
        textColor: P.ink,
        fontSize: 14,
        onClick: () => actions.onClaimCheckin(targetReward, false),
      });
    } else if (claimed.length < 7 && targetReward) {
      ui.drawButton({
        id: 'chk_makeup',
        x: 18,
        y: btnY,
        w: btnW,
        h: 52,
        label: `看视频提前领第 ${nextDay} 天`,
        bg: P.sky,
        bgEnd: P.blue,
        border: '#BAE6FD',
        fontSize: 15,
        onClick: () => actions.onMakeupCheckin(targetReward),
      });
    } else {
      ui.drawButton({
        id: 'chk_done',
        x: 18,
        y: btnY,
        w: btnW,
        h: 50,
        label: '本轮 7 日奖励已全部领完',
        bg: P.creamDark,
        textColor: P.inkMuted,
        disabled: true,
        fontSize: 15,
      });
    }
  }
}
