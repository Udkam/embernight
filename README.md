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
