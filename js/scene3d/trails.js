import THREE from '../libs/three';
import { getTrailById } from '../config/assets-catalog';
import { assetLoader } from '../core/asset-loader';

const MAX_TREAD_BLOCKS = 480;
const VERTS_PER_QUAD = 4;
const INDICES_PER_QUAD = 6;

const PARTICLE_PRESETS = {
  solid: {
    key: 'particle_dust',
    fallback: null,
    size: 1.45,
    tint: '#F5E2C4',
    opacity: 0.72,
    life: 0.68,
    vyMin: 0.35,
    vyMax: 0.85,
    spread: 0.9,
  },
  glow: {
    key: 'particle_glow_orb',
    fallback: null,
    size: 1.05,
    tint: '#99F6E4',
    opacity: 0.92,
    life: 0.56,
    vyMin: 0.75,
    vyMax: 1.45,
    spread: 1.2,
  },
  sparkle: {
    key: 'particle_sakura_petal',
    fallback: null,
    size: 1.18,
    tint: '#FFFFFF',
    opacity: 0.96,
    life: 0.88,
    vyMin: 0.7,
    vyMax: 1.45,
    spread: 1.75,
  },
  flame: {
    key: 'particle_flame_ember',
    fallback: null,
    size: 1.38,
    tint: '#FFFFFF',
    opacity: 0.95,
    life: 0.54,
    vyMin: 1.0,
    vyMax: 1.85,
    spread: 1.1,
  },
  rainbow: {
    key: 'particle_star_spark',
    fallback: 'particle_glow_orb',
    size: 1.25,
    tint: '#FFFFFF',
    opacity: 0.96,
    life: 0.68,
    vyMin: 0.85,
    vyMax: 1.6,
    spread: 1.5,
  },
  rune: {
    key: 'particle_cyber_rune',
    fallback: null,
    size: 1.28,
    tint: '#FFFFFF',
    opacity: 0.95,
    life: 0.72,
    vyMin: 0.75,
    vyMax: 1.45,
    spread: 1.25,
  },
};

function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h * 6) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  const sector = Math.floor(h * 6) % 6;
  if (sector === 0) { r = c; g = x; }
  else if (sector === 1) { r = x; g = c; }
  else if (sector === 2) { g = c; b = x; }
  else if (sector === 3) { g = x; b = c; }
  else if (sector === 4) { r = x; b = c; }
  else { r = c; b = x; }
  return [r + m, g + m, b + m];
}

// Resample polyline into evenly spaced { x, z, fx, fz, curvature } samples for track blocks
function resampleTrackBlocks(points, stride = 1.55) {
  if (!points || points.length < 2) return [];
  const raw = [{ x: points[0].x, z: points[0].z }];
  let accum = 0;

  for (let i = 1; i < points.length; i++) {
    let prev = points[i - 1];
    const curr = points[i];
    let segLen = Math.hypot(curr.x - prev.x, curr.z - prev.z);
    if (segLen < 1e-5) continue;

    while (accum + segLen >= stride) {
      const need = stride - accum;
      const t = need / segLen;
      const nx = prev.x + (curr.x - prev.x) * t;
      const nz = prev.z + (curr.z - prev.z) * t;
      raw.push({ x: nx, z: nz });
      prev = { x: nx, z: nz };
      segLen = Math.hypot(curr.x - prev.x, curr.z - prev.z);
      accum = 0;
    }
    accum += segLen;
  }

  const out = [];
  for (let i = 0; i < raw.length; i++) {
    const prev = raw[Math.max(0, i - 1)];
    const curr = raw[i];
    const next = raw[Math.min(raw.length - 1, i + 1)];
    const tx = next.x - prev.x;
    const tz = next.z - prev.z;
    const len = Math.hypot(tx, tz) || 1;
    const fx = tx / len;
    const fz = tz / len;

    let curvature = 0;
    if (i > 0 && i < raw.length - 1) {
      const a1 = Math.atan2(curr.x - prev.x, curr.z - prev.z);
      const a2 = Math.atan2(next.x - curr.x, next.z - curr.z);
      let da = a2 - a1;
      while (da > Math.PI) da -= Math.PI * 2;
      while (da < -Math.PI) da += Math.PI * 2;
      curvature = Math.abs(da) / stride;
    }

    out.push({ x: curr.x, z: curr.z, fx, fz, curvature });
  }
  return out;
}

// Writes one 4-vertex oriented textured decal quad in XZ plane
// Vertex layout: 0=Back-Left(0,0), 1=Back-Right(1,0), 2=Front-Left(0,1), 3=Front-Right(1,1)
function writeTexturedQuad(posArr, colArr, blockIdx, {
  x,
  y,
  z,
  fx,
  fz,
  halfW,
  halfL,
  r,
  g,
  b,
  tipBoost = 1.15,
}) {
  const rx = -fz;
  const rz = fx;
  const baseV = blockIdx * VERTS_PER_QUAD * 3;
  const corners = [
    [-halfW, -halfL],
    [halfW, -halfL],
    [-halfW, halfL],
    [halfW, halfL],
  ];

  for (let k = 0; k < 4; k++) {
    const lx = corners[k][0];
    const lz = corners[k][1];
    const off = baseV + k * 3;
    posArr[off] = x + rx * lx + fx * lz;
    posArr[off + 1] = y;
    posArr[off + 2] = z + rz * lx + fz * lz;

    const shade = k >= 2 ? tipBoost : 0.88;
    colArr[off] = Math.min(1, r * shade);
    colArr[off + 1] = Math.min(1, g * shade);
    colArr[off + 2] = Math.min(1, b * shade);
  }
}

function buildQuadUVs(maxBlocks) {
  const uv = new Float32Array(maxBlocks * VERTS_PER_QUAD * 2);
  for (let i = 0; i < maxBlocks; i++) {
    const off = i * VERTS_PER_QUAD * 2;
    uv[off + 0] = 0; uv[off + 1] = 0; // Back-Left
    uv[off + 2] = 1; uv[off + 3] = 0; // Back-Right
    uv[off + 4] = 0; uv[off + 5] = 1; // Front-Left (top of texture ^)
    uv[off + 6] = 1; uv[off + 7] = 1; // Front-Right
  }
  return uv;
}

function buildQuadIndices(maxBlocks) {
  const idx = [];
  for (let i = 0; i < maxBlocks; i++) {
    const v = i * VERTS_PER_QUAD;
    idx.push(v + 0, v + 2, v + 1, v + 1, v + 2, v + 3);
  }
  return idx;
}

// High-contrast Forza Horizon 5 inspired preset racing line:
// Dark ground backing shadow + vivid cyan/blue/coral luminous chevron layer so it POPS on sunlit desert sand!
export class HorizonGuideTrack {
  constructor(points, {
    stride = 1.62,
    width = 1.65,
    blockLength = 1.02,
    y = 0.09,
    opacity = 0.96,
    fixedColor = null,
  } = {}) {
    this.blocks = resampleTrackBlocks(points, stride);
    this.width = width;
    this.blockLength = blockLength;
    this.y = y;
    this.fixedColor = fixedColor ? new THREE.Color(fixedColor) : null;
    this.lastWaveSec = -1;

    const count = Math.max(1, this.blocks.length);
    this.posArr = new Float32Array(count * VERTS_PER_QUAD * 3);
    this.colArr = new Float32Array(count * VERTS_PER_QUAD * 3);
    this.shadowPosArr = new Float32Array(count * VERTS_PER_QUAD * 3);
    this.shadowColArr = new Float32Array(count * VERTS_PER_QUAD * 3);
    this.baseColors = [];

    // High-contrast vivid palette against warm sunlit beige desert sand
    const colStraight = new THREE.Color('#00B4FF'); // Vivid electric cyan-blue
    const colCurve = new THREE.Color('#2563EB');    // Deep electric royal blue
    const colTight = new THREE.Color('#F43F5E');    // Bold apex crimson-coral

    for (let i = 0; i < this.blocks.length; i++) {
      const blk = this.blocks[i];
      let c;
      if (this.fixedColor) {
        c = this.fixedColor.clone();
      } else {
        const k = Math.min(1, blk.curvature / 0.14);
        c = k < 0.45
          ? colStraight.clone().lerp(colCurve, k / 0.45)
          : colCurve.clone().lerp(colTight, (k - 0.45) / 0.55);
      }
      this.baseColors.push(c);

      writeTexturedQuad(this.posArr, this.colArr, i, {
        x: blk.x,
        y: this.y,
        z: blk.z,
        fx: blk.fx,
        fz: blk.fz,
        halfW: width * 0.62,
        halfL: blockLength * 0.76,
        r: c.r,
        g: c.g,
        b: c.b,
      });

      // Subtle dark-navy under-glow backing makes every chevron razor-sharp over bright sand
      writeTexturedQuad(this.shadowPosArr, this.shadowColArr, i, {
        x: blk.x,
        y: this.y - 0.025,
        z: blk.z,
        fx: blk.fx,
        fz: blk.fz,
        halfW: width * 0.72,
        halfL: blockLength * 0.86,
        r: 0.04,
        g: 0.08,
        b: 0.18,
        tipBoost: 1.0,
      });
    }

    const uvs = buildQuadUVs(count);
    const indices = buildQuadIndices(this.blocks.length);

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.posArr, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colArr, 3));
    this.geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    this.geometry.setIndex(indices);
    this.geometry.setDrawRange(0, this.blocks.length * INDICES_PER_QUAD);

    this.shadowGeo = new THREE.BufferGeometry();
    this.shadowGeo.setAttribute('position', new THREE.BufferAttribute(this.shadowPosArr, 3));
    this.shadowGeo.setAttribute('color', new THREE.BufferAttribute(this.shadowColArr, 3));
    this.shadowGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    this.shadowGeo.setIndex(indices);
    this.shadowGeo.setDrawRange(0, this.blocks.length * INDICES_PER_QUAD);

    // IMPORTANT: Construct materials FIRST before calling assetLoader.getTexture (which may invoke onReady synchronously!)
    this.material = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity,
      alphaTest: 0.02,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    this.shadowMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: opacity * 0.48,
      alphaTest: 0.02,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    this.fgMesh = new THREE.Mesh(this.geometry, this.material);
    this.fgMesh.renderOrder = 3;

    this.shadowMesh = new THREE.Mesh(this.shadowGeo, this.shadowMat);
    this.shadowMesh.renderOrder = 2;

    this.mesh = new THREE.Group();
    this.mesh.add(this.shadowMesh);
    this.mesh.add(this.fgMesh);

    const chevronTex = assetLoader.getTexture('trail_chevron_energy', {
      onReady: (tex) => {
        if (this.material) {
          this.material.map = tex;
          this.material.needsUpdate = true;
        }
        if (this.shadowMat) {
          this.shadowMat.map = tex;
          this.shadowMat.needsUpdate = true;
        }
      },
    });
    if (chevronTex) {
      this.material.map = chevronTex;
      this.shadowMat.map = chevronTex;
    }
  }

  setVisibleOpacity(opacity) {
    this.mesh.visible = opacity > 0.02;
    this.material.opacity = opacity;
    this.shadowMat.opacity = opacity * 0.48;
  }

  // Flowing directional energy wave moving along the track (throttled to ~24fps to cut VBO uploads)
  update(nowSec) {
    if (!this.mesh.visible || this.blocks.length === 0) return;
    if (this.lastWaveSec >= 0 && Math.abs(nowSec - this.lastWaveSec) < 0.042) return;
    this.lastWaveSec = nowSec;
    const waveSpeed = 6.5;
    for (let i = 0; i < this.blocks.length; i++) {
      const base = this.baseColors[i];
      const pulse = 0.5 + 0.5 * Math.sin(i * 0.55 - nowSec * waveSpeed);
      const boost = 0.85 + pulse * 0.35;
      const baseV = i * VERTS_PER_QUAD * 3;
      for (let k = 0; k < VERTS_PER_QUAD; k++) {
        const shade = (k >= 2 ? 1.15 : 0.9) * boost;
        const off = baseV + k * 3;
        this.colArr[off] = Math.min(1, base.r * shade);
        this.colArr[off + 1] = Math.min(1, base.g * shade);
        this.colArr[off + 2] = Math.min(1, base.b * shade);
      }
    }
    this.geometry.attributes.color.needsUpdate = true;
  }
}

// Player's live trail: textured tread/energy decals + per-style AI VFX particle sprites
export class DynamicTrailRibbon {
  constructor(trailId = 'sand_orange', width = 1.12) {
    this.trailSpec = getTrailById(trailId);
    this.width = width;
    this.blockLength = 0.76;
    this.stride = 1.16;
    this.blocks = [];
    this.lastBlockPos = null;

    this.posArr = new Float32Array(MAX_TREAD_BLOCKS * VERTS_PER_QUAD * 3);
    this.colArr = new Float32Array(MAX_TREAD_BLOCKS * VERTS_PER_QUAD * 3);

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.posArr, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(this.colArr, 3));
    this.geometry.setAttribute('uv', new THREE.BufferAttribute(buildQuadUVs(MAX_TREAD_BLOCKS), 2));
    this.geometry.setIndex(buildQuadIndices(MAX_TREAD_BLOCKS));
    this.geometry.setDrawRange(0, 0);

    this.material = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      alphaTest: 0.02,
      side: THREE.DoubleSide,
      depthWrite: false,
    });

    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;

    // Textured VFX particles behind the vehicle (dust / glow orbs / sakura petals / flames / stars / runes)
    this.sparkCount = 42;
    this.sparkPos = new Float32Array(this.sparkCount * 3);
    this.sparkMeta = [];
    for (let i = 0; i < this.sparkCount; i++) {
      this.sparkMeta.push({ life: 0, maxLife: 0.6, vx: 0, vy: 0, vz: 0 });
      this.sparkPos[i * 3 + 1] = -999;
    }
    this.sparkGeo = new THREE.BufferGeometry();
    this.sparkGeo.setAttribute('position', new THREE.BufferAttribute(this.sparkPos, 3));
    this.sparkMat = new THREE.PointsMaterial({
      color: '#FFFFFF',
      size: 1.2,
      transparent: true,
      opacity: 0.92,
      alphaTest: 0.02,
      blending: THREE.NormalBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });
    this.sparks = new THREE.Points(this.sparkGeo, this.sparkMat);
    this.sparks.frustumCulled = false;
    this.sparks.renderOrder = 6;

    this.group = new THREE.Group();
    this.group.add(this.mesh);
    this.group.add(this.sparks);
    this.sparkCursor = 0;
    this.activePreset = PARTICLE_PRESETS.solid;

    this.applyTrailMaterials();
  }

  applyTrailMaterials() {
    const style = this.trailSpec.style || 'solid';
    const trailTexKey = style === 'solid' ? 'trail_tread_sand' : 'trail_chevron_energy';
    const trailTex = assetLoader.getTexture(trailTexKey, {
      onReady: (tex) => {
        if ((this.trailSpec.style === 'solid' ? 'trail_tread_sand' : 'trail_chevron_energy') === trailTexKey) {
          this.material.map = tex;
          this.material.needsUpdate = true;
        }
      },
    });
    this.material.map = trailTex || null;
    this.material.opacity = style === 'solid' ? 0.94 : 0.97;
    this.material.needsUpdate = true;

    const preset = PARTICLE_PRESETS[style] || PARTICLE_PRESETS.solid;
    this.activePreset = preset;
    const sparkTex = assetLoader.getTextureWithFallback(preset.key, preset.fallback, {
      onReady: (tex) => {
        if (this.activePreset === preset) {
          this.sparkMat.map = tex;
          this.sparkMat.needsUpdate = true;
        }
      },
    });
    this.sparkMat.map = sparkTex || null;
    this.sparkMat.color.set(preset.tint);
    this.sparkMat.size = preset.size;
    this.sparkMat.opacity = preset.opacity;
    this.sparkMat.needsUpdate = true;
    this.sparks.visible = true;
  }

  hasParticles() {
    return true;
  }

  setTrailStyle(trailId, width = 1.12) {
    this.trailSpec = getTrailById(trailId);
    this.width = width;
    this.applyTrailMaterials();
    this.rebuildVertices(0, false, true);
  }

  reset() {
    this.blocks = [];
    this.lastBlockPos = null;
    this.geometry.setDrawRange(0, 0);
    for (let i = 0; i < this.sparkCount; i++) {
      this.sparkMeta[i].life = 0;
      this.sparkPos[i * 3 + 1] = -999;
    }
    this.sparkGeo.attributes.position.needsUpdate = true;
  }

  pushPoint(x, z, nowSec, heading = null, force = false) {
    if (this.blocks.length >= MAX_TREAD_BLOCKS) return;

    if (!this.lastBlockPos) {
      const fx = heading !== null ? Math.sin(heading) : 1;
      const fz = heading !== null ? Math.cos(heading) : 0;
      this.lastBlockPos = { x, z };
      if (force) {
        this.blocks.push({ x, z, fx, fz, t: nowSec });
      }
      return;
    }

    const dx = x - this.lastBlockPos.x;
    const dz = z - this.lastBlockPos.z;
    const dist = Math.hypot(dx, dz);
    if (!force && dist < this.stride) return;

    const fx = heading !== null ? Math.sin(heading) : (dist > 1e-4 ? dx / dist : 1);
    const fz = heading !== null ? Math.cos(heading) : (dist > 1e-4 ? dz / dist : 0);

    this.blocks.push({ x, z, fx, fz, t: nowSec });
    this.lastBlockPos = { x, z };

    if (this.hasParticles()) {
      const preset = this.activePreset || PARTICLE_PRESETS.solid;
      const burstCount = this.trailSpec.style === 'solid' ? 1 : 2;
      for (let b = 0; b < burstCount; b++) {
        const idx = this.sparkCursor % this.sparkCount;
        this.sparkCursor += 1;
        const m = this.sparkMeta[idx];
        m.life = preset.life * (0.8 + Math.random() * 0.4);
        m.maxLife = m.life;
        m.vx = (Math.random() - 0.5) * preset.spread - fx * 0.45;
        m.vy = preset.vyMin + Math.random() * (preset.vyMax - preset.vyMin);
        m.vz = (Math.random() - 0.5) * preset.spread - fz * 0.45;
        this.sparkPos[idx * 3] = x - fx * 0.5 + (Math.random() - 0.5) * 0.55;
        this.sparkPos[idx * 3 + 1] = 0.34;
        this.sparkPos[idx * 3 + 2] = z - fz * 0.5 + (Math.random() - 0.5) * 0.55;
      }
    }
  }

  updateSparks(dt) {
    if (!this.sparks.visible) return;
    const style = this.trailSpec.style;
    for (let i = 0; i < this.sparkCount; i++) {
      const m = this.sparkMeta[i];
      if (m.life > 0) {
        m.life -= dt;
        this.sparkPos[i * 3] += m.vx * dt;
        this.sparkPos[i * 3 + 1] += m.vy * dt;
        this.sparkPos[i * 3 + 2] += m.vz * dt;
        if (style === 'sparkle') {
          m.vy -= 0.7 * dt;
        }
      } else {
        this.sparkPos[i * 3 + 1] = -999;
      }
    }
    this.sparkGeo.attributes.position.needsUpdate = true;
  }

  rebuildVertices(nowSec, fadeMode = false, revealAll = false) {
    const count = this.blocks.length;
    if (count === 0) {
      this.geometry.setDrawRange(0, 0);
      return;
    }

    const baseCol = new THREE.Color(this.trailSpec.color);
    const glowCol = new THREE.Color(this.trailSpec.glowColor);
    const style = this.trailSpec.style;
    const isSolid = style === 'solid';

    if (style === 'rainbow') {
      const rgb = hslToRgb((nowSec * 0.35) % 1, 0.9, 0.72);
      this.sparkMat.color.setRGB(rgb[0], rgb[1], rgb[2]);
    }

    for (let i = 0; i < count; i++) {
      const blk = this.blocks[i];
      let scale = 1;
      if (fadeMode && !revealAll) {
        const age = nowSec - blk.t;
        scale = Math.max(0, 1 - age / 3.0);
      }

      let r = baseCol.r;
      let g = baseCol.g;
      let b = baseCol.b;
      if (style === 'rainbow') {
        const rgb = hslToRgb(((i * 0.055) - nowSec * 0.28 + 10) % 1, 0.94, 0.58);
        r = rgb[0]; g = rgb[1]; b = rgb[2];
      } else if (style === 'flame') {
        const pulse = 0.5 + 0.5 * Math.sin(i * 0.7 - nowSec * 7.5);
        r = THREE.MathUtils.lerp(baseCol.r, glowCol.r, pulse);
        g = THREE.MathUtils.lerp(baseCol.g, glowCol.g, pulse);
        b = THREE.MathUtils.lerp(baseCol.b, glowCol.b, pulse);
      } else if (style === 'rune') {
        const pulse = (i % 2 === 0) ? 1 : 0.42;
        r = THREE.MathUtils.lerp(baseCol.r, glowCol.r, pulse);
        g = THREE.MathUtils.lerp(baseCol.g, glowCol.g, pulse);
        b = THREE.MathUtils.lerp(baseCol.b, glowCol.b, pulse);
      } else if (style === 'glow' || style === 'sparkle') {
        const pulse = 0.35 + 0.35 * Math.sin(i * 0.5 - nowSec * 4.5);
        r = THREE.MathUtils.lerp(baseCol.r, glowCol.r, pulse);
        g = THREE.MathUtils.lerp(baseCol.g, glowCol.g, pulse);
        b = THREE.MathUtils.lerp(baseCol.b, glowCol.b, pulse);
      }

      writeTexturedQuad(this.posArr, this.colArr, i, {
        x: blk.x,
        y: 0.14,
        z: blk.z,
        fx: blk.fx,
        fz: blk.fz,
        halfW: this.width * (isSolid ? 0.56 : 0.64) * scale,
        halfL: this.blockLength * (isSolid ? 0.92 : 0.76) * scale,
        r,
        g,
        b,
        tipBoost: isSolid ? 1.02 : 1.18,
      });
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.color.needsUpdate = true;
    this.geometry.setDrawRange(0, count * INDICES_PER_QUAD);
  }
}
