import THREE from '../libs/three';

// Canonical asset registry matching ASSETS_MANIFEST.md (all 33 2D assets deployed under assets/)
export const ASSET_REGISTRY = {
  // === 1. Environment & World Ground Decals ===
  env_sand: { path: 'assets/textures/env/sand_desert_tile.jpg', repeat: true },
  world_start_beacon: { path: 'assets/vfx/world/ring_start_beacon.png' },
  world_end_beacon: { path: 'assets/vfx/world/ring_end_beacon.png' },
  world_showcase_holo: { path: 'assets/vfx/world/showcase_holo_ring.png' },

  // === 2. 3D Trail & Particle VFX Sprites ===
  trail_chevron_energy: { path: 'assets/vfx/trails/trail_chevron_energy.png' },
  trail_tread_sand: { path: 'assets/vfx/trails/trail_tread_sand.png' },
  particle_dust: { path: 'assets/vfx/particles/particle_dust.png' },
  particle_glow_orb: { path: 'assets/vfx/particles/particle_glow_orb.png' },
  particle_sakura_petal: { path: 'assets/vfx/particles/particle_sakura_petal.png' },
  particle_flame_ember: { path: 'assets/vfx/particles/particle_flame_ember.png' },
  particle_star_spark: { path: 'assets/vfx/particles/particle_star_spark.png' },
  particle_cyber_rune: { path: 'assets/vfx/particles/particle_cyber_rune.png' },

  // === 3. Lottery & SSR Visual Effect Overlays ===
  ui_ssr_flare: { path: 'assets/vfx/ui/fx_ssr_flare.png' },
  ui_shockwave_ring: { path: 'assets/vfx/ui/fx_shockwave_ring.png' },
  ui_light_pillar: { path: 'assets/vfx/ui/fx_light_pillar.png' },
  ui_lottery_bg: { path: 'assets/vfx/ui/bg_lottery_neon.jpg' },

  // === 4. 2D Shop / Lottery / Check-in / Item Icons ===
  icon_item_drone: { path: 'assets/icons/items/icon_drone.png' },
  icon_item_ghostGuide: { path: 'assets/icons/items/icon_ghost.png' },
  icon_item_wideWheel: { path: 'assets/icons/items/icon_widewheel.png' },
  icon_coin_sm: { path: 'assets/icons/items/icon_coin_sm.png' },
  icon_coin_lg: { path: 'assets/icons/items/icon_coin_lg.png' },

  icon_vehicle_desert_kart: { path: 'assets/icons/vehicles/icon_desert_kart.png' },
  icon_vehicle_farm_tractor: { path: 'assets/icons/vehicles/icon_farm_tractor.png' },
  icon_vehicle_snow_plow: { path: 'assets/icons/vehicles/icon_snow_plow.png' },
  icon_vehicle_banana_boat: { path: 'assets/icons/vehicles/icon_banana_boat.png' },
  icon_vehicle_cyber_moto: { path: 'assets/icons/vehicles/icon_cyber_moto.png' },
  icon_vehicle_ufo_saucer: { path: 'assets/icons/vehicles/icon_ufo_saucer.png' },

  icon_trail_sand_orange: { path: 'assets/icons/trails/icon_sand_orange.png' },
  icon_trail_mint_wave: { path: 'assets/icons/trails/icon_mint_wave.png' },
  icon_trail_sakura_ribbon: { path: 'assets/icons/trails/icon_sakura_ribbon.png' },
  icon_trail_flame_scorch: { path: 'assets/icons/trails/icon_flame_scorch.png' },
  icon_trail_rainbow_prism: { path: 'assets/icons/trails/icon_rainbow_prism.png' },
  icon_trail_cyber_rune: { path: 'assets/icons/trails/icon_cyber_rune.png' },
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
  }

  preloadAll() {
    const keys = Object.keys(ASSET_REGISTRY);
    for (const key of keys) {
      this.loadImage(key);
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
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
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
