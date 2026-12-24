import THREE from '../libs/three.js';
import { createSpriteStackGroup } from './sprite-stack.js';

// Adventure-mode proximity-triggered dynamic ground hazards (all HD-Voxel sprite stacked!)
// Modes:
// - 'meteor': red warning ring fades in near player -> fiery voxel meteor drops from sky -> crater blast!
// - 'spike' : red warning ring flashes -> metallic crimson-tipped voxel spikes erupt from sand!
// - 'bomb'  : red warning ring + pulsing voxel bomb -> ticks & explodes on touch or countdown!
// - 'mine'  : red warning ring + spinning spiked landmine emerges from sand!

const HAZARD_META = {
  meteor: {
    assetKey: 'stack_hazard_meteor',
    sliceCount: 20,
    width: 2.8,
    depth: 2.8,
    height: 2.4,
    label: '天降陨石',
    hitTitle: '陨石砸中！生命 -1',
  },
  spike: {
    assetKey: 'stack_hazard_spike',
    sliceCount: 18,
    width: 2.7,
    depth: 2.7,
    height: 1.95,
    label: '突刺陷阱',
    hitTitle: '踩到地刺！生命 -1',
  },
  bomb: {
    assetKey: 'stack_hazard_bomb',
    sliceCount: 20,
    width: 2.4,
    depth: 2.4,
    height: 2.35,
    label: '定时炸弹',
    hitTitle: '炸弹引爆！生命 -1',
  },
  mine: {
    assetKey: 'stack_hazard_mine',
    sliceCount: 18,
    width: 2.55,
    depth: 2.55,
    height: 1.65,
    label: '沙海地雷',
    hitTitle: '触发地雷！生命 -1',
  },
};

export class AdventureHazardManager {
  constructor() {
    this.group = new THREE.Group();
    this.hazards = [];
    this.sharedRingOuterGeo = new THREE.RingGeometry(0.84, 1.0, 28);
    this.sharedRingOuterGeo.rotateX(-Math.PI / 2);
    this.sharedRingFillGeo = new THREE.CircleGeometry(0.92, 28);
    this.sharedRingFillGeo.rotateX(-Math.PI / 2);
    this.sharedBlastGeo = new THREE.RingGeometry(0.35, 1.0, 24);
    this.sharedBlastGeo.rotateX(-Math.PI / 2);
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
          node.geometry !== this.sharedRingOuterGeo &&
          node.geometry !== this.sharedRingFillGeo &&
          node.geometry !== this.sharedBlastGeo &&
          typeof node.geometry.dispose === 'function'
        ) {
          node.geometry.dispose();
        }
      });
    }
    this.hazards = [];
  }

  spawnForLevel(level) {
    this.clear();
    const specs = level && level.hazardsPool;
    if (!specs || specs.length === 0) return;

    for (let i = 0; i < specs.length; i++) {
      const sp = specs[i];
      const meta = HAZARD_META[sp.type] || HAZARD_META.spike;
      const holder = new THREE.Group();
      holder.position.set(sp.x, 0, sp.z);
      holder.visible = false; // Hidden until player approaches triggerRadius!

      // Red warning outer ring + pulsing translucent danger fill
      const outerMat = new THREE.MeshBasicMaterial({
        color: '#EF4444',
        transparent: true,
        opacity: 0.92,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const outerRing = new THREE.Mesh(this.sharedRingOuterGeo, outerMat);
      outerRing.scale.set(sp.radius, 1, sp.radius);
      outerRing.position.y = 0.13;
      outerRing.renderOrder = 6;

      const fillMat = new THREE.MeshBasicMaterial({
        color: '#DC2626',
        transparent: true,
        opacity: 0.24,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const fillDisk = new THREE.Mesh(this.sharedRingFillGeo, fillMat);
      fillDisk.scale.set(sp.radius, 1, sp.radius);
      fillDisk.position.y = 0.11;
      fillDisk.renderOrder = 5;

      // Impact / explosion shockwave ring
      const blastMat = new THREE.MeshBasicMaterial({
        color: '#FB923C',
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const blastRing = new THREE.Mesh(this.sharedBlastGeo, blastMat);
      blastRing.position.y = 0.20;
      blastRing.renderOrder = 8;
      blastRing.visible = false;

      // HD-Voxel Sprite Stacked 3D Hazard Model
      const voxel = createSpriteStackGroup({
        assetKey: meta.assetKey,
        sliceCount: meta.sliceCount,
        width: meta.width,
        depth: meta.depth,
        height: meta.height,
        subLayers: 2,
        shadowOpacity: 0.26,
      });
      if (sp.type === 'meteor') {
        voxel.position.y = 22;
      } else if (sp.type === 'spike' || sp.type === 'mine') {
        voxel.position.y = -1.7;
      } else {
        voxel.scale.set(0.01, 0.01, 0.01);
      }

      holder.add(outerRing, fillDisk, blastRing, voxel);
      this.group.add(holder);

      this.hazards.push({
        id: sp.id,
        type: sp.type,
        meta,
        x: sp.x,
        z: sp.z,
        radius: sp.radius || 2.25,
        triggerRadius: sp.triggerRadius || 13.0,
        holder,
        outerRing,
        outerMat,
        fillDisk,
        fillMat,
        blastRing,
        blastMat,
        voxel,
        state: 'dormant', // dormant -> warning -> active -> spent
        elapsed: 0,
        blastTimer: -1,
        hitPlayer: false,
      });
    }
  }

  // Updates proximity reveal, animations, and returns triggered hit info if player touches an active hazard
  updateAndCheck(dt, nowSec, carPos, carRadius = 1.05, isPlaying = false) {
    if (!this.hazards.length) return null;
    let hitResult = null;

    for (const h of this.hazards) {
      if (!isPlaying) {
        h.holder.visible = false;
        continue;
      }

      const dist = Math.hypot(carPos.x - h.x, carPos.z - h.z);

      // Proximity reveal: ONLY reveal red warning ring when player gets close!
      if (h.state === 'dormant') {
        if (dist <= h.triggerRadius) {
          h.state = 'warning';
          h.elapsed = 0;
          h.holder.visible = true;
        } else {
          continue;
        }
      }

      h.elapsed += dt;
      const pulse = 0.5 + 0.5 * Math.sin(nowSec * 14);

      if (h.type === 'meteor') {
        // 0..0.78s falling from sky with shrinking red ring target -> 0.78s IMPACT!
        const fallDur = 0.78;
        if (h.state === 'warning') {
          const u = Math.min(1, h.elapsed / fallDur);
          const ease = u * u;
          h.voxel.position.y = 22 * (1 - ease);
          h.voxel.rotation.y += dt * 4.5;
          h.fillMat.opacity = 0.16 + 0.34 * u;
          h.outerRing.scale.set(h.radius * (1.2 - 0.2 * u), 1, h.radius * (1.2 - 0.2 * u));
          if (u >= 1) {
            h.state = 'active';
            h.elapsed = 0;
            h.blastTimer = 0;
            h.blastRing.visible = true;
          }
        } else if (h.state === 'active') {
          h.voxel.position.y = 0;
          h.fillMat.opacity = 0.30 + 0.16 * pulse;
          if (!h.hitPlayer && dist <= h.radius + carRadius * 0.72) {
            h.hitPlayer = true;
            hitResult = { type: h.type, title: h.meta.hitTitle, label: h.meta.label };
          }
          if (h.elapsed > 3.5) {
            h.state = 'spent';
            h.outerMat.opacity = 0.22;
            h.fillMat.opacity = 0.08;
          }
        }
      } else if (h.type === 'spike') {
        // 0..0.38s red warning telegraph -> rapid spike eruption -> active!
        const warnDur = 0.38;
        if (h.state === 'warning') {
          const u = Math.min(1, h.elapsed / warnDur);
          h.fillMat.opacity = 0.18 + 0.28 * pulse;
          h.voxel.position.y = -1.7 + 0.35 * u;
          if (u >= 1) {
            h.state = 'active';
            h.elapsed = 0;
          }
        } else if (h.state === 'active') {
          const pop = Math.min(1, h.elapsed / 0.14);
          h.voxel.position.y = -1.35 * (1 - pop);
          h.fillMat.opacity = 0.28 + 0.16 * pulse;
          if (!h.hitPlayer && pop >= 0.4 && dist <= h.radius + carRadius * 0.65) {
            h.hitPlayer = true;
            hitResult = { type: h.type, title: h.meta.hitTitle, label: h.meta.label };
          }
        }
      } else if (h.type === 'bomb') {
        // Bomb pops out & ticks rapidly; explodes on touch OR after 1.1s!
        const pop = Math.min(1, h.elapsed / 0.22);
        const swell = 1.0 + 0.16 * Math.sin(h.elapsed * 22);
        if (h.state === 'warning') {
          h.voxel.scale.set(pop * swell, pop * swell, pop * swell);
          h.voxel.rotation.y += dt * 2.4;
          h.fillMat.opacity = 0.20 + 0.28 * pulse;
          if (dist <= h.radius * 0.85 + carRadius * 0.65 || h.elapsed >= 1.12) {
            h.state = 'active';
            h.elapsed = 0;
            h.blastTimer = 0;
            h.blastRing.visible = true;
            h.voxel.visible = false;
            if (!h.hitPlayer && dist <= h.radius * 1.15 + carRadius * 0.72) {
              h.hitPlayer = true;
              hitResult = { type: h.type, title: h.meta.hitTitle, label: h.meta.label };
            }
          }
        } else if (h.state === 'active') {
          if (h.elapsed < 0.25 && !h.hitPlayer && dist <= h.radius * 1.15 + carRadius * 0.72) {
            h.hitPlayer = true;
            hitResult = { type: h.type, title: h.meta.hitTitle, label: h.meta.label };
          }
          if (h.elapsed > 0.55) {
            h.state = 'spent';
            h.holder.visible = false;
          }
        }
      } else {
        // 'mine': rotating spiked desert landmine emerges smoothly
        const rise = Math.min(1, h.elapsed / 0.34);
        h.voxel.position.y = -1.55 * (1 - rise);
        h.voxel.rotation.y += dt * 2.8;
        h.fillMat.opacity = 0.22 + 0.22 * pulse;
        if (h.state === 'warning' && rise >= 0.75) {
          h.state = 'active';
        }
        if (h.state === 'active' && !h.hitPlayer && dist <= h.radius + carRadius * 0.65) {
          h.hitPlayer = true;
          h.blastTimer = 0;
          h.blastRing.visible = true;
          h.voxel.visible = false;
          h.state = 'spent';
          hitResult = { type: h.type, title: h.meta.hitTitle, label: h.meta.label };
        }
      }

      // Animate expanding shockwave ring on meteor impact / bomb blast
      if (h.blastTimer >= 0) {
        h.blastTimer += dt;
        const u = Math.min(1, h.blastTimer / 0.42);
        const r = h.radius * (0.6 + u * 1.45);
        h.blastRing.scale.set(r, 1, r);
        h.blastMat.opacity = Math.max(0, (1 - u) * 0.92);
        if (u >= 1) {
          h.blastTimer = -1;
          h.blastRing.visible = false;
        }
      }
    }

    return hitResult;
  }
}
