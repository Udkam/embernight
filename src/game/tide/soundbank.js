// Offline acoustic performances. Commit only after the stem audit.
export const cycles = {"canal": 64.0, "lamplit": 64.0, "current": 32.0, "chain": 32.0, "saffron": 32.0, "fang": 40.0, "claws": 40.0, "hollow": 40.0, "harbor": 30.0, "capstan": 30.0, "ballast": 30.0, "shuttle": 24.0, "lattice": 24.0, "filament": 24.0, "mirror": 40.0, "hooves": 40.0, "shadow": 40.0, "fordBank": 32.0, "fordOars": 32.0, "fordFlood": 32.0, "washBank": 40.0, "washOars": 40.0, "washFlood": 40.0, "veilBank": 32.0, "veilOars": 32.0, "veilFlood": 32.0, "clayBank": 40.0, "clayOars": 40.0, "clayFlood": 40.0, "ropeBank": 40.0, "ropeOars": 40.0, "ropeFlood": 40.0, "cogBank": 30.0, "cogOars": 30.0, "cogFlood": 30.0, "skyBank": 40.0, "skyOars": 40.0, "skyFlood": 40.0, "vowBank": 40.0, "vowOars": 40.0, "vowFlood": 40.0, "postBank": 40.0, "postOars": 40.0, "postFlood": 40.0, "paneBank": 40.0, "paneOars": 40.0, "paneFlood": 40.0, "teaBank": 30.0, "teaOars": 30.0, "teaFlood": 30.0, "lungBank": 36.0, "lungOars": 36.0, "lungFlood": 36.0, "lionBank": 32.0, "lionOars": 32.0, "lionFlood": 32.0, "seedBank": 38.4, "seedOars": 38.4, "seedFlood": 38.4, "bowlBank": 50.0, "bowlOars": 50.0, "bowlFlood": 50.0};
export const paces = {"canal": 120, "lamplit": 120, "current": 120, "chain": 120, "saffron": 120, "fang": 144, "claws": 144, "hollow": 144, "harbor": 128, "capstan": 128, "ballast": 128, "shuttle": 160, "lattice": 160, "filament": 160, "mirror": 96, "hooves": 96, "shadow": 96, "fordBank": 120, "fordOars": 120, "fordFlood": 120, "washBank": 108, "washOars": 108, "washFlood": 108, "veilBank": 150, "veilOars": 150, "veilFlood": 150, "clayBank": 132, "clayOars": 132, "clayFlood": 132, "ropeBank": 84, "ropeOars": 84, "ropeFlood": 84, "cogBank": 168, "cogOars": 168, "cogFlood": 168, "skyBank": 90, "skyOars": 90, "skyFlood": 90, "vowBank": 138, "vowOars": 138, "vowFlood": 138, "postBank": 126, "postOars": 126, "postFlood": 126, "paneBank": 102, "paneOars": 102, "paneFlood": 102, "teaBank": 112, "teaOars": 112, "teaFlood": 112, "lungBank": 80, "lungOars": 80, "lungFlood": 80, "lionBank": 180, "lionOars": 180, "lionFlood": 180, "seedBank": 100, "seedOars": 100, "seedFlood": 100, "bowlBank": 72, "bowlOars": 72, "bowlFlood": 72};
// Ink ward uses three synced stems from the original 17 score. All are 16 bars at 120 BPM.
Object.assign(cycles,{paperDrone:32,paperQuill:32,paperSurge:32});
Object.assign(paces,{paperDrone:120,paperQuill:120,paperSurge:120});
// Two counterweight voices: three coincident 30-second recordings, 16 cells of 7/8.
Object.assign(cycles,{scaleBank:30,scaleOars:30,scaleFlood:30});
Object.assign(paces,{scaleBank:112,scaleOars:112,scaleFlood:112});
// Two needles: 24 actual 5/8 measures, 30 seconds, true common clock.
Object.assign(cycles,{hemBank:30,hemPly:30,hemWeight:30});
Object.assign(paces,{hemBank:120,hemPly:120,hemWeight:120});
// Paper courier: original 24 three-four bars, 40 seconds without a click track.
Object.assign(cycles,{runnelBank:40,runnelEddy:40,runnelWing:40});
Object.assign(paces,{runnelBank:108,runnelEddy:108,runnelWing:108});
// Six piers: 16 bars, same 32-second phrase in all three on-site mixes.
Object.assign(cycles,{shoreBank:32,shoreReply:32});
Object.assign(paces,{shoreBank:120,shoreReply:120});
// Scribe's chamber miniature: eight common-time bars at 72 BPM.
Object.assign(cycles,{bookBank:80/3,bookInk:80/3});
Object.assign(paces,{bookBank:72,bookInk:72});
// Year Watch acoustic battle arrangement: studio loops share the original note grid.
Object.assign(cycles,{lionTread:32,lionAnswer:32});
Object.assign(paces,{lionTread:180,lionAnswer:180});
Object.assign(cycles,{filmLetter:32,filmSeat:32});
Object.assign(paces,{filmLetter:150,filmSeat:150});
export const estuary = 24.0;
export const ironwork = {
  "crock": [
    0.09,
    0.608479
  ],
  "pad": [
    0.788479,
    0.8755
  ],
  "pipe": [
    1.753979,
    2.414021
  ],
  "hatch": [
    4.258,
    1.210979
  ],
  "swell": [
    5.558979,
    2.0
  ],
  "breach": [
    7.648979,
    1.0
  ],
  "keel": [
    8.738979,
    2.788042
  ]
};
