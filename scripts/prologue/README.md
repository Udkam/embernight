# 明日留座 · Sculta 制作说明

序幕以本机的 Sculta 0.4.6 建模。切换到游戏仓库根目录后运行下列 PowerShell 7 命令。普通试玩、静态构建和测试直接读取已经随源码保存的模型，不需要安装建模工具。

## 编辑源

| 文件 | 负责内容 |
| --- | --- |
| [stoneware.sculta](stoneware.sculta) | 可以直接编辑的 Sculta 型面。瓷钟内外壁、钟唇、瓷碗、活动瓷键、指针、齿轮和桥门等 |
| [pottery.py](pottery.py) | 按米制坐标写出 Sculta 脚本、颜料、层级和关节原点 |
| [city.py](city.py) | 从 [atlas.js](../../src/prologue/atlas.js) 读取地面、建筑和桥梁的同一份坐标。布置七个街区的地基、屋面、风筝、水车、渡船和八座桥 |
| [rooms.py](rooms.py) | 汤铺、红窑和瓷钟楼共用的建筑、器具和机关 |
| [guardians.py](guardians.py) | 折风鹤、瓷鲤、炉公和送信的纸鹤 |
| [fittings.py](fittings.py) | 齿轮、金缮裂纹、青花、铜柱、灯和瓷钟 |
| [cast.py](cast.py) | 旅人、汤婆婆、甲虫、锅炉、纸翼蛾、守钟蛾的关节和零件 |
| [forge.py](forge.py) | 固定生成种子，调用 Sculta 严格模式，产出十八份独立脚本、十八个 GLB 和相应的四视图 |
| [assemble.mjs](assemble.mjs) | 读取 Sculta 导出物，按关节合批，保留顶点颜料与粗糙度、发光强度 |
| [stage-model.mjs](stage-model.mjs) | 核对压缩前后 SHA-256、名称、根节点和解码结果，写入游戏模型和旋转原点 |

Python 负责排布与生成脚本。曲面旋转、切割、倒角、扫掠、放样、三角化与 GLB 导出由 Sculta 执行。坐标以米为单位，建模使用 Z 向上、北为 +Y。游戏使用 glTF 的 Y 向上，地面坐标映射到 XZ。街区在局部坐标中建模，装配时读取全城平面图。场景树按镜头范围显示街区和相邻的桥。独立查看时可以分别打开街区、桥或角色的四视图。

## 生成和验证

```powershell
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath '.').Path
$studio = Join-Path $root ('work/prologue-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
$sculta = 'E:/Proj/Tools/Creative/Modeling/Sculta/bin/sculta.exe'
$model = 'E:/Proj/Tools/Creative/Modeling/model.cmd'
python -B "$root/scripts/prologue/forge.py" --out $studio --cli $sculta --size 1160
if ($LASTEXITCODE) { throw 'Sculta failed' }
node "$root/scripts/prologue/assemble.mjs" $studio
if ($LASTEXITCODE) { throw 'Assembly failed' }
$manifest = Get-Content -Encoding UTF8 -Raw -LiteralPath "$studio/sculta-build.json" | ConvertFrom-Json -AsHashtable
if ($manifest.Count -ne 18) { throw 'Missing assemblies' }
foreach ($name in (@($manifest.Keys) + @('clockworks'))) {
    $raw = & $model inspect "$studio/$name.glb"
    if ($LASTEXITCODE) { throw $name }
    $report = $raw | ConvertFrom-Json -Depth 40
    if (!$report.validator.passed -or !$report.decode.passed) { throw $name }
    $raw | Set-Content -Encoding UTF8 -LiteralPath "$studio/$name-gltf.json"
}
& $model optimize "$studio/clockworks.glb" "$studio/clockworks-packed.glb"
if ($LASTEXITCODE) { throw 'Optimization failed' }
node "$root/scripts/prologue/stage-model.mjs" $studio "$root/src/prologue"
if ($LASTEXITCODE) { throw 'Staging failed' }
```

只想预览一间房时，给 forge.py 加 `--only Tower`，完成后直接查看生成的 Tower.png。十八份 .sculta 均内嵌所需型面，可以另存一份修改，再用本机 Sculta 单独导出。手改生成文件后应把长期需要的改动同步到上述源文件，避免下次生成时丢失。

合批后的 GLB 共用一种自定义表面。顶点色保存颜料，UV0 存放粗糙度和发光参数，运行时由 [glaze.js](../../src/prologue/glaze.js) 计算表面材质。通用查看器无法还原全部效果。关节由 [puppets.js](../../src/prologue/puppets.js) 驱动，GLB 没有预烘焙动画。实体位置与桥口取自 [atlas.js](../../src/prologue/atlas.js)，碰撞和滑移由 [world.js](../../src/prologue/world.js) 处理。地图对象保留可直接解析的 JSON 格式，建模脚本也读取它。调位置时同时检查人物半径、桥口与头顶净空。

## 打包

```powershell
$root = (Resolve-Path -LiteralPath '.').Path
node "$root/scripts/pack-prologue.mjs" "$root/.qa/reprise-20261214/A-Seat-for-Tomorrow-II.html"
```

离线文件使用相同的 ES 模块、GLB 和录音。独立游戏仓库使用 `npm run build` 复制静态目录。仅在重新打包 Three.js 时使用 bundle-three.mjs，按顺序传入本机 three@0.183.2 包目录、esbuild 可执行文件和 src/prologue 的绝对路径。
