import {areas,clamp,cos,PI,sin} from '../land.js';
import {cargo} from './script.js';
import {dockLights,lamp} from './wreck-lines.js';

const ink='2e2630',rail='58392c',rope='be9e69',rivets='976339',pine='855638',brass='d5943c';
const slate='393e39',canvas='ad7947',bone='e1bd76';
const mix=(a,b,t)=>a.map((u,i)=>u+(b[i]-u)*t);
const lift=(p,y)=>[p[0],p[1]+y,p[2]];

function cord(b,beam,p,q,sag,r,c){
 let a=p;
 for(let i=1;i<=9;i++){
  const u=i/9,z=lift(mix(p,q,u),-sag*4*u*(1-u));
  beam(b,a,z,r,c,r,4);a=z;
 }
}

// The old ferry-light furniture still determines where a walker stops
// and when the berth clears for a fight. The drum and its line leave
// together, before the bell arena opens.
export function lineDrum(b,beam){
 const {x,y}=areas.Docks.furniture;
 const at=(u,h,v=0)=>[x+u*.864-v*.504,h,y+u*.504+v*.864];
 // A horizontal barrel rests in two timber shoes, inside the former
 // altar's 86 cm footprint. The rope drops into the deck at its toe.
 for(const k of [-1,1]){
  beam(b,at(k*.47,.108,-.513),at(k*.47,.108,.513),.147,rail,.151,4);
  beam(b,at(k*.469,.119),at(k*.469,.582),.123,pine,.166,6);
  beam(b,at(k*.348,.582),at(k*.46,.582),.518,rail,.52,14);
  beam(b,at(k*.46,.582),at(k*.481,.582),.449,pine,.443,14);
  beam(b,at(k*.48,.582),at(k*.611,.582),.14,rivets,.133,7);
 }
 beam(b,at(-.471,.582),at(.469,.582),.268,ink,.257,12);
 const winding=t=>at(-.321+.642*t,.582+.351*cos(t*10*PI),.351*sin(t*10*PI));
 for(let i=0;i<60;i++)beam(b,winding(i/60),winding((i+1)/60),.077,i<18?'96704a':rope,.075,5);
 cord(b,beam,winding(.895),at(.27,.056,.573),.157,.061,rope);
}

// The low desk is still centred on the solid surveyed post. The receipt
// remains at the end of the desk, exactly where the player reads it.
export function cargoScale(b,beam){
 const {x,y}=cargo;
 const at=(u,h,v)=>[x+u+.278*v,h,y+v-.278*u];
 for(const k of [-1,1]){
  beam(b,at(k*.516,-.032,0),at(k*.516,.941,0),.189,rail,.173,4);
  beam(b,at(k*.516,.819,-.616),at(k*.516,.819,.616),.132,rivets,.132,4);
 }
 beam(b,at(-.548,.331,0),at(.548,.331,0),.134,pine,.142,4);
 for(let j=0;j<4;j++){
  const z=j*.313-.645;
  const top=[at(-1.081,.936,z),at(1.094,.936,z),at(1.094,.936,z+.294),at(-1.081,.936,z+.294)];
  b.facet(top,j%2?pine:'8e6446',true);
  for(let i=0;i<4;i++){
   const a=top[i],d=top[(i+1)%4];
   b.facet([a,d,lift(d,-.098),lift(a,-.098)],rail,false);
  }
 }
 // Folded cargo ledger, a seal and a bundle to be weighed.
 for(let i=0;i<5;i++){
  const k=.039*i;
  beam(b,at(-.387,.943+k,.031),at(-.387,.983+k,.031),.45,bone,.455,4);
 }
 beam(b,at(-.309,1.112,.06),at(-.309,1.259,.06),.103,rivets,.094,4);
 beam(b,at(.313,.968,.12),at(.313,1.293,.12),.349,canvas,.244,6);
 beam(b,at(.313,1.29,.12),at(.313,1.399,.12),.244,bone,.083,6);
 for(const k of [-1,1])beam(b,at(.31+k*.27,1.03,.126),at(.312,1.382,.126),.03,rope);
 const post=at(.49,3.162,-.358),bracket=[7.784,3.069,57.912];
 beam(b,lift(post,-3.15),post,.121,rail,.109,7);
 beam(b,post,bracket,.101,pine,.071,7);
 beam(b,lift(post,-.546),mix(post,bracket,.64),.064,rail);
 lamp(b,dockLights[2]);
}

export function rigFade(s,side,frame){
 let mask=0;
 const left=side<0;
 const front=left?51.134:57.302;
 const reach=(left?3.39:2.39)/Math.tan(frame?.phi||.75);
 for(const p of [s.p,...s.enemies||[]]){
  if(!p||p.hp===0)continue;
  const u=left?Math.abs(p.x+7.09)-1.448:Math.abs(p.x-7.54)-.964;
  const v=Math.max(front-reach-p.y,p.y-front);
  mask=Math.max(mask,1-clamp(Math.max(u,v)/.781));
 }
 return 1-mask*.863;
}
