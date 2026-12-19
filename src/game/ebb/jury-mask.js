import {areas,ahead,dist,direction,wrap,local,clear} from '../land.js';
import {juryRoom,juryLights} from './jury-director.js';
import {foldActive,juryFold} from './jury-fold.js';

// These two faces replace the housings already at the foot of the
// auditorium. The two lamps further upstage still turn independently.
// Street clearance moves the west prop during the final court survey.
// Always take the installed stanchions, never the draft plan.
export const maskRacks=(room=areas[juryRoom])=>room.props.filter(([,,r])=>r===.83);
// The tips of the two paper ears overhang the wooden foot by 9.6cm.
// Their endpoints are used both by the mesh and by the tangent test.
export const visorHalf=.926;
const {abs,hypot,cos,sin}=Math;
export function jurySource(z){
 return z.juryLamp==null?z:local(juryRoom,juryLights[z.juryLamp]);
}
export function litCast(z){
 return z?.kind==='judgment'&&!z.hit&&!z.cut&&z.t<z.life;
}

// Look down the actual ray through a mask. The thrown shadow widens
// on the floor. Inset both tangent lines by one full traveller radius,
// so neither a shoulder on the rim nor a face on the lit side protects.
export function maskRays(z,r){
 if(z?.juryMask!==1||z.kind!=='judgment')return [];
 const from=jurySource(z);
 return maskRacks().map((point,index)=>{
  const pole=local(juryRoom,point),d=dist(from,pole);
  const ux=(pole.x-from.x)/d,uy=(pole.y-from.y)/d;
  const slope=visorHalf/d,trim=r*hypot(1,slope);
  const past=p=>(p.x-pole.x)*ux+(p.y-pole.y)*uy-r;
  const side=(p,k)=>{
   const dx=p.x-from.x,dy=p.y-from.y;
   return (dx*ux+dy*uy)*slope-trim+k*(dx*uy-dy*ux);
  };
  return {index,pole,ux,uy,past,side};
 });
}
export function inMaskShadow(z,p){
 return maskRays(z,p.r??.377).some(ray=>
  ray.past(p)>=0&&ray.side(p,-1)>=0&&ray.side(p,1)>=0);
}

// Clip the painted shadow to the actual beam. The far end of a narrow
// beam never protects a traveller from a second mark on their old steps.
function clipped(poly,edge){
 if(!poly.length)return [];
 const out=[];
 let a=poly.at(-1),u=edge(a);
 for(const b of poly){
  const v=edge(b);
  if(u*v<0){
   const t=u/(u-v);
   out.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
  }
  if(v>=0)out.push(b);
  a=b;u=v;
 }
 return out;
}
export function juryLightMap(z,p){
 const pad=p.r*.226,r=z.r+pad,ux=cos(z.a),uy=sin(z.a);
 const at=(x,y)=>({x:z.x+ux*x-uy*y,y:z.y+uy*x+ux*y});
 const edge=z.shape==='lane'?[at(-pad,-r),at(z.reach+pad,-r),at(z.reach+pad,r),at(-pad,r)]:
  [z,...Array.from({length:113},(_,i)=>ahead(z,z.a+z.reach*(i/56-1),r))];
 const shade=[];
 for(const ray of maskRays(z,p.r)){
  let poly=clipped(edge,ray.past);
  for(const k of [-1,1])poly=clipped(poly,q=>ray.side(q,k));
  if(poly.length>=3)shade.push({...ray,poly});
 }
 return {edge,shade};
}
export function lampFootprint(z,p){
 const pad=p.r*.226;
 if(z.shape==='wedge')return dist(z,p)<z.r+pad&&abs(wrap(direction(z,p)-z.a))<z.reach;
 const x=p.x-z.x,y=p.y-z.y,c=cos(z.a),s=sin(z.a),d=c*x+s*y;
 return d>=-pad&&d<=z.reach+pad&&abs(c*y-s*x)<=z.r+pad;
}
export function juryHint(s){
 const b=s.fight;
 if(s.id!==juryRoom||!b||b.waiting)return null;
 const marks=b.strokes?.filter(z=>!z.cut&&!z.hit&&z.t<z.life)||[];
 const fold=marks.find(z=>z.kind===juryFold);
 if(fold&&fold.t<=fold.wind+foldActive)return fold.t<fold.wind?'卷影沿纸道来，向两侧走':'等折痕过去，再走回纸面';
 const z=marks.find(litCast);
 // At the phase change the old footprint can be at the opposite end
 // of the floor. Do not order a player out of genuine cover for it.
 const echo=marks.some(q=>(q.kind==='echo'||q.kind==='shadow')&&dist(q,s.p)<=q.r+s.p.r*.226);
 if(echo)return '旧脚印要亮起，换个落脚处';
 const attack=s.enemies.find(e=>e.model==='ShadowCourt'&&e.hp)?.attack;
 if(z){
  if(lampFootprint(z,s.p)&&inMaskShadow(z,s.p)){
   if(attack?.stage==='wind'||attack?.stage==='live'){
    if(attack.id==='verdict')return '面具已遮光，小心判官冲来';
    if(attack.id==='shadowGavel')return '影里能避光，仍要躲槌';
   }
   return '面具已遮光，等灯熄再走';
  }
  // A thin sliver at the edge of a beam is not a standing berth.
  if(juryLightMap(z,s.p).shade.some(({pole,ux,uy})=>
   [1.41,1.96,2.53,3.14].some(d=>{
    const q={x:pole.x+d*ux,y:pole.y+d*uy,r:s.p.r};
    return clear(q,q.r,juryRoom)&&lampFootprint(z,q);
   })))return '躲进面具投下的暗影，或走出灯光';
  return z.shape==='lane'?'横走，避开两道灯边之间':'绕出扇光，别站在亮处';
 }
 if(attack?.stage==='wind'||attack?.stage==='live'){
  if(attack.id==='verdict')return '判官收袖，往侧面让开';
  if(attack.id==='shadowGavel')return '木槌举起，绕到判官身后';
 }
 if(b.verse&&!b.verse.opened||!b.juryMasks)return '避开灯光与回照的脚印';
 return null;
}
