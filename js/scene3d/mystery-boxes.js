import THREE from '../libs/three';
import { assetLoader } from '../core/asset-loader';

// Floating Mario-Kart-style rotating "?" Mystery Boxes spawned along each level's path
export class MysteryBoxManager {
  constructor() {
    this.boxes = [];
    this.group = new THREE.Group();
    this.sharedCubeGeo = new THREE.BoxGeometry(1.42, 1.42, 1.42);
    this.sharedHaloGeo = new THREE.RingGeometry(0.88, 1.26, 24);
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

  spawnForLevel(level) {
    this.clear();
    const pts = level && level.points;
    if (!pts || pts.length < 10) return;

    // Precompute cumulative arc lengths along level polyline
    const cumLen = [0];
    let totalLen = 0;
    for (let i = 1; i < pts.length; i++) {
      totalLen += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      cumLen.push(totalLen);
    }
    if (totalLen < 20) return;

    const count = level.levelId <= 2 ? 2 : (level.levelId <= 8 ? 3 : 4);
    const startFrac = 0.22;
    const endFrac = 0.80;

    const sampleAtFrac = (frac) => {
      const target = frac * totalLen;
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
      // Right normal in XZ plane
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

    for (let i = 0; i < count; i++) {
      const frac = count === 1
        ? 0.5
        : startFrac + (i / (count - 1)) * (endFrac - startFrac);
      const sample = sampleAtFrac(frac);

      // Mix of on-track boxes (i % 2 === 0) and tempting slightly offset side boxes
      const lateral = i % 2 === 0 ? 0 : (i % 4 === 1 ? 1.55 : -1.55);
      const bx = sample.x + sample.rx * lateral;
      const bz = sample.z + sample.rz * lateral;

      const holder = new THREE.Group();
      holder.position.set(bx, 0, bz);

      const cubeMat = new THREE.MeshBasicMaterial({
        map: boxTex || null,
        color: boxTex ? '#FFFFFF' : '#FACC15',
        transparent: true,
        opacity: 0.94,
      });
      const cube = new THREE.Mesh(this.sharedCubeGeo, cubeMat);
      cube.position.y = 1.25;
      cube.renderOrder = 6;

      const haloMat = new THREE.MeshBasicMaterial({
        color: '#FACC15',
        transparent: true,
        opacity: 0.72,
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
        b.cube.position.y = 1.25 + Math.sin(nowSec * 3.4 + b.phase) * 0.24;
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

  checkPickup(carX, carZ, pickupRadius = 2.05) {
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
