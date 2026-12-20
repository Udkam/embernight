import {carpentry,interp} from './festival-joinery.js';
import {gradeProfile} from './graded-path.js';

// X follows the unbent chord of the boat, +V points inland. The bending
// mould and the travelling face of the pine have different radii.
const {sqrt,abs,sin,cos,min,max}=Math;
const loc=(u,v,h)=>[289.79+.698*u+.716*v,h,153.64+.716*u-.698*v];
const curve=u=>6.012-.0376*u*u;
const point=(x,d,y)=>loc(x,curve(x)+d,y);
const rim=x=>1.256-.0114*x*x;
const start=-9.616,end=8.72;
const bend=(x,d,y)=>point(x,d,rim(x)+y);

// One continuous foot for the steam bed. Its front follows the carved
// edge, widening into a trough as the planks spring away from the form.
function breast(way,b){
 const {face,beam}=carpentry(b);
 const at=u=>{
  const p=v=>{const [x,,z]=loc(u,v,0);return gradeProfile(way.bank,x,z);};
  let near=0,far=7;
  for(let j=0;j<12;j++){
   const s=(near+far)*.5;
   if(p(s).edge>0)near=s;else far=s;
  }
  const y=p(far).floor;
  const top=rim(u);
  // Taper the low sill into both ends without creating another step.
  const t=max(0,min(1,(u+10.26)*1.57,(9.455-u)*1.2));
  return [
   loc(u,far+.232,-1.64),loc(u,far+.14,y-.13),
   loc(u,far+.141,y+.31*t),loc(u,far+.237,y+.388*t),
   loc(u,far+.344,y+.381*t),loc(u,far+.54,y+.15*t),
   point(u,1.328,top+.199*t),point(u,1.448,top+.291*t),
   point(u,2.29,top+.288*t),point(u,2.91,-1.861)
  ];
 };
 const list=['283636','46443a','b5925a','775337','513f26','193639','654128','493529','323735'];
 let last=at(-10.26);
 for(let j=1;j<=71;j++){
  const u=-10.26+(9.455+10.26)*j/71;
  const p=at(u);
  for(let i=0;i<list.length;i++){
   const shade=i===1?.82+.161*cos(.932*Math.floor(j/4)):.99;
   face([last[i],p[i],p[i+1],last[i+1]],list[i],0,shade);
  }
  if(j===1||j===71){
   const v=j===1?last:p;
   face([v[0],v[1],v[4],v[8],v[9]],'353932');
  }
  last=p;
 }
 // The steel bearing on the last dog is bolted directly to the sill.
 for(const u of [-8.55,-4.27,.47,4.31,7.73]){
  beam(bend(u,.19,.44),bend(u,1.965,.36),.46,.386,'483220');
  beam(bend(u-.181,.105,.68),bend(u-.181,1.884,.68),.086,.095,'927148');
 }
}

function stock(b){
 const {face,beam,lathe}=carpentry(b);
 const raw=(u,d,h)=>{
  const s=(u-start)/(end-start);
  const thickness=1.-.385*s*s;
  const sag=.113*sin(s*6.472)+.235*(1.-s)**2+.541*s**4;
  return bend(u,.548+d*thickness,.69+h*thickness+sag);
 };
 // The outside of the billet has bark, the worn edge is freshly planed.
 // Keep the end grain and its taper visible from above.
 const rings=[
  [-.37,.06,'583c27'],[-.418,.246,'744927'],[-.405,.9,'966333'],
  [-.369,1.146,'d5964c'],[-.255,1.199,'efba67'],[.066,1.21,'d7a258'],
  [.24,1.227,'d7a45c'],[.39,1.142,'926535'],[.39,.142,'613d22'],[.298,0,'412b1e']
 ];
 const beamAt=(u,row)=>raw(u,row[0],row[1]);
 for(let i=0;i<38;i++){
  const x=start+(end-start)*i/38,y=start+(end-start)*(i+1)/38;
  for(let n=0;n<rings.length;n++){
   const a=rings[n],z=rings[(n+1)%rings.length];
   face([beamAt(x,a),beamAt(y,a),beamAt(y,z),beamAt(x,z)],a[2],0,.946+.047*cos(.49*i+.174*n));
  }
 }
 for(const u of [start,end]){
  face(rings.map(r=>beamAt(u,r)),'bd884a');
  const d=u===end?.013:-.013;
  for(let i=0;i<3;i++){
   beam(raw(u+d,-.282+.192*i,.182),raw(u+d,-.316+.251*i,1.032),.027,.017,'774526');
  }
 }
 for(const [i,u] of [-8.55,-4.27,.47,4.31,7.73].entries()){
  // One end is still being drawn into the form. Wedges press at unequal
  // stations; each hoop has an iron heel behind the plate, not a light.
  const t=raw(u,-.43,1.283);
  const shoulder=raw(u,-.54,1.36);
  const upper=raw(u,.958,1.36);
  const foot=bend(u,.021,.472);
  const heel=bend(u,1.431,.476);
  const c=i===2?'474239':'323637';
  beam(foot,shoulder,.297,.196,c);beam(shoulder,upper,.315,.183,c);
  beam(upper,heel,.347,.212,c);
  beam(heel,foot,.348,.117,'382c24');
  const head=interp(shoulder,upper,.811);
  lathe((x,y,z)=>[head[0]+x,head[1]+y,head[2]+z],[[-.173,.147],[.11,.183,'45392e'],[.211,.158,'9b7841'],[.26,.128,'ba9456']],6);
  const p=t.map((d,j)=>d+[.881,.092,-.906][j]);
  const k=t.map((d,j)=>d+[-.022,-.31,.034][j]);
  face([p,k,raw(u,-.353,1.261)],'7a4a24');
 }
}

// A brick furnace disappears under the bending bed. An oblique single
// fire mouth in a deep reveal is its only lit opening. Keep the fire to
// the south of the ice lane, where a person walking behind it stays clear.
function furnace(b){
 const {face,beam}=carpentry(b);
 const height=x=>2.256+1.893/(1+Math.exp(-.947*(x-.481)))-.48*(x/6)**4;
 const line=(x,h,d)=>point(x,1.52+d,h);
 const root=(x,t,d)=>line(x,-1.431+t*(height(x)+1.431),d);
 const count=21;
 for(let i=0;i<count;i++){
  const x=-5.4+12*i/count,y=-5.4+12*(i+1)/count;
  const course=(l,h,r,k,c,m=1)=>face([root(x,h,l),root(y,h,l),root(y,k,r),root(x,k,r)],c,0,m);
  const shade=.898+.102*sin(2.916*i);
  course(.1,0,.1,.525,'3e403e',shade);
  for(let j=0;j<6;j++){
   const t=.523+.07*j;
   const vent=i>=13&&i<=15&&j>=2&&j<=4;
   course(vent?.271:.218,t,vent?.291:.218,t+.063,vent?'322b22':j%3?'594337':'614f40',shade);
   course(.219,t+.063,.219,t+.072,'392d23');
  }
  course(.37,.932,.03,.956,'544235');
  course(.03,.956,-.09,.987,'463a31');
  course(-.09,.987,.018,1,'ad8054');
  course(.018,1,1.19,1.034,'765538');
  course(1.19,1.034,1.39,1.045,'ac7951');
  course(1.39,1.045,2.073,.953,'524638');
  course(2.073,.953,2.89,.108,'40382d');
  course(2.89,.108,2.923,0,'354143');
  if(i===0||i===count-1){
   const u=i===0?x:y;
   face([root(u,0,.1),root(u,.95,.04),root(u,1.044,1.39),root(u,.953,2.073),root(u,0,2.923)],'564935');
  }
 }
 const tap=(x,t,d)=>root(x,.665+.19*t,d);
 for(let i=0;i<10;i++){
  const x=2.15+1.491*i/10,z=x+.153;
  const h=(x)=>sqrt(max(0,1.-((x-2.895)/.812)**2))*.743+.235;
  face([tap(x,.047,.154),tap(z,.047,.154),tap(z,h(z),.154),tap(x,h(x),.154)],
    i===0||i===9?'a1552a':i%2?'d27a32':'eb9a41',.471);
  face([tap(x,h(x),.14),tap(z,h(z),.14),tap(z,h(z)+.214,-.042),tap(x,h(x)+.214,-.042)],'966141');
  if(i%3===1)beam(tap(x,0,.074),tap(x,h(x),.061),.074,.083,'4b3523');
 }
 beam(tap(2.05,.032,-.017),tap(3.73,.032,-.017),.412,.189,'3e2b20');
}
export function bendingMould(way,b){
 breast(way,b);stock(b);furnace(b);
}
