(function (tt, dy) {
if (!dy) throw new Error('[dy] 请通过互动内容入口加载此模块');
return function () {
var __douyinInteractBridgeEnv = require("../dy-web-env.js").env;
(function (__douyinInteractBridgeWin, __douyinInteractBridgeLoadDetail) {
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// stdin.js
var import_chunk_3G3L42YW = require("./chunk-3G3L42YW.js");
var VEHICLE_STACK_SPECS = {
  desert_kart: {
    assetKey: "stack_vehicle_desert_kart",
    sliceCount: 20,
    frameCount: 6,
    width: 2.05,
    depth: 2.56,
    height: 1.32,
    subLayers: 2,
    shadowRadiusX: 1.05,
    shadowRadiusZ: 1.32,
    shadowOpacity: 0.28,
    animRate: 3.2,
    arrowZ: 1.62
  },
  farm_tractor: {
    assetKey: "stack_vehicle_farm_tractor",
    sliceCount: 24,
    frameCount: 6,
    width: 2.22,
    depth: 2.6,
    height: 1.58,
    subLayers: 2,
    shadowRadiusX: 1.15,
    shadowRadiusZ: 1.36,
    shadowOpacity: 0.3,
    animRate: 2.6,
    arrowZ: 1.68
  },
  snow_plow: {
    assetKey: "stack_vehicle_snow_plow",
    sliceCount: 22,
    frameCount: 6,
    width: 2.38,
    depth: 2.76,
    height: 1.48,
    subLayers: 2,
    shadowRadiusX: 1.24,
    shadowRadiusZ: 1.42,
    shadowOpacity: 0.3,
    animRate: 3,
    arrowZ: 1.76
  },
  banana_boat: {
    assetKey: "stack_vehicle_banana_boat",
    sliceCount: 20,
    frameCount: 6,
    width: 1.98,
    depth: 2.9,
    height: 1.34,
    subLayers: 2,
    shadowRadiusX: 1.02,
    shadowRadiusZ: 1.48,
    shadowOpacity: 0.28,
    animRate: 3.3,
    arrowZ: 1.82
  },
  cyber_moto: {
    assetKey: "stack_vehicle_cyber_moto",
    sliceCount: 20,
    frameCount: 6,
    width: 1.82,
    depth: 2.86,
    height: 1.32,
    subLayers: 2,
    shadowRadiusX: 0.92,
    shadowRadiusZ: 1.44,
    shadowOpacity: 0.28,
    animRate: 3.8,
    arrowZ: 1.78
  },
  ufo_saucer: {
    assetKey: "stack_vehicle_ufo_saucer",
    sliceCount: 20,
    frameCount: 6,
    width: 2.55,
    depth: 2.55,
    height: 1.42,
    subLayers: 2,
    shadowRadiusX: 1.28,
    shadowRadiusZ: 1.28,
    shadowOpacity: 0.24,
    hoverMode: true,
    animRate: 7.5,
    arrowZ: 1.66
  }
};
function createVehicleMesh(vehicleId) {
  const spec = (0, import_chunk_3G3L42YW.getVehicleById)(vehicleId);
  const stackSpec = VEHICLE_STACK_SPECS[spec.id] || VEHICLE_STACK_SPECS.desert_kart;
  const root = new import_chunk_3G3L42YW.three_default.Group();
  const stackBody = (0, import_chunk_3G3L42YW.createSpriteStackGroup)({
    assetKey: stackSpec.assetKey,
    sliceCount: stackSpec.sliceCount,
    frameCount: stackSpec.frameCount,
    width: stackSpec.width,
    depth: stackSpec.depth,
    height: stackSpec.height,
    subLayers: stackSpec.subLayers,
    shadowRadiusX: stackSpec.shadowRadiusX,
    shadowRadiusZ: stackSpec.shadowRadiusZ,
    shadowOpacity: stackSpec.shadowOpacity
  });
  root.add(stackBody);
  let ufoBeam = null;
  if (stackSpec.hoverMode) {
    ufoBeam = new import_chunk_3G3L42YW.three_default.Mesh(
      new import_chunk_3G3L42YW.three_default.ConeGeometry(0.92, 0.72, 16, 1, true),
      new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
        color: spec.accentColor || "#4ADE80",
        transparent: true,
        opacity: 0.22,
        side: import_chunk_3G3L42YW.three_default.DoubleSide,
        depthWrite: false
      })
    );
    ufoBeam.position.y = 0.28;
    root.add(ufoBeam);
  }
  const arrow = new import_chunk_3G3L42YW.three_default.Mesh(
    new import_chunk_3G3L42YW.three_default.ConeGeometry(0.24, 0.5, 4),
    new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.72 })
  );
  arrow.rotation.x = Math.PI / 2;
  arrow.position.set(0, 0.14, stackSpec.arrowZ || 1.65);
  root.add(arrow);
  let animTime = 0;
  let frameCursor = 0;
  const hoverMode = Boolean(stackSpec.hoverMode);
  const animRate = stackSpec.animRate || 3.2;
  root.userData.updateAnim = (dt, speed, steerVisual = 0) => {
    animTime += dt;
    if (hoverMode) {
      frameCursor += dt * animRate;
      if (stackBody.userData.setAnimFrame) {
        stackBody.userData.setAnimFrame(Math.floor(frameCursor));
      }
      const bob = Math.sin(animTime * 4.2) * 0.14;
      stackBody.position.y = 0.22 + bob;
      if (ufoBeam) {
        ufoBeam.rotation.y += dt * 2.8;
        ufoBeam.position.y = 0.26 + bob * 0.5;
      }
    } else {
      if (speed > 0.2) {
        frameCursor += speed * dt * animRate;
        if (stackBody.userData.setAnimFrame) {
          stackBody.userData.setAnimFrame(Math.floor(frameCursor));
        }
      }
      const moveFactor = Math.min(1, speed / 6);
      root.position.y = moveFactor * Math.abs(Math.sin(animTime * 18)) * 0.045;
    }
    root.rotation.z = import_chunk_3G3L42YW.three_default.MathUtils.lerp(root.rotation.z, -steerVisual * 0.14, Math.min(1, dt * 10));
  };
  return root;
}
var MAX_TREAD_BLOCKS = 1800;
var VERTS_PER_QUAD = 4;
var INDICES_PER_QUAD = 6;
function hslToRgb(h, s, l) {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(h * 6 % 2 - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  const sector = Math.floor(h * 6) % 6;
  if (sector === 0) {
    r = c;
    g = x;
  } else if (sector === 1) {
    r = x;
    g = c;
  } else if (sector === 2) {
    g = c;
    b = x;
  } else if (sector === 3) {
    g = x;
    b = c;
  } else if (sector === 4) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }
  return [r + m, g + m, b + m];
}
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
  tipBoost = 1.15
}) {
  const rx = -fz;
  const rz = fx;
  const baseV = blockIdx * VERTS_PER_QUAD * 3;
  const corners = [
    [-halfW, -halfL],
    [halfW, -halfL],
    [-halfW, halfL],
    [halfW, halfL]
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
    uv[off + 0] = 0;
    uv[off + 1] = 0;
    uv[off + 2] = 1;
    uv[off + 3] = 0;
    uv[off + 4] = 0;
    uv[off + 5] = 1;
    uv[off + 6] = 1;
    uv[off + 7] = 1;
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
var HorizonGuideTrack = class {
  constructor(points, {
    stride = 1.62,
    width = 1.65,
    blockLength = 1.02,
    y = 0.09,
    opacity = 0.96,
    fixedColor = null
  } = {}) {
    this.blocks = resampleTrackBlocks(points, stride);
    this.width = width;
    this.blockLength = blockLength;
    this.y = y;
    this.fixedColor = fixedColor ? new import_chunk_3G3L42YW.three_default.Color(fixedColor) : null;
    this.lastWaveSec = -1;
    const count = Math.max(1, this.blocks.length);
    this.posArr = new Float32Array(count * VERTS_PER_QUAD * 3);
    this.colArr = new Float32Array(count * VERTS_PER_QUAD * 3);
    this.shadowPosArr = new Float32Array(count * VERTS_PER_QUAD * 3);
    this.shadowColArr = new Float32Array(count * VERTS_PER_QUAD * 3);
    this.baseColors = [];
    const colStraight = new import_chunk_3G3L42YW.three_default.Color("#00B4FF");
    const colCurve = new import_chunk_3G3L42YW.three_default.Color("#2563EB");
    const colTight = new import_chunk_3G3L42YW.three_default.Color("#F43F5E");
    for (let i = 0; i < this.blocks.length; i++) {
      const blk = this.blocks[i];
      let c;
      if (this.fixedColor) {
        c = this.fixedColor.clone();
      } else {
        const k = Math.min(1, blk.curvature / 0.14);
        c = k < 0.45 ? colStraight.clone().lerp(colCurve, k / 0.45) : colCurve.clone().lerp(colTight, (k - 0.45) / 0.55);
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
        b: c.b
      });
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
        tipBoost: 1
      });
    }
    const uvs = buildQuadUVs(count);
    const indices = buildQuadIndices(this.blocks.length);
    this.geometry = new import_chunk_3G3L42YW.three_default.BufferGeometry();
    this.geometry.setAttribute("position", new import_chunk_3G3L42YW.three_default.BufferAttribute(this.posArr, 3));
    this.geometry.setAttribute("color", new import_chunk_3G3L42YW.three_default.BufferAttribute(this.colArr, 3));
    this.geometry.setAttribute("uv", new import_chunk_3G3L42YW.three_default.BufferAttribute(uvs, 2));
    this.geometry.setIndex(indices);
    this.geometry.setDrawRange(0, this.blocks.length * INDICES_PER_QUAD);
    this.shadowGeo = new import_chunk_3G3L42YW.three_default.BufferGeometry();
    this.shadowGeo.setAttribute("position", new import_chunk_3G3L42YW.three_default.BufferAttribute(this.shadowPosArr, 3));
    this.shadowGeo.setAttribute("color", new import_chunk_3G3L42YW.three_default.BufferAttribute(this.shadowColArr, 3));
    this.shadowGeo.setAttribute("uv", new import_chunk_3G3L42YW.three_default.BufferAttribute(uvs, 2));
    this.shadowGeo.setIndex(indices);
    this.shadowGeo.setDrawRange(0, this.blocks.length * INDICES_PER_QUAD);
    this.material = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity,
      alphaTest: 0.02,
      side: import_chunk_3G3L42YW.three_default.DoubleSide,
      depthWrite: false
    });
    this.shadowMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: opacity * 0.48,
      alphaTest: 0.02,
      side: import_chunk_3G3L42YW.three_default.DoubleSide,
      depthWrite: false
    });
    this.fgMesh = new import_chunk_3G3L42YW.three_default.Mesh(this.geometry, this.material);
    this.fgMesh.renderOrder = 3;
    this.shadowMesh = new import_chunk_3G3L42YW.three_default.Mesh(this.shadowGeo, this.shadowMat);
    this.shadowMesh.renderOrder = 2;
    this.mesh = new import_chunk_3G3L42YW.three_default.Group();
    this.mesh.add(this.shadowMesh);
    this.mesh.add(this.fgMesh);
    const chevronTex = import_chunk_3G3L42YW.assetLoader.getTexture("trail_chevron_energy", {
      onReady: (tex) => {
        if (this.material) {
          this.material.map = tex;
          this.material.needsUpdate = true;
        }
        if (this.shadowMat) {
          this.shadowMat.map = tex;
          this.shadowMat.needsUpdate = true;
        }
      }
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
};
var DynamicTrailRibbon = class {
  constructor(trailId = "sand_orange", width = 1.12, vfxId = "vfx_dust") {
    this.trailSpec = (0, import_chunk_3G3L42YW.getTrailById)(trailId);
    this.vfxSpec = (0, import_chunk_3G3L42YW.getVfxById)(vfxId);
    this.width = width;
    this.blockLength = 0.76;
    this.stride = 1.16;
    this.blocks = [];
    this.lastBlockPos = null;
    this.posArr = new Float32Array(MAX_TREAD_BLOCKS * VERTS_PER_QUAD * 3);
    this.colArr = new Float32Array(MAX_TREAD_BLOCKS * VERTS_PER_QUAD * 3);
    this.geometry = new import_chunk_3G3L42YW.three_default.BufferGeometry();
    this.geometry.setAttribute("position", new import_chunk_3G3L42YW.three_default.BufferAttribute(this.posArr, 3));
    this.geometry.setAttribute("color", new import_chunk_3G3L42YW.three_default.BufferAttribute(this.colArr, 3));
    this.geometry.setAttribute("uv", new import_chunk_3G3L42YW.three_default.BufferAttribute(buildQuadUVs(MAX_TREAD_BLOCKS), 2));
    this.geometry.setIndex(buildQuadIndices(MAX_TREAD_BLOCKS));
    this.geometry.setDrawRange(0, 0);
    this.material = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.96,
      alphaTest: 0.02,
      side: import_chunk_3G3L42YW.three_default.DoubleSide,
      depthWrite: false
    });
    this.mesh = new import_chunk_3G3L42YW.three_default.Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 4;
    this.sparkCount = 42;
    this.sparkPos = new Float32Array(this.sparkCount * 3);
    this.sparkMeta = [];
    for (let i = 0; i < this.sparkCount; i++) {
      this.sparkMeta.push({ life: 0, maxLife: 0.6, vx: 0, vy: 0, vz: 0 });
      this.sparkPos[i * 3 + 1] = -999;
    }
    this.sparkGeo = new import_chunk_3G3L42YW.three_default.BufferGeometry();
    this.sparkGeo.setAttribute("position", new import_chunk_3G3L42YW.three_default.BufferAttribute(this.sparkPos, 3));
    this.sparkMat = new import_chunk_3G3L42YW.three_default.PointsMaterial({
      color: "#FFFFFF",
      size: 1.2,
      transparent: true,
      opacity: 0.92,
      alphaTest: 0.02,
      blending: import_chunk_3G3L42YW.three_default.NormalBlending,
      depthWrite: false,
      sizeAttenuation: true
    });
    this.sparks = new import_chunk_3G3L42YW.three_default.Points(this.sparkGeo, this.sparkMat);
    this.sparks.frustumCulled = false;
    this.sparks.renderOrder = 6;
    this.group = new import_chunk_3G3L42YW.three_default.Group();
    this.group.add(this.mesh);
    this.group.add(this.sparks);
    this.sparkCursor = 0;
    this.applyTrailMaterial();
    this.applyVfxMaterial();
  }
  applyTrailMaterial() {
    const style = this.trailSpec.style || "solid";
    const trailTexKey = style === "solid" ? "trail_tread_sand" : "trail_chevron_energy";
    const trailTex = import_chunk_3G3L42YW.assetLoader.getTexture(trailTexKey, {
      onReady: (tex) => {
        if ((this.trailSpec.style === "solid" ? "trail_tread_sand" : "trail_chevron_energy") === trailTexKey) {
          this.material.map = tex;
          this.material.needsUpdate = true;
        }
      }
    });
    this.material.map = trailTex || null;
    this.material.opacity = style === "solid" ? 0.94 : 0.97;
    this.material.needsUpdate = true;
  }
  applyVfxMaterial() {
    const vfx = this.vfxSpec || (0, import_chunk_3G3L42YW.getVfxById)("vfx_dust");
    const sparkTex = import_chunk_3G3L42YW.assetLoader.getTextureWithFallback(vfx.particleKey, vfx.fallbackKey, {
      onReady: (tex) => {
        if (this.vfxSpec === vfx) {
          this.sparkMat.map = tex;
          this.sparkMat.needsUpdate = true;
        }
      }
    });
    this.sparkMat.map = sparkTex || null;
    this.sparkMat.color.set(vfx.tint || "#FFFFFF");
    this.sparkMat.size = vfx.size || 1.25;
    this.sparkMat.opacity = vfx.opacity != null ? vfx.opacity : 0.92;
    this.sparkMat.needsUpdate = true;
    this.sparks.visible = true;
  }
  hasParticles() {
    return true;
  }
  setTrailStyle(trailId, width = 1.12, vfxId = null) {
    if (trailId) {
      this.trailSpec = (0, import_chunk_3G3L42YW.getTrailById)(trailId);
    }
    this.width = width;
    this.applyTrailMaterial();
    if (vfxId) {
      this.vfxSpec = (0, import_chunk_3G3L42YW.getVfxById)(vfxId);
      this.applyVfxMaterial();
    }
    this.rebuildVertices(0, false, true);
  }
  setVfxStyle(vfxId) {
    this.vfxSpec = (0, import_chunk_3G3L42YW.getVfxById)(vfxId);
    this.applyVfxMaterial();
  }
  emitSparksAt(x, z, fx, fz) {
    if (!this.hasParticles()) return;
    const vfx = this.vfxSpec || (0, import_chunk_3G3L42YW.getVfxById)("vfx_dust");
    const rx = -fz;
    const rz = fx;
    const wheelSides = [-0.56, 0.56];
    for (let b = 0; b < wheelSides.length; b++) {
      const side = wheelSides[b];
      const idx = this.sparkCursor % this.sparkCount;
      this.sparkCursor += 1;
      const m = this.sparkMeta[idx];
      m.life = vfx.life * (0.8 + Math.random() * 0.4);
      m.maxLife = m.life;
      m.vx = (Math.random() - 0.5) * vfx.spread - fx * 0.55 + rx * side * 0.3;
      m.vy = vfx.vyMin + Math.random() * (vfx.vyMax - vfx.vyMin);
      m.vz = (Math.random() - 0.5) * vfx.spread - fz * 0.55 + rz * side * 0.3;
      this.sparkPos[idx * 3] = x - fx * 0.72 + rx * side + (Math.random() - 0.5) * 0.2;
      this.sparkPos[idx * 3 + 1] = 0.28;
      this.sparkPos[idx * 3 + 2] = z - fz * 0.72 + rz * side + (Math.random() - 0.5) * 0.2;
    }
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
      const fx2 = heading !== null ? Math.sin(heading) : 1;
      const fz2 = heading !== null ? Math.cos(heading) : 0;
      this.lastBlockPos = { x, z };
      if (force) {
        this.blocks.push({ x, z, fx: fx2, fz: fz2, t: nowSec });
      }
      return;
    }
    const dx = x - this.lastBlockPos.x;
    const dz = z - this.lastBlockPos.z;
    const dist = Math.hypot(dx, dz);
    if (!force && dist < this.stride) return;
    const fx = heading !== null ? Math.sin(heading) : dist > 1e-4 ? dx / dist : 1;
    const fz = heading !== null ? Math.cos(heading) : dist > 1e-4 ? dz / dist : 0;
    this.blocks.push({ x, z, fx, fz, t: nowSec });
    this.lastBlockPos = { x, z };
    this.emitSparksAt(x, z, fx, fz);
  }
  updateSparks(dt) {
    if (!this.sparks.visible) return;
    const gravity = this.vfxSpec && this.vfxSpec.gravity || 0;
    for (let i = 0; i < this.sparkCount; i++) {
      const m = this.sparkMeta[i];
      if (m.life > 0) {
        m.life -= dt;
        this.sparkPos[i * 3] += m.vx * dt;
        this.sparkPos[i * 3 + 1] += m.vy * dt;
        this.sparkPos[i * 3 + 2] += m.vz * dt;
        if (gravity > 0) {
          m.vy -= gravity * dt;
        }
      } else {
        this.sparkPos[i * 3 + 1] = -999;
      }
    }
    this.sparkGeo.attributes.position.needsUpdate = true;
  }
  rebuildVertices(nowSec, fadeMode = false, revealAll = false) {
    if (this.vfxSpec && this.vfxSpec.rainbowTint) {
      const rgb = hslToRgb(nowSec * 0.35 % 1, 0.9, 0.72);
      this.sparkMat.color.setRGB(rgb[0], rgb[1], rgb[2]);
    }
    const count = this.blocks.length;
    if (count === 0) {
      this.geometry.setDrawRange(0, 0);
      return;
    }
    const baseCol = new import_chunk_3G3L42YW.three_default.Color(this.trailSpec.color);
    const glowCol = new import_chunk_3G3L42YW.three_default.Color(this.trailSpec.glowColor);
    const style = this.trailSpec.style;
    const isSolid = style === "solid";
    for (let i = 0; i < count; i++) {
      const blk = this.blocks[i];
      let scale = 1;
      if (fadeMode && !revealAll) {
        const age = nowSec - blk.t;
        scale = Math.max(0, 1 - age / 3);
      }
      let r = baseCol.r;
      let g = baseCol.g;
      let b = baseCol.b;
      if (style === "rainbow") {
        const rgb = hslToRgb((i * 0.055 - nowSec * 0.28 + 10) % 1, 0.94, 0.58);
        r = rgb[0];
        g = rgb[1];
        b = rgb[2];
      } else if (style === "flame") {
        const pulse = 0.5 + 0.5 * Math.sin(i * 0.7 - nowSec * 7.5);
        r = import_chunk_3G3L42YW.three_default.MathUtils.lerp(baseCol.r, glowCol.r, pulse);
        g = import_chunk_3G3L42YW.three_default.MathUtils.lerp(baseCol.g, glowCol.g, pulse);
        b = import_chunk_3G3L42YW.three_default.MathUtils.lerp(baseCol.b, glowCol.b, pulse);
      } else if (style === "rune") {
        const pulse = i % 2 === 0 ? 1 : 0.42;
        r = import_chunk_3G3L42YW.three_default.MathUtils.lerp(baseCol.r, glowCol.r, pulse);
        g = import_chunk_3G3L42YW.three_default.MathUtils.lerp(baseCol.g, glowCol.g, pulse);
        b = import_chunk_3G3L42YW.three_default.MathUtils.lerp(baseCol.b, glowCol.b, pulse);
      } else if (style === "glow" || style === "sparkle") {
        const pulse = 0.35 + 0.35 * Math.sin(i * 0.5 - nowSec * 4.5);
        r = import_chunk_3G3L42YW.three_default.MathUtils.lerp(baseCol.r, glowCol.r, pulse);
        g = import_chunk_3G3L42YW.three_default.MathUtils.lerp(baseCol.g, glowCol.g, pulse);
        b = import_chunk_3G3L42YW.three_default.MathUtils.lerp(baseCol.b, glowCol.b, pulse);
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
        tipBoost: isSolid ? 1.02 : 1.18
      });
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.color.needsUpdate = true;
    this.geometry.setDrawRange(0, count * INDICES_PER_QUAD);
  }
};
var MysteryBoxManager = class {
  constructor() {
    this.boxes = [];
    this.group = new import_chunk_3G3L42YW.three_default.Group();
    this.sharedCubeGeo = new import_chunk_3G3L42YW.three_default.BoxGeometry(1.48, 1.48, 1.48);
    this.sharedHaloGeo = new import_chunk_3G3L42YW.three_default.RingGeometry(0.92, 1.34, 24);
    this.sharedHaloGeo.rotateX(-Math.PI / 2);
  }
  clear() {
    while (this.group.children.length > 0) {
      const child = this.group.children[0];
      this.group.remove(child);
      child.traverse((node) => {
        if (node.material && typeof node.material.dispose === "function") {
          node.material.dispose();
        }
      });
    }
    this.boxes = [];
  }
  spawnForLevel(level, stagePoints = null, stageLandmarks = null) {
    this.clear();
    const pts = stagePoints || level && level.points;
    if (!pts || pts.length < 10) return;
    const landmarks = stageLandmarks || level && level.landmarksPool || [];
    const cumLen = [0];
    let totalLen = 0;
    for (let i = 1; i < pts.length; i++) {
      totalLen += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      cumLen.push(totalLen);
    }
    if (totalLen < 24) return;
    const baseSpeed = level && level.difficulty && level.difficulty.speedMode === "fast" ? import_chunk_3G3L42YW.PHYSICS.SPEED_FAST : import_chunk_3G3L42YW.PHYSICS.SPEED_NORMAL;
    const speed = level && level.mode === "mega" ? baseSpeed * 1.24 : baseSpeed;
    const minSpacing = speed * 5.4;
    const idealSpacing = speed * 7.6;
    const usableLen = totalLen * 0.72;
    const maxCap = level && level.mode === "mega" ? 7 : 4;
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
    const boxTex = import_chunk_3G3L42YW.assetLoader.getTexture("world_mystery_box", {
      onReady: (tex) => {
        for (const b of this.boxes) {
          if (b.cubeMat) {
            b.cubeMat.map = tex;
            b.cubeMat.color.set("#FFFFFF");
            b.cubeMat.needsUpdate = true;
          }
        }
      }
    });
    const seed = level && level.levelId || 1;
    for (let i = 0; i < count; i++) {
      const frac = count === 1 ? 0.5 : startFrac + i / (count - 1) * (endFrac - startFrac);
      const sample = sampleAtFrac(frac);
      const baseOff = seed === 1 && i === 0 ? 2.6 : 3.8 + (seed * 7 + i * 11) % 3 * 1.15;
      let side = (i + seed) % 2 === 0 ? 1 : -1;
      let bx = sample.x + sample.rx * side * baseOff;
      let bz = sample.z + sample.rz * side * baseOff;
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
      const holder = new import_chunk_3G3L42YW.three_default.Group();
      holder.position.set(bx, 0, bz);
      const cubeMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
        map: boxTex || null,
        color: boxTex ? "#FFFFFF" : "#FACC15",
        transparent: true,
        opacity: 0.96
      });
      const cube = new import_chunk_3G3L42YW.three_default.Mesh(this.sharedCubeGeo, cubeMat);
      cube.position.y = 1.28;
      cube.renderOrder = 6;
      const haloMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
        color: "#FACC15",
        transparent: true,
        opacity: 0.78,
        side: import_chunk_3G3L42YW.three_default.DoubleSide,
        depthWrite: false
      });
      const halo = new import_chunk_3G3L42YW.three_default.Mesh(this.sharedHaloGeo, haloMat);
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
        burstTime: -1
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
        b.cube.rotation.y += dt * 9;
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
};
var HAZARD_META = {
  meteor: {
    assetKey: "stack_hazard_meteor",
    sliceCount: 20,
    width: 2.8,
    depth: 2.8,
    height: 2.4,
    label: "\u5929\u964D\u9668\u77F3",
    hitTitle: "\u9668\u77F3\u7838\u4E2D\uFF01\u751F\u547D -1"
  },
  spike: {
    assetKey: "stack_hazard_spike",
    sliceCount: 18,
    width: 2.7,
    depth: 2.7,
    height: 1.95,
    label: "\u7A81\u523A\u9677\u9631",
    hitTitle: "\u8E29\u5230\u5730\u523A\uFF01\u751F\u547D -1"
  },
  bomb: {
    assetKey: "stack_hazard_bomb",
    sliceCount: 20,
    width: 2.4,
    depth: 2.4,
    height: 2.35,
    label: "\u5B9A\u65F6\u70B8\u5F39",
    hitTitle: "\u70B8\u5F39\u5F15\u7206\uFF01\u751F\u547D -1"
  },
  mine: {
    assetKey: "stack_hazard_mine",
    sliceCount: 18,
    width: 2.55,
    depth: 2.55,
    height: 1.65,
    label: "\u6C99\u6D77\u5730\u96F7",
    hitTitle: "\u89E6\u53D1\u5730\u96F7\uFF01\u751F\u547D -1"
  }
};
var AdventureHazardManager = class {
  constructor() {
    this.group = new import_chunk_3G3L42YW.three_default.Group();
    this.hazards = [];
    this.sharedRingOuterGeo = new import_chunk_3G3L42YW.three_default.RingGeometry(0.84, 1, 28);
    this.sharedRingOuterGeo.rotateX(-Math.PI / 2);
    this.sharedRingFillGeo = new import_chunk_3G3L42YW.three_default.CircleGeometry(0.92, 28);
    this.sharedRingFillGeo.rotateX(-Math.PI / 2);
    this.sharedBlastGeo = new import_chunk_3G3L42YW.three_default.RingGeometry(0.35, 1, 24);
    this.sharedBlastGeo.rotateX(-Math.PI / 2);
  }
  clear() {
    while (this.group.children.length > 0) {
      const child = this.group.children[0];
      this.group.remove(child);
      child.traverse((node) => {
        if (node.material && typeof node.material.dispose === "function") {
          node.material.dispose();
        }
        if (node.geometry && node.geometry !== this.sharedRingOuterGeo && node.geometry !== this.sharedRingFillGeo && node.geometry !== this.sharedBlastGeo && typeof node.geometry.dispose === "function") {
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
      const holder = new import_chunk_3G3L42YW.three_default.Group();
      holder.position.set(sp.x, 0, sp.z);
      holder.visible = false;
      const outerMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
        color: "#EF4444",
        transparent: true,
        opacity: 0.92,
        side: import_chunk_3G3L42YW.three_default.DoubleSide,
        depthWrite: false
      });
      const outerRing = new import_chunk_3G3L42YW.three_default.Mesh(this.sharedRingOuterGeo, outerMat);
      outerRing.scale.set(sp.radius, 1, sp.radius);
      outerRing.position.y = 0.13;
      outerRing.renderOrder = 6;
      const fillMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
        color: "#DC2626",
        transparent: true,
        opacity: 0.24,
        side: import_chunk_3G3L42YW.three_default.DoubleSide,
        depthWrite: false
      });
      const fillDisk = new import_chunk_3G3L42YW.three_default.Mesh(this.sharedRingFillGeo, fillMat);
      fillDisk.scale.set(sp.radius, 1, sp.radius);
      fillDisk.position.y = 0.11;
      fillDisk.renderOrder = 5;
      const blastMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
        color: "#FB923C",
        transparent: true,
        opacity: 0,
        side: import_chunk_3G3L42YW.three_default.DoubleSide,
        depthWrite: false
      });
      const blastRing = new import_chunk_3G3L42YW.three_default.Mesh(this.sharedBlastGeo, blastMat);
      blastRing.position.y = 0.2;
      blastRing.renderOrder = 8;
      blastRing.visible = false;
      const voxel = (0, import_chunk_3G3L42YW.createSpriteStackGroup)({
        assetKey: meta.assetKey,
        sliceCount: meta.sliceCount,
        width: meta.width,
        depth: meta.depth,
        height: meta.height,
        subLayers: 2,
        shadowOpacity: 0.26
      });
      if (sp.type === "meteor") {
        voxel.position.y = 22;
      } else if (sp.type === "spike" || sp.type === "mine") {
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
        triggerRadius: sp.triggerRadius || 13,
        holder,
        outerRing,
        outerMat,
        fillDisk,
        fillMat,
        blastRing,
        blastMat,
        voxel,
        state: "dormant",
        // dormant -> warning -> active -> spent
        elapsed: 0,
        blastTimer: -1,
        hitPlayer: false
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
      if (h.state === "dormant") {
        if (dist <= h.triggerRadius) {
          h.state = "warning";
          h.elapsed = 0;
          h.holder.visible = true;
        } else {
          continue;
        }
      }
      h.elapsed += dt;
      const pulse = 0.5 + 0.5 * Math.sin(nowSec * 14);
      if (h.type === "meteor") {
        const fallDur = 0.78;
        if (h.state === "warning") {
          const u = Math.min(1, h.elapsed / fallDur);
          const ease = u * u;
          h.voxel.position.y = 22 * (1 - ease);
          h.voxel.rotation.y += dt * 4.5;
          h.fillMat.opacity = 0.16 + 0.34 * u;
          h.outerRing.scale.set(h.radius * (1.2 - 0.2 * u), 1, h.radius * (1.2 - 0.2 * u));
          if (u >= 1) {
            h.state = "active";
            h.elapsed = 0;
            h.blastTimer = 0;
            h.blastRing.visible = true;
          }
        } else if (h.state === "active") {
          h.voxel.position.y = 0;
          h.fillMat.opacity = 0.3 + 0.16 * pulse;
          if (!h.hitPlayer && dist <= h.radius + carRadius * 0.72) {
            h.hitPlayer = true;
            hitResult = { type: h.type, title: h.meta.hitTitle, label: h.meta.label };
          }
          if (h.elapsed > 3.5) {
            h.state = "spent";
            h.outerMat.opacity = 0.22;
            h.fillMat.opacity = 0.08;
          }
        }
      } else if (h.type === "spike") {
        const warnDur = 0.38;
        if (h.state === "warning") {
          const u = Math.min(1, h.elapsed / warnDur);
          h.fillMat.opacity = 0.18 + 0.28 * pulse;
          h.voxel.position.y = -1.7 + 0.35 * u;
          if (u >= 1) {
            h.state = "active";
            h.elapsed = 0;
          }
        } else if (h.state === "active") {
          const pop = Math.min(1, h.elapsed / 0.14);
          h.voxel.position.y = -1.35 * (1 - pop);
          h.fillMat.opacity = 0.28 + 0.16 * pulse;
          if (!h.hitPlayer && pop >= 0.4 && dist <= h.radius + carRadius * 0.65) {
            h.hitPlayer = true;
            hitResult = { type: h.type, title: h.meta.hitTitle, label: h.meta.label };
          }
        }
      } else if (h.type === "bomb") {
        const pop = Math.min(1, h.elapsed / 0.22);
        const swell = 1 + 0.16 * Math.sin(h.elapsed * 22);
        if (h.state === "warning") {
          h.voxel.scale.set(pop * swell, pop * swell, pop * swell);
          h.voxel.rotation.y += dt * 2.4;
          h.fillMat.opacity = 0.2 + 0.28 * pulse;
          if (dist <= h.radius * 0.85 + carRadius * 0.65 || h.elapsed >= 1.12) {
            h.state = "active";
            h.elapsed = 0;
            h.blastTimer = 0;
            h.blastRing.visible = true;
            h.voxel.visible = false;
            if (!h.hitPlayer && dist <= h.radius * 1.15 + carRadius * 0.72) {
              h.hitPlayer = true;
              hitResult = { type: h.type, title: h.meta.hitTitle, label: h.meta.label };
            }
          }
        } else if (h.state === "active") {
          if (h.elapsed < 0.25 && !h.hitPlayer && dist <= h.radius * 1.15 + carRadius * 0.72) {
            h.hitPlayer = true;
            hitResult = { type: h.type, title: h.meta.hitTitle, label: h.meta.label };
          }
          if (h.elapsed > 0.55) {
            h.state = "spent";
            h.holder.visible = false;
          }
        }
      } else {
        const rise = Math.min(1, h.elapsed / 0.34);
        h.voxel.position.y = -1.55 * (1 - rise);
        h.voxel.rotation.y += dt * 2.8;
        h.fillMat.opacity = 0.22 + 0.22 * pulse;
        if (h.state === "warning" && rise >= 0.75) {
          h.state = "active";
        }
        if (h.state === "active" && !h.hitPlayer && dist <= h.radius + carRadius * 0.65) {
          h.hitPlayer = true;
          h.blastTimer = 0;
          h.blastRing.visible = true;
          h.voxel.visible = false;
          h.state = "spent";
          hitResult = { type: h.type, title: h.meta.hitTitle, label: h.meta.label };
        }
      }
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
};
var BlackHoleManager = class {
  constructor() {
    this.group = new import_chunk_3G3L42YW.three_default.Group();
    this.holes = [];
    this.sharedFieldRingGeo = new import_chunk_3G3L42YW.three_default.RingGeometry(0.92, 1, 40);
    this.sharedFieldRingGeo.rotateX(-Math.PI / 2);
    this.sharedInnerSwirlGeo = new import_chunk_3G3L42YW.three_default.RingGeometry(0.42, 0.76, 32);
    this.sharedInnerSwirlGeo.rotateX(-Math.PI / 2);
    this.sharedFieldFillGeo = new import_chunk_3G3L42YW.three_default.CircleGeometry(1, 36);
    this.sharedFieldFillGeo.rotateX(-Math.PI / 2);
  }
  clear() {
    while (this.group.children.length > 0) {
      const child = this.group.children[0];
      this.group.remove(child);
      child.traverse((node) => {
        if (node.material && typeof node.material.dispose === "function") {
          node.material.dispose();
        }
        if (node.geometry && node.geometry !== this.sharedFieldRingGeo && node.geometry !== this.sharedInnerSwirlGeo && node.geometry !== this.sharedFieldFillGeo && typeof node.geometry.dispose === "function") {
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
      const holder = new import_chunk_3G3L42YW.three_default.Group();
      holder.position.set(sp.x, 0, sp.z);
      const fillMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
        color: "#6B21A8",
        transparent: true,
        opacity: 0.13,
        side: import_chunk_3G3L42YW.three_default.DoubleSide,
        depthWrite: false
      });
      const fillDisk = new import_chunk_3G3L42YW.three_default.Mesh(this.sharedFieldFillGeo, fillMat);
      fillDisk.scale.set(sp.pullRadius, 1, sp.pullRadius);
      fillDisk.position.y = 0.08;
      fillDisk.renderOrder = 3;
      const outerMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
        color: "#A855F7",
        transparent: true,
        opacity: 0.55,
        side: import_chunk_3G3L42YW.three_default.DoubleSide,
        depthWrite: false
      });
      const outerRing = new import_chunk_3G3L42YW.three_default.Mesh(this.sharedFieldRingGeo, outerMat);
      outerRing.scale.set(sp.pullRadius, 1, sp.pullRadius);
      outerRing.position.y = 0.1;
      outerRing.renderOrder = 4;
      const waveMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
        color: "#E9D5FF",
        transparent: true,
        opacity: 0.45,
        side: import_chunk_3G3L42YW.three_default.DoubleSide,
        depthWrite: false
      });
      const waveRing = new import_chunk_3G3L42YW.three_default.Mesh(this.sharedFieldRingGeo, waveMat);
      waveRing.position.y = 0.12;
      waveRing.renderOrder = 4;
      const innerMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
        color: "#C084FC",
        transparent: true,
        opacity: 0.72,
        side: import_chunk_3G3L42YW.three_default.DoubleSide,
        depthWrite: false
      });
      const innerSwirl = new import_chunk_3G3L42YW.three_default.Mesh(this.sharedInnerSwirlGeo, innerMat);
      innerSwirl.scale.set(sp.coreRadius * 2.1, 1, sp.coreRadius * 2.1);
      innerSwirl.position.y = 0.15;
      innerSwirl.renderOrder = 5;
      const voxel = (0, import_chunk_3G3L42YW.createSpriteStackGroup)({
        assetKey: "stack_hazard_blackhole",
        sliceCount: 20,
        width: 4.8,
        depth: 4.8,
        height: 2.8,
        subLayers: 2,
        shadowOpacity: 0.35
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
        voxel
      });
    }
  }
  updateVisuals(dt, nowSec) {
    for (const bh of this.holes) {
      bh.voxel.rotation.y -= dt * 2.6;
      bh.voxel.position.y = 0.16 + Math.sin(nowSec * 3 + bh.phase) * 0.12;
      bh.innerSwirl.rotation.y += dt * 3.4;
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
      const proximity = 1 - dist / bh.pullRadius;
      const intensity = Math.pow(proximity, 1.3);
      if (intensity > maxIntensity) maxIntensity = intensity;
      const nx = dx / dist;
      const nz = dz / dist;
      const driftSpeed = bh.strength * intensity;
      carPos.x += nx * driftSpeed * dt;
      carPos.z += nz * driftSpeed * dt;
      const angleToHole = Math.atan2(dx, dz);
      let diff = angleToHole - heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      totalHeadingDelta += Math.sign(diff) * Math.min(Math.abs(diff), 0.92 * intensity * dt);
      if (dist <= bh.coreRadius) {
        coreHit = true;
        const ejectDist = bh.coreRadius + 2.4;
        carPos.x = bh.x - nx * ejectDist;
        carPos.z = bh.z - nz * ejectDist;
      }
    }
    return { pullIntensity: maxIntensity, headingDelta: totalHeadingDelta, coreHit };
  }
};
function disposeObjectTree(obj) {
  if (!obj) return;
  obj.traverse((node) => {
    if (node.geometry && typeof node.geometry.dispose === "function") {
      node.geometry.dispose();
    }
    if (node.material) {
      if (Array.isArray(node.material)) {
        for (const m of node.material) {
          if (m && typeof m.dispose === "function") m.dispose();
        }
      } else if (typeof node.material.dispose === "function") {
        node.material.dispose();
      }
    }
  });
}
function createSandTexture() {
  const c = typeof __douyinInteractBridgeWin.document !== "undefined" ? __douyinInteractBridgeWin.document.createElement("canvas") : null;
  if (!c) return null;
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#EED4A6";
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = "#E6C690";
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);
  ctx.fillStyle = "rgba(180, 130, 70, 0.16)";
  for (let i = 0; i < 160; i++) {
    const x = i * 73 % 256;
    const y = i * 137 % 256;
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new import_chunk_3G3L42YW.three_default.CanvasTexture(c);
  tex.wrapS = import_chunk_3G3L42YW.three_default.RepeatWrapping;
  tex.wrapT = import_chunk_3G3L42YW.three_default.RepeatWrapping;
  tex.repeat.set(150, 150);
  return tex;
}
var WorldScene = class {
  constructor() {
    const { canvas: canvas2, screenWidth, screenHeight, pixelRatio } = import_chunk_3G3L42YW.dyEnv;
    this.canvas = canvas2;
    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;
    this.pixelRatio = Math.min(Math.max(1, pixelRatio || 1.5), 1.5);
    this.contextLost = false;
    this.renderer = new import_chunk_3G3L42YW.three_default.WebGLRenderer({
      canvas: canvas2,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: false,
      powerPreference: "high-performance"
    });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(screenWidth, screenHeight, false);
    this.renderer.autoClear = false;
    this._onContextLost = (e) => {
      if (e && typeof e.preventDefault === "function") e.preventDefault();
      this.contextLost = true;
    };
    this._onContextRestored = () => {
      this.contextLost = false;
      this.markUIDirty();
    };
    if (canvas2 && typeof canvas2.addEventListener === "function") {
      canvas2.addEventListener("webglcontextlost", this._onContextLost, false);
      canvas2.addEventListener("webglcontextrestored", this._onContextRestored, false);
    }
    this.scene = new import_chunk_3G3L42YW.three_default.Scene();
    this.skyColor = new import_chunk_3G3L42YW.three_default.Color("#F5DEB3");
    this.scene.background = this.skyColor;
    this.fog = new import_chunk_3G3L42YW.three_default.Fog("#F5DEB3", 1400, 2200);
    this.scene.fog = this.fog;
    this.topViewportHeight = screenHeight;
    this.camera = new import_chunk_3G3L42YW.three_default.PerspectiveCamera(52, screenWidth / screenHeight, 0.2, 2400);
    const hemi = new import_chunk_3G3L42YW.three_default.HemisphereLight("#FFFBEB", "#D97706", 0.95);
    this.scene.add(hemi);
    const sun = new import_chunk_3G3L42YW.three_default.DirectionalLight("#FFF7ED", 0.9);
    sun.position.set(22, 42, 18);
    this.scene.add(sun);
    const fallbackSandTex = createSandTexture();
    const groundGeo = new import_chunk_3G3L42YW.three_default.PlaneGeometry(2400, 2400);
    const groundMat = new import_chunk_3G3L42YW.three_default.MeshLambertMaterial({
      color: "#F3D9A8",
      map: fallbackSandTex || null
    });
    import_chunk_3G3L42YW.assetLoader.getTexture("env_sand", {
      repeatX: 240,
      repeatY: 240,
      onReady: (tex) => {
        groundMat.map = tex;
        groundMat.color.set("#FFFFFF");
        groundMat.needsUpdate = true;
      }
    });
    this.ground = new import_chunk_3G3L42YW.three_default.Mesh(groundGeo, groundMat);
    this.ground.rotation.x = -Math.PI / 2;
    this.scene.add(this.ground);
    this.levelGroup = new import_chunk_3G3L42YW.three_default.Group();
    this.scene.add(this.levelGroup);
    this.landmarkUpdaters = [];
    this.targetRibbon = null;
    this.ghostRibbon = null;
    this.startRing = null;
    this.endRing = null;
    this.playerTrail = new DynamicTrailRibbon("sand_orange");
    this.scene.add(this.playerTrail.group);
    this.mysteryBoxes = new MysteryBoxManager();
    this.scene.add(this.mysteryBoxes.group);
    this.hazards = new AdventureHazardManager();
    this.scene.add(this.hazards.group);
    this.blackHoles = new BlackHoleManager();
    this.scene.add(this.blackHoles.group);
    this.shieldAura = new import_chunk_3G3L42YW.three_default.Group();
    const domeGeo = new import_chunk_3G3L42YW.three_default.SphereGeometry(1.75, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62);
    const domeMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
      color: "#22D3EE",
      transparent: true,
      opacity: 0.24,
      side: import_chunk_3G3L42YW.three_default.DoubleSide,
      depthWrite: false,
      blending: import_chunk_3G3L42YW.three_default.AdditiveBlending
    });
    const domeMesh = new import_chunk_3G3L42YW.three_default.Mesh(domeGeo, domeMat);
    domeMesh.position.y = 0.05;
    const shieldRingGeo = new import_chunk_3G3L42YW.three_default.TorusGeometry(1.72, 0.07, 8, 32);
    shieldRingGeo.rotateX(Math.PI / 2);
    const shieldRingMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
      color: "#FACC15",
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    const shieldRing = new import_chunk_3G3L42YW.three_default.Mesh(shieldRingGeo, shieldRingMat);
    shieldRing.position.y = 0.22;
    this.shieldAura.add(domeMesh, shieldRing);
    this.shieldAura.visible = false;
    this.scene.add(this.shieldAura);
    this.vehicleMesh = null;
    this.currentVehicleId = null;
    this.showcaseScene = new import_chunk_3G3L42YW.three_default.Scene();
    this.showcaseScene.background = new import_chunk_3G3L42YW.three_default.Color("#7CC6FE");
    this.showcaseCamera = new import_chunk_3G3L42YW.three_default.PerspectiveCamera(44, screenWidth / screenHeight, 0.1, 80);
    this.showcaseCamera.position.set(0, 3.6, 5.6);
    this.showcaseCamera.lookAt(0, 0.7, 0);
    const scHemi = new import_chunk_3G3L42YW.three_default.HemisphereLight("#FFFBEB", "#D97706", 1.15);
    const scKey = new import_chunk_3G3L42YW.three_default.DirectionalLight("#FFF3D0", 1.15);
    scKey.position.set(5, 9, 6);
    const scRim = new import_chunk_3G3L42YW.three_default.DirectionalLight("#FEF08A", 0.45);
    scRim.position.set(-5, 4, -4);
    this.showcaseScene.add(scHemi, scKey, scRim);
    this.showcasePedestal = new import_chunk_3G3L42YW.three_default.Group();
    const disc = new import_chunk_3G3L42YW.three_default.Mesh(
      new import_chunk_3G3L42YW.three_default.CylinderGeometry(2.15, 2.4, 0.3, 16),
      new import_chunk_3G3L42YW.three_default.MeshLambertMaterial({ color: "#E8C589" })
    );
    disc.position.y = -0.16;
    const baseRim = new import_chunk_3G3L42YW.three_default.Mesh(
      new import_chunk_3G3L42YW.three_default.CylinderGeometry(2.26, 2.46, 0.14, 16),
      new import_chunk_3G3L42YW.three_default.MeshLambertMaterial({ color: "#B45309" })
    );
    baseRim.position.y = -0.26;
    const goldEdge = new import_chunk_3G3L42YW.three_default.Mesh(
      new import_chunk_3G3L42YW.three_default.TorusGeometry(2.18, 0.075, 6, 24),
      new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({ color: "#FACC15" })
    );
    goldEdge.rotation.x = Math.PI / 2;
    this.showcasePedestal.add(disc, baseRim, goldEdge);
    this.showcaseHoloRing = null;
    this.showcaseScene.add(this.showcasePedestal);
    this.showcaseTarget = null;
    this.showcaseTrailRing = null;
    this.showcaseIsVfx = false;
    this.showcaseSparkAccum = 0;
    this.showcaseYaw = 0.6;
    this.showcasePitch = 0.56;
    this.showcaseYawVel = 0;
    this.showcaseAutoSpinSpeed = 0.55;
    this.uiScene = new import_chunk_3G3L42YW.three_default.Scene();
    this.uiCamera = new import_chunk_3G3L42YW.three_default.OrthographicCamera(-1, 1, 1, -1, 0.1, 5);
    this.uiCamera.position.z = 1;
    this.uiQuad = null;
    this.uiTexture = null;
    this.camPos = new import_chunk_3G3L42YW.three_default.Vector3(0, 48, 4);
    this.camLook = new import_chunk_3G3L42YW.three_default.Vector3(0, 0, 0);
    this.homeOrbitAngle = 0;
    this.trailPreviewPhase = 0;
    this.trailPreviewTime = 0;
    this.trailPreviewCamMode = "chase";
    this.trailPreviewCamBlend = 1;
  }
  attachUICanvas(uiCanvas) {
    this.uiTexture = new import_chunk_3G3L42YW.three_default.CanvasTexture(uiCanvas);
    this.uiTexture.minFilter = import_chunk_3G3L42YW.three_default.LinearFilter;
    this.uiTexture.magFilter = import_chunk_3G3L42YW.three_default.LinearFilter;
    this.uiTexture.generateMipmaps = false;
    const mat = new import_chunk_3G3L42YW.three_default.ShaderMaterial({
      name: "ui_overlay_passthrough",
      uniforms: {
        uMap: { value: this.uiTexture }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position.xy, 0.0, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        uniform sampler2D uMap;
        varying vec2 vUv;
        void main() {
          gl_FragColor = texture2D(uMap, vUv);
        }
      `,
      transparent: true,
      depthTest: false,
      depthWrite: false
    });
    const geo = new import_chunk_3G3L42YW.three_default.PlaneGeometry(2, 2);
    this.uiQuad = new import_chunk_3G3L42YW.three_default.Mesh(geo, mat);
    this.uiScene.add(this.uiQuad);
  }
  rebuildUITexture(uiCanvas) {
    if (!this.uiQuad) {
      this.attachUICanvas(uiCanvas);
      return;
    }
    if (this.uiTexture) {
      this.uiTexture.dispose();
    }
    this.uiTexture = new import_chunk_3G3L42YW.three_default.CanvasTexture(uiCanvas);
    this.uiTexture.minFilter = import_chunk_3G3L42YW.three_default.LinearFilter;
    this.uiTexture.magFilter = import_chunk_3G3L42YW.three_default.LinearFilter;
    this.uiTexture.generateMipmaps = false;
    this.uiQuad.material.uniforms.uMap.value = this.uiTexture;
    this.uiQuad.material.needsUpdate = true;
    this.uiTexture.needsUpdate = true;
  }
  resize(width, height, pixelRatio) {
    this.screenWidth = Math.max(240, Math.round(width));
    this.screenHeight = Math.max(320, Math.round(height));
    this.pixelRatio = Math.min(Math.max(1, pixelRatio || 1.5), 1.5);
    this.topViewportHeight = this.screenHeight;
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(this.screenWidth, this.screenHeight, false);
    const aspect = this.screenWidth / Math.max(1, this.screenHeight);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.showcaseCamera.aspect = aspect;
    this.showcaseCamera.updateProjectionMatrix();
  }
  dispose() {
    if (this.canvas && typeof this.canvas.removeEventListener === "function") {
      this.canvas.removeEventListener("webglcontextlost", this._onContextLost, false);
      this.canvas.removeEventListener("webglcontextrestored", this._onContextRestored, false);
    }
    if (this.uiTexture) {
      this.uiTexture.dispose();
      this.uiTexture = null;
    }
    if (this.uiQuad) {
      this.uiQuad.geometry.dispose();
      this.uiQuad.material.dispose();
      this.uiQuad = null;
    }
    if (this.renderer) {
      this.renderer.dispose();
    }
  }
  markUIDirty() {
    if (this.uiTexture) {
      this.uiTexture.needsUpdate = true;
    }
  }
  setVehicle(vehicleId) {
    if (this.currentVehicleId === vehicleId && this.vehicleMesh) return;
    if (this.vehicleMesh) {
      this.scene.remove(this.vehicleMesh);
      disposeObjectTree(this.vehicleMesh);
    }
    this.currentVehicleId = vehicleId;
    this.vehicleMesh = createVehicleMesh(vehicleId);
    this.scene.add(this.vehicleMesh);
  }
  setShowcaseItem(kind, id) {
    if (this.showcaseTarget) {
      this.showcasePedestal.remove(this.showcaseTarget);
      disposeObjectTree(this.showcaseTarget);
      this.showcaseTarget = null;
    }
    if (this.showcaseTrailRing) {
      this.showcasePedestal.remove(this.showcaseTrailRing.group);
      disposeObjectTree(this.showcaseTrailRing.group);
      this.showcaseTrailRing = null;
    }
    this.showcaseIsVfx = false;
    this.showcaseSparkAccum = 0;
    if (kind === "vehicle") {
      this.showcaseTarget = createVehicleMesh(id);
      this.showcaseTarget.scale.set(1, 1, 1);
      this.showcasePedestal.add(this.showcaseTarget);
    } else if (kind === "trail") {
      this.showcaseTarget = createVehicleMesh("desert_kart");
      this.showcaseTarget.scale.set(0.85, 0.85, 0.85);
      this.showcasePedestal.add(this.showcaseTarget);
      const trailRibbon = new DynamicTrailRibbon(id, 0.44, "vfx_dust");
      trailRibbon.stride = 0.62;
      trailRibbon.blockLength = 0.38;
      for (let i = 0; i < 16; i++) {
        const a = -(i / 16) * Math.PI * 2;
        const px = Math.cos(a) * 1.65;
        const pz = Math.sin(a) * 1.65;
        const tangentHeading = Math.atan2(Math.sin(a), -Math.cos(a));
        trailRibbon.pushPoint(px, pz, i * 0.05, tangentHeading, true);
      }
      trailRibbon.rebuildVertices(2.5, false, true);
      this.showcaseTrailRing = trailRibbon;
      this.showcasePedestal.add(trailRibbon.group);
    } else if (kind === "vfx") {
      this.showcaseIsVfx = true;
      this.showcaseTarget = createVehicleMesh("desert_kart");
      this.showcaseTarget.scale.set(0.92, 0.92, 0.92);
      this.showcasePedestal.add(this.showcaseTarget);
      const vfxRibbon = new DynamicTrailRibbon("sand_orange", 0.32, id);
      vfxRibbon.reset();
      this.showcaseTrailRing = vfxRibbon;
      this.showcasePedestal.add(vfxRibbon.group);
    }
  }
  loadLevel(level, { vehicleId, trailId, vfxId = "vfx_dust", wideWheel = false, ghostPoints = null, stage = null }) {
    while (this.levelGroup.children.length > 0) {
      const child = this.levelGroup.children[0];
      this.levelGroup.remove(child);
      disposeObjectTree(child);
    }
    this.landmarkUpdaters = [];
    const active2 = stage || level;
    const activePoints = active2.points;
    const activeStart = active2.startPoint;
    const activeEnd = active2.endPoint;
    const activeHeading = active2.startHeading;
    const activeClosed = active2.closed;
    const activeLandmarks = active2.landmarksPool || [];
    this.ground.rotation.z = (level.difficulty.groundTilt || 0) * Math.PI / 180;
    const mapVisScale = Math.min(1.9, Math.sqrt(Math.max(1, level.mapScale || 1)));
    this.targetRibbon = new HorizonGuideTrack(activePoints, {
      stride: 1.62 * mapVisScale,
      width: 1.65 * mapVisScale,
      blockLength: 1.02 * mapVisScale,
      y: 0.09,
      opacity: 0.96
    });
    this.levelGroup.add(this.targetRibbon.mesh);
    if (level.levelId === 1 && activePoints && activePoints.length >= 4) {
      let totalLen = 0;
      const cum = [0];
      for (let i = 1; i < activePoints.length; i++) {
        totalLen += Math.hypot(
          activePoints[i].x - activePoints[i - 1].x,
          activePoints[i].z - activePoints[i - 1].z
        );
        cum.push(totalLen);
      }
      const cutoff = totalLen * 0.3;
      const introPts = [activePoints[0]];
      for (let i = 1; i < activePoints.length; i++) {
        if (cum[i] <= cutoff) {
          introPts.push(activePoints[i]);
        } else {
          const prevL = cum[i - 1];
          const seg = Math.max(1e-4, cum[i] - prevL);
          const f = Math.max(0, Math.min(1, (cutoff - prevL) / seg));
          introPts.push({
            x: activePoints[i - 1].x + (activePoints[i].x - activePoints[i - 1].x) * f,
            z: activePoints[i - 1].z + (activePoints[i].z - activePoints[i - 1].z) * f
          });
          break;
        }
      }
      this.introGuideRibbon = new HorizonGuideTrack(introPts, {
        stride: 1.5,
        width: 1.72,
        blockLength: 1.04,
        y: 0.115,
        opacity: 0.94,
        fixedColor: "#38BDF8"
      });
      this.introGuideRibbon.setVisibleOpacity(0);
      this.levelGroup.add(this.introGuideRibbon.mesh);
    } else {
      this.introGuideRibbon = null;
    }
    if (ghostPoints && ghostPoints.length >= 2) {
      this.ghostRibbon = new HorizonGuideTrack(ghostPoints, {
        stride: 1.65,
        width: 1,
        blockLength: 0.78,
        y: 0.11,
        opacity: 0.65,
        fixedColor: "#E879F9"
      });
      this.levelGroup.add(this.ghostRibbon.mesh);
    } else {
      this.ghostRibbon = null;
    }
    const beaconSize = 4.4 * mapVisScale;
    const startGeo = new import_chunk_3G3L42YW.three_default.PlaneGeometry(beaconSize, beaconSize);
    startGeo.rotateX(-Math.PI / 2);
    const startMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
      color: "#FFFFFF",
      side: import_chunk_3G3L42YW.three_default.DoubleSide,
      transparent: true,
      opacity: 0.96,
      alphaTest: 0.02,
      depthWrite: false
    });
    const startMesh = new import_chunk_3G3L42YW.three_default.Mesh(startGeo, startMat);
    startMesh.position.set(activeStart.x, 0.16, activeStart.z);
    startMesh.renderOrder = 5;
    const startTex = import_chunk_3G3L42YW.assetLoader.getTexture("world_start_beacon", {
      onReady: (tex) => {
        startMat.map = tex;
        startMat.needsUpdate = true;
        startMesh.visible = true;
      }
    });
    startMat.map = startTex || null;
    startMesh.visible = Boolean(startTex);
    this.startRing = startMesh;
    this.levelGroup.add(this.startRing);
    if (!activeClosed) {
      const endGeo = new import_chunk_3G3L42YW.three_default.PlaneGeometry(4.2 * mapVisScale, 4.2 * mapVisScale);
      endGeo.rotateX(-Math.PI / 2);
      const endMat = new import_chunk_3G3L42YW.three_default.MeshBasicMaterial({
        color: "#FFFFFF",
        side: import_chunk_3G3L42YW.three_default.DoubleSide,
        transparent: true,
        opacity: 0.96,
        alphaTest: 0.02,
        depthWrite: false
      });
      const endMesh = new import_chunk_3G3L42YW.three_default.Mesh(endGeo, endMat);
      endMesh.position.set(activeEnd.x, 0.16, activeEnd.z);
      endMesh.renderOrder = 5;
      const endTex = import_chunk_3G3L42YW.assetLoader.getTexture("world_end_beacon", {
        onReady: (tex) => {
          endMat.map = tex;
          endMat.needsUpdate = true;
          endMesh.visible = true;
        }
      });
      endMat.map = endTex || null;
      endMesh.visible = Boolean(endTex);
      this.endRing = endMesh;
      this.levelGroup.add(this.endRing);
    } else {
      this.endRing = null;
    }
    for (const lm of activeLandmarks) {
      const built = (0, import_chunk_3G3L42YW.createLandmark)(lm);
      this.levelGroup.add(built.mesh);
      if (built.update) this.landmarkUpdaters.push(built.update);
    }
    this.mysteryBoxes.spawnForLevel(level, activePoints, activeLandmarks);
    this.hazards.spawnForLevel(level);
    this.blackHoles.spawnForLevel(level);
    this.setVehicle(vehicleId);
    this.vehicleMesh.position.set(activeStart.x, 0, activeStart.z);
    this.vehicleMesh.rotation.set(0, activeHeading, 0);
    const trailWidth = wideWheel ? 1.26 : 1.04;
    this.playerTrail.setTrailStyle(trailId, trailWidth, vfxId);
    this.playerTrail.reset();
    this.playerTrail.pushPoint(activeStart.x, activeStart.z, 0, activeHeading, true);
    this.setCameraTopDown(active2, 1);
    this.setFogOpen();
  }
  getTopDownPose(level) {
    let maxX = 12;
    let maxZ = 12;
    for (const p of level.points) {
      if (Math.abs(p.x) > maxX) maxX = Math.abs(p.x);
      if (Math.abs(p.z) > maxZ) maxZ = Math.abs(p.z);
    }
    const aspect = this.screenWidth / Math.max(1, this.screenHeight);
    const vTan = Math.tan(this.camera.fov * Math.PI / 360);
    const hTan = vTan * aspect;
    const hNeedX = maxX * 1.38 / Math.max(0.22, hTan);
    const hNeedZ = maxZ * 1.75 / Math.max(0.35, vTan);
    const height = Math.max(46, hNeedX, hNeedZ);
    return {
      pos: new import_chunk_3G3L42YW.three_default.Vector3(0, height, height * 0.04),
      // ~88° overhead
      look: new import_chunk_3G3L42YW.three_default.Vector3(0, 0, 1.8)
      // Slightly shift track up so bottom floating card never covers 6 o'clock start
    };
  }
  getResultTopDownPose(level, playerPoints = []) {
    const previewPose = this.getTopDownPose(level);
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const p of level.points) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    for (const p of playerPoints) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    const cx = Number.isFinite(minX) ? (minX + maxX) * 0.5 : 0;
    const cz = Number.isFinite(minZ) ? (minZ + maxZ) * 0.5 : 0;
    const halfW = Math.max(14, (maxX - minX) * 0.5);
    const halfH = Math.max(14, (maxZ - minZ) * 0.5);
    const aspect = this.screenWidth / Math.max(1, this.screenHeight);
    const vTan = Math.tan(this.camera.fov * Math.PI / 360);
    const hTan = vTan * aspect;
    const hNeedX = halfW * 1.48 / Math.max(0.22, hTan);
    const hNeedZ = halfH * 1.95 / Math.max(0.35, vTan);
    const height = Math.min(1450, Math.max(previewPose.pos.y * 1.38, hNeedX, hNeedZ));
    return {
      pos: new import_chunk_3G3L42YW.three_default.Vector3(cx, height, cz + height * 0.04),
      look: new import_chunk_3G3L42YW.three_default.Vector3(cx, 0, cz + height * 0.045)
      // Keep trajectories cleanly above bottom result card
    };
  }
  setCameraResultTopDown(level, playerPoints = []) {
    const pose = this.getResultTopDownPose(level, playerPoints);
    this.camPos.copy(pose.pos);
    this.camLook.copy(pose.look);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }
  getChasePose(carPos, heading) {
    const fx = Math.sin(heading);
    const fz = Math.cos(heading);
    const lx = Math.cos(heading);
    const lz = -Math.sin(heading);
    const diag = Math.SQRT1_2;
    const radialDist = 10.6;
    const height = 6.8;
    const offsetX = (-fx + lx) * diag * radialDist;
    const offsetZ = (-fz + lz) * diag * radialDist;
    return {
      pos: new import_chunk_3G3L42YW.three_default.Vector3(carPos.x + offsetX, height, carPos.z + offsetZ),
      // Look directly at vehicle core so the player stays centered on screen (never pushed down low)
      look: new import_chunk_3G3L42YW.three_default.Vector3(carPos.x, 0.7, carPos.z)
    };
  }
  setCameraTopDown(level, alpha = 1) {
    const pose = this.getTopDownPose(level);
    if (alpha >= 1) {
      this.camPos.copy(pose.pos);
      this.camLook.copy(pose.look);
    } else {
      this.camPos.lerp(pose.pos, alpha);
      this.camLook.lerp(pose.look, alpha);
    }
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }
  setCameraInterpolated(fromPose, toPose, t) {
    const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    this.camPos.lerpVectors(fromPose.pos, toPose.pos, ease);
    this.camLook.lerpVectors(fromPose.look, toPose.look, ease);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }
  setCameraChase(carPos, heading) {
    const pose = this.getChasePose(carPos, heading);
    this.camPos.copy(pose.pos);
    this.camLook.copy(pose.look);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }
  setFogOpen() {
    this.fog.near = 1400;
    this.fog.far = 2200;
  }
  setFogLerp(targetNear, targetFar, t) {
    this.fog.near = import_chunk_3G3L42YW.three_default.MathUtils.lerp(1400, targetNear, t);
    this.fog.far = import_chunk_3G3L42YW.three_default.MathUtils.lerp(2200, targetFar, t);
  }
  setTargetVisibleOpacity(opacity) {
    if (!this.targetRibbon) return;
    this.targetRibbon.setVisibleOpacity(opacity);
  }
  setIntroGuideOpacity(opacity) {
    if (!this.introGuideRibbon) return;
    this.introGuideRibbon.setVisibleOpacity(opacity);
  }
  updateWorld(dt, nowSec, {
    carPos,
    heading,
    speed,
    steerVisual,
    trailFadeMode,
    revealAllTrail,
    shieldActive = false,
    spinAngleOffset = 0,
    iceDriftActive = false,
    blinkHurt = false,
    paused: paused2 = false
  }) {
    if (paused2) return;
    for (const fn of this.landmarkUpdaters) fn(dt);
    this.mysteryBoxes.update(dt, nowSec);
    this.blackHoles.updateVisuals(dt, nowSec);
    if (this.startRing) {
      this.startRing.rotation.y += dt * 0.65;
      const pulse = 1 + 0.06 * Math.sin(nowSec * 3.8);
      this.startRing.scale.set(pulse, 1, pulse);
    }
    if (this.endRing) {
      this.endRing.rotation.y -= dt * 0.85;
      const pulse = 1 + 0.07 * Math.sin(nowSec * 4.4);
      this.endRing.scale.set(pulse, 1, pulse);
    }
    if (this.targetRibbon) {
      this.targetRibbon.update(nowSec);
    }
    if (this.introGuideRibbon) {
      this.introGuideRibbon.update(nowSec);
    }
    if (this.vehicleMesh && carPos) {
      this.vehicleMesh.visible = !blinkHurt || Math.floor(nowSec * 18) % 2 === 0;
      this.vehicleMesh.position.x = carPos.x;
      this.vehicleMesh.position.z = carPos.z;
      const iceYaw = iceDriftActive ? -steerVisual * 0.28 : 0;
      this.vehicleMesh.rotation.y = heading + spinAngleOffset + iceYaw;
      if (this.vehicleMesh.userData.updateAnim) {
        this.vehicleMesh.userData.updateAnim(dt, speed, steerVisual);
      }
      if (this.shieldAura) {
        this.shieldAura.visible = Boolean(shieldActive);
        if (shieldActive) {
          this.shieldAura.position.set(carPos.x, 0, carPos.z);
          this.shieldAura.rotation.y += dt * 1.8;
          const sp = 1 + 0.04 * Math.sin(nowSec * 5);
          this.shieldAura.scale.set(sp, sp, sp);
        }
      }
      this.ground.position.x = Math.round(carPos.x / 6) * 6;
      this.ground.position.z = Math.round(carPos.z / 6) * 6;
    }
    this.playerTrail.updateSparks(dt);
    this.playerTrail.rebuildVertices(nowSec, trailFadeMode, revealAllTrail);
  }
  updateHomeBackdrop(dt) {
    this.homeOrbitAngle += dt * 0.24;
    const r = 42;
    this.camera.position.set(Math.cos(this.homeOrbitAngle) * r, 24, Math.sin(this.homeOrbitAngle) * r);
    this.camera.lookAt(0, 0.5, 0);
    this.setFogOpen();
    if (this.targetRibbon) {
      this.targetRibbon.update(this.homeOrbitAngle * 3.5);
    }
    if (this.startRing) {
      this.startRing.rotation.y += dt * 0.65;
    }
    if (this.endRing) {
      this.endRing.rotation.y -= dt * 0.85;
    }
    this.mysteryBoxes.update(dt, this.homeOrbitAngle * 3.5);
    this.blackHoles.updateVisuals(dt, this.homeOrbitAngle * 3.5);
    if (this.shieldAura) this.shieldAura.visible = false;
    for (const fn of this.landmarkUpdaters) fn(dt);
    if (this.vehicleMesh && this.vehicleMesh.userData.updateAnim) {
      this.vehicleMesh.userData.updateAnim(dt, 4.5, 0.2);
    }
  }
  resetShowcaseOrbit({ yaw = 0.65, pitch = 0.58, autoSpinSpeed = 0 } = {}) {
    this.showcaseYaw = yaw;
    this.showcasePitch = pitch;
    this.showcaseYawVel = 0;
    this.showcaseAutoSpinSpeed = autoSpinSpeed;
    this.showcasePedestal.rotation.y = this.showcaseYaw;
    this.applyShowcaseCameraPose();
  }
  dragShowcaseOrbit(dx, _dy) {
    const yawStep = dx * 0.013;
    this.showcaseYaw += yawStep;
    this.showcaseYawVel = Math.max(-6, Math.min(6, yawStep * 48));
    this.showcasePedestal.rotation.y = this.showcaseYaw;
    this.applyShowcaseCameraPose();
  }
  applyShowcaseCameraPose() {
    const aspect = this.screenWidth / Math.max(1, this.screenHeight);
    const vTan = Math.tan(this.showcaseCamera.fov * Math.PI / 360);
    const hTan = vTan * aspect;
    const dist = Math.max(8.2, 2.75 / Math.max(0.15, hTan));
    const y = 0.55 + Math.sin(this.showcasePitch) * dist;
    const z = Math.cos(this.showcasePitch) * dist;
    this.showcaseCamera.position.set(0, y, z);
    this.showcaseCamera.lookAt(0, 0.55, 0);
  }
  evalTrailPreviewPose(phase, angularRate) {
    const rx = 16.5;
    const rz = 10.5;
    const x = Math.sin(phase) * rx;
    const z = Math.sin(phase * 2) * rz;
    const vx = Math.cos(phase) * rx;
    const vz = Math.cos(phase * 2) * 2 * rz;
    const ax = -Math.sin(phase) * rx;
    const az = -Math.sin(phase * 2) * 4 * rz;
    const heading = Math.atan2(vx, vz);
    const speed = Math.hypot(vx, vz) * angularRate;
    const v2 = vx * vx + vz * vz + 1;
    const curv = (vx * az - vz * ax) / Math.pow(v2, 1.5);
    const steerVisual = Math.max(-1, Math.min(1, curv * 12));
    return { x, z, heading, speed, steerVisual };
  }
  getTrailPreviewResultPose() {
    const aspect = this.screenWidth / Math.max(1, this.screenHeight);
    const vTan = Math.tan(this.camera.fov * Math.PI / 360);
    const hTan = vTan * aspect;
    const hNeedX = 19.5 * 1.25 / Math.max(0.22, hTan);
    const hNeedZ = 14.5 * 1.65 / Math.max(0.35, vTan);
    const height = Math.max(48, hNeedX, hNeedZ);
    return {
      pos: new import_chunk_3G3L42YW.three_default.Vector3(0, height, height * 0.04),
      look: new import_chunk_3G3L42YW.three_default.Vector3(0, 0, 2.2)
      // Frame loop slightly above bottom shop card
    };
  }
  startTrailPreview({ vehicleId, trailId, vfxId = "vfx_dust" }) {
    while (this.levelGroup.children.length > 0) {
      const child = this.levelGroup.children[0];
      this.levelGroup.remove(child);
      disposeObjectTree(child);
    }
    this.landmarkUpdaters = [];
    this.targetRibbon = null;
    this.ghostRibbon = null;
    this.startRing = null;
    this.endRing = null;
    this.mysteryBoxes.clear();
    if (this.shieldAura) this.shieldAura.visible = false;
    this.ground.rotation.z = 0;
    this.ground.position.set(0, 0, 0);
    const decorSpots = [
      { type: "cactus", x: -25, z: -14, scale: 1.15, rotation: 0.4 },
      { type: "palm", x: 25, z: -13, scale: 1.05, rotation: 1.8 },
      { type: "windmill", x: -24, z: 15, scale: 1, rotation: 0.5 },
      { type: "tent", x: 24, z: 14, scale: 1.05, rotation: -0.7 },
      { type: "boulder", x: 0, z: -20, scale: 1.1, rotation: 0.6 },
      { type: "signpost", x: 0, z: 20, scale: 1, rotation: 2.1 }
    ];
    for (const lm of decorSpots) {
      const built = (0, import_chunk_3G3L42YW.createLandmark)(lm);
      this.levelGroup.add(built.mesh);
      if (built.update) this.landmarkUpdaters.push(built.update);
    }
    this.setVehicle(vehicleId);
    this.playerTrail.setTrailStyle(trailId, 1.08, vfxId);
    this.playerTrail.reset();
    this.trailPreviewPhase = 0.25;
    this.trailPreviewTime = 0;
    this.trailPreviewCamMode = "chase";
    this.trailPreviewCamBlend = 1;
    const seedCount = 46;
    const seedSpan = 1.85;
    for (let i = seedCount; i >= 0; i--) {
      const ph = this.trailPreviewPhase - i / seedCount * seedSpan;
      const pose = this.evalTrailPreviewPose(ph, 0.52);
      this.playerTrail.pushPoint(pose.x, pose.z, -i * 0.04, pose.heading, i === seedCount);
    }
    this.playerTrail.rebuildVertices(0, false, true);
    const startPose = this.evalTrailPreviewPose(this.trailPreviewPhase, 0.52);
    this.vehicleMesh.position.set(startPose.x, 0, startPose.z);
    this.vehicleMesh.rotation.set(0, startPose.heading, 0);
    this.setFogOpen();
    this.setCameraChase({ x: startPose.x, z: startPose.z }, startPose.heading);
  }
  updateTrailPreview(dt, {
    cameraMode = "chase",
    speedMult = 1,
    spinAngleOffset = 0,
    iceDriftActive = false,
    shieldActive = false
  } = {}) {
    if (cameraMode !== this.trailPreviewCamMode) {
      this.trailPreviewCamMode = cameraMode;
      this.trailPreviewCamBlend = 0;
    }
    const angularRate = (cameraMode === "result" ? 0.26 : 0.52) * speedMult;
    this.trailPreviewPhase += dt * angularRate;
    this.trailPreviewTime += dt;
    for (const fn of this.landmarkUpdaters) fn(dt);
    const pose = this.evalTrailPreviewPose(this.trailPreviewPhase, angularRate);
    if (this.vehicleMesh) {
      this.vehicleMesh.visible = true;
      this.vehicleMesh.position.x = pose.x;
      this.vehicleMesh.position.z = pose.z;
      const iceYaw = iceDriftActive ? Math.sin(this.trailPreviewTime * 4.5) * 0.34 : 0;
      this.vehicleMesh.rotation.y = pose.heading + spinAngleOffset + iceYaw;
      if (this.vehicleMesh.userData.updateAnim) {
        this.vehicleMesh.userData.updateAnim(dt, pose.speed, pose.steerVisual);
      }
    }
    if (this.shieldAura) {
      this.shieldAura.visible = Boolean(shieldActive);
      if (shieldActive) {
        this.shieldAura.position.set(pose.x, 0, pose.z);
        this.shieldAura.rotation.y += dt * 1.8;
        const sp = 1 + 0.04 * Math.sin(this.trailPreviewTime * 5);
        this.shieldAura.scale.set(sp, sp, sp);
      }
    }
    this.playerTrail.pushPoint(pose.x, pose.z, this.trailPreviewTime, pose.heading);
    while (this.playerTrail.blocks.length > 100) {
      this.playerTrail.blocks.shift();
    }
    this.playerTrail.updateSparks(dt);
    this.playerTrail.rebuildVertices(this.trailPreviewTime, false, true);
    const targetPose = cameraMode === "result" ? this.getTrailPreviewResultPose() : this.getChasePose({ x: pose.x, z: pose.z }, pose.heading);
    if (this.trailPreviewCamBlend < 1) {
      this.trailPreviewCamBlend = Math.min(1, this.trailPreviewCamBlend + dt * 3);
      const lerpAlpha = Math.min(1, dt * 8.5 + this.trailPreviewCamBlend * 0.25);
      this.camPos.lerp(targetPose.pos, lerpAlpha);
      this.camLook.lerp(targetPose.look, lerpAlpha);
    } else {
      this.camPos.copy(targetPose.pos);
      this.camLook.copy(targetPose.look);
    }
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }
  updateShowcase(dt, nowSec, { isDragging = false } = {}) {
    if (!isDragging) {
      if (Math.abs(this.showcaseYawVel) > 0.04) {
        this.showcaseYaw += this.showcaseYawVel * dt;
        this.showcaseYawVel *= Math.exp(-dt * 4.5);
      } else {
        this.showcaseYawVel = 0;
        this.showcaseYaw += dt * this.showcaseAutoSpinSpeed;
      }
    }
    this.showcasePedestal.rotation.y = this.showcaseYaw;
    this.applyShowcaseCameraPose();
    if (this.showcaseHoloRing) {
      this.showcaseHoloRing.visible = Boolean(this.showcaseHoloRing.material.map);
      this.showcaseHoloRing.rotation.y -= dt * 0.75;
    }
    if (this.showcaseTarget && this.showcaseTarget.userData.updateAnim) {
      this.showcaseTarget.userData.updateAnim(dt, 5.5, 0);
    }
    if (this.showcaseTrailRing) {
      if (this.showcaseIsVfx) {
        this.showcaseSparkAccum += dt;
        if (this.showcaseSparkAccum >= 0.06) {
          this.showcaseSparkAccum = 0;
          this.showcaseTrailRing.emitSparksAt(0, 0, 0, 1);
        }
        this.showcaseTrailRing.updateSparks(dt);
      }
      this.showcaseTrailRing.rebuildVertices(nowSec, false, true);
    }
  }
  render({ mode = "GAME", shakeX = 0, shakeY = 0 }) {
    if (this.contextLost) return;
    const w = this.screenWidth;
    const h = this.screenHeight;
    this.renderer.setScissorTest(false);
    this.renderer.setViewport(0, 0, w, h);
    this.renderer.setClearColor(mode === "SHOWCASE" ? "#7CC6FE" : "#EAD098", 1);
    this.renderer.clear(true, true, true);
    if (mode === "GAME") {
      this.renderer.setViewport(shakeX, shakeY, w, h);
      this.renderer.render(this.scene, this.camera);
    } else if (mode === "HOME") {
      this.renderer.setViewport(0, 0, w, h);
      this.renderer.render(this.scene, this.camera);
    } else if (mode === "SHOWCASE") {
      this.renderer.setViewport(shakeX, shakeY, w, h);
      this.renderer.render(this.showcaseScene, this.showcaseCamera);
    }
    if (this.uiQuad) {
      this.renderer.clearDepth();
      this.renderer.setViewport(0, 0, w, h);
      this.renderer.render(this.uiScene, this.uiCamera);
    }
  }
};
function pointerToCanvasUV(event, canvas2) {
  const rect = canvas2.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0 && Number.isFinite(event.clientX) && Number.isFinite(event.clientY)) {
    return { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
  }
  return null;
}
var TAP_SLOP = 22;
var TAP_TIME = 750;
var BASE_DRIVE_SPEED = 27.5;
var SAMPLE_DIST = 1.15;
function createFeed({ world: world2, ui: ui2, sharedState: sharedState2, requestUIRedraw: requestUIRedraw2 }) {
  let time = 0;
  let lv = (0, import_chunk_3G3L42YW.getLevelById)(1);
  let targetLength = 160;
  let idealCurvature = 0.038;
  let phase = "DEMO";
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
  let resultTimer = 0;
  let resultFromPose = null;
  let resultToPose = null;
  let lastResult = null;
  let press = null;
  let lastPointerTapAt = -Infinity;
  let entryRect = { x: 80, y: 600, width: 230, height: 60 };
  let titleBand = { left: 24, right: 366, top: 64, width: 342 };
  let feedHudAccum = 0;
  let burstParticles = [];
  function computeLayout() {
    const w = import_chunk_3G3L42YW.dyEnv.screenWidth;
    const h = import_chunk_3G3L42YW.dyEnv.screenHeight;
    const regions = import_chunk_3G3L42YW.dyEnv.regions;
    const safe = regions && regions.safe || { left: 16, top: 56, right: w - 16, bottom: h - 120 };
    const topY = Math.max(safe.top + 8, Math.round(h * 0.08));
    titleBand = (0, import_chunk_3G3L42YW.centeredBand)(topY, topY + 138, regions, null, "feed", {
      minWidth: Math.min(220, w * 0.62)
    });
    const desiredW = Math.min(256, Math.max(192, Math.round(w * 0.64)));
    const desiredH = 60;
    const targetCenterY = Math.min(safe.bottom - desiredH / 2 - 10, Math.round(h * 0.75));
    const placed = (0, import_chunk_3G3L42YW.placeCenteredHitbox)({
      preferredY: targetCenterY,
      width: desiredW,
      height: desiredH,
      hardMinWidth: 144,
      bottomGap: 6,
      avoidGap: 8
    }, regions, null, "feed");
    entryRect = {
      x: Math.round(placed.x),
      y: Math.round(placed.y),
      width: Math.round(placed.width),
      height: Math.round(placed.height)
    };
  }
  function resetTrackGeometry(resetPhase = "DEMO") {
    lv = (0, import_chunk_3G3L42YW.getLevelById)(1);
    targetLength = Math.max(60, (0, import_chunk_3G3L42YW.computePathLength)(lv.points));
    idealCurvature = Math.PI * 2 / targetLength;
    world2.loadLevel(lv, {
      vehicleId: import_chunk_3G3L42YW.storage.state.equippedVehicle || "desert_kart",
      trailId: import_chunk_3G3L42YW.storage.getEffectiveTrailId().trailId,
      vfxId: import_chunk_3G3L42YW.storage.getEffectiveVfxId().vfxId
    });
    world2.setFogOpen();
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
    world2.playerTrail.reset();
    world2.playerTrail.pushPoint(carPos.x, carPos.z, time, heading, true);
    world2.setIntroGuideOpacity(0);
    world2.setTargetVisibleOpacity(resetPhase === "PLAYING" ? 0.24 : 0.78);
    world2.setCameraChase(carPos, heading);
    world2.updateWorld(0.016, time, {
      carPos,
      heading,
      speed: BASE_DRIVE_SPEED,
      steerVisual,
      trailFadeMode: false,
      revealAllTrail: false
    });
  }
  function spawnTapSparks(tapX, tapY, count = 10) {
    for (let i = 0; i < count; i++) {
      const ang = i / count * Math.PI * 2 + Math.random() * 0.35;
      const spd = 75 + Math.random() * 115;
      burstParticles.push({
        x: tapX,
        y: tapY,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        life: 0.42 + Math.random() * 0.2,
        maxLife: 0.62,
        color: i % 2 === 0 ? "#FACC15" : "#FB923C",
        size: 5 + i % 3 * 2
      });
    }
  }
  function finishTrialLap() {
    phase = "RESULT";
    resultTimer = 0;
    sharedState2.feedLaps = (sharedState2.feedLaps || 0) + 1;
    const evalRes = (0, import_chunk_3G3L42YW.evaluateRun)({
      targetPoints: lv.points,
      playerPoints: trialPoints,
      peekCount: 0,
      wideWheel: false,
      mapScale: lv.mapScale || 1
    });
    lastResult = evalRes;
    sharedState2.feedBestScore = Math.max(sharedState2.feedBestScore || 0, evalRes.score);
    world2.setTargetVisibleOpacity(0.95);
    resultFromPose = {
      pos: world2.camPos.clone(),
      look: world2.camLook.clone()
    };
    resultToPose = world2.getResultTopDownPose(lv, trialPoints);
    import_chunk_3G3L42YW.audioManager.playSfx(evalRes.passed ? "win_normal" : "fail", 0.8);
    import_chunk_3G3L42YW.audioManager.vibrateShort(evalRes.passed ? "medium" : "light");
    requestUIRedraw2();
  }
  function handlePlayTap(tapX, tapY) {
    sharedState2.feedTaps = (sharedState2.feedTaps || 0) + 1;
    spawnTapSparks(tapX, tapY, 10);
    if (phase === "RESULT") {
      resetTrackGeometry("PLAYING");
      turnImpulseTimer = 0.62;
      boostPulse = 1;
      import_chunk_3G3L42YW.audioManager.playCoinChime(0);
      import_chunk_3G3L42YW.audioManager.vibrateShort("light");
      requestUIRedraw2();
      return;
    }
    if (phase === "DEMO") {
      resetTrackGeometry("PLAYING");
    }
    turnImpulseTimer = 0.62;
    boostPulse = 1;
    import_chunk_3G3L42YW.audioManager.playCoinChime(sharedState2.feedTaps % 6);
    import_chunk_3G3L42YW.audioManager.vibrateShort("light");
    requestUIRedraw2();
  }
  function hitEntry(x, y) {
    return x >= entryRect.x && x <= entryRect.x + entryRect.width && y >= entryRect.y && y <= entryRect.y + entryRect.height;
  }
  function updateDemoDrive(dt) {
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
      world2.playerTrail.pushPoint(carPos.x, carPos.z, time, heading, false);
    }
    world2.setCameraChase(carPos, heading);
    world2.updateWorld(dt, time, {
      carPos,
      heading,
      speed: BASE_DRIVE_SPEED * 0.88,
      steerVisual,
      trailFadeMode: true,
      revealAllTrail: false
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
      world2.playerTrail.pushPoint(carPos.x, carPos.z, time, heading, false);
    }
    const progress = Math.min(1, traveledDist / targetLength);
    const guideOpacity = Math.max(0.14, 0.36 * (1 - progress * 0.65));
    world2.setTargetVisibleOpacity(guideOpacity);
    world2.setCameraChase(carPos, heading);
    world2.updateWorld(dt, time, {
      carPos,
      heading,
      speed,
      steerVisual,
      trailFadeMode: false,
      revealAllTrail: false
    });
    const distToStart = Math.hypot(carPos.x - startPos.x, carPos.z - startPos.z);
    if (traveledDist >= targetLength * 0.96 || traveledDist >= targetLength * 0.72 && distToStart < 5.5) {
      trialPoints.push({ x: carPos.x, z: carPos.z });
      world2.playerTrail.pushPoint(carPos.x, carPos.z, time, heading, true);
      finishTrialLap();
    }
  }
  function updateResultView(dt) {
    resultTimer += dt;
    const lerpT = Math.min(1, resultTimer / 0.65);
    if (resultFromPose && resultToPose) {
      world2.setCameraInterpolated(resultFromPose, resultToPose, lerpT);
    }
    world2.updateWorld(dt, time, {
      carPos,
      heading,
      speed: 0,
      steerVisual: 0,
      trailFadeMode: false,
      revealAllTrail: true
    });
  }
  return {
    mount() {
      computeLayout();
      resetTrackGeometry("DEMO");
      requestUIRedraw2();
    },
    unmount() {
      press = null;
      burstParticles = [];
    },
    cancel() {
      press = null;
      ui2.cancelActivePress();
    },
    onLayoutChange() {
      computeLayout();
      if (phase === "RESULT") {
        resultToPose = world2.getResultTopDownPose(lv, trialPoints);
        world2.setCameraResultTopDown(lv, trialPoints);
      }
      requestUIRedraw2();
    },
    dispose() {
      press = null;
      burstParticles = [];
    },
    update(dt) {
      time += dt;
      ui2.updateJuice(dt);
      if (phase === "DEMO") {
        updateDemoDrive(dt);
      } else if (phase === "PLAYING") {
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
      if (burstParticles.length > 0 || boostPulse > 0 || phase === "PLAYING" || ui2.hasActiveJuice()) {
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
      return { mode: "GAME", shakeX: 0, shakeY: 0 };
    },
    renderUI() {
      const ctx = ui2.ctx;
      const w = ui2.width;
      const h = ui2.height;
      const font = ui2.fontFamily || "sans-serif";
      ui2.beginFrame();
      const botGrad = ctx.createLinearGradient(0, h * 0.62, 0, h);
      botGrad.addColorStop(0, "rgba(32, 20, 12, 0)");
      botGrad.addColorStop(0.65, "rgba(24, 16, 10, 0.32)");
      botGrad.addColorStop(1, "rgba(16, 11, 8, 0.58)");
      ctx.fillStyle = botGrad;
      ctx.fillRect(0, h * 0.62, w, h * 0.38);
      const logoImg = import_chunk_3G3L42YW.assetLoader.getImage("ui_logo_title");
      const maxLogoW = Math.min(208, Math.max(146, titleBand.width - 28));
      const topY = titleBand.top;
      let nextY = topY;
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (logoImg && logoImg.width > 0 && logoImg.height > 0) {
        const ratio = logoImg.height / logoImg.width;
        const drawH = Math.min(64, maxLogoW * ratio);
        const drawW = drawH / ratio;
        ctx.drawImage(logoImg, (w - drawW) / 2, topY, drawW, drawH);
        nextY = topY + drawH + 6;
      } else {
        ctx.font = `900 28px ${font}`;
        ctx.lineWidth = 5;
        ctx.strokeStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
        ctx.strokeText("\u8DD1\u4E86\u4E2A\u5708", w / 2, topY + 24);
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.goldBright;
        ctx.fillText("\u8DD1\u4E86\u4E2A\u5708", w / 2, topY + 24);
        nextY = topY + 52;
      }
      ctx.restore();
      const barW = Math.min(226, Math.max(166, titleBand.width - 14));
      const barX = (w - barW) / 2;
      if (phase === "RESULT" && lastResult) {
        const cardH = 54;
        ui2.drawPixelPanel(barX, nextY, barW, cardH, {
          fill: lastResult.passed ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
          accent: lastResult.passed ? import_chunk_3G3L42YW.PIXEL_PALETTE.orange : import_chunk_3G3L42YW.PIXEL_PALETTE.red,
          shadow: 3,
          bevel: false,
          variant: lastResult.passed ? "gold" : "dialog"
        });
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = lastResult.passed ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
        ctx.font = `900 18px ${font}`;
        ctx.fillText(
          `${lastResult.score} \u5206 \xB7 ${lastResult.rank.label}`,
          w / 2,
          nextY + 21,
          barW - 18
        );
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.inkMid;
        ctx.font = `800 11px ${font}`;
        ctx.fillText(
          `\u70B9\u7A7A\u767D\u5904\u518D\u753B\u4E00\u5708 \xB7 \u6700\u4F73 ${sharedState2.feedBestScore || lastResult.score} \u5206`,
          w / 2,
          nextY + 41,
          barW - 18
        );
        ctx.restore();
      } else if (phase === "PLAYING") {
        const pct = Math.min(100, Math.round(traveledDist / targetLength * 100));
        const boxH = 44;
        ui2.drawPixelPanel(barX, nextY, barW, boxH, {
          fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
          shadow: 2,
          bevel: false,
          variant: "dialog"
        });
        const trackX = barX + 12;
        const trackY = nextY + 27;
        const trackW = barW - 24;
        const trackH = 10;
        ctx.fillStyle = "#5C3A21";
        ctx.fillRect(trackX, trackY, trackW, trackH);
        const fillW = Math.max(4, Math.round((trackW - 4) * (pct / 100)));
        ctx.fillStyle = turnImpulseTimer > 0 ? "#FACC15" : "#FB923C";
        ctx.fillRect(trackX + 2, trackY + 2, fillW, trackH - 4);
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
        ctx.font = `900 11.5px ${font}`;
        ctx.fillText(`\u7B2C 1 \u5173\u8BD5\u73A9 \xB7 \u8F7B\u70B9\u62D0\u5F2F\u753B\u5706 ${pct}%`, w / 2, nextY + 15.5, barW - 18);
        ctx.restore();
      } else {
        const tagH = 28;
        ui2.drawPixelPanel(barX, nextY, barW, tagH, {
          fill: import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
          shadow: 2,
          bevel: false,
          variant: "dialog"
        });
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
        ctx.font = `900 12px ${font}`;
        ctx.fillText("\u7B2C 1 \u5173\u8BD5\u73A9 \xB7 \u8F7B\u70B9\u6C99\u5730\u62D0\u5F2F\u753B\u5706", w / 2, nextY + tagH / 2 + 0.5, barW - 16);
        ctx.restore();
      }
      const pillW = Math.min(234, Math.max(172, entryRect.width + 8));
      const pillH = 32;
      const pillX = (w - pillW) / 2;
      const pillY = entryRect.y - pillH - 10;
      const isTurning = phase === "PLAYING" && turnImpulseTimer > 0;
      ui2.drawPixelPanel(pillX, pillY, pillW, pillH, {
        fill: isTurning || phase === "RESULT" ? import_chunk_3G3L42YW.PIXEL_PALETTE.goldLight : import_chunk_3G3L42YW.PIXEL_PALETTE.cream,
        accent: null,
        shadow: 2,
        bevel: false,
        variant: isTurning || phase === "RESULT" ? "gold" : "dialog"
      });
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `900 11.5px ${font}`;
      ctx.fillStyle = isTurning ? import_chunk_3G3L42YW.PIXEL_PALETTE.redDark : import_chunk_3G3L42YW.PIXEL_PALETTE.ink;
      let statusTxt = "\u70B9\u4E00\u4E0B\u62D0\u5F2F\u753B\u5F27 \xB7 \u770B\u770B\u4F60\u80FD\u753B\u591A\u5706";
      if (phase === "PLAYING") {
        statusTxt = isTurning ? "\u6F02\u79FB\u753B\u5F27\u4E2D\uFF01\u9002\u65F6\u8F7B\u70B9\u6536\u7D27\u5F2F\u9053" : "\u8F7B\u70B9\u6C99\u5730\u5411\u5185\u62D0\u5F2F\u753B\u5708";
      } else if (phase === "RESULT") {
        statusTxt = "\u8FDB\u5165\u8BE6\u60C5\u89E3\u9501\u81EA\u7531\u62D6\u62FD\u76F2\u5F00\u4E0E 50 \u5173";
      }
      ctx.fillText(statusTxt, w / 2, pillY + pillH / 2 + 0.5, pillW - 16);
      ctx.restore();
      const isPressedEntry = Boolean(press && press.entry && !press.moved);
      const ctaLabel = phase === "RESULT" ? "\u6311\u6218\u5B8C\u6574 50 \u5173 \u25B6" : "\u5F00\u542F\u76F2\u5F00\u6311\u6218 \u25B6";
      const ctaSub = phase === "RESULT" ? "\u5355\u6307\u81EA\u7531\u76F2\u5F00 \xB7 \u8F66\u5E93\u4E0E\u62C9\u6746\u673A" : "\u514D\u83DC\u5355\u76F4\u5F00\u7B2C1\u5173 \xB7 50\u5173\u6311\u6218";
      ui2.drawButton({
        id: "feed_enter_detail",
        x: entryRect.x,
        y: entryRect.y,
        w: entryRect.width,
        h: entryRect.height,
        label: ctaLabel,
        sublabel: ctaSub,
        bg: isPressedEntry ? "#C2410C" : "#F97316",
        bgEnd: "#C2410C",
        border: "#FED7AA",
        textColor: "#FFFFFF",
        glow: true,
        breatheHz: isPressedEntry ? 0 : phase === "RESULT" ? 1.8 : 1.15,
        breatheAmp: phase === "RESULT" ? 0.03 : 0.022,
        urgentGlow: true,
        fontSize: 17
      });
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
      const insidePlay = (0, import_chunk_3G3L42YW.isPointInteractive)({ x, y }, import_chunk_3G3L42YW.dyEnv.regions, null, "feed");
      if (type === "pointerdown") {
        if ((entryHit || insidePlay) && (!press || event.timeStamp - press.time > TAP_TIME)) {
          press = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            cx: x,
            cy: y,
            time: event.timeStamp,
            moved: false,
            entry: entryHit
          };
          if (entryHit) {
            ui2.juice.pressButton("feed_enter_detail");
            import_chunk_3G3L42YW.audioManager.vibrateShort("light");
            requestUIRedraw2();
          }
        }
        return null;
      }
      if (type === "pointermove" || type === "pointerup" || type === "pointercancel") {
        if (!press || event.pointerId !== press.id) return null;
        if (!press.moved && Math.hypot(event.clientX - press.x, event.clientY - press.y) > TAP_SLOP) {
          press.moved = true;
          if (press.entry) {
            ui2.juice.releaseButton("feed_enter_detail", { bounce: false });
            requestUIRedraw2();
          }
        }
        if (press.entry) {
          const activate = type === "pointerup" && entryHit && !press.moved && event.timeStamp - press.time <= TAP_TIME;
          if (type === "pointerup" || type === "pointercancel") {
            press = null;
            ui2.juice.releaseButton("feed_enter_detail", { bounce: true });
            requestUIRedraw2();
          }
          if (activate) {
            lastPointerTapAt = event.timeStamp;
            import_chunk_3G3L42YW.audioManager.playSfx("click", 0.72);
            return "enter-detail";
          }
          return null;
        }
        if (type === "pointerup" && !press.moved && event.timeStamp - press.time <= TAP_TIME && insidePlay && !entryHit) {
          lastPointerTapAt = event.timeStamp;
          handlePlayTap(x, y);
        }
        if (type === "pointerup" || type === "pointercancel") {
          press = null;
        }
        return null;
      }
      if (type === "click" && event.timeStamp - lastPointerTapAt > 120) {
        if (entryHit) {
          import_chunk_3G3L42YW.audioManager.playSfx("click", 0.72);
          return "enter-detail";
        }
        if (insidePlay) {
          handlePlayTap(x, y);
        }
      }
      return null;
    }
  };
}
var ready = __douyinInteractBridgeWin.dy.deferFeedReady();
var requestDetail = () => __douyinInteractBridgeWin.dy.enterDetail();
if (typeof __douyinInteractBridgeWin.dy.setPreferredFramesPerSecond === "function") __douyinInteractBridgeWin.dy.setPreferredFramesPerSecond(60);
var canvas = __douyinInteractBridgeWin.document.getElementById("game");
(0, import_chunk_3G3L42YW.initDyEnv)(canvas);
import_chunk_3G3L42YW.assetLoader.preloadAll();
var world = new WorldScene();
var ui = new import_chunk_3G3L42YW.UIRenderer();
world.attachUICanvas(ui.canvas);
var sharedState = {
  feedTaps: 0,
  feedLaps: 0,
  feedBestScore: 0
};
var snapshot = null;
var safeAreaSub = null;
var wanted = null;
var active = null;
var activeName = "";
var detail = null;
var detailRequest = null;
var loadFailed = false;
var loadProgress = 0;
var readySent = false;
var detailPreloaded = false;
var paused = true;
var last = __douyinInteractBridgeWin.performance.now();
var frameId = null;
var uiDirty = true;
var enteringDetail = false;
var disposed = false;
function requestUIRedraw() {
  uiDirty = true;
}
import_chunk_3G3L42YW.assetLoader.setOnAnyImageLoaded(() => requestUIRedraw());
var feed = createFeed({ world, ui, sharedState, requestUIRedraw });
function loadDetailModule() {
  return __douyinInteractBridgeLoadDetail(function() {
    return Promise.resolve().then(() => __toESM(require("../detail/dy-web-chunks/detail-V3GUBQXT.js")));
  });
}
function prefetchDetailIfFeed() {
  if (detailPreloaded || paused || activeName !== "feed" || wanted !== "feed") return;
  detailPreloaded = true;
  loadDetailModule().catch((error) => {
    detailPreloaded = false;
    __douyinInteractBridgeWin.console.warn("[\u8DD1\u4E86\u4E2A\u5708] \u8BE6\u60C5\u5206\u5305\u9884\u52A0\u8F7D\u5931\u8D25", error);
  });
}
function applyLayout({ deferHud = false } = {}) {
  var _a, _b;
  (_a = active == null ? void 0 : active.cancel) == null ? void 0 : _a.call(active);
  (0, import_chunk_3G3L42YW.updateDyEnv)(snapshot, wanted || "feed");
  world.resize(import_chunk_3G3L42YW.dyEnv.screenWidth, import_chunk_3G3L42YW.dyEnv.screenHeight, import_chunk_3G3L42YW.dyEnv.pixelRatio);
  const surfaceChanged = ui.resize(
    import_chunk_3G3L42YW.dyEnv.screenWidth,
    import_chunk_3G3L42YW.dyEnv.screenHeight,
    import_chunk_3G3L42YW.dyEnv.pixelRatio,
    import_chunk_3G3L42YW.dyEnv.safeTop,
    import_chunk_3G3L42YW.dyEnv.safeBottom,
    import_chunk_3G3L42YW.dyEnv.safeRect
  );
  if (surfaceChanged) {
    world.rebuildUITexture(ui.canvas);
  }
  (_b = active == null ? void 0 : active.onLayoutChange) == null ? void 0 : _b.call(active, import_chunk_3G3L42YW.dyEnv);
  uiDirty = true;
  if (!deferHud && !paused) {
    renderFrame(1e-3);
  }
}
function unmountActive() {
  var _a, _b, _c;
  const prev = active;
  if (!prev) return;
  (_a = prev.cancel) == null ? void 0 : _a.call(prev);
  (_b = prev.unmount) == null ? void 0 : _b.call(prev);
  if (prev === detail && typeof __douyinInteractBridgeWin.dy !== "undefined") {
    (_c = __douyinInteractBridgeWin.dy.disposePlatform) == null ? void 0 : _c.call(__douyinInteractBridgeWin.dy, { sceneOnly: true });
  }
  active = null;
  activeName = "";
}
function mount(scene, sceneName) {
  var _a;
  if (active === scene && activeName === sceneName) return;
  unmountActive();
  active = scene;
  activeName = sceneName;
  (_a = active.mount) == null ? void 0 : _a.call(active);
  uiDirty = true;
}
function syncScene() {
  if (wanted === "feed") {
    mount(feed, "feed");
    return;
  }
  if (detail) {
    mount(detail, "detail");
    return;
  }
  if (active && activeName !== wanted) {
    unmountActive();
  }
  loadProgress = Math.max(loadProgress, 0.2);
  uiDirty = true;
  if (!paused) renderFrame(1e-3);
  if (detail || detailRequest || loadFailed) return;
  detailRequest = loadDetailModule().then((mod) => {
    loadProgress = 0.7;
    uiDirty = true;
    return mod.createDetail({ world, ui, sharedState, requestUIRedraw });
  }).then((scene) => {
    loadProgress = 1;
    detail = scene;
  }).catch((err) => {
    __douyinInteractBridgeWin.console.warn("[\u8DD1\u4E86\u4E2A\u5708] \u8BE6\u60C5\u52A0\u8F7D\u5931\u8D25", err);
    loadFailed = wanted === "detail";
  }).finally(() => {
    detailRequest = null;
    if (wanted === "detail") syncScene();
  });
}
function drawLoadingFallback() {
  const ctx = ui.ctx;
  const w = ui.width;
  const h = ui.height;
  ui.beginFrame();
  ui.drawPixelBackdrop();
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `900 22px ${ui.fontFamily}`;
  ctx.fillStyle = "#2A1A10";
  const msg = loadFailed ? "\u8BE6\u60C5\u52A0\u8F7D\u5931\u8D25 \xB7 \u70B9\u51FB\u91CD\u8BD5" : `\u6B63\u5728\u8FDB\u5165\u300A\u8DD1\u4E86\u4E2A\u5708\u300B ${Math.round(loadProgress * 100)}%`;
  ctx.fillText(msg, w / 2, h * 0.48);
  ctx.restore();
  if (loadFailed) {
    ui.drawButton({
      id: "detail_retry_load",
      x: w / 2 - 76,
      y: h * 0.54,
      w: 152,
      h: 46,
      label: "\u70B9\u51FB\u91CD\u8BD5",
      bg: "#F97316",
      textColor: "#FFFFFF",
      onClick: () => {
        loadFailed = false;
        syncScene();
      }
    });
  }
  world.markUIDirty();
  world.render({ mode: "NONE", shakeX: 0, shakeY: 0 });
}
function renderFrame(dt) {
  var _a, _b;
  if (paused || disposed) return;
  if (active && activeName === wanted) {
    (_a = active.update) == null ? void 0 : _a.call(active, dt);
    const shouldDrawUI = uiDirty || (active.shouldRedrawUI ? active.shouldRedrawUI(dt) : true);
    if (shouldDrawUI) {
      uiDirty = false;
      (_b = active.renderUI) == null ? void 0 : _b.call(active, dt);
      world.markUIDirty();
    }
    const worldCfg = active.getWorldRenderConfig ? active.getWorldRenderConfig() : { mode: "HOME", shakeX: 0, shakeY: 0 };
    world.render(worldCfg);
  } else {
    drawLoadingFallback();
  }
}
for (const type of ["pointerdown", "pointermove", "pointerup", "pointercancel", "click"]) {
  canvas.addEventListener(type, (event) => {
    var _a;
    if (paused || disposed) return;
    if (type === "pointerdown") {
      import_chunk_3G3L42YW.audioManager.unlockByUserGesture();
    }
    const uv = pointerToCanvasUV(event, canvas);
    if (!uv) return;
    const x = uv.x * import_chunk_3G3L42YW.dyEnv.screenWidth;
    const y = uv.y * import_chunk_3G3L42YW.dyEnv.screenHeight;
    if (wanted === "detail" && loadFailed && (type === "pointerup" || type === "click")) {
      ui.handleTap(x, y);
      return;
    }
    if (!active || activeName !== wanted) return;
    const action = (_a = active.input) == null ? void 0 : _a.call(active, type, x, y, event);
    if (wanted === "feed" && action === "enter-detail" && requestDetail && !enteringDetail) {
      enteringDetail = true;
      requestDetail().catch((err) => __douyinInteractBridgeWin.console.warn("[\u8DD1\u4E86\u4E2A\u5708] \u8FDB\u5165\u8BE6\u60C5\u5931\u8D25", err)).finally(() => {
        enteringDetail = false;
      });
    }
  });
}
safeAreaSub = __douyinInteractBridgeWin.dy.watchSafeArea((next) => {
  snapshot = next;
  if (wanted) applyLayout();
});
__douyinInteractBridgeWin.dy.onLifecycleChange((state) => {
  var _a, _b;
  const wasPaused = paused;
  paused = !state.visible;
  const next = (_a = state.scene) != null ? _a : "feed";
  const sceneChanged = next !== wanted;
  if (sceneChanged) {
    wanted = next;
    loadFailed = false;
    loadProgress = 0;
  }
  if (paused) {
    (_b = active == null ? void 0 : active.cancel) == null ? void 0 : _b.call(active);
    import_chunk_3G3L42YW.audioManager.onLifecyclePause();
    import_chunk_3G3L42YW.storage.flushCloudSave();
    if (frameId !== null) {
      (0, __douyinInteractBridgeWin.cancelAnimationFrame)(frameId);
      frameId = null;
    }
    return;
  }
  if (wasPaused) {
    last = __douyinInteractBridgeWin.performance.now();
    import_chunk_3G3L42YW.audioManager.onLifecycleResume();
    if (!import_chunk_3G3L42YW.storage.cloudLoaded || import_chunk_3G3L42YW.storage.cloudFailed) {
      import_chunk_3G3L42YW.storage.syncFromCloud().then(() => requestUIRedraw());
    }
  }
  if (sceneChanged || activeName !== wanted) {
    applyLayout({ deferHud: true });
    syncScene();
  } else if (wasPaused) {
    uiDirty = true;
  }
  if (readySent && state.type === "show") {
    (0, __douyinInteractBridgeWin.setTimeout)(prefetchDetailIfFeed, 0);
  }
  scheduleFrame();
});
__douyinInteractBridgeWin.window.addEventListener("resize", () => {
  if (!(safeAreaSub == null ? void 0 : safeAreaSub.supportsChanges) && typeof __douyinInteractBridgeWin.dy.refreshSafeArea === "function") {
    snapshot = __douyinInteractBridgeWin.dy.refreshSafeArea();
  }
  if (wanted) applyLayout();
});
async function loadFont() {
  const path = "fonts/NotoSansSC-Subset.ttf";
  let family = typeof __douyinInteractBridgeWin.dy.loadFont === "function" ? __douyinInteractBridgeWin.dy.loadFont(path) : null;
  if (!family && typeof __douyinInteractBridgeWin.FontFace === "function" && __douyinInteractBridgeWin.document.fonts) {
    const face = await new __douyinInteractBridgeWin.FontFace("RunCircleUI", `url(${path})`).load();
    __douyinInteractBridgeWin.document.fonts.add(face);
    family = face.family;
  }
  if (family) {
    const stack = `${JSON.stringify(family)}, sans-serif`;
    import_chunk_3G3L42YW.dyEnv.fontFamily = stack;
    ui.setFontFamily(stack);
    uiDirty = true;
  }
}
function scheduleFrame() {
  if (!paused && !disposed && frameId === null) {
    frameId = (0, __douyinInteractBridgeWin.requestAnimationFrame)(frame);
  }
}
function frame(now) {
  frameId = null;
  if (paused || disposed) return;
  const dt = Math.min(0.05, Math.max(1e-3, (now - last) / 1e3));
  last = now;
  renderFrame(dt);
  if (!readySent && active && activeName === wanted) {
    readySent = true;
    ready();
    (0, __douyinInteractBridgeWin.setTimeout)(() => {
      loadFont().catch((err) => __douyinInteractBridgeWin.console.warn("[font] \u5B57\u4F53\u52A0\u8F7D\u5931\u8D25", err));
      import_chunk_3G3L42YW.storage.syncFromCloud().then(() => requestUIRedraw());
      prefetchDetailIfFeed();
    }, 0);
  }
  scheduleFrame();
}
function dispose() {
  var _a, _b, _c, _d, _e, _f;
  if (disposed) return;
  disposed = true;
  if (frameId !== null) {
    (0, __douyinInteractBridgeWin.cancelAnimationFrame)(frameId);
    frameId = null;
  }
  paused = true;
  (_a = safeAreaSub == null ? void 0 : safeAreaSub.unsubscribe) == null ? void 0 : _a.call(safeAreaSub);
  safeAreaSub = null;
  (_b = active == null ? void 0 : active.cancel) == null ? void 0 : _b.call(active);
  (_c = active == null ? void 0 : active.unmount) == null ? void 0 : _c.call(active);
  if (detail) {
    (_d = detail.dispose) == null ? void 0 : _d.call(detail);
    detail = null;
  }
  (_e = feed.dispose) == null ? void 0 : _e.call(feed);
  import_chunk_3G3L42YW.audioManager.dispose();
  world.dispose();
  if (typeof __douyinInteractBridgeWin.dy !== "undefined") (_f = __douyinInteractBridgeWin.dy.disposePlatform) == null ? void 0 : _f.call(__douyinInteractBridgeWin.dy, { sceneOnly: false });
}
__douyinInteractBridgeWin.window.addEventListener("pagehide", (event) => {
  if (event && event.persisted) return;
  dispose();
});
__douyinInteractBridgeWin.window.addEventListener("pageshow", (event) => {
  if (!event || !event.persisted || disposed) return;
  paused = false;
  last = __douyinInteractBridgeWin.performance.now();
  import_chunk_3G3L42YW.audioManager.onLifecycleResume();
  uiDirty = true;
  scheduleFrame();
});

}).call(this, __douyinInteractBridgeEnv.win, __douyinInteractBridgeEnv.loadDetail);

};
})(void 0, (typeof GameGlobal !== 'undefined' && GameGlobal || globalThis).dy).call(this);
