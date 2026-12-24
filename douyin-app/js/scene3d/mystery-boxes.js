import THREE from '../libs/three.js';
import { PHYSICS } from '../config/game-config.js';
import { assetLoader } from '../core/asset-loader.js';

// Floating Mario-Kart-style rotating "?" Mystery Boxes spawned at balanced 5-10s intervals
// with deliberate lateral route offsets so players make real risk-reward choices!
export class MysteryBoxManager {
  constructor() {
    this.boxes = [];
    this.group = new THREE.Group();
    this.sharedCubeGeo = new THREE.BoxGeometry(1.48, 1.48, 1.48);
    this.sharedHaloGeo = new THREE.RingGeometry(0.92, 1.34, 24);
    this.sharedHaloGeo.rotateX(-Math.PI / 2);
  }

  clear() {
    while (this.group.children.length > 0) {
      const child = this.group.children[0];
      this.group.remove(child);
      child.traverse((node) => {
        if (node.material && typeof node.material.dispose === 'function') {
          node.material.dispose();
        }
      });
    }
    this.boxes = [];
  }

  spawnForLevel(level, stagePoints = null, stageLandmarks = null) {
    this.clear();
    const pts = stagePoints || (level && level.points);
    if (!pts || pts.length < 10) return;

    const landmarks = stageLandmarks || (level && level.landmarksPool) || [];

    // Precompute cumulative arc lengths along level polyline
    const cumLen = [0];
    let totalLen = 0;
    for (let i = 1; i < pts.length; i++) {
      totalLen += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      cumLen.push(totalLen);
    }
    if (totalLen < 24) return;

    // Target cadence: 1 box every 5–10 seconds of travel (~7.6s average spacing),
    // automatically scaling up max count on progressive larger & 2-3x Mega Maps!
    const baseSpeed = (level && level.difficulty && level.difficulty.speedMode === 'fast')
      ? PHYSICS.SPEED_FAST
      : PHYSICS.SPEED_NORMAL;
    const speed = level && level.mode === 'mega' ? baseSpeed * 1.24 : baseSpeed;
    const minSpacing = speed * 5.4;
    const idealSpacing = speed * 7.6;
    const usableLen = totalLen * 0.72; // Span from ~16% to ~88% of route
    const maxCap = level && level.mode === 'mega' ? 7 : 4;
    const count = Math.max(1, Math.min(maxCap, Math.floor(usableLen / idealSpacing) + 1));

    const startFrac = 0.16;
    const endFrac = count === 1 ? 0.52 : Math.min(0.86, startFrac + Math.max((count - 1) * minSpacing / totalLen, 0.62));

    const sampleAtFrac = (frac) => {
      const target = Math.max(0, Math.min(1, frac)) * totalLen;
      let idx = 1;
      while (idx < cumLen.length - 1 && cumLen[idx] < target) idx += 1;
      const prevL = cumLen[idx - 1];
      const segL = Math.max(1e-4, cumLen[idx] - prevL);
      const t = Math.max(0, Math.min(1, (target - prevL) / segL));
      const p0 = pts[idx - 1];
      const p1 = pts[idx];
      const x = p0.x + (p1.x - p0.x) * t;
      const z = p0.z + (p1.z - p0.z) * t;
      const dx = p1.x - p0.x;
      const dz = p1.z - p0.z;
      const len = Math.hypot(dx, dz) || 1;
      return { x, z, rx: -dz / len, rz: dx / len };
    };

    const boxTex = assetLoader.getTexture('world_mystery_box', {
      onReady: (tex) => {
        for (const b of this.boxes) {
          if (b.cubeMat) {
            b.cubeMat.map = tex;
            b.cubeMat.color.set('#FFFFFF');
            b.cubeMat.needsUpdate = true;
          }
        }
      },
    });

    const seed = (level && level.levelId) || 1;
    for (let i = 0; i < count; i++) {
      const frac = count === 1
        ? 0.50
        : startFrac + (i / (count - 1)) * (endFrac - startFrac);
      const sample = sampleAtFrac(frac);

      // Deliberate off-route lateral offset (3.6 ~ 6.4u sideways) so players choose whether to veer for rewards!
      // On Level 1 box 0, use a gentle 2.6u offset for friendly onboarding.
      const baseOff = (seed === 1 && i === 0)
        ? 2.6
        : 3.8 + ((seed * 7 + i * 11) % 3) * 1.15;
      let side = (i + seed) % 2 === 0 ? 1 : -1;
      let bx = sample.x + sample.rx * side * baseOff;
      let bz = sample.z + sample.rz * side * baseOff;

      // Ensure box never overlaps a collidable landmark; flip side if needed
      const isClear = (tx, tz) => {
        for (const lm of landmarks) {
          if (Math.hypot(lm.x - tx, lm.z - tz) < 3.8) return false;
        }
        return true;
      };
      if (!isClear(bx, bz)) {
        side = -side;
        bx = sample.x + sample.rx * side * baseOff;
        bz = sample.z + sample.rz * side * baseOff;
      }

      const holder = new THREE.Group();
      holder.position.set(bx, 0, bz);

      const cubeMat = new THREE.MeshBasicMaterial({
        map: boxTex || null,
        color: boxTex ? '#FFFFFF' : '#FACC15',
        transparent: true,
        opacity: 0.96,
      });
      const cube = new THREE.Mesh(this.sharedCubeGeo, cubeMat);
      cube.position.y = 1.28;
      cube.renderOrder = 6;

      const haloMat = new THREE.MeshBasicMaterial({
        color: '#FACC15',
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const halo = new THREE.Mesh(this.sharedHaloGeo, haloMat);
      halo.position.y = 0.14;
      halo.renderOrder = 4;

      holder.add(cube, halo);
      this.group.add(holder);

      this.boxes.push({
        id: i,
        x: bx,
        z: bz,
        holder,
        cube,
        cubeMat,
        halo,
        haloMat,
        phase: i * 1.7,
        collected: false,
        burstTime: -1,
      });
    }
  }

  update(dt, nowSec) {
    for (const b of this.boxes) {
      if (!b.collected) {
        b.cube.position.y = 1.28 + Math.sin(nowSec * 3.4 + b.phase) * 0.24;
        b.cube.rotation.y += dt * 1.55;
        b.cube.rotation.x = 0.36 * Math.sin(nowSec * 1.9 + b.phase);
        const hp = 0.92 + 0.14 * Math.sin(nowSec * 4.2 + b.phase);
        b.halo.scale.set(hp, 1, hp);
      } else if (b.burstTime >= 0) {
        b.burstTime += dt;
        const dur = 0.28;
        const u = Math.min(1, b.burstTime / dur);
        const sc = 1 + u * 1.65;
        b.cube.scale.set(sc, sc, sc);
        b.cube.rotation.y += dt * 9.0;
        b.cubeMat.opacity = Math.max(0, (1 - u) * 0.94);
        b.halo.scale.set(1 + u * 2.1, 1, 1 + u * 2.1);
        b.haloMat.opacity = Math.max(0, (1 - u) * 0.72);
        if (u >= 1) {
          b.burstTime = -1;
          b.holder.visible = false;
        }
      }
    }
  }

  checkPickup(carX, carZ, pickupRadius = 2.2) {
    const r2 = pickupRadius * pickupRadius;
    for (const b of this.boxes) {
      if (b.collected) continue;
      const dx = carX - b.x;
      const dz = carZ - b.z;
      if (dx * dx + dz * dz <= r2) {
        b.collected = true;
        b.burstTime = 0;
        return b;
      }
    }
    return null;
  }
}
