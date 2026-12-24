import { GAME_STATES } from '../config/game-config.js';
import { LEVEL_MODES } from '../config/levels.js';
import { getTrailById, getVfxById } from '../config/assets-catalog.js';
import { MYSTERY_EVENTS } from '../config/mystery-events.js';
import { assetLoader } from '../core/asset-loader.js';
import { storage } from '../core/storage.js';
import { PIXEL_PALETTE as P } from './ui-renderer.js';

export class HudView {
  constructor() {
    this.animTime = 0;
  }

  render(ui, runner, actions, dt) {
    this.animTime += dt;
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;
    const topY = ui.safeTop || 44;
    const safeBot = ui.safeBottom || 16;

    // === 0. FULLSCREEN MYSTERY EVENT VFX OVERLAYS (under HUD controls) ===
    if (runner.state === GAME_STATES.PLAYING) {
      this.renderActiveScreenEffects(ui, runner);
    }

    // === 1. MINIMALIST TOP FLOATING RETRO PIXEL HUD ===
    ui.drawButton({
      id: 'hud_home',
      x: 12,
      y: topY,
      w: 58,
      h: 32,
      label: '首页',
      bg: P.cream,
      textColor: P.ink,
      fontSize: 13,
      onClick: () => actions.onBackHome(),
    });

    const lvlPillW = Math.min(204, w - 154);
    const lvlPillX = 76;
    ui.drawPixelPanel(lvlPillX, topY, lvlPillW, 32, { fill: P.cream, shadow: 3, bevel: false });
    ctx.fillStyle = P.ink;
    ctx.font = '900 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const activeStage = runner.getActiveStage ? runner.getActiveStage() : runner.level;
    const headerTitle = runner.level.mode === 'relay'
      ? `接力 ${runner.relayStageIndex + 1}/${runner.relayStageCount} · ${activeStage.name}`
      : `跑了个圈 · 第${runner.level.levelId}关 ${runner.level.name}`;
    ctx.fillText(headerTitle, lvlPillX + lvlPillW / 2, topY + 16, lvlPillW - 14);

    // Phase banner / Progress bar + Impactful 3-2-1-GO! Countdown (unobstructed above track)
    if (runner.state === GAME_STATES.PREVIEW) {
      const total = Math.max(1, runner.level.difficulty.previewTime || 3);
      const remain = Math.max(0.001, total - runner.stateTime);
      const step = Math.max(1, Math.min(3, Math.ceil(remain)));
      const beatElapsed = Math.max(0, Math.min(1, step - remain));
      const palette = step === 3
        ? { top: '#FF7A7A', bot: '#DC2626', spark: '#FEF08A' }
        : (step === 2
          ? { top: '#FDBA74', bot: '#EA580C', spark: '#FEF08A' }
          : { top: '#FEF08A', bot: '#F59E0B', spark: '#FFFFFF' });
      this.renderArcadeCountdown(ui, `${step}`, beatElapsed, palette, false, topY);
    } else if (runner.state === GAME_STATES.TRANSITION_IN) {
      if (runner.stateTime < 0.82) {
        this.renderArcadeCountdown(
          ui,
          'GO!',
          Math.min(1, runner.stateTime / 0.82),
          { top: '#86EFAC', bot: '#16A34A', spark: '#FEF08A' },
          true,
          topY
        );
      }
    } else if (runner.state === GAME_STATES.PLAYING) {
      const pct = runner.getProgressPercent();
      const barW = 148;
      const bx = (w - barW) / 2 + 12;
      const by = topY + 42;
      ui.drawPixelProgressBar(bx, by, barW, 24, pct / 100, 'xp');
      ctx.fillStyle = P.ink;
      ctx.font = '900 11px sans-serif';
      ctx.fillText(`${pct}%`, bx + barW / 2, by + 12.5);

      // Active buff/debuff badges & Mario-Kart roulette / event banner
      this.renderMysteryStatusAndRoulette(ui, runner, topY);
    } else if (runner.state === GAME_STATES.TRANSITION_OUT) {
      ui.drawPixelPanel(w / 2 - 66, topY + 42, 132, 28, { fill: P.orange, border: P.ink, shadow: 3, bevel: false });
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 13px sans-serif';
      ctx.fillText('航拍验收中...', w / 2, topY + 56);
    }

    // 3-Heart Pixel HP Pill (top-left cleanly below Home button) + Mode & Star-Bounty Badges
    if (
      runner.state === GAME_STATES.PREVIEW ||
      runner.state === GAME_STATES.TRANSITION_IN ||
      runner.state === GAME_STATES.PLAYING
    ) {
      this.renderHeartMeter(ui, runner, 12, topY + 40);
      this.renderModeAndBountyBadges(ui, runner, topY);
      // Allow relay intermission / event banner to render cleanly during PREVIEW too
      if (runner.state !== GAME_STATES.PLAYING && runner.eventBanner) {
        this.renderEventBanner(ui, runner, topY);
      }
    }

    // === 2. FULLSCREEN SWIPE FEEDBACK & COMPACT FLOATING CONTROLS ===
    if (runner.state === GAME_STATES.PREVIEW) {
      this.renderPreviewFloatingControls(ui, runner, actions, safeBot);
    } else if (runner.state === GAME_STATES.PLAYING || runner.state === GAME_STATES.TRANSITION_IN) {
      this.renderPlayingFloatingControls(ui, runner, actions, safeBot);
    }
  }

  // Punchy 16-bit arcade 3-2-1-GO! countdown floating cleanly above the 3D track preview (zero obstruction!)
  renderArcadeCountdown(ui, text, beatT, palette, isGo, topY) {
    const ctx = ui.ctx;
    const cx = ui.width / 2;
    const cy = topY + 86;

    // Explosive slam-in scale with crisp bounce settle
    let scale = 1;
    if (beatT < 0.13) {
      const u = beatT / 0.13;
      scale = 2.35 - 1.43 * (1 - Math.pow(1 - u, 3)); // 2.35 -> 0.92
    } else if (beatT < 0.25) {
      const u = (beatT - 0.13) / 0.12;
      scale = 0.92 + 0.14 * Math.sin(u * Math.PI); // bounce to 1.06 -> 1.0
    } else if (isGo && beatT > 0.65) {
      const u = (beatT - 0.65) / 0.35;
      scale = 1 + u * 0.28;
    }

    const alpha = isGo
      ? (beatT > 0.62 ? Math.max(0, 1 - (beatT - 0.62) / 0.38) : 1)
      : (beatT > 0.84 ? Math.max(0, 1 - (beatT - 0.84) / 0.16) : 1);

    // Subtle impact micro-shake during the first 120ms of each beat
    let sx = 0;
    let sy = 0;
    if (beatT < 0.14) {
      const amp = (1 - beatT / 0.14) * (isGo ? 6 : 4);
      sx = Math.round(Math.sin(beatT * 240) * amp);
      sy = Math.round(Math.cos(beatT * 290) * amp * 0.7);
    }

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(Math.round(cx + sx), Math.round(cy + sy));

    // Expanding crisp pixel shockwave diamond & 8 flying 16-bit sparks on impact
    if (beatT < 0.48) {
      const u = beatT / 0.48;
      const ease = 1 - Math.pow(1 - u, 2.5);
      const ringR = (isGo ? 26 : 18) + ease * (isGo ? 64 : 42);
      const ringAlpha = (1 - u) * 0.85;
      ctx.save();
      ctx.globalAlpha = alpha * ringAlpha;
      ctx.strokeStyle = palette.spark;
      ctx.lineWidth = Math.max(2, 5 * (1 - u));
      ctx.beginPath();
      ctx.moveTo(0, -ringR * 0.58);
      ctx.lineTo(ringR, 0);
      ctx.lineTo(0, ringR * 0.58);
      ctx.lineTo(-ringR, 0);
      ctx.closePath();
      ctx.stroke();

      const sparkCount = isGo ? 10 : 8;
      for (let i = 0; i < sparkCount; i++) {
        const ang = (i / sparkCount) * Math.PI * 2 + (isGo ? 0.15 : 0.39);
        const dist = (isGo ? 22 : 16) + ease * (isGo ? 76 : 48);
        const px = Math.round(Math.cos(ang) * dist);
        const py = Math.round(Math.sin(ang) * dist * 0.62);
        const sz = Math.max(4, Math.round((isGo ? 8 : 6) * (1 - u * 0.6)));
        ctx.fillStyle = P.ink;
        ctx.fillRect(px - sz / 2 - 1, py - sz / 2 - 1, sz + 2, sz + 2);
        ctx.fillStyle = i % 2 === 0 ? palette.spark : palette.top;
        ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
      }
      ctx.restore();
    }

    // Flanking retro pixel speed streaks on GO!
    if (isGo) {
      const streakOff = 68 + beatT * 34;
      ctx.save();
      ctx.globalAlpha = alpha * 0.92;
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const ly = (i - 1) * 12;
          const lw = i === 1 ? 26 : 16;
          const lx = dir > 0 ? streakOff : -streakOff - lw;
          ctx.fillStyle = P.ink;
          ctx.fillRect(Math.round(lx) - 1, ly - 3, lw + 2, 6);
          ctx.fillStyle = i === 1 ? '#FEF08A' : '#86EFAC';
          ctx.fillRect(Math.round(lx), ly - 2, lw, 4);
        }
      }
      ctx.restore();
    }

    // Chunky 16-bit 3D extruded arcade countdown typography (no blocking box behind it!)
    ctx.scale(scale, scale);
    const fontSize = isGo ? 58 : 56;
    ctx.font = `italic 900 ${fontSize}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'miter';

    // Hard 3D extruded dark-espresso shadow block
    ctx.fillStyle = P.ink;
    ctx.fillText(text, 4, 6);
    ctx.fillText(text, 2, 4);

    // Thick dark pixel outline
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 9;
    ctx.strokeText(text, 0, 0);

    // Vibrant vertical arcade gradient fill
    const grad = ctx.createLinearGradient(0, -fontSize * 0.45, 0, fontSize * 0.45);
    grad.addColorStop(0, palette.top);
    grad.addColorStop(1, palette.bot);
    ctx.fillStyle = grad;
    ctx.fillText(text, 0, 0);

    // Bright top rim gleam
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.strokeText(text, -1, -1.5);

    ctx.restore();
  }

  renderHeartMeter(ui, runner, x, y) {
    const ctx = ui.ctx;
    const maxHp = runner.maxHp || 3;
    const hp = Math.max(0, runner.hp ?? maxHp);
    const hurt = (runner.hpHurtFlash || 0) > 0;
    const shakeX = hurt ? Math.round(Math.sin(this.animTime * 65) * 3) : 0;

    const pillW = 86;
    const pillH = 28;
    ui.drawPixelPanel(x + shakeX, y, pillW, pillH, {
      fill: hurt ? P.redDark : P.cream,
      shadow: 2,
      variant: hurt ? 'solid' : 'dialog',
    });

    const fullImg = assetLoader.getImage('px_heart_full');
    const emptyImg = assetLoader.getImage('px_heart_empty');
    const hs = 20;
    const gap = 4;
    const startX = Math.round(x + shakeX + (pillW - (maxHp * hs + (maxHp - 1) * gap)) / 2);
    const startY = Math.round(y + (pillH - hs) / 2);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    for (let i = 0; i < maxHp; i++) {
      const hx = startX + i * (hs + gap);
      const img = i < hp ? fullImg : emptyImg;
      if (img) {
        ctx.drawImage(img, hx, startY, hs, hs);
      } else {
        ctx.fillStyle = i < hp ? P.red : P.inkMuted;
        ctx.font = '15px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(i < hp ? '♥' : '♡', hx + hs / 2, startY + hs / 2);
      }
    }
    ctx.restore();
  }

  renderActiveScreenEffects(ui, runner) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;

    // 0. Brief red damage border flash when losing a heart
    if (runner.hpHurtFlash > 0) {
      const a = Math.min(1, runner.hpHurtFlash / 0.55) * 0.58;
      ctx.save();
      ctx.strokeStyle = `rgba(220, 38, 38, ${a})`;
      ctx.lineWidth = 14;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.restore();
    }

    // 0B. Black Hole purple gravitational pull edge vignette
    if (runner.blackHolePull > 0.08) {
      const a = Math.min(0.62, runner.blackHolePull * 0.65) * (0.8 + 0.2 * Math.sin(this.animTime * 11));
      ctx.save();
      ctx.strokeStyle = `rgba(147, 51, 234, ${a})`;
      ctx.lineWidth = 12;
      ctx.strokeRect(4, 4, w - 8, h - 8);
      ctx.restore();
    }

    // 1. Poison Mushroom swirling toxic vignette (reverse controls!)
    if (runner.effects.poison) {
      const ef = runner.effects.poison;
      const fade = ef.timer < 0.5 ? ef.timer / 0.5 : 1;
      const pulse = 0.78 + 0.22 * Math.sin(this.animTime * 9);
      const pvImg = assetLoader.getImage('ui_poison_vignette');
      ctx.save();
      ctx.globalAlpha = fade * pulse * 0.92;
      if (pvImg) {
        ctx.drawImage(pvImg, 0, 0, w, h);
      } else {
        ctx.strokeStyle = '#A855F7';
        ctx.lineWidth = 18;
        ctx.strokeRect(0, 0, w, h);
      }
      ctx.restore();
    }

    // 2. Ice Drift frosted screen frame (slippery turning inertia!)
    if (runner.effects.ice) {
      const ef = runner.effects.ice;
      const fade = ef.timer < 0.5 ? ef.timer / 0.5 : 1;
      const pulse = 0.76 + 0.24 * Math.sin(this.animTime * 6);
      const iceImg = assetLoader.getImage('ui_ice_vignette');
      ctx.save();
      ctx.globalAlpha = fade * pulse * 0.94;
      if (iceImg) {
        ctx.drawImage(iceImg, 0, 0, w, h);
      } else {
        const borderGrad = ctx.createLinearGradient(0, 0, w, h);
        borderGrad.addColorStop(0, 'rgba(56, 189, 248, 0.75)');
        borderGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.55)');
        borderGrad.addColorStop(1, 'rgba(14, 165, 233, 0.75)');
        ctx.strokeStyle = borderGrad;
        ctx.lineWidth = 14;
        ctx.strokeRect(4, 4, w - 8, h - 8);
      }
      ctx.restore();
    }

    // 3. Chili Boost fiery side speed lines
    if (runner.effects.chili) {
      const ef = runner.effects.chili;
      const fade = ef.timer < 0.4 ? ef.timer / 0.4 : 1;
      ctx.save();
      ctx.globalAlpha = fade * 0.65;
      ctx.strokeStyle = '#FB923C';
      ctx.lineWidth = 3;
      for (let i = 0; i < 10; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const x = side > 0 ? 10 + (i * 5) % 24 : w - 10 - (i * 5) % 24;
        const y = ((this.animTime * 900 + i * 117) % (h + 120)) - 60;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 64);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Radar Pulse brief expanding cyan scan ring
    if (runner.radarPulseTimer > 1.2) {
      const u = (1.85 - runner.radarPulseTimer) / 0.65;
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - u) * 0.75;
      ctx.strokeStyle = '#22D3EE';
      ctx.lineWidth = 6 * (1 - u) + 1.5;
      ctx.beginPath();
      ctx.arc(w / 2, h * 0.5, 24 + u * Math.max(w, h) * 0.65, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Squid Ink Splatters covering screen & slowly dripping down!
    if (runner.effects.ink) {
      const ef = runner.effects.ink;
      const elapsed = ef.maxTimer - ef.timer;
      const dripFactor = ef.timer < 0.95 ? (1 - ef.timer / 0.95) : 0;
      const alpha = ef.timer < 0.8 ? (ef.timer / 0.8) : 1;
      const inkImg = assetLoader.getImage('ui_splat_ink');

      ctx.save();
      for (const b of ef.blobs) {
        const localT = elapsed - b.delay;
        if (localT < 0) continue;
        const slam = Math.min(1, localT / 0.14);
        const popScale = 1.45 - 0.45 * (1 - Math.pow(1 - slam, 3));
        const bx = b.nx * w;
        const by = b.ny * h + dripFactor * dripFactor * 125;
        const sz = Math.min(w, h) * b.scale * popScale;

        ctx.save();
        ctx.globalAlpha = alpha * 0.94;
        ctx.translate(bx, by);
        ctx.rotate(b.rot);
        if (inkImg) {
          ctx.drawImage(inkImg, -sz / 2, -sz / 2, sz, sz);
        } else {
          ctx.fillStyle = '#3B0764';
          ctx.beginPath();
          ctx.arc(0, 0, sz * 0.36, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      ctx.restore();
    }
  }

  renderMysteryStatusAndRoulette(ui, runner, topY) {
    const ctx = ui.ctx;
    const w = ui.width;

    // Compact live status badges on top-right under level pill (pure crisp text, zero broken emojis)
    const badges = [];
    if (runner.shieldActive) {
      badges.push({ label: '护盾', bg: 'rgba(6, 78, 59, 0.86)', border: '#FACC15', color: '#FEF08A' });
    }
    if (runner.doubleCoinsActive) {
      badges.push({ label: '金币×2', bg: 'rgba(66, 32, 6, 0.86)', border: '#FACC15', color: '#FEF08A' });
    }
    if (runner.radarPulseTimer > 0) {
      badges.push({ label: `透视 ${runner.radarPulseTimer.toFixed(1)}s`, bg: 'rgba(8, 51, 68, 0.88)', border: '#22D3EE', color: '#CFFAFE' });
    }
    if (runner.effects.poison) {
      badges.push({ label: `反转 ${runner.effects.poison.timer.toFixed(1)}s`, bg: 'rgba(88, 28, 135, 0.9)', border: '#E879F9', color: '#FDF4FF' });
    }
    if (runner.effects.ice) {
      badges.push({ label: `冰冻 ${runner.effects.ice.timer.toFixed(1)}s`, bg: 'rgba(12, 74, 110, 0.9)', border: '#38BDF8', color: '#E0F2FE' });
    }
    if (runner.effects.chili) {
      badges.push({ label: `暴走 ${runner.effects.chili.timer.toFixed(1)}s`, bg: 'rgba(127, 29, 29, 0.9)', border: '#FB7185', color: '#FFE4E6' });
    }
    if (runner.blackHolePull > 0.14) {
      badges.push({ label: '黑洞引力拉扯', bg: 'rgba(88, 28, 135, 0.92)', border: '#C084FC', color: '#F3E8FF' });
    }

    if (badges.length > 0) {
      let bx = w - 12;
      const by = topY + 42;
      ctx.save();
      ctx.font = '700 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const b of badges) {
        const bw = Math.max(66, ctx.measureText(b.label).width + 18);
        bx -= bw;
        ui.fillRoundRect(bx, by, bw, 22, 11, b.bg);
        ui.strokeRoundRect(bx, by, bw, 22, 11, b.border, 1.2);
        ctx.fillStyle = b.color;
        ctx.fillText(b.label, bx + bw / 2, by + 11);
        bx -= 6;
      }
      ctx.restore();
    }

    // Mario-Kart-style rapid item roulette modal (WORLD PAUSED while rolling & locking result!)
    if (runner.roulette) {
      const r = runner.roulette;
      const ev = MYSTERY_EVENTS[r.displayIdx % MYSTERY_EVENTS.length];
      const h = ui.height;
      const locked = Boolean(r.locked);
      const flash = locked || Math.sin(r.elapsed * 32) > 0;

      ctx.save();
      // World-paused translucent freeze scrim
      ctx.fillStyle = 'rgba(42, 26, 16, 0.42)';
      ctx.fillRect(0, 0, w, h);

      const cardW = 224;
      const cardH = 166;
      const cx = (w - cardW) / 2;
      const cy = Math.max(topY + 86, h * 0.34);

      ui.drawPixelPanel(cx, cy, cardW, cardH, {
        fill: locked ? P.goldLight : P.cream,
        accent: locked ? (ev.kind === 'penalty' ? P.red : P.green) : P.gold,
        shadow: 6,
        variant: locked ? 'gold' : 'ornate',
      });

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = locked ? (ev.kind === 'penalty' ? P.redDark : P.greenDark) : P.woodLight;
      ctx.font = '900 13.5px sans-serif';
      ctx.fillText(locked ? `命中：${ev.name}` : '命运事件抽取中 · 已暂停', w / 2, cy + 24);

      const boxS = 78;
      const bx = (w - boxS) / 2;
      const by = cy + 44;
      const evImg = ev.iconKey ? assetLoader.getImage(ev.iconKey) : null;
      ui.drawPixelIconBox(bx, by, boxS, {
        selected: flash,
        img: evImg,
        emoji: ev.icon,
        bg: flash ? P.goldLight : P.creamAlt,
        pad: 9,
      });

      ctx.fillStyle = P.ink;
      ctx.font = '800 12px sans-serif';
      ctx.fillText(locked ? ev.desc : ev.shortName, w / 2, cy + cardH - 22);
      ctx.restore();
      return;
    }

    // Pop-in Event Notification Banner once roulette settles (or item used)
    if (runner.eventBanner) {
      this.renderEventBanner(ui, runner, topY);
    }
  }

  renderModeAndBountyBadges(ui, runner, topY) {
    const ctx = ui.ctx;
    const w = ui.width;

    // Mode pill on top-right during PREVIEW so player knows it's 接力赛 / 冒险 / 黑洞来了 / 超级大图
    const modeMeta = LEVEL_MODES[runner.level.mode];
    if (runner.state === GAME_STATES.PREVIEW && modeMeta && modeMeta.label) {
      const badgeText = runner.level.mode === 'mega'
        ? `${modeMeta.label} ${(runner.level.mapScale || 2).toFixed(1)}×`
        : modeMeta.label;
      ctx.save();
      ctx.font = '900 11.5px sans-serif';
      const mw = Math.max(60, Math.ceil(ctx.measureText(badgeText).width) + 18);
      const mx = w - mw - 12;
      const my = topY + 42;
      ctx.fillStyle = modeMeta.bg;
      ctx.fillRect(mx, my, mw, 24);
      ctx.strokeStyle = P.ink;
      ctx.lineWidth = 2;
      ctx.strokeRect(mx, my, mw, 24);
      ctx.fillStyle = modeMeta.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(badgeText, mx + mw / 2, my + 12.5);
      ctx.restore();
    }

    // Persistent Star-Gated Temporary Jackpot Bounty Banner once drawn!
    if (runner.pendingBounty) {
      const b = runner.pendingBounty;
      const starReq = '★'.repeat(b.requiredStars);
      const label = `暂存大奖：${b.shortName}  [需${starReq}通关]`;
      ctx.save();
      ctx.font = '900 11px sans-serif';
      const tw = ctx.measureText(label).width;
      const bw = Math.min(w - 20, Math.max(232, Math.ceil(tw) + 52));
      const bh = 30;
      const bx = (w - bw) / 2;
      const by = topY + 74;

      ui.drawPixelPanel(bx, by, bw, bh, {
        fill: P.goldLight,
        accent: P.gold,
        shadow: 2,
        variant: 'gold',
      });
      const icImg = b.iconKey ? assetLoader.getImage(b.iconKey) : null;
      if (icImg) {
        ctx.drawImage(icImg, Math.round(bx + 10), Math.round(by + 5), 20, 20);
      }
      ctx.fillStyle = P.ink;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, bx + (icImg ? 35 : 14), by + bh / 2 + 0.5, bw - 48);
      ctx.restore();
    }
  }

  renderEventBanner(ui, runner, topY) {
    const ctx = ui.ctx;
    const w = ui.width;
    const b = runner.eventBanner;
    if (!b) return;
    const elapsed = b.maxTimer - b.timer;
    const pop = Math.min(1, elapsed / 0.16);
    const scale = 1.25 - 0.25 * (1 - Math.pow(1 - pop, 3));
    const alpha = b.timer < 0.35 ? Math.max(0, b.timer / 0.35) : 1;

    const bw = Math.min(308, w - 28);
    const bh = 58;
    const bx = (w - bw) / 2;
    const by = topY + (runner.pendingBounty ? 108 : 74);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(w / 2, by + bh / 2);
    ctx.scale(scale, scale);
    ctx.translate(-w / 2, -(by + bh / 2));

    ui.drawPixelPanel(bx, by, bw, bh, { fill: P.cream, accent: b.accent, shadow: 4 });

    const iconImg = b.iconKey ? assetLoader.getImage(b.iconKey) : null;
    ui.drawPixelIconBox(bx + 8, by + 7, 44, {
      selected: true,
      img: iconImg,
      emoji: b.icon,
      bg: P.creamAlt,
      pad: 5,
    });

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = P.ink;
    ctx.font = '900 14px sans-serif';
    ctx.fillText(b.title, bx + 60, by + 21, bw - 70);
    ctx.fillStyle = P.inkSoft;
    ctx.font = '700 11px sans-serif';
    ctx.fillText(b.subtitle, bx + 60, by + 41, bw - 70);
    ctx.restore();
  }

  renderPreviewFloatingControls(ui, runner, actions, safeBot) {
    const w = ui.width;
    const h = ui.height;
    const items = storage.state.items;
    const pad = 14;
    const gap = 8;
    const totalW = Math.min(344, w - pad * 2);
    const startX = (w - totalW) / 2;
    const colW = (totalW - gap * 2) / 3;
    const launchY = h - safeBot - 60;
    const itemY = launchY - 56;

    ui.drawButton({
      id: 'pre_ghost',
      x: startX,
      y: itemY,
      w: colW,
      h: 44,
      label: `虚影(${items.ghostGuide || 0})`,
      sublabel: runner.equippedGhostGuide ? '已装备' : '',
      bg: runner.equippedGhostGuide ? P.blue : P.cream,
      textColor: runner.equippedGhostGuide ? '#FFFFFF' : P.ink,
      fontSize: 12.5,
      disabled: !runner.equippedGhostGuide && (items.ghostGuide || 0) <= 0,
      onClick: () => actions.onToggleItem('ghostGuide'),
    });

    ui.drawButton({
      id: 'pre_wide',
      x: startX + colW + gap,
      y: itemY,
      w: colW,
      h: 44,
      label: `宽轮(${items.wideWheel || 0})`,
      sublabel: runner.equippedWideWheel ? '已装备' : '',
      bg: runner.equippedWideWheel ? P.green : P.cream,
      textColor: runner.equippedWideWheel ? '#FFFFFF' : P.ink,
      fontSize: 12.5,
      disabled: !runner.equippedWideWheel && (items.wideWheel || 0) <= 0,
      onClick: () => actions.onToggleItem('wideWheel'),
    });

    ui.drawButton({
      id: 'pre_shield',
      x: startX + (colW + gap) * 2,
      y: itemY,
      w: colW,
      h: 44,
      label: `护盾(${items.shield || 0})`,
      sublabel: runner.equippedShield ? '已装备' : '',
      bg: runner.equippedShield ? P.orange : P.cream,
      textColor: runner.equippedShield ? '#FFFFFF' : P.ink,
      fontSize: 12.5,
      disabled: !runner.equippedShield && (items.shield || 0) <= 0,
      onClick: () => actions.onToggleItem('shield'),
    });

    ui.drawButton({
      id: 'pre_launch',
      x: startX,
      y: launchY,
      w: totalW,
      h: 52,
      label: '立即发车',
      bg: '#F97316',
      bgEnd: '#C2410C',
      border: '#FED7AA',
      glow: true,
      fontSize: 17.5,
      onClick: () => actions.onLaunchNow(),
    });
  }

  renderPlayingFloatingControls(ui, runner, actions, safeBot) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;

    // Translucent live finger feedback ring (purple when Poison reversed, cyan-ice when Ice Drift!)
    if (runner.state === GAME_STATES.PLAYING && runner.controller.isDragging && runner.controller.touchPos) {
      const { x: tx, y: ty } = runner.controller.touchPos;
      const sv = runner.controller.swipeVisual;
      const isPoison = runner.isPoisonActive();
      const isIce = runner.isIceDriftActive();
      const ringColor = isPoison ? '#E879F9' : (isIce ? '#7DD3FC' : '#38BDF8');

      ctx.save();
      ctx.beginPath();
      ctx.arc(tx, ty, 26, 0, Math.PI * 2);
      ctx.fillStyle = isPoison ? 'rgba(168, 85, 247, 0.22)' : 'rgba(56, 189, 248, 0.16)';
      ctx.fill();
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      if (Math.abs(sv) > 0.08) {
        ctx.fillStyle = ringColor;
        ctx.font = '800 16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sv < 0 ? '◀' : '▶', tx + (sv < 0 ? -38 : 38), ty);
      }
      ctx.restore();
    }

    const pad = 12;
    const gap = 8;
    const barY = h - safeBot - 44;

    // Compact tactical item pills (Radar Pulse + Shield) right above bottom bar on left/right edges
    const itemRowY = barY - 42;
    const radars = storage.state.items.radarPulse || 0;
    const shields = storage.state.items.shield || 0;
    const pillW = Math.min(118, (w - pad * 2 - gap) / 2);

    ui.drawButton({
      id: 'play_radar',
      x: pad,
      y: itemRowY,
      w: pillW,
      h: 34,
      label: runner.radarPulseTimer > 0 ? `显形 ${runner.radarPulseTimer.toFixed(1)}s` : `透视(${radars})`,
      bg: runner.radarPulseTimer > 0 ? P.sky : P.cream,
      textColor: runner.radarPulseTimer > 0 ? '#FFFFFF' : P.ink,
      fontSize: 12,
      disabled: runner.radarPulseTimer > 0 || radars <= 0 || runner.state !== GAME_STATES.PLAYING,
      onClick: () => actions.onRadarPulse(),
    });

    ui.drawButton({
      id: 'play_shield',
      x: w - pad - pillW,
      y: itemRowY,
      w: pillW,
      h: 34,
      label: runner.shieldActive ? '护盾生效中' : `护盾(${shields})`,
      bg: runner.shieldActive ? P.green : P.orange,
      textColor: '#FFFFFF',
      fontSize: 12,
      disabled: runner.shieldActive || shields <= 0 || runner.state !== GAME_STATES.PLAYING,
      onClick: () => actions.onActivateShield(),
    });

    // Bottom 4-pill floating retro action bar (Thumb Anatomy: destructive Restart tucked on far-left cold slot;
    // primary Finish CTA anchored on rightmost golden thumb hot slot!)
    const totalBarW = w - pad * 2 - gap * 3;
    const restartW = Math.round(totalBarW * 0.19);
    const finishW = Math.round(totalBarW * 0.29);
    const midW = Math.floor((totalBarW - restartW - finishW) / 2);
    const freePeekLeft = Math.max(0, (runner.level.difficulty.peekLimit || 0) - runner.peeksUsed);
    const drones = storage.state.items.drone || 0;

    ui.drawButton({
      id: 'play_restart',
      x: pad,
      y: barY,
      w: restartW,
      h: 36,
      label: '重开',
      bg: P.creamAlt,
      textColor: P.ink,
      fontSize: 11.5,
      onClick: () => actions.onRestart(),
    });

    ui.drawButton({
      id: 'play_drone',
      x: pad + restartW + gap,
      y: barY,
      w: midW,
      h: 36,
      label: `无人机(${drones})`,
      bg: P.sky,
      fontSize: 11.5,
      disabled: drones <= 0 || runner.state !== GAME_STATES.PLAYING,
      onClick: () => actions.onDronePeek(),
    });

    ui.drawButton({
      id: 'play_peek',
      x: pad + restartW + midW + gap * 2,
      y: barY,
      w: midW,
      h: 36,
      label: `偷看(${freePeekLeft})`,
      bg: P.cream,
      textColor: P.ink,
      fontSize: 11.5,
      disabled: freePeekLeft <= 0 || runner.state !== GAME_STATES.PLAYING,
      onClick: () => actions.onFreePeek(),
    });

    ui.drawButton({
      id: 'play_finish',
      x: w - pad - finishW,
      y: barY - 2,
      w: finishW,
      h: 40,
      label: '结束打分',
      bg: P.green,
      bgEnd: P.greenDark,
      glow: true,
      fontSize: 12.5,
      disabled: runner.state !== GAME_STATES.PLAYING,
      onClick: () => actions.onFinishNow(),
    });
  }
}
