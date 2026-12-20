import {airlockRoom,airCell,airGoal,airStops,airPull,airDock} from './airlock-layout.js';
import {workSignal} from './workshops.js';
import {airTravel} from './airlock-haul.js';
import {mountAirJig} from './airlock-jig.js';

const {PI,hypot,atan2}=Math;
function towRopes(put,light){
 const strands=Array.from({length:5},()=>put('AirlockTowline81',0,0));
 if(light){
  const flax=light.material();
  flax.uniforms.printGain={value:0};
  if(flax.fragmentShader)flax.fragmentShader=flax.fragmentShader.replace('if(wick.w>.001)',
   'c=mix(vec3(.412,.235,.099),vec3(.925,.739,.379),.184+.624*h+.173*k)+.163*glint;if(wick.w>.001)');
  for(const root of strands)root.traverse(q=>{if(q.isMesh)q.material=flax;});
 }
 return q=>{
  const line=q?.line,path=[];
  if(line){
   const {handle,carriage,bend,rib}=line;
   const start=[q.x,.479+q.lift,q.y];
   const guide=[carriage[0],.301+q.strain*.054,carriage[1]];
   const high=rib!=null?airCell(rib):null;
   const end=high?[high.x,.822,high.y]:guide;
   const middle=start.map((v,i)=>(v+end[i])*.5);
   middle[1]-=(1-q.tension)*.185;
   path.push(start,middle,end);
   if(high)path.push(guide);
   path.push([bend[0],.276,bend[1]],[handle[0],.39,handle[1]]);
  }
  for(const [i,root] of strands.entries()){
   const a=path[i],b=path[i+1];
   root.visible=!!b;
   if(!b)continue;
   const [x,y,z]=b.map((v,k)=>v-a[k]);
   const span=hypot(x,z),l=hypot(span,y);
   // The native braid points down local -Z. Correct the eccentric
   // centre and guard against a tiny span at the last dock.
   root.position.set(a[0],a[1]-.064,a[2]);
   root.rotation.order='YXZ';
   root.rotation.set(atan2(y,span),atan2(-x,-z),0);
   root.scale.set(2.763,2.33,l*1.023);
  }
 };
}

export function mountAirlock(o,put,group,batch,light){
 if(o.id!==airlockRoom)return ()=>{};
 const {x,y}=airCell(airGoal),dock=put('AirlockCradle81',x,y,1,0,.023);
 const seal=dock.getObjectByName('AirlockSealPlate81');
 const bed=dock.getObjectByName('AirlockSealSeat81');
 seal.position.y+=.363;
 const buoy=put('AirlockFloat81',0,0,1,0,.003),spool=buoy.getObjectByName('AirlockFloatSpool81');
 for(const [i,k] of airStops.entries()){
  const p=airCell(k);
  put('AirlockKeelStop81',p.x,p.y,1,[.21,-.47,.28][i],.01);
 }
 const handles=airPull.map(([u,v],n)=>{
  const root=put('AirlockCleat81',u*airDock,v*airDock,1.13,n*PI/2,.021);
  return root.getObjectByName('AirlockCleatHanger81');
 });
 const drawRopes=towRopes(put,light),drawRig=mountAirJig(group,batch,light,buoy);
 return (s,frame={})=>{
  const near=s.id===airlockRoom&&!s.panel?workSignal(s)?.k??-2:-2;
  const p=airTravel(s,frame.reduced,near);
  buoy.visible=!!p?.draw;
  seal.visible=!!p?.sealed;
  bed.position.y=-.174*(p?.bed||0);
  if(p){
   buoy.position.set(p.x,.003+p.lift,p.y);
   const along=p.line?.dz;
   buoy.rotation.z=along?0:-p.roll;
   buoy.rotation.x=along?p.roll:0;
   spool.rotation.y=p.length*p.direction*1.383+p.strain*.23;
  }
  for(const [i,q] of handles.entries()){
   const hot=p?.line?.k===i;
   q.rotation.y=hot?.29+p.length*p.direction*.791+p.strain*.323:0;
   q.rotation.x=hot?-.297*p.tension:0;
  }
  drawRopes(p);drawRig?.(p,near===-1);
 };
}
