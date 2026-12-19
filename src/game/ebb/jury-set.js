import {mountProjectedLamp} from './jury-lamp-set.js';
import {mountMasks} from './jury-mask-set.js';
import * as T from '../../vendor/three.min.js';
import {juryRoom,juryLights,tribunalBeat} from './jury-director.js';
import {ahead,PI} from '../land.js';
import {jurySwitchoff} from './jury-coda.js';

export function mountJury(o,batch,mat,group,legacy){
 if(o.id!==juryRoom)return ()=>{};
 const masks=mountMasks(o,batch,mat,group,legacy);
 const rails=[],projected=batch(),actor=new T.Group();
 group.add(actor);
 // This is a mask silhouette dropped across the cloth; it never enters
 // the combat state or its hit/target flags.
 const shape=[[-.53,-.67],[-.72,-.45],[-.82,-.18],[-.88,.08],[-.76,.22],[-.62,.30],
  [-.61,.51],[-.50,.71],[-.35,.83],[-.22,.73],[.06,.69],[.34,.72],[.50,.69],
  [.64,.51],[.70,.33],[.84,.17],[.81,-.09],[.71,-.34],[.53,-.57],[.38,-.74],
  [.17,-.86],[-.04,-.87],[-.26,-.80]];
 const f=(p)=>[p[0]*1.62,2.1+p[1]*1.43,0];
 projected.facet(shape.map(f),'322537',false,0,.89);
 projected.facet(shape.toReversed().map(f),'322537',false,0,.89);
 for(const side of [-1,1]){
  const x=side*.46,eye=[[x-.244,2.15,.018],[x-.13,2.24,.018],[x+.24,2.28,.018],[x+.15,2.13,.018]];
  projected.facet(eye,'b49681',false,0,.88);
 }
 const shade=projected.bake(mat);actor.add(shade);
 actor.position.set(-1.51,.03,-5.61);
 const cloth=batch();
 for(let i=0;i<16;i++){
  const x=-4.38+i*.53,u=x+.53;
  // Keep the projected mask on a single receiving surface; only the
  // outer selvedges physically pleat away from the projection space.
  const q=(a,h)=>[a,h,-5.68+.084*Math.cos(a*1.98)*Math.max(0,(Math.abs(a)-3.87)/.63)];
  const v=[q(x,1),q(u,1),q(u,3.99),q(x,3.99)];
  cloth.facet(v,'9b8179',false,0,.79+.088*Math.cos(i*.42));
  cloth.facet(v.toReversed(),'9b8179',false,0,.79+.088*Math.cos(i*.42));
 }
 const screen=cloth.bake(mat);
 const floorBack=batch();
 floorBack.cap([[-4.7,-6],[-4.7,-5.55],[4.42,-5.55],[4.42,-6]],.06,'664732',0,.94);
 // Backstage woodwork holds the suspended cloth. Its feet read as part
 // of this two-shot film, not as new obstacles in the live arena.
 const wood='704d42',iron='a17857';
 const rig=(x,z,w,dep,h)=>{
  const p=[x-w/2,z-dep/2],q=[x+w/2,z-dep/2],r=[x+w/2,z+dep/2],v=[x-w/2,z+dep/2];
  const loop=[p,q,r,v];
  loop.forEach((u,i)=>floorBack.side(u,loop[(i+1)%4],.056,h,wood,.87));
  floorBack.cap(loop,h,iron,0,.93);
 };
 for(const x of [-4.46,4.22]){
  rig(x,-5.82,.22,.24,4.25);
  for(const h of [1.02,4.04])
   floorBack.facet([[x-.18,h,-5.55],[x+.18,h,-5.55],[x+.18,h+.11,-5.55],[x-.18,h+.11,-5.55]],iron,false,.08,.96);
  const stay=[[x,.07,-5.75],[x+.091,.07,-5.75],[x+.091,1.37,-5.87],[x,1.37,-5.87]];
  floorBack.facet(stay,iron,false,0,.90);
 }
 floorBack.side([-4.60,-5.78],[4.36,-5.78],4.06,4.25,wood,.97);
 floorBack.side([4.22,-5.62],[-4.46,-5.62],.928,1.01,wood,.91);
 const support=floorBack.bake(mat);group.add(screen,support);screen.visible=support.visible=false;actor.visible=false;
 const beams=new T.BufferGeometry(),coords=new Float32Array(18);
 beams.setAttribute('position',new T.BufferAttribute(coords,3));
 const beam=new T.Mesh(beams,new T.MeshBasicMaterial({color:0xf0a876,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}));
 beam.frustumCulled=false;group.add(beam);
 for(const [x,y] of juryLights){
  const lamp=mountProjectedLamp(x,y,Math.atan2(-x,-y),batch,mat);
  rails.push(lamp);group.add(lamp.root);
 }
 return (s,frame)=>{
  const active=s.id===juryRoom,q=frame.juryTheatre||tribunalBeat(s,frame.reduced),after=active&&jurySwitchoff(s);
  masks(s,after,frame.reduced);
  for(const [i,lamp] of rails.entries()){
   const lit=active&&(after?after.index===i:q.lamp===i);
   const [x,y]=juryLights[i];
   const bearing=q.activeLine&&lit?q.activeLine.a:after&&lit?
    Math.atan2((after.left.y+after.right.y)*.5-o.y-y,(after.left.x+after.right.x)*.5-o.x-x):
    q.projection&&lit?Math.atan2(-5.62-y,-1.68+3.47*q.pull-x):null;
   lamp.set(bearing,lit?(after?.55:q.activeLine?.40+.60*Math.min(1,q.activeLine.t/q.activeLine.wind):q.projection?q.light:q.light>.65?.66*q.light:0):0,frame.reduced);
  }
  const film=active&&q.projection;
  screen.visible=support.visible=film;beam.visible=film||active&&!!(q.activeLine||after);
  actor.visible=film&&q.light>.34;
  beam.material.blending=after?T.AdditiveBlending:T.NormalBlending;
  if(film){
   actor.position.x=-1.68+3.47*q.pull;
   actor.scale.set(.72+.42*q.light,1-.17*q.pull,1);
   screen.position.y=.11*q.pull+3.91*q.lift;
   screen.scale.y=1-.97*q.lift;
   const x=actor.position.x;
   coords.set([-6.23,1.38,-4.59,x-.93,3.24,-5.62,x-.93,.95,-5.62,
    -6.23,1.38,-4.59,x+1.12,.95,-5.62,x+1.12,3.24,-5.62]);
   beams.attributes.position.needsUpdate=true;
   beam.material.opacity=q.light*.146;
  }else if(after){
   const [lx,ly]=juryLights[after.index];
   const p=[lx,1.38,ly],a=[after.left.x-o.x,.22,after.left.y-o.y],b=[after.right.x-o.x,.22,after.right.y-o.y];
   coords.set([...p,...a,...b,...p,...p,...p]);
   beams.attributes.position.needsUpdate=true;
   beam.material.opacity=.19;
  }else if(beam.visible){
   // Only light the physical shutter-to-floor connection here. A
   // diminishing triangle along the full stroke would contradict the
   // parallel danger lines and shine into the mask's shelter.
   const z=q.activeLine,[lx,ly]=juryLights[q.lamp],tip=z;
   const left=ahead(tip,z.a+PI*.5,-z.r),right=ahead(tip,z.a+PI*.5,z.r);
   const origin=[lx,1.47,ly],a=[left.x-o.x,.073,left.y-o.y],b=[right.x-o.x,.073,right.y-o.y];
   coords.set([...origin,...a,...b,...origin,...b,...a]);
   beams.attributes.position.needsUpdate=true;
   beam.material.opacity=frame.reduced?.053:(z.t<z.wind?.086:.094);
  }
 };
}
