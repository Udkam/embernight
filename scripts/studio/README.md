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

输出包括每组可单独编辑的 `.sculta`、四视图、GLB、检查结果和全城 `parts.json`。省略 `--cli` 时只输出编辑源。修改关节后，配对采用暂存目录中的 `embernight.glb` 与 `pivots.js`，并对照 [rig.js](../../src/game/rig.js)。若只改运行时灯光或操作，无需重建模型。

正常构建直接使用签入的 [Three.js 模块](../../src/vendor/three.min.js)。需要重新打包时，向 `node scripts/studio/bundle-three.mjs` 依次传入 three 0.183.2 包目录、esbuild 可执行文件和全新输出目录的绝对路径。核对版本和 MIT 声明后再替换模块。

## 声音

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
