import {ahead,PI} from '../land.js';
import {rookBoss,rookRoom} from './rook-yard.js';
import {penAngle} from './strokes.js';
import {rookRackHits,rookRackKind} from './rook-ratchet.js';

export function rookGroundStroke(s,z){
 return s.id===rookRoom&&s.fight?.rookRails===1&&
  (z.kind===rookRackKind||z.kind==='rail'&&z.shape==='lane');
}

// A notch at the near lip is aligned with the exact centre of the
// standing foot. One and two punches share the old treadle markings.
// The foot may overlap a shoe without its centre being in the bite.
export function rackFoot(s){
 if(s.id!==rookRoom||s.fight?.rookRails!==1||s.death||s.cut)return null;
 const p=s.p,pad=p.r*.226;
 let foot=null,rail=0;
 for(const z of s.fight.strokes||[]){
  if(!rookGroundStroke(s,z)||z.hit||z.cut||z.t>=z.life||z.veiled>z.t)continue;
  const a=penAngle(z),dx=p.x-z.x,dy=p.y-z.y;
  const u=dx*Math.cos(a)+dy*Math.sin(a),v=dy*Math.cos(a)-dx*Math.sin(a);
  const limit=z.r+pad;
  if(u< -pad||u>z.reach+pad||Math.abs(v)>limit)continue;
  if(z.kind!==rookRackKind){
   rail|=Math.abs(Math.cos(a))>.7?1:2;
   continue;
  }
  foot??={a,u,v,limit,bite:0,first:false};
  if(z.verbStep===1)foot.first=true;
  if(rookRackHits(z,u,v,pad))foot.bite=z.verbStep;
 }
 return rail?{rail}:foot;
}

export function rackCue(s){
 const q=rackFoot(s);
 if(!q)return null;
 if(q.rail===3)return '两轨交叉，斜向撤出';
 if(q.rail)return q.rail===1?'脚下横轨，向上或下撤':'脚下竖轨，向左或右撤';
 if(q.bite===1)return '脚踩单纹，先撤出齿面';
 if(q.bite===2)return q.first?'脚踩双纹，第二拍起齿':'脚踩双纹，快移开';
 return q.first?'脚心对缝，避开两排齿':'双纹起齿，避开亮面';
}

function rackSight(d,s,project){
 const q=rackFoot(s);
 if(!q||q.rail)return;
 const a=q.a;
 // On vertical racks stand the stamp on the west lip. The default
 // stance sweeps the blade out over the east lip of the channel.
 const sign=Math.cos(a)+Math.sin(a)>0?1:-1;
 const out=Math.max(.648,q.limit-sign*q.v);
 const at=(u,v)=>project(ahead(ahead(s.p,a,u),a+PI/2,sign*(out+v)),.074);
 const ink=(p,col)=>{
  d.shape(p,null,'#131212',4.41,false);
  d.shape(p,null,col,2.08,false);
 };
 // The open centre marks a safe sole even without colour. Parallel
 // punches give the beat without resembling movement arrows.
 if(!q.bite)ink([at(-.145,.01),at(-.145,.185),at(.145,.185),at(.145,.01)],'#a9f2d8');
 for(let i=0;i<q.bite;i++){
  const u=(i-(q.bite-1)*.5)*.231;
  ink([at(u,.061),at(u,.314)],'#ffb06c');
 }
}
export function rookWarning(d,s,project){
 if(s.id!==rookRoom||!s.fight?.rookRails)return;
 rackSight(d,s,project);
 const e=s.enemies.find(q=>q.hp&&q.model===rookBoss),a=e?.attack;
 if(a?.id!=='turretMarch'||a.stage!=='wind'||!a.locked||a.reach<.18)return;
 const at=(z,w)=>project(ahead(ahead(a.origin,a.a,z),a.a+PI/2,w));
 const w=a.width+.891*s.p.r,from=0,near=a.left<.26;
 const mid='#fff2cf',tone=near?'#ffb070':'#e3ab78',edge='#3b2729';
 for(const side of [-1,1]){
  const rail=[at(from,side*w),at(a.reach,side*w)];
  d.shape(rail,null,edge,5.4,false);
  d.shape(rail,null,tone,near?2.68:1.96,false);
 }
 const brace=Math.min(.45,a.reach*.29);
 const jaw=[at(0,-w*.65),at(brace,-w*.40),at(brace,w*.40),at(0,w*.65)];
 d.shape(jaw,null,edge,4.1,false);
 d.shape(jaw,null,mid,1.74,false);
 const stop=Array.from({length:9},(_,i)=>{
  const t=PI*(i/8-.5);
  return at(a.reach+Math.cos(t)*w,Math.sin(t)*w);
 });
 d.shape(stop,null,edge,3.9,false);
 d.shape(stop,null,tone,1.7,false);
}
