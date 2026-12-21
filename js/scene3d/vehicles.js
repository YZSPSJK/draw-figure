import THREE from '../libs/three';
import { getVehicleById } from '../config/assets-catalog';
import { createSpriteStackGroup } from './sprite-stack';

// Toggle for HD-Voxel Sprite Stacking demo (currently enabled on desert_kart)
export const USE_SPRITE_STACK_DEMO = true;

function mat(hex, emissive = 0x000000, emissiveIntensity = 0) {
  return new THREE.MeshLambertMaterial({
    color: hex,
    emissive,
    emissiveIntensity,
  });
}

function addWheels(group, wheels, positions, radius = 0.34, width = 0.24, rimColor = '#E2E8F0') {
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 14);
  tireGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(radius * 0.52, radius * 0.52, width + 0.03, 10);
  rimGeo.rotateZ(Math.PI / 2);
  const tireMat = mat('#1E293B');
  const rimMat = mat(rimColor);

  for (const [x, y, z] of positions) {
    const w = new THREE.Group();
    w.position.set(x, y, z);
    w.add(new THREE.Mesh(tireGeo, tireMat));
    w.add(new THREE.Mesh(rimGeo, rimMat));
    group.add(w);
    wheels.push(w);
  }
}

function addDriver(group, helmetColor = '#F8FAFC', visorColor = '#0F172A', yOffset = 0.72, zOffset = -0.1) {
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.25, 0.36, 10), mat('#334155'));
  torso.position.set(0, yOffset, zOffset);
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 12, 10), mat(helmetColor));
  head.position.set(0, yOffset + 0.32, zOffset);
  group.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.14), mat(visorColor));
  visor.position.set(0, yOffset + 0.33, zOffset + 0.15);
  group.add(visor);
}

export function createVehicleMesh(vehicleId) {
  const spec = getVehicleById(vehicleId);
  const root = new THREE.Group();
  const wheels = [];
  let hoverMode = false;
  let glowRing = null;
  let stackBody = null;

  // Vehicle faces +Z in local coordinates (matching heading atan2(dx, dz))
  if (spec.style === 'ufo') {
    hoverMode = true;
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.35, 0.38, 22), mat(spec.primaryColor, spec.primaryColor, 0.25));
    saucer.position.y = 0.85;
    root.add(saucer);

    const lower = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 0.6, 0.24, 22), mat('#1E1B4B'));
    lower.position.y = 0.56;
    root.add(lower);

    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
      mat(spec.secondaryColor, spec.secondaryColor, 0.35)
    );
    dome.position.y = 0.98;
    root.add(dome);

    glowRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.12, 0.08, 8, 24),
      new THREE.MeshBasicMaterial({ color: spec.accentColor })
    );
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.y = 0.72;
    root.add(glowRing);

    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(0.85, 0.85, 16, 1, true),
      new THREE.MeshBasicMaterial({
        color: spec.accentColor,
        transparent: true,
        opacity: 0.28,
        side: THREE.DoubleSide,
      })
    );
    beam.position.y = 0.32;
    root.add(beam);
  } else if (spec.style === 'cyber') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 2.25), mat(spec.secondaryColor));
    body.position.set(0, 0.52, 0);
    root.add(body);

    const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.34, 1.05), mat(spec.primaryColor, spec.primaryColor, 0.4));
    canopy.position.set(0, 0.82, 0.12);
    root.add(canopy);

    const neonL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 2.2), new THREE.MeshBasicMaterial({ color: spec.primaryColor }));
    neonL.position.set(-0.4, 0.5, 0);
    const neonR = neonL.clone();
    neonR.position.x = 0.4;
    root.add(neonL, neonR);

    const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.12), new THREE.MeshBasicMaterial({ color: spec.accentColor }));
    tailLight.position.set(0, 0.65, -1.14);
    root.add(tailLight);

    addWheels(root, wheels, [[-0.45, 0.36, 0.78], [0.45, 0.36, 0.78], [-0.48, 0.38, -0.78], [0.48, 0.38, -0.78]], 0.36, 0.24, spec.primaryColor);
    addDriver(root, '#06B6D4', '#F43F5E', 0.82, -0.2);
  } else if (spec.style === 'tractor') {
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.68, 1.25), mat(spec.primaryColor));
    hood.position.set(0, 0.74, 0.42);
    root.add(hood);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.92, 0.95), mat(spec.secondaryColor));
    cab.position.set(0, 1.08, -0.45);
    root.add(cab);

    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.72, 8), mat('#334155'));
    chimney.position.set(0.32, 1.28, 0.75);
    root.add(chimney);

    addWheels(root, wheels, [[-0.58, 0.32, 0.72], [0.58, 0.32, 0.72]], 0.32, 0.22, '#FACC15');
    addWheels(root, wheels, [[-0.66, 0.52, -0.55], [0.66, 0.52, -0.55]], 0.52, 0.34, '#FACC15');
  } else if (spec.style === 'plow') {
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.56, 1.95), mat(spec.primaryColor));
    chassis.position.set(0, 0.58, -0.05);
    root.add(chassis);

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.68, 0.92), mat(spec.secondaryColor));
    cabin.position.set(0, 1.12, -0.22);
    root.add(cabin);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.48, 0.2), mat(spec.accentColor));
    blade.position.set(0, 0.4, 1.18);
    blade.rotation.x = 0.22;
    root.add(blade);

    addWheels(root, wheels, [[-0.66, 0.36, 0.58], [0.66, 0.36, 0.58], [-0.66, 0.36, -0.68], [0.66, 0.36, -0.68]], 0.36, 0.28, '#E2E8F0');
  } else if (spec.style === 'banana') {
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 2.3, 14), mat(spec.primaryColor));
    hull.rotation.x = Math.PI / 2;
    hull.position.set(0, 0.52, 0);
    root.add(hull);

    const tipF = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.68, 12), mat('#78350F'));
    tipF.rotation.x = Math.PI / 2 - 0.35;
    tipF.position.set(0, 0.64, 1.42);
    root.add(tipF);

    const tipB = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.56, 12), mat('#78350F'));
    tipB.rotation.x = -Math.PI / 2 + 0.3;
    tipB.position.set(0, 0.62, -1.36);
    root.add(tipB);

    addWheels(root, wheels, [[-0.5, 0.3, 0.65], [0.5, 0.3, 0.65], [-0.5, 0.3, -0.65], [0.5, 0.3, -0.65]], 0.3, 0.2, '#FEF08A');
    addDriver(root, '#F97316', '#0F172A', 0.85, -0.1);
  } else if (USE_SPRITE_STACK_DEMO) {
    // HD-Voxel Sprite-Stacked Desert Kart Demo (32x40x20 layers x 6 forward-rolling wheel frames, 1 DrawCall!)
    stackBody = createSpriteStackGroup({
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
    });
    root.add(stackBody);
  } else {
    // Classic Desert Kart (original low-poly design)
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.34, 1.92), mat(spec.primaryColor));
    chassis.position.set(0, 0.42, 0);
    root.add(chassis);

    const nose = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.28, 0.62), mat(spec.secondaryColor));
    nose.position.set(0, 0.46, 1.1);
    root.add(nose);

    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.1, 0.34), mat(spec.accentColor));
    spoiler.position.set(0, 0.86, -0.88);
    root.add(spoiler);

    const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.14), mat('#334155'));
    strutL.position.set(-0.36, 0.68, -0.88);
    const strutR = strutL.clone();
    strutR.position.x = 0.36;
    root.add(strutL, strutR);

    addWheels(root, wheels, [[-0.64, 0.32, 0.68], [0.64, 0.32, 0.68], [-0.68, 0.36, -0.68], [0.68, 0.36, -0.68]], 0.33, 0.26, '#F8FAFC');
    addDriver(root, '#FFF7ED', '#0F172A', 0.68, -0.12);
  }

  // Forward chevron pointer subtly under nose for immediate heading clarity
  const arrow = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.5, 4),
    new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.72 })
  );
  arrow.rotation.x = Math.PI / 2;
  arrow.position.set(0, 0.14, 1.62);
  root.add(arrow);

  let animTime = 0;
  let wheelAnimCursor = 0;
  root.userData.updateAnim = (dt, speed, steerVisual = 0) => {
    animTime += dt;
    if (hoverMode) {
      root.position.y = Math.sin(animTime * 4.2) * 0.12;
      if (glowRing) glowRing.rotation.z += dt * 3.5;
    } else if (stackBody) {
      // Advance 6-frame pixel wheel forward-rolling animation proportional to speed + subtle engine bounce
      if (speed > 0.2) {
        wheelAnimCursor += speed * dt * 3.2;
        if (stackBody.userData.setAnimFrame) {
          stackBody.userData.setAnimFrame(Math.floor(wheelAnimCursor));
        }
      }
      const moveFactor = Math.min(1, speed / 6);
      root.position.y = moveFactor * Math.abs(Math.sin(animTime * 18)) * 0.045;
    } else {
      root.position.y = 0;
      const wheelSpin = speed * dt * 2.4;
      for (const w of wheels) {
        w.rotation.x += wheelSpin;
      }
    }
    // Subtle chassis body roll into turn
    root.rotation.z = THREE.MathUtils.lerp(root.rotation.z, -steerVisual * 0.14, Math.min(1, dt * 10));
  };

  return root;
}
