import {carpentry} from '../ebb/festival-joinery.js';
import {quays} from './paths.js';

// The shop releases the wet mats only once the two children have a fate.
// A second turn of the original bridge never shuts the towpath behind us.
export function ropesClear(s){
 const t=s.tide;
 if(!t?.voyage||!t.arc||t.chronicle?.modern!==true)return false;
 if(t.route==='turn')return t.turns>1||t.turns===1&&t.turn===0;
 if(t.route==='reply')return t.signal===true;
 return t.route==='rush'&&s.seen.Grove===true;
}
const released=new WeakMap();
export function setRopeAccess(s,lift=false){
 const open=ropesClear(s);
 if(!s.p||!!s.p.reeved===open)return;
 Object.defineProperty(s.p,'reeved',{value:open,configurable:true,enumerable:false});
 if(lift&&open)released.set(s,{body:s.p,at:s.now});
}
// Only the live release takes up the slack. Returning to the same shutters
// from a saved crossing finds them fully gathered. A dash always clears.
export function loosen(s,reduced){
 if(!s.p.reeved)return 0;
 const q=released.get(s);
 if(reduced||!q||q.body!==s.p||q.at>s.now||s.now-q.at>=1.12)return 1;
 const d=Math.hypot(s.p.x+20.146,s.p.y-33.709);
 return Math.min(1,Math.max((s.now-q.at)/1.12,(11-d)/3.64));
}

// The old elbow occupies y <= 30.1 and the towpath y >= 37.3 within
// this footprint. Keep each old surface exactly level. The rise is over
// the drying rack only, well west of the submerged freight gallery.
export const ropeRise=y=>Math.max(0,Math.min(.58,(y-30.35)*.28,(37.04-y)*.264));
const outline=[[-20.13,26.6],[-18.485,25.66],[-17.481,26.325],[-17.234,27.445],
 [-17.542,28.816],[-19.051,30.141],[-19.008,31.961],[-18.85,33.97],
 [-18.59,36.531],[-18.36,37.43],[-17.247,38.725],[-17.66,40.251],
 [-19.62,42.532],[-21.498,43.345],[-21.58,39.066],[-21.512,36.64],
 [-21.775,33.825],[-21.915,31.16],[-21.94,29.356],[-21.282,28.129],[-20.377,27.56]];
// Add both ends of each plane to the survey. The renderer already splits
// the surface into horizontal courses at every vertex in the contour.
const breaks=[30.35,30.35+.58/.28,37.04-.58/.264,37.04];
function split(a,i){
 const b=outline[(i+1)%outline.length];
 const cuts=breaks.filter(y=>(y-a[1])*(y-b[1])<0);
 if(a[1]>b[1])cuts.reverse();
 return [a,...cuts.map(y=>[a[0]+(b[0]-a[0])*(y-a[1])/(b[1]-a[1]),y])];
}
// From the canal the two shoulders peel away from the player's line of
// sight. Slice off the concealed end grain as well, leaving just a 55 mm
// lap under each old slab. The walking footprint still joins both roads.
function outside([x,y],[a,b],r){
 const dx=a-x,dy=b-y,length=Math.hypot(dx,dy);
 return ([u,v])=>((u-x)*dy-(v-y)*dx)/length-r+.055;
}
const joints=[outside([-17.15,29],[-22.58,22.32],2.09),
 outside(quays.Reed.points[3],quays.Reed.points[4],quays.Reed.width*.5)];
function trim(loop){
 for(const distance of joints){
  const cut=[];
  for(let i=0;i<loop.length;i++){
   const a=loop[i],b=loop[(i+1)%loop.length],d=distance(a),e=distance(b);
   if(d>=0)cut.push(a);
   if(d*e<0)cut.push(a.map((v,k)=>v+(b[k]-v)*d/(d-e)));
  }
  loop=cut;
 }
 return loop;
}
// The planking exists behind the mats even while it is closed to foot
// traffic. Bury both ends below the old -21 mm towpath, never above it.
// At the two mouths the joists sit on the old vault rather than crossing
// the cargo lane with another full-height wall.
function deck(b,rows){
 const {face}=carpentry(b);
 const cap=([x,y])=>[x,ropeRise(y)-.036,y];
 for(const row of rows){
  const board=trim(row);
  if(board.length>2)face(board.map(cap),'946f48');
 }
 const loop=trim(ropeLane.outline);
 for(let i=0;i<loop.length;i++){
  const p=loop[i],q=loop[(i+1)%loop.length],a=cap(p),z=cap(q);
  const apron=Math.min(p[1],q[1])<30.2||Math.max(p[1],q[1])>37.26;
  const side=(t,u,c)=>face([[a[0],t,a[2]],[z[0],t,z[2]],[z[0],u,z[2]],[a[0],u,a[2]]],c);
  if(!apron){
   side(-5.19,-3.924,'24332d');
   side(-3.924,-3.838,'66583a');
   side(-3.838,-.36,'4a4433');
  }
  face([[a[0],-.36,a[2]],[z[0],-.36,z[2]],z,a],'70543a');
 }
}
export const ropeLane={
 name:'晒缆里',home:'Steps',requires:'reeved',floor:0,finish:'wood',
 slope:ropeRise,outline:outline.flatMap(split),pave:deck,
};
// The northern pinch turns between the two existing towing shoes.
// The far ends sit on the two original centre lines.
export const ropeTrack=[
 [-18.96,29-6.68/3],[-18.927,28.216],[-19.764,28.919],[-20.526,29.825],
 [-20.48,31.049],[-20.348,33.165],[-20.021,36.672],[-19.929,38.641],
 [-22.86+5.82*.574,44.38-5.96*.574],
].map(([x,y])=>[x,y,ropeRise(y)]);
