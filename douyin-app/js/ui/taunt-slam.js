import { PIXEL_PALETTE } from './ui-renderer.js';

// Classic 16-bit SNES / Neo-Geo Retro Pixel Arcade Slam!
// Retains the exact punchy 2.55x -> 0.95x -> 1.0x impact physics, camera shake, and huge stroked typography,
// styled with pixel-stepped borders, hazard/checkerboard rails, and bursting 8-bit pixel sparks (zero neon blur!).
const THEME_MAP = {
  level_fail: {
    kickerDefault: 'K.O. 暴击点评',
    kickerPrefix: '★ ',
    bgTop: '#B91C1C',
    bgMid: '#991B1B',
    bgBot: '#7F1D1D',
    stripeA: '#FACC15',
    stripeB: '#2A1A10',
    kickerBg: '#FACC15',
    kickerText: '#2A1A10',
    textFill: '#FFF8E7',
    textShadow: '#2A1A10',
    sparkColors: ['#FACC15', '#FB923C', '#FFF8E7', '#EF4444'],
    flashColor: 'rgba(254, 226, 226, ',
    speedColor: 'rgba(254, 240, 138, ',
  },
  level_win: {
    kickerDefault: 'STAGE CLEAR!',
    kickerPrefix: '★ ',
    bgTop: '#16A34A',
    bgMid: '#15803D',
    bgBot: '#166534',
    stripeA: '#FACC15',
    stripeB: '#FFF8E7',
    kickerBg: '#FACC15',
    kickerText: '#2A1A10',
    textFill: '#FEF9C3',
    textShadow: '#2A1A10',
    sparkColors: ['#FACC15', '#4ADE80', '#FFF8E7', '#38BDF8'],
    flashColor: 'rgba(254, 249, 195, ',
    speedColor: 'rgba(255, 248, 231, ',
  },
  lottery_fail: {
    kickerDefault: '手气点评',
    kickerPrefix: '★ ',
    bgTop: '#1D4ED8',
    bgMid: '#1E40AF',
    bgBot: '#1E3A8A',
    stripeA: '#F59E0B',
    stripeB: '#2A1A10',
    kickerBg: '#F59E0B',
    kickerText: '#2A1A10',
    textFill: '#FFF8E7',
    textShadow: '#2A1A10',
    sparkColors: ['#FACC15', '#38BDF8', '#FFF8E7', '#FB923C'],
    flashColor: 'rgba(224, 242, 254, ',
    speedColor: 'rgba(186, 230, 253, ',
  },
  lottery_win: {
    kickerDefault: 'JACKPOT! 欧皇降临',
    kickerPrefix: '★ ',
    bgTop: '#D97706',
    bgMid: '#B45309',
    bgBot: '#92400E',
    stripeA: '#FEF08A',
    stripeB: '#B91C1C',
    kickerBg: '#DC2626',
    kickerText: '#FEF08A',
    textFill: '#FEF08A',
    textShadow: '#2A1A10',
    sparkColors: ['#FEF08A', '#F59E0B', '#EF4444', '#FFFFFF'],
    flashColor: 'rgba(254, 243, 199, ',
    speedColor: 'rgba(254, 240, 138, ',
  },
};

export function wrapTextLines(ctx, text, maxW, maxLines = 3) {
  const lines = [];
  let cur = '';
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const test = cur + ch;
    if (ctx.measureText(test).width > maxW && cur.length > 0) {
      lines.push(cur);
      cur = ch;
      if (lines.length === maxLines - 1) {
        let rest = cur + text.slice(i + 1);
        while (rest.length > 1 && ctx.measureText(rest).width > maxW) {
          rest = `${rest.slice(0, -2)}…`;
        }
        lines.push(rest);
        return lines;
      }
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export function getImpactShake(elapsed, duration = 0.34, intensity = 11) {
  if (elapsed < 0 || elapsed >= duration) return { x: 0, y: 0 };
  const decay = 1 - elapsed / duration;
  const amp = intensity * decay * decay;
  return {
    x: Math.round(Math.sin(elapsed * 92) * amp),
    y: Math.round(Math.cos(elapsed * 117) * amp * 0.85),
  };
}

function drawPixelCheckerRail(ctx, x, y, width, height, colA, colB, cell = 12, scrollOffset = 0) {
  const shift = ((Math.floor(scrollOffset) % (cell * 2)) + cell * 2) % (cell * 2);
  ctx.save();
  for (let px = x - shift - cell * 2; px < x + width + cell * 2; px += cell) {
    const startX = Math.max(x, Math.round(px));
    const endX = Math.min(x + width, Math.round(px) + cell + 1);
    if (endX <= startX) continue;
    const idx = Math.floor((px - x + shift) / cell);
    ctx.fillStyle = idx % 2 === 0 ? colA : colB;
    ctx.fillRect(startX, Math.round(y), endX - startX, Math.round(height));
  }
  ctx.restore();
}

export function renderTauntSlam(ui, {
  taunt,
  elapsed,
  mode = 'level_fail',
  centerY = null,
  holdDuration = 1.95,
  exitDuration = 0.32,
  dismissed = false,
  hitId = 'taunt_slam_dismiss',
  fullScreenTapDismiss = false,
  onDismiss = null,
}) {
  if (!taunt || dismissed) return false;
  const totalDur = holdDuration + exitDuration;
  if (elapsed < 0 || elapsed >= totalDur) return false;

  const ctx = ui.ctx;
  const w = ui.width;
  const h = ui.height;
  const cy = centerY !== null ? centerY : h * 0.43;
  const theme = THEME_MAP[mode] || THEME_MAP.level_fail;

  // Slam impact curve (same high-impact arcade snap!)
  let scale = 1;
  let alpha = 1;
  if (elapsed < 0.16) {
    const u = elapsed / 0.16;
    const ease = 1 - Math.pow(1 - u, 3);
    scale = 2.55 - 1.60 * ease;
    alpha = Math.min(1, u * 3.5);
  } else if (elapsed < 0.28) {
    const u = (elapsed - 0.16) / 0.12;
    scale = 0.95 + 0.05 * Math.sin(u * Math.PI * 0.5);
  } else if (elapsed > holdDuration) {
    const u = (elapsed - holdDuration) / exitDuration;
    scale = 1 + 0.12 * u;
    alpha = Math.max(0, 1 - u);
  }

  const shake = getImpactShake(elapsed, 0.32, 9);
  const textLen = taunt.text.length;
  const fontSize = textLen <= 10 ? 29 : (textLen <= 17 ? 25 : 22);
  const lineH = Math.round(fontSize * 1.32);

  ctx.save();
  ctx.font = `900 ${fontSize}px sans-serif`;
  const lines = wrapTextLines(ctx, taunt.text, w - 48, 3);
  const bandH = Math.max(130, 72 + lines.length * lineH);

  // 1. Warm retro focus dim scrim
  ctx.globalAlpha = alpha * 0.54;
  ctx.fillStyle = PIXEL_PALETTE.ink;
  ctx.fillRect(0, 0, w, h);

  // 2. Bursting 8-bit Pixel Square Fireworks & Stepped Shockwave (0.0s .. 0.72s)
  if (elapsed < 0.72) {
    const su = elapsed / 0.72;
    const easeOut = 1 - Math.pow(1 - su, 2.2);
    ctx.save();
    ctx.globalAlpha = (1 - su) * alpha;
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + 0.18;
      const dist = (42 + (i % 3) * 26) + easeOut * (w * 0.44);
      const px = Math.round(w / 2 + shake.x + Math.cos(ang) * dist);
      const py = Math.round(cy + shake.y + Math.sin(ang) * dist * 0.62);
      const sz = Math.max(4, Math.round((12 - (i % 3) * 2) * (1 - su * 0.45)));
      ctx.fillStyle = PIXEL_PALETTE.ink;
      ctx.fillRect(px - sz / 2 - 1, py - sz / 2 - 1, sz + 2, sz + 2);
      ctx.fillStyle = theme.sparkColors[i % theme.sparkColors.length];
      ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
    }
    ctx.restore();
  }

  // 3. Full-width tilted 16-bit Retro Arcade Impact Banner
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(w / 2 + shake.x, cy + shake.y);
  ctx.rotate(-0.032);
  ctx.scale(scale, scale);

  const bandW = w + 80;
  const halfBW = bandW / 2;
  const halfBH = bandH / 2;

  // Hard solid ink drop shadow below the tilted arcade band
  ctx.fillStyle = PIXEL_PALETTE.ink;
  ctx.fillRect(-halfBW, -halfBH + 8, bandW, bandH);

  // Solid 3-band pixel color block (top highlight / main body / bottom shade)
  ctx.fillStyle = theme.bgMid;
  ctx.fillRect(-halfBW, -halfBH, bandW, bandH);
  ctx.fillStyle = theme.bgTop;
  ctx.fillRect(-halfBW, -halfBH + 10, bandW, Math.round(bandH * 0.34));
  ctx.fillStyle = theme.bgBot;
  ctx.fillRect(-halfBW, halfBH - Math.round(bandH * 0.26), bandW, Math.round(bandH * 0.26));

  // Chunky scrolling 8-bit pixel speed blocks inside banner (bounds-clamped, zero ctx.clip)
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const sy = -halfBH + 16 + ((i * 29) % Math.max(20, bandH - 34));
    const sx = -halfBW + (((i * 97) + elapsed * 360) % bandW) - 100;
    const sw = 32 + (i % 3) * 28;
    const cx0 = Math.max(-halfBW, Math.round(sx));
    const cx1 = Math.min(halfBW, Math.round(sx + sw));
    if (cx1 <= cx0) continue;
    ctx.fillStyle = `${theme.speedColor}${0.16 + (i % 2) * 0.08})`;
    ctx.fillRect(cx0, Math.round(sy), cx1 - cx0, 6);
  }
  ctx.restore();

  // Top & Bottom animated Retro Checkerboard/Hazard Pixel Rails + Thick Ink Outlines
  const railH = 8;
  drawPixelCheckerRail(ctx, -halfBW, -halfBH + 3, bandW, railH, theme.stripeA, theme.stripeB, 14, elapsed * 90);
  drawPixelCheckerRail(ctx, -halfBW, halfBH - railH - 3, bandW, railH, theme.stripeA, theme.stripeB, 14, -elapsed * 90);
  ctx.fillStyle = PIXEL_PALETTE.ink;
  ctx.fillRect(-halfBW, -halfBH, bandW, 3);
  ctx.fillRect(-halfBW, -halfBH + railH + 3, bandW, 2.5);
  ctx.fillRect(-halfBW, halfBH - railH - 5.5, bandW, 2.5);
  ctx.fillRect(-halfBW, halfBH - 3, bandW, 3);

  // Kicker Stamp Tag (classic arcade pixel nameplate!)
  const kickerLabel = taunt.ref ? `${theme.kickerPrefix}${taunt.ref}` : theme.kickerDefault;
  ctx.font = '900 14.5px sans-serif';
  const kW = Math.max(114, ctx.measureText(kickerLabel).width + 28);
  const kH = 28;
  const kY = -halfBH - kH / 2 + 2;
  ui.fillRoundRect(-kW / 2 + 2, kY + 3, kW, kH, 4, PIXEL_PALETTE.ink);
  ui.fillRoundRect(-kW / 2, kY, kW, kH, 4, theme.kickerBg);
  ui.strokeRoundRect(-kW / 2, kY, kW, kH, 4, PIXEL_PALETTE.ink, 2.4);
  ctx.fillStyle = theme.kickerText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(kickerLabel, 0, kY + kH / 2 + 0.5);

  // MASSIVE CRISP RETRO ARCADE STROKED TEXT + HARD PIXEL DROP SHADOW (zero blur!)
  ctx.font = `900 ${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'miter';
  ctx.miterLimit = 2;
  ctx.lineWidth = 6;

  const totalTextH = lines.length * lineH;
  const startTextY = -totalTextH / 2 + lineH / 2 + 3;
  for (let i = 0; i < lines.length; i++) {
    const ly = Math.round(startTextY + i * lineH);
    // Hard offset pixel shadow
    ctx.fillStyle = theme.textShadow;
    ctx.fillText(lines[i], 3, ly + 4);
    // Bold crisp ink stroke
    ctx.strokeStyle = theme.textShadow;
    ctx.strokeText(lines[i], 0, ly);
    // Bright pixel fill
    ctx.fillStyle = theme.textFill;
    ctx.fillText(lines[i], 0, ly);
  }

  // Subtle dismiss cue once settled
  if (elapsed > 0.45 && elapsed < holdDuration && onDismiss) {
    ctx.fillStyle = 'rgba(255, 248, 231, 0.72)';
    ctx.font = '700 11px sans-serif';
    ctx.fillText('轻触跳过 ▶', w / 2 - 48, halfBH - 20);
  }

  ctx.restore();

  // 4. Crisp arcade impact hit-flash (0.0s .. 0.22s)
  if (elapsed < 0.22) {
    const fAlpha = (1 - elapsed / 0.22) * 0.4;
    ctx.fillStyle = `${theme.flashColor}${fAlpha})`;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();

  if (onDismiss && elapsed > 0.18) {
    if (fullScreenTapDismiss) {
      ui.registerHit(hitId, 0, 0, w, h, onDismiss);
    } else {
      ui.registerHit(hitId, 0, cy - bandH / 2 - 18, w, bandH + 36, onDismiss);
    }
  }

  return true;
}
