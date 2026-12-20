import {ahead,lineFree} from '../land.js';
import {lowerMoves} from './cast.js';
import {wolfName,wolfRush,wolfRoom} from './wolf-cairn-read.js';

const {PI,sin,cos,asin,min}=Math;
const outline='#12202c',fang='#ffab81',snow='#f7e5b4';

// The claw travels with the wrist but its damage remains at the planted
// shoulder. The howl, in contrast, ignores the low castings completely.
export function wolfSwing(e,p){
 const a=e?.attack;
 if(e?.model!==wolfName||!e.hp||!a||a.contact||a.stage==='recover')return null;
 const howl=a.id==='wolfHowl';
 if(!howl&&(a.id!=='wolfClaws'||!a.locked))return null;
 const spec=lowerMoves[a.id],pad=p.r*.891;
 const origin=a.origin||e,r=spec.reach+pad*(howl?.67:1);
 if(howl)return {howl,origin,r,edge:Array.from({length:57},(_,i)=>ahead(origin,PI*i/28,r))};
 const spread=spec.spread+asin(min(.99,pad/r));
 const ray=(angle,length)=>{
  const full=ahead(origin,angle,length);
  if(lineFree(wolfRoom,origin,full,.08))return full;
  let lo=0,hi=length;
  for(let n=0;n<10;n++){
   const d=(lo+hi)*.5;
   if(lineFree(wolfRoom,origin,ahead(origin,angle,d),.08))lo=d;
   else hi=d;
  }
  return ahead(origin,angle,lo);
 };
 const edge=Array.from({length:41},(_,i)=>ray(a.a+(i/20-1)*spread,r));
 const lip=pad+.44,inner=spec.spread+asin(min(.99,pad/lip));
 for(const side of [-1,1]){
  const points=[lip,(r+lip)*.5].map(d=>ray(a.a+side*(spec.spread+asin(min(.99,pad/d))),d));
  if(side<0)edge.unshift(...points);else edge.push(...points.reverse());
 }
 for(let i=1;i<=14;i++)edge.push(ray(a.a+inner+2*(PI-inner)*i/14,lip));
 return {howl,origin,r,edge};
}

export function paintWolfReach(d,s,project){
 if(s.id!==wolfRoom||!s.fight)return;
 const e=s.enemies.find(q=>q.hp&&q.model===wolfName);
 const a=e?.attack;
 if(!a||a.stage==='recover'||a.contact)return;
 const live=a.stage==='live';
 const cut=(points,col,gain=1)=>{
  d.shape(points,null,outline,4.61*gain,false);
  d.shape(points,null,col,(live?2.69:1.86)*gain,false);
 };
 const rush=wolfRush(e,s.p);
 if(rush){
  const {start,reach,heading,radius:r,red}=rush;
  const at=(u,v)=>project(ahead(ahead(start,heading,u),heading+PI*.5,v),.069);
  const tone=red?fang:snow;
  for(const k of [-1,1])cut([at(0,k*r),at(reach,k*r)],tone);
  const nose=Array.from({length:23},(_,i)=>{
   const angle=PI*(i/22-.5);
   return at(reach+r*cos(angle),r*sin(angle));
  });
  cut(nose,tone);
  // One or two inline chevrons mirror the double pounce. They retreat
  // with the attacker and disappear on contact, never across old ice.
  const n=red?2:1;
  for(let i=0;i<n;i++){
   const u=reach+.562*r-.454*i;
   cut([at(u-.33,-.42*r),at(u,0),at(u-.33,.42*r)],tone,.881);
  }
  return;
 }
 const swing=wolfSwing(e,s.p);
 if(!swing)return;
 const arc=swing.edge.map(q=>project(q,.071));
 d.shape(arc,live?'#dd59403e':'#e8c0a714',null);
 cut(arc,swing.howl?fang:snow);
 if(swing.howl){
  for(let i=0;i<6;i++){
   const angle=i*PI/3,at=(a,r)=>project(ahead(swing.origin,a,r),.067);
   const h=swing.r-(a.locked?.18:.57);
   cut([at(angle-.069,h-.235),at(angle,h),at(angle+.069,h-.235)],fang,.846);
  }
 }
}
