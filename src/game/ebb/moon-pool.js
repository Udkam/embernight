import {Group} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {lineDist} from '../land.js';
import {creeks} from './delta.js';
import {gradePlan,gradeProfile} from './graded-path.js';
import {carpentry,stain,interp} from './festival-joinery.js';
import {mountEclipseLeaf} from './eclipse-leaf-set.js';
import {plateRadius,platePoint} from './moon-pool-plan.js';
import {poolGlaze} from './moon-pool-glaze.js';
import {submergedLane} from './under-moon.js';

const {cos,sin,hypot,ceil,sqrt}=Math;
const anchor=platePoint;

// A broken fired plate, stitched through both lips by the people below.
// Each pair of stitches spans a real fracture. The broken clay is visible
// edge-on from the ascent, including the lower end under the water.
function halfMoon(ground,front){
 const {face,beam}=carpentry(ground);
 const top=carpentry(front).face;
 const R=plateRadius;
 const jag=[-.54,-.73,-.32,-.51,-.49,-.74,-.653,-.34,-.42,-.37,-.44,-.32,-.493,-.27,-.348,-.171,-.52];
 const crack=[0,.385,.243,.73,.648,.953,.887,.98,1.21,1.034,1.29,1.456,1.33];
 const at=(side,i,t,d=0)=>{
  const u=(i-24)*R/24;
  const v=sqrt(Math.max(0,R*R-u*u));
  const base=Math.max(-v,jag[i%jag.length]-.119*Math.abs(.27*u));
  const split=Math.max(0,1-Math.abs(u)*.6);
  const q=crack[t*12]*split;
  const rim=Math.min(1,Math.abs(u)/R);
  return anchor(u+q+(i===24?side*.057:0),base+(v-base)*t+(side===1?.094:0),
   d+(side===1?-.067:0)-.097*(rim*rim+t*t));
 };
 for(let side of [-1,1]){
  for(let k=0;k<24;k++){
   const i=side<0?k:k+24;
   for(let j=0;j<12;j++){
    const a=j/12,c=(j+1)/12;
    const f=at(side,i,a),g=at(side,i+1,a),h=at(side,i+1,c),l=at(side,i,c);
    top([f,g,h,l],'272935');
    if(j===11){
     beam(l,h,.083,.096,k%7===0?'588480':'af966c',.036);
     face([l,h,at(side,i+1,c,-.614),at(side,i,c,-.614)],'56403a');
    }
    if(!j){
     face([f,g,at(side,i+1,0,-.593),at(side,i,0,-.593)],'805744');
     // The broken edge is embedded in the broken foot of the bowl.
     // Close the uneven underside all the way down to the waterline.
     const pier=p=>[p[0]+.066*cos(i*.47),-1.64,p[2]-.067];
     face([f,g,pier(g),pier(f)],i%5?'25343f':'3c4142');
    }
    if(i===(side<0?23:24)){
     const seam=side<0?i+1:i;
     face([at(side,seam,a),at(side,seam,c),at(side,seam,c,-.563),at(side,seam,a,-.563)],'ac6541');
    }
   }
  }
 }
 for(const j of [2,4,5,9]){
  const t=j/12;
  const f=(side,u,d)=>at(side,24,t).map((q,i)=>q+anchor(u,0,d)[i]-anchor(0,0)[i]);
  const a=f(-1,-.204,.109),b=f(1,.19,.128);
  beam(a,b,.079,.073,'be8954',.08);
  beam(a,f(-1,-.224,-.04),.093,.087,'915835');
  beam(b,f(1,.206,-.064),.093,.078,'915835');
 }
}

// A bridge end through the broken glass, a discarded net reel and
// the pestle and chipped ink stone used to crush the mineral dyes.
function remains(b,[x,z,r],i){
 const {face,beam,cord,lathe}=carpentry(b);
 const turn=[-.528,.527,-.617][i],c=cos(turn),s=sin(turn);
 const f=(u,v,w)=>[x+r*(u*c-w*s),v,z+r*(w*c+u*s)];
 const basin=Array.from({length:32},(_,k)=>{
  const t=k*Math.PI/16,rr=r*(.967+.017*cos(7*t));
  return [x+rr*cos(t),z+rr*sin(t)];
 });
 b.cap(basin,.024,stain('172428'));
 if(!i){
  const tread=u=>.096+.276*cos(1.884*(u+.264));
  for(let j=0;j<7;j++){
   const a=j*.213-.797,q=a+.221;
   face([f(a,tread(a),-.517),f(q,tread(q),-.515),f(q,tread(q),.511),f(a,tread(a),.507)],
    j%3?'7d6050':'8c745a');
   for(const k of [-1,1]){
    const u=k*.513;
    face([f(a,tread(a),u),f(q,tread(q),u),f(q,-.174,u),f(a,-.174,u)],'3e403e');
    beam(f(a,tread(a)+.016,u),f(q,tread(q)+.016,u),.128,.164,'94734f');
   }
  }
  for(const q of [-.772,-.221,.238])beam(f(q,tread(q),-.507),f(q,tread(q)+.437,-.507),.112,.149,'6c4b35');
  beam(f(-.77,tread(-.77)+.411,-.506),f(-.221,.792,-.506),.148,.127,'b48557');
  beam(f(-.221,.792,-.506),f(.246,tread(.246)+.42,-.53),.147,.123,'a46744');
  const street=(a,h,v)=>f(-.181+a,.344+h,.043+v);
  lathe(street,[[0,.248],[.104,.241,'493b32'],[.167,.154,'a76c46'],[.371,.123,'e0bc7a',.137],
    [.41,.183,'372a25'],[.508,.084,'866e58']],6);
  face([f(.67,.048,.06),f(.53,.225,.389),f(.253,.238,.377)],'a99072');
 }else if(i===1){
  const coil=(w,h,rad)=>f(w,.417+rad*cos(h),.081+rad*sin(h));
  for(let j=0;j<14;j++){
   const a=j*Math.PI/7,t=(j+1)*Math.PI/7;
   for(const [u,v,d,col] of [[-.772,-.709,.494,'835d38'],[-.719,.714,.336,'cca069'],[.714,.794,.468,'a47240']]){
    face([coil(u,a,d),coil(v,a,d),coil(v,t,d),coil(u,t,d)],col);
    if(u>-.72&&v<.719)continue;
    const end=u<0?u:v;
    face([coil(end,a,d),coil(end,t,d),coil(end,t,.126),coil(end,a,.126)],'694630');
   }
  }
  beam(f(-.914,.418,.081),f(.909,.418,.081),.15,.15,'443126');
  for(const u of [-.46,-.317,.138,.531]){
   for(let j=-3;j<5;j++)beam(coil(u,j*.5,.341),coil(u+.032,j*.5+.5,.341),.038,.056,'6a462c');
  }
  cord(coil(-.172,.43,.347),f(.276,.083,.812),.102,.063,'ba814c',4);
 }else{
  const flat=(a,h,v)=>f(a-.19,h,v+.25);
  lathe(flat,[[-.19,.627],[.266,.597,'325452'],[.31,.528,'987455'],[.345,.456,'243337']],9);
  beam(f(-.69,.233,-.34),f(.796,.495,-.016),.331,.266,'a6815c');
  beam(f(.665,.417,-.26),f(.519,.636,.414),.474,.346,'737776');
  beam(f(.644,.456,-.201),f(.634,.499,-.069),.478,.356,'594234');
  for(let j=0;j<3;j++){
   const v=j*.144;
   face([f(-.67+v,.038,-.51),f(-.436+v,.19,-.694),f(-.221+v,.026,-.58)],'b2814a');
  }
 }
}

function backOfMoon(b){
 const {face,beam}=carpentry(b);
 const slabs=[
  [-10.13,-19.45,2.021,2.19,.59],[-9.26,-19.65,2.73,2.48,1.247],
  [-7.57,-20.21,3.86,2.73,1.237],[-5.42,-21.938,4.16,3.29,1.712],
  [-2.11,-20.86,5.362,3.52,1.58],[-.391,-19.17,2.238,2.436,.746],
  [-6.784,-15.416,3.33,2.31,-.276],[-2.611,-14.819,4.84,2.49,-.319]
 ];
 slabs.forEach(([x,z,w,d,h],i)=>{
  const corners=[[-.556,-.327],[-.254,-.69],[.449,-.589],[.532,.126],[.337,.48],[-.523,.561]];
  const loop=(y,k)=>corners.map(([u,v],j)=>[x+w*u*k+.23*y*Math.sin(i*.386),y+.117*sin(7.68*j+3.22*i),z+d*v*k]);
  const l=loop(-1.525,1.17),m=loop(h-.219,1),t=loop(h,.886);
  face(t,i%2?'526768':'435d5f');
  for(let j=0;j<6;j++){
   const k=(j+1)%6;
   face([l[j],l[k],m[k],m[j]],['283e47','1f303d','39494a'][i%3]);
   face([m[j],m[k],t[k],t[j]],j===3?'928269':'526265');
  }
  if(i>5)beam(t[3],t[4],.092,.146,'6c7257');
 });
 // A torn shelf runs under the ceramic and right up to the dry rim.
 // Taper both ends as the two roads converge.
 const shelf=[
  [-9.448,-16.32,-15.29,.027],[-8.38,-16.981,-14.181,.298],[-7.041,-17.234,-12.51,.114],
  [-6.063,-16.61,-12.564,.233],[-5.822,-17.01,-12.59,.227],[-3.246,-16.92,-12.823,.306],
  [-2.329,-16.295,-12.856,.137],[-1.193,-16.044,-12.906,.293],[.867,-16.403,-13.063,.008]
 ];
 const tiers=shelf.map(([x,z,e,h],i)=>[
  [x,-.131,z],[x,h,z+(e-z)*.31],[x*.996,h*.37-.127,z+(e-z)*.635+.126*cos(i*6.91)],
  [x,-.171-.057*sin(i*3),e],[x,-1.574,e]
 ]);
 for(let i=1;i<tiers.length;i++){
  const a=tiers[i-1],d=tiers[i];
  for(let k=1;k<a.length;k++){
   const hue=['','30404b','41525a','263b44','1a323b'][k];
   face([a[k-1],a[k],d[k],d[k-1]],hue,0,.644+.225*sin(i*.947));
  }
  if(i===3||i===4||i===6){
   const w=interp(a[1],d[1],.36),v=interp(a[2],d[2],.57);
   beam(w,v,.079,.036,'a78f5e',.173);
  }
 }
}
// Check all segments at their surveyed width. The dip towards the gallery
// starts just inside the north opening, not at the centre of its bridge.
export function gateAt(o,x,z,margin=.09){
 const p={x:o.x+x,y:o.y+z};
 return creeks[o.id].some(({path})=>{
  const g=gradePlan(path);
  if(g)return gradeProfile(g,p.x,p.y).edge> -margin;
  const q=path.points;
  return q.slice(1).some(([a,b],i)=>lineDist(p,{x:a,y:b},{x:q[i][0],y:q[i][1]})<path.width/2+margin);
 });
}

function shore(o,b){
 const {beam,face}=carpentry(b);
 o.edge.forEach((p,i)=>{
  const next=o.edge[(i+1)%o.edge.length];
  const n=ceil(hypot(next[0]-p[0],next[1]-p[1])/.614);
  const at=(j,h,scale=1)=>{
   const [x,z]=interp(p,next,j/n);
   return [x*scale,h,z*scale];
  };
  for(let k=0;k<n;k++){
   if([k,k+.5,k+1].some(j=>gateAt(o,...interp(p,next,j/n))))continue;
   const width=1.009+.007*sin(k*2.114+i);
   const wet=(j,h)=>at(j,h,width);
   const a=-.384+.067*sin(i+k*.521);
   face([at(k,.003),at(k+1,.003),wet(k+1,a),wet(k,a)],k%4?'5f7875':'776d5b');
   face([wet(k,a),wet(k+1,a),at(k+1,-1.75,1.045),at(k,-1.75,1.045)],'243e42');
   beam(at(k,.013),at(k+1,.013),.108,.089,'af9f76');
   if((i+k)%3)beam(wet(k,-.956),wet(k+.81,-1.002),.058,.056,'53827b');
  }
 });
 o.props.forEach((q,i)=>remains(b,q,i));
}

export function mountMoonPool(o,batch,light,note){
 const group=new Group();
 group.position.set(o.x,0,o.y);
 const m=poolGlaze(o,light),ground=batch(),front=batch(),walk=batch(),surface=batch();
 shore(o,ground);
 backOfMoon(ground);
 halfMoon(ground,front);
 submergedLane(group,batch,m.bed);
 const halo=front.bake(m.black);
 halo.name='HareInlay';group.add(halo,ground.bake(m.plain));
 walk.cap(o.edge,.002,stain('6c7e84'));
 surface.cap(o.edge,.007,stain('487e8a'));
 const glass=surface.bake(m.water),lip=walk.bake(m.clay);
 lip.layers.set(paintOnlyLayer);glass.layers.set(paintOnlyLayer);
 glass.renderOrder=2;glass.name='UmbraGlass';lip.name='UmbraBank';
 group.add(glass,lip);
 const leaf=mountEclipseLeaf(o,note,batch,m.plain,group);
 return {group,lamps:[],draw(s,t,f={}){
  leaf(s);
  m.update(s,t,f.reduced);
 }};
}
