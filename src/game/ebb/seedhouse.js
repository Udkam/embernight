import * as T from '../../vendor/three.min.js';
import {gradeProfile} from './graded-path.js';
import {seedhouseKit} from './seedhouse-geometry.js';
import {seedTerrace,rainTerrace,sunCopy} from './nursery-way.js';
import {crossings,islands} from './delta.js';

const a=-.26,c=Math.cos(a),s=Math.sin(a);
// The shed roofs the settling ledge outside of every player support cell.
// Its base is a continuous footing that meets the existing sleeve below
// its surveyed walk surface. Compact Sculta Z-up exports arrive glTF Y-up.
const anchor={x:245.02,y:-138.81,h:.525};
export const seedBoard=Object.freeze({x:244.81,y:-127.87});
export const seedhousePoint=(x,h,y)=>[anchor.x+x*c-y*s,anchor.h+h,anchor.y+x*s+y*c];
export function seedhouseSignal(state){
 if(state.id!=='Petals'||state.fight||state.cut||state.death||state.p.floor<.68||
  !state.tide?.arc?.workshops?.includes('Petals'))return null;
 return Math.hypot(state.p.x-seedBoard.x,state.p.y-seedBoard.y)<1.81?
   {id:'seedhouseNote',name:'七格留种匣',action:'读折枝人的刻字',pos:seedBoard}:null;
}
// While already on the raised through-road, identify its actual far bank.
// Do not rewrite the wider journey or make the optional seed box a waypoint.
export function seedhouseRoad(s){
 if(s.pin||s.fight||s.cut||s.panel||s.death||!['Petals','Aurora'].includes(s.id))return null;
 const road=crossings[seedTerrace],p=s.p;
 if(!road?.nursery||p.floor<.52)return null;
 const grade=gradeProfile(road.nursery,p.x,p.y);
 if(grade.edge<.17||Math.abs(grade.floor-p.floor)>.10)return null;
 const forward=s.id===road.street,to=forward?road.end:road.street,shore=islands[to];
 const points=road.nursery.points,cells=forward?points.slice(grade.branch):points.slice(0,grade.branch).reverse();
 const line=cells.map(([x,y,floor])=>({x,y,floor}));
 line.push({x:shore.x,y:shore.y,floor:0});
 while(line.length>1&&Math.hypot(p.x-line[0].x,p.y-line[0].y)<.95)line.shift();
 return {goal:to,to,label:shore.zh,road:road.slug,local:false,line,pos:line[0]};
}
export function seedhouseLook(state,portrait){
 const p=state.p;
 if(state.fight||!['Petals','Aurora'].includes(state.id)||p.floor<.38)return null;
 const mix=Math.max(0,Math.min(1,(13.1-Math.hypot(seedBoard.x-p.x,seedBoard.y-p.y))/8.7))*
  Math.max(0,Math.min(1,(p.floor-.38)/.78));
 const smooth=n=>{const u=Math.max(0,Math.min(1,n));return u*u*(3-2*u);};
 const towardGarden=smooth((Math.cos(p.a||0)+.20)/.95);
 // The reading bench keeps its framing. On the surveyed main line,
 // reveal the actual far shore before the player steps onto it.
 const besideBook=smooth((Math.hypot(seedBoard.x-p.x,seedBoard.y-p.y)-1.85)/2.28);
 const rise=smooth((p.x-239.32)/5.16),release=smooth((252.73-p.x)/4.42);
 const lead=(portrait?4.02:1.73)*towardGarden*besideBook*rise*release;
 if(!mix)return null;
 return {mix,lead,look:Math.min(p.y,anchor.y+(portrait?7.05:5.35)),w:portrait?15.31:24.9};
}
// When both rooms frame the same elongate terrace, prefer the surveyed
// progress to the area name: the latter switches in one simulation tick.
export function seedbedFrame(s){
 if(s.fight||s.cut||s.death)return null;
 const p=s.p;
 for(const slug of [seedTerrace,rainTerrace,sunCopy]){
  const road=crossings[slug];
  if(!road||![road.street,road.end].includes(s.id))continue;
  const grade=gradeProfile(road.nursery,p.x,p.y);
  if(grade.edge<-.61)continue;
  const [x,y]=road.points[0],[u,v]=road.points.at(-1),dx=u-x,dy=v-y;
  const at=((p.x-x)*dx+(p.y-y)*dy)/(dx*dx+dy*dy);
  const raised=slug===seedTerrace,smooth=n=>{const k=Math.max(0,Math.min(1,n));return k*k*(3-2*k);};
  const progress=smooth(raised?(at-.43)/.49:(at-.075)/.85);
  // The two lower roads have broad mouths. Fade their extra framing into
  // each room before a player walks off either shore onto its ordinary floor.
  const edge=raised?1:smooth((grade.edge+.61)/1.28);
  const home=s.id===road.end?1:0;
  return {from:road.street,to:road.end,t:edge===1?progress:home+edge*(progress-home)};
 }
 return null;
}

const color={foundation:'6a6655',skirt:'6d694e',oak:'886549',bronze:'978d62'};

export function houseMesh(b,roof,way){
 if(way.slug!==seedTerrace)return;
 const t=seedhousePoint;
 for(const p of seedhouseKit){
  const target=/roof|cap_frame|eave/.test(p.name)?roof:b;
  const f=p.indices,pts=p.points;
  const at=i=>t(pts[i*3]/10000,pts[i*3+1]/10000,pts[i*3+2]/10000);
  for(let i=0;i<f.length;i+=3){
   const n=[at(f[i]),at(f[i+1]),at(f[i+2])];
   target.facet(n,p.colour,false,0,1.02+.038*Math.sin(i*.132));
  }
 }
 // Narrow outer retaining wedge, not a platform that competes with the
 // new raised floor. Its top dies into the real ground 0.49m below foot.
 const shelf=[[-2.03,-1.21],[2.02,-1.08],[2.29,.29],[1.76,2.23],[-1.82,2.17],[-2.21,.43]];
 const top=shelf.map(([u,v])=>t(u,-.062,v));
 const toe=shelf.map(([u,v])=>t(u*.98,-2.28,v<0?v+.15:v+.16));
 b.facet(top,color.foundation,true,0,.93);
 for(let i=0;i<shelf.length;i++){
  const j=(i+1)%shelf.length;
  b.facet([top[i],top[j],toe[j],toe[i]],i%2?color.foundation:color.skirt,false,0,.86);
 }
 // One attached strip of shingle seams makes the water fall direction
 // legible, without hiding the top of the seed mark on the walkable bench.
 for(let i=0;i<6;i++){
  const v=.125+i*.225;
  const h=v<.64?3.385-(v+.13)*.253:3.197-(v-.64)*.473;
  for(const side of [-1,1]){
   const y=side>0?v:v*-.767-.167;
   roof.facet([t(-1.79,h+.027,y),t(1.78,h+.027,y),t(1.76,h+.021,y+.043),t(-1.77,h+.019,y+.044)],
    side>0?'345950':'344d49',true,0,.92);
  }
 }
 const bench=gradeProfile(way.nursery,seedBoard.x,seedBoard.y);
 if(bench.edge>.92){
  const [x,y]=[seedBoard.x,seedBoard.y];
  // Remnants sit down in the flush plaque. No fake clickable billboard.
  const u=(a,h)=>[x+Math.cos(a)*.47,bench.floor+h,y+Math.sin(a)*.47];
  b.facet(Array.from({length:8},(_,i)=>u(-i*Math.PI*.25,.021)),color.oak,true,0,.915);
  for(let i=0;i<7;i++){
   const a=i*Math.PI*2/7,base=u(a,.035),q=[x+(base[0]-x)*.55,bench.floor+.038,y+(base[2]-y)*.55];
   b.facet([base,[base[0]+.054,base[1],base[2]+.04],q],color.bronze,true,0,.95);
  }
 }
}
export function mountSeedhouse(way,batch,light){
 if(way.slug!==seedTerrace)return null;
 const b=batch(),roof=batch(),group=new T.Group();group.name='Seedhouse146';
 houseMesh(b,roof,way);
 group.add(b.bake(light.material()),roof.bake(light.material()));
 return group;
}
