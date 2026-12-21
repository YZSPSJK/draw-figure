import THREE from '../libs/three';
import { createSpriteStackGroup } from './sprite-stack';

// Toggle for HD-Voxel Sprite Stacking demo (currently enabled on cactus landmark)
export const USE_SPRITE_STACK_DEMO = true;

function mat(color) {
  return new THREE.MeshLambertMaterial({ color });
}

function createCactus() {
  if (USE_SPRITE_STACK_DEMO) {
    // HD-Voxel Sprite-Stacked Desert Saguaro Cactus Demo (32x32x24 layers, 1 DrawCall, 2.9KB PNG!)
    const g = createSpriteStackGroup({
      assetKey: 'stack_landmark_cactus',
      sliceCount: 24,
      width: 2.45,
      depth: 2.45,
      height: 2.85,
      subLayers: 2,
      shadowRadiusX: 1.05,
      shadowRadiusZ: 1.05,
      shadowOpacity: 0.22,
    });
    return { mesh: g, update: null };
  }
  const g = new THREE.Group();
  const green = mat('#2D936C');
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 2.7, 8), green);
  trunk.position.y = 1.35;
  g.add(trunk);

  const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 1.15, 7), green);
  armL.position.set(-0.52, 1.55, 0);
  armL.rotation.z = 0.55;
  g.add(armL);

  const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 1.0, 7), green);
  armR.position.set(0.48, 1.85, 0);
  armR.rotation.z = -0.5;
  g.add(armR);

  const flower = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), mat('#F472B6'));
  flower.position.y = 2.75;
  g.add(flower);
  return { mesh: g, update: null };
}

function createWindmill() {
  const g = new THREE.Group();
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.62, 3.8, 8), mat('#E2E8F0'));
  tower.position.y = 1.9;
  g.add(tower);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.65, 8), mat('#EF4444'));
  roof.position.y = 4.05;
  g.add(roof);

  const hub = new THREE.Group();
  hub.position.set(0, 3.45, 0.36);
  const bladeMat = mat('#F8FAFC');
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.55, 0.05), bladeMat);
    blade.position.y = 0.78;
    const pivot = new THREE.Group();
    pivot.rotation.z = (i * Math.PI) / 2;
    pivot.add(blade);
    hub.add(pivot);
  }
  g.add(hub);
  return {
    mesh: g,
    update: (dt) => {
      hub.rotation.z -= dt * 1.6;
    },
  };
}

function createSignpost() {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 2.5, 7), mat('#92400E'));
  post.position.y = 1.25;
  g.add(post);

  const board1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 0.1), mat('#F59E0B'));
  board1.position.set(0.25, 2.05, 0);
  board1.rotation.y = 0.25;
  g.add(board1);

  const board2 = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.36, 0.1), mat('#38BDF8'));
  board2.position.set(-0.2, 1.52, 0);
  board2.rotation.y = -0.35;
  g.add(board2);
  return { mesh: g, update: null };
}

function createTent() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(1.55, 2.1, 4), mat('#FB7185'));
  body.position.y = 1.05;
  body.rotation.y = Math.PI / 4;
  g.add(body);

  const stripe = new THREE.Mesh(new THREE.ConeGeometry(1.58, 0.65, 4), mat('#FFFBEB'));
  stripe.position.y = 1.75;
  stripe.rotation.y = Math.PI / 4;
  g.add(stripe);

  const flag = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.28, 0.04), mat('#FACC15'));
  flag.position.set(0.28, 2.28, 0);
  g.add(flag);
  return { mesh: g, update: null };
}

function createBoulder() {
  const g = new THREE.Group();
  const rockA = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15, 0), mat('#B45309'));
  rockA.position.set(0, 0.72, 0);
  rockA.scale.set(1.2, 0.85, 1.0);
  g.add(rockA);

  const rockB = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), mat('#D97706'));
  rockB.position.set(0.85, 0.45, 0.4);
  g.add(rockB);
  return { mesh: g, update: null };
}

function createPalm() {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 3.2, 7), mat('#A16207'));
  trunk.position.y = 1.6;
  trunk.rotation.z = 0.08;
  g.add(trunk);

  const leafMat = mat('#16A34A');
  for (let i = 0; i < 5; i++) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.85, 4), leafMat);
    leaf.position.set(-0.12, 3.15, 0);
    leaf.rotation.z = 1.15;
    leaf.rotation.y = (i / 5) * Math.PI * 2;
    g.add(leaf);
  }
  return { mesh: g, update: null };
}

export function createLandmark(spec) {
  let built;
  switch (spec.type) {
    case 'windmill':
      built = createWindmill();
      break;
    case 'signpost':
      built = createSignpost();
      break;
    case 'tent':
      built = createTent();
      break;
    case 'boulder':
      built = createBoulder();
      break;
    case 'palm':
      built = createPalm();
      break;
    default:
      built = createCactus();
      break;
  }
  built.mesh.position.set(spec.x, 0, spec.z);
  built.mesh.rotation.y = spec.rotation || 0;
  return built;
}
