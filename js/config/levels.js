// 20 handcrafted smooth-curve levels across 4 chapters (matching PRD v1.1)

const DEG2RAD = Math.PI / 180;

function rotatePoint(x, z, rad) {
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return { x: x * c - z * s, z: x * s + z * c };
}

function makeCircle(radius, segments = 72) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    pts.push({ x: Math.cos(t) * radius, z: Math.sin(t) * radius });
  }
  return pts;
}

function makeEllipse(rx, rz, segments = 72) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    pts.push({ x: Math.cos(t) * rx, z: Math.sin(t) * rz });
  }
  return pts;
}

function makeStadium(halfStraight, radius, segments = 80) {
  const pts = [];
  const quarter = Math.floor(segments / 4);
  for (let i = 0; i < quarter; i++) {
    const t = i / quarter;
    pts.push({ x: -halfStraight + t * 2 * halfStraight, z: -radius });
  }
  for (let i = 0; i < quarter; i++) {
    const a = -Math.PI / 2 + (i / quarter) * Math.PI;
    pts.push({ x: halfStraight + Math.cos(a) * radius, z: Math.sin(a) * radius });
  }
  for (let i = 0; i < quarter; i++) {
    const t = i / quarter;
    pts.push({ x: halfStraight - t * 2 * halfStraight, z: radius });
  }
  for (let i = 0; i <= quarter; i++) {
    const a = Math.PI / 2 + (i / quarter) * Math.PI;
    pts.push({ x: -halfStraight + Math.cos(a) * radius, z: Math.sin(a) * radius });
  }
  return pts;
}

function makeTeardrop(scale = 13, segments = 72) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const x = scale * Math.cos(t);
    const z = scale * 0.72 * Math.sin(t) * (1 - 0.35 * Math.cos(t));
    pts.push({ x, z });
  }
  return pts;
}

function makeBigArc(radius = 15, sweep = Math.PI * 1.45, segments = 64) {
  const pts = [];
  // Start at 6 o'clock (+PI/2) and sweep counter-clockwise
  const start = Math.PI / 2;
  for (let i = 0; i <= segments; i++) {
    const a = start - (i / segments) * sweep;
    pts.push({ x: Math.cos(a) * radius, z: Math.sin(a) * radius });
  }
  return pts;
}

function makeRoundedHeart(scale = 0.85, segments = 84) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3) * scale;
    const z = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale;
    pts.push({ x, z });
  }
  return smoothClosed(pts, 3);
}

function makeSCurve(radius = 10, segments = 72) {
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

function makeCrescent(scale = 14, segments = 84) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.78 + 0.34 * Math.cos(t) - 0.16 * Math.cos(2 * t));
    pts.push({ x: Math.cos(t) * r, z: Math.sin(t) * r * 1.05 });
  }
  return smoothClosed(pts, 2);
}

function makeCloud(scale = 13.5, segments = 90) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.85 + 0.18 * Math.cos(3 * t) + 0.1 * Math.sin(5 * t));
    pts.push({ x: Math.cos(t) * r * 1.15, z: Math.sin(t) * r * 0.85 });
  }
  return pts;
}

function makeFigure8(scale = 15, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const denom = 1 + Math.sin(t) * Math.sin(t);
    const x = (scale * Math.cos(t)) / denom;
    const z = (scale * Math.sin(t) * Math.cos(t)) / denom * 1.35;
    pts.push({ x, z });
  }
  return pts;
}

function makeClover(scale = 13.5, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.72 + 0.34 * Math.cos(3 * t));
    pts.push({ x: Math.cos(t) * r, z: Math.sin(t) * r });
  }
  return pts;
}

function makeSpiral(rStart = 5.2, rEnd = 16.0, turns = 1.55, segments = 90) {
  const pts = [];
  // Start at 6 o'clock (+PI/2) and spiral outward counter-clockwise
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const a = Math.PI / 2 - u * Math.PI * 2 * turns;
    const r = rStart + (rEnd - rStart) * u;
    pts.push({ x: Math.cos(a) * r, z: Math.sin(a) * r });
  }
  return pts;
}

function makeDoubleLoop(scale = 14, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.68 + 0.35 * Math.cos(2 * t));
    pts.push({ x: Math.cos(t) * r * 1.1, z: Math.sin(t) * r * 0.92 });
  }
  return pts;
}

function makeKartTrack(scale = 14, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.82 + 0.22 * Math.sin(2 * t) + 0.14 * Math.cos(3 * t));
    pts.push({ x: Math.cos(t) * r * 1.15, z: Math.sin(t) * r * 0.9 });
  }
  return smoothClosed(pts, 2);
}

function makeF1Track(scale = 15, segments = 104) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.78 + 0.25 * Math.cos(2 * t - 0.5) + 0.16 * Math.sin(3 * t) - 0.1 * Math.cos(4 * t));
    pts.push({ x: Math.cos(t) * r * 1.18, z: Math.sin(t) * r * 0.88 });
  }
  return smoothClosed(pts, 3);
}

function makeReverseDoubleSpiral(scale = 13.5, segments = 96) {
  const pts = [];
  const half = Math.floor(segments / 2);
  for (let i = 0; i <= half; i++) {
    const u = i / half;
    const a = Math.PI - u * Math.PI * 1.85;
    const r = 4.5 + u * (scale * 0.62);
    pts.push({ x: -scale * 0.45 + Math.cos(a) * r, z: Math.sin(a) * r });
  }
  const end = pts[pts.length - 1];
  for (let i = 1; i <= half; i++) {
    const u = i / half;
    const a = u * Math.PI * 1.75;
    const r = 4.2 + (1 - u) * (scale * 0.58);
    pts.push({ x: end.x + scale * 0.65 + Math.cos(a) * r, z: end.z + Math.sin(a) * r });
  }
  return smoothOpen(pts, 3);
}

function makeWaveRing(scale = 14.5, segments = 96) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    const r = scale * (0.82 + 0.2 * Math.sin(3 * t + 0.6) + 0.12 * Math.cos(2 * t));
    pts.push({ x: Math.cos(t) * r, z: Math.sin(t) * r });
  }
  return pts;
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

// Signed area in top-down XZ screen plane (+X right, +Z down):
// > 0 means clockwise; < 0 means counter-clockwise (逆时针).
export function computeSignedAreaXZ(points) {
  let area2 = 0;
  for (let i = 0; i < points.length - 1; i++) {
    area2 += points[i].x * points[i + 1].z - points[i + 1].x * points[i].z;
  }
  return area2 * 0.5;
}

function centerAndOrientSixOClock(points, closed, entryBiasDeg) {
  // Center bounding box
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
    // Ensure open curves have overall counter-clockwise sweep and start near bottom (6 o'clock)
    let totalCross = 0;
    for (let i = 0; i < centered.length - 1; i++) {
      totalCross += centered[i].x * centered[i + 1].z - centered[i + 1].x * centered[i].z;
    }
    if (totalCross > 0) {
      centered = centered.slice().reverse();
    }
    // Rotate open curve around origin so its start point sits at 6 o'clock (plus optional entryBias)
    const p0 = centered[0];
    const curAngle = Math.atan2(p0.z, p0.x);
    const targetAngle = Math.PI / 2 + biasRad * 0.35;
    const alignRot = targetAngle - curAngle;
    return centered.map((p) => rotatePoint(p.x, p.z, alignRot));
  }

  // Enforce counter-clockwise (逆时针) winding on all closed curves:
  // For symmetric figure-8 (net area ~0), check first lobe's winding instead.
  let area = computeSignedAreaXZ(centered);
  if (Math.abs(area) < 1.0 && centered.length > 8) {
    area = computeSignedAreaXZ(centered.slice(0, Math.floor(centered.length / 2)));
  }
  if (area > 0) {
    centered = centered.slice().reverse();
  }

  // Rotate index so closed curves start at 6 o'clock (bottom center: max z, angle closest to +PI/2)
  const core = centered.slice(0, -1);
  let bestIdx = 0;
  let bestScore = -Infinity;
  for (let i = 0; i < core.length; i++) {
    const p = core[i];
    const angle = Math.atan2(p.z, p.x);
    let angDiff = Math.abs(angle - Math.PI / 2);
    if (angDiff > Math.PI) angDiff = Math.PI * 2 - angDiff;
    // Prefer points strictly at the bottom (6 o'clock) with largest +z and smallest angular offset from +PI/2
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

const MAP_SCALE = 2.0;
const LANDMARK_TYPES = ['cactus', 'windmill', 'signpost', 'tent', 'boulder', 'palm'];

function buildLandmarks(density, seed, points) {
  // Larger 2x maps get richer spatial anchors & collidable landmarks while keeping the curve corridor clean
  const countMap = { none: 0, sparse: 5, medium: 10, dense: 16 };
  const count = countMap[density] ?? 10;
  if (count === 0) return [];

  let maxR = 24;
  for (const p of points) {
    const r = Math.hypot(p.x, p.z);
    if (r > maxR) maxR = r;
  }

  const out = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 + seed * 0.618;
    const ring = i % 3 === 0
      ? maxR * (0.36 + ((seed + i) % 3) * 0.1)
      : maxR + 6.0 + ((seed * 13 + i * 7) % 8);
    let x = Math.cos(angle) * ring;
    let z = Math.sin(angle) * ring;

    // Iteratively push outward until landmark is guaranteed >= 6.0m clear of EVERY point on the optimal path
    for (let attempt = 0; attempt < 10; attempt++) {
      let minD = Infinity;
      for (let j = 0; j < points.length; j++) {
        const d = Math.hypot(points[j].x - x, points[j].z - z);
        if (d < minD) minD = d;
      }
      if (minD >= 6.0) break;
      const curR = Math.hypot(x, z) || 1;
      const nextR = curR + 5.5;
      x = (x / curR) * nextR;
      z = (z / curR) * nextR;
    }
    out.push({
      x,
      z,
      type: LANDMARK_TYPES[(seed + i) % LANDMARK_TYPES.length],
      rotation: ((seed * 37 + i * 53) % 360) * DEG2RAD,
    });
  }
  return out;
}

const RAW_LEVELS = [
  // Chapter 1: 热身启程 (1-5)
  { id: 1, chapter: '第一章 · 热身启程', name: '经典大圆', closed: true, gen: () => makeCircle(12.8), diff: { previewTime: 4.5, entryBias: 0, groundTilt: 0, landmarks: 'medium', hideMode: 'delayed', speedMode: 'normal', trailMode: 'keep', fogRange: [20, 48], peekLimit: 2 } },
  { id: 2, chapter: '第一章 · 热身启程', name: '沙丘椭圆', closed: true, gen: () => makeEllipse(15.2, 10.2), diff: { previewTime: 4.5, entryBias: 0, groundTilt: 0, landmarks: 'medium', hideMode: 'delayed', speedMode: 'normal', trailMode: 'keep', fogRange: [20, 46], peekLimit: 2 } },
  { id: 3, chapter: '第一章 · 热身启程', name: '操场跑道', closed: true, gen: () => makeStadium(8.5, 8.8), diff: { previewTime: 4.2, entryBias: 0, groundTilt: 0, landmarks: 'medium', hideMode: 'delayed', speedMode: 'normal', trailMode: 'keep', fogRange: [18, 44], peekLimit: 2 } },
  { id: 4, chapter: '第一章 · 热身启程', name: '水滴弧线', closed: true, gen: () => makeTeardrop(13.5), diff: { previewTime: 4.0, entryBias: 15, groundTilt: 0, landmarks: 'medium', hideMode: 'delayed', speedMode: 'normal', trailMode: 'keep', fogRange: [18, 42], peekLimit: 2 } },
  { id: 5, chapter: '第一章 · 热身启程', name: '落日大弯', closed: false, gen: () => makeBigArc(14.5, Math.PI * 1.45), diff: { previewTime: 4.0, entryBias: 20, groundTilt: 0, landmarks: 'medium', hideMode: 'delayed', speedMode: 'normal', trailMode: 'keep', fogRange: [18, 42], peekLimit: 2 } },

  // Chapter 2: 方向迷局 (6-10)
  { id: 6, chapter: '第二章 · 方向迷局', name: '倾斜跑道', closed: true, gen: () => makeStadium(8.2, 8.6), diff: { previewTime: 4.0, entryBias: 35, groundTilt: 32, landmarks: 'medium', hideMode: 'instant', speedMode: 'normal', trailMode: 'keep', fogRange: [16, 38], peekLimit: 2 } },
  { id: 7, chapter: '第二章 · 方向迷局', name: '沙海大爱心', closed: true, gen: () => makeRoundedHeart(0.86), diff: { previewTime: 4.2, entryBias: 35, groundTilt: 32, landmarks: 'medium', hideMode: 'instant', speedMode: 'normal', trailMode: 'keep', fogRange: [16, 38], peekLimit: 2 } },
  { id: 8, chapter: '第二章 · 方向迷局', name: 'S 形双弯', closed: false, gen: () => makeSCurve(9.8), diff: { previewTime: 4.0, entryBias: 35, groundTilt: 32, landmarks: 'medium', hideMode: 'instant', speedMode: 'normal', trailMode: 'keep', fogRange: [16, 36], peekLimit: 2 } },
  { id: 9, chapter: '第二章 · 方向迷局', name: '沙漠月牙', closed: true, gen: () => makeCrescent(14.0), diff: { previewTime: 4.0, entryBias: 35, groundTilt: 32, landmarks: 'medium', hideMode: 'instant', speedMode: 'normal', trailMode: 'keep', fogRange: [16, 36], peekLimit: 2 } },
  { id: 10, chapter: '第二章 · 方向迷局', name: '云朵轮廓', closed: true, gen: () => makeCloud(13.2), diff: { previewTime: 4.2, entryBias: 35, groundTilt: 32, landmarks: 'medium', hideMode: 'instant', speedMode: 'normal', trailMode: 'keep', fogRange: [15, 35], peekLimit: 2 } },

  // Chapter 3: 曲率进阶 (11-15)
  { id: 11, chapter: '第三章 · 曲率进阶', name: '∞ 字交叉', closed: true, gen: () => makeFigure8(15.2), diff: { previewTime: 4.2, entryBias: 35, groundTilt: 32, landmarks: 'sparse', hideMode: 'instant', speedMode: 'normal', trailMode: 'fade', fogRange: [15, 34], peekLimit: 2 } },
  { id: 12, chapter: '第三章 · 曲率进阶', name: '三叶草', closed: true, gen: () => makeClover(13.8), diff: { previewTime: 4.2, entryBias: 35, groundTilt: 32, landmarks: 'sparse', hideMode: 'instant', speedMode: 'normal', trailMode: 'fade', fogRange: [15, 34], peekLimit: 2 } },
  { id: 13, chapter: '第三章 · 曲率进阶', name: '阿基米德螺旋', closed: false, gen: () => makeSpiral(4.8, 16.0, 1.55), diff: { previewTime: 4.5, entryBias: 35, groundTilt: 32, landmarks: 'sparse', hideMode: 'instant', speedMode: 'normal', trailMode: 'fade', fogRange: [14, 32], peekLimit: 2 } },
  { id: 14, chapter: '第三章 · 曲率进阶', name: '双环套圈', closed: true, gen: () => makeDoubleLoop(14.2), diff: { previewTime: 4.0, entryBias: 35, groundTilt: 32, landmarks: 'sparse', hideMode: 'instant', speedMode: 'normal', trailMode: 'fade', fogRange: [14, 32], peekLimit: 2 } },
  { id: 15, chapter: '第三章 · 曲率进阶', name: '卡丁车赛道', closed: true, gen: () => makeKartTrack(14.0), diff: { previewTime: 4.0, entryBias: 35, groundTilt: 32, landmarks: 'sparse', hideMode: 'instant', speedMode: 'normal', trailMode: 'fade', fogRange: [14, 31], peekLimit: 2 } },

  // Chapter 4: 盲开大师 (16-20)
  { id: 16, chapter: '第四章 · 盲开大师', name: 'F1 迷你赛道', closed: true, gen: () => makeF1Track(14.8), diff: { previewTime: 3.8, entryBias: 55, groundTilt: 32, landmarks: 'sparse', hideMode: 'instant', speedMode: 'fast', trailMode: 'fade', fogRange: [13, 30], peekLimit: 1 } },
  { id: 17, chapter: '第四章 · 盲开大师', name: '反向双螺旋', closed: false, gen: () => makeReverseDoubleSpiral(13.2), diff: { previewTime: 4.0, entryBias: 55, groundTilt: 32, landmarks: 'sparse', hideMode: 'instant', speedMode: 'fast', trailMode: 'fade', fogRange: [13, 29], peekLimit: 1 } },
  { id: 18, chapter: '第四章 · 盲开大师', name: '非对称波浪环', closed: true, gen: () => makeWaveRing(14.2), diff: { previewTime: 3.6, entryBias: 55, groundTilt: 32, landmarks: 'sparse', hideMode: 'instant', speedMode: 'fast', trailMode: 'fade', fogRange: [13, 28], peekLimit: 1 } },
  { id: 19, chapter: '第四章 · 盲开大师', name: '极速大圆', closed: true, gen: () => makeCircle(14.5), diff: { previewTime: 3.0, entryBias: 55, groundTilt: 32, landmarks: 'none', hideMode: 'instant', speedMode: 'fast', trailMode: 'fade', fogRange: [12, 28], peekLimit: 1 } },
  { id: 20, chapter: '第四章 · 盲开大师', name: '无地标终极挑战', closed: true, gen: () => makeKartTrack(14.8), diff: { previewTime: 3.0, entryBias: 55, groundTilt: 32, landmarks: 'none', hideMode: 'instant', speedMode: 'fast', trailMode: 'fade', fogRange: [12, 26], peekLimit: 1 } },
];

export const LEVELS = RAW_LEVELS.map((raw) => {
  const scaledRaw = raw.gen().map((p) => ({ x: p.x * MAP_SCALE, z: p.z * MAP_SCALE }));
  const points = centerAndOrientSixOClock(scaledRaw, raw.closed, raw.diff.entryBias);
  const start = points[0];
  const next = points[1] || { x: start.x, z: start.z - 1 };
  const startHeading = Math.atan2(next.x - start.x, next.z - start.z);
  const landmarksPool = buildLandmarks(raw.diff.landmarks, raw.id, points);
  const scaledDiff = {
    ...raw.diff,
    previewTime: 3.0,
    fogRange: [
      Math.round(raw.diff.fogRange[0] * 1.35),
      Math.round(raw.diff.fogRange[1] * 1.35),
    ],
  };
  return {
    levelId: raw.id,
    chapter: raw.chapter,
    name: raw.name,
    closed: raw.closed,
    points,
    startPoint: start,
    endPoint: points[points.length - 1],
    startHeading,
    difficulty: scaledDiff,
    landmarksPool,
  };
});

export function getLevelById(id) {
  return LEVELS.find((l) => l.levelId === id) || LEVELS[0];
}
