import {serviceGate} from './machine-cut.js';

// The roll house is founded on two heavy jaws. The outer towpath
// climbs the east jaw and descends to the old high water mark. Both
// paths meet on the same wet sill, just above the estuary.
export const footRise=y=>Math.min(0,Math.max(-.812,(76.91-y)*.234));
export const crestRise=y=>Math.max(footRise(y),Math.min(1.516,(y-72.11)*.374,(81.48-y)*.476-.812));
export const drumSeal=[[258.12,78.49],[259.08,77.42],[260.31,77.04],[265.42,76.99],
 [265.56,75.08],[265.56,80.89],[263.41,82.57],[259.87,82.57],[258.12,80.41]];
export const pressSeal=[[269.23,75.08],[271.24,72.05],[274.63,73.91],
 [275.51,76.32],[275.03,79.83],[273.15,81.48],[269.23,81.48]];
export const gateSeal=[[265.56,75.08],[269.23,75.08],[269.23,80.89],[265.56,80.89]];
// The plank ends nest into the stone at the dry foot of the dam.
// All of this overlap is on the single, level lower course.
export const scarf=[[272.81,81.48],[272.58,81.99],[271.94,82.56],[271.56,83.45],
 [271.51,84.26],[271.06,84.89],[270.99,85.23]];
export const lowerBank=[[266.41,85.23],[261.79,87.22],[257.75,88.18],[254.37,87.16],
 [253.09,85.22],[252.97,83.44],[253.38,81],[253.22,78]];
export const cove=[[251.78,75.05],[263.64,75.05],[263.64,70.24],[271.24,70.24],[271.24,72.05],
 [274.63,73.91],[275.51,76.32],[275.03,79.83],[273.15,81.48],...scarf,...lowerBank,[251.78,76.57]];
export const rise=[[269.37,70.24],[278.52,70.24],[281.31,72.36],[281.78,74.98],[279.88,79.48],
 [276.53,83.28],[273.12,85.23],[269.42,85.23],[269.42,81.48],[273.15,81.48],
 [275.03,79.83],[275.51,76.32],[274.63,73.91],[271.24,72.05],[269.37,72.05]];

// The press foot sinks with the existing service latch. Extend its
// plate under both thresholds, so the player's full footprint fits
// on either side of the join. Nothing here owns a new saved bit.
export const southernLots=[
 {name:'更纸湾',home:'Winder',floor:0,finish:'pine',outline:cove,blocks:[drumSeal,pressSeal],holes:[gateSeal],slope:footRise},
 {name:'转印堤',home:'Winder',floor:0,finish:'basalt',outline:rise,holes:[],blocks:[],slope:crestRise},
 {name:'收架口',home:'Winder',floor:0,finish:'pine',outline:[[265.56,73.65],[269.23,73.65],
  [269.23,82.35],[265.56,82.35]],blocks:[],holes:[],gate:serviceGate,slope:footRise},
];

// Surveyed feet of the same machine. Both alternatives start at the
// south face of the shoe and end on the inherited floor of Winder.
export const millShore=[[248.34,74.71],[253.01,74.97],[255.18,81.14],[256.75,85.76],
 [259.76,85.45],[261.78,85.21],[266.99,83.35]];
export const millCrest=[millShore.at(-1),[270.15,83.27],[274.59,82.78],[277.81,79.77],
 [278.53,76.38],[276.01,72.33],[270.89,70.86],[267.16,69.24],[267.21,63.85]];
export const millAisle=[millShore.at(-1),[267.32,81.68],[267.32,77.96],[267.32,73.89],...millCrest.slice(-2)];

// The old room still owns combat and mail. The lot supplies only the
// next turn, including when a distant pin needs the other exit.
export function millNote(s,exit){
 if(!s.p||s.fight||s.cut||s.death||!s.tide?.arc)return null;
 const {x,y,floor}=s.p;
 if(x<251.74||x>281.81||y>88.21||y<(x<263.64?76.72:65.9))return null;
 const level=x>271?crestRise(y):footRise(y);
 if(Math.abs((floor||0)-level)>.074)return null;
 const done=s.tide.ledger;
 const western=done?.undertowWinder==='won'&&done?.undertowCounter==='won';
 const id=exit==='Turret'||exit==='Winder'?exit:western?'Turret':'Winder';
 const east=id==='Winder',open=!!(s.p.openRoutes&serviceGate);
 const mouth=x>=265.56&&x<=269.23;
 let clue;
 if(mouth&&y>=75.08&&y<=80.89){
  if(!open)return null;
  clue=east?'沿压板向北，回发条井':'从南口出机腹，沿湿岸向西';
 }else if(y<75.08&&x<=271.24){
  clue=east?'向北回发条井':y<73.73?'绕过盘簧，向西回堡':
   open?'贴盘簧南沿向西回堡':'横辊未降，贴盘簧南沿向西';
 }else if(x>271.24||x>269.23&&y<81.68){
  clue=east?'沿堤向北，过坡顶回发条井':'沿堤南下，贴湿岸向西回堡';
 }else if(x>265){
  clue=east?(open?'压板已平，穿机腹北返发条井':'横辊未降，往东登堤回井'):
   open?'压板通井，沿湿岸向西回堡':'横辊未降，向西绕过卷纸';
 }else if(x<257.33){
  clue=east?'沿卷纸南岸向东':'向北上坡，往西进转轮堡';
 }else clue=east?'沿弧槽向东，去卷纸另一头':'沿弧槽向西，绕过卷纸上坡';
 return {id,clue};
}
