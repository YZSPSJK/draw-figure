// WeChat share card & compact ghost trail query serialization

export function encodeGhostPath(points, maxPts = 42) {
  if (!points || points.length < 2) return '';
  const step = Math.max(1, Math.floor(points.length / maxPts));
  const sampled = [];
  for (let i = 0; i < points.length; i += step) {
    sampled.push([Math.round(points[i].x * 10), Math.round(points[i].z * 10)]);
  }
  const last = points[points.length - 1];
  sampled.push([Math.round(last.x * 10), Math.round(last.z * 10)]);

  const deltas = [];
  let px = 0;
  let pz = 0;
  for (const [x, z] of sampled) {
    deltas.push(`${(x - px).toString(36)},${(z - pz).toString(36)}`);
    px = x;
    pz = z;
  }
  return deltas.join(';');
}

export function decodeGhostPath(encoded) {
  if (!encoded || typeof encoded !== 'string') return null;
  try {
    const parts = encoded.split(';');
    const out = [];
    let px = 0;
    let pz = 0;
    for (const seg of parts) {
      const [dxStr, dzStr] = seg.split(',');
      const dx = parseInt(dxStr, 36);
      const dz = parseInt(dzStr, 36);
      if (Number.isNaN(dx) || Number.isNaN(dz)) continue;
      px += dx;
      pz += dz;
      out.push({ x: px / 10, z: pz / 10 });
    }
    return out.length >= 2 ? out : null;
  } catch (e) {
    return null;
  }
}

const DEFAULT_SHARE_COVER = 'assets/ui/share_cover.jpg';

function getDefaultShareCover() {
  if (typeof wx !== 'undefined' && typeof wx.getFileSystemManager === 'function') {
    try {
      wx.getFileSystemManager().accessSync(DEFAULT_SHARE_COVER);
      return DEFAULT_SHARE_COVER;
    } catch (e) {
      return '';
    }
  }
  return '';
}

export function initWeChatShareMenu() {
  if (typeof wx === 'undefined') return;
  try {
    if (wx.showShareMenu) {
      wx.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage', 'shareTimeline'],
      });
    }
    if (wx.onShareAppMessage) {
      wx.onShareAppMessage(() => {
        const cover = getDefaultShareCover();
        return cover
          ? { title: '高空看图觉得很简单，一进沙漠瞬间迷路？来《寻迹漂移 3D》盲开一圈！', imageUrl: cover }
          : { title: '高空看图觉得很简单，一进沙漠瞬间迷路？来《寻迹漂移 3D》盲开一圈！' };
      });
    }
    if (wx.onShareTimeline) {
      wx.onShareTimeline(() => {
        const cover = getDefaultShareCover();
        return cover
          ? { title: '《寻迹漂移 3D》逆时针盲开绘线，测测你是人体陀螺仪还是麦田怪圈制造机！', imageUrl: cover }
          : { title: '《寻迹漂移 3D》逆时针盲开绘线，测测你是人体陀螺仪还是麦田怪圈制造机！' };
      });
    }
  } catch (e) {
    console.warn('Init share menu failed:', e);
  }
}

export function getLaunchChallenge() {
  try {
    if (typeof wx !== 'undefined' && wx.getLaunchOptionsSync) {
      const opt = wx.getLaunchOptionsSync();
      const q = (opt && opt.query) || {};
      if (q.lvl && q.ghost) {
        return {
          levelId: Number(q.lvl) || 1,
          challengerScore: Number(q.sc) || 0,
          ghostPoints: decodeGhostPath(q.ghost),
        };
      }
    }
  } catch (e) {
    console.warn('Read launch options failed:', e);
  }
  return null;
}

export function shareResultCard({ levelId, levelName, score, rankTitle, playerPoints, canvas }) {
  const ghost = encodeGhostPath(playerPoints);
  const title = `我在《寻迹漂移3D》「${levelName}」盲开拿了 ${score} 分【${rankTitle}】，敢来比一圈吗？`;
  const query = `lvl=${levelId}&sc=${score}&ghost=${encodeURIComponent(ghost)}`;

  if (typeof wx === 'undefined' || !wx.shareAppMessage) {
    console.log('[MockShare]', title, query);
    return;
  }

  let imageUrl = '';
  try {
    if (canvas && canvas.toTempFilePathSync) {
      imageUrl = canvas.toTempFilePathSync({
        x: 0,
        y: Math.floor(canvas.height * 0.14),
        width: canvas.width,
        height: Math.floor(canvas.height * 0.62),
        destWidth: 500,
        destHeight: 400,
        fileType: 'jpg',
        quality: 0.85,
      });
    }
  } catch (e) {
    console.warn('Snapshot share image failed:', e);
  }

  wx.shareAppMessage({ title, query, imageUrl: imageUrl || getDefaultShareCover() });
}

export function shareLotterySSR({ rewardLabel, canvas }) {
  const title = `欧气爆棚！我在《寻迹漂移3D》一发入魂抽中【${rewardLabel}】！`;
  if (typeof wx === 'undefined' || !wx.shareAppMessage) {
    console.log('[MockShareSSR]', title);
    return;
  }
  let imageUrl = '';
  try {
    if (canvas && canvas.toTempFilePathSync) {
      imageUrl = canvas.toTempFilePathSync({
        x: 0,
        y: 0,
        width: canvas.width,
        height: canvas.height,
        destWidth: 500,
        destHeight: 400,
        fileType: 'jpg',
        quality: 0.85,
      });
    }
  } catch (e) {
    console.warn('Snapshot SSR share failed:', e);
  }
  wx.shareAppMessage({ title, imageUrl: imageUrl || getDefaultShareCover() });
}
