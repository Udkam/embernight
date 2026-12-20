import {ferries,inlets} from './inlets.js';
import {quays} from './paths.js';
import {stain} from '../ebb/festival-joinery.js';

// At the bell a rescue and a victory both finish the ward. Only a winning
// crew has put the timber down and can lend the slip to pedestrians.
export const keelDelivered=s=>s.tide?.ledger?.ark==='won';
export function applyKeelAccess(s){
 const open=keelDelivered(s);
 if(s.p&&!!s.p.keelRamp!==open)
  Object.defineProperty(s.p,'keelRamp',{value:open,configurable:true,enumerable:false});
}

// The three landing planes meet the actual north-east diagonal of Keel,
// the west edge of Reed and the north edge of Basin respectively. Keep
// the old deck at exactly zero, even for a save standing on its rim.
const {min,max,hypot}=Math;
const berth=inlets.Keel,[[u,v],[m,n]]=berth.edge.slice(3,5);
const a=n-v,b=m-u,span=hypot(a,b);
const reed=quays.Reed.points[3],west=reed[0]-quays.Reed.width*.5;
const north=ferries.Basin.points[0][1]-ferries.Basin.width*.5;
const fromKeel=(x,y)=>(((x-berth.x-u)*a-(y-berth.y-v)*b)/span-.047)*.342;
const fromReed=(x,y)=>(west-x-.045+max(0,42-y)*.39)*.456;
const fromBasin=(x,y)=>(north-y-.045)*.296;
const loft=()=>1.48;
export function keelRise(y,x){
 return max(0,min(fromKeel(x,y),fromReed(x,y),fromBasin(x,y),loft()));
}

// Align the cuts on either side of the ridge. Subdividing by the width
// of each course leaves steps and tiny holes where adjacent rows have a
// different number of boards. All work here runs once, at first reveal.
function cut(poly,value){
 const piece=[];
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length],d=value(...p),e=value(...q);
  if(d>=-1e-8)piece.push(p);
  if(d>1e-8&&e< -1e-8||e>1e-8&&d< -1e-8)
   piece.push(p.map((v,j)=>v+(q[j]-v)*d/(d-e)));
 }
 return piece;
}
function pave(b,rows,faceBank){
 const edge=new Map(),planes=[fromKeel,fromReed,fromBasin,loft];
 const top=([x,y])=>[x,keelRise(y,x)-.009,y];
 const id=([x,y])=>Math.round(1e6*x)+'/'+Math.round(1e6*y);
 function lay(poly){
  if(poly.length<3)return;
  b.facet(poly.map(top),stain('77553e'),true);
  for(let i=0;i<poly.length;i++){
   const p=poly[i],q=poly[(i+1)%poly.length],key=[id(p),id(q)].sort().join(':');
   if(!edge.delete(key))edge.set(key,[p,q]);
  }
 }
 for(const row of rows){
  // Reed turns at the upper end of the pier. Its face is planar on
  // each side of the turn, as are the deck, the sill and the loft.
  for(const side of [-1,1]){
   const part=cut(row,(x,y)=>side*(y-42));
   if(part.length<3)continue;
   for(const height of planes){
    let panel=part;
    for(const other of planes)if(height!==other)panel=cut(panel,(x,y)=>other(x,y)-height(x,y));
    if(panel.length<3)continue;
    lay(cut(panel,height));
    lay(cut(panel,(x,y)=>-height(x,y)));
   }
  }
 }
 // Hide the inside face of the skirt wherever it would protrude a
 // centimetre through the adjoining solid deck, speckling the landing.
 const [l,r]=berth.edge.slice(4,6);
 const embedded=([x,y])=>fromKeel(x,y)<=-.047*.342&&
   (x-berth.x-l[0])*(r[1]-l[1])<=(y-berth.y-l[1])*(r[0]-l[0])||
   y>=north&&x>=ferries.Basin.points[1][0]&&x<=ferries.Basin.points[0][0];
 for(const [p,q] of edge.values())if(!embedded(p)||!embedded(q))
  faceBank(b,p,q,top(p)[1],top(q)[1],-4.246,'4c392d');
}

export const keelApron={
 name:'半船巷',home:'Keel',requires:'keelRamp',floor:0,finish:'pine',pave,slope:keelRise,
 sign:(x,y)=>y<38.85?'煨木间':'半船巷',
 outline:[[-35.62,42.87],[-35.29,41.14],[-33.04,38.69],[-32.74,35.05],
  [-31.39,34.55],[-26.85,35.04],[-26.51,38.86],[-24.83,40.17],
  [-22.97,40.83],[-21.03,41.91],[-22.57,44.86],[-23.49,46.18],
  [-23.68,49.95],[-30.51,49.97],[-31.11,46.37],[-33.37,44.31]],
};
const station=(x,y)=>[x,y,keelRise(y,x)];
const door=station(-29.7,40.15),fork=station(-27.06,43.91);
export const keelLanes=[
 [[-32.79,43.89],station(-30.31,43.42),fork,reed],
 [fork,station(-26.86,46.25),[-26.79,50.62]],
 [station(-29.84,36.21),door,station(-30.31,43.42)],
 [door,fork],
];
