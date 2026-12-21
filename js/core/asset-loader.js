import THREE from '../libs/three';

// Canonical asset registry matching ASSETS_MANIFEST.md (all 33 2D assets deployed under assets/)
// Tier 1 (home/gameplay critical) loads immediately; Tier 2 warms up in staggered background batches
// or immediately on-demand when entering Shop / Lottery / Check-in.
export const ASSET_REGISTRY = {
  // === 1. Environment & World Ground Decals ===
  env_sand: { path: 'assets/textures/env/sand_desert_tile.jpg', repeat: true, priority: 1, group: 'core' },
  world_start_beacon: { path: 'assets/vfx/world/ring_start_beacon.png', priority: 1, group: 'core' },
  world_end_beacon: { path: 'assets/vfx/world/ring_end_beacon.png', priority: 2, group: 'game' },
  world_showcase_holo: { path: 'assets/vfx/world/showcase_holo_ring.png', priority: 2, group: 'lottery' },
  world_mystery_box: { path: 'assets/vfx/world/box_mystery_question.png', priority: 1, group: 'core' },

  // === 2. 3D Trail & Particle VFX Sprites ===
  trail_chevron_energy: { path: 'assets/vfx/trails/trail_chevron_energy.png', priority: 1, group: 'core' },
  trail_tread_sand: { path: 'assets/vfx/trails/trail_tread_sand.png', priority: 1, group: 'core' },
  particle_dust: { path: 'assets/vfx/particles/particle_dust.png', priority: 1, group: 'core' },
  particle_glow_orb: { path: 'assets/vfx/particles/particle_glow_orb.png', priority: 2, group: 'game' },
  particle_sakura_petal: { path: 'assets/vfx/particles/particle_sakura_petal.png', priority: 2, group: 'game' },
  particle_flame_ember: { path: 'assets/vfx/particles/particle_flame_ember.png', priority: 2, group: 'game' },
  particle_star_spark: { path: 'assets/vfx/particles/particle_star_spark.png', priority: 2, group: 'lottery' },
  particle_cyber_rune: { path: 'assets/vfx/particles/particle_cyber_rune.png', priority: 2, group: 'lottery' },

  // === 3. Lottery & SSR Visual Effect Overlays ===
  ui_ssr_flare: { path: 'assets/vfx/ui/fx_ssr_flare.png', priority: 2, group: 'lottery' },
  ui_shockwave_ring: { path: 'assets/vfx/ui/fx_shockwave_ring.png', priority: 2, group: 'lottery' },
  ui_light_pillar: { path: 'assets/vfx/ui/fx_light_pillar.png', priority: 2, group: 'lottery' },
  ui_lottery_bg: { path: 'assets/vfx/ui/bg_lottery_neon.jpg', priority: 2, group: 'lottery' },
  ui_splat_ink: { path: 'assets/vfx/ui/fx_splat_ink.png', priority: 2, group: 'game' },
  ui_poison_vignette: { path: 'assets/vfx/ui/fx_poison_vignette.png', priority: 2, group: 'game' },
  ui_ice_vignette: { path: 'assets/vfx/ui/fx_ice_vignette.png', priority: 2, group: 'game' },
  ui_logo_title: { path: 'assets/ui/logo_title.png', priority: 1, group: 'core' },

  // === 4. 2D Shop / Lottery / Check-in / Item Icons ===
  icon_item_drone: { path: 'assets/icons/items/icon_drone.png', priority: 2, group: 'icons' },
  icon_item_ghostGuide: { path: 'assets/icons/items/icon_ghost.png', priority: 2, group: 'icons' },
  icon_item_wideWheel: { path: 'assets/icons/items/icon_widewheel.png', priority: 2, group: 'icons' },
  icon_item_radarPulse: { path: 'assets/icons/items/icon_radar_pulse.png', priority: 2, group: 'icons' },
  icon_item_shield: { path: 'assets/icons/items/icon_shield.png', priority: 2, group: 'icons' },
  icon_coin_sm: { path: 'assets/icons/items/icon_coin_sm.png', priority: 2, group: 'icons' },
  icon_coin_lg: { path: 'assets/icons/items/icon_coin_lg.png', priority: 2, group: 'icons' },

  icon_vehicle_desert_kart: { path: 'assets/icons/vehicles/icon_desert_kart.png', priority: 2, group: 'icons' },
  icon_vehicle_farm_tractor: { path: 'assets/icons/vehicles/icon_farm_tractor.png', priority: 2, group: 'icons' },
  icon_vehicle_snow_plow: { path: 'assets/icons/vehicles/icon_snow_plow.png', priority: 2, group: 'icons' },
  icon_vehicle_banana_boat: { path: 'assets/icons/vehicles/icon_banana_boat.png', priority: 2, group: 'icons' },
  icon_vehicle_cyber_moto: { path: 'assets/icons/vehicles/icon_cyber_moto.png', priority: 2, group: 'icons' },
  icon_vehicle_ufo_saucer: { path: 'assets/icons/vehicles/icon_ufo_saucer.png', priority: 2, group: 'icons' },

  icon_trail_sand_orange: { path: 'assets/icons/trails/icon_sand_orange.png', priority: 2, group: 'icons' },
  icon_trail_mint_wave: { path: 'assets/icons/trails/icon_mint_wave.png', priority: 2, group: 'icons' },
  icon_trail_sakura_ribbon: { path: 'assets/icons/trails/icon_sakura_ribbon.png', priority: 2, group: 'icons' },
  icon_trail_flame_scorch: { path: 'assets/icons/trails/icon_flame_scorch.png', priority: 2, group: 'icons' },
  icon_trail_rainbow_prism: { path: 'assets/icons/trails/icon_rainbow_prism.png', priority: 2, group: 'icons' },
  icon_trail_cyber_rune: { path: 'assets/icons/trails/icon_cyber_rune.png', priority: 2, group: 'icons' },

  // === 5. Mystery Box Random Event Icons ===
  icon_event_banana: { path: 'assets/icons/events/icon_event_banana.png', priority: 2, group: 'game' },
  icon_event_mushroom: { path: 'assets/icons/events/icon_event_mushroom.png', priority: 2, group: 'game' },
  icon_event_ink: { path: 'assets/icons/events/icon_event_ink.png', priority: 2, group: 'game' },
  icon_event_chili: { path: 'assets/icons/events/icon_event_chili.png', priority: 2, group: 'game' },
  icon_event_ice: { path: 'assets/icons/events/icon_event_ice.png', priority: 2, group: 'game' },

  // === 6. Sprite Stacking (HD-Voxel) Demo Sheets ===
  stack_vehicle_desert_kart: { path: 'assets/stacks/vehicles/desert_kart.png', priority: 1, group: 'core', pixelated: true },
  stack_landmark_cactus: { path: 'assets/stacks/landmarks/cactus.png', priority: 1, group: 'core', pixelated: true },
};

function createNativeImage() {
  if (typeof wx !== 'undefined' && typeof wx.createImage === 'function') {
    return wx.createImage();
  }
  if (typeof Image !== 'undefined') {
    return new Image();
  }
  return null;
}

class AssetLoader {
  constructor() {
    this.images = {}; // key -> { img, loaded, failed }
    this.textures = {}; // key -> THREE.Texture (created ONLY once image is decoded)
    this.listeners = {}; // key -> [fn]
    this.anyLoadedCallback = null;
    this.lazyQueue = [];
    this.lazyTimer = null;
  }

  setOnAnyImageLoaded(fn) {
    this.anyLoadedCallback = fn;
  }

  // Load only Home-critical assets immediately; warm up secondary assets gently in background
  preloadAll() {
    const keys = Object.keys(ASSET_REGISTRY);
    this.lazyQueue = [];
    for (const key of keys) {
      if (ASSET_REGISTRY[key].priority === 1) {
        this.loadImage(key);
      } else {
        this.lazyQueue.push(key);
      }
    }
    this.scheduleLazyBatch(650);
  }

  scheduleLazyBatch(delayMs = 140) {
    if (this.lazyTimer || this.lazyQueue.length === 0) return;
    this.lazyTimer = setTimeout(() => {
      this.lazyTimer = null;
      let loadedInTick = 0;
      while (this.lazyQueue.length > 0 && loadedInTick < 2) {
        const key = this.lazyQueue.shift();
        if (!this.images[key]) {
          this.loadImage(key);
          loadedInTick += 1;
        }
      }
      if (this.lazyQueue.length > 0) {
        this.scheduleLazyBatch(130);
      }
    }, delayMs);
  }

  // Immediately prioritize assets needed for a specific screen ('lottery' | 'icons' | 'game')
  preloadGroup(group) {
    const keys = Object.keys(ASSET_REGISTRY);
    for (const key of keys) {
      if (ASSET_REGISTRY[key].group === group && !this.images[key]) {
        this.loadImage(key);
      }
    }
  }

  loadImage(key) {
    const meta = ASSET_REGISTRY[key];
    if (!meta) return null;
    if (this.images[key]) return this.images[key];

    const img = createNativeImage();
    if (!img) return null;

    const entry = { img, loaded: false, failed: false };
    this.images[key] = entry;

    img.onload = () => {
      entry.loaded = true;
      const cbs = this.listeners[key];
      if (cbs) {
        delete this.listeners[key];
        for (const fn of cbs) {
          try { fn(img); } catch (e) { console.warn('Asset callback error:', key, e); }
        }
      }
      if (this.anyLoadedCallback) {
        try { this.anyLoadedCallback(key); } catch (e) {}
      }
    };
    img.onerror = () => {
      entry.failed = true;
      delete this.listeners[key];
    };
    img.src = meta.path;
    return entry;
  }

  // Returns ready Image if decoded, else null
  getImage(key, fallbackKey = null) {
    if (key) {
      const entry = this.images[key] || this.loadImage(key);
      if (entry && entry.loaded && !entry.failed) {
        return entry.img;
      }
    }
    if (fallbackKey) {
      return this.getImage(fallbackKey, null);
    }
    return null;
  }

  ensureTextureFromLoadedImage(key, { repeatX = 1, repeatY = 1 } = {}) {
    const meta = ASSET_REGISTRY[key];
    const entry = this.images[key];
    if (!meta || !entry || !entry.loaded || entry.failed) return null;

    let tex = this.textures[key];
    if (!tex) {
      tex = new THREE.Texture(entry.img);
      tex.minFilter = meta.pixelated ? THREE.NearestFilter : THREE.LinearFilter;
      tex.magFilter = meta.pixelated ? THREE.NearestFilter : THREE.LinearFilter;
      tex.generateMipmaps = false;
      if (meta.repeat || repeatX !== 1 || repeatY !== 1) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
      }
      tex.needsUpdate = true;
      this.textures[key] = tex;
    } else if (repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(repeatX, repeatY);
    }
    return tex;
  }

  // Returns a READY THREE.Texture ONLY if already decoded (never returns an unloaded 0x0 texture!).
  // If still loading, returns null immediately and invokes onReady(tex) asynchronously when decoded.
  getTexture(key, { repeatX = 1, repeatY = 1, onReady = null } = {}) {
    const meta = ASSET_REGISTRY[key];
    if (!meta) return null;

    const entry = this.images[key] || this.loadImage(key);
    if (!entry || entry.failed) return null;

    if (entry.loaded) {
      const tex = this.ensureTextureFromLoadedImage(key, { repeatX, repeatY });
      if (tex && onReady) {
        try { onReady(tex); } catch (e) { console.warn('Texture onReady error:', key, e); }
      }
      return tex;
    }

    if (onReady) {
      if (!this.listeners[key]) this.listeners[key] = [];
      this.listeners[key].push(() => {
        const tex = this.ensureTextureFromLoadedImage(key, { repeatX, repeatY });
        if (tex) onReady(tex);
      });
    }
    return null;
  }

  getTextureWithFallback(primaryKey, fallbackKey, opts = {}) {
    const primary = this.getTexture(primaryKey, opts);
    if (primary) return primary;
    if (fallbackKey) {
      return this.getTexture(fallbackKey, { repeatX: opts.repeatX, repeatY: opts.repeatY });
    }
    return null;
  }
}

export const assetLoader = new AssetLoader();
