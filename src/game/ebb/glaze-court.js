import {dist,direction,ahead,lineDist,local} from '../land.js';
import {lane} from './strokes.js';
export const glazedKey='undertowVitrify';

const specs=[
 [[-5.38,-4.051],[6.31,-3.893],.334,'北沟'],
 [[-8.463,.141],[8.477,.156],.673,'中沟'],
 [[-6.61,4.329],[4.613,4.54],.442,'南沟'],
];
const clay=.707,breakWidth=2.394;
export const glazeTracks=Object.freeze(specs.map(([start,end,place,name],i)=>{
 const p=local('Vitrify',start),q=local('Vitrify',end),turn=direction(p,q),length=dist(p,q);
 const middle=length*place,lip=middle-breakWidth*.5,gap=ahead(p,turn,middle);
 const far=lip+breakWidth,seg=[
  {i,k:0,point:p,a:turn,reach:lip,r:clay},
  {i,k:1,point:ahead(p,turn,far),a:turn,reach:length-far,r:clay}
 ];
 return {i,name,p,q,gap,turn,seg};
}));
export const onGlaze=s=>(s.fight?.key===glazedKey||s.fight?.key==='encoreVitrify')&&s.fight.glazeCourt===true;
const steps=(rows,p)=>rows.slice().sort((a,b)=>lineDist(p,a.p,a.q)-lineDist(p,b.p,b.q)||a.i-b.i);
export function glazeCast(s,e,phase,beat){
 const order=steps(glazeTracks,s.p);
 const live=phase?order.slice(0,2):order.slice(0,1),writes=[];
 for(const [j,v] of live.entries()){
   for(const seg of v.seg){
    const front=(seg.k+beat+j)%2===0;
    const z=lane(s,e,'kiln',seg.point,seg.a,seg.reach,seg.r,
       (phase?1.091:1.287)+j*.512+(!front?.284:0),1.14,17,
       {glazeTrack:v.i,glazeHalf:seg.k,tone:'red'});
    if(z)writes.push(z);
   }
 }
 return writes;
}
export function glazeTemperature(s,i,k){
 if(!onGlaze(s))return 0;
 // The two halves are consumed separately by paint.js. A strike or
 // successful evasion leaves the stroke alive only for its fading ink.
 const by=s.fight.strokes?.find(z=>z.glazeTrack===i&&z.glazeHalf===k&&
  !z.cut&&!z.hit&&z.t>=(z.veiled||0)&&z.life>z.t);
 return !by?0:by.t<by.wind?1:2;
}
export function validGlaze(s){
 const b=s.fight,zs=Array.isArray(b?.strokes)?b.strokes.filter(z=>z&&(z.glazeTrack!=null||z.glazeHalf!=null)):[];
 if(b?.glazeCourt!=null&&!onGlaze(s))return false;
 if(zs.length&&!onGlaze(s))return false;
 const seen=new Set();
 for(const z of zs){
   const seg=glazeTracks[z.glazeTrack]?.seg[z.glazeHalf],key=z.glazeTrack+':'+z.glazeHalf;
   if(!seg||seen.has(key)||z.kind!=='kiln'||z.shape!=='lane'||z.spin!==0||
      dist(z,seg.point)>.001||Math.abs(z.a-seg.a)>.001||Math.abs(z.reach-seg.reach)>.001||Math.abs(z.r-seg.r)>.001)return false;
   seen.add(key);
 }
 return true;
}
