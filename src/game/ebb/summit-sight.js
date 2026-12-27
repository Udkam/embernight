import {ahead,areas,dist,inside} from '../land.js';
import {shotBlocked} from '../contact.js';
import {lowerMoves} from './cast.js';
import {floeContour} from './floe-sight.js';
import {summitFight,summitField,summitAction,antlerLanding} from './summit-cue.js';

const {PI,min,sin,cos}=Math;
const night='#101d28e8',horn='#ff875b',glint='#fff0b5',ash='#e1f7ff';
const bend=(o,a,x,z)=>ahead(ahead(o,a,x),a+PI*.5,z);
const rim=(d,p,c,w)=>{
 d.shape(p,null,night,w+2.19,false);
 d.shape(p,null,c,w,false);
};

export function summitReach(s,e){
 if(!summitFight(s))return;
 const a=summitAction(e);
 if(!a||a.id==='frostBeak'||a.stage==='recover'||a.contact)return;
 const spec=lowerMoves[a.id],pad=s.p.r*.891;
 if(!a.locked)return {a,e,turning:true};
 if(a.id==='muskRam'){
  const landing=antlerLanding(s,e);
  if(!landing)return;
  return {e,a,...landing,start:a.stage==='wind'?a.origin:e,r:spec.width+pad};
 }
 return {e,a,origin:a.origin,pad,r:spec.reach+pad,spread:spec.spread,walls:areas[s.id].walls};
}

// A feather points along each shot's own path from the real beak offset.
// Blocked lanes end at their own wall; a flanking feather may still pass.
export function summitFan(s,e){
 const a=summitAction(e),rays=[];
 if(!summitFight(s)||a?.id!=='frostBeak'||a.stage!=='wind')return rays;
 const spec=lowerMoves[a.id],place=areas[s.id];
 for(let i=0;i<spec.shots;i++){
  const angle=a.a+(i-(spec.shots-1)*.5)*spec.angle;
  const from={...ahead(e,angle,e.r*.591),r:.236};
  const open=d=>{
   const q=ahead(from,angle,d);
   return inside(place,q,-.06)&&!shotBlocked(place,from,q);
  };
  let d=a.locked?4.81:1.269+1.317*min(1,a.winded/a.wind);
  if(!open(d)){
   let lo=0,hi=d;
   for(let j=0;j<11;j++){
    const middle=(lo+hi)*.5;
    if(open(middle))lo=middle;else hi=middle;
   }
   d=lo;
  }
  if(d>.37)rays.push({from,angle,d,locked:a.locked});
 }
 return rays;
}

export function summitPrints(s){
 if(!summitFight(s))return [];
 const pts=[];
 for(const z of s.fight.strokes||[]){
  const type=summitField(s,z);
  if(type&&type!=='spent'&&!(z.veiled>z.t))
   pts.push({z,type,reach:z.r+s.p.r*.226,live:z.t>=z.wind});
 }
 return pts.sort((p,q)=>q.z.wind-q.z.t-(p.z.wind-p.z.t)||q.z.id-p.z.id);
}

function drift(d,mark,project){
 const {z,type,reach:r,live}=mark,load=min(1,z.t/z.wind);
 const p=(u,v)=>project({x:z.x+r*u,y:z.y+r*v},.052);
 const shape=Array.from({length:42},(_,i)=>p(cos(i*PI/21),sin(i*PI/21)));
 const colour=live?glint:z.wind-z.t<.31?'#ffb184':'#fa9062';
 d.shape(shape,live?'#db4a324c':'#802c271f',night,4.08);
 d.shape(shape,null,colour,live?2.397:1.831);
 // The split crescents keep pace with the hoof prints' independent clock.
 // The third, delayed patch is the bird's own three-pronged frost.
 if(type==='Musk')for(const k of [-1,1]){
  const u=load*.671+.136;
  const toe=(x,y)=>p(k*(x+.032),(y-.511)*u);
  d.shape([toe(.064,.128),toe(.213,-.081),toe(.461,.42),toe(.411,.975),toe(.204,1.087),toe(.073,.823)],
   live?'#ffd287ba':'#d4ded09c',night,1.193);
 }else for(const a of [-1.33,.764,2.858]){
  const k=.278+.562*load;
  const tip=(u,v)=>p(k*(u*cos(a)-v*sin(a)),k*(u*sin(a)+v*cos(a)));
  rim(d,[tip(0,0),tip(.46,.091),tip(.727,-.074),tip(.94,.04)],ash,1.619);
 }
}

function antler(d,q,project){
 const {a,e}=q,live=a.stage==='live';
 if(q.turning){
  if(!a.red)return;
  for(const k of [-1,1]){
   const p=(u,v)=>project(bend(e,a.a,u,k*v),.048);
   rim(d,[p(.16,.581),p(.763,.789),p(1.193,.709)],horn,1.697);
  }
  return;
 }
 const outline=floeContour(q).map(p=>project(p,.049));
 const colour=a.red?live?'#ffca83':horn:live?glint:'#f5ce8e';
 d.shape(outline,a.red?'#ff462414':null,night,4.31);
 d.shape(outline,null,colour,a.red?2.17:1.981);
 if(!q.bird)return;
 // Short torn ridges inside the stop mark the impending collision. No
 // mark on the bird itself: the gap beyond the red edge remains walkable.
 const width=min(1,dist(q.start,q.end)/1.287);
 if(width<.12)return;
 for(const k of [-1,1]){
  const p=(u,v)=>project(bend(q.end,a.a,u*width,k*v),.056);
  rim(d,[p(-.719,.642),p(-.476,.485),p(.03,.729),p(.237,.629)],ash,1.781);
 }
}

export function paintSummit(d,s,project){
 for(const e of s.enemies){
  const q=summitReach(s,e);
  if(q)antler(d,q,project);
  if(e.model!=='Icicle')continue;
  for(const f of summitFan(s,e)){
   const at=u=>project(ahead(f.from,f.angle,f.d*u),.078);
   rim(d,[at(f.locked?.039:.336),at(1)],f.locked?glint:'#d6f3efbe',f.locked?1.895:1.287);
  }
 }
 for(const q of summitPrints(s))drift(d,q,project);
}
