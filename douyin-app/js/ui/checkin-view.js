import { ECONOMY_CONFIG } from '../config/game-config.js';
import {
  CHECKIN_REWARDS,
  LOTTERY_SLOTS,
  TRAIL_CATALOG,
  VEHICLE_CATALOG,
  VFX_CATALOG,
  getTrailById,
  getVehicleById,
  getVfxById,
} from '../config/assets-catalog.js';
import { assetLoader } from '../core/asset-loader.js';
import { storage } from '../core/storage.js';
import { getPokemonSilhouette } from './codex-view.js';
import { PIXEL_PALETTE as P } from './ui-renderer.js';

function pickNoviceGrandPermanentPrize() {
  // Priority 1: Unowned limited SSRs (vehicles, trails, vfx)
  const ssrSlots = LOTTERY_SLOTS.filter((s) => s.rarity === 'SSR');
  const unownedSSR = ssrSlots.filter((s) => !storage.isLotterySlotOwned(s));
  if (unownedSSR.length > 0) {
    const picked = unownedSSR[Math.floor(Math.random() * unownedSSR.length)];
    if (picked.type === 'vehicle') return { kind: 'vehicle', id: picked.vehicleId };
    if (picked.type === 'trail') return { kind: 'trail', id: picked.trailId };
    if (picked.type === 'vfx') return { kind: 'vfx', id: picked.vfxId };
  }

  // Priority 2: Any unowned shop cosmetic (vehicle / trail / vfx)
  const fallbackPool = [];
  for (const v of VEHICLE_CATALOG) {
    if (!storage.state.ownedVehicles.includes(v.id)) fallbackPool.push({ kind: 'vehicle', id: v.id });
  }
  for (const t of TRAIL_CATALOG) {
    if (!storage.state.ownedTrails.includes(t.id)) fallbackPool.push({ kind: 'trail', id: t.id });
  }
  for (const x of VFX_CATALOG) {
    if (!storage.state.ownedVfx.includes(x.id)) fallbackPool.push({ kind: 'vfx', id: x.id });
  }
  if (fallbackPool.length > 0) {
    return fallbackPool[Math.floor(Math.random() * fallbackPool.length)];
  }
  return null;
}

export function grantCheckinReward(reward, multiplier = 1) {
  const m = multiplier;
  if (reward.type === 'coins') {
    storage.addCoins(reward.amount * m);
    return `获得金币 ×${reward.amount * m}`;
  }
  if (reward.type === 'items_bundle' && Array.isArray(reward.items)) {
    for (const it of reward.items) {
      storage.addItem(it.itemId, it.amount * m);
    }
    return `获得 ${reward.label}${m > 1 ? ' (双倍!)' : ''}`;
  }
  if (reward.type === 'item') {
    storage.addItem(reward.itemId, reward.amount * m);
    return `获得 ${reward.label}${m > 1 ? ` (×${m}双倍!)` : ''}`;
  }
  if (reward.type === 'trial') {
    storage.addTrialTrail(reward.trailId, reward.amount * m, true);
    return `获得 ${reward.label}${m > 1 ? ' (双倍!)' : ''}`;
  }
  if (reward.type === 'trial_vfx') {
    storage.addTrialVfx(reward.vfxId, reward.amount * m, true);
    return `获得 ${reward.label}${m > 1 ? ' (双倍!)' : ''}`;
  }
  return '领取成功';
}

// Grants the Cumulative 7/7 Full-Attendance Grand Prize (Round 1 = permanent vehicle/effect; Round 2+ = free lottery draws)
export function grantCheckinGrandBonus(round = 1) {
  if (round === 1) {
    const prize = pickNoviceGrandPermanentPrize();
    if (!prize) {
      storage.addCoins(300);
      return {
        message: '已全图鉴，自动折算 金币 ×300',
        revealedPrize: { kind: 'coins', id: 'coins_300', name: '金币×300', iconKey: 'icon_coin_lg' },
      };
    }
    if (prize.kind === 'vehicle') {
      const v = getVehicleById(prize.id);
      storage.unlockVehicle(prize.id);
      storage.equipVehicle(prize.id);
      return {
        message: `永久解锁载具「${v.name}」并已装备！`,
        revealedPrize: { kind: 'vehicle', id: prize.id, name: v.name, iconKey: `icon_vehicle_${prize.id}` },
      };
    }
    if (prize.kind === 'trail') {
      const t = getTrailById(prize.id);
      storage.unlockTrail(prize.id);
      storage.equipTrail(prize.id);
      return {
        message: `永久解锁车辙「${t.name}」并已装备！`,
        revealedPrize: { kind: 'trail', id: prize.id, name: t.name, iconKey: `icon_trail_${prize.id}` },
      };
    }
    const x = getVfxById(prize.id);
    storage.unlockVfx(prize.id);
    storage.equipVfx(prize.id);
    return {
      message: `永久解锁拖尾「${x.name}」并已装备！`,
      revealedPrize: { kind: 'vfx', id: prize.id, name: x.name, iconKey: x.particleKey },
    };
  }

  const bonusDraws = ECONOMY_CONFIG.CHECKIN_REPEAT_ROUND_BONUS_DRAWS || 2;
  storage.addBonusFreeDraws(bonusDraws);
  return {
    message: `获得 免费抽奖机会 ×${bonusDraws}！`,
    revealedPrize: null,
  };
}

export class CheckinView {
  // Merged Pokémon-style blacked-out silhouette combining a vehicle + trail/VFX icon + golden '?' stamp
  drawMergedMysterySilhouette(ui, x, y, size) {
    const ctx = ui.ctx;
    const vehImg = assetLoader.getImage('icon_vehicle_ufo_saucer');
    const fxImg = assetLoader.getImage('particle_flame_ember') || assetLoader.getImage('icon_trail_rainbow_prism');
    const vehSil = vehImg ? getPokemonSilhouette('chk_sil_veh', vehImg) : null;
    const fxSil = fxImg ? getPokemonSilhouette('chk_sil_fx', fxImg) : null;

    // Back-right VFX silhouette frame (slightly offset)
    const subS = Math.round(size * 0.72);
    ui.drawPixelIconBox(x + size - subS + 4, y + 2, subS, {
      selected: false,
      img: fxSil,
      bg: '#8C7A63',
      pad: 4,
    });
    // Front-left Vehicle silhouette frame
    ui.drawPixelIconBox(x - 2, y + size - subS, subS, {
      selected: true,
      img: vehSil,
      bg: '#8C7A63',
      pad: 4,
    });

    // Crisp golden pixel '?' badge tying the merged mystery prize together
    ctx.save();
    const bx = Math.round(x + size - 11);
    const by = Math.round(y + size - 13);
    ctx.fillStyle = P.ink;
    ctx.fillRect(bx, by, 16, 16);
    ctx.fillStyle = P.goldBright;
    ctx.fillRect(bx + 2, by + 2, 12, 12);
    ctx.fillStyle = P.ink;
    ctx.font = '900 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('?', bx + 8, by + 8.5);
    ctx.restore();
  }

  render(ui, actions) {
    const ctx = ui.ctx;
    const w = ui.width;
    const safeTop = ui.safeTop || 44;
    const st = storage.getCheckinStatus();

    ui.drawPixelBackdrop();

    // Top-left back button + live 1.2x popping coin pill + compact cycle/makeup badge
    ui.drawButton({
      id: 'chk_back',
      x: 14,
      y: safeTop,
      w: 68,
      h: 34,
      label: '← 首页',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 13,
      onClick: () => actions.onBackHome(),
    });

    ui.drawCoinPill(88, safeTop, 104, 34, storage.state.coins);

    ui.drawPixelPanel(198, safeTop, 84, 34, { fill: P.cream, shadow: 2, variant: 'dialog' });
    ctx.fillStyle = P.ink;
    ctx.font = '800 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`第${st.round}轮 补${st.makeupRemaining}/${st.makeupLimit}`, 240, safeTop + 17);

    // Floating stroked retro pixel title
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 20px sans-serif';
    ctx.lineJoin = 'miter';
    ctx.lineWidth = 5;
    ctx.fillStyle = P.ink;
    ctx.fillText('跑了个圈 · 7 日签到豪礼', w / 2 + 2, safeTop + 53);
    ctx.strokeStyle = P.ink;
    ctx.strokeText('跑了个圈 · 7 日签到豪礼', w / 2, safeTop + 51);
    ctx.fillStyle = '#FEF08A';
    ctx.fillText('跑了个圈 · 7 日签到豪礼', w / 2, safeTop + 51);
    ctx.restore();

    // === TOP CUMULATIVE 7/7 FULL-ATTENDANCE GRAND PRIZE BANNER (sets clear player expectation!) ===
    const pad = 16;
    const bannerW = w - pad * 2;
    const bannerH = 78;
    const bannerY = safeTop + 70;
    const isFirstRound = st.round === 1;
    const bonusDraws = ECONOMY_CONFIG.CHECKIN_REPEAT_ROUND_BONUS_DRAWS || 2;

    ui.drawPixelPanel(pad, bannerY, bannerW, bannerH, {
      fill: st.bonusClaimed ? P.creamDark : P.goldLight,
      shadow: st.bonusClaimed ? 2 : 5,
      variant: st.bonusClaimed ? 'window' : 'gold',
    });

    // Left icon: Round 1 shows merged vehicle+VFX Pokémon silhouette until claimed; Round 2+ shows free draw prize
    const iconX = pad + 16;
    const iconY = bannerY + 14;
    if (isFirstRound) {
      if (st.bonusClaimed && st.round1Prize) {
        const revImg = assetLoader.getImage(st.round1Prize.iconKey);
        ui.drawPixelIconBox(iconX, iconY, 50, {
          selected: true,
          img: revImg,
          bg: P.ink,
          pad: 5,
        });
      } else {
        this.drawMergedMysterySilhouette(ui, iconX, iconY, 50);
      }
    } else {
      const drawImg = assetLoader.getImage('icon_coin_lg');
      ui.drawPixelIconBox(iconX, iconY, 50, {
        selected: !st.bonusClaimed,
        img: drawImg,
        bg: P.creamAlt,
        pad: 5,
      });
      // Crisp x2 pull stamp on icon corner
      ctx.save();
      ctx.fillStyle = P.ink;
      ctx.fillRect(iconX + 28, iconY + 33, 24, 15);
      ctx.fillStyle = P.orange;
      ctx.fillRect(iconX + 30, iconY + 35, 20, 11);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 9.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`×${bonusDraws}`, iconX + 40, iconY + 40.5);
      ctx.restore();
    }

    // Center title + subtitle + CC0 pixel progress bar
    const textX = pad + 78;
    const rightSlotW = 70;
    const barW = Math.max(88, bannerW - 78 - rightSlotW - 18);

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = st.bonusClaimed ? P.inkMuted : P.redDark;
    ctx.font = '900 14px sans-serif';
    const grandTitle = isFirstRound
      ? (st.bonusClaimed && st.round1Prize ? `神秘大礼：${st.round1Prize.name}` : '累签 7 次 · 神秘永久大礼')
      : `累签 7 次 · 免费抽奖机会 ×${bonusDraws}`;
    ctx.fillText(grandTitle, textX, bannerY + 22);

    ctx.fillStyle = st.bonusClaimed ? P.inkMuted : P.inkSoft;
    ctx.font = '700 11px sans-serif';
    const grandSub = isFirstRound
      ? (st.bonusClaimed ? '已永久解锁并装备' : '永久限定载具或特效（未解锁）')
      : '满签额外赠送，可免费拉杆';
    ctx.fillText(grandSub, textX, bannerY + 41);

    ui.drawPixelProgressBar(textX, bannerY + 52, barW, 14, st.claimedCount / 7, 'xp');

    // Right status / claim CTA inside banner
    const rightX = pad + bannerW - 13 - rightSlotW;
    if (st.canClaimGrandBonus) {
      ui.drawButton({
        id: 'chk_grand_claim_top',
        x: rightX,
        y: bannerY + 23,
        w: rightSlotW,
        h: 32,
        label: '领取',
        bg: P.orange,
        glow: true,
        fontSize: 13,
        onClick: () => actions.onClaimCheckinGrandBonus(),
      });
    } else if (st.bonusClaimed) {
      ui.drawButton({
        id: 'chk_grand_done',
        x: rightX,
        y: bannerY + 23,
        w: rightSlotW,
        h: 32,
        label: '已领取',
        bg: P.creamDark,
        textColor: P.inkMuted,
        disabled: true,
        fontSize: 12,
      });
    } else {
      ui.drawPixelPanel(rightX, bannerY + 23, rightSlotW, 32, { fill: P.cream, shadow: 1, variant: 'dialog' });
      ctx.fillStyle = P.woodLight;
      ctx.font = '900 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${st.claimedCount} / 7`, rightX + rightSlotW / 2, bannerY + 39);
    }

    // === DAYS 1-6 DAILY REWARD GRID (3 x 2) ===
    const gap = 9;
    const cellW = (w - pad * 2 - gap * 2) / 3;
    const cellH = 98;
    const startY = bannerY + bannerH + 10;

    for (let i = 0; i < 6; i++) {
      const r = CHECKIN_REWARDS[i];
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = pad + col * (cellW + gap);
      const y = startY + row * (cellH + gap);

      const isDone = st.claimedDays.includes(r.day);
      const isToday = st.canClaimToday && r.day === st.currentDay;
      const isMissed = !isDone && r.day < st.currentDay;
      const isFuture = r.day > st.currentDay;

      ui.drawPixelPanel(x, y, cellW, cellH, {
        fill: isDone || isFuture ? P.creamDark : (isToday ? P.goldLight : P.cream),
        shadow: isDone || isFuture ? 1 : 3,
        variant: isToday ? 'gold' : 'window',
      });

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '800 11px sans-serif';
      if (isToday) {
        ctx.fillStyle = P.orange;
        ctx.fillText(`第 ${r.day} 天 · 今日`, x + cellW / 2, y + 17);
      } else if (isMissed) {
        ctx.fillStyle = P.redDark;
        ctx.fillText(`第 ${r.day} 天 · 漏签`, x + cellW / 2, y + 17);
      } else {
        ctx.fillStyle = isDone || isFuture ? P.inkMuted : P.inkSoft;
        ctx.fillText(`第 ${r.day} 天`, x + cellW / 2, y + 17);
      }

      const rImg = !isDone ? assetLoader.getImage(r.iconKey) : null;
      ui.drawPixelIconBox(x + cellW / 2 - 20, y + 28, 40, {
        selected: isToday || (r.highlight && !isDone && !isFuture),
        img: rImg,
        bg: isDone ? P.cream : (r.type === 'trial' || r.type === 'trial_vfx' ? P.ink : P.creamAlt),
        pad: 4,
      });

      if (isDone) {
        ctx.fillStyle = P.cream;
        ctx.fillRect(Math.round(x + cellW / 2 - 15), Math.round(y + 39), 30, 18);
        ctx.fillStyle = P.greenDark;
        ctx.font = '900 11.5px sans-serif';
        ctx.fillText('已领', x + cellW / 2, y + 48);
      } else if (isMissed && st.makeupRemaining > 0) {
        ui.registerHit(`chk_card_makeup_${r.day}`, x, y, cellW, cellH, () => {
          actions.onMakeupCheckin(r);
        });
      }

      ctx.fillStyle = isDone || isFuture ? P.inkMuted : P.ink;
      ctx.font = '800 10.5px sans-serif';
      ctx.fillText(r.label, x + cellW / 2, y + 81);
    }

    // === DAY 7 DAILY REWARD CARD (regular 7th-day reward, distinct from cumulative 7/7 grand prize!) ===
    const d7 = CHECKIN_REWARDS[6];
    const d7Y = startY + 2 * (cellH + gap);
    const d7Done = st.claimedDays.includes(7);
    const d7Today = st.canClaimToday && st.currentDay === 7;
    const d7Future = st.currentDay < 7;
    const d7W = w - pad * 2;
    const d7H = 68;

    ui.drawPixelPanel(pad, d7Y, d7W, d7H, {
      fill: d7Done || d7Future ? P.creamDark : (d7Today ? P.goldLight : P.cream),
      shadow: d7Done || d7Future ? 1 : 4,
      variant: d7Today ? 'gold' : 'window',
    });

    const d7Img = !d7Done ? assetLoader.getImage(d7.iconKey) : null;
    ui.drawPixelIconBox(pad + 16, d7Y + (d7H - 42) / 2, 42, {
      selected: d7Today,
      img: d7Img,
      bg: d7Done ? P.cream : P.creamAlt,
      pad: 4,
    });
    if (d7Done) {
      ctx.fillStyle = P.cream;
      ctx.fillRect(Math.round(pad + 21), Math.round(d7Y + d7H / 2 - 9), 32, 18);
      ctx.fillStyle = P.greenDark;
      ctx.font = '900 11.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('已领', pad + 37, d7Y + d7H / 2);
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = d7Today ? P.orange : (d7Done || d7Future ? P.inkMuted : P.ink);
    ctx.font = '900 14.5px sans-serif';
    ctx.fillText(d7Today ? '第 7 天 · 今日可领' : '第 7 天 · 每日奖励', pad + 70, d7Y + 24);

    ctx.fillStyle = d7Done || d7Future ? P.inkMuted : P.inkSoft;
    ctx.font = '800 12.5px sans-serif';
    ctx.fillText(`${d7.label}（签满 7 天即可开启顶部大奖）`, pad + 70, d7Y + 46);

    // === BOTTOM ACTION BUTTONS (strict personal 7-day cycle — NO advance claiming!) ===
    const btnY = d7Y + d7H + 14;
    const btnW = w - 36;
    const todayReward = CHECKIN_REWARDS[st.currentDay - 1];
    const firstMissedDay = st.missedDays.length > 0 ? st.missedDays[0] : null;
    const firstMissedReward = firstMissedDay ? CHECKIN_REWARDS[firstMissedDay - 1] : null;

    if (st.canClaimGrandBonus) {
      // 7/7 reached! Highlight grand prize CTA prominently
      ui.drawButton({
        id: 'chk_grand_claim_bot',
        x: 18,
        y: btnY,
        w: btnW,
        h: 52,
        label: isFirstRound
          ? '开启累签 7 次神秘永久大礼'
          : `领取累签 7 次额外奖励：免费抽奖 ×${bonusDraws}`,
        bg: P.orange,
        glow: true,
        fontSize: 15,
        onClick: () => actions.onClaimCheckinGrandBonus(),
      });
    } else if (st.canClaimToday && todayReward) {
      ui.drawButton({
        id: 'chk_double',
        x: 18,
        y: btnY,
        w: btnW,
        h: 48,
        label: `看视频双倍领取（第 ${st.currentDay} 天）`,
        bg: P.orange,
        glow: true,
        fontSize: 15,
        onClick: () => actions.onClaimCheckin(todayReward, true),
      });

      ui.drawButton({
        id: 'chk_normal',
        x: 18,
        y: btnY + 56,
        w: btnW,
        h: 40,
        label: '普通领取',
        bg: P.cream,
        textColor: P.ink,
        fontSize: 14,
        onClick: () => actions.onClaimCheckin(todayReward, false),
      });

      if (firstMissedReward && st.makeupRemaining > 0) {
        ui.drawButton({
          id: 'chk_makeup',
          x: 18,
          y: btnY + 104,
          w: btnW,
          h: 40,
          label: `看视频补签第 ${firstMissedDay} 天（剩余补签 ${st.makeupRemaining}/${st.makeupLimit}）`,
          bg: P.sky,
          fontSize: 13.5,
          onClick: () => actions.onMakeupCheckin(firstMissedReward),
        });
      }
    } else if (firstMissedReward && st.makeupRemaining > 0) {
      ui.drawButton({
        id: 'chk_makeup',
        x: 18,
        y: btnY,
        w: btnW,
        h: 50,
        label: `看视频补签第 ${firstMissedDay} 天（剩余补签 ${st.makeupRemaining}/${st.makeupLimit}）`,
        bg: P.sky,
        glow: true,
        fontSize: 14,
        onClick: () => actions.onMakeupCheckin(firstMissedReward),
      });
    } else {
      ui.drawButton({
        id: 'chk_done',
        x: 18,
        y: btnY,
        w: btnW,
        h: 48,
        label: st.currentDay >= 7
          ? '本轮 7 日签到已结束 · 明日开启新轮次'
          : `今日已签到 · 明日再来领第 ${st.currentDay + 1} 天`,
        bg: P.creamDark,
        textColor: P.inkMuted,
        disabled: true,
        fontSize: 14,
      });
    }
  }
}
