import { GAME_STATES } from '../config/game-config';
import { getTrailById, getVfxById } from '../config/assets-catalog';
import { MYSTERY_EVENTS } from '../config/mystery-events';
import { assetLoader } from '../core/asset-loader';
import { storage } from '../core/storage';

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

    // === 1. MINIMALIST TOP FLOATING HUD ===
    ui.drawButton({
      id: 'hud_home',
      x: 12,
      y: topY,
      w: 58,
      h: 32,
      r: 16,
      label: '首页',
      bg: 'rgba(15, 23, 42, 0.72)',
      border: 'rgba(148, 163, 184, 0.35)',
      fontSize: 13,
      onClick: () => actions.onBackHome(),
    });

    const lvlPillW = Math.min(182, w - 165);
    const lvlPillX = 78;
    ui.fillRoundRect(lvlPillX, topY, lvlPillW, 32, 16, 'rgba(15, 23, 42, 0.72)');
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`第${runner.level.levelId}关 · ${runner.level.name}`, lvlPillX + lvlPillW / 2, topY + 16);

    // Phase banner / Progress bar
    if (runner.state === GAME_STATES.PREVIEW) {
      const remain = Math.max(0, runner.level.difficulty.previewTime - runner.stateTime);
      ui.fillRoundRect(w / 2 - 108, topY + 42, 216, 30, 15, 'rgba(14, 116, 144, 0.88)');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 13px sans-serif';
      ctx.fillText(`👀 记住路线与❓箱 · ${remain.toFixed(1)}s`, w / 2, topY + 57);
    } else if (runner.state === GAME_STATES.PLAYING) {
      const pct = runner.getProgressPercent();
      const barW = 152;
      const bx = (w - barW) / 2;
      const by = topY + 44;
      ui.fillRoundRect(bx, by, barW, 16, 8, 'rgba(15, 23, 42, 0.72)');
      ui.fillRoundRect(bx + 2, by + 2, (barW - 4) * (pct / 100), 12, 6, '#38BDF8');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 10.5px sans-serif';
      ctx.fillText(`进度 ${pct}%`, w / 2, by + 8);

      // Active buff/debuff badges & Mario-Kart roulette / event banner
      this.renderMysteryStatusAndRoulette(ui, runner, topY);
    } else if (runner.state === GAME_STATES.TRANSITION_OUT) {
      ui.fillRoundRect(w / 2 - 74, topY + 42, 148, 30, 15, 'rgba(249, 115, 22, 0.9)');
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 13px sans-serif';
      ctx.fillText('🚁 航拍升空验收中...', w / 2, topY + 57);
    }

    // Active trial trail/vfx subtle badge (left side)
    if ((runner.activeTrailInfo.isTrial || (runner.activeVfxInfo && runner.activeVfxInfo.isTrial)) && runner.state !== GAME_STATES.RESULT) {
      const label = runner.activeTrailInfo.isTrial
        ? getTrailById(runner.activeTrailInfo.trailId).name
        : getVfxById(runner.activeVfxInfo.vfxId).name;
      ui.fillRoundRect(12, topY + 42, 108, 22, 11, 'rgba(88, 28, 135, 0.82)');
      ui.strokeRoundRect(12, topY + 42, 108, 22, 11, '#F472B6', 1);
      ctx.fillStyle = '#FDE68A';
      ctx.font = '700 10px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`✨ ${label}`, 19, topY + 53);
    }

    // === 2. FULLSCREEN SWIPE FEEDBACK & COMPACT FLOATING CONTROLS ===
    if (runner.state === GAME_STATES.PREVIEW) {
      this.renderPreviewFloatingControls(ui, runner, actions, safeBot);
    } else if (runner.state === GAME_STATES.PLAYING || runner.state === GAME_STATES.TRANSITION_IN) {
      this.renderPlayingFloatingControls(ui, runner, actions, safeBot);
    }
  }

  renderActiveScreenEffects(ui, runner) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;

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

    // Compact live status badges on top-right under level pill
    const badges = [];
    if (runner.shieldActive) {
      badges.push({ label: '🛡️ 护盾', bg: 'rgba(6, 78, 59, 0.86)', border: '#FACC15', color: '#FEF08A' });
    }
    if (runner.doubleCoinsActive) {
      badges.push({ label: '💎 金币×2', bg: 'rgba(66, 32, 6, 0.86)', border: '#FACC15', color: '#FEF08A' });
    }
    if (runner.radarPulseTimer > 0) {
      badges.push({ label: `⚡ 透视 ${runner.radarPulseTimer.toFixed(1)}s`, bg: 'rgba(8, 51, 68, 0.88)', border: '#22D3EE', color: '#CFFAFE' });
    }
    if (runner.effects.poison) {
      badges.push({ label: `🍄 反转 ${runner.effects.poison.timer.toFixed(1)}s`, bg: 'rgba(88, 28, 135, 0.9)', border: '#E879F9', color: '#FDF4FF' });
    }
    if (runner.effects.ice) {
      badges.push({ label: `🧊 冰冻 ${runner.effects.ice.timer.toFixed(1)}s`, bg: 'rgba(12, 74, 110, 0.9)', border: '#38BDF8', color: '#E0F2FE' });
    }
    if (runner.effects.chili) {
      badges.push({ label: `🌶️ 暴走 ${runner.effects.chili.timer.toFixed(1)}s`, bg: 'rgba(127, 29, 29, 0.9)', border: '#FB7185', color: '#FFE4E6' });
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

    // Mario-Kart-style rapid item roulette box when colliding with a "?" Mystery Box!
    if (runner.roulette) {
      const r = runner.roulette;
      const ev = MYSTERY_EVENTS[r.displayIdx % MYSTERY_EVENTS.length];
      const boxS = 72;
      const bx = (w - boxS) / 2;
      const by = topY + 74;
      const flash = Math.sin(r.elapsed * 32) > 0;

      ctx.save();
      ui.fillRoundRect(bx - 4, by - 4, boxS + 8, boxS + 8, 20, flash ? 'rgba(250, 204, 21, 0.32)' : 'rgba(56, 189, 248, 0.28)');
      ui.fillRoundRect(bx, by, boxS, boxS, 16, 'rgba(15, 23, 42, 0.94)');
      ui.strokeRoundRect(bx, by, boxS, boxS, 16, flash ? '#FACC15' : '#38BDF8', 2.4);

      const evImg = ev.iconKey ? assetLoader.getImage(ev.iconKey) : null;
      if (evImg) {
        ctx.save();
        ui.roundRectPath(bx + 10, by + 10, boxS - 20, boxS - 20, 10);
        ctx.clip();
        ctx.drawImage(evImg, bx + 10, by + 10, boxS - 20, boxS - 20);
        ctx.restore();
      } else {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '34px sans-serif';
        ctx.fillText(ev.icon, w / 2, by + boxS / 2);
      }

      ui.fillRoundRect(w / 2 - 48, by + boxS + 6, 96, 20, 10, 'rgba(15, 23, 42, 0.85)');
      ctx.fillStyle = '#FEF08A';
      ctx.font = '800 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('❓ 随机抽取中', w / 2, by + boxS + 16);
      ctx.restore();
      return;
    }

    // Pop-in Event Notification Banner once roulette settles (or item used)
    if (runner.eventBanner) {
      const b = runner.eventBanner;
      const elapsed = b.maxTimer - b.timer;
      const pop = Math.min(1, elapsed / 0.16);
      const scale = 1.25 - 0.25 * (1 - Math.pow(1 - pop, 3));
      const alpha = b.timer < 0.35 ? Math.max(0, b.timer / 0.35) : 1;

      const bw = Math.min(296, w - 36);
      const bh = 58;
      const bx = (w - bw) / 2;
      const by = topY + 74;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(w / 2, by + bh / 2);
      ctx.scale(scale, scale);
      ctx.translate(-w / 2, -(by + bh / 2));

      ui.fillRoundRect(bx, by, bw, bh, 16, b.bg);
      ui.strokeRoundRect(bx, by, bw, bh, 16, b.accent, 2);

      const iconImg = b.iconKey ? assetLoader.getImage(b.iconKey) : null;
      if (iconImg) {
        ctx.save();
        ui.roundRectPath(bx + 10, by + 9, 40, 40, 10);
        ctx.clip();
        ctx.drawImage(iconImg, bx + 10, by + 9, 40, 40);
        ctx.restore();
      } else {
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = '26px sans-serif';
        ctx.fillText(b.icon, bx + 30, by + bh / 2);
      }

      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '800 15px sans-serif';
      ctx.fillText(b.title, bx + 60, by + 21);
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '600 11.5px sans-serif';
      ctx.fillText(b.subtitle, bx + 60, by + 41);
      ctx.restore();
    }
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
      h: 46,
      r: 13,
      label: `👻 虚影(${items.ghostGuide || 0})`,
      sublabel: runner.equippedGhostGuide ? '已装备' : '战前可选',
      bg: runner.equippedGhostGuide ? 'rgba(91, 33, 182, 0.92)' : 'rgba(15, 23, 42, 0.78)',
      border: runner.equippedGhostGuide ? '#C4B5FD' : 'rgba(148,163,184,0.38)',
      fontSize: 11.5,
      disabled: !runner.equippedGhostGuide && (items.ghostGuide || 0) <= 0,
      onClick: () => actions.onToggleItem('ghostGuide'),
    });

    ui.drawButton({
      id: 'pre_wide',
      x: startX + colW + gap,
      y: itemY,
      w: colW,
      h: 46,
      r: 13,
      label: `🛞 宽轮(${items.wideWheel || 0})`,
      sublabel: runner.equippedWideWheel ? '已装备' : '战前可选',
      bg: runner.equippedWideWheel ? 'rgba(6, 95, 70, 0.92)' : 'rgba(15, 23, 42, 0.78)',
      border: runner.equippedWideWheel ? '#6EE7B7' : 'rgba(148,163,184,0.38)',
      fontSize: 11.5,
      disabled: !runner.equippedWideWheel && (items.wideWheel || 0) <= 0,
      onClick: () => actions.onToggleItem('wideWheel'),
    });

    ui.drawButton({
      id: 'pre_shield',
      x: startX + (colW + gap) * 2,
      y: itemY,
      w: colW,
      h: 46,
      r: 13,
      label: `🛡️ 护盾(${items.shield || 0})`,
      sublabel: runner.equippedShield ? '防惩罚×1' : '挡1次坑',
      bg: runner.equippedShield ? 'rgba(161, 98, 7, 0.92)' : 'rgba(15, 23, 42, 0.78)',
      border: runner.equippedShield ? '#FEF08A' : 'rgba(250, 204, 21, 0.42)',
      fontSize: 11.5,
      disabled: !runner.equippedShield && (items.shield || 0) <= 0,
      onClick: () => actions.onToggleItem('shield'),
    });

    ui.drawButton({
      id: 'pre_launch',
      x: startX,
      y: launchY,
      w: totalW,
      h: 52,
      r: 18,
      label: '🚀 记好了，马上发车！',
      bg: '#F97316',
      bgEnd: '#EA580C',
      border: '#FED7AA',
      glow: 'rgba(249,115,22,0.55)',
      fontSize: 17,
      onClick: () => actions.onLaunchNow(),
    });
  }

  renderPlayingFloatingControls(ui, runner, actions, safeBot) {
    const ctx = ui.ctx;
    const w = ui.width;
    const h = ui.height;

    // Gentle fading hint during first 3.2s of driving
    if (runner.state === GAME_STATES.PLAYING && runner.stateTime < 3.2) {
      const alpha = runner.stateTime > 2.4 ? (3.2 - runner.stateTime) / 0.8 : 0.88;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ui.fillRoundRect(w / 2 - 124, h - safeBot - 134, 248, 28, 14, 'rgba(15, 23, 42, 0.65)');
      ctx.fillStyle = '#F8FAFC';
      ctx.font = '600 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('◀ 任意处左右滑转向 · 撞❓箱赌运气 ▶', w / 2, h - safeBot - 120);
      ctx.restore();
    }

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
      r: 17,
      label: runner.radarPulseTimer > 0 ? `⚡ 显形 ${runner.radarPulseTimer.toFixed(1)}s` : `⚡ 透视(${radars})`,
      bg: runner.radarPulseTimer > 0 ? 'rgba(8, 145, 178, 0.9)' : 'rgba(14, 116, 144, 0.80)',
      border: 'rgba(34, 211, 238, 0.8)',
      fontSize: 11,
      disabled: runner.radarPulseTimer > 0 || radars <= 0 || runner.state !== GAME_STATES.PLAYING,
      onClick: () => actions.onRadarPulse(),
    });

    ui.drawButton({
      id: 'play_shield',
      x: w - pad - pillW,
      y: itemRowY,
      w: pillW,
      h: 34,
      r: 17,
      label: runner.shieldActive ? '🛡️ 护盾生效中' : `🛡️ 护盾(${shields})`,
      bg: runner.shieldActive ? 'rgba(6, 95, 70, 0.90)' : 'rgba(133, 77, 14, 0.82)',
      border: runner.shieldActive ? '#6EE7B7' : 'rgba(250, 204, 21, 0.82)',
      fontSize: 11,
      disabled: runner.shieldActive || shields <= 0 || runner.state !== GAME_STATES.PLAYING,
      onClick: () => actions.onActivateShield(),
    });

    // Bottom 4-pill floating action bar
    const bw = (w - pad * 2 - gap * 3) / 4;
    const freePeekLeft = Math.max(0, (runner.level.difficulty.peekLimit || 0) - runner.peeksUsed);
    const drones = storage.state.items.drone || 0;

    ui.drawButton({
      id: 'play_drone',
      x: pad,
      y: barY,
      w: bw,
      h: 36,
      r: 18,
      label: `📡 无人机(${drones})`,
      bg: 'rgba(3, 105, 161, 0.82)',
      border: 'rgba(125, 211, 252, 0.7)',
      fontSize: 10.5,
      disabled: drones <= 0 || runner.state !== GAME_STATES.PLAYING,
      onClick: () => actions.onDronePeek(),
    });

    ui.drawButton({
      id: 'play_peek',
      x: pad + (bw + gap),
      y: barY,
      w: bw,
      h: 36,
      r: 18,
      label: `👁 偷看(${freePeekLeft})`,
      bg: 'rgba(15, 23, 42, 0.76)',
      border: 'rgba(148,163,184,0.45)',
      fontSize: 10.5,
      disabled: freePeekLeft <= 0 || runner.state !== GAME_STATES.PLAYING,
      onClick: () => actions.onFreePeek(),
    });

    ui.drawButton({
      id: 'play_finish',
      x: pad + (bw + gap) * 2,
      y: barY,
      w: bw,
      h: 36,
      r: 18,
      label: '🏁 结束打分',
      bg: 'rgba(4, 120, 87, 0.85)',
      border: 'rgba(110, 231, 183, 0.75)',
      fontSize: 10.5,
      disabled: runner.state !== GAME_STATES.PLAYING,
      onClick: () => actions.onFinishNow(),
    });

    ui.drawButton({
      id: 'play_restart',
      x: pad + (bw + gap) * 3,
      y: barY,
      w: bw,
      h: 36,
      r: 18,
      label: '↻ 重开',
      bg: 'rgba(30, 41, 59, 0.78)',
      border: 'rgba(148,163,184,0.4)',
      fontSize: 10.5,
      onClick: () => actions.onRestart(),
    });
  }
}
