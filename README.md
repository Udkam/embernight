# 断钟长夜 · Embernight

[在线试玩](https://foreseer.site/embernight/) · [游戏源码](https://github.com/Udkam/MyWeb/tree/codex/embernight) · [像素旧版](https://foreseer.site/embernight/classic.html) · [制作与署名](ASSET-CREDITS.md)

钟城每响一次，就会有人忘记自己的名字。你从渡船上醒来，带着一把刀走进城里，决定最后一声钟该不该响。

浏览器 3D 近战动作冒险。当前开放序幕，包含守夜堂教学、不同路线与结局。场景与角色在 Sculta 中搭建，由 WebGL 2 实时渲染。建议启用硬件加速。

## 开始守夜

网站和本地服务器从 [src/index.html](src/index.html) 启动。双击离线包 `Embernight.html` 也可以游玩。首次输入后启动音乐。游戏记录探索进度和交战前的状态，按 B 打开行囊。

第一轮可以从沉舟埠的渡灯起步。去西边守夜堂找铜像，练习追斩、挑空、回旋和借势。也可以直接走北桥，或者向东试探金匣。标题页、暂停菜单和游玩时按 Tab 打开「按键与刀谱」。左右切换键鼠、手柄、触屏和刀谱，上下或滚轮翻页。按回车、手柄 A 或点「刀谱」查看所选设备的连段。用方向键直接翻到刀谱时，按当前输入设备显示。按 M 选地点，回车追踪，T 传送到已安定的街区。设置中的助战会延长预警和弹反时间，降低受到的伤害。

| 操作 | 键鼠 | 标准手柄 |
| --- | --- | --- |
| 移动与转身 | WASD 或方向键移动，鼠标原地转身 | 左杆移动，右杆定向 |
| 轻击与重击 | J 或左键，L、R 或中键 | X 或 RT，Y 或 LT |
| 冲刺与弹反 | 空格或 Shift，K、F 或右键 | A，LB |
| 武技与交互 | Q，E | RB，B |
| 灯油与行囊 | H，B | 十字键上、下 |
| 夜图与按键说明 | M，Tab | VIEW 或十字键右，十字键左 |
| 暂停与返回 | Esc | MENU，B |

触屏左侧拖动移动，右侧空白区域拖动转身。也可以按住重击拖动瞄准，蓄力后松开。剧情使用空格或点按继续，Esc 或画面上的「跳过」结束本段。

**看招时先看敌人的肩、刃和重心。** 刃口或护甲亮金时按 K 弹反，看到朱红蓄势则往侧面冲刺。飞弹会从深坑上方飞过。躲到柱后，途中会撞上柱子的飞弹不再亮金或发出弹反提示音。

**在守夜堂试追斩。** 让铜像留在斜前方，按住方向接 J，观察起手和落点。冲过铜像后，松开方向再接 J 可以回身，按住原方向则继续向前。鼠标可以指向敌人身体，也可以指向空地自由出刀。

「设置 → 近战索敌」默认选中「轻柔」。需要自己定方向选「手动」，希望向侧前方追得更紧选「追身」。三档都可以在出刀前改方向。索敌和「助战」单独设置。

从游戏仓库根目录用 PowerShell 7 重新生成离线文件。模型、声音、字体回退和运行库已随游戏准备好，打包不需要网络。

```powershell
$root = (Resolve-Path -LiteralPath '.').Path
node scripts/pack-vigil.mjs (Join-Path $root 'work/vigil-playtest/Embernight.html')
node scripts/vigil/guide.mjs (Join-Path $root 'work/vigil-playtest/按键映射.html')
```

见[本轮设计](docs/design/2026-12-15-vigil.md)、[Sculta 与声音制作说明](scripts/vigil/README.md)和[音乐与素材署名](ASSET-CREDITS.md)。

## 源码与发布

游戏源码在共享仓库 `Udkam/MyWeb` 的独立分支 `codex/embernight`，本机目录为 `E:\Proj\Active\Personal\MyWeb\embernight`。在 Node 22 或更新版本运行以下命令。

```bash
git clone --branch codex/embernight --single-branch https://github.com/Udkam/MyWeb.git embernight
cd embernight
npm ci
npm run check
npm test
npm run build
```

静态产物位于 `dist`。部署使用 4c 个人站 `Udkam/personal-web` 的 Vercel Git 集成。先推送核验过的游戏提交，在个人站运行 `node scripts/import-embernight-game.mjs <游戏根目录> <完整提交号>`，完成站点检查并推送 `main`。公开的 [release.json](https://foreseer.site/embernight/release.json) 记录源提交和文件校验值。旧地址 `/cinder-below/` 转到当前入口。

## 存档与旧版本

新版存档键沿用 `embernight.vigil.r3`。旧版玩家可从 [classic.html](src/classic.html) 进入原来的像素地牢。同一域名、同一浏览器的旧版会继续读取此前的存档。两个版本的地图和规则不同，各用各的进度。不同域名、设备、浏览器配置及离线文件之间不会自动同步。

早期 3D 原型 [明日留座](src/prologue.html) 单独保留。以下操作和验收脚本仅针对像素旧版。

## 像素旧版玩法

像素版支持中英文切换，浏览器分别保存语言偏好和游戏进度。
| Input | Action |
| --- | --- |
| WASD | Move |
| Mouse + hold left button | Aim and fire |
| Arrow keys | Keyboard-only aim and fire |
| Space / right mouse / Shift | Dash |
| E | Charged nova: damage and clear nearby hostile shots |
| Q / nearby touch button | Interact with optional discoveries |
| 1 / 2 / 3 | Select a relic |
| Escape / P | Pause |
| F | Toggle browser fullscreen |
| M | Toggle audio |

Phones have two independent sticks and separate Dash / Nova buttons. The game fills the browser viewport even where the Fullscreen API is unavailable. Portrait and landscape are supported; small screens can use landscape for more horizontal aiming space.

首页以独立像素舞台展示主角与首领，武器选择会更新说明和展示弹幕。有存档时提供“继续”，也可开新局。系统或设置中的“减少特效”会停用房间滑动和装饰动画。

- **游侠**以烬火开局。冲刺距离短，回转快，可换用已解锁的散星或银针。
- **铸甲者**掷出回旋环刃，去程和回程都能命中。遇墙提前回转，移动改变回收路径。冲刺能斩伤穿过的敌人，代价是冷却更久。
- **引烬师**用烬轨炮，按住射击键或推住右摇杆蓄力，松手发射。满蓄力弹可穿过成列敌人，并在停止处爆裂。蓄力减慢脚步，冲刺取消蓄力。星爆的初始爆发较小，之后在原地留下短暂消弹区。

- 走进墙上的门即可换房，并从相对一侧进入邻房。战斗期间门会关闭，清场后可以折返。小地图随探索揭示房间和连接。
- 普通战斗主要给余烬。宝箱、精英和首领各有一次三选一遗物。休整火盆可花 10 余烬恢复至多两颗心并充满星爆，每局限一次。
- 部分战斗房有蓄烬炉芯，挡敌弹并蓄能。玩家射击或蓄满三格都会点燃。爆裂可同时伤敌和清弹，也能伤到靠得太近的角色。
- 击败首领并领取遗物后，可以回头探索支路。走进首领房的下行楼梯后完成本层。详见[连通楼层设计](docs/design/2026-11-14-connected-floor.md)。

### 像素版存档

进度保存在当前浏览器的 `cinder-below-v1` 中，设置提供 JSON 导出和导入。单层试玩保存已经探索和清过的房间、领取或待选的遗物、已用火盆和清场后的炉芯。未清场续局从入场状态重开。旧 v1 八房和 v2 十五房快照继续使用各自的规则。切换界面语言使用独立的 `cinder-below-language` 存储键。

Writes use the Web Locks API and revision checks. Another tab's update pauses this tab and asks the player to load the latest save or export the local one. Corrupt data is preserved; replacement requires confirmation. When storage or safe locking is unavailable, play continues in memory with a visible status and export. Cloud/account sync is not implemented.

### 像素版开发检查

Node 22+ and Python 3 are sufficient for the source build; there are no npm runtime dependencies.

```text
npm run check
npm run test
npm run build
python -m http.server 4328 --bind 127.0.0.1
```

Open `http://127.0.0.1:4328/src/classic.html` for development or `/dist/classic.html` for the built version. Browser checks use an existing Python Playwright + Chromium installation:

```text
python tests/browser-ui-check.py
python tests/browser-storage-check.py
python tests/browser-combat-check.py
python tests/browser-language-check.py http://127.0.0.1:4328/src/classic.html?test=1
python tests/browser-adventure-check.py
python tests/browser_home.py
```

也可以从同一份构建生成可直接打开的固定种子 HTML。文件含图像和音频，使用独立于线上站点的浏览器存档。

```text
npm run build
python scripts/pack-preview.py dist work/embernight-gatekeeper.html --seed 20261114
python scripts/pack-preview.py dist work/embernight-refractor.html --seed 20261116
```

测试使用 `?test=1` 与确定性 `advanceTime(ms)` 钩子。正常战斗通关测试只使用真实键鼠，不修改血量、敌人或世界。支线专用测试会明确标注房间入口存档夹具，与无作弊通关记录分别保存。`render_game_to_text()` 提供只读状态，不能据此把测试钩子称为自动游玩功能。

紧凑单层重构的里程碑 1 双房切片（1 间普通战斗房 + 1 间双炉芯首领房，固定 `640×384` 世界与居中舞台）可通过 `?floor=v2`（或 `?floor=v2&test=1&seed=20261114`）体验，不影响现有 `floor v1`（10 房）及旧 `run v1/v2` 存档分派。

复现第 2 房引水闸与第 3 房首领，从新局开始使用键鼠操作，进入引水道后刷新并继续：

```text
python tests/browser-combat-check.py "http://127.0.0.1:4328/src/classic.html?test=1&seed=20261114" 1 sluice-round1 --sluice
```

### 旧版资料

- [Design and module boundaries](DESIGN.md)
- [五段战斗、随机异界与探索设计](COMBAT-DESIGN.md)
- [首领招式和反制](BOSS-DESIGN.md)
- [本地工具核验与资源准备](TOOLS-AND-RESOURCES.md)
- [Implementation details](IMPLEMENTATION.md)
- [532-page research ledger and limitations](docs/research/README.md)
- [Downloaded art and audio licenses / hashes](ASSET-CREDITS.md)

Research and diagnostic screenshots stay outside `src` and the deployed artifact. `.qa` is ignored and retains acceptance evidence locally. Art and sound effects are original CC0 Ninja Adventure assets; music is existing CC0 work by Juhani Junkala. No art or music from The Binding of Isaac or Darkest Dungeon is used. See [map design](MAP-DESIGN.md), [art direction](ART-DIRECTION.md) and [music sources / processing](MUSIC-DIRECTION.md). New runs use mapVersion 6. Existing checkpoints retain the geometry and encounter rules of their saved map version.
