import THREE from '../libs/three';

// Canonical asset registry matching ASSETS_MANIFEST.md (2D VFX, icons, HD-Voxel sprite stacks & 16-bit Pixel UI)
// Tier 1 (home/gameplay critical) loads immediately; Tier 2 warms up in staggered background batches
// or immediately on-demand when entering Shop / Lottery / Check-in / Levels.
export const ASSET_REGISTRY = {
  // === 1. Environment & World Ground Decals ===
  env_sand: { path: 'assets/textures/env/sand_desert_tile.jpg', repeat: true, priority: 1, group: 'core' },
  world_start_beacon: { path: 'assets/vfx/world/ring_start_beacon.png', priority: 1, group: 'core' },
  world_end_beacon: { path: 'assets/vfx/world/ring_end_beacon.png', priority: 2, group: 'game' },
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

  // === 3. Screen VFX Overlays & Main Logo ===
  ui_splat_ink: { path: 'assets/vfx/ui/fx_splat_ink.png', priority: 2, group: 'game' },
  ui_poison_vignette: { path: 'assets/vfx/ui/fx_poison_vignette.png', priority: 2, group: 'game' },
  ui_ice_vignette: { path: 'assets/vfx/ui/fx_ice_vignette.png', priority: 2, group: 'game' },
  ui_logo_title: { path: 'assets/ui/logo_title.png', priority: 1, group: 'core' },
  ui_cadpa_age_8: { path: 'assets/ui/cadpa_age_8.png', priority: 1, group: 'core' },

  // === 3B. Classic 16-bit Pixel UI Kit (Unified CC0 Pocket Panels Oak Cream + Retro Pixel Art) ===
  px_panel_window: { path: 'assets/ui/pixel/pack_panel_window.png', priority: 1, group: 'core' },
  px_panel_gold_card: { path: 'assets/ui/pixel/pack_panel_gold.png', priority: 1, group: 'core' },
  px_panel_dialog: { path: 'assets/ui/pixel/pack_panel_dialog.png', priority: 1, group: 'core' },
  px_panel_inset: { path: 'assets/ui/pixel/pack_panel_inset.png', priority: 1, group: 'core' },
  px_btn_wood: { path: 'assets/ui/pixel/pack_btn_wood.png', priority: 1, group: 'core' },
  px_btn_disabled: { path: 'assets/ui/pixel/pack_btn_disabled.png', priority: 1, group: 'core' },
  px_btn_orange: { path: 'assets/ui/pixel/pack_btn_orange.png', priority: 1, group: 'core' },
  px_btn_blue: { path: 'assets/ui/pixel/pack_btn_blue.png', priority: 1, group: 'core' },
  px_btn_green: { path: 'assets/ui/pixel/pack_btn_green.png', priority: 1, group: 'core' },
  px_btn_red: { path: 'assets/ui/pixel/pack_btn_red.png', priority: 1, group: 'core' },
  px_btn_cream: { path: 'assets/ui/pixel/pack_btn_cream.png', priority: 1, group: 'core' },
  px_icon_frame: { path: 'assets/ui/pixel/pack_icon_frame.png', priority: 1, group: 'core' },
  px_icon_frame_sel: { path: 'assets/ui/pixel/pack_icon_frame_sel.png', priority: 1, group: 'core' },
  px_bar_frame: { path: 'assets/ui/pixel/pack_bar_frame.png', priority: 1, group: 'core' },
  px_bar_fill_xp: { path: 'assets/ui/pixel/pack_bar_fill_xp.png', priority: 1, group: 'core' },
  px_bar_fill_prog: { path: 'assets/ui/pixel/pack_bar_fill_prog.png', priority: 1, group: 'core' },
  px_coin: { path: 'assets/ui/pixel/px_coin.png', priority: 1, group: 'core' },
  px_heart_full: { path: 'assets/ui/pixel/px_heart_full.png', priority: 1, group: 'core' },
  px_heart_empty: { path: 'assets/ui/pixel/px_heart_empty.png', priority: 1, group: 'core' },
  px_panel_ornate: { path: 'assets/ui/pixel/panel_cream_ornate.png', priority: 1, group: 'core' },
  px_panel_gold: { path: 'assets/ui/pixel/panel_gold_ssr.png', priority: 1, group: 'core' },
  px_bg_menu_desert: { path: 'assets/ui/pixel/bg_menu_desert_pixel.jpg', priority: 2, group: 'icons' },
  px_bg_lottery_retro: { path: 'assets/ui/pixel/bg_lottery_retro_pixel.jpg', priority: 2, group: 'lottery' },
  px_slot_cabinet: { path: 'assets/ui/pixel/slot_cabinet_frame.png', priority: 1, group: 'core' },
  px_home_slot_cabinet: { path: 'assets/ui/pixel/home_slot_cabinet.png', priority: 1, group: 'core' },
  px_slot_lever_mount: { path: 'assets/ui/pixel/slot_lever_mount.png', priority: 1, group: 'core' },
  px_slot_lever_knob: { path: 'assets/ui/pixel/slot_lever_knob.png', priority: 1, group: 'core' },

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

  // === 6. Full HD-Voxel Sprite Stacking Sheets (All 6 Vehicles + All 6 Landmarks) ===
  stack_vehicle_desert_kart: { path: 'assets/stacks/vehicles/desert_kart.png', priority: 1, group: 'core', pixelated: true },
  stack_vehicle_farm_tractor: { path: 'assets/stacks/vehicles/farm_tractor.png', priority: 2, group: 'icons', pixelated: true },
  stack_vehicle_snow_plow: { path: 'assets/stacks/vehicles/snow_plow.png', priority: 2, group: 'icons', pixelated: true },
  stack_vehicle_banana_boat: { path: 'assets/stacks/vehicles/banana_boat.png', priority: 2, group: 'icons', pixelated: true },
  stack_vehicle_cyber_moto: { path: 'assets/stacks/vehicles/cyber_moto.png', priority: 2, group: 'lottery', pixelated: true },
  stack_vehicle_ufo_saucer: { path: 'assets/stacks/vehicles/ufo_saucer.png', priority: 2, group: 'lottery', pixelated: true },

  stack_landmark_cactus: { path: 'assets/stacks/landmarks/cactus.png', priority: 1, group: 'core', pixelated: true },
  stack_landmark_windmill: { path: 'assets/stacks/landmarks/windmill.png', priority: 1, group: 'core', pixelated: true },
  stack_landmark_signpost: { path: 'assets/stacks/landmarks/signpost.png', priority: 1, group: 'core', pixelated: true },
  stack_landmark_tent: { path: 'assets/stacks/landmarks/tent.png', priority: 1, group: 'core', pixelated: true },
  stack_landmark_boulder: { path: 'assets/stacks/landmarks/boulder.png', priority: 1, group: 'core', pixelated: true },
  stack_landmark_palm: { path: 'assets/stacks/landmarks/palm.png', priority: 1, group: 'core', pixelated: true },

  // === 7. HD-Voxel Sprite Stacking Adventure Hazards & Black Hole ===
  stack_hazard_meteor: { path: 'assets/stacks/hazards/meteor.png', priority: 2, group: 'game', pixelated: true },
  stack_hazard_spike: { path: 'assets/stacks/hazards/spike.png', priority: 2, group: 'game', pixelated: true },
  stack_hazard_bomb: { path: 'assets/stacks/hazards/bomb.png', priority: 2, group: 'game', pixelated: true },
  stack_hazard_mine: { path: 'assets/stacks/hazards/mine.png', priority: 2, group: 'game', pixelated: true },
  stack_hazard_blackhole: { path: 'assets/stacks/hazards/blackhole.png', priority: 2, group: 'game', pixelated: true },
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
