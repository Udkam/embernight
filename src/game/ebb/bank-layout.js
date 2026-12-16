// Source locations are court-local metres. Authored variants are installed
// only at encounter start; older saves continue with their existing waves.
export const crossedPlans={
  undertowSpin:{
    kind:'kiln',open:3,cap:4,ready:2,rows:[
      ['Wheel',-4,-2],['Bellow',4,-4],['Shard',1,1],['Wheel',-1,-7],['Shard',6,-1],
    ],
  },
  undertowSight:{
    kind:'lens',open:3,cap:4,ready:2,rows:[
      ['Lens',-2,-6],['Prism',-5,0],['Prism',4,-1],['Comet',5,4],['Prism',-7,-5],
    ],
  },
  undertowFrit:{
    kind:'mirror',open:4,cap:5,ready:3,rows:[
      ['Bead',0,-6],['Gecko',-5,-1],['Gecko',4,-1],['Wheel',0,2],['Bead',-2,-8],['Gecko',-7,2],
    ],
  },
  undertowDewfall:{
    kind:'bloom',open:3,cap:4,ready:1,batchDelay:.282,rows:[
      ['Radical',-2,-6],['Seedling',4,-2],['Kite',-5,0],['Seedling',5,4],['Radical',1,-8],['Kite',-7,3],
    ],
  },
};
export const crossingKind=s=>s?.fight?.inkSet&&crossedPlans[s.fight.key]?.kind;
export const bankWind=Object.freeze({kiln:.9,lens:1.05,mirror:.72,bloom:1.15});
export const staleMarkNames=['axle','prism','reflection','petal'];
export const bankExit={
  kiln:[7.22,-3.34],lens:[-8.93,-1.82],mirror:[6.24,-6.38],bloom:[-5.75,2.63],
};
