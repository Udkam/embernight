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
