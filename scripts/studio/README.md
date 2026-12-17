# 潮骨 12 制作补充

要重打完整离线包，用[根目录步骤](../../README.md)。下城原始场景、人物、机关、暗房及开场附加装配由 archipelago.py 引入的各独立模块生成。已配置同版 Sculta 与建模工具箱时，在源码根目录运行 `python scripts/studio/archipelago.py --cli <sculta.exe 绝对路径> --out <新的构建目录绝对路径>`，默认装配完整 city.glb；只选模块或 --only 只适合看局部，不可拿残集覆盖正式资产。先比对 archipelago.json、关节和材质再在工作副本替换 src/game/ebb/city.glb。音源与补录方法见[乐谱](../../docs/六桥夜航-乐谱与声源.md)。成品重打包无需重新生成模型或录制乐谱。

## 下方为初始城市与旧版本工作流（保留原文）

# 《断钟长夜》制作与复现

普通试玩使用单文件 `Embernight.html`。编辑时从游戏仓库根目录启动自己的静态服务，入口为 `src/index.html`。在 PowerShell 7 中运行以下命令可以重新打包。普通打包只需要 Node 和已有资源。

```powershell
$root = (Resolve-Path -LiteralPath '.').Path
$run = Join-Path $root ('work/embernight-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
node scripts/pack-embernight.mjs (Join-Path $run 'Embernight.html')
node scripts/studio/guide.mjs (Join-Path $run '按键映射.html')
```

[控制布局](../../src/game/bindings.js)定义键鼠、标准手柄与触屏操作。运行时输入、游戏内按键说明、训练提示、连段谱和[离线打印页](guide.mjs)共用这些数据。[默认布局和可改键位](../../src/game/layout.js)供游戏和打印页读取。玩家自定义布局只在本机生效。调整按键后运行 `node --test tests/guide.test.mjs tests/controls.test.mjs tests/interface.test.mjs`，再用同一份源码生成上述两个 HTML 文件。

## 实体与关节

- [平面图](../../src/game/plan.js)记录 13 个街区的切角、坐标、桥宽、障碍物和地标。[通路](../../src/game/land.js)求出相邻街区朝向与两端出口。门口碰撞、敌人寻路、地面建模、夜图绘制共用这些数据。
- [城市](city.py)、[铺面](ground.py)、[水上远景](panorama.py)负责码头、楼阁、遗迹、升桥、炉火、树木和深井等。造型复用项目自有的[型面](stoneware.sculta)、[颜料与关节](pottery.py)及[器物](fittings.py)。
- [演出](scenes.py)和[角色](performers.py)生成家门、书信、镜面以及分组的表演模型。脚本按米制排布实体，Z 向上，北为 +Y。Sculta 负责实际建模、三角化、检查与导出。glTF 使用 Y 向上，游戏里 X 向东，平面第二轴向南。
- [装配](assemble.mjs)核对结构，再按关节合批和写入颜料属性。[入库检查](stage-model.mjs)核对源文件、解码验证与各关节原点，避免量化压缩改变手腕、翅根或钟针的旋转中心。
- [姿态](../../src/game/rig.js)、[镜头](../../src/game/theatre.js)、[材质](../../src/game/lacquer.js)和[特效](../../src/game/vapor.js)在运行时共同渲染。英雄、飞蛾、赤羽与司钟的朝向由各自状态提供。

本机使用 Sculta 0.4.6 和建模工具箱。沿用上方的 `$root` 和 `$run`，从新的工作目录开始。

```powershell
$ErrorActionPreference = 'Stop'
$studio = Join-Path $run 'studio'
$target = Join-Path $run 'staged-model'
$sculta = 'E:\Proj\Tools\Creative\Modeling\Sculta\bin\sculta.exe'
$tool = 'E:\Proj\Tools\Creative\Modeling\model.cmd'
node scripts/studio/roads.mjs $studio
if ($LASTEXITCODE) { throw 'Road generation failed' }
python -B -X utf8 scripts/studio/forge.py --out $studio --cli $sculta --size 1024
if ($LASTEXITCODE) { throw 'Sculta build failed' }
node scripts/studio/assemble.mjs $studio
if ($LASTEXITCODE) { throw 'Assembly failed' }
& $tool inspect (Join-Path $studio 'embernight.glb')
if ($LASTEXITCODE) { throw 'Model inspection failed' }
& $tool optimize (Join-Path $studio 'embernight.glb') (Join-Path $studio 'embernight-packed.glb')
if ($LASTEXITCODE) { throw 'Model optimization failed' }
node scripts/studio/stage-model.mjs $studio $target
if ($LASTEXITCODE) { throw 'Model staging failed' }
```

当工作目标只改少量实体时，用 `assemble.mjs <旧缓存> ebb --overlay <独立小目录> <既有的全套名称>`。只将重做的每项 GLB 和其 inspect JSON 编译到小目录，装配优先读取覆盖目录，旧缓存只读；新合入的模型也须出现在名称表中。不需要复制整个缓存。

输出包括每组可单独编辑的 `.sculta`、四视图、GLB、检查结果和全城 `parts.json`。省略 `--cli` 时只输出编辑源。修改关节后，配对采用暂存目录中的 `embernight.glb` 与 `pivots.js`，并对照 [rig.js](../../src/game/rig.js)。若只改运行时灯光或操作，无需重建模型。

正常构建直接使用签入的 [Three.js 模块](../../src/vendor/three.min.js)。需要重新打包时，向 `node scripts/studio/bundle-three.mjs` 依次传入 three 0.183.2 包目录、esbuild 可执行文件和全新输出目录的绝对路径。核对版本和 MIT 声明后再替换模块。

## 首段的作曲和拟音

[lowwater.py](lowwater.py) 与 [inlet_score.py](inlet_score.py) 生成五首曲子的十七条分轨、河声和七个机关与角色提示音。用工作站上带 NumPy、SciPy、SoundFile 和音色渲染依赖的 Python。音源目录包含本机的 `render_sfz.py` 与 VSCO-2-CE 1.1.0。也可把完整的 `VSCO-2-CE` 放在下方的 `$sfz` 内，保留 SFZ 和样本的相对位置。精简库需要补齐 ClarinetSus、FHornSus 和 TromboneStac。四段[原始实录](../../ASSET-CREDITS.md)按[哈希表](../../src/assets/audio/tide/ledger.json)中的文件名放入 `$field`。

```powershell
$sfz = Join-Path $run 'sfz'
$field = Join-Path $run 'field'
$mix = Join-Path $run 'river-mix'
$instruments = (Resolve-Path -LiteralPath 'E:\Proj\Tools\Audio\instruments').Path
python -B -X utf8 scripts/studio/lowwater.py --studio $instruments --input $field --work $sfz --out $mix --fresh
```

核对分轨长度、峰值、过门和静音后，配套采用 `$mix` 的十九个 MP3、`ledger.json` 与 `$sfz/soundbank.js`。前两者进入 `src/assets/audio/tide`，后者进入 `src/game/tide`。音量和节拍交接见 [music.js](../../src/game/tide/music.js) 与 [concert.js](../../src/game/concert.js)。网页和离线试玩都只带这批新录音与共用的 voices.mp3。正常打包无需任何音源与渲染器。

《百舟过顶》用低音铜管和装卸节奏，《穿针雨》把拨弦交给左右声道，用程序生成电弦与两侧延迟，《影在水先》的后八小节用单簧管倒叙长笛的乐句。街巷、邀战、首领和转阶段共用同一条时间线。试听时可以用 `--only shuttle lattice filament` 单独导出《穿针雨》，交付前要去掉该参数才会重建整套节拍表与哈希。清单按 48 kHz 解码核对乐段长度，游戏按 Web Audio 实际播放时间挂接分轨。

## 共用音效与原版录音

[输入清单](sources.json)记录五份录音、五份音效压缩包的来源与 SHA-256。[制作脚本](score.py)使用 Python、PyAV、NumPy 与 SciPy。普通试玩和重新打包使用 [处理后的音频](../../src/assets/audio/recordings.json)。音乐的作者与许可见[署名](../../ASSET-CREDITS.md)。

如要重新制作，按清单中的文件名把输入放到 `$run/recordings`。脚本只读本地文件，先校验哈希。生成目录与运行时保持相同结构。

```powershell
$source = Join-Path $run 'recordings'
$dest = Join-Path $run 'sound-build/src/assets/audio'
python -B -X utf8 scripts/studio/score.py $source $dest
```

审核后将生成目录的 MP3、`recordings.json` 和同批 `cues.js` 一起更新。更改战斗声部的衰减、淡入淡出和分组音量可以直接编辑 [concert.js](../../src/game/concert.js)。

## 测试与回放

```powershell
npm ci
npm run check
npm test
npm run build
node tests/rehearsal.mjs (Join-Path $run 'circuit.json') circuit arc 214 flurry 6 film
node tests/rehearsal.mjs (Join-Path $run 'bridge.json') bridge borrow 42 tide 6 film
node tests/rehearsal.mjs (Join-Path $run 'lesson.json') lesson lesson 12 flurry 6 film
```

回放按 120 Hz 记录真实动作指令、方向和持续时间。测试入口附加 `?test=1&seed=214` 时使用手动时钟和内存档，`window.embernightQA.play(events)` 可重放相同种子的指令。附加 `?verify=1&seed=214` 时保留浏览器实时循环，使用单独的本地测试存档。普通试玩不加参数。测试保存点、浏览器录像和操作回放都不写入正式玩家档案。
