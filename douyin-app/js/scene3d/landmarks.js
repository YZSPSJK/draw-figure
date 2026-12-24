import { createSpriteStackGroup } from './sprite-stack.js';

const LANDMARK_COLLISION_RADIUS = {
  cactus: 1.05,
  windmill: 1.48,
  signpost: 0.72,
  tent: 1.55,
  boulder: 1.45,
  palm: 0.85,
};

export function getLandmarkCollisionRadius(type, scale = 1) {
  return (LANDMARK_COLLISION_RADIUS[type] || 1.05) * (scale || 1);
}

// Full HD-Voxel Sprite Stacking Landmarks (all 6 desert landmarks, 1 DrawCall each!)
const LANDMARK_STACK_SPECS = {
  cactus: {
    assetKey: 'stack_landmark_cactus',
    sliceCount: 24,
    frameCount: 1,
    width: 2.45,
    depth: 2.45,
    height: 2.85,
    subLayers: 2,
    shadowRadiusX: 1.05,
    shadowRadiusZ: 1.05,
    shadowOpacity: 0.22,
  },
  windmill: {
    assetKey: 'stack_landmark_windmill',
    sliceCount: 32,
    frameCount: 6,
    width: 3.15,
    depth: 3.15,
    height: 4.15,
    subLayers: 2,
    shadowRadiusX: 1.35,
    shadowRadiusZ: 1.35,
    shadowOpacity: 0.24,
    spinFps: 7.5, // Smooth 6-frame 90°-symmetry continuous blade rotation!
  },
  signpost: {
    assetKey: 'stack_landmark_signpost',
    sliceCount: 26,
    frameCount: 1,
    width: 2.35,
    depth: 2.35,
    height: 2.65,
    subLayers: 2,
    shadowRadiusX: 0.85,
    shadowRadiusZ: 0.85,
    shadowOpacity: 0.22,
  },
  tent: {
    assetKey: 'stack_landmark_tent',
    sliceCount: 26,
    frameCount: 1,
    width: 3.25,
    depth: 3.25,
    height: 2.60,
    subLayers: 2,
    shadowRadiusX: 1.55,
    shadowRadiusZ: 1.55,
    shadowOpacity: 0.26,
  },
  boulder: {
    assetKey: 'stack_landmark_boulder',
    sliceCount: 20,
    frameCount: 1,
    width: 3.15,
    depth: 3.15,
    height: 1.85,
    subLayers: 2,
    shadowRadiusX: 1.52,
    shadowRadiusZ: 1.38,
    shadowOpacity: 0.26,
  },
  palm: {
    assetKey: 'stack_landmark_palm',
    sliceCount: 28,
    frameCount: 1,
    width: 3.35,
    depth: 3.35,
    height: 3.45,
    subLayers: 2,
    shadowRadiusX: 1.35,
    shadowRadiusZ: 1.35,
    shadowOpacity: 0.22,
  },
};

export function createLandmark(spec) {
  const cfg = LANDMARK_STACK_SPECS[spec.type] || LANDMARK_STACK_SPECS.cactus;
  const mesh = createSpriteStackGroup({
    assetKey: cfg.assetKey,
    sliceCount: cfg.sliceCount,
    frameCount: cfg.frameCount,
    width: cfg.width,
    depth: cfg.depth,
    height: cfg.height,
    subLayers: cfg.subLayers,
    shadowRadiusX: cfg.shadowRadiusX,
    shadowRadiusZ: cfg.shadowRadiusZ,
    shadowOpacity: cfg.shadowOpacity,
  });

  mesh.position.set(spec.x, 0, spec.z);
  mesh.rotation.y = spec.rotation || 0;
  if (spec.scale && spec.scale !== 1) {
    mesh.scale.set(spec.scale, spec.scale, spec.scale);
  }

  let update = null;
  if (cfg.frameCount > 1 && cfg.spinFps) {
    let cursor = Math.random() * cfg.frameCount;
    update = (dt) => {
      cursor += dt * cfg.spinFps;
      if (mesh.userData.setAnimFrame) {
        mesh.userData.setAnimFrame(Math.floor(cursor));
      }
    };
  }

  return { mesh, update };
}
