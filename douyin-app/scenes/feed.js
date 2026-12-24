import { getLevelById } from '../js/config/levels.js';
import { assetLoader } from '../js/core/asset-loader.js';
import { audioManager } from '../js/core/audio-manager.js';
import { computePathLength, evaluateRun } from '../js/core/scoring.js';
import { storage } from '../js/core/storage.js';
import { dyEnv } from '../js/libs/dy-env.js';
import { PIXEL_PALETTE as P } from '../js/ui/ui-renderer.js';
import { centeredBand, isPointInteractive, placeCenteredHitbox } from '../safe-layout.js';

const TAP_SLOP = 22;
const TAP_TIME = 750;
const BASE_DRIVE_SPEED = 27.5;
const SAMPLE_DIST = 1.15;

/**
 * Feed Scene (推荐沉浸流):
 *  - Instant playable 1st-round circle trial right on screen 1 (zero home menu friction!)
 *  - 100% pure single-tap interaction (strictly compliant with Douyin Feed rules):
 *      * Auto-cruises live in 3D chase view on frame 1
 *      * Each single tap triggers a crisp drift-turn arc + nitro spark boost to carve Level 1's circle
 *      * Completing a lap lifts the 3D camera into aerial track comparison & reveals a real score inline
 *      * Tapping the sand after scoring starts a fresh lap; tapping the themed CTA enters full 50-level Detail
 *  - Zero business modals, zero Toast, zero dimmed popups
 */
export function createFeed({ world, ui, sharedState, requestUIRedraw }) {
  let time = 0;
  let lv = getLevelById(1);
  let targetLength = 160;
  let idealCurvature = 0.038;

  // Trial state: 'DEMO' (live auto-cruise awaiting first tap) | 'PLAYING' (1-tap active lap) | 'RESULT' (aerial reveal)
  let phase = 'DEMO';
  let carPos = { x: 0, z: 26 };
  let startPos = { x: 0, z: 26 };
  let heading = Math.PI / 2;
  let traveledDist = 0;
  let distSinceSample = 0;
  let turnImpulseTimer = 0;
  let boostPulse = 0;
  let steerVisual = 0;
  let trialPoints = [];
  let demoAngle = 0;

  // Aerial result reveal camera lerp
  let resultTimer = 0;
  let resultFromPose = null;
  let resultToPose = null;
  let lastResult = null; // { score, rank, passed, stars }

  let press = null;
  let lastPointerTapAt = -Infinity;
  let entryRect = { x: 80, y: 600, width: 230, height: 60 };
  let titleBand = { left: 24, right: 366, top: 64, width: 342 };
  let feedHudAccum = 0;
  let burstParticles = [];

  function computeLayout() {
    const w = dyEnv.screenWidth;
    const h = dyEnv.screenHeight;
    const regions = dyEnv.regions;
    const safe = (regions && regions.safe) || { left: 16, top: 56, right: w - 16, bottom: h - 120 };

    const topY = Math.max(safe.top + 8, Math.round(h * 0.08));
    titleBand = centeredBand(topY, topY + 138, regions, null, 'feed', {
      minWidth: Math.min(220, w * 0.62),
    });

    const desiredW = Math.min(256, Math.max(192, Math.round(w * 0.64)));
    const desiredH = 60;
    const targetCenterY = Math.min(safe.bottom - desiredH / 2 - 10, Math.round(h * 0.75));
    const placed = placeCenteredHitbox({
      preferredY: targetCenterY,
      width: desiredW,
      height: desiredH,
      hardMinWidth: 144,
      bottomGap: 6,
      avoidGap: 8,
    }, regions, null, 'feed');
    entryRect = {
      x: Math.round(placed.x),
      y: Math.round(placed.y),
      width: Math.round(placed.width),
      height: Math.round(placed.height),
    };
  }

  function resetTrackGeometry(resetPhase = 'DEMO') {
    lv = getLevelById(1);
    targetLength = Math.max(60, computePathLength(lv.points));
    idealCurvature = (Math.PI * 2) / targetLength;

    world.loadLevel(lv, {
      vehicleId: storage.state.equippedVehicle || 'desert_kart',
      trailId: storage.getEffectiveTrailId().trailId,
      vfxId: storage.getEffectiveVfxId().vfxId,
    });
    world.setFogOpen();

    const sp = lv.startPos || lv.points[0] || { x: 0, z: 26 };
    startPos = { x: sp.x, z: sp.z };
    carPos = { x: sp.x, z: sp.z };
    heading = Number.isFinite(lv.startHeading) ? lv.startHeading : Math.PI / 2;
    traveledDist = 0;
    distSinceSample = 0;
    turnImpulseTimer = 0;
    boostPulse = 0;
    steerVisual = 0.25;
    demoAngle = 0;
    trialPoints = [{ x: carPos.x, z: carPos.z }];
    resultTimer = 0;
    resultFromPose = null;
    resultToPose = null;
    lastResult = null;
    phase = resetPhase;

    world.playerTrail.reset();
    world.playerTrail.pushPoint(carPos.x, carPos.z, time, heading, true);
    world.setIntroGuideOpacity(0);
    world.setTargetVisibleOpacity(resetPhase === 'PLAYING' ? 0.24 : 0.78);
    world.setCameraChase(carPos, heading);
    world.updateWorld(0.016, time, {
      carPos,
      heading,
      speed: BASE_DRIVE_SPEED,
      steerVisual,
      trailFadeMode: false,
      revealAllTrail: false,
    });
  }

  function spawnTapSparks(tapX, tapY, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + Math.random() * 0.35;
      const spd = 75 + Math.random() * 115;
      burstParticles.push({
        x: tapX,
        y: tapY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: 0.42 + Math.random() * 0.2,
        maxLife: 0.62,
        color: i % 2 === 0 ? '#FACC15' : '#FB923C',
        size: 5 + (i % 3) * 2,
      });
    }
  }

  function finishTrialLap() {
    phase = 'RESULT';
    resultTimer = 0;
    sharedState.feedLaps = (sharedState.feedLaps || 0) + 1;

    const evalRes = evaluateRun({
      targetPoints: lv.points,
      playerPoints: trialPoints,
      peekCount: 0,
      wideWheel: false,
      mapScale: lv.mapScale || 1,
    });
    lastResult = evalRes;
    sharedState.feedBestScore = Math.max(sharedState.feedBestScore || 0, evalRes.score);

    world.setTargetVisibleOpacity(0.95);
    resultFromPose = {
      pos: world.camPos.clone(),
      look: world.camLook.clone(),
    };
    resultToPose = world.getResultTopDownPose(lv, trialPoints);

    audioManager.playSfx(evalRes.passed ? 'win_normal' : 'fail', 0.8);
    audioManager.vibrateShort(evalRes.passed ? 'medium' : 'light');
    requestUIRedraw();
  }

  function handlePlayTap(tapX, tapY) {
    sharedState.feedTaps = (sharedState.feedTaps || 0) + 1;
    spawnTapSparks(tapX, tapY, 10);

    if (phase === 'RESULT') {
      // Single tap anywhere in play area launches a fresh 1-tap lap immediately
      resetTrackGeometry('PLAYING');
      turnImpulseTimer = 0.62;
      boostPulse = 1.0;
      audioManager.playCoinChime(0);
      audioManager.vibrateShort('light');
      requestUIRedraw();
      return;
    }

    if (phase === 'DEMO') {
      // First tap starts the real playable circle lap cleanly from start beacon!
      resetTrackGeometry('PLAYING');
    }

    // Apply crisp single-tap drift-turn arc + nitro boost
    turnImpulseTimer = 0.62;
    boostPulse = 1.0;
    audioManager.playCoinChime(sharedState.feedTaps % 6);
    audioManager.vibrateShort('light');
    requestUIRedraw();
  }

  function hitEntry(x, y) {
    return (
      x >= entryRect.x &&
      x <= entryRect.x + entryRect.width &&
      y >= entryRect.y &&
      y <= entryRect.y + entryRect.height
    );
  }

  function updateDemoDrive(dt) {
    // Live 3D auto-cruise around Level 1 circle in chase view so frame 1 is immediately alive & playable
    const pts = lv.points;
    const n = Math.max(2, pts.length - 1);
    demoAngle = (demoAngle + dt * 0.14) % 1;
    const fIdx = demoAngle * n;
    const i0 = Math.floor(fIdx) % n;
    const i1 = (i0 + 1) % n;
    const frac = fIdx - Math.floor(fIdx);
    const p0 = pts[i0];
    const p1 = pts[i1];
    const prevX = carPos.x;
    const prevZ = carPos.z;
    carPos.x = p0.x + (p1.x - p0.x) * frac;
    carPos.z = p0.z + (p1.z - p0.z) * frac;
    heading = Math.atan2(p1.x - p0.x, p1.z - p0.z);
    steerVisual = 0.35;

    const stepD = Math.hypot(carPos.x - prevX, carPos.z - prevZ);
    distSinceSample += stepD;
    if (distSinceSample >= SAMPLE_DIST && stepD < 8) {
      distSinceSample = 0;
      world.playerTrail.pushPoint(carPos.x, carPos.z, time, heading, false);
    }

    world.setCameraChase(carPos, heading);
    world.updateWorld(dt, time, {
      carPos,
      heading,
      speed: BASE_DRIVE_SPEED * 0.88,
      steerVisual,
      trailFadeMode: true,
      revealAllTrail: false,
    });
  }

  function updateActivePlay(dt) {
    if (turnImpulseTimer > 0) {
      turnImpulseTimer = Math.max(0, turnImpulseTimer - dt);
    }
    if (boostPulse > 0) {
      boostPulse = Math.max(0, boostPulse - dt * 2.4);
    }

    const isTurning = turnImpulseTimer > 0;
    const speed = BASE_DRIVE_SPEED * (isTurning ? 1.28 : 0.94);
    // Gentle outward drift when not tapping; snappy inward circle arc on each single tap!
    const idealRate = speed * idealCurvature;
    const turnRate = isTurning ? idealRate * 1.48 : idealRate * 0.36;
    heading += turnRate * dt;
    steerVisual = isTurning ? 0.85 : 0.14;

    const step = speed * dt;
    carPos.x += Math.sin(heading) * step;
    carPos.z += Math.cos(heading) * step;
    traveledDist += step;
    distSinceSample += step;

    if (distSinceSample >= SAMPLE_DIST) {
      distSinceSample = 0;
      trialPoints.push({ x: carPos.x, z: carPos.z });
      world.playerTrail.pushPoint(carPos.x, carPos.z, time, heading, false);
    }

    // Fade target circle softly to true blind-driving hint as progress advances
    const progress = Math.min(1, traveledDist / targetLength);
    const guideOpacity = Math.max(0.14, 0.36 * (1 - progress * 0.65));
    world.setTargetVisibleOpacity(guideOpacity);

    world.setCameraChase(carPos, heading);
    world.updateWorld(dt, time, {
      carPos,
      heading,
      speed,
      steerVisual,
      trailFadeMode: false,
      revealAllTrail: false,
    });

    const distToStart = Math.hypot(carPos.x - startPos.x, carPos.z - startPos.z);
    if (traveledDist >= targetLength * 0.96 || (traveledDist >= targetLength * 0.72 && distToStart < 5.5)) {
      trialPoints.push({ x: carPos.x, z: carPos.z });
      world.playerTrail.pushPoint(carPos.x, carPos.z, time, heading, true);
      finishTrialLap();
    }
  }

  function updateResultView(dt) {
    resultTimer += dt;
    const lerpT = Math.min(1, resultTimer / 0.65);
    if (resultFromPose && resultToPose) {
      world.setCameraInterpolated(resultFromPose, resultToPose, lerpT);
    }
    world.updateWorld(dt, time, {
      carPos,
      heading,
      speed: 0,
      steerVisual: 0,
      trailFadeMode: false,
      revealAllTrail: true,
    });
  }

  return {
    mount() {
      computeLayout();
      resetTrackGeometry('DEMO');
      requestUIRedraw();
    },
    unmount() {
      press = null;
      burstParticles = [];
    },
    cancel() {
      press = null;
      ui.cancelActivePress();
    },
    onLayoutChange() {
      computeLayout();
      if (phase === 'RESULT') {
        resultToPose = world.getResultTopDownPose(lv, trialPoints);
        world.setCameraResultTopDown(lv, trialPoints);
      }
      requestUIRedraw();
    },
    dispose() {
      press = null;
      burstParticles = [];
    },
    update(dt) {
      time += dt;
      ui.updateJuice(dt);

      if (phase === 'DEMO') {
        updateDemoDrive(dt);
      } else if (phase === 'PLAYING') {
        updateActivePlay(dt);
      } else {
        updateResultView(dt);
      }

      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const p = burstParticles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        p.life -= dt;
        if (p.life <= 0) burstParticles.splice(i, 1);
      }
    },
    shouldRedrawUI(dt) {
      feedHudAccum += dt;
      if (burstParticles.length > 0 || boostPulse > 0 || phase === 'PLAYING' || ui.hasActiveJuice()) {
        feedHudAccum = 0;
        return true;
      }
      if (feedHudAccum >= 0.04) {
        feedHudAccum = 0;
        return true;
      }
      return false;
    },
    getWorldRenderConfig() {
      return { mode: 'GAME', shakeX: 0, shakeY: 0 };
    },
    renderUI() {
      const ctx = ui.ctx;
      const w = ui.width;
      const h = ui.height;
      const font = ui.fontFamily || 'sans-serif';

      ui.beginFrame();

      // Gentle bottom warm gradient so CTA pops without hiding 3D desert & tire track
      const botGrad = ctx.createLinearGradient(0, h * 0.62, 0, h);
      botGrad.addColorStop(0, 'rgba(32, 20, 12, 0)');
      botGrad.addColorStop(0.65, 'rgba(24, 16, 10, 0.32)');
      botGrad.addColorStop(1, 'rgba(16, 11, 8, 0.58)');
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, h * 0.62, w, h * 0.38);

      // === 1. TOP SAFE BAND: COMPACT LOGO + LIVE TRIAL PROGRESS OR INLINE SCORE ===
      const logoImg = assetLoader.getImage('ui_logo_title');
      const maxLogoW = Math.min(208, Math.max(146, titleBand.width - 28));
      const topY = titleBand.top;
      let nextY = topY;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (logoImg && logoImg.width > 0 && logoImg.height > 0) {
        const ratio = logoImg.height / logoImg.width;
        const drawH = Math.min(64, maxLogoW * ratio);
        const drawW = drawH / ratio;
        ctx.drawImage(logoImg, (w - drawW) / 2, topY, drawW, drawH);
        nextY = topY + drawH + 6;
      } else {
        ctx.font = `900 28px ${font}`;
        ctx.lineWidth = 5;
        ctx.strokeStyle = P.ink;
        ctx.strokeText('跑了个圈', w / 2, topY + 24);
        ctx.fillStyle = P.goldBright;
        ctx.fillText('跑了个圈', w / 2, topY + 24);
        nextY = topY + 52;
      }
      ctx.restore();

      const barW = Math.min(226, Math.max(166, titleBand.width - 14));
      const barX = (w - barW) / 2;

      if (phase === 'RESULT' && lastResult) {
        // Inline non-modal aerial score banner
        const cardH = 54;
        ui.drawPixelPanel(barX, nextY, barW, cardH, {
          fill: lastResult.passed ? P.goldLight : P.cream,
          accent: lastResult.passed ? P.orange : P.red,
          shadow: 3,
          bevel: false,
          variant: lastResult.passed ? 'gold' : 'dialog',
        });
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = lastResult.passed ? P.redDark : P.ink;
        ctx.font = `900 18px ${font}`;
        ctx.fillText(
          `${lastResult.score} 分 · ${lastResult.rank.label}`,
          w / 2,
          nextY + 21,
          barW - 18
        );
        ctx.fillStyle = P.inkMid;
        ctx.font = `800 11px ${font}`;
        ctx.fillText(
          `点空白处再画一圈 · 最佳 ${sharedState.feedBestScore || lastResult.score} 分`,
          w / 2,
          nextY + 41,
          barW - 18
        );
        ctx.restore();
      } else if (phase === 'PLAYING') {
        // Live circle drawing progress bar
        const pct = Math.min(100, Math.round((traveledDist / targetLength) * 100));
        const boxH = 44;
        ui.drawPixelPanel(barX, nextY, barW, boxH, {
          fill: P.cream,
          shadow: 2,
          bevel: false,
          variant: 'dialog',
        });
        const trackX = barX + 12;
        const trackY = nextY + 27;
        const trackW = barW - 24;
        const trackH = 10;
        ctx.fillStyle = '#5C3A21';
        ctx.fillRect(trackX, trackY, trackW, trackH);
        const fillW = Math.max(4, Math.round((trackW - 4) * (pct / 100)));
        ctx.fillStyle = turnImpulseTimer > 0 ? '#FACC15' : '#FB923C';
        ctx.fillRect(trackX + 2, trackY + 2, fillW, trackH - 4);

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = P.ink;
        ctx.font = `900 11.5px ${font}`;
        ctx.fillText(`第 1 关试玩 · 轻点拐弯画圆 ${pct}%`, w / 2, nextY + 15.5, barW - 18);
        ctx.restore();
      } else {
        // DEMO: inviting 1-tap instant trial prompt
        const tagH = 28;
        ui.drawPixelPanel(barX, nextY, barW, tagH, {
          fill: P.cream,
          shadow: 2,
          bevel: false,
          variant: 'dialog',
        });
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = P.ink;
        ctx.font = `900 12px ${font}`;
        ctx.fillText('第 1 关试玩 · 轻点沙地拐弯画圆', w / 2, nextY + tagH / 2 + 0.5, barW - 16);
        ctx.restore();
      }

      // === 2. LIVE ACTION PROMPT PILL ABOVE CTA ===
      const pillW = Math.min(234, Math.max(172, entryRect.width + 8));
      const pillH = 32;
      const pillX = (w - pillW) / 2;
      const pillY = entryRect.y - pillH - 10;
      const isTurning = phase === 'PLAYING' && turnImpulseTimer > 0;
      ui.drawPixelPanel(pillX, pillY, pillW, pillH, {
        fill: isTurning || phase === 'RESULT' ? P.goldLight : P.cream,
        accent: null,
        shadow: 2,
        bevel: false,
        variant: isTurning || phase === 'RESULT' ? 'gold' : 'dialog',
      });
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 11.5px ${font}`;
      ctx.fillStyle = isTurning ? P.redDark : P.ink;
      let statusTxt = '点一下拐弯画弧 · 看看你能画多圆';
      if (phase === 'PLAYING') {
        statusTxt = isTurning ? '漂移画弧中！适时轻点收紧弯道' : '轻点沙地向内拐弯画圈';
      } else if (phase === 'RESULT') {
        statusTxt = '进入详情解锁自由拖拽盲开与 50 关';
      }
      ctx.fillText(statusTxt, w / 2, pillY + pillH / 2 + 0.5, pillW - 16);
      ctx.restore();

      // === 3. THEMED SELF-DRAWN DETAIL ENTRY BUTTON ===
      const isPressedEntry = Boolean(press && press.entry && !press.moved);
      const ctaLabel = phase === 'RESULT' ? '挑战完整 50 关 ▶' : '开启盲开挑战 ▶';
      const ctaSub = phase === 'RESULT' ? '单指自由盲开 · 车库与拉杆机' : '免菜单直开第1关 · 50关挑战';
      ui.drawButton({
        id: 'feed_enter_detail',
        x: entryRect.x,
        y: entryRect.y,
        w: entryRect.width,
        h: entryRect.height,
        label: ctaLabel,
        sublabel: ctaSub,
        bg: isPressedEntry ? '#C2410C' : '#F97316',
        bgEnd: '#C2410C',
        border: '#FED7AA',
        textColor: '#FFFFFF',
        glow: true,
        breatheHz: isPressedEntry ? 0 : (phase === 'RESULT' ? 1.8 : 1.15),
        breatheAmp: phase === 'RESULT' ? 0.03 : 0.022,
        urgentGlow: true,
        fontSize: 17,
      });

      // === 4. TAP SPARK BURST PARTICLES ===
      for (const p of burstParticles) {
        const a = Math.max(0, Math.min(1, p.life / p.maxLife));
        ctx.save();
        ctx.globalAlpha = a;
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.size / 2), p.size, p.size);
        ctx.restore();
      }
    },
    input(type, x, y, event) {
      const entryHit = hitEntry(x, y);
      const insidePlay = isPointInteractive({ x, y }, dyEnv.regions, null, 'feed');

      if (type === 'pointerdown') {
        if ((entryHit || insidePlay) && (!press || event.timeStamp - press.time > TAP_TIME)) {
          press = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            cx: x,
            cy: y,
            time: event.timeStamp,
            moved: false,
            entry: entryHit,
          };
          if (entryHit) {
            ui.juice.pressButton('feed_enter_detail');
            audioManager.vibrateShort('light');
            requestUIRedraw();
          }
        }
        return null;
      }

      if (type === 'pointermove' || type === 'pointerup' || type === 'pointercancel') {
        if (!press || event.pointerId !== press.id) return null;
        if (!press.moved && Math.hypot(event.clientX - press.x, event.clientY - press.y) > TAP_SLOP) {
          press.moved = true;
          if (press.entry) {
            ui.juice.releaseButton('feed_enter_detail', { bounce: false });
            requestUIRedraw();
          }
        }

        if (press.entry) {
          const activate =
            type === 'pointerup' &&
            entryHit &&
            !press.moved &&
            event.timeStamp - press.time <= TAP_TIME;
          if (type === 'pointerup' || type === 'pointercancel') {
            press = null;
            ui.juice.releaseButton('feed_enter_detail', { bounce: true });
            requestUIRedraw();
          }
          if (activate) {
            lastPointerTapAt = event.timeStamp;
            audioManager.playSfx('click', 0.72);
            return 'enter-detail';
          }
          return null;
        }

        if (
          type === 'pointerup' &&
          !press.moved &&
          event.timeStamp - press.time <= TAP_TIME &&
          insidePlay &&
          !entryHit
        ) {
          lastPointerTapAt = event.timeStamp;
          handlePlayTap(x, y);
        }
        if (type === 'pointerup' || type === 'pointercancel') {
          press = null;
        }
        return null;
      }

      if (type === 'click' && event.timeStamp - lastPointerTapAt > 120) {
        if (entryHit) {
          audioManager.playSfx('click', 0.72);
          return 'enter-detail';
        }
        if (insidePlay) {
          handlePlayTap(x, y);
        }
      }
      return null;
    },
  };
}
