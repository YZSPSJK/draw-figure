import { SCORING_CONFIG, SCORE_RANKS } from '../config/game-config.js';

export function computePathLength(points) {
  if (!points || points.length < 2) return 0;
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const dx = points[i].x - points[i - 1].x;
    const dz = points[i].z - points[i - 1].z;
    total += Math.hypot(dx, dz);
  }
  return total;
}

export function resamplePath(points, step = SCORING_CONFIG.RESAMPLE_STEP) {
  if (!points || points.length === 0) return [];
  if (points.length === 1) return [{ x: points[0].x, z: points[0].z }];

  const result = [{ x: points[0].x, z: points[0].z }];
  let accum = 0;

  for (let i = 1; i < points.length; i++) {
    let prev = points[i - 1];
    const curr = points[i];
    let segLen = Math.hypot(curr.x - prev.x, curr.z - prev.z);
    if (segLen < 1e-5) continue;

    while (accum + segLen >= step) {
      const need = step - accum;
      const t = need / segLen;
      const nx = prev.x + (curr.x - prev.x) * t;
      const nz = prev.z + (curr.z - prev.z) * t;
      result.push({ x: nx, z: nz });
      prev = { x: nx, z: nz };
      segLen = Math.hypot(curr.x - prev.x, curr.z - prev.z);
      accum = 0;
    }
    accum += segLen;
  }

  const last = points[points.length - 1];
  const tail = result[result.length - 1];
  if (Math.hypot(last.x - tail.x, last.z - tail.z) > step * 0.35) {
    result.push({ x: last.x, z: last.z });
  }
  return result;
}

function pointToleranceScore(dist, rFull, rZero) {
  if (dist <= rFull) return 1;
  if (dist >= rZero) return 0;
  return 1 - (dist - rFull) / (rZero - rFull);
}

function meanNearestScore(sourcePts, refPts, rFull, rZero) {
  if (!sourcePts.length || !refPts.length) return 0;
  let sum = 0;
  for (let i = 0; i < sourcePts.length; i++) {
    const a = sourcePts[i];
    let minD2 = Infinity;
    for (let j = 0; j < refPts.length; j++) {
      const b = refPts[j];
      const dx = a.x - b.x;
      const dz = a.z - b.z;
      const d2 = dx * dx + dz * dz;
      if (d2 < minD2) minD2 = d2;
    }
    sum += pointToleranceScore(Math.sqrt(minD2), rFull, rZero);
  }
  return sum / sourcePts.length;
}

export function evaluateRun({ targetPoints, playerPoints, peekCount = 0, wideWheel = false, mapScale = 1 }) {
  const safeScale = Math.max(1, mapScale || 1);
  const step = SCORING_CONFIG.RESAMPLE_STEP * Math.min(1.6, Math.sqrt(safeScale));
  const T = resamplePath(targetPoints, step);
  const P = resamplePath(playerPoints, step);

  if (T.length < 2 || P.length < 3) {
    const fallbackRank = SCORE_RANKS[SCORE_RANKS.length - 1];
    return {
      score: 0,
      rawScore: 0,
      recall: 0,
      precision: 0,
      passed: false,
      stars: 0,
      rank: fallbackRank,
      peekPenalty: peekCount * SCORING_CONFIG.PEEK_PENALTY,
    };
  }

  // Gently widen lateral tolerance on progressive large & 2-3x Mega Maps so blind long-distance driving remains fair
  const scaleTol = Math.min(1.55, Math.max(1, Math.pow(safeScale, 0.42)));
  const rFull = SCORING_CONFIG.FULL_TOLERANCE_RADIUS * scaleTol * (wideWheel ? SCORING_CONFIG.WIDE_WHEEL_BONUS : 1);
  const rZero = SCORING_CONFIG.ZERO_TOLERANCE_RADIUS * scaleTol * (wideWheel ? 1.12 : 1);

  const recall = meanNearestScore(T, P, rFull, rZero);
  const precision = meanNearestScore(P, T, rFull, rZero);
  const f1 = recall + precision > 1e-6 ? (2 * recall * precision) / (recall + precision) : 0;
  const rawScore = Math.round(f1 * 100);
  const peekPenalty = peekCount * SCORING_CONFIG.PEEK_PENALTY;
  const score = Math.max(0, rawScore - peekPenalty);

  const rank = SCORE_RANKS.find((r) => score >= r.min) || SCORE_RANKS[SCORE_RANKS.length - 1];
  const passed = score >= SCORING_CONFIG.PASS_SCORE;
  const stars = score >= SCORING_CONFIG.THREE_STAR_SCORE
    ? 3
    : score >= SCORING_CONFIG.TWO_STAR_SCORE
      ? 2
      : passed
        ? 1
        : 0;

  return {
    score,
    rawScore,
    recall: Math.round(recall * 100),
    precision: Math.round(precision * 100),
    passed,
    stars,
    rank,
    peekPenalty,
  };
}
