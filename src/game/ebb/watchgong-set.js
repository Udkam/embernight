import * as T from '../../vendor/three.min.js';
import {watchgongKit} from './watchgong-geometry.js';
import {lionRail} from './lion-rail.js';
import {carpentry} from './festival-joinery.js';
export const watchGong=Object.freeze({x:8.51,y:3.402,radius:1.13,scale:.845,heading:-.265});
const parts=new Set(['button','pins','skin','skirt']),handle=new Set(['handle','cloth']);
export function gongMotion(s,reduced=false){
 const rails=(s.id==='LongWatch'&&!s.fight?.waiting&&s.fight?.strokes||[])
   .filter(x=>x.kind===lionRail&&x.verbThrown&&!x.cut&&!(x.t>=x.life));
 const recent=rails.find(z=>z.t>=z.wind&&z.t-z.wind<.201);
 const wind=rails.find(z=>z.t<z.wind&&z.wind-z.t<.148);
 const life=recent?Math.max(0,1-(recent.t-recent.wind)/.201):0;
 const lift=wind?1-(wind.wind-wind.t)/.148:0;
 const settled=s.id==='LongWatch'&&!s.fight&&s.done?.LongWatch===true;
 // The hinge is at the foot of the stick. The wound cloth touches the
 // bronze at release, recoils and settles before the other operator moves.
 const arc=recent?-.545*life*life*Math.cos((1-life)*6.71):
   wind?.286*Math.sin(lift*Math.PI)-.545*lift**6:0;
 return {beat:recent?.verbStep??null,life,settled,
  roll:reduced||!recent?0:Math.sin((recent.t-recent.wind)*63)*life*.039,
  grip:reduced?0:settled?-.116:arc};
}
export function gongFoot(b){
 const {beam,face,cord}=carpentry(b);
 // A worn-out oilcloth has been folded under the stand to stop it skating.
 const p=[[-1.01,.013,-.489],[-.625,.014,-.688],[.69,.014,-.672],[1.046,.014,-.442],
   [.979,.015,.551],[.68,.016,.787],[.282,.017,.819],[-.627,.013,.743],[-1.026,.013,.467]];
 for(const [i,a] of p.entries()){
   const d=p[(i+1)%p.length],lip=([x,h,z])=>[x*.904,h+.024,z*.887];
   face([a,d,lip(d),lip(a)],i%3?'84532a':'9c6a36');
   face([lip(a),lip(d),[0,.028,0]],i%2?'632c24':'572720');
 }
 for(const s of [-1,1]){
  const x=s*.764;
  beam([x,.124,-.433],[x,.124,.546],.227,.123,'402a20');
  for(const z of [-.371,.484])beam([x-.133,.208,z],[x+.133,.208,z],.097,.067,'8a5529');
  for(const u of [-.073,0,.073]){
   beam([x+.072,.33+u,.064],[x-.072,.285+u,.069],.038,.058,'ad713b');
  }
 }
 beam([.287,.444,.403],[.762,.431,.401],.214,.178,'824128');
 beam([.448,.445,.395],[.448,.67,.405],.144,.133,'a17945');
 // A splint over the old cap reaches just past the split, bound to the rail.
 beam([-.927,2.371,-.047],[.413,2.381,-.044],.247,.088,'7c4427');
 for(const x of [-.79,-.724,.215,.297]){
  cord([x,2.161,.043],[x,2.426,.091],0,.051,'bc9152',1);
  beam([x,2.427,.089],[x,2.427,-.182],.054,.035,'ad8449');
 }
}
export function watchGongModel(batch,mat){
 const q=new T.Group(),gong=new T.Group(),stick=new T.Group();
 const stand=batch(),ring=batch(),mallet=batch();
 gongFoot(stand);
 for(const p of watchgongKit){
  const b=parts.has(p.name)?ring:handle.has(p.name)?mallet:stand;
  for(let i=0;i<p.indices.length;i+=3){
   const at=j=>{
    const k=j*3,x=p.points[k]/10000,y=p.points[k+1]/10000,z=p.points[k+2]/10000;
    return b===ring?[x,y-1.9,z]:b===mallet?[x-.448,y-.63,z-.415]:[x,y,z];
   };
   b.facet(p.indices.slice(i,i+3).map(at),p.colour,false,0,.91);
  }
 }
 q.name='YearWatchGong185';q.position.set(watchGong.x,.010,watchGong.y);q.scale.setScalar(watchGong.scale);q.rotation.y=watchGong.heading;
 gong.position.set(0,1.9,0);gong.name='HangingBronze185';gong.add(ring.bake(mat));
 stick.position.set(.448,.63,.415);stick.name='RestingMallet185';stick.add(mallet.bake(mat));
 q.add(stand.bake(mat),gong,stick);
 let pose=null;
 return {group:q,draw(s,reduced){
  pose=gongMotion(s,reduced);gong.rotation.x=pose.roll;stick.rotation.x=pose.grip;
 },inspect:()=>pose};
}
