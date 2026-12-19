import {unloadFork} from './lantern-arcade-way.js';
import {section} from '../tide/town-layout.js';
// The market is built around an old bell hoist. Carts go through the
// sluice beneath the drying floor. The procession runs on the high side.
// Outlines here are in survey coordinates, independent of combat triggers.
const box=(l,t,r,b)=>[[l,t],[r,t],[r,b],[l,b]];
export const freightGate=16777216;
export const fairDoors=s=>s.tide?.arc?.freightLoose===true&&s.tide?.ledger?.undertowFiretrail==='won';
export const openFreight=lot=>lot.gate===freightGate;
// Set the jamb back from the inside of the bend. At the old station the
// low road still occupied the west third of the shutter's visible width.
export const storeDoor=3.68;
export function slipFloor(y,x=188){
 const lip=section(unloadFork,x,y,true);
 const flat=-.63*Math.min(1,Math.max(0,(y-.55)/8));
 const t=Math.max(0,Math.min(1,(lip.edge+1.92)/1.92));
 return flat+(lip.floor-flat)*t*t*(3-2*t);
}
export const lineKnot={x:188.68,y:9.84,floor:-.63};
export const cargoSlack={x:186.03,y:-6.07,floor:0};
export const stalls={
 drying:box(157.62,11.64,165.47,21.28),
 shop:[[166.07,13.1],[172.1,13.1],[172.1,17.92],[170.77,19.5],[166.07,19.5]],
 kitchen:[[157.29,-18.3],[166.39,-18.3],[166.39,-10.02],[162.89,-10.02],[162.89,-6.22],[157.29,-6.22]],
 drums:box(168.51,-22.64,174.12,-13.92),
 wicks:[[158.3,22.29],[169.66,22.29],[169.66,24.55],[158.3,24.55]],
 green:box(171.13,23.13,176.86,26.07),
 north:box(183.08,-8.21,185.38,3.41),
 east:[[190.52,-6.87],[194.86,4.95],[192.69,5.87],[189.49,-2.24],[189.49,-6.87]],
 house:[[196.67,6.83],[203.9,6.83],[203.9,14.9],[200.04,14.9],[200.04,12.28],[196.67,12.28]],
 arch:box(205.36,4.9,209.17,13.25),
 sheds:box(201.33,26.61,206.63,32.3),
};
const wetMarket=[[161.2,-9.37],[165.52,-9.37],[165.52,-6.49],[161.2,-4.14]];
const millRace=[[170.1,-11.73],[175.88,-11.73],[176.42,-9.26],[169.63,-9.26]];
// Northern freight shelves are deliberately separate from the public arcade.
// The door masks a real cut in the yard. Opening it reunites the two courtyards.
const frontage=[[157.37,-18.46],[168.52,-18.46],[168.52,-32.71],[175.73,-32.71],
 [175.73,-35.58],[199.11,-35.58],[204.39,-28.14],[204.39,-13.66],
 [199.28,-8.49],[195.01,-7.73],[190.51,-4.06],[190.51,-1.7],[189.73,1.9],
 [185.36,1.9],[185.36,5.3],[181.71,5.3],[181.71,9.25],[171.66,15.78],
 [171.66,19.22],[177.94,19.22],[181.92,23.15],[185.28,25.26],[185.28,35.54],
 [177.6,39.01],[172.12,45.45],[155.31,45.45],[154.65,27.87],[156.83,16.09],[156.83,-3.71]];
const festivalRoad=[[176.64,25.43],[181.77,19.57],[184.71,17.95],[188.3,18.79],
 [197.04,18.79],[197.04,15.78],[201.66,15.78],[201.66,12.87],[207.23,12.87],
 [207.23,6.47],[211.48,6.47],[211.48,1.02],[215.18,-2.04],[229.12,-1.86],
 [233.02,3.57],[233.02,18.17],[226.72,21.29],[216.26,21.9],[211.28,20.26],
 [211.28,27.17],[201.57,27.17],[201.57,38.62],[197.92,42.29],[178.08,42.29],[176.64,35.94]];
const well=[[199.81,16.61],[204.29,16.61],[204.29,18.49],[199.81,20.63]];
// The entrance to the print house bows beneath the street. A closed cart
// occupies one bay, leaving the level timber threshold visible on both sides.
const goods=[[184.92,-10.65],[189.42,-10.65],[189.42,-3.62],[190.32,3.52],
 [190.32,9.4],[188.75,10.95],[185.19,9.88],[185.19,6.74],[184.92,1.5]];
const cut=box(184.48,storeDoor-.46,190.93,storeDoor+.17);
const rooms=['Firetrail','HourDrum','LongWatch','Clappers','UnlitToll'];
export const festivalYard={
 id:'festival',rooms,retired:rooms,lanes:['FiretrailToUnlitToll','FiretrailToClappers','HourDrumToLongWatch'],
 cuts:[frontage,festivalRoad,goods],
 lots:[
  {name:'纸扎坊',home:'HourDrum',outline:frontage,finish:'clay',
    holes:[wetMarket,millRace,box(185.3,-7.6,189.56,2.9)],blocks:[stalls.drying,stalls.shop,stalls.kitchen,stalls.drums,stalls.wicks,stalls.green,stalls.north,stalls.east]},
  {name:'抬灯街',home:'Firetrail',outline:festivalRoad,finish:'clay',holes:[well],
    blocks:[stalls.house,stalls.arch,stalls.sheds]},
  {name:'接灯埠',home:'Firetrail',outline:goods,finish:'wood',crossStep:.29,slope:slipFloor,blocks:[cut],omit:freightGate},
  {name:'走货穿堂',home:'Firetrail',outline:goods,finish:'wood',crossStep:.29,slope:slipFloor,gate:freightGate},
 ]
};
