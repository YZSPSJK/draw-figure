import { assetLoader } from '../core/asset-loader';

const THEME_MAP = {
  level_fail: {
    kickerDefault: '💀 暴击点评',
    kickerPrefix: '💀 ',
    bgTop: 'rgba(28, 5, 16, 0.94)',
    bgMid: 'rgba(54, 8, 28, 0.96)',
    bgBot: 'rgba(20, 4, 14, 0.94)',
    railColor: '#FF2A5F',
    railGlow: '#FF2A5F',
    kickerBg: '#BE123C',
    kickerBorder: '#FDA4AF',
    kickerText: '#FFF1F2',
    textFill: '#FFFFFF',
    textStroke: '#3B0414',
    textGlow: '#FF2A5F',
    flashColor: 'rgba(255, 60, 105, ',
    speedLineColor: 'rgba(255, 90, 130, ',
  },
  level_win: {
    kickerDefault: '🏆 车神认证',
    kickerPrefix: '🏆 ',
    bgTop: 'rgba(4, 28, 24, 0.92)',
    bgMid: 'rgba(6, 52, 42, 0.95)',
    bgBot: 'rgba(4, 22, 20, 0.92)',
    railColor: '#FACC15',
    railGlow: '#FACC15',
    kickerBg: '#047857',
    kickerBorder: '#FEF08A',
    kickerText: '#FEF08A',
    textFill: '#FEF08A',
    textStroke: '#052E24',
    textGlow: '#FACC15',
    flashColor: 'rgba(254, 240, 138, ',
    speedLineColor: 'rgba(52, 211, 153, ',
  },
  lottery_fail: {
    kickerDefault: '🎰 非酋暴击',
    kickerPrefix: '🎰 ',
    bgTop: 'rgba(18, 6, 38, 0.95)',
    bgMid: 'rgba(46, 12, 74, 0.97)',
    bgBot: 'rgba(14, 5, 30, 0.95)',
    railColor: '#EC4899',
    railGlow: '#EC4899',
    kickerBg: '#9D174D',
    kickerBorder: '#67E8F9',
    kickerText: '#FDF2F8',
    textFill: '#FFFFFF',
    textStroke: '#2E0838',
    textGlow: '#EC4899',
    flashColor: 'rgba(236, 72, 153, ',
    speedLineColor: 'rgba(34, 211, 238, ',
  },
  lottery_win: {
    kickerDefault: '👑 欧皇降临',
    kickerPrefix: '👑 ',
    bgTop: 'rgba(34, 14, 48, 0.94)',
    bgMid: 'rgba(72, 28, 12, 0.96)',
    bgBot: 'rgba(24, 8, 38, 0.94)',
    railColor: '#FFD700',
    railGlow: '#FFD700',
    kickerBg: '#B45309',
    kickerBorder: '#FEF08A',
    kickerText: '#FEF08A',
    textFill: '#FEF08A',
    textStroke: '#3B1400',
    textGlow: '#FFD700',
    flashColor: 'rgba(255, 224, 102, ',
    speedLineColor: 'rgba(250, 204, 21, ',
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
    x: Math.sin(elapsed * 92) * amp,
    y: Math.cos(elapsed * 117) * amp * 0.85,
  };
}

// Dramatic in-your-face arcade slam overlay:
// - 0.00s..0.16s: 2.55x -> 0.95x slam + shockwave + flash + shake
// - 0.16s..0.28s: spring settle 0.95x -> 1.0x
// - 0.28s..holdEnd: bold full-width angled slash banner with huge 23-30px stroked typography
// - holdEnd..totalDur: crisp fade/zoom exit
// Returns true while the slam overlay is actively visible.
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

  // Compute slam scale & overall opacity
  let scale = 1;
  let alpha = 1;
  if (elapsed < 0.16) {
    const u = elapsed / 0.16;
    const ease = 1 - Math.pow(1 - u, 3);
    scale = 2.55 - 1.60 * ease; // 2.55 -> 0.95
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

  // Pick bold big font size dynamically by text length
  const textLen = taunt.text.length;
  const fontSize = textLen <= 10 ? 30 : (textLen <= 17 ? 26 : 23);
  const lineH = Math.round(fontSize * 1.32);

  ctx.save();
  ctx.font = `900 ${fontSize}px sans-serif`;
  const lines = wrapTextLines(ctx, taunt.text, w - 48, 3);
  const bandH = Math.max(126, 66 + lines.length * lineH);

  // 1. Subtle screen-focus dim vignette behind the slam (keeps top & bottom legible)
  ctx.globalAlpha = alpha * 0.56;
  ctx.fillStyle = '#040611';
  ctx.fillRect(0, 0, w, h);

  // 2. Impact shockwave / starburst behind the slash band (0.0s .. 0.65s)
  if (elapsed < 0.65) {
    const su = elapsed / 0.65;
    const fxImg = assetLoader.getImage(
      (mode === 'level_win' || mode === 'lottery_win') ? 'ui_ssr_flare' : 'ui_shockwave_ring',
      'particle_glow_orb'
    );
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = (1 - su) * 0.85 * alpha;
    ctx.translate(w / 2 + shake.x, cy + shake.y);
    if (fxImg) {
      const s = 120 + su * w * 1.45;
      ctx.rotate(su * 1.1);
      ctx.drawImage(fxImg, -s / 2, -s / 2, s, s);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 40 + su * w * 0.72, 0, Math.PI * 2);
      ctx.strokeStyle = theme.railColor;
      ctx.lineWidth = 10 * (1 - su) + 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  // 3. Full-width tilted comic/arcade impact slash band
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(w / 2 + shake.x, cy + shake.y);
  ctx.rotate(-0.036); // -2.1° aggressive arcade tilt
  ctx.scale(scale, scale);

  const bandW = w + 80;
  const halfBW = bandW / 2;
  const halfBH = bandH / 2;

  const bandGrad = ctx.createLinearGradient(0, -halfBH, 0, halfBH);
  bandGrad.addColorStop(0, theme.bgTop);
  bandGrad.addColorStop(0.5, theme.bgMid);
  bandGrad.addColorStop(1, theme.bgBot);
  ctx.fillStyle = bandGrad;
  ctx.fillRect(-halfBW, -halfBH, bandW, bandH);

  // High-speed horizontal manga/arcade speed streaks inside band
  ctx.save();
  ctx.beginPath();
  ctx.rect(-halfBW, -halfBH, bandW, bandH);
  ctx.clip();
  for (let i = 0; i < 8; i++) {
    const sy = -halfBH + 12 + ((i * 37) % Math.max(20, bandH - 24));
    const sx = -halfBW + (((i * 97) + elapsed * 420) % bandW) - 120;
    const sw = 80 + (i % 3) * 55;
    ctx.fillStyle = `${theme.speedLineColor}${0.12 + (i % 2) * 0.08})`;
    ctx.fillRect(sx, sy, sw, 2.5);
  }
  ctx.restore();

  // Top & Bottom glowing neon energy rails
  ctx.save();
  ctx.shadowColor = theme.railGlow;
  ctx.shadowBlur = 18;
  ctx.fillStyle = theme.railColor;
  ctx.fillRect(-halfBW, -halfBH, bandW, 4);
  ctx.fillRect(-halfBW, halfBH - 4, bandW, 4);
  ctx.restore();

  // Kicker Stamp Pill (e.g. "💀 黑魂" / "🏆 车神认证" / "👑 欧皇降临")
  const kickerLabel = taunt.ref ? `${theme.kickerPrefix}${taunt.ref}` : theme.kickerDefault;
  ctx.font = '900 15px sans-serif';
  const kW = Math.max(108, ctx.measureText(kickerLabel).width + 28);
  const kH = 28;
  const kY = -halfBH - kH / 2 + 2;
  ui.fillRoundRect(-kW / 2, kY, kW, kH, 14, theme.kickerBg);
  ui.strokeRoundRect(-kW / 2, kY, kW, kH, 14, theme.kickerBorder, 2);
  ctx.fillStyle = theme.kickerText;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(kickerLabel, 0, kY + kH / 2 + 0.5);

  // MASSIVE IN-YOUR-FACE STROKED MAIN TEXT
  ctx.font = `900 ${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 6;
  ctx.strokeStyle = theme.textStroke;
  ctx.shadowColor = theme.textGlow;
  ctx.shadowBlur = 20;
  ctx.fillStyle = theme.textFill;

  const totalTextH = lines.length * lineH;
  const startTextY = -totalTextH / 2 + lineH / 2 + 4;
  for (let i = 0; i < lines.length; i++) {
    const ly = startTextY + i * lineH;
    ctx.strokeText(lines[i], 0, ly);
    ctx.fillText(lines[i], 0, ly);
  }
  ctx.shadowBlur = 0;

  // Subtle dismiss cue once settled
  if (elapsed > 0.45 && elapsed < holdDuration && onDismiss) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.font = '600 11px sans-serif';
    ctx.fillText('轻触跳过', w / 2 - 44, halfBH - 15);
  }

  ctx.restore();

  // 4. Crisp screen-edge impact hit-flash (0.0s .. 0.24s)
  if (elapsed < 0.24) {
    const fAlpha = (1 - elapsed / 0.24) * 0.42;
    ctx.fillStyle = `${theme.flashColor}${fAlpha})`;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.restore();

  // Register tap-to-dismiss hitbox cleanly
  if (onDismiss && elapsed > 0.18) {
    if (fullScreenTapDismiss) {
      ui.registerHit(hitId, 0, 0, w, h, onDismiss);
    } else {
      ui.registerHit(hitId, 0, cy - bandH / 2 - 18, w, bandH + 36, onDismiss);
    }
  }

  return true;
}
