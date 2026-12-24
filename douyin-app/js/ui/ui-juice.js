import { assetLoader } from '../core/asset-loader.js';
import { audioManager } from '../core/audio-manager.js';

/**
 * Reusable UI Juice Engine implementing docs/ui-juice-rules.md:
 *  1) Zeigarnik 90%–94% progress anchor + dual-speed CTA breathing light (1Hz / 2Hz)
 *  2) 0ms button press squish (-8% -> scale 0.92) & damped spring overshoot (1.05 -> 1.00)
 *  3) 50ms staggered quadratic Bezier coin flights -> <=150ms top-bar 1.2x impact pop,
 *     rolling coin counter & ascending-pitch 16-bit chiptune chime
 *  4) Thumb anatomy cold/hot zone debug overlay (bottom 15%–35% right-biased golden arc)
 */
export class UIJuiceEngine {
  constructor() {
    this.time = 0;
    this.buttons = new Map(); // id -> { scale, vel, pressed }
    this.coins = []; // flying Bezier coins
    this.bursts = []; // impact sparkle rings at top coin pill
    this.coinPillScale = 1;
    this.coinPillVel = 0;
    this.coinPillFlash = 0;
    this.displayCoins = 0;
    this.targetCoins = 0;
    this.coinPillAnchor = { x: 112, y: 66 };
    this.chimeCombo = 0;
    this.chimeResetTimer = 0;
  }

  setCoinsImmediate(value) {
    this.displayCoins = value;
    this.targetCoins = value;
  }

  setCoinPillAnchor(x, y) {
    this.coinPillAnchor.x = x;
    this.coinPillAnchor.y = y;
  }

  // --- 1. Zeigarnik 90%–94% Anchor Classifier ---
  static getZeigarnikState(pct01) {
    const p = Math.max(0, Math.min(1, pct01));
    const isReady = p >= 0.999;
    const isHot = !isReady && p >= 0.88 && p <= 0.96;
    return {
      pct: p,
      isHot,
      isReady,
      breatheHz: isHot ? 2.0 : (isReady ? 1.6 : 1.0),
      breatheAmp: isHot ? 0.036 : (isReady ? 0.028 : 0.018),
    };
  }

  // --- 2. 0ms Press Squish (-8%) & Spring Overshoot ---
  pressButton(id) {
    if (!id) return;
    let st = this.buttons.get(id);
    if (!st) {
      st = { scale: 1, vel: 0, pressed: false };
      this.buttons.set(id, st);
    }
    st.pressed = true;
    st.scale = 0.92; // Exact 0ms -8% compression
    st.vel = 0;
  }

  releaseButton(id, { bounce = true } = {}) {
    if (!id) return;
    const st = this.buttons.get(id);
    if (!st) return;
    st.pressed = false;
    if (bounce) {
      // Launch crisp damped overshoot (0.92 -> ~1.05 -> 1.00)
      st.scale = Math.min(st.scale, 0.92);
      st.vel = 2.95;
    }
  }

  releaseAllButtons() {
    for (const st of this.buttons.values()) {
      if (st.pressed) {
        st.pressed = false;
        st.vel = 2.6;
      }
    }
  }

  triggerTapBounce(id) {
    if (!id) return;
    let st = this.buttons.get(id);
    if (!st) {
      st = { scale: 1, vel: 0, pressed: false };
      this.buttons.set(id, st);
    }
    st.pressed = false;
    st.scale = 0.92; // Instant -8% squish at 0ms
    st.vel = 3.1; // Immediate spring rebound overshoot
  }

  getButtonScale(id, { breatheHz = 0, breatheAmp = 0.02 } = {}) {
    const st = this.buttons.get(id);
    const springScale = st ? st.scale : 1;
    if (!breatheHz || (st && st.pressed)) return springScale;
    const breathe = 1 + Math.sin(this.time * Math.PI * 2 * breatheHz) * breatheAmp;
    return springScale * breathe;
  }

  // --- 3. 50ms Staggered Bezier Coin Burst -> <=150ms Impact Pop + Ascending Chime ---
  spawnCoinBurst({
    fromX,
    fromY,
    toX = this.coinPillAnchor.x,
    toY = this.coinPillAnchor.y,
    amount = 120,
    count = 14,
    startDelay = 0.05, // Exact 50ms delay after 0ms button compression
    stagger = 0.018, // 18ms stagger across batch
    flightDuration = 0.145, // First coin impacts at ~195ms total (~145ms flight)
  }) {
    const safeCount = Math.max(4, Math.min(24, count));
    const perCoin = Math.floor(amount / safeCount);
    const remainder = amount - perCoin * safeCount;
    this.targetCoins += amount;
    this.chimeCombo = 0;
    this.chimeResetTimer = 0.9;

    const dx = toX - fromX;
    const dy = toY - fromY;
    for (let i = 0; i < safeCount; i++) {
      const side = (i % 2 === 0 ? 1 : -1) * (0.55 + Math.random() * 0.65);
      const spreadX = (Math.random() - 0.5) * 34;
      const spreadY = (Math.random() - 0.5) * 18;
      // Lateral Bezier arc control point for juicy sweeping trajectories
      const ctrlX = fromX + dx * (0.32 + Math.random() * 0.25) + side * (58 + Math.random() * 54);
      const ctrlY = fromY + dy * (0.38 + Math.random() * 0.22) + (Math.random() - 0.35) * 48;
      // First coin lands fast (~145ms flight) to nail the <=150ms impact beat; tail coins sweep smoothly
      const dur = flightDuration + i * 0.012 + Math.random() * 0.025;
      this.coins.push({
        p0x: fromX + spreadX,
        p0y: fromY + spreadY,
        cpx: ctrlX,
        cpy: ctrlY,
        p2x: toX,
        p2y: toY,
        delay: startDelay + i * stagger,
        elapsed: 0,
        duration: dur,
        value: perCoin + (i === safeCount - 1 ? remainder : 0),
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() > 0.5 ? 1 : -1) * (9 + Math.random() * 7),
        size: 18 + (i % 3) * 2,
        done: false,
      });
    }
  }

  onCoinImpact(coin) {
    this.displayCoins = Math.min(this.targetCoins, this.displayCoins + coin.value);
    // Exact 1.2x top coin icon scale pop on impact!
    this.coinPillScale = 1.2;
    this.coinPillVel = 0.4;
    this.coinPillFlash = 1.0;

    // Ascending pitch chime step
    audioManager.playCoinChime(this.chimeCombo);
    if (this.chimeCombo % 2 === 0) {
      audioManager.vibrateShort('light');
    }
    this.chimeCombo += 1;
    this.chimeResetTimer = 0.85;

    // Crisp pixel impact ring burst around coin pill icon
    this.bursts.push({
      x: coin.p2x,
      y: coin.p2y,
      elapsed: 0,
      duration: 0.24,
      maxR: 22 + Math.random() * 8,
    });
  }

  update(dt) {
    const step = Math.min(0.05, Math.max(0.001, dt));
    this.time += step;

    // 1. Update button spring physics (stiffness 520, damping 18)
    for (const [id, st] of this.buttons.entries()) {
      if (st.pressed) {
        st.scale += (0.92 - st.scale) * Math.min(1, step * 30);
        st.vel = 0;
        continue;
      }
      const force = (1 - st.scale) * 520 - st.vel * 18;
      st.vel += force * step;
      st.scale += st.vel * step;
      if (Math.abs(1 - st.scale) < 0.0015 && Math.abs(st.vel) < 0.015) {
        st.scale = 1;
        st.vel = 0;
        this.buttons.delete(id);
      }
    }

    // 2. Update top coin pill spring pop (1.2x -> 1.0x)
    if (Math.abs(this.coinPillScale - 1) > 0.001 || Math.abs(this.coinPillVel) > 0.01) {
      const f = (1 - this.coinPillScale) * 420 - this.coinPillVel * 20;
      this.coinPillVel += f * step;
      this.coinPillScale += this.coinPillVel * step;
      if (Math.abs(1 - this.coinPillScale) < 0.002 && Math.abs(this.coinPillVel) < 0.02) {
        this.coinPillScale = 1;
        this.coinPillVel = 0;
      }
    }
    if (this.coinPillFlash > 0) {
      this.coinPillFlash = Math.max(0, this.coinPillFlash - step * 4.5);
    }

    // 3. Update Bezier flying coins
    for (let i = this.coins.length - 1; i >= 0; i--) {
      const c = this.coins[i];
      if (c.delay > 0) {
        c.delay -= step;
        continue;
      }
      c.elapsed += step;
      c.rot += c.rotSpeed * step;
      if (c.elapsed >= c.duration) {
        c.done = true;
        this.onCoinImpact(c);
        this.coins.splice(i, 1);
      }
    }

    // Snap displayCoins cleanly once all coins arrived
    if (this.coins.length === 0 && this.displayCoins !== this.targetCoins) {
      const diff = this.targetCoins - this.displayCoins;
      if (Math.abs(diff) <= 2) {
        this.displayCoins = this.targetCoins;
      } else {
        this.displayCoins += Math.ceil(diff * Math.min(1, step * 18));
      }
    }

    // 4. Update impact bursts
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.elapsed += step;
      if (b.elapsed >= b.duration) {
        this.bursts.splice(i, 1);
      }
    }

    if (this.chimeResetTimer > 0) {
      this.chimeResetTimer = Math.max(0, this.chimeResetTimer - step);
      if (this.chimeResetTimer === 0) this.chimeCombo = 0;
    }
  }

  hasActiveAnimation() {
    return (
      this.buttons.size > 0 ||
      this.coins.length > 0 ||
      this.bursts.length > 0 ||
      Math.abs(this.coinPillScale - 1) > 0.002 ||
      this.coinPillFlash > 0 ||
      this.displayCoins !== this.targetCoins
    );
  }

  // Render animated top coin pill with 1.2x impact pop & golden flash
  drawJuicyCoinPill(ui, x, y, w, h) {
    const ctx = ui.ctx;
    const iconS = Math.min(20, h - 12);
    const ix = x + 9;
    const iy = y + (h - iconS) / 2;
    this.setCoinPillAnchor(ix + iconS / 2, iy + iconS / 2);

    ui.drawPixelPanel(x, y, w, h, {
      fill: this.coinPillFlash > 0.2 ? '#FEF3C7' : '#FFF8E7',
      accent: this.coinPillFlash > 0.2 ? '#F59E0B' : null,
      shadow: 2,
      variant: 'dialog',
    });

    const coinImg = assetLoader.getImage('px_coin');
    const sc = this.coinPillScale;
    ctx.save();
    ctx.translate(Math.round(ix + iconS / 2), Math.round(iy + iconS / 2));
    ctx.scale(sc, sc);
    ctx.imageSmoothingEnabled = false;
    if (coinImg) {
      ctx.drawImage(coinImg, -iconS / 2, -iconS / 2, iconS, iconS);
    } else {
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-iconS / 2 + 2, -iconS / 2 + 2, iconS - 4, iconS - 4);
    }
    ctx.restore();

    ctx.save();
    ctx.fillStyle = this.coinPillFlash > 0.35 ? '#B45309' : '#2A1A10';
    ctx.font = '900 14.5px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(this.displayCoins)}`, Math.round(ix + iconS + 7), y + h / 2 + 0.5);
    ctx.restore();
  }

  // Render flying Bezier coins & impact sparkles on top of all UI
  renderOverlay(ctx) {
    const coinImg = assetLoader.getImage('px_coin');

    // Impact golden sparkle rings
    for (const b of this.bursts) {
      const t = Math.min(1, b.elapsed / b.duration);
      const r = 6 + (b.maxR - 6) * (1 - Math.pow(1 - t, 2));
      const alpha = (1 - t) * 0.9;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = Math.max(1.5, 3.5 * (1 - t));
      ctx.beginPath();
      ctx.arc(b.x, b.y, r, 0, Math.PI * 2);
      ctx.stroke();

      // 4 crisp pixel sparks radiating outward
      ctx.fillStyle = '#FFFBEB';
      for (let k = 0; k < 4; k++) {
        const ang = (k * Math.PI) / 2 + t * 1.1;
        const sx = b.x + Math.cos(ang) * (r + 3);
        const sy = b.y + Math.sin(ang) * (r + 3);
        ctx.fillRect(Math.round(sx - 2), Math.round(sy - 2), 4, 4);
      }
      ctx.restore();
    }

    // Quadratic Bezier flying coins
    for (const c of this.coins) {
      if (c.delay > 0) continue;
      const tRaw = Math.min(1, c.elapsed / c.duration);
      // Fast ease-in-out acceleration toward target pill
      const t = tRaw < 0.35 ? tRaw * tRaw * 2.2 : 1 - Math.pow(1 - tRaw, 2.2);
      const u = 1 - t;
      const x = u * u * c.p0x + 2 * u * t * c.cpx + t * t * c.p2x;
      const y = u * u * c.p0y + 2 * u * t * c.cpy + t * t * c.p2y;
      // Pop-in from 0.65 -> 1.12 -> 0.88 on arrival
      const scale = tRaw < 0.2 ? 0.65 + (tRaw / 0.2) * 0.47 : 1.12 - (tRaw - 0.2) * 0.3;
      const s = c.size * scale;

      ctx.save();
      ctx.translate(x, y);
      // Soft golden motion trail halo
      ctx.fillStyle = 'rgba(250, 204, 21, 0.32)';
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.62, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(Math.max(0.38, Math.abs(Math.cos(c.rot))), 1);
      ctx.imageSmoothingEnabled = false;
      if (coinImg) {
        ctx.drawImage(coinImg, -s / 2, -s / 2, s, s);
      } else {
        ctx.fillStyle = '#FACC15';
        ctx.fillRect(-s / 2, -s / 2, s, s);
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(-s / 2, -s / 2, s, s);
      }
      ctx.restore();
    }
  }

  // Visual anatomy overlay showing Top-Left Cold Zone vs Bottom 15%–35% Right-Thumb Golden Arc
  static drawThumbZoneOverlay(ctx, w, h, safeTop = 44, safeBot = 16) {
    ctx.save();

    // 1. Top-Left Cold Zone (low-frequency / non-monetization controls)
    const coldH = 48;
    const coldW = Math.round(w * 0.56);
    ctx.fillStyle = 'rgba(59, 130, 246, 0.16)';
    ctx.fillRect(4, safeTop - 4, coldW, coldH);
    ctx.strokeStyle = 'rgba(37, 99, 235, 0.85)';
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 2;
    ctx.strokeRect(4, safeTop - 4, coldW, coldH);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(239, 246, 255, 0.92)';
    ctx.fillRect(6, safeTop + coldH + 2, 168, 18);
    ctx.fillStyle = '#1D4ED8';
    ctx.font = '900 10.5px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('冷区：返回 / 设置 / 低频入口', 10, safeTop + coldH + 11);

    // 2. Bottom 15%–35% Golden Right-Thumb Fan Arc
    const yTop35 = Math.round(h * 0.65);
    const yBot15 = Math.round(h * 0.85);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.12)';
    ctx.fillRect(0, yTop35, w, yBot15 - yTop35);

    // Right-hand natural thumb sweep sector centered near bottom-right corner
    const thumbOx = w + 16;
    const thumbOy = h - safeBot - 14;
    const outerR = Math.round(w * 0.94);
    const innerR = Math.round(w * 0.24);
    ctx.beginPath();
    ctx.arc(thumbOx, thumbOy, outerR, Math.PI * 1.05, Math.PI * 1.46, false);
    ctx.arc(thumbOx, thumbOy, innerR, Math.PI * 1.46, Math.PI * 1.05, true);
    ctx.closePath();
    ctx.fillStyle = 'rgba(249, 115, 22, 0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(234, 88, 12, 0.88)';
    ctx.setLineDash([7, 4]);
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Reference horizontal lines at 35% & 15% from bottom
    ctx.strokeStyle = 'rgba(217, 119, 6, 0.72)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, yTop35);
    ctx.lineTo(w, yTop35);
    ctx.moveTo(0, yBot15);
    ctx.lineTo(w, yBot15);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(255, 247, 237, 0.94)';
    ctx.fillRect(w - 238, yTop35 - 20, 230, 18);
    ctx.fillStyle = '#9A3412';
    ctx.font = '900 10.5px sans-serif';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText('黄金拇指热区：底部 15%–35% · 主CTA ≥1.4×', w - 12, yTop35 - 11);
    ctx.restore();
  }
}
