# 断钟长夜 · 潮骨 17「引锋」

本地试玩版，从 16「定弦」的 `45a5d09` 接续。[试玩方法](docs/试玩与验收.md) · [上版验收](docs/16-定弦-验收.md) · [改动记录](docs/logs/CHANGELOG.md)。双击交付目录的《断钟长夜.html》。普通轻重击会在起手时有限补步，松开方向可追斩近身目标。X 锁敌，M → 设置 → 近战索敌可调。

从干净源码运行 `npm ci`、`npm run check`、`npm test`、`npm run build`。用 `node scripts/pack-embernight.mjs <绝对输出路径.html>` 打包，再用 `node scripts/audit-embernight.mjs <该路径.html>` 核验。旧版另存。以下为前期开发记录。

## 潮骨 13「回灯」

[第一批 01–04 验收](docs/13-回灯-验收.md) · [开始试玩](docs/试玩与验收.md)；双击上一级「断钟长夜.html」。下方 12 版为原起点和历史验证，不再是当前入口。13 最终用独立保存槽与本机交付，不发布。

---

# 断钟长夜 · 潮骨 12

**离线开发快照，不是线上站点。** 运行上一级《断钟长夜.html》，指南见[试玩与验收](docs/试玩与验收.md)，全图（剧透）见[六岸全图](docs/六岸全图.md)。本机交接基线是 codex/embernight-tide 的 8000367 加两处修改与 techniques.js，并非 main；所有输出只在独立副本。原方案、仓库脚本及线上说明保留在下方历史部分，不代表这版已发布或授权发布。

## 从哪里继续做

- **系统和存档**：src/game/main.js 只有一个玩家循环。journey、tide/route、tide/river、ebb/low、ebb/crossing 依次扩展同一个旅程对象；tide/record 做双槽与摘要，ebb/oath 管新旧迁移和校验。新增剧情进度只保存在 tide.arc。控制与图例跟随 layout、bindings，不单独维护一张硬编码按键表。
- **地图与行为**：land、tide/ground、ebb/survey 共用地面和碰撞；地图投影 ebb/projection，路由、锁门条件与桥段数据见 ebb/delta，后续目标由 ebb/pursuit 读当前账，不另开任务存档。攻击判定见 contact、opposition、ebb/paint、duet、exposure、photometry；逻辑和笔触表演读同一个方向、时间和缺口。
- **内容**：上城 tide/wards、inlets、errands、script；下城 ebb/delta、tributaries、cast、rimcast；工坊和来信在 workshops、postmark、testimony。仅加地名、仅设置模型或未在真实战斗出现的角色都不算新增可玩内容。
- **表现与原始资产**：scripts/studio/archipelago.py 按模块生成 Sculta 模型和组装表；src/game/ebb/city.glb 为新模型库。绘卷、纸偶、暗房分别由 ebb/murals、children、filmprint 等落笔。音乐见[谱与声源](docs/六桥夜航-乐谱与声源.md)及 scripts/studio 的乐谱；播放在 concert、tide/soundbank、ebb/scorebook。单文件用 embedded 解包，源页面仍使用独立资产。
- **验收与复现**：原始诊断、各里程碑及边界见[开发记录](docs/潮骨-开发与验收.md)。tests/ebb-pilot.mjs 驱动正常移动和菜单，tests/ebb-bridges.test.mjs 验证桥两端、上下层、闸和旧档；scripts/studio/chart-book.mjs 将逐区数据与原生浏览器采样对应。没有通过绕过门锁或直接授予过关标记来刷覆盖率。

在此目录运行，已有模型和音乐足够重新打包。用新目录，不覆盖任何旧包。交付机为 Node 24；没有额外运行时依赖。

```powershell
$run = Join-Path $PWD.Path ('work/rebuild-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $run | Out-Null
node scripts/check.mjs
node scripts/studio/handoff-check.mjs ..
node --test tests/*.test.mjs
node scripts/pack-embernight.mjs (Join-Path $run 'Embernight.html')
node scripts/audit-embernight.mjs (Join-Path $run 'Embernight.html') (Join-Path $run 'integrity.json')
node scripts/studio/chart-book.mjs ../checks/rim-tour.json ../checks/proof-Moonroom.html.json (Join-Path $run '全图.md') ../checks/reel-tour.json ../checks/proof-reel-Moonroom.html.json
```

全图命令反查的是随包留存的 12 版浏览器记录；不能拿它代替修改后的新一轮原生测试。只有更旧浏览器缺少 DecompressionStream 时，才在打包命令末加 `--raw-mesh`，需要更多空间。若单独解压源码，回执目录另行放回源码上一级即可。

---

## 历史仓库说明（以下为接手前内容，含旧版线上入口与流程）

# 断钟长夜 · Embernight

[在线试玩](https://foreseer.site/embernight/) · [游戏设计](DESIGN.md) · [制作与复现](scripts/studio/README.md) · [素材与署名](ASSET-CREDITS.md)

钟城每响一次，就会有人忘记自己的名字。你从渡船上醒来，带着父亲留下的刀走进城里，决定最后一声钟该不该响。

这是一段 WebGL 2 实时渲染的近战冒险序幕。沿沉舟埠的三座桥出发，向西在守夜堂试刀，向北迎击钟卫，或向东走入葬金窟。城中有 13 个街区，路上的选择会影响结局。

## 启程

用 WASD 或方向键移动，按 X 锁敌，再按解除。按住 J 连斩，空格接 J 追斩。敌人闪金时按 K 弹反，冒红光时冲刺躲开。按 E 交互，按 Tab 查刀谱。

- 手柄按下右摇杆锁敌。触屏点「锁」或「解」。
- 在「设置 → 自定义按键」里改键鼠和手柄操作。遇到冲突可以交换，随时可恢复默认。
- 在标题、暂停或设置页点右上角的全屏按钮，也可按 Alt + Enter 切换全屏。

进度保存在当前浏览器的本地存储中。请尽量从同一网址、同一浏览器配置继续游戏。离线文件与网站各自存档。

## 开发和发布

独立源码位于 [Udkam/embernight](https://github.com/Udkam/embernight) 的 `main`。游戏运行资源随仓库提供。用 Node 22 在项目根目录执行以下命令。

```sh
npm ci
npm run check
npm test
npm run build
```

将静态服务器指向 `dist/` 即可试玩。双击运行的单文件和可打印按键页按[制作说明](scripts/studio/README.md)生成。

主站使用 Vercel。将已推送到本仓库的完整提交号传给 [4c 入口站](https://github.com/Udkam/personal-web) 的 `scripts/import-embernight-game.mjs`，核对源文件哈希，完成入口站验收再发布。线上版本以 [release.json](https://foreseer.site/embernight/release.json) 为准。ChatGPT Sites 备用站从同一提交构建，静态目录由 `.openai/hosting.json` 指定。

配乐由 Scott Buckley 创作，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。原曲、剪辑和其他素材详见[署名页](ASSET-CREDITS.md)。

## 潮骨 14

本地单文件能够离线运行。14 改了墨坊敌群、工台和六种探索构筑；参见 [墨坊验收](docs/14-墨坊-验收.md)。
