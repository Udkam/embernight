import * as T from '../../vendor/three.min.js';
import {ahead,clamp,PI} from '../land.js';
import {mountBrakes} from './apron-brake-set.js';
import {stringGrip} from './strings-pose.js';

// Read only the live encounter marks, including imported mid-fight saves.
export function apronPleats(s,reduced=false){
 if(s.id!=='Apron'||s.cut||s.death||s.fight?.waiting)return [];
 return (s.fight?.strokes||[]).filter(z=>z.kind==='curtain'&&!z.cut&&!z.hit&&
  z.reach>0&&z.wind>0&&z.t<z.life).slice(0,2).map(z=>{
   const t=clamp(z.t/z.wind),fallen=z.t>=z.wind;
   return {z,fallen,drop:fallen?1:reduced?.18+.54*t:.11+.89*t*t};
  });
}

// A return is an animation, never another live hit. The centre and axis
// were sampled from the very panel that was lifted, not from the player.
function risingHem(f){
 if(!f?.curtainSpan||!Number.isFinite(f.curtainDrop)||!Number.isFinite(f.curtainAxis)||
    !Number.isFinite(f.curtainEdge))return null;
 const t=clamp(f.t/f.time);
 const z={...ahead(f,f.curtainAxis,-f.curtainSpan*.5),a:f.curtainAxis,r:Math.abs(f.curtainEdge),
  reach:f.curtainSpan,side:Math.sign(f.curtainEdge),beat:f.curtainLift};
 return {z,rise:1-(1-t)**3,drop:(.11+.89*clamp(f.curtainDrop)**2)*(1-t)};
}

function pullCord(o,group,beat){
 const n=6,geom=new T.BufferGeometry(),data=new Float32Array(18*n);
 const position=new T.BufferAttribute(data,3);position.setUsage(T.DynamicDrawUsage);
 geom.setAttribute('position',position);
 const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({color:0xc5915b,transparent:true,
  opacity:.51,side:T.DoubleSide,depthWrite:false}));
 mesh.name='ApronHandCord'+beat;mesh.frustumCulled=false;mesh.visible=false;
 group.add(mesh);
 return (z,top,s,reduced)=>{
  const hand=z&&stringGrip(z);
  mesh.visible=!!hand;
  if(!hand)return;
  const from=[hand.x-o.x,hand.y,hand.z-o.y];
  const along=((hand.x-z.x)*Math.cos(z.a)+(hand.z-z.y)*Math.sin(z.a))/z.reach;
  const to=top(clamp((along-.2)/.6));
  const dx=to[0]-from[0],dy=to[1]-from[1],dz=to[2]-from[2];
  const len=Math.hypot(dx,dy,dz);
  // The thread sags under gravity then tightens just before release.
  const slack=reduced?.1:Math.min(.39,len*.067)*(1-clamp(z.t/z.wind));
  const h=dy-dz,w=.017/Math.max(.1,Math.hypot(dx,h));
  const at=(t,k)=>[from[0]+dx*t+k*h*w,from[1]+dy*t-slack*4*t*(1-t)-k*dx*w,from[2]+dz*t];
  for(let i=0;i<n;i++){
   const a=at(i/n,-1),b=at(i/n,1),c=at((i+1)/n,1),d=at((i+1)/n,-1);
   data.set([...a,...b,...c,...a,...c,...d],18*i);
  }
  position.needsUpdate=true;
  const close=s.p&&Math.abs(s.p.x-hand.x)<1.79&&Math.abs(s.p.y-hand.z)<2.96;
  mesh.material.opacity=close?.235:.51;
 };
}

export function mountApronPleats(o,group,batch,mat){
 if(o.id!=='Apron')return ()=>{};
 const brakes=batch&&mountBrakes(o,group,batch,mat);
 const folds=14;
 const panels=Array.from({length:2},(_,i)=>{
  const data=new Float32Array(folds*18),geometry=new T.BufferGeometry();
  const attribute=new T.BufferAttribute(data,3);attribute.setUsage(T.DynamicDrawUsage);
  geometry.setAttribute('position',attribute);
  const material=new T.MeshBasicMaterial({color:0x875946,transparent:true,opacity:0,
   depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1});
  const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;mesh.visible=false;
  mesh.name='ApronHem'+(i+1);group.add(mesh);
  return {mesh,attribute,data,tug:pullCord(o,group,i+1)};
 });
 return (s,frame={})=>{
  brakes?.(s,frame.reduced);
  const marks=apronPleats(s,frame.reduced);
  for(let i=0;i<panels.length;i++){
   const {mesh,attribute,data,tug}=panels[i];
   const live=marks.find(({z})=>z.beat===i+1);
   const release=!live&&!frame.reduced&&s.id==='Apron'&&!s.death&&!s.cut&&
    s.fight?.id==='Apron'&&!s.fight.waiting&&s.fx?.find(f=>f.curtainLift===i+1&&f.t<f.time);
   const m=live||risingHem(release);
   mesh.visible=!!m;if(!m){tug(null);continue;}
   const {z,fallen,drop,rise=0}=m;
   const lip=z.r*.66,side=z.side===-1?-1:1;
   const point=(index,bottom)=>{
    // Occupy only the inner portion of the real marked lane, never a competing edge.
    const fold=index%2?.14:-.14;
    const q=ahead(ahead(z,z.a,(.20+.60*index/folds)*z.reach),z.a+side*PI/2,lip+fold);
    const height=1.35+1.76*rise-(bottom?drop*(1.16+(index%2?.081:0)):0);
    return [q.x-o.x,height,q.y-o.y];
   };
   tug(live?.z,t=>point(Math.round(folds*t),false),s,frame.reduced);
   for(let j=0;j<folds;j++){
    const a=point(j,false),b=point(j+1,false),c=point(j+1,true),d=point(j,true);
    data.set([...a,...b,...c,...a,...c,...d],j*18);
   }
   attribute.needsUpdate=true;
   mesh.material.color.set(release?0x89c3ad:z.beat===2?0xb1815a:0x875946);
   mesh.material.opacity=release?.44*(1-rise):fallen?.35:frame.reduced?.23:.15+.16*drop;
  }
 };
}
