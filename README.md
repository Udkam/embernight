# Cinder Below

全视口像素动作肉鸽。本地单层试玩包含十个相连房间、三位可选角色和五把武器，种子决定房间连接、朝向和遭遇。默认中文，支持即时切换英文。下列公开入口和部署记录对应既有发布。

**Play:** https://foreseer.site/cinder-below/

**Source:** [MyWeb · codex/cinder-below](https://github.com/Udkam/MyWeb/tree/codex/cinder-below)

**Backup:** https://foreseer-focus-desk.fresh-ape-5596.chatgpt.site

本轮主入口迁移至既有 Vercel 项目的 `https://foreseer.site/cinder-below/`；公开验证状态记录在 `.qa/release.json`。ChatGPT Sites 地址作为公开备用。全部游戏资源随静态发布，不依赖外部字体、素材 CDN 或 ChatGPT 登录。

不同域名的浏览器本地存档不能自动互通。已有玩家可在旧入口“设置 → 导出存档”，再在新首页“导入存档”；导入会显示确认，取消保留原进度。

## Repository

MyWeb uses a separate branch for each website. Its default branch is `codex/tetramorph`; `codex/cinder-below` contains this complete standalone game, including its original Git history. The repository keeps only TetraMorph, Cinder Below and SpriteLab. See the [workspace directory](https://github.com/Udkam/MyWeb/blob/codex/tetramorph/docs/MYWEB-WORKSPACES.md). The 4c portal has its own repository, `Udkam/personal-web`, and is maintained separately. Work on the game branch from its own folder:

```bash
git clone --branch codex/cinder-below --single-branch https://github.com/Udkam/MyWeb.git cinder-below
cd cinder-below
npm ci
npm run check
npm test
npm run build
```

本机独立开发目录为 `E:\Proj\Active\MyWeb\cinder-below`，与 TetraMorph、SpriteLab 一起归入 MyWeb 本地站点目录。后续提交推送到 `origin/codex/cinder-below`。个人入口站单独维护于 `Udkam/personal-web`；各网站源码不跨分支合并。2026-10-30 退役分支清理后不再保留 MyWeb 的目录专用 `main`，本游戏代码与已发布快照未因此改变。

The existing public ChatGPT Sites project and stable URL are retained. The old Focus Desk / Mosslight Post URL slug is not the game's title. This game replaces Mosslight Post; its complete earlier source remains in Git at `fb20b88e4e7c564eb9912d390c69678d52bdd5af`.

## Play

The interface defaults to Simplified Chinese while the game title stays **Cinder Below**. Use **EN / 中文** in the top toolbar or pause menu to switch immediately. The browser remembers this preference separately from game progress; existing version-1 saves and checkpoints remain compatible.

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

## Saves

进度保存在当前浏览器的 `cinder-below-v1` 中，设置提供 JSON 导出和导入。单层试玩保存已经探索和清过的房间、领取或待选的遗物、已用火盆和清场后的炉芯。未清场续局从入场状态重开。旧 v1 八房和 v2 十五房快照继续使用各自的规则。切换界面语言使用独立的 `cinder-below-language` 存储键。

Writes use the Web Locks API and revision checks. Another tab's update pauses this tab and asks the player to load the latest save or export the local one. Corrupt data is preserved; replacement requires confirmation. When storage or safe locking is unavailable, play continues in memory with a visible status and export. Cloud/account sync is not implemented.

## Local development

Node 22+ and Python 3 are sufficient for the source build; there are no npm runtime dependencies.

```text
npm run check
npm run test
npm run build
python -m http.server 4328 --bind 127.0.0.1
```

Open `http://127.0.0.1:4328/src/` for development or `/dist/` for the built version. Browser checks use an existing Python Playwright + Chromium installation:

```text
python tests/browser-ui-check.py
python tests/browser-storage-check.py
python tests/browser-combat-check.py
python tests/browser-language-check.py http://127.0.0.1:4328/src/?test=1
python tests/browser-adventure-check.py
python tests/browser_home.py
```

也可以从同一份构建生成可直接打开的固定种子 HTML。文件含图像和音频，使用独立于线上站点的浏览器存档。

```text
npm run build
python scripts/pack-preview.py dist .qa/cinder-gatekeeper.html --seed 20261114
python scripts/pack-preview.py dist .qa/cinder-refractor.html --seed 20261116
```

测试使用 `?test=1` 与确定性 `advanceTime(ms)` 钩子。正常战斗通关测试只使用真实键鼠，不修改血量、敌人或世界。支线专用测试会明确标注房间入口存档夹具，与无作弊通关记录分别保存。`render_game_to_text()` 提供只读状态，不能据此把测试钩子称为自动游玩功能。

紧凑单层重构的里程碑 1 双房切片（1 间普通战斗房 + 1 间双炉芯首领房，固定 `640×384` 世界与居中舞台）可通过 `?floor=v2`（或 `?floor=v2&test=1&seed=20261114`）体验，不影响现有 `floor v1`（10 房）及旧 `run v1/v2` 存档分派。

复现第 2 房引水闸与第 3 房首领，从新局开始使用键鼠操作，进入引水道后刷新并继续：

```text
python tests/browser-combat-check.py "http://127.0.0.1:4328/src/?test=1&seed=20261114" 1 sluice-round1 --sluice
```

## Hosting and evidence

The canonical source is the `codex/cinder-below` branch of `Udkam/MyWeb`. `vercel.json` builds this branch as a standalone static website with `npm ci` and `npm run build`, publishing `dist`. The existing public game URL remains `https://foreseer.site/cinder-below/`: the separate `Udkam/personal-web` main branch imports the exact verified game source using `scripts/import-cinder-game.mjs`, and its release manifest records the source commit and file hashes. A source-branch push does not update that portal snapshot.

The existing ChatGPT Sites deployment remains a backup; `.openai/hosting.json` points to `dist`. Local acceptance evidence is kept in ignored `.qa`; a local build does not establish that either public deployment has changed.

- [Design and module boundaries](DESIGN.md)
- [五段战斗、随机异界与探索设计](COMBAT-DESIGN.md)
- [首领招式和反制](BOSS-DESIGN.md)
- [本地工具核验与资源准备](TOOLS-AND-RESOURCES.md)
- [Implementation details](IMPLEMENTATION.md)
- [532-page research ledger and limitations](docs/research/README.md)
- [Downloaded art and audio licenses / hashes](ASSET-CREDITS.md)

Research and diagnostic screenshots stay outside `src` and the deployed artifact. `.qa` is ignored and retains acceptance evidence locally. Art and sound effects are original CC0 Ninja Adventure assets; music is existing CC0 work by Juhani Junkala. No art or music from The Binding of Isaac or Darkest Dungeon is used. See [map design](MAP-DESIGN.md), [art direction](ART-DIRECTION.md) and [music sources / processing](MUSIC-DIRECTION.md). New runs use mapVersion 6. Existing checkpoints retain the geometry and encounter rules of their saved map version.
