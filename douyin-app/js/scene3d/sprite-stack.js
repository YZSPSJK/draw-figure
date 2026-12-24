import THREE from '../libs/three.js';
import { assetLoader } from '../core/asset-loader.js';

// Single-DrawCall Three.js Sprite Stacking (HD-Voxel) Renderer
// Supports optional vertical multi-frame animation (`frameCount > 1`) via UV row switching!

export function createSpriteStackGroup({
  assetKey,
  sliceCount = 20,
  frameCount = 1,   // Vertical animation frames stacked in PNG (e.g. 3 frames for rolling pixel wheels)
  width = 1.9,      // World X width
  depth = 2.4,      // World Z depth (+Z = front nose)
  height = 1.25,    // Total world Y height
  subLayers = 2,    // 2 sub-planes per slice eliminates side-view gaps down to ~25° camera pitch
  shadowRadiusX = null,
  shadowRadiusZ = null,
  shadowOpacity = 0.24,
}) {
  const group = new THREE.Group();
  const totalPlanes = sliceCount * subLayers;
  const positions = new Float32Array(totalPlanes * 4 * 3);
  const uvs = new Float32Array(totalPlanes * 4 * 2);
  const colors = new Float32Array(totalPlanes * 4 * 3);
  const indices = [];

  const halfW = width * 0.5;
  const halfD = depth * 0.5;
  const epsU = 0.00035;
  const epsV = frameCount > 1 ? 0.002 : 0;

  const getFrameV = (frameIdx) => {
    const f = ((frameIdx % frameCount) + frameCount) % frameCount;
    // Row 0 is top of PNG (Three.js flipY=true -> highest V band)
    const v0 = 1 - (f + 1) / frameCount + epsV;
    const v1 = 1 - f / frameCount - epsV;
    return [v0, v1];
  };

  const [initV0, initV1] = getFrameV(0);

  let pIdx = 0;
  for (let i = 0; i < sliceCount; i++) {
    const u0 = i / sliceCount + epsU;
    const u1 = (i + 1) / sliceCount - epsU;

    for (let s = 0; s < subLayers; s++) {
      const layerFrac = (i + (s + 0.5) / subLayers) / sliceCount;
      const y = 0.05 + layerFrac * height;
      const shade = 0.90 + 0.14 * layerFrac;

      const vBase = pIdx * 4;
      const posOff = vBase * 3;
      const uvOff = vBase * 2;

      // 0: Back-Left (-X, -Z) -> (u0, v0)
      positions[posOff + 0] = -halfW; positions[posOff + 1] = y; positions[posOff + 2] = -halfD;
      uvs[uvOff + 0] = u0; uvs[uvOff + 1] = initV0;
      // 1: Back-Right (+X, -Z) -> (u1, v0)
      positions[posOff + 3] = halfW; positions[posOff + 4] = y; positions[posOff + 5] = -halfD;
      uvs[uvOff + 2] = u1; uvs[uvOff + 3] = initV0;
      // 2: Front-Left (-X, +Z nose) -> (u0, v1)
      positions[posOff + 6] = -halfW; positions[posOff + 7] = y; positions[posOff + 8] = halfD;
      uvs[uvOff + 4] = u0; uvs[uvOff + 5] = initV1;
      // 3: Front-Right (+X, +Z nose) -> (u1, v1)
      positions[posOff + 9] = halfW; positions[posOff + 10] = y; positions[posOff + 11] = halfD;
      uvs[uvOff + 6] = u1; uvs[uvOff + 7] = initV1;

      for (let k = 0; k < 4; k++) {
        colors[posOff + k * 3 + 0] = Math.min(1, shade);
        colors[posOff + k * 3 + 1] = Math.min(1, shade);
        colors[posOff + k * 3 + 2] = Math.min(1, shade);
      }

      indices.push(vBase + 0, vBase + 2, vBase + 1, vBase + 1, vBase + 2, vBase + 3);
      pIdx += 1;
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const uvAttr = new THREE.BufferAttribute(uvs, 2);
  geo.setAttribute('uv', uvAttr);
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);

  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    transparent: false,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
  });

  const stackMesh = new THREE.Mesh(geo, mat);
  stackMesh.visible = false;
  group.add(stackMesh);

  // Soft grounded contact shadow underneath the voxel sculpture
  const rx = shadowRadiusX || width * 0.48;
  const rz = shadowRadiusZ || depth * 0.46;
  const shadowGeo = new THREE.CircleGeometry(1, 20);
  shadowGeo.rotateX(-Math.PI / 2);
  const shadowMat = new THREE.MeshBasicMaterial({
    color: '#5C3A16',
    transparent: true,
    opacity: shadowOpacity,
    depthWrite: false,
  });
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.scale.set(rx, 1, rz);
  shadowMesh.position.y = 0.035;
  shadowMesh.renderOrder = 1;
  group.add(shadowMesh);

  const tex = assetLoader.getTexture(assetKey, {
    onReady: (loadedTex) => {
      mat.map = loadedTex;
      mat.needsUpdate = true;
      stackMesh.visible = true;
    },
  });
  if (tex) {
    mat.map = tex;
    mat.needsUpdate = true;
    stackMesh.visible = true;
  }

  let currentFrame = 0;
  group.userData.setAnimFrame = (frameIdx) => {
    if (frameCount <= 1) return;
    const f = ((frameIdx % frameCount) + frameCount) % frameCount;
    if (f === currentFrame) return;
    currentFrame = f;
    const [v0, v1] = getFrameV(f);
    for (let p = 0; p < totalPlanes; p++) {
      const uvOff = p * 8;
      uvs[uvOff + 1] = v0;
      uvs[uvOff + 3] = v0;
      uvs[uvOff + 5] = v1;
      uvs[uvOff + 7] = v1;
    }
    uvAttr.needsUpdate = true;
  };

  group.userData.stackMesh = stackMesh;
  return group;
}
