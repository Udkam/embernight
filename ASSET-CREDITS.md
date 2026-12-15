# 断钟长夜 · Embernight — asset provenance

## 断钟长夜 · Embernight

### Scene and software

The playable world in [vigil.glb](src/vigil/vigil.glb) comes from 33 original Sculta 0.4.6 assemblies. [The production sources](scripts/vigil/README.md) reuse the project's own pottery profiles and fittings. The actors and mechanisms have local pivots. In-game shadows, underwater light, mirror rendering, postprocessing, camera movement and animation run in WebGL. The UI is drawn in the game. Concept art is absent from the runtime.

The [Three.js 0.183.2 bundle](src/prologue/three.min.js), GLTFLoader and meshoptimizer decoder retain their MIT notices. The offline pack embeds these modules with their notices. Sculta and the toolchain remain separate.

### Music

Music by Scott Buckley – released under CC-BY 4.0. www.scottbuckley.com.au

[Monomyth by Scott Buckley](https://www.scottbuckley.com.au/library/album/monomyth/) · [Author's usage terms](https://www.scottbuckley.com.au/library/using-this-music/) · [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/)

| Original recording | In-game cues |
| --- | --- |
| The Distant Sun | pier |
| The Encounter | echo, gold |
| The Endurance | hunt |
| The Fury | rush, siege, throne, dawn |
| The Vision | rest |

The recordings are excerpts edited, equalized, levelled and looped for this game. They crossfade and duck in response to play. The recording credits apply to the offline file and gameplay video, including the closing music. Composition and original recording remain credited to Scott Buckley. There is no endorsement by the artist.

### Sound design

- [RPG Sound Pack](https://opengameart.org/content/rpg-sound-pack) and [Swishes Sound Pack](https://opengameart.org/content/swishes-sound-pack) by artisticdude.
- [50 RPG Sound Effects](https://opengameart.org/content/50-rpg-sound-effects) by Kenney.
- [20 Sword Sound Effects](https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes) by StarNinjas.

These source effects use [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Selected attacks and impacts were trimmed, pitched, layered and mixed with synthesized effects. See [input files and hashes](scripts/vigil/sources.json), [cue construction](scripts/vigil/score.py) and [recording ledger](src/assets/vigil/recordings.json). This prologue has its own sound bank.

## A Seat for Tomorrow · Before the Bell

The playable prologue uses original solid models authored with Sculta 0.4.6. The editable profiles and generators live in [scripts/prologue](scripts/prologue/README.md). The game loads a [compressed GLB](src/prologue/clockworks.glb) with vertex pigments and pivots for rooms, actors and props. Its materials, lighting, ink lines, secondary motion and animation are computed at runtime. The title lettering, icon and UI illustrations are original vector shapes. No concept image or Blender draft is loaded in the game.

The browser bundle includes Three.js 0.183.2, its GLTFLoader and the meshoptimizer decoder under their MIT notices at the start of [three.min.js](src/prologue/three.min.js). Sculta is a separate authoring tool and is not shipped with the game.

### Prelude score and effects

The nine loop recordings are by **PeriTune / むつき醒 (Sei Mutsuki)**. They are distributed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) with credit under the [author's terms](https://peritune.com/blog/2026/03/01/terms-update/). The source Ogg files are unchanged. The game adjusts gain, resumes playback, crossfades, and mixes the music with ambient and action sounds. These credits also cover the gameplay recording.

| Scene | Music and original release |
| --- | --- |
| Hearth and the unfinished chord | [Hesitation · Piano Solo](https://peritune.com/blog/2022/02/26/hesitation/) |
| Wind Court | [Bewitched Forest](https://peritune.com/blog/2024/04/10/bewitched_forest/) |
| Rain Mill | [Lost Place 4](https://peritune.com/blog/2017/01/11/lost_place4/) |
| Kiln and the crossing trial | [Battle RetroRoman](https://peritune.com/blog/2021/04/29/taishoroman_battle/) |
| Sun Court | [Cryptic Canvas](https://peritune.com/blog/2023/09/15/cryptic_canvas/) |
| Quay | [Enchanter 3 · Celesta](https://peritune.com/blog/2020/07/16/enchanter3/) |
| Belfry, first phase | [Enchanter 3](https://peritune.com/blog/2020/07/16/enchanter3/) |
| Belfry, cocoon and second phase | [Midnight Masquerade](https://peritune.com/blog/2023/06/15/midnight_masquerade/) |
| After three voices | [Hesitation](https://peritune.com/blog/2022/02/26/hesitation/) |

Thirty effects come from [Ninja Adventure](https://pixel-boy.itch.io/ninja-adventure-asset-pack) by Pixel-boy and AAA. The recorded bell is [Meditation Gong](https://commons.wikimedia.org/wiki/File:Meditation_Gong.ogg) by Marble Toast. Both sources use CC0 1.0. The runtime varies playback rates and volume. [Recording provenance](src/assets/prelude/recordings.json) gives individual file names, source entries, gains, sizes and SHA-256 hashes. The first prologue and the earlier campaign have separate soundtracks.

## Original campaign

The game uses original **Ninja Adventure** artwork and sound effects by **Pixel-boy and AAA**, downloaded from the [author's pack page](https://pixel-boy.itch.io/ninja-adventure-asset-pack). The included README explicitly covers package assets, including commercial games, under **CC0 1.0**. We preserve the original [license](src/assets/LICENSE-Ninja-Adventure.txt) and [README](src/assets/README-Ninja-Adventure.md). Music is existing CC0 work by **Juhani Junkala / SubspaceAudio**, documented separately below.

Source archive: `Ninja Adventure - Asset Pack.zip`, read without modifying the preserved original. Its SHA-256, byte size, selected original ZIP entries, local aliases, image dimensions and individual SHA-256 are in [the manifest](src/assets/manifest.json). Selected Ninja Adventure files are byte-for-byte original. Canvas uses source rectangles, integer scaling, ordinary transforms, and gameplay indicators; no generated or redrawn raster art is included.

The subset contains **95 PNG images, 4 OGG music files, 5 WAV effects and 2 original license/readme files: 11,058,395 bytes** before manifests. Original source archives and licensing-page snapshots remain in local acceptance evidence and are excluded from the public runtime.

| Runtime role | Original asset | Verified frame layout |
|---|---|---|
| Player | `Actor/Character/SorcererBlack/SeparateAnim` | 16×16 cells; columns down, up, left, right. Walk has four temporal rows. Idle/Attack each have one pose per direction, not four-frame animations. Dead is one 16×16 pose. |
| Slime / shooter / charger / caster | `Actor/Monster/Slime`, `Skull`, `BlueBat`, `Eye` | Each original sheet is 64×64: four directions in columns, four temporal frames in rows. |
| Sentinel | `Actor/Boss/GiantFrog` | 40×40 cells: Idle 5, Charge 7, Attack 3, Jump 6, Hit 3. Single facing. |
| Warden | `Actor/Boss/TenguBlue` | Idle: six 68×68; Hit: eight 68×68; Walk: ten 82×82; Attack: fifteen 82×82. Single facing. |
| Crypt | `Backgrounds/Tilesets/Interior/TilesetInteriorFloor.png`, `TilesetWallSimple.png` | Original dark stone region and purple stone border; floor and walls are composed independently. |
| Props | `TilesetDungeon.png`, `TilesetElement.png` | Original props. Dungeon sheet is mainly mechanisms/objects and does not itself contain a full dungeon wall/floor set. |
| Shots / impact | `FX/Projectile`, `FX/Elemental`, `FX/Smoke`, `FX/Attack` | Fireball/Energy: 4×16px; BigEnergy: 4×24px; Explosion: 9×40px; Smoke: 6×32px; CircularSlash: 4×32px. Flame has eight 25×30 frames. |

Original Ninja Adventure effects map `shot` to Launch, `dash` to Whoosh, `hit` to Hit1, `death` to Explosion2, `relic` to PowerUp1. Playback is owned by the app and begins after a user gesture.

## Existing dark fantasy music

All four tracks are composed by **Juhani Junkala / SubspaceAudio** and released under CC0. Author-page evidence, the original pack INFO, original ZIP/WAV, exact download URLs, hashes and conversion details are retained in `.qa/atmosphere/music-source`; the shipped [music manifest](src/assets/music-manifest.json) and [selection notes](MUSIC-DIRECTION.md) record provenance.

| Recording | Scene | Author release |
|---|---|---|
| Catacombs | Hollow and mire | [JRPG Pack 3 — Evil](https://opengameart.org/content/jrpg-pack-3-evil) |
| Ancient Evil Awakens! | Cinder and storm | [JRPG Pack 3 — Evil](https://opengameart.org/content/jrpg-pack-3-evil) |
| Whispers From Beyond | Title, void and rift | [JRPG Pack 3 — Evil](https://opengameart.org/content/jrpg-pack-3-evil) |
| Epic Boss Battle | All bosses | [Boss Battle Music](https://opengameart.org/content/boss-battle-music) |

The first three OGG files retain exact original bytes. Epic Boss Battle is converted from the original WAV to Vorbis q5 with 3 ms edge fades to reduce loop clicks; no composition, synthesis, pitch/tempo change or arrangement is performed. Encoding introduces 2.903 ms of padding, documented in the music manifest. Playback gains normalize the ordinary tracks near -22 LUFS and Boss near -19 LUFS before the shared master gain. Technical decoding, loop-boundary playback and transition checks are verified; these measurements are not a subjective listening acceptance.

Research-only original contact sheets and the 532-page study stay outside this runtime. 0x72 DungeonTileset II was examined as an alternative; no art from that pack or another game's screenshots is included here.

## Expanded campaign subset

The campaign uses 22 distinct ordinary monster sheets (tiny Larva2 children excluded), including the original KappaGreen and ButterflyBlue atlases for Vanguard and Cinderfly. The ten original Boss families are GiantFrog, GiantBamboo, SquidGreen, GiantSlime, TenguBlue, GiantFlam, GiantBlueSamurai, DemonCyclop, GiantRacoonGold and GiantSpirit. The manifest records every source entry and animation family, including rectangular 96×48 Samurai idle/walk/hit cells. Some families use existing energy effects for gameplay windups.

The Refractor's 36×36 pixel body and moving plates are drawn in the game renderer. Its silhouette and phase indicators are original game art.

The five campaign biomes and purple rift use original interior/outdoor floor, nature, water, debris and FX crops. Four additional unmodified atlases (Relief, Pipes, VillageAbandoned and Field) supply cliff walls, furnace details, ruined columns and muddy ground. Palette/lighting adjustments happen in Canvas. Old runtime music has been replaced and removed; the original Ninja Adventure archive and previous published Git revisions preserve its provenance.
