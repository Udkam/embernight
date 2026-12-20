// The painted stage and the court keep their original fighting limits.
// The public floor between them widens to a workshop. The low path
// underneath the carrier has another section, and a different headroom.
export const shadowWingGate=33554432;
export const shadowRaised=s=>s.tide?.arc?.shadowRaised===true&&
 s.tide?.ledger?.undertowJudges==='won';

const clip=x=>Math.max(0,Math.min(1,x));
export function shadowFloor(y,x){
 const shoe=clip((420-x)/3.7)*clip((-y-30.53)/2.2)*.076;
 const aisle=-.782+shoe-.114*clip((x-426.6)/4.7);
 const climb=clip((-y-34.62)/9.49)*clip((x-442.46)/2.94);
 return aisle*(1-climb);
}
// Swept between the end bays of the old public run. Outside the
// narrow express line a bent return leads behind the hanging screens.
const forecourt=[[418.14,-58.19],[427.57,-62.26],[428.39,-65.36],
 [432.24,-67.75],[438.61,-67.75],[440.17,-63.21],[445.76,-61.88],
 [445.76,-54.56],[441.86,-54.41],[438.28,-50.11],[435.98,-48.04],
 [430.72,-48.04],[428.11,-51.93],[419.41,-51.03]];
// Keep a hand's clearance around the .229 m folds and the .212 m feet,
// without a second invisible wall on the narrow backstage return.
export const theaterScreen={x:433.6,y:-52.79,half:1.19};
const screens=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>
 [theaterScreen.x+u*.27,theaterScreen.y+v*(theaterScreen.half+.247)]);
const flySpace=[[431.834,-63.42],[433.04,-64.88],[433.84,-64.13],[433.84,-61.75],[431.834,-61.75]];

// Approach the old sill at its wettest point. Cross below the centre
// of the scenery rail, then turn away from the glass furnace before
// ascending into the theatre. The southern bypass remains open.
const alley=[[415.84,-32.16],[418.63,-32.91],[419.42,-34.88],[421.89,-34.88],
 [422.45,-35.73],[427.66,-35.73],[428.66,-38.63],[430.69,-39.97],
 [435.8,-37.52],[441.67,-35.02],[442.34,-35.53],[445.49,-39.92],
 [446.38,-43.44],[446.64,-48.01],[449.46,-48.01],[449.38,-42.04],
 [448.21,-37.4],[445.89,-34.14],[442.9,-33.03],[440.82,-31.67],
 [432.23,-35.88],[431.08,-35.33],[430.17,-32.48],[428.54,-30.02],
 [427.44,-28.84],[419.1,-27.42],[416.22,-28.29]];
const trough=[[422.68,-32.5],[424.77,-33.14],[426.43,-32.52],[425.91,-31.83],
 [423.32,-30.97],[422.62,-31.42]];
const bay=[[422.67,-38.59],[425.47,-38.59],[427.03,-37.73],
 [427.03,-34.14],[422.67,-34.14]];
const drum=[[420.19,-34.92],[421.51,-34.92],[421.51,-33.92],[420.19,-33.92]];
export const shadowHandle=Object.freeze({x:420.86,y:-33.65,floor:shadowFloor(-33.65,420.86)});
export const shadowSeat=Object.freeze({x:424.59,y:-37.073,floor:shadowFloor(-37.073,424.59)});
export const theaterFixtures={screens,flySpace,trough,drum,bay};
// The underside is open only over the bend below the high carrier.
// Keep both truss tails and their original load-bearing corner shoes.
export function belowCarrier(x,y,pad=0){
 const d=y+38.15-(x-430.7)*.45;
 return x>431.9-pad&&x<443.42+pad&&d> -4.19-pad&&d<2.35+pad;
}
export const theaterYard={
 retired:['Judges','Props'],
 id:'theater',rooms:['Judges','Props','Apron'],lanes:['JudgesToApron'],cuts:[forecourt,alley,bay],
 lots:[
  {name:'换景台口',home:'Judges',outline:forecourt,finish:'wood',blocks:[screens],holes:[flySpace]},
  {name:'晾影池',home:'Props',outline:alley,finish:'press',slope:shadowFloor,blocks:[drum],holes:[trough]},
  {name:'排影台',home:'Judges',outline:bay,finish:'wood',slope:shadowFloor,gate:shadowWingGate},
 ]
};

// Surveyed centres, west to east. The response platform branches north
// from the foot of the spindle. None of the points switch floors.
export const theaterSpine=[[414.54,-30.15],[418.92,-30.23],[420.67,-29.71],[424.42,-29.74],
 [427.11,-30.42],[428.78,-32.85],[429.88,-37.17],[430.86,-38.01],[435.95,-35.46],
 [440.99,-33.34],[442.34,-34.07],[443.84,-35.26],[446.74,-39.08],[447.85,-43.77],[447.85,-47.52]];
export const theaterTapPath=[theaterSpine[1],[420.86,-30.87],[420.86,-31.91]];
export const theaterSeatPath=[theaterTapPath.at(-1),[420.82,-32.52],[421.99,-33.38],
 [423.58,-34.01],[shadowSeat.x,shadowSeat.y]];
export function theaterIntent(s){
 if(!s.p||s.fight||s.death||s.cut||!s.tide?.arc)return null;
 const {x,y,floor}=s.p,ledger=s.tide.ledger;
 // The leading boot crosses the room outline before the whole body
 // fits inside Apron. Keep the ramp pilot until the room really changes.
 if(x<417.6||x>449.51||y< -48.01||(y< -46.36&&s.id==='Apron')||y> -27.39||
    Math.abs((floor||0)-shadowFloor(y,x))>.074)return null;
 const out=ledger?.undertowJudges==='won'&&ledger?.undertowApron!=='won';
 const id=out?'Apron':'Judges';
 const stage=x>422.43&&x<427.25&&y< -35.64&&shadowRaised(s);
 const clue=stage?'从幕口回池南，绕过水面':
   x>443.41?out?'上坡，从台口南面进戏楼':'沿斜坡下到运景梁底':
   x>431.02?out?'穿到梁东，再折向北上坡':'穿到梁西，向南绕过影池':
   x>427.3?out?'向北绕池，走运景梁下':'贴池南岸回低门':
   out?'沿池南岸，绕到运景梁下':'向西回低门，再往北上判影关';
 return {id,clue};
}
