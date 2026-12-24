import THREE from '../libs/three.js';
import { createSpriteStackGroup } from './sprite-stack.js';

// "黑洞来了" level 3D Swirling Voxel Black Holes with inverse-distance gravitational pull!
export class BlackHoleManager {
  constructor() {
    this.group = new THREE.Group();
    this.holes = [];
    this.sharedFieldRingGeo = new THREE.RingGeometry(0.92, 1.0, 40);
    this.sharedFieldRingGeo.rotateX(-Math.PI / 2);
    this.sharedInnerSwirlGeo = new THREE.RingGeometry(0.42, 0.76, 32);
    this.sharedInnerSwirlGeo.rotateX(-Math.PI / 2);
    this.sharedFieldFillGeo = new THREE.CircleGeometry(1.0, 36);
    this.sharedFieldFillGeo.rotateX(-Math.PI / 2);
  }

  clear() {
    while (this.group.children.length > 0) {
      const child = this.group.children[0];
      this.group.remove(child);
      child.traverse((node) => {
        if (node.material && typeof node.material.dispose === 'function') {
          node.material.dispose();
        }
        if (
          node.geometry &&
          node.geometry !== this.sharedFieldRingGeo &&
          node.geometry !== this.sharedInnerSwirlGeo &&
          node.geometry !== this.sharedFieldFillGeo &&
          typeof node.geometry.dispose === 'function'
        ) {
          node.geometry.dispose();
        }
      });
    }
    this.holes = [];
  }

  spawnForLevel(level) {
    this.clear();
    const specs = level && level.blackHolesPool;
    if (!specs || specs.length === 0) return;

    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      const holder = new THREE.Group();
      holder.position.set(sp.x, 0, sp.z);

      // Subtle translucent violet gravity well disk
      const fillMat = new THREE.MeshBasicMaterial({
        color: '#6B21A8',
        transparent: true,
        opacity: 0.13,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const fillDisk = new THREE.Mesh(this.sharedFieldFillGeo, fillMat);
      fillDisk.scale.set(sp.pullRadius, 1, sp.pullRadius);
      fillDisk.position.y = 0.08;
      fillDisk.renderOrder = 3;

      // Outer gravity boundary ring
      const outerMat = new THREE.MeshBasicMaterial({
        color: '#A855F7',
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const outerRing = new THREE.Mesh(this.sharedFieldRingGeo, outerMat);
      outerRing.scale.set(sp.pullRadius, 1, sp.pullRadius);
      outerRing.position.y = 0.10;
      outerRing.renderOrder = 4;

      // Inward-contracting gravity wave ring
      const waveMat = new THREE.MeshBasicMaterial({
        color: '#E9D5FF',
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const waveRing = new THREE.Mesh(this.sharedFieldRingGeo, waveMat);
      waveRing.position.y = 0.12;
      waveRing.renderOrder = 4;

      // Bright golden-purple accretion halo around singularity
      const innerMat = new THREE.MeshBasicMaterial({
        color: '#C084FC',
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const innerSwirl = new THREE.Mesh(this.sharedInnerSwirlGeo, innerMat);
      innerSwirl.scale.set(sp.coreRadius * 2.1, 1, sp.coreRadius * 2.1);
      innerSwirl.position.y = 0.15;
      innerSwirl.renderOrder = 5;

      // HD-Voxel Sprite Stacked 3D Black Hole Vortex!
      const voxel = createSpriteStackGroup({
        assetKey: 'stack_hazard_blackhole',
        sliceCount: 20,
        width: 4.8,
        depth: 4.8,
        height: 2.8,
        subLayers: 2,
        shadowOpacity: 0.35,
      });

      holder.add(fillDisk, outerRing, waveRing, innerSwirl, voxel);
      this.group.add(holder);

      this.holes.push({
        id: sp.id,
        x: sp.x,
        z: sp.z,
        pullRadius: sp.pullRadius || 16.5,
        coreRadius: sp.coreRadius || 2.35,
        strength: sp.strength || 3.4,
        phase: i * 1.9,
        holder,
        outerRing,
        outerMat,
        waveRing,
        waveMat,
        innerSwirl,
        voxel,
      });
    }
  }

  updateVisuals(dt, nowSec) {
    for (const bh of this.holes) {
      bh.voxel.rotation.y -= dt * 2.6;
      bh.voxel.position.y = 0.16 + Math.sin(nowSec * 3.0 + bh.phase) * 0.12;
      bh.innerSwirl.rotation.y += dt * 3.4;

      // Inward-collapsing gravity wave ring
      const cycle = ((nowSec * 0.72 + bh.phase) % 1 + 1) % 1;
      const r = bh.pullRadius * (1 - cycle * 0.82);
      bh.waveRing.scale.set(r, 1, r);
      bh.waveMat.opacity = Math.sin(cycle * Math.PI) * 0.52;
    }
  }

  // Applies smooth gravitational pull toward nearby black holes, bending the player's route!
  // Returns { pullIntensity (0..1), coreHit: boolean, pushOutX, pushOutZ }
  applyGravity(carPos, heading, dt) {
    if (!this.holes.length) {
      return { pullIntensity: 0, headingDelta: 0, coreHit: false };
    }
    let maxIntensity = 0;
    let totalHeadingDelta = 0;
    let coreHit = false;

    for (const bh of this.holes) {
      const dx = bh.x - carPos.x;
      const dz = bh.z - carPos.z;
      const dist = Math.hypot(dx, dz);
      if (dist >= bh.pullRadius || dist < 1e-4) continue;

      const proximity = 1 - dist / bh.pullRadius; // 0 at edge -> 1 at center
      const intensity = Math.pow(proximity, 1.3);
      if (intensity > maxIntensity) maxIntensity = intensity;

      const nx = dx / dist;
      const nz = dz / dist;

      // 1. Direct radial drift pulling vehicle off its ideal track
      const driftSpeed = bh.strength * intensity;
      carPos.x += nx * driftSpeed * dt;
      carPos.z += nz * driftSpeed * dt;

      // 2. Subtle heading torque toward the black hole (player can actively counter-steer!)
      const angleToHole = Math.atan2(dx, dz);
      let diff = angleToHole - heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      totalHeadingDelta += Math.sign(diff) * Math.min(Math.abs(diff), 0.92 * intensity * dt);

      // 3. Touching the singularity core damages 1 heart and slingshots the car cleanly outside core
      if (dist <= bh.coreRadius) {
        coreHit = true;
        const ejectDist = bh.coreRadius + 2.4;
        carPos.x = bh.x - nx * ejectDist;
        carPos.z = bh.z - nz * ejectDist;
      }
    }

    return { pullIntensity: maxIntensity, headingDelta: totalHeadingDelta, coreHit };
  }
}
