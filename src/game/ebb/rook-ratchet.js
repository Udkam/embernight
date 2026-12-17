import {ahead,clear,PI,clamp} from '../land.js';
import {rookRoom,rookMarch} from './rook-yard.js';
export const rookRackKind='rookRack',rookRackWidth=.882,rookRackPitch=1.245,rookRackTeeth=7,
 rookRackReach=(rookRackTeeth-1)*rookRackPitch+.74,rookRackDelay=.614,rookRackHold=.158;
export const toothX=i=>.37+i*rookRackPitch;
export const toothHalf=.37;
export const rookRackIndices=beat=>Array.from({length:rookRackTeeth},(_,i)=>i).filter(i=>i%2===beat-1);
const at=(base,a,u,v)=>ahead(ahead(base,a,u),a+PI*.5,v);
export function rookRackHits(z,u,v,pad){
 if(Math.abs(v)>z.r+pad||u< -pad||u>z.reach+pad)return false;
 return rookRackIndices(z.verbStep).some(i=>Math.abs(u-toothX(i))<=toothHalf+pad);
}
export function rookRackPlan(s,e,p){
 if(s.fight?.strokes?.some(q=>!q.cut&&q.t<q.life&&q.kind==='rail'))return null;
 const a=rookMarch(e,p),dx=p.x-e.x,dy=p.y-e.y,u=dx*Math.cos(a)+dy*Math.sin(a),v=dy*Math.cos(a)-dx*Math.sin(a);
 if(u<2.03||u>11.6||Math.abs(v)>2.64)return null;
 const first=clamp((u-3.2)/7.6)*4.11+1.11;
 const slip=clamp(Math.abs(v)/2.22)*Math.sign(v)*1.29;
 const o=at(e,a,first,slip);
 for(let i=0;i<=16;i++){
  const u=rookRackReach*i/16;
  if(![-rookRackWidth,0,rookRackWidth].every(v=>clear(at(o,a,u,v),.159,rookRoom)))return null;
 }
 const exits=[1,-1].filter(side=>[.48,1.03,1.58,2.17].every(r=>clear(at(p,a,0,side*r),.416,rookRoom)));
 return exits.length?{o,a}:null;
}
export function validRookRack(z){
 return z.kind===rookRackKind&&z.shape===rookRackKind&&[1,2].includes(z.verbStep)&&
  z.r===rookRackWidth&&z.reach===rookRackReach&&z.power===14&&
  [z.a,z.x,z.y].every(Number.isFinite)&&Math.abs(Math.sin(2*z.a))<.00001&&clear(z,.159,rookRoom);
}
