# 枝上无花 · 朝颜园

## 《偷春》试行 · 阿缺

阿缺由本项目的 [Blender 脚本](scripts/studio/spring_marten.py) 建模、绑定和导出。游戏加载 [独立模型](src/game/ebb/spring-marten.glb)。人物的白瓷面具、缺耳、双叶围巾、钩刀与白尾花均为项目原创造型。

本轮沿用项目提供的猫剑客造型参考与[界面头像](src/game/tide/woodcut.js)，重新建模了内凹眼窗、缺耳、青花额纹、翻领和白尾。现用版本为 `CatJian`。压柄拇指、卷指、短柄、暗铜护手和内月刃在 Blender 中制作，[压缩脚本](scripts/studio/spring-marten-pack.mjs) 保留换握所需的形态和骨点。造型参考只用来比对外形，不进成品。可编辑母版、参考图和压缩前模型的版本关系见[资产登记](scripts/studio/asset-register.mjs)中的 `actor.aque`，重建与复核见[制作说明](scripts/studio/README.md)。

步态参考 [HOLD · Humanoid Omniskill Loco-manipulation Dataset](https://github.com/rai-opensource/hold)，RAI Institute 与 Boston Dynamics（2026），表演者 Jonathan Foster，按 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 使用。[提取脚本](scripts/studio/hold_stride.py) 从原比例的 `S6_normal_walk`、`S6_sprint`、`shuffle_turn_in_place` 提取脚底支撑相位，计算左右对称的手摆、肩胯差和升降中位曲线以及转向时差。[游戏数据](src/game/ebb/hold-stride.js) 只含加工后的统计量。动作时长、朝向、幅度和关节约束均按阿缺的体型和玩法重新处理。

### 《偷春》动作表演参考

[Open Motion Project](https://accad.ohio-state.edu/research/motion-lab/mocap-system-and-data)，Advanced Computing Center for the Arts and Design（ACCAD），The Ohio State University。[Male 2 原始数据](https://accad.ohio-state.edu/sites/accad.osu.edu/files/Male2_bvh.zip)按 [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) 使用。

[节奏提取脚本](scripts/studio/spring_motion_study.py)按每段 BVH 的采样间隔读取骨架，提取、归一化并重采样起步、急停、左右转和转身时的重心、前倾与肩胯相位。阿缺按实际移速及转角混合[这些曲线](src/game/ebb/spring-marten-phrases.js)，并按身形调整幅度与步长。其余动作参考负重、换脚、手部接触及收势的先后关系，角色动作、拟音和道具约束由项目自行制作。游戏未附原始 BVH。所用片段均以 `Male2_` 开头。

- 起步、制动与转向使用 `B1_StandToWalk`、`B2_WalkToStand`、`C1_StandToRun`、`C2_RunToStand`、`C11_RunTurnLeft90`、`C14_RunTurnRight90`、`C16_RunTurnAround`。
- 观察、拾取、提灯和拟音参考 `A4_LookAround`、`A5_PickUpBox`、`B19_WalkToPickUpBox`、`B20_WalkWithBox`、`C22_RunWithBox` 和上列急停动作。
- 折枝人、朱批使、画师的行礼、闪转、蓄势和出手参考 `D7_WalkToBow`、`D15_SwitchStance`、`E3_Advance`、`E4_CrossRight`、`E5_Retreat`、`E6_HookRight`、`E7_UppercutLeft`、`E17_BlockMiddleHigh`、`E19_DodgeLeft`。

### 无边卷 · 折鹭

折鹭「回汀」由本项目创作。造型探索使用 OpenAI 图像生成和本地 TripoSR、TripoSG 检视侧面轮廓。[Blender 源脚本](scripts/studio/spring_reed_heron.py)重建了喙冠、分节颈、翼腕、覆羽、长羽扇、双爪和尾羽，绑定 52 骨并制作 `ReedLift` 动作。[投影脚本](scripts/studio/tern_projection.mjs)读取[游戏中的折鹭](src/game/ebb/spring-scroll-tern.glb)，为阿缺的视线和山间的飞影提取眼位与翼展。游戏采用项目制作的网格和动作。

## 行山人

行山人的衣装、发髻、银杏簪、刀、背篓、四肢与动作关节由本项目的 [Blender 制作脚本](scripts/studio/seed_keeper.py) 构建。运行时使用 glTF Transform 和 meshoptimizer 压缩的 `src/game/ebb/seed-keeper.glb`。折枝人沿用原有动作挂点，头身、花枝、叶衣、木杖及双手由项目内的 `pruner-*.js` 在运行时生成。[造型检查脚本](scripts/studio/garden-fit.mjs) 可从游戏提取同一姿态供 Blender 检视。

仅行山人头颈基础几何取自 [MakeHuman 数据集，许可 § C，CC0 1.0](https://github.com/makehumancommunity/makehuman/blob/master/LICENSE.md)。源文件署名 Manuel Bastioni（2014），Data Collection AB、Joel Palmius 和 Jonas Hauquier（2020）。

- [base.obj](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/3dobjs/base.obj) · Git blob `d26635e9326e3cca30778fd7b9c00062b03cce09`
- [asian-female-young.target](https://github.com/makehumancommunity/makehuman/blob/master/makehuman/data/targets/macrodetails/asian-female-young.target) · Git blob `f862c96add11c31ab1ca75c69e1c67ae5e0e3d5f`

对基础网格应用全权重的成年形态目标，截取头颈并转换到 Blender 的 Z 轴朝上坐标系，保存在 [carrier-face.obj](scripts/studio/carrier-face.obj)。脚本在这份网格上重塑眉弓、眼睑、鼻唇、下颌和颈部，按眼睑内圈构建角膜曲面，另作睫毛、发束、耳饰与服装。

[行山人正面色彩参考](src/game/ebb/carrier-albedo.png) 由 OpenAI ImageGen 根据本项目原创行山人设定生成。脚本对齐五官，将肤色、眉毛、虹膜、唇纹和额饰采样至顶点。检视时再按第二套纹理坐标与局部遮罩还原细节，Blender 场景内嵌同一张图。这张参考保留了少量光影，并非扫描数据。其他游戏的画面仅用于美术调研。

# 潮骨 12 · 新增制作记录

潮骨 38《一纸称重》新增：配重塘铜秤及可动铜梁由 `scripts/studio/paper_scale38.py` 本机 Sculta 原创，无外部材质或模型。

潮骨 37《六响照名》新增：无名钟室铜水签和脚下石带由 `scripts/studio/threshold37.py` 本机 Sculta 制作；无外部图像或模型。

潮骨 36《双炉》新增：葬雪礼堂铜嵌暖炉由 `scripts/studio/ice_hearth36.py` 本机 Sculta 制作。石台、铜瓣和独立发热面无外部贴图或素材。

本次续作新增的三维资产由本机参数建模脚本（scripts/studio/archipelago.py 的模块清单、Sculta）制作，汇入 src/game/ebb/city.glb。105 个装配对象、540 个关节组、6,982 个实体，包含环境、人物、机关与道具，不等于 105 个地区或敌人。上层 checks/archipelago.json 有逐件统计。画卷、手绘笔触、回信纸偶、插图和暗房照片均由本项目代码绘制；没有把外部美术品或角色当贴图。新增配乐是为本作写的乐谱与编曲，音色包含有明确许可的采样库，并非声学乐器实录演奏或照搬他作曲目。曲目、音源出处、复现与授权见[六桥夜航](docs/六桥夜航-乐谱与声源.md)。原模型、音乐、运行库及署名继续保留如下。

## 接手前记录（原文）

# 断钟长夜 · Embernight — asset provenance

## Scene and software

The playable world in [embernight.glb](src/game/embernight.glb) comes from 33 original Sculta 0.4.6 assemblies. [The production sources](scripts/studio/README.md) reuse the project's own pottery profiles and fittings. The actors and mechanisms have local pivots. In-game shadows, underwater light, mirror rendering, postprocessing, camera movement and animation run in WebGL. The UI is drawn in the game. Concept art is absent from the runtime.

[Tide](src/game/tide/tide.glb) adds the turning lift, waterfront and walkways, inhabitants, foes and shutters. Both files are original 3D assets. The ink and enamel effects, brushwork on the foldout, and combat ribbons are generated in-game.

The [Three.js 0.183.2 bundle](src/vendor/three.min.js), GLTFLoader and meshoptimizer decoder retain their MIT notices. The offline pack embeds these modules with their notices. Sculta and the toolchain remain separate.

## First voyage · 水下第三声

[Original compositions and instrumentation](scripts/studio/lowwater.py) · [Loop, source and effects ledger](src/assets/audio/tide/ledger.json) · [Adaptive mix](src/game/tide/music.js)

- 水下第三声 uses the canal, lamplit, current, chain and saffron stems at 120 BPM. 熄灯以前 uses fang, claws and hollow at 144 BPM. The [district scores](scripts/studio/inlet_score.py) add 百舟过顶 (128 BPM), 穿针雨 (160 BPM) and 影在水先 (96 BPM), three layers each. 穿针雨 also uses a custom synthesized string with stereo delay. The 17 instrumental layers use [Versilian Studios Chamber Orchestra 2 Community Edition 1.1.0](https://github.com/sgossner/VSCO-2-CE/tree/1.1.0), CC0. The orchestral samples are rendered into the music.
- [六盏低灯](scripts/studio/shore70.py) is an original 16-bar acoustic composition for the lower quay. Clarinet, cello, viola, flute, violin and marimba use the existing CC0 VSCO-2-CE 1.1.0 sample set. No sampled game interaction or pre-existing recording is encoded within either music stem.
- [两封散场信](scripts/studio/reel176.py) adds two original 32-second chamber replies to the existing theatre harmony. Harp, flute, wood percussion, upright piano and the two strings use the existing CC0 VSCO-2-CE 1.1.0 recordings. No attack effects are embedded into either score.
- [侧台两针](scripts/studio/hem52.py) is an original 5/8 chamber score for the silk ward, composed for clarinet, plucked strings, short viola bow, harp and low percussion. All three stems use existing VSCO-2-CE 1.1.0 (CC0) acoustic samples; no game attack sound or outside recording is baked into the score.
- [Metal Impact Sounds](https://opengameart.org/content/metal-impact-sounds) by Brian MacIntosh (BMacZero), CC0. The three takes clink1_0.wav, thud2.wav and bong1.wav were edited, pitched, filtered and layered into mechanical and ceramic cues.
- [Sea and River Wave Sounds](https://opengameart.org/content/sea-and-river-wave-sounds) by RandomMind, CC0. The VistulaShort_0.mp3 recording was looped, equalized and mixed for the river and surge.
- The first voyage ships the music and recordings above and the shared effects bank voices.mp3 described under Sound design. [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/)

## Music in the original release

Music by Scott Buckley – released under CC-BY 4.0. www.scottbuckley.com.au

[Monomyth by Scott Buckley](https://www.scottbuckley.com.au/library/album/monomyth/) · [Author's usage terms](https://www.scottbuckley.com.au/library/using-this-music/) · [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)

| Original recording | In-game cues |
| --- | --- |
| The Distant Sun | pier |
| The Encounter | echo, gold |
| The Endurance | hunt |
| The Fury | rush, siege, throne, dawn |
| The Vision | rest |

The recordings are excerpts edited, equalized, levelled and looped for this game. They crossfade and duck in response to play. These credits remain with the original recordings, their offline edition and any footage using them. Composition and original recording remain credited to Scott Buckley. There is no endorsement by the artist.

## Sound design

- [RPG Sound Pack](https://opengameart.org/content/rpg-sound-pack) and [Swishes Sound Pack](https://opengameart.org/content/swishes-sound-pack) by artisticdude.
- [50 RPG Sound Effects](https://opengameart.org/content/50-rpg-sound-effects) by Kenney.
- [20 Sword Sound Effects](https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes) by StarNinjas.

These source effects use [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Selected attacks and impacts were trimmed, pitched, layered and mixed with synthesized effects. See [input files and hashes](scripts/studio/sources.json), [cue construction](scripts/studio/score.py) and [recording ledger](src/assets/audio/recordings.json). This prologue has its own sound bank.
