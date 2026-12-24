// 50 handcrafted wave-difficulty levels across 10 chapters (5 levels per chapter)
// Progressive map expansion from L1 -> L50, plus 5 distinct gameplay modes:
// - 'classic'   : Pure spatial-memory blind driving with diverse geometric shapes
// - 'relay'     : Multi-stage sequential pattern relay (stage fail deducts 1 heart & retries current stage)
// - 'adventure' : Proximity-triggered red-ring voxel traps (meteor, spike, bomb, mine)
// - 'blackhole' : Swirling 3D voxel black holes whose gravity bends vehicle trajectory
// - 'mega'      : Giant 2.1x-3.0x Mega Map expeditions (massive arena & pattern!)

const DEG2RAD = Math.PI / 180;
const BASE_MAP_SCALE = 2.0;
const LANDMARK_TYPES = ['cactus', 'windmill', 'signpost', 'tent', 'boulder', 'palm'];

export const LEVEL_MODES = {
  classic: { id: 'classic', label: '', color: '#0284C7', bg: '#E0F2FE' },
  relay: { id: 'relay', label: '接力赛', color: '#FFFFFF', bg: '#EA580C' },
  adventure: { id: 'adventure', label: '冒险', color: '#FEF08A', bg: '#DC2626' },
  blackhole: { id: 'blackhole', label: '黑洞来了', color: '#F3E8FF', bg: '#7E22CE' },
  mega: { id: 'mega', label: '超级大图', color: '#FEF08A', bg: '#0F766E' },
};

function rotatePoint(x, z, rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return { x: x * c - z * s, z: x * s + z * c };
}

function smoothClosed(pts, passes = 2) {
  let curr = pts.slice(0, -1);
  const n = curr.length;
  for (let p = 0; p < passes; p++) {
    const next = [];
    for (let i = 0; i < n; i++) {
      const a = curr[(i - 1 + n) % n];
      const b = curr[i];
      const c = curr[(i + 1) % n];
      next.push({
        x: a.x * 0.25 + b.x * 0.5 + c.x * 0.25,
        z: a.z * 0.25 + b.z * 0.5 + c.z * 0.25,
      });
    }
    curr = next;
  }
  curr.push({ ...curr[0] });
  return curr;
}

function smoothOpen(pts, passes = 2) {
  let curr = pts.slice();
  for (let p = 0; p < passes; p++) {
    const next = [curr[0]];
    for (let i = 1; i < curr.length - 1; i++) {
      next.push({
        x: curr[i - 1].x * 0.25 + curr[i].x * 0.5 + curr[i + 1].x * 0.25,
        z: curr[i - 1].z * 0.25 + curr[i].z * 0.5 + curr[i + 1].z * 0.25,
      });
    }
    next.push(curr[curr.length - 1]);
    curr = next;
  }
  return curr;
}

function makeRoundedPolygon(vertices, segsPerEdge = 14, smoothPasses = 4) {
  const pts = [];
  const n = vertices.length;
  for (let i = 0; i < n; i++) {
    const a = vertices[i];
    const b = vertices[(i + 1) % n];
    for (let s = 0; s < segsPerEdge; s++) {
      const u = s / segsPerEdge;
      pts.push({
        x: a.x + (b.x - a.x) * u,
        z: a.z + (b.z - a.z) * u,
      });
    }
  }
  pts.push({ ...pts[0] });
  return smoothClosed(pts, smoothPasses);
}

function makeRoundedPolyline(vertices, segsPerEdge = 16, smoothPasses = 4) {
  const pts = [];
  for (let i = 0; i < vertices.length - 1; i++) {
    const a = vertices[i];
    const b = vertices[i + 1];
    for (let s = 0; s < segsPerEdge; s++) {
      const u = s / segsPerEdge;
      pts.push({
        x: a.x + (b.x - a.x) * u,
        z: a.z + (b.z - a.z) * u,
      });
    }
  }
  pts.push({ ...vertices[vertices.length - 1] });
  return smoothOpen(pts, smoothPasses);
}

// === 26 Rich, Smooth, Drivable Shape Generators ===

function makeCircle(radius = 12.6, segments = 76) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    pts.push({ x: Math.cos(t) * radius, z: Math.sin(t) * radius });
  }
  return pts;
}

function makeEllipse(rx = 14.4, rz = 9.8, segments = 76) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    pts.push({ x: Math.cos(t) * rx, z: Math.sin(t) * rz });
  }
  return pts;
}

function makeStadium(halfStraight = 8.4, radius = 8.6, segments = 80) {
  const pts = [];
  const quarter = Math.floor(segments / 4);
  for (let i = 0; i < quarter; i++) {
    pts.push({ x: -halfStraight + (i / quarter) * 2 * halfStraight, z: -radius });
  }
  for (let i = 0; i < quarter; i++) {
    const a = -Math.PI / 2 + (i / quarter) * Math.PI;
    pts.push({ x: halfStraight + Math.cos(a) * radius, z: Math.sin(a) * radius });
  }
  for (let i = 0; i < quarter; i++) {
    pts.push({ x: halfStraight - (i / quarter) * 2 * halfStraight, z: radius });
  }
  for (let i = 0; i <= quarter; i++) {
    const a = Math.PI / 2 + (i / quarter) * Math.PI;
    pts.push({ x: -halfStraight + Math.cos(a) * radius, z: Math.sin(a) * radius });
  }
  return pts;
}

function makeRoundedTriangle(scale = 13.8) {
  return makeRoundedPolygon([
    { x: 0, z: -scale * 1.05 },
    { x: -scale * 1.02, z: scale * 0.78 },
    { x: scale * 1.02, z: scale * 0.78 },
  ], 24, 6);
}

function makeRoundedSquare(half = 12.2) {
  return makeRoundedPolygon([
    { x: -half, z: -half },
    { x: -half, z: half },
    { x: half, z: half },
    { x: half, z: -half },
  ], 18, 5);
}

function makeRoundedDiamond(rx = 13.4, rz = 15.2) {
  return makeRoundedPolygon([
    { x: 0, z: -rz },
    { x: -rx, z: 0 },
    { x: 0, z: rz },
    { x: rx, z: 0 },
  ], 18, 5);
}

function makePentagon(radius = 13.8) {
  const verts = [];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    verts.push({ x: Math.cos(a) * radius, z: Math.sin(a) * radius });
  }
  return makeRoundedPolygon(verts, 16, 4);
}

function makeHexagon(radius = 13.8) {
  const verts = [];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
    verts.push({ x: Math.cos(a) * radius, z: Math.sin(a) * radius });
  }
  return makeRoundedPolygon(verts, 14, 4);
}

function makeStar5(outerR = 15.2, innerR = 8.6) {
  const verts = [];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    verts.push({ x: Math.cos(a) * r, z: Math.sin(a) * r });
  }
  return makeRoundedPolygon(verts, 10, 4);
}

function makeCrown(scale = 13.8) {
  return makeRoundedPolygon([
    { x: -scale * 0.95, z: scale * 0.68 },
    { x: scale * 0.95, z: scale * 0.68 },
    { x: scale * 1.08, z: -scale * 0.62 },
    { x: scale * 0.45, z: -scale * 0.05 },
    { x: 0, z: -scale * 0.92 },
    { x: -scale * 0.45, z: -scale * 0.05 },
    { x: -scale * 1.08, z: -scale * 0.62 },
  ], 14, 5);
}

function makeArrowLoop(scale = 13.8) {
  return makeRoundedPolygon([
    { x: 0, z: -scale * 1.08 },
    { x: scale * 1.0, z: -scale * 0.08 },
    { x: scale * 0.42, z: -scale * 0.08 },
    { x: scale * 0.42, z: scale * 0.95 },
    { x: -scale * 0.42, z: scale * 0.95 },
    { x: -scale * 0.42, z: -scale * 0.08 },
    { x: -scale * 1.0, z: -scale * 0.08 },
  ], 14, 5);
}

function makeShieldEmblem(scale = 13.8) {
  return makeRoundedPolygon([
    { x: 0, z: -scale * 0.92 },
    { x: scale * 0.96, z: -scale * 0.64 },
    { x: scale * 0.86, z: scale * 0.25 },
    { x: 0, z: scale * 1.08 },
    { x: -scale * 0.86, z: scale * 0.25 },
    { x: -scale * 0.96, z: -scale * 0.64 },
  ], 15, 5);
}

function makeCatEars(scale = 13.8) {
  return makeRoundedPolygon([
    { x: -scale * 0.95, z: scale * 0.48 },
    { x: -scale * 0.35, z: scale * 0.92 },
    { x: scale * 0.35, z: scale * 0.92 },
    { x: scale * 0.95, z: scale * 0.48 },
    { x: scale * 0.92, z: -scale * 0.88 },
    { x: scale * 0.32, z: -scale * 0.32 },
    { x: -scale * 0.32, z: -scale * 0.32 },
    { x: -scale * 0.92, z: -scale * 0.88 },
  ], 13, 5);
}

function makeKeyhole(scale = 13.6) {
  return makeRoundedPolygon([
    { x: 0, z: -scale * 1.05 },
    { x: scale * 0.86, z: -scale * 0.62 },
    { x: scale * 0.82, z: scale * 0.05 },
    { x: scale * 0.36, z: scale * 0.16 },
    { x: scale * 0.56, z: scale * 1.02 },
    { x: -scale * 0.56, z: scale * 1.02 },
    { x: -scale * 0.36, z: scale * 0.16 },
    { x: -scale * 0.82, z: scale * 0.05 },
    { x: -scale * 0.86, z: -scale * 0.62 },
  ], 12, 5);
}

function makeTwinPeak(scale = 14.0) {
  return makeRoundedPolygon([
    { x: -scale * 1.06, z: scale * 0.66 },
    { x: scale * 1.06, z: scale * 0.66 },
    { x: scale * 0.68, z: -scale * 0.84 },
    { x: 0, z: -scale * 0.12 },
    { x: -scale * 0.68, z: -scale * 0.84 },
  ], 16, 5);
}

function makeAnchorLoop(scale = 14.0) {
  return makeRoundedPolygon([
    { x: 0, z: -scale * 1.02 },
    { x: scale * 0.45, z: -scale * 0.58 },
    { x: scale * 0.28, z: scale * 0.25 },
    { x: scale * 0.98, z: scale * 0.12 },
    { x: scale * 0.72, z: scale * 0.86 },
    { x: 0, z: scale * 1.05 },
    { x: -scale * 0.72, z: scale * 0.86 },
    { x: -scale * 0.98, z: scale * 0.12 },
    { x: -scale * 0.28, z: scale * 0.25 },
    { x: -scale * 0.45, z: -scale * 0.58 },
  ], 11, 5);
}

function makeLightning(scale = 14.2) {
  return makeRoundedPolyline([
    { x: -scale * 0.35, z: scale * 1.05 },
    { x: scale * 0.55, z: scale * 0.15 },
    { x: -scale * 0.25, z: scale * 0.05 },
    { x: scale * 0.65, z: -scale * 0.95 },
    { x: -scale * 0.45, z: -scale * 0.85 },
  ], 20, 6);
}

function makeSCurve(radius = 10.2, segments = 76) {
  const pts = [];
  const half = Math.floor(segments / 2);
  for (let i = 0; i <= half; i++) {
    const a = Math.PI - (i / half) * Math.PI;
    pts.push({ x: -radius + Math.cos(a) * radius, z: Math.sin(a) * radius });
  }
  for (let i = 1; i <= half; i++) {
    const a = Math.PI + (i / half) * Math.PI;
    pts.push({ x: radius + Math.cos(a) * radius, z: -Math.sin(a) * radius });
  }
  return pts;
}

function makeRoundedHeart(scale = 0.86, segments = 84) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3) * scale;
    const z = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale;
    pts.push({ x, z });
  }
  return smoothClosed(pts, 3);
}

function makeCrescent(scale = 14.0, segments = 84) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.78 + 0.36 * Math.cos(t) - 0.18 * Math.cos(2 * t));
    pts.push({ x: Math.cos(t) * r, z: Math.sin(t) * r * 1.06 });
  }
  return smoothClosed(pts, 2);
}

function makeHourglass(scale = 13.8, segments = 88) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.70 + 0.38 * Math.cos(2 * t));
    pts.push({ x: Math.cos(t) * r * 0.88, z: Math.sin(t) * r * 1.15 });
  }
  return smoothClosed(pts, 2);
}

function makeButterfly(scale = 14.0, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.68 + 0.34 * Math.cos(2 * t) - 0.14 * Math.cos(4 * t));
    pts.push({ x: Math.cos(t) * r * 1.18, z: Math.sin(t) * r * 0.92 });
  }
  return smoothClosed(pts, 2);
}

function makeClover(scale = 13.8, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.72 + 0.34 * Math.cos(3 * t));
    pts.push({ x: Math.cos(t) * r, z: Math.sin(t) * r });
  }
  return pts;
}

function makeFlower4(scale = 13.8, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.76 + 0.28 * Math.cos(4 * t));
    pts.push({ x: Math.cos(t) * r, z: Math.sin(t) * r });
  }
  return pts;
}

function makeCloud(scale = 13.6, segments = 92) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.84 + 0.18 * Math.cos(3 * t) + 0.10 * Math.sin(5 * t));
    pts.push({ x: Math.cos(t) * r * 1.15, z: Math.sin(t) * r * 0.86 });
  }
  return pts;
}

function makeFigure8(scale = 15.0, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const denom = 1 + Math.sin(t) * Math.sin(t);
    const x = (scale * Math.cos(t)) / denom;
    const z = ((scale * Math.sin(t) * Math.cos(t)) / denom) * 1.38;
    pts.push({ x, z });
  }
  return pts;
}

function makeSpiral(rStart = 5.0, rEnd = 15.8, turns = 1.5, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const a = Math.PI / 2 - u * Math.PI * 2 * turns;
    const r = rStart + (rEnd - rStart) * u;
    pts.push({ x: Math.cos(a) * r, z: Math.sin(a) * r });
  }
  return pts;
}

function makeF1Track(scale = 14.6, segments = 104) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.78 + 0.25 * Math.cos(2 * t - 0.5) + 0.16 * Math.sin(3 * t) - 0.1 * Math.cos(4 * t));
    pts.push({ x: Math.cos(t) * r * 1.18, z: Math.sin(t) * r * 0.88 });
  }
  return smoothClosed(pts, 3);
}

function makeGrandCircuit(scale = 14.8, segments = 112) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.80 + 0.22 * Math.sin(2 * t + 0.4) + 0.15 * Math.cos(3 * t - 0.3) + 0.09 * Math.sin(5 * t));
    pts.push({ x: Math.cos(t) * r * 1.2, z: Math.sin(t) * r * 0.9 });
  }
  return smoothClosed(pts, 3);
}

function makeWaveRing(scale = 14.4, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.82 + 0.20 * Math.sin(3 * t + 0.6) + 0.12 * Math.cos(2 * t));
    pts.push({ x: Math.cos(t) * r, z: Math.sin(t) * r });
  }
  return pts;
}

export function computeSignedAreaXZ(points) {
  let area2 = 0;
  for (let i = 0; i < points.length - 1; i++) {
    area2 += points[i].x * points[i + 1].z - points[i + 1].x * points[i].z;
  }
  return area2 * 0.5;
}

function centerAndOrientSixOClock(points, closed, entryBiasDeg) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  }
  const cx = (minX + maxX) * 0.5;
  const cz = (minZ + maxZ) * 0.5;
  const biasRad = entryBiasDeg * DEG2RAD;
  let centered = points.map((p) => rotatePoint(p.x - cx, p.z - cz, biasRad));

  if (!closed) {
    let totalCross = 0;
    for (let i = 0; i < centered.length - 1; i++) {
      totalCross += centered[i].x * centered[i + 1].z - centered[i + 1].x * centered[i].z;
    }
    if (totalCross > 0) {
      centered = centered.slice().reverse();
    }
    const p0 = centered[0];
    const curAngle = Math.atan2(p0.z, p0.x);
    const targetAngle = Math.PI / 2 + biasRad * 0.35;
    const alignRot = targetAngle - curAngle;
    return centered.map((p) => rotatePoint(p.x, p.z, alignRot));
  }

  let area = computeSignedAreaXZ(centered);
  if (Math.abs(area) < 1.0 && centered.length > 8) {
    area = computeSignedAreaXZ(centered.slice(0, Math.floor(centered.length / 2)));
  }
  if (area > 0) {
    centered = centered.slice().reverse();
  }

  const core = centered.slice(0, -1);
  let bestIdx = 0;
  let bestScore = -Infinity;
  for (let i = 0; i < core.length; i++) {
    const p = core[i];
    const angle = Math.atan2(p.z, p.x);
    let angDiff = Math.abs(angle - Math.PI / 2);
    if (angDiff > Math.PI) angDiff = Math.PI * 2 - angDiff;
    const score = p.z - angDiff * 14.0;
    if (score > bestScore) {
      bestScore = score;
      bestIdx = i;
    }
  }
  const reordered = [];
  for (let i = 0; i < core.length; i++) {
    reordered.push(core[(bestIdx + i) % core.length]);
  }
  reordered.push({ ...reordered[0] });
  return reordered;
}

function buildLandmarks(density, seed, points, sizeMult = 1.0) {
  const baseMap = { none: 0, sparse: 6, medium: 10, dense: 15 };
  const baseCount = baseMap[density] ?? 9;
  if (baseCount === 0) return [];
  // Larger & Mega Maps get richer spatial anchors scaled cleanly with arena perimeter
  const count = Math.min(28, Math.round(baseCount * Math.max(1, Math.sqrt(sizeMult))));

  let maxR = 24;
  for (const p of points) {
    const r = Math.hypot(p.x, p.z);
    if (r > maxR) maxR = r;
  }

  const minClear = 6.5 + (sizeMult - 1) * 1.4;
  const out = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + seed * 0.618;
    const ring = i % 3 === 0
      ? maxR * (0.34 + ((seed + i) % 3) * 0.12)
      : maxR + 7.0 + ((seed * 13 + i * 7) % 10);
    let x = Math.cos(angle) * ring;
    let z = Math.sin(angle) * ring;

    for (let attempt = 0; attempt < 10; attempt++) {
      let minD = Infinity;
      for (let j = 0; j < points.length; j++) {
        const d = Math.hypot(points[j].x - x, points[j].z - z);
        if (d < minD) minD = d;
      }
      if (minD >= minClear) break;
      const curR = Math.hypot(x, z) || 1;
      const nextR = curR + 6.0;
      x = (x / curR) * nextR;
      z = (z / curR) * nextR;
    }
    out.push({
      x,
      z,
      type: LANDMARK_TYPES[(seed + i) % LANDMARK_TYPES.length],
      rotation: ((seed * 37 + i * 53) % 360) * DEG2RAD,
      scale: sizeMult >= 2.0 ? 1.25 : 1.0,
    });
  }
  return out;
}

function samplePathWithNormal(points, frac) {
  const cum = [0];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += Math.hypot(points[i].x - points[i - 1].x, points[i].z - points[i - 1].z);
    cum.push(total);
  }
  const target = Math.max(0, Math.min(1, frac)) * total;
  let idx = 1;
  while (idx < cum.length - 1 && cum[idx] < target) idx += 1;
  const prevL = cum[idx - 1];
  const seg = Math.max(1e-4, cum[idx] - prevL);
  const t = Math.max(0, Math.min(1, (target - prevL) / seg));
  const p0 = points[idx - 1];
  const p1 = points[idx];
  const x = p0.x + (p1.x - p0.x) * t;
  const z = p0.z + (p1.z - p0.z) * t;
  const dx = p1.x - p0.x;
  const dz = p1.z - p0.z;
  const len = Math.hypot(dx, dz) || 1;
  return { x, z, rx: -dz / len, rz: dx / len };
}

function buildHazardsForPoints(points, cfg, seed) {
  if (!cfg || !cfg.count) return [];
  const types = cfg.types || ['spike', 'meteor', 'bomb', 'mine'];
  const count = cfg.count;
  const out = [];
  const startF = 0.14;
  const endF = 0.88;
  for (let i = 0; i < count; i++) {
    const frac = count === 1 ? 0.5 : startF + (i / (count - 1)) * (endF - startF);
    const s = samplePathWithNormal(points, frac);
    const lateral = ((i + seed) % 3 === 0 ? 0 : ((i % 2 === 0 ? 1 : -1) * (1.4 + ((seed + i) % 2) * 0.9)));
    const type = types[(i + seed) % types.length];
    out.push({
      id: `hz_${seed}_${i}`,
      type,
      x: s.x + s.rx * lateral,
      z: s.z + s.rz * lateral,
      radius: type === 'meteor' ? 2.55 : (type === 'bomb' ? 2.45 : 2.15),
      triggerRadius: type === 'meteor' ? 14.5 : (type === 'bomb' ? 13.5 : 12.2),
    });
  }
  return out;
}

function buildBlackHolesForPoints(points, cfg, seed, sizeMult = 1.0) {
  if (!cfg || !cfg.count) return [];
  const count = cfg.count;
  const pullRadius = (cfg.pullRadius || 16.5) * Math.min(1.45, Math.sqrt(sizeMult));
  const strength = cfg.strength || 3.4;
  const out = [];
  const fracs = count === 1 ? [0.46] : (count === 2 ? [0.28, 0.72] : [0.22, 0.50, 0.78]);
  for (let i = 0; i < fracs.length; i++) {
    const s = samplePathWithNormal(points, fracs[i]);
    const side = (i + seed) % 2 === 0 ? 1 : -1;
    const offset = (8.4 + (i % 2) * 2.2) * Math.min(1.35, Math.sqrt(sizeMult));
    let x = s.x + s.rx * side * offset;
    let z = s.z + s.rz * side * offset;
    const p0 = points[0];
    if (Math.hypot(x - p0.x, z - p0.z) < 11.5) {
      x = s.x - s.rx * side * offset;
      z = s.z - s.rz * side * offset;
    }
    out.push({
      id: `bh_${seed}_${i}`,
      x,
      z,
      pullRadius,
      coreRadius: 2.35,
      strength,
    });
  }
  return out;
}

function buildStageData(stageSpec, entryBias, landmarksDensity, seed, sizeMult = 1.0) {
  const totalScale = BASE_MAP_SCALE * sizeMult;
  const scaledRaw = stageSpec.gen().map((p) => ({ x: p.x * totalScale, z: p.z * totalScale }));
  const points = centerAndOrientSixOClock(scaledRaw, stageSpec.closed, entryBias);
  const start = points[0];
  const next = points[1] || { x: start.x, z: start.z - 1 };
  const startHeading = Math.atan2(next.x - start.x, next.z - start.z);
  const landmarksPool = buildLandmarks(landmarksDensity, seed, points, sizeMult);
  return {
    name: stageSpec.name,
    closed: stageSpec.closed,
    points,
    startPoint: start,
    endPoint: points[points.length - 1],
    startHeading,
    landmarksPool,
  };
}

// Helper to build consistent sawtooth wave difficulty metadata per chapter (1..10) & slot (0..4)
function makeWaveDiff(levelId, mode, overrides = {}) {
  const ch = Math.floor((levelId - 1) / 5); // 0..9
  const slot = (levelId - 1) % 5;           // 0:Intro, 1:Ramp, 2:MidPeak, 3:Breather, 4:Boss
  const isBreather = slot === 3;
  const isPeak = slot === 2 || slot === 4;

  const entryBias = Math.min(58, Math.round(ch * 4.8 + (isBreather ? 8 : slot * 6)));
  const groundTilt = ch === 0 && slot < 4 ? 0 : Math.min(34, Math.round(10 + ch * 2.4 + (isPeak ? 6 : 0)));
  const speedMode = (ch >= 4 || (ch >= 2 && slot === 4) || mode === 'mega') && !isBreather ? 'fast' : 'normal';
  const hideMode = (ch === 0 || (isBreather && ch < 5)) ? 'delayed' : 'instant';
  const trailMode = (ch >= 4 && isPeak) || ch >= 7 ? 'fade' : 'keep';
  const landmarks = ch >= 8 && slot === 4 ? 'none' : (ch >= 3 && isPeak ? 'sparse' : 'medium');
  const peekLimit = ch >= 6 ? 1 : 2;
  const fogNear = Math.max(12, Math.round(20 - ch * 0.85));
  const fogFar = Math.max(26, Math.round(48 - ch * 2.1));

  return {
    entryBias,
    groundTilt,
    landmarks,
    hideMode,
    speedMode,
    trailMode,
    fogRange: [fogNear, fogFar],
    peekLimit,
    ...overrides,
  };
}

// === 50 Handcrafted Progressive-Scale Wave-Difficulty Levels (10 Chapters × 5 Levels) ===
// Map size progressively grows from 1.00x (L1) -> 1.88x (L50),
// while dedicated 'mega' (超级大图) levels jump 2.1x -> 3.0x in total map & pattern size!
const RAW_LEVELS = [
  // === 第1章 · 热身启程 (1-5) ===
  { id: 1, chapter: '第1章 · 热身启程', name: '经典大圆', mode: 'classic', closed: true, gen: () => makeCircle(12.6), diff: makeWaveDiff(1, 'classic', { entryBias: 0, groundTilt: 0 }) },
  { id: 2, chapter: '第1章 · 热身启程', name: '金字塔三角', mode: 'classic', closed: true, gen: () => makeRoundedTriangle(13.6), diff: makeWaveDiff(2, 'classic', { entryBias: 0, groundTilt: 0 }) },
  { id: 3, chapter: '第1章 · 热身启程', name: '沙漠菱钻', mode: 'adventure', closed: true, gen: () => makeRoundedDiamond(13.4, 15.0), adventureCfg: { count: 4, types: ['spike', 'mine'] }, diff: makeWaveDiff(3, 'adventure', { entryBias: 10, groundTilt: 0 }) },
  { id: 4, chapter: '第1章 · 热身启程', name: '沙海大爱心', mode: 'classic', closed: true, gen: () => makeRoundedHeart(0.84), diff: makeWaveDiff(4, 'classic', { entryBias: 0, groundTilt: 0 }) },
  { id: 5, chapter: '第1章 · 热身启程', name: '双段热身接力', mode: 'relay', closed: true, stages: [{ name: '经典大圆', closed: true, gen: () => makeCircle(11.4) }, { name: '沙丘椭圆', closed: true, gen: () => makeEllipse(13.6, 9.4) }], diff: makeWaveDiff(5, 'relay') },

  // === 第2章 · 奇遇冒险 (6-10) ===
  { id: 6, chapter: '第2章 · 奇遇冒险', name: '方阵沙城', mode: 'classic', closed: true, gen: () => makeRoundedSquare(12.2), diff: makeWaveDiff(6, 'classic') },
  { id: 7, chapter: '第2章 · 奇遇冒险', name: '月牙陨石雨', mode: 'adventure', closed: true, gen: () => makeCrescent(14.0), adventureCfg: { count: 5, types: ['meteor', 'bomb', 'spike'] }, diff: makeWaveDiff(7, 'adventure') },
  { id: 8, chapter: '第2章 · 奇遇冒险', name: '漏斗初遇黑洞', mode: 'blackhole', closed: true, gen: () => makeHourglass(13.8), blackholeCfg: { count: 1, pullRadius: 16.5, strength: 3.1 }, diff: makeWaveDiff(8, 'blackhole') },
  { id: 9, chapter: '第2章 · 奇遇冒险', name: '巨型沙海环岛', mode: 'mega', megaScale: 2.1, closed: true, gen: () => makeCircle(12.8), diff: makeWaveDiff(9, 'mega', { hideMode: 'delayed', landmarks: 'dense' }) },
  { id: 10, chapter: '第2章 · 奇遇冒险', name: '五角星陷阱阵', mode: 'adventure', closed: true, gen: () => makeStar5(15.2, 8.8), adventureCfg: { count: 6, types: ['meteor', 'spike', 'bomb', 'mine'] }, diff: makeWaveDiff(10, 'adventure') },

  // === 第3章 · 引力接力 (11-15) ===
  { id: 11, chapter: '第3章 · 引力接力', name: '蝴蝶双翼', mode: 'classic', closed: true, gen: () => makeButterfly(14.0), diff: makeWaveDiff(11, 'classic') },
  { id: 12, chapter: '第3章 · 引力接力', name: '三叶双星黑洞', mode: 'blackhole', closed: true, gen: () => makeClover(13.8), blackholeCfg: { count: 2, pullRadius: 17.0, strength: 3.5 }, diff: makeWaveDiff(12, 'blackhole') },
  { id: 13, chapter: '第3章 · 引力接力', name: '三段图形接力', mode: 'relay', closed: true, stages: [{ name: '金字塔三角', closed: true, gen: () => makeRoundedTriangle(11.8) }, { name: '沙漠菱钻', closed: true, gen: () => makeRoundedDiamond(12.0, 13.2) }, { name: '沙海大爱心', closed: true, gen: () => makeRoundedHeart(0.76) }], diff: makeWaveDiff(13, 'relay') },
  { id: 14, chapter: '第3章 · 引力接力', name: '沙漠闪电', mode: 'classic', closed: false, gen: () => makeLightning(14.2), diff: makeWaveDiff(14, 'classic') },
  { id: 15, chapter: '第3章 · 引力接力', name: '巨幅爱心大冒险', mode: 'mega', megaScale: 2.25, closed: true, gen: () => makeRoundedHeart(0.84), diff: makeWaveDiff(15, 'mega', { landmarks: 'dense' }) },

  // === 第4章 · 沙海进阶 (16-20) ===
  { id: 16, chapter: '第4章 · 沙海进阶', name: '五边要塞', mode: 'classic', closed: true, gen: () => makePentagon(13.8), diff: makeWaveDiff(16, 'classic') },
  { id: 17, chapter: '第4章 · 沙海进阶', name: '王冠陨石雷区', mode: 'adventure', closed: true, gen: () => makeCrown(13.8), adventureCfg: { count: 7, types: ['meteor', 'bomb', 'mine', 'spike'] }, diff: makeWaveDiff(17, 'adventure') },
  { id: 18, chapter: '第4章 · 沙海进阶', name: '∞字黑洞漩涡', mode: 'blackhole', closed: true, gen: () => makeFigure8(15.0), blackholeCfg: { count: 2, pullRadius: 17.5, strength: 3.7 }, diff: makeWaveDiff(18, 'blackhole') },
  { id: 19, chapter: '第4章 · 沙海进阶', name: '极速三连接力', mode: 'relay', closed: true, stages: [{ name: '方阵沙城', closed: true, gen: () => makeRoundedSquare(11.0) }, { name: '沙漠月牙', closed: true, gen: () => makeCrescent(12.4) }, { name: '箭矢冲刺', closed: true, gen: () => makeArrowLoop(12.2) }], diff: makeWaveDiff(19, 'relay') },
  { id: 20, chapter: '第4章 · 沙海进阶', name: '超大风车花谷', mode: 'mega', megaScale: 2.35, closed: true, gen: () => makeFlower4(13.8), diff: makeWaveDiff(20, 'mega', { landmarks: 'dense' }) },

  // === 第5章 · 迷雾远征 (21-25) ===
  { id: 21, chapter: '第5章 · 迷雾远征', name: '沙丘猫耳', mode: 'classic', closed: true, gen: () => makeCatEars(13.8), diff: makeWaveDiff(21, 'classic') },
  { id: 22, chapter: '第5章 · 迷雾远征', name: '骑士盾牌雷阵', mode: 'adventure', closed: true, gen: () => makeShieldEmblem(13.8), adventureCfg: { count: 7, types: ['spike', 'bomb', 'meteor', 'mine'] }, diff: makeWaveDiff(22, 'adventure') },
  { id: 23, chapter: '第5章 · 迷雾远征', name: '巨型沙漠跑道', mode: 'mega', megaScale: 2.45, closed: true, gen: () => makeStadium(9.2, 8.8), diff: makeWaveDiff(23, 'mega', { landmarks: 'dense' }) },
  { id: 24, chapter: '第5章 · 迷雾远征', name: '双峰双洞引力', mode: 'blackhole', closed: true, gen: () => makeTwinPeak(14.0), blackholeCfg: { count: 2, pullRadius: 17.8, strength: 3.8 }, diff: makeWaveDiff(24, 'blackhole') },
  { id: 25, chapter: '第5章 · 迷雾远征', name: '迷雾三段接力', mode: 'relay', closed: true, stages: [{ name: '五边要塞', closed: true, gen: () => makePentagon(12.0) }, { name: '沙海云朵', closed: true, gen: () => makeCloud(12.0) }, { name: '五角星芒', closed: true, gen: () => makeStar5(13.0, 7.6) }], diff: makeWaveDiff(25, 'relay') },

  // === 第6章 · 陨石风暴 (26-30) ===
  { id: 26, chapter: '第6章 · 陨石风暴', name: '秘境锁孔', mode: 'classic', closed: true, gen: () => makeKeyhole(13.6), diff: makeWaveDiff(26, 'classic') },
  { id: 27, chapter: '第6章 · 陨石风暴', name: '螺旋陨石突围', mode: 'adventure', closed: false, gen: () => makeSpiral(5.0, 15.6, 1.48), adventureCfg: { count: 8, types: ['meteor', 'spike', 'bomb', 'mine'] }, diff: makeWaveDiff(27, 'adventure') },
  { id: 28, chapter: '第6章 · 陨石风暴', name: '船锚引力迷阵', mode: 'blackhole', closed: true, gen: () => makeAnchorLoop(14.0), blackholeCfg: { count: 2, pullRadius: 18.0, strength: 4.0 }, diff: makeWaveDiff(28, 'blackhole') },
  { id: 29, chapter: '第6章 · 陨石风暴', name: '超级六边巨阵', mode: 'mega', megaScale: 2.55, closed: true, gen: () => makeHexagon(13.6), diff: makeWaveDiff(29, 'mega', { landmarks: 'dense' }) },
  { id: 30, chapter: '第6章 · 陨石风暴', name: 'F1 陨石炼狱', mode: 'adventure', closed: true, gen: () => makeF1Track(14.6), adventureCfg: { count: 9, types: ['meteor', 'bomb', 'mine', 'spike'] }, diff: makeWaveDiff(30, 'adventure') },

  // === 第7章 · 星环竞速 (31-35) ===
  { id: 31, chapter: '第7章 · 星环竞速', name: '波浪星环', mode: 'classic', closed: true, gen: () => makeWaveRing(14.4), diff: makeWaveDiff(31, 'classic') },
  { id: 32, chapter: '第7章 · 星环竞速', name: '星环三段接力', mode: 'relay', closed: true, stages: [{ name: '六边形蜂巢', closed: true, gen: () => makeHexagon(11.8) }, { name: '流沙漏斗', closed: true, gen: () => makeHourglass(12.2) }, { name: '三叶幸运草', closed: true, gen: () => makeClover(12.0) }], diff: makeWaveDiff(32, 'relay') },
  { id: 33, chapter: '第7章 · 星环竞速', name: '三星吞噬黑洞', mode: 'blackhole', closed: true, gen: () => makeStar5(15.2, 8.8), blackholeCfg: { count: 3, pullRadius: 18.0, strength: 4.1 }, diff: makeWaveDiff(33, 'blackhole') },
  { id: 34, chapter: '第7章 · 星环竞速', name: 'S 形双弯冲刺', mode: 'classic', closed: false, gen: () => makeSCurve(10.6), diff: makeWaveDiff(34, 'classic') },
  { id: 35, chapter: '第7章 · 星环竞速', name: '超级蝴蝶大漠', mode: 'mega', megaScale: 2.65, closed: true, gen: () => makeButterfly(13.8), diff: makeWaveDiff(35, 'mega', { landmarks: 'medium' }) },

  // === 第8章 · 虚空旋涡 (36-40) ===
  { id: 36, chapter: '第8章 · 虚空旋涡', name: '四叶风车', mode: 'classic', closed: true, gen: () => makeFlower4(13.8), diff: makeWaveDiff(36, 'classic') },
  { id: 37, chapter: '第8章 · 虚空旋涡', name: '猫耳爆破雷区', mode: 'adventure', closed: true, gen: () => makeCatEars(13.8), adventureCfg: { count: 9, types: ['bomb', 'mine', 'meteor', 'spike'] }, diff: makeWaveDiff(37, 'adventure') },
  { id: 38, chapter: '第8章 · 虚空旋涡', name: '虚空三洞云海', mode: 'blackhole', closed: true, gen: () => makeCloud(13.8), blackholeCfg: { count: 3, pullRadius: 18.5, strength: 4.2 }, diff: makeWaveDiff(38, 'blackhole') },
  { id: 39, chapter: '第8章 · 虚空旋涡', name: '虚空极限接力', mode: 'relay', closed: true, stages: [{ name: '骑士盾牌', closed: true, gen: () => makeShieldEmblem(11.8) }, { name: '秘境锁孔', closed: true, gen: () => makeKeyhole(11.8) }, { name: '黄金王冠', closed: true, gen: () => makeCrown(12.0) }], diff: makeWaveDiff(39, 'relay') },
  { id: 40, chapter: '第8章 · 虚空旋涡', name: '巨型三叶原野', mode: 'mega', megaScale: 2.75, closed: true, gen: () => makeClover(13.8), diff: makeWaveDiff(40, 'mega', { landmarks: 'medium' }) },

  // === 第9章 · 荒漠试炼 (41-45) ===
  { id: 41, chapter: '第9章 · 荒漠试炼', name: '沙海船锚', mode: 'classic', closed: true, gen: () => makeAnchorLoop(14.0), diff: makeWaveDiff(41, 'classic') },
  { id: 42, chapter: '第9章 · 荒漠试炼', name: '双峰天火试炼', mode: 'adventure', closed: true, gen: () => makeTwinPeak(14.0), adventureCfg: { count: 10, types: ['meteor', 'bomb', 'spike', 'mine'] }, diff: makeWaveDiff(42, 'adventure') },
  { id: 43, chapter: '第9章 · 荒漠试炼', name: '超级王冠圣殿', mode: 'mega', megaScale: 2.85, closed: true, gen: () => makeCrown(13.6), diff: makeWaveDiff(43, 'mega', { landmarks: 'medium' }) },
  { id: 44, chapter: '第9章 · 荒漠试炼', name: '螺旋黑洞深渊', mode: 'blackhole', closed: false, gen: () => makeSpiral(5.2, 15.8, 1.52), blackholeCfg: { count: 3, pullRadius: 18.5, strength: 4.3 }, diff: makeWaveDiff(44, 'blackhole') },
  { id: 45, chapter: '第9章 · 荒漠试炼', name: '大师三段接力', mode: 'relay', closed: true, stages: [{ name: '蝴蝶双翼', closed: true, gen: () => makeButterfly(11.8) }, { name: '∞字交叉', closed: true, gen: () => makeFigure8(12.8) }, { name: '波浪星环', closed: true, gen: () => makeWaveRing(12.2) }], diff: makeWaveDiff(45, 'relay') },

  // === 第10章 · 传奇终章 (46-50) ===
  { id: 46, chapter: '第10章 · 传奇终章', name: '冠军环岛', mode: 'classic', closed: true, gen: () => makeGrandCircuit(14.6), diff: makeWaveDiff(46, 'classic') },
  { id: 47, chapter: '第10章 · 传奇终章', name: '终极陨石走廊', mode: 'adventure', closed: true, gen: () => makeFigure8(15.0), adventureCfg: { count: 10, types: ['meteor', 'spike', 'bomb', 'mine'] }, diff: makeWaveDiff(47, 'adventure') },
  { id: 48, chapter: '第10章 · 传奇终章', name: '终章三星黑洞', mode: 'blackhole', closed: true, gen: () => makeF1Track(14.8), blackholeCfg: { count: 3, pullRadius: 19.0, strength: 4.4 }, diff: makeWaveDiff(48, 'blackhole') },
  { id: 49, chapter: '第10章 · 传奇终章', name: '王者终极接力', mode: 'relay', closed: true, stages: [{ name: '五角星芒', closed: true, gen: () => makeStar5(12.8, 7.6) }, { name: '沙海船锚', closed: true, gen: () => makeAnchorLoop(12.2) }, { name: '冠军赛道', closed: true, gen: () => makeF1Track(12.6) }], diff: makeWaveDiff(49, 'relay') },
  { id: 50, chapter: '第10章 · 传奇终章', name: '史诗超级大环线', mode: 'mega', megaScale: 3.0, closed: true, gen: () => makeGrandCircuit(14.4), diff: makeWaveDiff(50, 'mega', { landmarks: 'medium', trailMode: 'keep' }) },
];

export const TOTAL_LEVELS = RAW_LEVELS.length;

export const LEVELS = RAW_LEVELS.map((raw) => {
  // Progressive size growth from 1.00x (L1) -> 1.88x (L50)
  // Dedicated 'mega' (超级大图) levels jump 2.1x -> 3.0x overall!
  const progressiveScale = 1.0 + ((raw.id - 1) / Math.max(1, RAW_LEVELS.length - 1)) * 0.88;
  const mapScale = raw.mode === 'mega'
    ? (raw.megaScale || 2.5)
    : (raw.mode === 'relay' ? Math.min(1.38, 0.92 + (raw.id / 50) * 0.42) : Number(progressiveScale.toFixed(2)));

  const scaledDiff = {
    ...raw.diff,
    previewTime: raw.mode === 'mega' ? 3.5 : 3.0,
    fogRange: [
      Math.round(raw.diff.fogRange[0] * 1.35 * (raw.mode === 'mega' ? 1.25 : 1)),
      Math.round(raw.diff.fogRange[1] * 1.35 * (raw.mode === 'mega' ? 1.25 : 1)),
    ],
  };

  let stages = null;
  let primary;
  if (raw.mode === 'relay' && Array.isArray(raw.stages) && raw.stages.length > 0) {
    stages = raw.stages.map((st, idx) =>
      buildStageData(st, raw.diff.entryBias + idx * 10, raw.diff.landmarks, raw.id * 10 + idx, mapScale)
    );
    primary = stages[0];
  } else {
    primary = buildStageData(
      { name: raw.name, closed: raw.closed, gen: raw.gen },
      raw.diff.entryBias,
      raw.diff.landmarks,
      raw.id,
      mapScale
    );
  }

  const hazardsPool = raw.mode === 'adventure'
    ? buildHazardsForPoints(primary.points, raw.adventureCfg, raw.id)
    : [];
  const blackHolesPool = raw.mode === 'blackhole'
    ? buildBlackHolesForPoints(primary.points, raw.blackholeCfg, raw.id, mapScale)
    : [];

  return {
    levelId: raw.id,
    chapter: raw.chapter,
    name: raw.name,
    mode: raw.mode || 'classic',
    mapScale,
    closed: primary.closed,
    points: primary.points,
    startPoint: primary.startPoint,
    endPoint: primary.endPoint,
    startHeading: primary.startHeading,
    landmarksPool: primary.landmarksPool,
    stages,
    hazardsPool,
    blackHolesPool,
    difficulty: scaledDiff,
  };
});

export function getLevelById(id) {
  return LEVELS.find((l) => l.levelId === id) || LEVELS[0];
}
