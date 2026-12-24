import THREE from '../libs/three.js';
import { getVehicleById } from '../config/assets-catalog.js';
import { createSpriteStackGroup } from './sprite-stack.js';

// Full HD-Voxel Sprite Stacking Vehicle Configs (all 6 vehicles, 6-frame animations, 1 DrawCall each!)
const VEHICLE_STACK_SPECS = {
  desert_kart: {
    assetKey: 'stack_vehicle_desert_kart',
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
    arrowZ: 1.62,
  },
  farm_tractor: {
    assetKey: 'stack_vehicle_farm_tractor',
    sliceCount: 24,
    frameCount: 6,
    width: 2.22,
    depth: 2.60,
    height: 1.58,
    subLayers: 2,
    shadowRadiusX: 1.15,
    shadowRadiusZ: 1.36,
    shadowOpacity: 0.30,
    animRate: 2.6,
    arrowZ: 1.68,
  },
  snow_plow: {
    assetKey: 'stack_vehicle_snow_plow',
    sliceCount: 22,
    frameCount: 6,
    width: 2.38,
    depth: 2.76,
    height: 1.48,
    subLayers: 2,
    shadowRadiusX: 1.24,
    shadowRadiusZ: 1.42,
    shadowOpacity: 0.30,
    animRate: 3.0,
    arrowZ: 1.76,
  },
  banana_boat: {
    assetKey: 'stack_vehicle_banana_boat',
    sliceCount: 20,
    frameCount: 6,
    width: 1.98,
    depth: 2.90,
    height: 1.34,
    subLayers: 2,
    shadowRadiusX: 1.02,
    shadowRadiusZ: 1.48,
    shadowOpacity: 0.28,
    animRate: 3.3,
    arrowZ: 1.82,
  },
  cyber_moto: {
    assetKey: 'stack_vehicle_cyber_moto',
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
    arrowZ: 1.78,
  },
  ufo_saucer: {
    assetKey: 'stack_vehicle_ufo_saucer',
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
    arrowZ: 1.66,
  },
};

export function createVehicleMesh(vehicleId) {
  const spec = getVehicleById(vehicleId);
  const stackSpec = VEHICLE_STACK_SPECS[spec.id] || VEHICLE_STACK_SPECS.desert_kart;
  const root = new THREE.Group();

  // Vehicle faces +Z in local coordinates (matching heading atan2(dx, dz))
  const stackBody = createSpriteStackGroup({
    assetKey: stackSpec.assetKey,
    sliceCount: stackSpec.sliceCount,
    frameCount: stackSpec.frameCount,
    width: stackSpec.width,
    depth: stackSpec.depth,
    height: stackSpec.height,
    subLayers: stackSpec.subLayers,
    shadowRadiusX: stackSpec.shadowRadiusX,
    shadowRadiusZ: stackSpec.shadowRadiusZ,
    shadowOpacity: stackSpec.shadowOpacity,
  });
  root.add(stackBody);

  // Subtle translucent tractor-beam ring for hovering UFO
  let ufoBeam = null;
  if (stackSpec.hoverMode) {
    ufoBeam = new THREE.Mesh(
      new THREE.ConeGeometry(0.92, 0.72, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: spec.accentColor || '#4ADE80',
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    ufoBeam.position.y = 0.28;
    root.add(ufoBeam);
  }

  // Forward chevron pointer subtly under nose for immediate heading clarity
  const arrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.5, 4),
    new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.72 })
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
      // UFO hovers & continuously chases its 12 neon rim lights even while idling!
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
      // Advance 6-frame forward-rolling pixel wheels proportional to speed + subtle engine bounce
      if (speed > 0.2) {
        frameCursor += speed * dt * animRate;
        if (stackBody.userData.setAnimFrame) {
          stackBody.userData.setAnimFrame(Math.floor(frameCursor));
        }
      }
      const moveFactor = Math.min(1, speed / 6);
      root.position.y = moveFactor * Math.abs(Math.sin(animTime * 18)) * 0.045;
    }
    // Subtle chassis body roll into turn
    root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, -steerVisual * 0.14, Math.min(1, dt * 10));
  };

  return root;
}
