import {serviceGate} from './machine-cut.js';
import {southernLots} from './mill-tail.js';
import {rookByway} from './rook-bastion-way.js';

// Survey in world metres. A room is still the address for an encounter
// or a letter. Only the works, their foundations and their water occupy
// the ground between these addresses.
const rooms=['Catch','Winder','Counter','Turret','Pendula','Bells'];
const lanes=['CatchToCounter','CatchToWinder','WinderToCounter','WinderToTurret',
 'CounterToPendula','TurretToPendula','TurretToBells'];

// The feeder ends at the notch of the open forebay. The broad east
// cheek is swept around the scoop. A narrow western jaw houses the lead.
export const forebay=[[265.27,24.45],[268.91,24.45],[270.12,23.29],[272.56,23.29],
 [273.58,24.84],[275.12,25.39],[275.83,26.03],[276.16,27.91],[276.16,30.18],
 [275.29,32.46],[273.34,34.62],[270.34,34.62],[269.44,33.56],[267.01,33.56],
 [264.12,32.08],[264.12,26.04]];
// Two bearing walls support one roof. A person following the channel
// can pass below the old keel and climb clear onto the inspection berm.
export const measuringAisle={west:269.86,east:272.73,north:6.02,south:14.2};
const {west,east,north,south}=measuringAisle;
export const headworks=[
 [[263.98,north],[west,north],[west,south],[263.98,south]],
 [[east,north],[277.53,north],[277.53,7.03],[276.38,7.96],[276.38,south],[east,south]],
];
export const eastBastion=[[293.94,30.12],[299.13,30.12],[299.13,31.35],
 [296,35.54],[287.49,35.54],[287.49,32.37],[293.94,32.37]];
// The dry inspection berm climbs behind the upper hull. It levels out
// well before either old court, so old flat saves require no migration.
export const inspectionRise=y=>Math.max(0,Math.min(1.36,(6-y)*.344));
const feed={
 name:'倒擒闸房',home:'Catch',floor:0,finish:'pine',slope:inspectionRise,
 outline:[[253.94,13.61],[257.59,9.18],[258.89,5.37],[261.32,1.52],[270.12,.27],
  [281.18,.27],[284.4,1.64],[290.4,3.12],[298.1,3.12],[304.08,7.24],[304.08,23.47],
  [301.54,29.64],[296.14,36.61],[287.32,36.61],[284.35,41.93],
  [279.75,45.94],[260.56,45.94],[254.39,36.02],[253.94,29.62]],
 holes:[forebay],blocks:[...headworks,eastBastion],
};

// The drain is the footprint shared by the water cut and the sloping
// floor. It widens well below the lip, then narrows into the tailrace.
// The old service trench to its east is separately retained.
export const pumpDrain=[[239.16,35.96],[243.36,35.96],[243.36,37.1],[244.14,38.03],
 [244.14,40.15],[246.36,43.28],[246.36,45.89],[245.66,46.44],
 [245.66,47.67],[244.07,49.34],[244.07,50.56],[238.15,50.56],
 [238.15,49.26],[236.21,47.61],[235.23,45.54],[235.23,42.95],
 [236.52,40.27],[236.52,38.93],[239.16,37.7]];
export const pumpWest=[[234.82,37.94],[237.86,36.4],[239.16,36.4],
 ...pumpDrain.slice(12).toReversed(),[236.78,50.04],[234.64,48.17],[234.24,45.49],[234.24,42.03]];
export const pumpEast=[...pumpDrain.slice(2,10),[247.66,48.82],
 [248.26,46.62],[247.92,42.38],[244.58,37.46]];
export const pumpDepth=y=>-Math.max(0,Math.min(1.93,(y-36.12)*.365,(50.4-y)*.365));
const returnHall={
 name:'回流泵房',home:'Counter',floor:0,finish:'pine',
 outline:[[226.44,28.28],[230.84,24.87],[234.81,24.87],[234.81,16.22],
  [238.61,12.42],[245.08,12.42],[245.08,17.19],[253.94,17.19],
  [255.4,19.76],[255.4,29.7],[251.68,31.04],[244.55,31.04],
  [244.55,36.83],[248.8,42.12],[252.26,50.93],[258.42,50.93],
  [258.42,61.94],[224.76,61.94],[224.76,50.83],[221.9,47.97],[221.9,31.63]],
 holes:[pumpDrain],blocks:[pumpWest,pumpEast],
};
const pumpFloor={
 name:'退水底仓',home:'Counter',floor:0,finish:'iron',gate:serviceGate,
 slope:pumpDepth,
 outline:[[239.16,34.52],[243.36,34.52],...pumpDrain.slice(2,10),
  [244.07,51.98],[238.15,51.98],...pumpDrain.slice(12)],
 holes:[],blocks:[],
};

// The tailrace remains open to the south, including the submerged
// approach from Gills. The gear pit sits off the old lifting floor.
export const gearPit=[[254.87,65.89],[257.61,67.58],[261.53,69.03],
 [261.53,73.73],[255.36,73.73],[254.87,71.33]];
const winding={
 name:'发条井下房',home:'Winder',floor:0,finish:'pine',
 outline:[[243.97,57.87],[248.74,52.44],[259.21,52.44],[259.21,40.41],
  [276.44,40.41],[276.44,58.09],[282.43,60.42],[282.43,68.67],
  [277.49,71.87],[265.22,71.87],[265.22,76.72],[252.41,76.72],[243.97,73.74]],
 holes:[gearPit],blocks:[],
};
export const spillWell=[[213.13,55.42],[215.51,53.55],[219.64,53.55],[219.64,55.63],
 [217.17,59.74],[217.17,63.38],[213.13,63.38]];
export const soundBox=[[211.98,76.25],[217.65,76.25],[217.65,82.75],[213.53,82.75],[211.98,80.79]];
const tail={
 name:'回声水院',home:'Turret',floor:0,finish:'wood',
 outline:[[206.13,65.68],[210.96,60.12],[210.96,55.73],[213.99,50.96],[214.34,48.17],
  [223.15,44.91],[233.73,50.87],[233.73,60.38],[228.61,64.24],
  [228.61,82.12],[224.73,85.33],[213.06,85.33],[208.22,82.89],
  [202.17,82.89],[198.78,79.76],[198.78,70.27]],
 holes:[spillWell],blocks:[soundBox],
};

export const millYard={
 id:'mill',rooms,lanes,retired:rooms,
 lots:[feed,returnHall,pumpFloor,winding,tail,...southernLots,rookByway],
 cuts:[feed.outline,returnHall.outline,winding.outline,tail.outline,...southernLots.map(q=>q.outline),rookByway.outline],
};
