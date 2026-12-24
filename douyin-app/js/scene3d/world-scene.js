import THREE from '../libs/three.js';
import { dyEnv } from '../libs/dy-env.js';
import { VIEWPORT } from '../config/game-config.js';
import { assetLoader } from '../core/asset-loader.js';
import { createVehicleMesh } from './vehicles.js';
import { createLandmark } from './landmarks.js';
import { HorizonGuideTrack, DynamicTrailRibbon } from './trails.js';
import { MysteryBoxManager } from './mystery-boxes.js';
import { AdventureHazardManager } from './hazards.js';
import { BlackHoleManager } from './blackholes.js';

function disposeObjectTree(obj) {
  if (!obj) return;
  obj.traverse((node) => {
    if (node.geometry && typeof node.geometry.dispose === 'function') {
      node.geometry.dispose();
    }
    if (node.material) {
      if (Array.isArray(node.material)) {
        for (const m of node.material) {
          if (m && typeof m.dispose === 'function') m.dispose();
        }
      } else if (typeof node.material.dispose === 'function') {
        node.material.dispose();
      }
    }
  });
}

function createSandTexture() {
  const c = typeof document !== 'undefined' ? document.createElement('canvas') : null;
  if (!c) return null;
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Warm sunlit desert checkerboard tiles (low contrast so groundTilt breaks alignment subtly)
  ctx.fillStyle = '#EED4A6';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = '#E6C690';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);

  // Subtle sand grain dots
  ctx.fillStyle = 'rgba(180, 130, 70, 0.16)';
  for (let i = 0; i < 160; i++) {
    const x = (i * 73) % 256;
    const y = (i * 137) % 256;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(150, 150);
  return tex;
}

export class WorldScene {
  constructor() {
    const { canvas, screenWidth, screenHeight, pixelRatio } = dyEnv;
    this.canvas = canvas;
    this.screenWidth = screenWidth;
    this.screenHeight = screenHeight;
    this.pixelRatio = Math.min(Math.max(1, pixelRatio || 1.5), 1.5);
    this.contextLost = false;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      preserveDrawingBuffer: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(screenWidth, screenHeight, false);
    this.renderer.autoClear = false;

    this._onContextLost = (e) => {
      if (e && typeof e.preventDefault === 'function') e.preventDefault();
      this.contextLost = true;
    };
    this._onContextRestored = () => {
      this.contextLost = false;
      this.markUIDirty();
    };
    if (canvas && typeof canvas.addEventListener === 'function') {
      canvas.addEventListener('webglcontextlost', this._onContextLost, false);
      canvas.addEventListener('webglcontextrestored', this._onContextRestored, false);
    }

    // 1. Main 3D Desert World Scene
    this.scene = new THREE.Scene();
    this.skyColor = new THREE.Color('#F5DEB3');
    this.scene.background = this.skyColor;
    this.fog = new THREE.Fog('#F5DEB3', 1400, 2200);
    this.scene.fog = this.fog;

    this.topViewportHeight = screenHeight;
    this.camera = new THREE.PerspectiveCamera(52, screenWidth / screenHeight, 0.2, 2400);

    // Lighting
    const hemi = new THREE.HemisphereLight('#FFFBEB', '#D97706', 0.95);
    this.scene.add(hemi);
    const sun = new THREE.DirectionalLight('#FFF7ED', 0.9);
    sun.position.set(22, 42, 18);
    this.scene.add(sun);

    // Infinite open sandy desert ground (expanded to 2400x2400 for 3x Mega Maps!)
    const fallbackSandTex = createSandTexture();
    const groundGeo = new THREE.PlaneGeometry(2400, 2400);
    const groundMat = new THREE.MeshLambertMaterial({
      color: '#F3D9A8',
      map: fallbackSandTex || null,
    });
    assetLoader.getTexture('env_sand', {
      repeatX: 240,
      repeatY: 240,
      onReady: (tex) => {
        groundMat.map = tex;
        groundMat.color.set('#FFFFFF');
        groundMat.needsUpdate = true;
      },
    });
    this.ground = new THREE.Mesh(groundGeo, groundMat);
    this.ground.rotation.x = -Math.PI / 2;
    this.scene.add(this.ground);

    // Dynamic world containers
    this.levelGroup = new THREE.Group();
    this.scene.add(this.levelGroup);

    this.landmarkUpdaters = [];
    this.targetRibbon = null;
    this.ghostRibbon = null;
    this.startRing = null;
    this.endRing = null;

    this.playerTrail = new DynamicTrailRibbon('sand_orange');
    this.scene.add(this.playerTrail.group);

    this.mysteryBoxes = new MysteryBoxManager();
    this.scene.add(this.mysteryBoxes.group);

    this.hazards = new AdventureHazardManager();
    this.scene.add(this.hazards.group);

    this.blackHoles = new BlackHoleManager();
    this.scene.add(this.blackHoles.group);

    // Translucent 3D protective shield dome/ring around player vehicle when Shield item is active
    this.shieldAura = new THREE.Group();
    const domeGeo = new THREE.SphereGeometry(1.75, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62);
    const domeMat = new THREE.MeshBasicMaterial({
      color: '#22D3EE',
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const domeMesh = new THREE.Mesh(domeGeo, domeMat);
    domeMesh.position.y = 0.05;
    const shieldRingGeo = new THREE.TorusGeometry(1.72, 0.07, 8, 32);
    shieldRingGeo.rotateX(Math.PI / 2);
    const shieldRingMat = new THREE.MeshBasicMaterial({
      color: '#FACC15',
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    const shieldRing = new THREE.Mesh(shieldRingGeo, shieldRingMat);
    shieldRing.position.y = 0.22;
    this.shieldAura.add(domeMesh, shieldRing);
    this.shieldAura.visible = false;
    this.scene.add(this.shieldAura);

    this.vehicleMesh = null;
    this.currentVehicleId = null;

    // 2. Live 3D Showcase Scene (Classic Sunlit Retro Desert Garage Turntable!)
    this.showcaseScene = new THREE.Scene();
    this.showcaseScene.background = new THREE.Color('#7CC6FE');
    this.showcaseCamera = new THREE.PerspectiveCamera(44, screenWidth / screenHeight, 0.1, 80);
    this.showcaseCamera.position.set(0, 3.6, 5.6);
    this.showcaseCamera.lookAt(0, 0.7, 0);

    const scHemi = new THREE.HemisphereLight('#FFFBEB', '#D97706', 1.15);
    const scKey = new THREE.DirectionalLight('#FFF3D0', 1.15);
    scKey.position.set(5, 9, 6);
    const scRim = new THREE.DirectionalLight('#FEF08A', 0.45);
    scRim.position.set(-5, 4, -4);
    this.showcaseScene.add(scHemi, scKey, scRim);

    this.showcasePedestal = new THREE.Group();
    const disc = new THREE.Mesh(
      new THREE.CylinderGeometry(2.15, 2.4, 0.3, 16),
      new THREE.MeshLambertMaterial({ color: '#E8C589' })
    );
    disc.position.y = -0.16;
    const baseRim = new THREE.Mesh(
      new THREE.CylinderGeometry(2.26, 2.46, 0.14, 16),
      new THREE.MeshLambertMaterial({ color: '#B45309' })
    );
    baseRim.position.y = -0.26;
    const goldEdge = new THREE.Mesh(
      new THREE.TorusGeometry(2.18, 0.075, 6, 24),
      new THREE.MeshBasicMaterial({ color: '#FACC15' })
    );
    goldEdge.rotation.x = Math.PI / 2;
    this.showcasePedestal.add(disc, baseRim, goldEdge);

    // Subtle sunlit golden ring accent on turntable (no dark neon glow)
    this.showcaseHoloRing = null;
    this.showcaseScene.add(this.showcasePedestal);

    this.showcaseTarget = null;
    this.showcaseTrailRing = null;
    this.showcaseIsVfx = false;
    this.showcaseSparkAccum = 0;
    this.showcaseYaw = 0.6;
    this.showcasePitch = 0.56; // ~32 deg elevation
    this.showcaseYawVel = 0;
    this.showcaseAutoSpinSpeed = 0.55;

    // 3. Fullscreen 2D UI Overlay Quad (composited over WebGL via OrthographicCamera + PlaneGeometry(2,2))
    this.uiScene = new THREE.Scene();
    this.uiCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 5);
    this.uiCamera.position.z = 1;
    this.uiQuad = null;
    this.uiTexture = null;

    // Smooth camera working vectors
    this.camPos = new THREE.Vector3(0, 48, 4);
    this.camLook = new THREE.Vector3(0, 0, 0);
    this.homeOrbitAngle = 0;

    // Live 3D Trail Effect Preview state (supports 'chase' gameplay view & 'result' half-speed view)
    this.trailPreviewPhase = 0;
    this.trailPreviewTime = 0;
    this.trailPreviewCamMode = 'chase';
    this.trailPreviewCamBlend = 1;
  }

  attachUICanvas(uiCanvas) {
    this.uiTexture = new THREE.CanvasTexture(uiCanvas);
    // Raw ShaderMaterial passthrough: bit-exact sRGB Canvas2D output with zero double-gamma washout!
    this.uiTexture.minFilter = THREE.LinearFilter;
    this.uiTexture.magFilter = THREE.LinearFilter;
    this.uiTexture.generateMipmaps = false;
    const mat = new THREE.ShaderMaterial({
      name: 'ui_overlay_passthrough',
      uniforms: {
        uMap: { value: this.uiTexture },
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
      depthWrite: false,
    });
    const geo = new THREE.PlaneGeometry(2, 2);
    this.uiQuad = new THREE.Mesh(geo, mat);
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
    this.uiTexture = new THREE.CanvasTexture(uiCanvas);
    this.uiTexture.minFilter = THREE.LinearFilter;
    this.uiTexture.magFilter = THREE.LinearFilter;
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
    if (this.canvas && typeof this.canvas.removeEventListener === 'function') {
      this.canvas.removeEventListener('webglcontextlost', this._onContextLost, false);
      this.canvas.removeEventListener('webglcontextrestored', this._onContextRestored, false);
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
    if (kind === 'vehicle') {
      this.showcaseTarget = createVehicleMesh(id);
      this.showcaseTarget.scale.set(1.0, 1.0, 1.0);
      this.showcasePedestal.add(this.showcaseTarget);
    } else if (kind === 'trail') {
      // Show default kart orbiting with glowing preview ground trail ring
      this.showcaseTarget = createVehicleMesh('desert_kart');
      this.showcaseTarget.scale.set(0.85, 0.85, 0.85);
      this.showcasePedestal.add(this.showcaseTarget);

      const trailRibbon = new DynamicTrailRibbon(id, 0.44, 'vfx_dust');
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
    } else if (kind === 'vfx') {
      // Show kart with live erupting tail VFX particles around turntable
      this.showcaseIsVfx = true;
      this.showcaseTarget = createVehicleMesh('desert_kart');
      this.showcaseTarget.scale.set(0.92, 0.92, 0.92);
      this.showcasePedestal.add(this.showcaseTarget);

      const vfxRibbon = new DynamicTrailRibbon('sand_orange', 0.32, id);
      vfxRibbon.reset();
      this.showcaseTrailRing = vfxRibbon;
      this.showcasePedestal.add(vfxRibbon.group);
    }
  }

  loadLevel(level, { vehicleId, trailId, vfxId = 'vfx_dust', wideWheel = false, ghostPoints = null, stage = null }) {
    // Clear and dispose old level meshes to prevent WebGL memory leaks across sessions
    while (this.levelGroup.children.length > 0) {
      const child = this.levelGroup.children[0];
      this.levelGroup.remove(child);
      disposeObjectTree(child);
    }
    this.landmarkUpdaters = [];

    const active = stage || level;
    const activePoints = active.points;
    const activeStart = active.startPoint;
    const activeEnd = active.endPoint;
    const activeHeading = active.startHeading;
    const activeClosed = active.closed;
    const activeLandmarks = active.landmarksPool || [];

    // Ground checkerboard misalignment (groundTilt)
    this.ground.rotation.z = ((level.difficulty.groundTilt || 0) * Math.PI) / 180;

    // Target standard curve (scales chevron size cleanly on progressive & 2-3x Mega Maps!)
    const mapVisScale = Math.min(1.9, Math.sqrt(Math.max(1, level.mapScale || 1)));
    this.targetRibbon = new HorizonGuideTrack(activePoints, {
      stride: 1.62 * mapVisScale,
      width: 1.65 * mapVisScale,
      blockLength: 1.02 * mapVisScale,
      y: 0.09,
      opacity: 0.96,
    });
    this.levelGroup.add(this.targetRibbon.mesh);

    // Level 1 first-30% illuminated onboarding guide track (visible while driving first 30%!)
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
      const cutoff = totalLen * 0.30;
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
            z: activePoints[i - 1].z + (activePoints[i].z - activePoints[i - 1].z) * f,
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
        fixedColor: '#38BDF8',
      });
      this.introGuideRibbon.setVisibleOpacity(0);
      this.levelGroup.add(this.introGuideRibbon.mesh);
    } else {
      this.introGuideRibbon = null;
    }

    // Optional friend ghost trajectory (spaced translucent magenta chevrons)
    if (ghostPoints && ghostPoints.length >= 2) {
      this.ghostRibbon = new HorizonGuideTrack(ghostPoints, {
        stride: 1.65,
        width: 1.0,
        blockLength: 0.78,
        y: 0.11,
        opacity: 0.65,
        fixedColor: '#E879F9',
      });
      this.levelGroup.add(this.ghostRibbon.mesh);
    } else {
      this.ghostRibbon = null;
    }

    // Green 6 o'clock start beacon decal (scales cleanly for high-altitude Mega Map visibility)
    const beaconSize = 4.4 * mapVisScale;
    const startGeo = new THREE.PlaneGeometry(beaconSize, beaconSize);
    startGeo.rotateX(-Math.PI / 2);
    const startMat = new THREE.MeshBasicMaterial({
      color: '#FFFFFF',
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.96,
      alphaTest: 0.02,
      depthWrite: false,
    });
    const startMesh = new THREE.Mesh(startGeo, startMat);
    startMesh.position.set(activeStart.x, 0.16, activeStart.z);
    startMesh.renderOrder = 5;
    const startTex = assetLoader.getTexture('world_start_beacon', {
      onReady: (tex) => {
        startMat.map = tex;
        startMat.needsUpdate = true;
        startMesh.visible = true;
      },
    });
    startMat.map = startTex || null;
    startMesh.visible = Boolean(startTex);
    this.startRing = startMesh;
    this.levelGroup.add(this.startRing);

    // Golden end beacon decal for open curves
    if (!activeClosed) {
      const endGeo = new THREE.PlaneGeometry(4.2 * mapVisScale, 4.2 * mapVisScale);
      endGeo.rotateX(-Math.PI / 2);
      const endMat = new THREE.MeshBasicMaterial({
        color: '#FFFFFF',
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.96,
        alphaTest: 0.02,
        depthWrite: false,
      });
      const endMesh = new THREE.Mesh(endGeo, endMat);
      endMesh.position.set(activeEnd.x, 0.16, activeEnd.z);
      endMesh.renderOrder = 5;
      const endTex = assetLoader.getTexture('world_end_beacon', {
        onReady: (tex) => {
          endMat.map = tex;
          endMat.needsUpdate = true;
          endMesh.visible = true;
        },
      });
      endMat.map = endTex || null;
      endMesh.visible = Boolean(endTex);
      this.endRing = endMesh;
      this.levelGroup.add(this.endRing);
    } else {
      this.endRing = null;
    }

    // Desert landmarks
    for (const lm of activeLandmarks) {
      const built = createLandmark(lm);
      this.levelGroup.add(built.mesh);
      if (built.update) this.landmarkUpdaters.push(built.update);
    }

    // Floating Mario-Kart-style "?" Mystery Boxes (5-10s cadence + off-route offset)
    this.mysteryBoxes.spawnForLevel(level, activePoints, activeLandmarks);

    // Adventure proximity-triggered voxel hazards & Black Hole gravity vortices
    this.hazards.spawnForLevel(level);
    this.blackHoles.spawnForLevel(level);

    // Vehicle & player trail
    this.setVehicle(vehicleId);
    this.vehicleMesh.position.set(activeStart.x, 0, activeStart.z);
    this.vehicleMesh.rotation.set(0, activeHeading, 0);

    const trailWidth = wideWheel ? 1.26 : 1.04;
    this.playerTrail.setTrailStyle(trailId, trailWidth, vfxId);
    this.playerTrail.reset();
    this.playerTrail.pushPoint(activeStart.x, activeStart.z, 0, activeHeading, true);

    // Snap camera to top-down overview
    this.setCameraTopDown(active, 1);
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
    const vTan = Math.tan((this.camera.fov * Math.PI) / 360);
    const hTan = vTan * aspect;
    // Ensure entire track fits cleanly in fullscreen portrait width & height with room for top/bottom floating UI
    const hNeedX = (maxX * 1.38) / Math.max(0.22, hTan);
    const hNeedZ = (maxZ * 1.75) / Math.max(0.35, vTan);
    const height = Math.max(46, hNeedX, hNeedZ);
    return {
      pos: new THREE.Vector3(0, height, height * 0.04), // ~88° overhead
      look: new THREE.Vector3(0, 0, 1.8), // Slightly shift track up so bottom floating card never covers 6 o'clock start
    };
  }

  getResultTopDownPose(level, playerPoints = []) {
    // Fit BOTH preset curve AND the player's actual drifted-out trail, always wider than initial preview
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
    const vTan = Math.tan((this.camera.fov * Math.PI) / 360);
    const hTan = vTan * aspect;

    // Generous outer framing margin + guaranteed >= 1.38x wider than initial preview
    const hNeedX = (halfW * 1.48) / Math.max(0.22, hTan);
    const hNeedZ = (halfH * 1.95) / Math.max(0.35, vTan);
    const height = Math.min(1450, Math.max(previewPose.pos.y * 1.38, hNeedX, hNeedZ));

    return {
      pos: new THREE.Vector3(cx, height, cz + height * 0.04),
      look: new THREE.Vector3(cx, 0, cz + height * 0.045), // Keep trajectories cleanly above bottom result card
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
    // 45° rear-left chase angle behind vehicle, with vehicle core centered in the middle of the screen
    const fx = Math.sin(heading);
    const fz = Math.cos(heading);
    // Vehicle left vector in XZ plane (when facing +Z, left is +X)
    const lx = Math.cos(heading);
    const lz = -Math.sin(heading);

    const diag = Math.SQRT1_2; // cos(45°) = sin(45°)
    const radialDist = 10.6;
    const height = 6.8;

    // Camera direction from car: rear-left 45° = (-forward + left) * diag
    const offsetX = (-fx + lx) * diag * radialDist;
    const offsetZ = (-fz + lz) * diag * radialDist;

    return {
      pos: new THREE.Vector3(carPos.x + offsetX, height, carPos.z + offsetZ),
      // Look directly at vehicle core so the player stays centered on screen (never pushed down low)
      look: new THREE.Vector3(carPos.x, 0.7, carPos.z),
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
    this.fog.near = THREE.MathUtils.lerp(1400, targetNear, t);
    this.fog.far = THREE.MathUtils.lerp(2200, targetFar, t);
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
    paused = false,
  }) {
    if (paused) return;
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
      // Add dramatic banana-spin visual yaw or subtle ice slip fishtail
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
          const sp = 1 + 0.04 * Math.sin(nowSec * 5.0);
          this.shieldAura.scale.set(sp, sp, sp);
        }
      }
      // Keep ground centered under car so desert feels genuinely infinite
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
    // Horizontal 360° orbit ONLY (vertical pitch locked so sprite-stacking layers always stay solid)
    const yawStep = dx * 0.013;
    this.showcaseYaw += yawStep;
    this.showcaseYawVel = Math.max(-6, Math.min(6, yawStep * 48));
    this.showcasePedestal.rotation.y = this.showcaseYaw;
    this.applyShowcaseCameraPose();
  }

  applyShowcaseCameraPose() {
    // Dynamically fit entire vehicle + turntable cleanly across narrow portrait screens
    const aspect = this.screenWidth / Math.max(1, this.screenHeight);
    const vTan = Math.tan((this.showcaseCamera.fov * Math.PI) / 360);
    const hTan = vTan * aspect;
    const dist = Math.max(8.2, 2.75 / Math.max(0.15, hTan));
    const y = 0.55 + Math.sin(this.showcasePitch) * dist;
    const z = Math.cos(this.showcasePitch) * dist;
    this.showcaseCamera.position.set(0, y, z);
    this.showcaseCamera.lookAt(0, 0.55, 0);
  }

  evalTrailPreviewPose(phase, angularRate) {
    // Wide figure-8 desert drift loop so both Chase View and Result View look authentic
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
    const vTan = Math.tan((this.camera.fov * Math.PI) / 360);
    const hTan = vTan * aspect;
    const hNeedX = (19.5 * 1.25) / Math.max(0.22, hTan);
    const hNeedZ = (14.5 * 1.65) / Math.max(0.35, vTan);
    const height = Math.max(48, hNeedX, hNeedZ);
    return {
      pos: new THREE.Vector3(0, height, height * 0.04),
      look: new THREE.Vector3(0, 0, 2.2), // Frame loop slightly above bottom shop card
    };
  }

  startTrailPreview({ vehicleId, trailId, vfxId = 'vfx_dust' }) {
    // Clear level landmarks & mystery boxes so desert stage showcases the trail cleanly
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

    // Add tasteful pixel-stacked desert landmarks well outside the figure-8 loop for spatial depth
    const decorSpots = [
      { type: 'cactus', x: -25, z: -14, scale: 1.15, rotation: 0.4 },
      { type: 'palm', x: 25, z: -13, scale: 1.05, rotation: 1.8 },
      { type: 'windmill', x: -24, z: 15, scale: 1.0, rotation: 0.5 },
      { type: 'tent', x: 24, z: 14, scale: 1.05, rotation: -0.7 },
      { type: 'boulder', x: 0, z: -20, scale: 1.1, rotation: 0.6 },
      { type: 'signpost', x: 0, z: 20, scale: 1.0, rotation: 2.1 },
    ];
    for (const lm of decorSpots) {
      const built = createLandmark(lm);
      this.levelGroup.add(built.mesh);
      if (built.update) this.landmarkUpdaters.push(built.update);
    }

    this.setVehicle(vehicleId);
    this.playerTrail.setTrailStyle(trailId, 1.08, vfxId);
    this.playerTrail.reset();

    this.trailPreviewPhase = 0.25;
    this.trailPreviewTime = 0;
    this.trailPreviewCamMode = 'chase';
    this.trailPreviewCamBlend = 1;

    // Pre-seed a crisp initial ribbon behind the kart so frame 1 already showcases the trail!
    const seedCount = 46;
    const seedSpan = 1.85;
    for (let i = seedCount; i >= 0; i--) {
      const ph = this.trailPreviewPhase - (i / seedCount) * seedSpan;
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
    cameraMode = 'chase',
    speedMult = 1,
    spinAngleOffset = 0,
    iceDriftActive = false,
    shieldActive = false,
  } = {}) {
    if (cameraMode !== this.trailPreviewCamMode) {
      this.trailPreviewCamMode = cameraMode;
      this.trailPreviewCamBlend = 0;
    }

    // Settlement view runs at EXACTLY half speed (0.5x) of gameplay chase view!
    const angularRate = (cameraMode === 'result' ? 0.26 : 0.52) * speedMult;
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
        const sp = 1 + 0.04 * Math.sin(this.trailPreviewTime * 5.0);
        this.shieldAura.scale.set(sp, sp, sp);
      }
    }

    this.playerTrail.pushPoint(pose.x, pose.z, this.trailPreviewTime, pose.heading);
    // Keep a generous rolling loop tail (~100 blocks) so preview runs smoothly forever
    while (this.playerTrail.blocks.length > 100) {
      this.playerTrail.blocks.shift();
    }
    this.playerTrail.updateSparks(dt);
    this.playerTrail.rebuildVertices(this.trailPreviewTime, false, true);

    const targetPose = cameraMode === 'result'
      ? this.getTrailPreviewResultPose()
      : this.getChasePose({ x: pose.x, z: pose.z }, pose.heading);

    if (this.trailPreviewCamBlend < 1) {
      this.trailPreviewCamBlend = Math.min(1, this.trailPreviewCamBlend + dt * 3.0);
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

  render({ mode = 'GAME', shakeX = 0, shakeY = 0 }) {
    if (this.contextLost) return;
    const w = this.screenWidth;
    const h = this.screenHeight;

    this.renderer.setScissorTest(false);
    this.renderer.setViewport(0, 0, w, h);
    this.renderer.setClearColor(mode === 'SHOWCASE' ? '#7CC6FE' : '#EAD098', 1);
    this.renderer.clear(true, true, true);

    if (mode === 'GAME') {
      // Fullscreen 100% 3D viewport (no reserved bottom control bar)
      this.renderer.setViewport(shakeX, shakeY, w, h);
      this.renderer.render(this.scene, this.camera);
    } else if (mode === 'HOME') {
      this.renderer.setViewport(0, 0, w, h);
      this.renderer.render(this.scene, this.camera);
    } else if (mode === 'SHOWCASE') {
      this.renderer.setViewport(shakeX, shakeY, w, h);
      this.renderer.render(this.showcaseScene, this.showcaseCamera);
    }

    // Composite fullscreen 2D UI layer cleanly on top
    if (this.uiQuad) {
      this.renderer.clearDepth();
      this.renderer.setViewport(0, 0, w, h);
      this.renderer.render(this.uiScene, this.uiCamera);
    }
  }
}
