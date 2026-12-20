import {carpentry,stain} from './festival-joinery.js';
import {ashCoat} from './wolf-cairn-finish.js';
import {haulingTrack as lane} from './wolf-cairn-track.js';
import {gradeProfile} from './graded-path.js';

const {hypot,sin}=Math;
const north='FloatToMuzzle',east='MuzzleToSnowdrift';

// A bowed runner follows the outer shoulder of the 236 lane. The extra
// width at the crown remains walkable right out to the original coaming.
export function slideKnees(way,batch,light){
 const b=batch(),{face}=carpentry(b);
 for(const sign of [-1,1]){
  const rim=x=>{
   const z=lane.z+(x-lane.bend)*(x<lane.bend?lane.west:lane.east);
   let lo=0,hi=6;
   for(let i=0;i<13;i++){
    const d=(hi+lo)*.5;
    if(gradeProfile(way.lung,x,z+d*sign).edge>0)lo=d;else hi=d;
   }
   const y=z+hi*sign,h=gradeProfile(way.lung,x,y).floor;
   return (offset,height)=>[x,h+height,y+sign*offset];
  };
  let last;
  for(let j=0;j<=36;j++){
   const x=286.451+j*.194,rimPoint=rim(x);
   const at=(d,h)=>rimPoint(d,h-.334*Math.max(0,(j-32)/4));
   const rock=.178+.077*sin(x*2.624);
   const lid=.039+.126*sin(j*Math.PI/36);
   const next=[at(.026,-.147),at(.215,lid),at(.386,lid-.062),at(.431,-.265),
    at(.417,-.566),at(.474+rock,-.87),at(.61+rock,-1.37),at(.396,-2.223)];
   if(last){
    const tone=['3a5054','786349','493b30','564432','354544','27424d','1c3039'];
    for(let k=0;k<tone.length;k++){
     face([last[k],next[k],next[k+1],last[k+1]],tone[k],0,.978+.051*sin(j*.8));
    }
    if(j===7||j===16||j===27){
     const brace=v=>v.map(([u,y,z])=>[u,y+.019,z+.021*sign]);
     const p=brace(last),q=brace(next);
     for(let k=1;k<5;k++)face([p[k],q[k],q[k+1],p[k+1]],k===1?'766d59':'4b534d');
    }
   }
   last=next;
  }
 }
 const mesh=b.bake(ashCoat(light));mesh.name='CairnRunners';return mesh;
}

// Only the two old level causeways share a frozen facing. Their entire
// width is level. The lip turns down into the water, out of the footpath.
export function mountCairnSpur(way,batch,light){
 if(way.slug!==north&&way.slug!==east)return null;
 const b=batch(),ice=ashCoat(light),{face}=carpentry(b);
 const route=way.slug===north?[...way.points].reverse():way.points;
 const [x,z]=route[0],[tx,tz]=route.at(-1);
 const length=hypot(tx-x,tz-z),nx=(tx-x)/length,nz=(tz-z)/length,w=way.width*.5;
 const at=(d,h,v)=>[x+nx*d-nz*v,h,z+nz*d+nx*v];
 for(let k=1;k<route.length;k++){
  const [a,p]=route[k-1],[q,r]=route[k];
  const d=hypot(a-x,p-z),l=hypot(q-a,r-p);
  const top=(n,u)=>[a+(q-a)*n-nz*u,-.056,p+(r-p)*n+nx*u];
  face([top(0,-w),top(0,w),top(1,w),top(1,-w)],'3d5359');
  for(const side of [-1,1]){
   const start=(u,y)=>at(d,y,u*side),end=(u,y)=>at(d+l,y,u*side);
   face([start(w,-.056),end(w,-.056),end(w+.047,-.294),start(w+.047,-.294)],'516468');
   face([start(w+.047,-.294),end(w+.047,-.294),end(w-.074,-1.948),start(w-.074,-1.948)],'253d44');
   face([start(w,-.053),end(w,-.053),end(w-.125,-.053),start(w-.125,-.053)],'637677');
  }
 }
 // A single buried strake on each outside face bridges the long exposed
 // reach. Sloping the end into the ice avoids an implied step or barrier.
 for(const side of [-1,1])for(let j=0;j<4;j++){
  const x0=4.924+(length-9.847)*j/4,x1=4.924+(length-9.847)*(j+1)/4;
  const cut=i=>.156+.076*sin(i*2.4);
  const u=w+.056;
  const v=(x,y,a)=>at(x,-y,(u+a)*side);
  b.facet([v(x0,cut(j),0),v(x1,cut(j+1),0),v(x1,cut(j+1)+.143,0),v(x0,cut(j)+.143,0)],
   stain('695344'),false,0,1);
 }
 // Two staggered laps run in from the banks, flush with the ice. Across
 // a steep camera angle these show that the long grooves recede on a
 // horizontal bed, especially on the north approach.
 for(const sign of [-1,1]){
  const d=length*.5+sign*2.181;
  const p=(x,y)=>at(d+x,-.047,y*sign);
  face([p(0,w),p(.163,w),p(.421,.463),p(.107,-.389),p(.364,.481)],'394b4e');
  face([p(.001,w),p(.113,w),p(.319,.476),p(.23,.843)],'526263');
  face([p(-.164,w),p(.263,w),p(.282,w-.217),p(-.092,w-.361)],'76654e');
 }
 const key='if(wick.w>.001)';
 if(ice.fragmentShader?.includes(key)){
  ice.fragmentShader=ice.fragmentShader.replace(key,`
  {
   vec2 axis=vec2(${nx},${nz});
   vec2 bed=world.xz-vec2(${x},${z});
   float forward=dot(axis,bed),sideways=dot(vec2(-axis.y,axis.x),bed);
   float drift=grit(vec2(.367*forward,.829*sideways));
   float dragged=grit(vec2(.364*forward,6.592*sideways)+.49*drift);
   float compression=grit(vec2(1.38*forward,.46*sideways)+.183*drift);
   float edgeRime=smoothstep(1.38,2.31,abs(sideways)+.31*(drift-.5));
   float bright=smoothstep(7.6,14.2,forward);
   vec3 dark=mix(vec3(.152,.227,.263),vec3(.286,.38,.423),drift);
   vec3 pale=mix(vec3(.249,.33,.365),vec3(.374,.466,.493),compression);
   vec3 icebed=mix(dark,pale,bright);
   icebed+=vec3(.117,.117,.09)*edgeRime+vec3(.046,.046,.053)*(dragged-.5);
   icebed+=vec3(.054,.073,.063)*(compression-.44);
   float sledge=1.-smoothstep(.019,.094,abs(abs(sideways+.019*drift)-.919));
   icebed*=1.-sledge*(.19+.15*compression);
   c=mix(c,icebed*(.548+.452*h),.91*smoothstep(.69,.97,n.y)*(1.-step(-.051,world.y)));
  }`+key);
 }
 const mesh=b.bake(ice);mesh.name=way.slug;return mesh;
}
