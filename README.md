# Cinder Below

全视口像素动作肉鸽。五段共十五房，含 22 种普通怪物、11 位首领、12 种叠加遗物、3 位可选角色和 5 把武器。打开即玩，每局以新种子生成遭遇与布局。默认中文，支持即时切换英文；游戏名保留 Cinder Below。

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

首页以独立像素舞台展示主角与首领，武器选择会更新说明和展示弹幕；有存档时优先显示“继续”，新局按钮独立保留。三步短指引介绍移动射击、清房选遗物、选择路线。首次冒险提供可关闭的移动／射击／冲刺提示，根据真实动作推进；继续存档不会重复教学。首页、遗物和菜单采用短入场动效，暂停或后台时停止标题绘制；系统或设置中的“减少特效”同时停用 CSS 与 Canvas 装饰动画。

- **游侠**以烬火开局。冲刺距离短，回转快，可换用已解锁的散星或银针。
- **铸甲者**掷出回旋环刃，去程和回程都能命中。遇墙提前回转，移动改变回收路径。冲刺能斩伤穿过的敌人，代价是冷却更久。
- **引烬师**用烬轨炮，按住射击键或推住右摇杆蓄力，松手发射。满蓄力弹可穿过成列敌人，并在停止处爆裂。蓄力减慢脚步，冲刺取消蓄力。星爆的初始爆发较小，之后在原地留下短暂消弹区。

新局的前两间普通房更紧凑。首房三只怪从不同方向接敌，第二房由撞角兽和狙击手先施压，灰甲卫与灰翅蛾约 1.15 秒后从同一路补进。灰甲卫挡住正面的贯穿弹，灰翅蛾借掩护打出两轮错位弹。可绕背、用环刃回程，或等灰甲卫收盾再射击。猎途的第二房另有散弹骷髅和黏液怪，庇所较轻。每段两场普通战斗后，从该段首领池按种子抽取一位。幽谷的折光机枢半血后交错释放旋转扇面和十字弹潮。十二种碰撞布局按种子洗牌并组合镜像。普通攻击用敌人自身蓄力动作提示，落石／落雷才显示圆形落点。

每次清房获得三选一遗物：分裂、弹射、穿透、追踪、连锁、灼烧、减速、爆炸、环刃、冲刺火迹、星爆和生命换伤害可叠加组合。救援旅人、三灯谜题、供奉、破墙宝箱和无伤幽灵均为可跳过的探索；详情放在暂停菜单“怪物与奇遇”。

房内奇遇有放大精灵、描边标记和清晰文字；侧边卡片说明触发条件、顺序、花费或奖励，靠近后显示 Q／触屏操作。手机横竖屏均为独立交互按钮，不与双摇杆重叠。配乐采用 Juhani Junkala 的四首现成 CC0 暗黑幻想录音，普通房低频紧张，Boss 使用独立战斗曲；换曲交叉淡化，同曲跨房及暂停后保留播放位置。

猎途每波增加敌人并获得更多余烬；庇所敌人较少，入场恢复一颗心。段间可选异界裂隙，下一房具有种子决定的临时法则：回声让双方子弹额外反弹；过载使星爆快速充能但敌弹加速；玻璃提高射击伤害但敌弹命中损失两颗心。出口会预告法则，离开异界后恢复普通规则。

第 2 房清场并选完遗物后，可打开引水闸。打开机关免费，走进引水道时才支付 10 余烬，绕过首领的初始护卫，入场保留当前生命。改走庇所可恢复一颗心，走猎途可保留余烬，两条路都会遇到初始护卫。

新局普通房有一座蓄烬炉芯。它是掩体，挡住的敌弹会蓄能。射击可提前点燃，蓄满三格会自行点燃。爆裂伤害近处敌人、清掉部分弹幕，也能伤及靠得太近的角色。墙会挡住爆裂，熄灭的残座可以穿过。星爆只在战斗中随时间充能，选门时保留剩余能量。

新局清房选完遗物后，路线门在房间的不同墙边开出通道。走进门槛后从下一房的相对一侧进入，画面随方向滑动。减少动态效果时直接换房。前两房从四套手工布局中选取，同种子的猎途和庇所会通往不同的第二房。

走引水道遇到门卫时，十字弹潮蓄力会点亮回流阀。射中阀芯，可让弹潮沿阀芯到门卫的方向反射并短暂破甲。反射弹会被掩体拦截，每个阶段至多触发一次。续局从首领房入口重开，成就按实际清房发放。

设置中的「成就」显示达成条件和进度。射中因撞墙失衡的撞角兽，或走引水道并清完第 3 房，可分别为游侠解锁散星和银针。累计清房 4／10 次也可解锁这两把武器。三位角色分别有通关幽谷的成就。余烬可在本局消费，累计收入另行记录。

## Saves

进度保存在当前浏览器的 `cinder-below-v1` 中，设置提供 JSON 导出／导入。继续冒险从最近的房间入口重开；房内任务、消费和奖励也一起回到该入口，进入下一房后统一保存。已达成的成就记在玩家存档里，重打该房只会恢复房间进度。旧版 run 的 v1 房间快照仍按原八房流程继续，新 run 使用 v2 十五房快照。旧档可以沿用原武器与角色机制，成就从空记录开始。独立语言键 `cinder-below-language` 不影响进度。此前 Mosslight Post 的存档不修改。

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
