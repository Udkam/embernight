# 《枝上无花》制作与资产库

从工程根目录使用现有 Node 和 npm。本地总入口为 `outputs/00-开发入口.html`，库页为 `outputs/游戏资产库.html`，可独立打开。网页、JSON、工作文件和归档母版留在本机，不随游戏装载。源文件、登记规则、制作脚本和版本锁一起做代码审查。

## 找到一件资产

1. 在「专题资产」按 `/`，输入地点、招式、文件名、内部键或摘要。按 J、K 切换结果。进入一条专题可查责任人、制作源、运行文件、录片时刻和专项。复制浏览器地址可分享本机定位，例如 `游戏资产库.html#actor.aque`。
2. 在文件详情看 SHA-256、原件位置和直接引用。索引按路径推断的组别标为「建议联系」。同一内容出现在制作和运行路径时，先核对消费者、授权与回退需求。程序生成的交互、特效和地形也当作资产登记。
3. 本机库覆盖 `src/`、`scripts/studio/` 及归档中的指定原始工程、分轨、纹理和角色母版。验收图、测试文件、说明和视频作为关联资料按需链接。它不扫描玩家数据、私人对话、任意工作目录或整台机器，也不从压缩包解出文件。

## 换版与交接

1. 责任组沿用 [专题编号](asset-register.mjs)。`parts[0]` 和每个 `masters` 路径各有一个主责。后续 `parts` 可跨专题引用。原画或制作输入改变时补明来源、用途和许可。地点用正式内部键，口语地标和招式可补关键词。
2. 先在本机工作区独立试制和验新。保留通过版和唯一素材。角色的可编辑母版、无损输入和制作参考放在 `design-assets-archive/06-character-masters/`，运行件沿用游戏的原路径。使用新版本名，避免覆盖上一版原件。
3. 有上一份本地清单时，运行 `npm run assets:diff` 核对新增、变化、失联和重复项。模型、纹理、音频与角色母版换版前先查实物和制作依据。按路径逐项复核 [固定版本](asset-versions.json)，不批量重签。
4. 运行 `npm run assets:check` 核对可入库部分，在本机运行 `npm run assets` 生成索引，最后 `npm run assets:verify` 比对当前文件。只有仓库时用第一条。要恢复母版需另取获准的本机原件备份，JSON 只记路径、内容摘要、元数据和关系。
5. 交接写入[验收板](../../docs/全图空间与演出-验收板.md)。源码和离线索引各自有版本。借用已有试玩时明确它对应的模型与输入，独立渲染和游戏实拍分开标注。

## 文字顾问 · Gemini 4 Carbon 与 Neon

在仓库根目录用 Node 24 运行 [neon-advisor.mjs](neon-advisor.mjs)。无需安装依赖。顾问只读这一轮主动提供的文字摘要。项目文件、存档、截图和上轮对话都不会自动发送。顾问没有工具权限，返回的文字不执行、不写入游戏。由本地团队独立评审、讨论取舍、实现和验收。

```powershell
# 离线预览，不需要密钥
'灯廊允许跨轮击鼓。怎样避免玩家以为必须连续命中？' | node scripts/studio/neon-advisor.mjs --advisor carbon --stage plan

# 用 Carbon High 做美术指导，首轮从构图开始
npm.cmd run carbon -- --send --session --stage art

# 用 Neon xhigh 独立评议方案
npm.cmd run neon -- --send --session --stage plan
```

在隐藏提示处输入密钥。输入摘要后另起一行写 `.` 并回车，检查预览，按屏幕提示输入两位数才会发送。回车取消。每轮结束时选择下一阶段或直接回车退出。会话只在进程中复用密钥，下一轮需要自己带上已核实的前提。去掉 `--session` 即为单轮。未带 `--send` 时始终只预览。

超时的请求可能已经计费，工具不会重发。交互会话会提示本轮没有可用意见，返回空白的阶段选择。回车结束，或为另一个问题重新输入阶段、摘要和新的确认数字。单轮、管道和鉴权错误仍以失败退出。

| 阶段 | 提供给顾问 | 本地团队负责 |
|---|---|---|
| `art` | 角色与镜位、地形、明暗和交互的实际观察 | 对照实机画面独立取舍，制作后回到同一机位复核 |
| `plan` | 玩家目标、候选方案与不能改变的规则 | 先独立判断，再比较顾问意见与维持原状的代价 |
| `review`（默认） | 已选方案、真实操作、反例和疑点 | 核实问题，记录采纳或否决理由，执行修改 |
| `verify` | 修改前后观察、失败路径、未验范围 | 核查证据和回归，区分引擎数据、目视、实听与玩家反馈 |

**给脚本使用。** 在 PowerShell 设置 `$OutputEncoding = [System.Text.UTF8Encoding]::new($false)`。通过 UTF-8 管道提供纯文本，用 `node scripts/studio/neon-advisor.mjs --stage review --json` 预览。管道加 `--send` 会直接发出一次请求，须由调用进程安全提供 `GEMINI_API_KEY`。PowerShell 管道调用 npm 时使用 `npm.cmd run --silent neon --` 后接同样参数。成功时 JSON 含 `stage`、`model`、`thinking_level`、`usage` 和 `advice`。失败返回非零退出码，诊断走标准错误。

**选择模型。** `--advisor carbon` 对应 [Gemini 4 Carbon](https://aistudio.google.com/docs/models/gemini-4-carbon) 的 `high`，`--advisor neon` 对应 Gemini 4 Neon 的 `xhigh`。两种[思考级别](https://aistudio.google.com/docs/thinking)分别固定。为兼容旧命令，直接调用脚本且未指定模型时默认使用 Neon。会话内不换模型。

**边界与用量。** 摘要最多 6000 字符。过滤器只能识别部分凭据、路径、网址、源码与存档特征，发送前仍须人工核对。不要把密钥写进正文、参数、文件或命令历史。固定使用 Google [Interactions API](https://aistudio.google.com/docs/interactions-overview)，设置 `store: false`，不保留可续接的远端对话。每次发送都可能[计费](https://aistudio.google.com/docs/pricing#gemini-4-carbon)，32768 个输出 token 上限包含推理开销。回复未完成、超时、取消或模型不符时均不自动重试或降档。用 `node --test tests/neon-advisor.test.mjs` 可离线检查，不消耗 API 用量。

---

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
