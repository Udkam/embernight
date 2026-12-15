# 断钟长夜 · Embernight — asset provenance

## Scene and software

The playable world in [embernight.glb](src/game/embernight.glb) comes from 33 original Sculta 0.4.6 assemblies. [The production sources](scripts/studio/README.md) reuse the project's own pottery profiles and fittings. The actors and mechanisms have local pivots. In-game shadows, underwater light, mirror rendering, postprocessing, camera movement and animation run in WebGL. The UI is drawn in the game. Concept art is absent from the runtime.

The [Three.js 0.183.2 bundle](src/vendor/three.min.js), GLTFLoader and meshoptimizer decoder retain their MIT notices. The offline pack embeds these modules with their notices. Sculta and the toolchain remain separate.

## Music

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

## Sound design

- [RPG Sound Pack](https://opengameart.org/content/rpg-sound-pack) and [Swishes Sound Pack](https://opengameart.org/content/swishes-sound-pack) by artisticdude.
- [50 RPG Sound Effects](https://opengameart.org/content/50-rpg-sound-effects) by Kenney.
- [20 Sword Sound Effects](https://opengameart.org/content/20-sword-sound-effects-attacks-and-clashes) by StarNinjas.

These source effects use [CC0](https://creativecommons.org/publicdomain/zero/1.0/). Selected attacks and impacts were trimmed, pitched, layered and mixed with synthesized effects. See [input files and hashes](scripts/studio/sources.json), [cue construction](scripts/studio/score.py) and [recording ledger](src/assets/audio/recordings.json). This prologue has its own sound bank.
