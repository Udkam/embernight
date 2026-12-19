// Shared gameplay contact points, names and patterns. Art reads the same geometry.
import {islands,finished,cache} from './delta.js';
import {local,nearestSafe} from '../land.js';

export const patterns=[
  [1,2,0], [2,1,0], [0,2,1], [2,0,1], [1,0,2], [0,1,2]
];
export const titles=['青一','朱二','金三'];
export const inks=['#82edd9','#fe8564','#ffc458'];
export const rites=[
  '先朱后金，余下一笔留青。','谢幕时，三盏灯要倒着灭。','凉釉先洗，金缮封口，再印朱砂。',
  '黄昏出门，渡青水，系红绳。','乌豆为晚归船留一齿。两声后，退回首声，再敲第三声。','北斗升起，跟着星次从一走到三。',
];
const plan=[[0,-6.61],[-4.88,3.42],[5.43,2.34]];
const landings=new Map();
export const ritePosts=id=>{
  if(!landings.has(id))landings.set(id,plan.map((q,k)=>Object.freeze({
    ...nearestSafe(id,local(id,q),.826),k,name:titles[k],colour:inks[k],
  })));
  return landings.get(id);
};
export function puzzle(s) {
  const b=islands[s.id];
  if(b?.slot!==4||!finished(s,s.id)||cache(s,b.book))return null;
  return {posts:ritePosts(s.id),step:s.tide.arc.pledges[b.book]||0,order:patterns[b.book],type:b.book};
}
