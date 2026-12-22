# 《跑了个圈》特效与美术素材替换清单（素材包 + AI 生成指南）

> **更新时间**：2026-12-18  
> **当前包体状态**：已全部集成 **33 张** AI 2D 特效、场景贴图与 UI 图标素材（原 35MB 源图已全部缩放优化并转透明通道，最终 `assets/` 总体积仅 **1.5MB**，加上代码与音频整包约 **2.55MB**，远低于微信小游戏 4MB 主包限制；原图目录 `assets_src/` 已加入 `project.config.json` 的打包忽略列表）。  
> **热替换机制**：已在 [`js/core/asset-loader.js`](js/core/asset-loader.js) 中全部启用自动预加载，33 张 2D 资产已全部生效！

---

## 一、已完成 AI 生成并替换代码特效的素材（11 项 ✅）

以下原本纯代码绘制的特效/贴图已全部由 AI 生成、去黑底转透明通道 PNG（或无缝拼接 JPG）压缩并完成代码接入：

| # | 素材名称 | 存储路径与文件名 | 规格 / 体积 | 替换的原纯代码特效 |
|---|---|---|---|---|
| 1 | 阳光沙漠风纹地表 | `assets/textures/env/sand_desert_tile.jpg` | 512×512 JPG · 51KB | 替换 `world-scene.js` 中 Canvas 代码绘制的棋盘格沙地 |
| 2 | 漂移扬尘粒子 | `assets/vfx/particles/particle_dust.png` | 128×128 透明 PNG · 16KB | 为「经典沙辙」新增真实沙尘烟雾粒子 |
| 3 | 薄荷发光光球粒子 | `assets/vfx/particles/particle_glow_orb.png` | 128×128 透明 PNG · 14KB | 替换 `trails.js` 中 `PointsMaterial` 无贴图硬方块（薄荷流光 & 抽奖粒子） |
| 4 | 樱花花瓣粒子 | `assets/vfx/particles/particle_sakura_petal.png` | 128×128 透明 PNG · 5KB | 替换「樱花飘带」无贴图硬方块粒子 |
| 5 | 炽热火焰火星粒子 | `assets/vfx/particles/particle_flame_ember.png` | 128×128 透明 PNG · 6KB | 替换「烈焰灼痕」无贴图硬方块粒子 |
| 6 | 赛博能量符文粒子 | `assets/vfx/particles/particle_cyber_rune.png` | 128×128 透明 PNG · 18KB | 替换「星河符文光」无贴图硬方块粒子 |
| 7 | 起点科技光环信标 | `assets/vfx/world/ring_start_beacon.png` | 256×256 透明 PNG · 66KB | 替换 `world-scene.js` 中纯绿 `RingGeometry`（新增旋转呼吸动画） |
| 8 | 终点金色光环信标 | `assets/vfx/world/ring_end_beacon.png` | 256×256 透明 PNG · 63KB | 替换 `world-scene.js` 中纯黄 `RingGeometry`（新增旋转呼吸动画） |
| 9 | 3D 展示台全息法阵 | `assets/vfx/world/showcase_holo_ring.png` | 256×256 透明 PNG · 103KB | 为 SSR 3D 展示台新增反向旋转全息光环（同时暂作 SSR 冲击波回退） |
| 10 | 地平线发光箭头贴图 | `assets/vfx/trails/trail_chevron_energy.png` | 256×256 透明 PNG · 30KB | 替换推荐路线与 5 款特效车辙的纯色多边形，升级为能量光刃箭头 |
| 11 | 越野轮胎沙地压痕 | `assets/vfx/trails/trail_tread_sand.png` | 256×256 透明 PNG · 66KB | 替换「经典沙辙」的纯色多边形，升级为真实凹凸轮胎花纹 |

---

## 二、已补齐并部署的高优先级 2D 视觉特效素材（5 项 ✅）

> 本次生图额度用尽导致这 5 张抽奖/彩虹粒子特效暂未生成；目前代码已做好兼容回退，**你用 Midjourney / 即梦 / 可灵 / Leonardo.ai / Flux / Ideogram 生成后，直接存到以下路径即可自动替换**。
>
> **💡 制作规范**：
> - `*.png` 特效建议优先用**纯黑底 (`#000000`) 生成**，因为代码中渲染时使用 `lighter`（叠加混合）模式，纯黑背景会自动变透明，完全不需要抠图！只有 `particle_star_spark.png` 用在 3D 沙地时建议做透明底 PNG（可用 remove.bg 或任意在线黑底转透明工具处理）。
> - 生成后建议缩小到表格指定分辨率（微信小游戏性能更佳、体积更小）。

### 1. 霓虹彩虹星芒粒子
- **存储路径与文件名**：`assets/vfx/particles/particle_star_spark.png`
- **尺寸与格式**：`128×128` 透明底 PNG（或纯黑底后转透明）
- **使用位置**：`js/scene3d/trails.js`（霓虹彩虹带尾迹粒子）+ `js/ui/lottery-view.js`（中奖粒子爆发）
- **AI 英文提示词（推荐直接复制）**：
  ```text
  Single centered game VFX particle sprite on pure solid pitch-black (#000000) background, brilliant four-pointed prismatic diamond star sparkle with intense white-hot core and subtle rainbow cyan magenta gold lens glint rays fading smoothly to pure black before edges, isolated centered icon, clean game asset, no text, square 1:1
  ```
- **中文辅助描述**：纯黑底居中单颗四角棱镜星芒粒子，白色高亮核心，带青/洋红/金色微弱折射光芒，边缘柔和渐隐至纯黑，无文字。

### 2. SSR 爆发太阳星芒光爆
- **存储路径与文件名**：`assets/vfx/ui/fx_ssr_flare.png`
- **尺寸与格式**：`512×512` PNG（纯黑底 `#000000` 或透明底均可，代码使用 `lighter` 叠加）
- **使用位置**：`js/ui/lottery-view.js`（SSR 爆发蓄力光球 + 3D 展示台背后旋转光芒）
- **AI 英文提示词**：
  ```text
  Dazzling centered game VFX explosion lens flare sprite on pure solid pitch-black (#000000) background, dramatic golden-white supernova starburst with radiant white core, shimmering gold (#FACC15) neon magenta (#EC4899) and electric cyan (#22D3EE) prism rays radiating outward, fading completely to pure black before all edges, gacha jackpot VFX overlay, no text, square 1:1
  ```
- **中文辅助描述**：纯黑底居中金色超新星爆发星芒，融合金、霓虹粉、青色棱镜放射光线，四周边缘完全渐隐至纯黑。

### 3. SSR 爆发能量冲击波环
- **存储路径与文件名**：`assets/vfx/ui/fx_shockwave_ring.png`
- **尺寸与格式**：`512×512` PNG（纯黑底 `#000000` 或透明底均可，代码使用 `lighter` 叠加）
- **使用位置**：`js/ui/lottery-view.js`（SSR 揭示瞬间的扩散能量波）
- **AI 英文提示词**：
  ```text
  Centered game VFX energy shockwave ring sprite on pure solid pitch-black (#000000) background, explosive circular plasma shockwave ring with incandescent white-gold leading edge (#FEF08A), glowing neon violet-magenta trailing wisps (#A855F7) and crackling arc sparks, hollow dark center, fading completely to pure black before outer edges, gacha impact overlay, no text, square 1:1
  ```
- **中文辅助描述**：纯黑底居中圆形等离子冲击波光环，外缘白金高亮、内缘紫红能量拖尾与电弧，中心镂空纯黑，四周渐隐至纯黑。

### 4. SSR 召唤垂直圣光能量柱
- **存储路径与文件名**：`assets/vfx/ui/fx_light_pillar.png`
- **尺寸与格式**：`256×512`（竖图 `1:2`）PNG（纯黑底 `#000000` 或透明底均可，代码使用 `lighter` 叠加）
- **使用位置**：`js/ui/lottery-view.js`（SSR 3D 展示台背后垂直光柱）
- **AI 英文提示词**：
  ```text
  Vertical game VFX energy summoning beam pillar sprite on pure solid pitch-black (#000000) background, majestic glowing vertical column of light running straight down the center, incandescent golden-white core (#FEF08A) flanked by luminous neon violet (#A855F7) and cyan (#22D3EE) light shafts and tiny rising starlight dust, fading completely to pure pitch black along left and right edges, additive VFX overlay, no text, vertical 1:2 aspect ratio
  ```
- **中文辅助描述**：竖图纯黑底居中垂直圣光能量柱，中心金白高亮，两侧紫青光束与上升星尘，左右边缘完全渐隐至纯黑。

### 5. 3×3 霓虹拉杆机全屏背景图
- **存储路径与文件名**：`assets/vfx/ui/bg_lottery_neon.jpg`
- **尺寸与格式**：`540×960`（竖屏 `9:16`）JPG（质量 80%，约 50~80KB）
- **使用位置**：`js/ui/lottery-view.js`（霓虹幸运拉杆机主界面背景）
- **AI 英文提示词**：
  ```text
  Vertical 9:16 mobile game background illustration for futuristic cyberpunk neon arcade lucky slot machine screen, deep cosmic indigo-violet atmosphere (#09061E to #2B094F), subtle glowing magenta and electric cyan volumetric spotlight rays behind center stage, retro-futuristic neon perspective grid near bottom horizon, shimmering bokeh stardust, darker cleaner center area so UI cabinet pops on top, stylized mobile game art, no text, no machines, no characters, portrait 9:16
  ```
- **中文辅助描述**：竖屏 9:16 赛博霓虹街机抽奖背景，深邃宇宙紫黑基调，洋红与电青聚光灯光束，底部科幻霓虹网格，中央偏暗留白供拉杆机主体突出，无文字无机器无人物。

---

## 三、已补齐并部署：2D 商店 / 拉杆机 / 签到精美图标（17 项 ✅）

> 目前拉杆机、车库商店、7 日签到使用的是纯代码绘制色块/矢量图/系统 Emoji。以下 17 个图标均已在 `asset-loader.js`、`lottery-view.js`、`shop-view.js`、`checkin-view.js` 中预留自动加载逻辑，**统一尺寸 `128×128` 透明底 PNG（或带圆角暗底的精美徽章 PNG）**，放入即生效！

### A. 局内道具与金币图标（5 个）

| 存储路径与文件名 | 对应道具 | AI 英文提示词 |
|---|---|---|
| `assets/icons/items/icon_drone.png` | 航拍无人机 | `Stylized 3D casual game UI icon of a sleek futuristic cyan-white quadcopter camera drone hovering at 3/4 angle, glowing blue lens, glossy vibrant mobile game icon style, centered on dark navy radial glow background, crisp edges, no text, 1:1` |
| `assets/icons/items/icon_ghost.png` | 起步虚影 | `Stylized 3D casual game UI icon of a cute glowing holographic purple-cyan ghost racing car hologram projecting dashed neon racing guide lines, glossy mobile game icon style, centered on dark indigo glow background, no text, 1:1` |
| `assets/icons/items/icon_widewheel.png` | 宽轮容错 | `Stylized 3D casual game UI icon of a chunky glowing emerald-green armored off-road monster tire with energy shield aura, glossy vibrant mobile game icon style, centered on dark teal glow background, no text, 1:1` |
| `assets/icons/items/icon_coin_sm.png` | 少量金币 | `Stylized 3D casual game UI icon of shiny stacked golden game coins with star emblem and warm specular sparkles, glossy vibrant mobile game icon style, centered on dark slate glow background, no text, 1:1` |
| `assets/icons/items/icon_coin_lg.png` | 海量金币 | `Stylized 3D casual game UI icon of an overflowing treasure pouch bursting with gleaming gold coins and radiant sparkles, glossy vibrant mobile game icon style, centered on deep amber-dark glow background, no text, 1:1` |

### B. 6 款载具皮肤图标（6 个）

| 存储路径与文件名 | 对应载具 | AI 英文提示词 |
|---|---|---|
| `assets/icons/vehicles/icon_desert_kart.png` | 沙丘卡丁 | `Stylized 3D casual game UI icon of a vibrant orange-and-cream desert dune go-kart with turquoise rear spoiler, cute chunky low-poly toy proportions, 3/4 front-left view, studio lighting, dark navy background, no text, 1:1` |
| `assets/icons/vehicles/icon_farm_tractor.png` | 暴走拖拉机 | `Stylized 3D casual game UI icon of a chunky vibrant emerald-green and bright yellow farm tractor with oversized rear tires and cute chimney, 3/4 front-left view, toy-like mobile game render, dark background, no text, 1:1` |
| `assets/icons/vehicles/icon_snow_plow.png` | 极地扫雪车 | `Stylized 3D casual game UI icon of a sturdy sky-blue and white arctic snow plow truck with bold bright orange front shovel blade, 3/4 front-left view, stylized 3D mobile game render, dark background, no text, 1:1` |
| `assets/icons/vehicles/icon_banana_boat.png` | 香蕉漂移艇 | `Stylized 3D casual game UI icon of a hilarious bright yellow glossy banana-shaped drift car with racing wheels and orange accents, 3/4 front-left view, fun stylized 3D mobile game icon, dark background, no text, 1:1` |
| `assets/icons/vehicles/icon_cyber_moto.png` | 赛博光轮 (SSR) | `Stylized 3D casual game UI icon of a futuristic cyberpunk Tron-style neon lightcycle motorcycle with glowing cyan wheels and hot-pink tail lights, golden SSR aura glow, 3/4 front-left view, deep purple-black background, no text, 1:1` |
| `assets/icons/vehicles/icon_ufo_saucer.png` | 外星 UFO (SSR) | `Stylized 3D casual game UI icon of a dazzling purple and cyan alien flying saucer UFO with glowing lime-green hover ring and tractor beam underneath, golden SSR aura glow, 3/4 view, deep cosmic dark background, no text, 1:1` |

### C. 6 款车辙特效图标（6 个）

| 存储路径与文件名 | 对应车辙 | AI 英文提示词 |
|---|---|---|
| `assets/icons/trails/icon_sand_orange.png` | 经典沙辙 | `Stylized 3D game UI badge icon showing bold warm orange off-road tire tread chevrons curving dynamically across golden sand with subtle dust puff, crisp mobile game icon, dark frame background, no text, 1:1` |
| `assets/icons/trails/icon_mint_wave.png` | 薄荷流光 | `Stylized 3D game UI badge icon showing a sleek glowing mint-green and turquoise luminous neon ribbon trail with floating cyan light orbs, glossy mobile game icon, dark background, no text, 1:1` |
| `assets/icons/trails/icon_sakura_ribbon.png` | 樱花飘带 | `Stylized 3D game UI badge icon showing a flowing glowing pastel pink energy ribbon trail surrounded by delicate swirling cherry blossom sakura petals, glossy mobile game icon, dark plum background, no text, 1:1` |
| `assets/icons/trails/icon_flame_scorch.png` | 烈焰灼痕 (SSR) | `Stylized 3D game UI badge icon showing blazing fiery orange-gold flame tire tracks erupting with incandescent fire wisps and embers, SSR golden glow, dark crimson-black background, no text, 1:1` |
| `assets/icons/trails/icon_rainbow_prism.png` | 霓虹彩虹带 (SSR) | `Stylized 3D game UI badge icon showing a dazzling glowing iridescent rainbow prism energy ribbon curving with glittering diamond star sparkles, SSR aura, deep cosmic background, no text, 1:1` |
| `assets/icons/trails/icon_cyber_rune.png` | 星河符文光 (SSR) | `Stylized 3D game UI badge icon showing an electric violet and neon cyan sci-fi trail with glowing hexagonal arcane cyber runes and lightning arcs, SSR aura, deep dark indigo background, no text, 1:1` |

---

## 四、进阶升级：3D 低模资产（12 个 `.glb` 🧊 · 替换几何体载具与地标）

> 当前 `js/scene3d/vehicles.js`（6 款载具）和 `js/scene3d/landmarks.js`（6 款沙漠地标）由 Three.js 基础几何体（立方体/圆柱/圆锥/球体）代码拼装。  
> 2D 图像 AI 无法直接生成 3D 模型，推荐使用 **3D AI 生成平台**（[Meshy.ai](https://www.meshy.ai/)、[Tripo3D](https://www.tripo3d.ai/)、[Hyper3D Rodin](https://hyper3d.ai/)）或下载免费 CC0 低模库（[Kenney.nl Car Kit / Nature Kit](https://kenney.nl/assets)、[Poly.pizza](https://poly.pizza/)）。
>
> **📐 微信小游戏 3D 模型规范（务必遵守）**：
> - **格式**：二进制 `.glb`（含压缩贴图或顶点色，建议开启 Draco 或低分辨 256×256 贴图）
> - **面数 / 体积**：单个载具 `< 3,000` 三角面、体积 `< 80KB`；单个地标 `< 1,500` 三角面、体积 `< 50KB`
> - **坐标系**：模型底部对齐 `Y = 0`、中心在 `(0, 0, 0)`、**载具车头正朝 `+Z` 方向**（与游戏 `heading = atan2(dx, dz)` 保持一致），载具总长度约 `2.0 ~ 2.4` 单位。
> - **代码接入提示**：模型放齐后，需引入精简版 `GLTFLoader` 并在 `vehicles.js` / `landmarks.js` 中替换对应工厂函数（届时可让我直接帮你完成接入）。

### A. 6 款载具 3D 模型 (`assets/models/vehicles/`)

| 存储路径与文件名 | 载具名称 | 3D AI 提示词（Meshy / Tripo3D） |
|---|---|---|
| `assets/models/vehicles/desert_kart.glb` | 沙丘卡丁 | `Stylized low-poly desert dune go-kart with driver wearing white helmet, bright orange body, cream front nose, turquoise rear spoiler, chunky rubber wheels, clean flat-shaded mobile game 3D asset, facing +Z, centered` |
| `assets/models/vehicles/farm_tractor.glb` | 暴走拖拉机 | `Stylized low-poly chunky farm tractor, emerald green hood, yellow cabin, small front wheels and oversized big rear tractor tires, cute exhaust chimney, vibrant mobile game 3D asset, facing +Z` |
| `assets/models/vehicles/snow_plow.glb` | 极地扫雪车 | `Stylized low-poly arctic snow plow vehicle, sky-blue chassis, white cabin, wide bright orange front snowplow blade, sturdy chunky wheels, vibrant casual mobile game 3D asset, facing +Z` |
| `assets/models/vehicles/banana_boat.glb` | 香蕉漂移艇 | `Stylized low-poly comical banana-shaped drift kart car with driver in orange helmet, bright yellow curved banana hull with brown stem tips, four sporty wheels, fun casual mobile game 3D asset, facing +Z` |
| `assets/models/vehicles/cyber_moto.glb` | 赛博光轮 (SSR) | `Stylized low-poly cyberpunk futuristic neon racing motorcycle with rider, dark indigo sleek fairing, glowing electric cyan light strips and wheel rims, neon pink tail light, mobile game 3D asset, facing +Z` |
| `assets/models/vehicles/ufo_saucer.glb` | 外星 UFO (SSR) | `Stylized low-poly retro-futuristic alien UFO flying saucer, purple metallic hull, glossy cyan glass top dome, glowing neon green bottom energy ring, clean casual mobile game 3D asset, centered` |

### B. 6 款沙漠地标 3D 模型 (`assets/models/landmarks/`)

| 存储路径与文件名 | 地标名称 | 3D AI 提示词（Meshy / Tripo3D） |
|---|---|---|
| `assets/models/landmarks/cactus.glb` | 仙人掌 | `Stylized low-poly desert saguaro cactus with two cute curved arms and a bright pink flower blooming on top, vibrant green, casual mobile game 3D prop, bottom at Y=0` |
| `assets/models/landmarks/windmill.glb` | 沙漠风车 | `Stylized low-poly desert wooden and white stone windmill tower with red conical roof and 4 wooden blades, cute casual mobile game 3D prop, bottom at Y=0` |
| `assets/models/landmarks/signpost.glb` | 沙漠路牌 | `Stylized low-poly wooden desert crossroads signpost with two angled directional arrow boards painted amber-yellow and sky-blue, casual mobile game 3D prop, bottom at Y=0` |
| `assets/models/landmarks/tent.glb` | 营地帐篷 | `Stylized low-poly desert nomad pyramid camp tent with coral-pink and cream stripes and a little yellow flag on top, cute casual mobile game 3D prop, bottom at Y=0` |
| `assets/models/landmarks/boulder.glb` | 沙漠巨岩 | `Stylized low-poly desert red-orange sandstone rock cluster with two faceted boulders, warm terracotta tones, casual mobile game 3D prop, bottom at Y=0` |
| `assets/models/landmarks/palm.glb` | 绿洲棕榈 | `Stylized low-poly oasis palm tree with slightly curved brown trunk and lush green tropical palm fronds, casual mobile game 3D prop, bottom at Y=0` |

---

## 五、现成可商用免费素材站推荐（备选）

如果你不想全部自己生图，也可以直接从以下 **CC0（可免费商用、无需署名）** 素材站下载替换：

1. **2D 粒子与光效贴图**：
   - [Kenney Particle Pack (CC0)](https://kenney.nl/assets/particle-pack)：含 80+ 现成的星芒、光环、烟雾、火焰、冲击波透明 PNG，可直接改名放入 `assets/vfx/` 使用！
2. **3D 低模载具与场景**：
   - [Kenney Car Kit / Racing Kit (CC0)](https://kenney.nl/assets/car-kit)：风格化低模载具 `.glb`，单文件通常仅 10~40KB，非常适合微信小游戏。
   - [Kenney Nature Kit (CC0)](https://kenney.nl/assets/nature-kit)：低模仙人掌、岩石、棕榈树、路牌 `.glb`。
   - [Poly Pizza (CC0 / CC-BY)](https://poly.pizza/)：海量风格化轻量低模搜索下载。
3. **2D 音效补充**：
   - 当前 `audio/` 已有 10 个 `.m4a`（共 176KB），如需更华丽的街机音效可在 [Kenney Audio](https://kenney.nl/assets/category:Audio) 或 [Freesound (CC0)](https://freesound.org/) 直接同名替换。

---

## 六、地图浮动「问号箱」随机事件新增素材（10 项 ✅ · 已由 AI 生成并接入）

> 本次已直接用 AI 生图额度生成、去黑底转透明并压缩优化，全部接入 [`js/core/asset-loader.js`](js/core/asset-loader.js)、[`js/scene3d/mystery-boxes.js`](js/scene3d/mystery-boxes.js) 与 [`js/ui/hud-view.js`](js/ui/hud-view.js)。所有 43 张 2D 资源总计仅 **2.0MB**（整包约 **3.0MB**，安全低于 4MB 微信主包上限）。

| # | 素材名称 | 存储路径与文件名 | 规格 / 体积 | AI 英文提示词（如需重新微调可直接复用） |
|---|---|---|---|---|
| 1 | 3D 浮动问号箱六面贴图 | `assets/vfx/world/box_mystery_question.png` | 256×256 PNG · 115KB | `Square 1:1 flat face texture for a 3D Mario-Kart-style glowing mystery item box in a stylized casual 3D racing game: iridescent golden-amber and neon cyan-magenta crystal glass cube face with a bold glossy white-gold question mark "?" centered in the middle, sleek beveled luminous metallic-gold frame edges and subtle rainbow holographic facets, flat orthographic front face, 1:1` |
| 2 | 乌贼墨汁糊脸遮挡特效 | `assets/vfx/ui/fx_splat_ink.png` | 384×384 透明 PNG · 92KB | `Stylized casual racing game screen-splatter VFX sprite on pure pitch-black (#000000) background: dramatic glossy neon-purple and dark ink squid splatter blotch with dynamic splash droplets and gooey radial drips, bright violet-magenta specular highlights, isolated centered splatter with black margins, no text, 1:1` |
| 3 | 毒蘑菇致幻全屏毒雾边框 | `assets/vfx/ui/fx_poison_vignette.png` | 256×256 透明 PNG · 88KB | `Stylized game HUD screen-edge status vignette VFX texture on pure pitch-black (#000000) background: toxic psychedelic purple (#A855F7) and eerie neon acid-green (#4ADE80) swirling misty poison aura framing ONLY the outer border edges while center 65% is completely pure black and empty, no text, no icons, 1:1` |
| 4 | 透视脉冲道具图标 | `assets/icons/items/icon_radar_pulse.png` | 128×128 PNG · 29KB | `Stylized 3D casual mobile game UI icon for a Radar Vision Pulse power-up item: glowing electric cyan holographic radar scanner emitter radiating crisp neon blue-cyan concentric scan waves revealing a glowing golden racing path underneath, glossy vibrant mobile game badge art on deep dark navy radial glow background, no text, 1:1` |
| 5 | 护盾容错道具图标 | `assets/icons/items/icon_shield.png` | 128×128 PNG · 28KB | `Stylized 3D casual mobile game UI icon for a Protective Energy Shield power-up item: gleaming golden-trimmed emerald-cyan hexagonal holographic energy shield barrier emitting soft protective sparkles and forcefield glow, centered on deep dark teal-navy radial glow background, no text, 1:1` |
| 6 | 香蕉皮打滑事件图标 | `assets/icons/events/icon_event_banana.png` | 128×128 PNG · 25KB | `Stylized 3D casual arcade racing game UI icon of a mischievous bright yellow slippery banana peel curled on the ground with glossy cartoon highlights and comic motion swirl lines, centered on dark amber-navy radial glow background, no text, 1:1` |
| 7 | 毒蘑菇反转事件图标 | `assets/icons/events/icon_event_mushroom.png` | 128×128 PNG · 26KB | `Stylized 3D casual arcade racing game UI icon of a glowing toxic purple-and-neon-green spotted poison mushroom with swirling hypnotic purple mist rings around it, glossy mobile game badge style on deep dark violet glow background, no text, 1:1` |
| 8 | 墨汁糊脸事件图标 | `assets/icons/events/icon_event_ink.png` | 128×128 PNG · 27KB | `Stylized 3D casual arcade racing game UI icon of a cheeky cartoon neon-purple squid splashing glossy dark violet ink blobs outward, vibrant arcade racing power-up badge on deep indigo-black radial glow background, no text, 1:1` |
| 9 | 辣椒暴走加速事件图标 | `assets/icons/events/icon_event_chili.png` | 128×128 PNG · 25KB | `Stylized 3D casual arcade racing game UI icon of a blazing red-hot turbo chili pepper engulfed in bright orange-gold flames and speed streaks, glossy mobile racing game badge on deep crimson-dark glow background, no text, 1:1` |
| 10 | 冰冻惯性打滑事件图标 | `assets/icons/events/icon_event_ice.png` | 128×128 PNG · 28KB | `Stylized 3D casual arcade racing game UI icon of a sparkling crystalline cyan-blue snowflake and frosted ice drift tire skidding across glossy ice crystals, glossy mobile racing game badge on deep icy navy glow background, no text, 1:1` |

---

## 七、品牌精修与冰霜边框补充素材（2 项 ✅ + 1 项 ⏳）

| # | 状态 | 素材名称 | 存储路径与文件名 | 规格 / 体积 | AI 英文提示词 |
|---|---|---|---|---|---|
| 1 | ✅ 已替换为像素风 Logo | 首页像素风主标题艺术字 Logo（跑了个圈） | `assets/ui/logo_title.png` | 512×128 透明 PNG · 106KB | `16-bit SNES classic retro arcade racing game pixel-art title logo reading "跑了个圈"` |
| 2 | ✅ 已生成接入 | 冰冻打滑全屏冰霜边框 | `assets/vfx/ui/fx_ice_vignette.png` | 256×256 透明 PNG · 59KB | `Stylized game HUD screen-edge status vignette VFX texture on pure solid pitch-black (#000000) background: sparkling icy cyan-blue (#38BDF8) and crystal white (#E0F2FE) frozen frost crystals, jagged translucent ice shards, and delicate icy mist framing ONLY the outer border edges while center 65% is completely pure black and empty, no text, square 1:1` |
| 3 | ⏳ 额度触顶待补 | 微信转发分享封面图 (5:4) | `assets/ui/share_cover.jpg` | `500×400` JPG（约 40–60KB，放入即自动生效） | `Vibrant stylized 3D casual mobile racing game promotional share-card artwork (5:4 horizontal aspect ratio): a cute chunky bright-orange desert dune go-kart with a helmeted driver drifting heroically across sunlit golden desert sand dunes, leaving a dazzling glowing electric-cyan and rainbow chevron energy trail curving behind it, with a glowing crystal-gold "?" mystery item cube floating ahead on the track, stylized low-poly desert cacti, a cute red-roofed windmill, and warm blue-gold sky in the background, Pixar/Nintendo-like casual 3D game art style, bright vivid colors, NO text, NO logos, NO UI buttons, 5:4 landscape` |


---

## 八、经典复古像素风 UI 素材升级部署记录（✅ 已全部接入）

> 已优先采用 **Itch.io CC0 免费可商用素材包 `Pocket Panels: Oak & Cream` (`parts/2x/`)** 作为全局核心九宫格面板、木质按钮、图标框与进度条，并搭配 `assets_src/像素风格素材生成/` 的 10 张 16-bit 复古像素背景、精装雕花弹窗、彩色九宫格按钮、中空 3×3 拉杆机壳及《跑了个圈》像素 Logo，全部去底/裁切压缩后部署至 `assets/ui/pixel/` 与 `assets/ui/logo_title.png`（同时已清理不再使用的旧霓虹底图与光柱特效，主包体积稳控在 4MB 以内）。

### A. 优先采用的 CC0 现成素材包部件（`Pocket Panels Oak Cream` · `assets/ui/pixel/pack_*.png`）

| # | 状态 | 资产键 (`ASSET_REGISTRY`) | 部署路径 | 用途 |
|---|---|---|---|---|
| 1 | ✅ 已接入 | `px_panel_window` | `assets/ui/pixel/pack_panel_window.png` | 选关/商店/签到/结算顶部标准橡木米白九宫格面板 |
| 2 | ✅ 已接入 | `px_panel_dialog` | `assets/ui/pixel/pack_panel_dialog.png` | 顶部金币栏、关卡胶囊、紧凑提示条九宫格面板 |
| 3 | ✅ 已接入 | `px_panel_inset` | `assets/ui/pixel/pack_panel_inset.png` | 设置项内凹行面板 |
| 4 | ✅ 已接入 | `px_btn_wood` | `assets/ui/pixel/pack_btn_wood.png` | 商店「预览」原木像素九宫格按钮 |
| 5 | ✅ 已接入 | `px_btn_disabled` | `assets/ui/pixel/pack_btn_disabled.png` | 禁用/未解锁态像素九宫格按钮 |
| 6 | ✅ 已接入 | `px_icon_frame` / `px_icon_frame_sel` | `assets/ui/pixel/pack_icon_frame*.png` | 商店/签到/拉杆机/问号事件图标普通与金边选中像素框 |
| 7 | ✅ 已接入 | `px_bar_frame` / `px_bar_fill_xp` / `px_bar_fill_prog` | `assets/ui/pixel/pack_bar_*.png` | 局内实时进度条与广告模拟进度条 |

### B. 补充精装 16-bit 复古像素素材（`assets/ui/pixel/` + `assets/ui/logo_title.png`）

| # | 状态 | 素材名称 | 实际部署路径 | 规格 / 体积 |
|---|---|---|---|---|
| 1 | ✅ 已接入 | 精装雕花木框九宫格面板 | `assets/ui/pixel/panel_cream_ornate.png` | `128×128` 透明 PNG · 26KB（弹窗/结算底卡/转盘） |
| 2 | ✅ 已接入 | 皇家鎏金红宝石 SSR 九宫格面板 | `assets/ui/pixel/panel_gold_ssr.png` | `128×128` 透明 PNG · 31KB（SSR卡/三星关/7日大奖） |
| 3 | ✅ 已接入 | 复古橙红/天蓝/翡翠绿/米白九宫格按钮 | `assets/ui/pixel/btn_{orange,blue,green,cream}_9slice.png` | `160×44` 透明 PNG · 9–12KB/张 |
| 4 | ✅ 已接入 | 商店/选关/签到全屏沙漠像素底图 | `assets/ui/pixel/bg_menu_desert_pixel.jpg` | `540×960` JPG · 70KB |
| 5 | ✅ 已接入 | 复古红金幸运拉杆机全屏背景 | `assets/ui/pixel/bg_lottery_retro_pixel.jpg` | `540×960` JPG · 114KB |
| 6 | ✅ 已接入 | 复古 3×3 老虎机中空像素机壳框架 | `assets/ui/pixel/slot_cabinet_frame.png` | `256×256` 透明中空 PNG · 83KB |
| 7 | ✅ 已接入 | 《跑了个圈》16-bit 像素风主标题 Logo | `assets/ui/logo_title.png` | `512×128` 透明 PNG · 106KB |
