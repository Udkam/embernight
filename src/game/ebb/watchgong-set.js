import * as T from '../../vendor/three.min.js';
import {watchgongKit} from './watchgong-geometry.js';
import {lionRail} from './lion-rail.js';
export const watchGong=Object.freeze({x:8.51,y:3.402,radius:1.13,scale:.845,heading:-.265});
const parts=new Set(['button','pins','skin','skirt']),handle=new Set(['handle','cloth']);
export function gongMotion(s,reduced=false){
 const rails=(s.fight?.strokes||[]).filter(x=>x.kind===lionRail&&x.verbThrown&&!x.cut);
 const recent=rails.find(z=>z.t>=z.wind&&z.t-z.wind<.201);
 const life=recent?Math.max(0,1-(recent.t-recent.wind)/.21):0;
 const settled=s.id==='LongWatch'&&!s.fight&&s.done?.LongWatch===true;
 return {beat:recent?.verbStep??null,life,settled,
  roll:reduced||!recent?0:Math.sin((recent.t-recent.wind)*63)*life*.039,
  grip:reduced?0:settled?-.116:recent?life*.197:0};
}
export function watchGongModel(batch,mat){
 const q=new T.Group(),gong=new T.Group(),stick=new T.Group();
 const stand=batch(),ring=batch(),mallet=batch();
 for(const p of watchgongKit){
  const b=parts.has(p.name)?ring:handle.has(p.name)?mallet:stand;
  for(let i=0;i<p.indices.length;i+=3){
   const at=j=>{
    const k=j*3,x=p.points[k]/10000,y=p.points[k+1]/10000,z=p.points[k+2]/10000;
    return b===ring?[x,y-1.9,z]:b===mallet?[x-.52,y-.920,z-.36]:[x,y,z];
   };
   b.facet(p.indices.slice(i,i+3).map(at),p.colour,false,0,.91);
  }
 }
 q.name='YearWatchGong185';q.position.set(watchGong.x,.010,watchGong.y);q.scale.setScalar(watchGong.scale);q.rotation.y=watchGong.heading;
 gong.position.set(0,1.9,0);gong.name='HangingBronze185';gong.add(ring.bake(mat));
 stick.position.set(.52,.920,.36);stick.name='RestingMallet185';stick.add(mallet.bake(mat));
 q.add(stand.bake(mat),gong,stick);
 let pose=null;
 return {group:q,draw(s,reduced){
  pose=gongMotion(s,reduced);gong.rotation.x=pose.roll;stick.rotation.x=pose.grip;
 },inspect:()=>pose};
}
