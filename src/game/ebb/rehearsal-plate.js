import {ahead,direction,dist,PI} from '../land.js';
import {silverPlate,insidePlate,plateTrace} from './silver-plate.js';

export const rehearsalRoom='ReelFoyer';
export const rehearsalLens=Object.freeze({x:469.39,y:-91.62,h:.92});
export const rehearsalGlass=Object.freeze({x:476.27,y:-88.87});
const axis=direction(rehearsalLens,rehearsalGlass),warm=1.39,period=3.33;

export function inRehearsal(p,pad=0){
 if(!p)return false;
 const dx=p.x-rehearsalGlass.x,dy=p.y-rehearsalGlass.y,c=Math.cos(axis),s=Math.sin(axis);
 return insidePlate(dx*c+dy*s,dy*c-dx*s,pad);
}

export function visibleRehearsal(s){
 return s.run&&s.id===rehearsalRoom&&s.tide?.arc?.reelCurtain===true&&!s.fight&&!s.cut&&!s.death;
}

export const rehearsalPoint=(u,v)=>ahead(ahead(rehearsalGlass,axis,u),axis+PI*.5,v);

// Rehearsal keeps no gameplay state. It never creates a battle stroke, damage,
// messages, a separate latch, an inventory award or a save responsibility.
export function rehearsalClock(){
 let state=null,cycle=null,shown=null;
 return (s)=>{
  if(!visibleRehearsal(s)||s.panel||Math.abs(s.p.floor)>.18||dist(rehearsalGlass,s.p)>5.15){
   state=null;cycle=null;shown=null;return null;
  }
  const q=s.p;
  if(s!==state||cycle==null||s.now-cycle>=period||s.now<cycle){
   state=s;cycle=s.now;
   shown={...rehearsalGlass,a:axis,kind:silverPlate,wind:warm,t:0};
  }
  shown.t=s.now-cycle;
  if(!shown.fixed&&!inRehearsal(q)){
   shown.pose=null;shown.printEnd=null;shown.shade=false;
   if(shown.t>=warm)shown.fixed=true;
  }else if(shown.t<=warm+.28&&!shown.fixed)plateTrace(shown,q);
  return shown;
 };
}

export function mountRehearsalFixture(o,put,batch,mat,root){
 if(o.id!==rehearsalRoom)return ()=>{};
 const q=rehearsalLens,lens=put('DarkroomShutter67',q.x-o.x,q.y-o.y,.82,-axis);
 lens.position.y=-.022;
 const b0=batch(),pt=(u,v,h)=>[q.x-o.x+u,h,q.y-o.y+v];
 const base=[[-.43,-.41],[.73,-.41],[.73,.43],[-.43,.43]];
 const top=base.map(([u,v])=>pt(u,v,-.047));
 b0.facet(top,'635b51',true,0,.98);
 for(let i=0;i<4;i++){
  const k=(i+1)%4;
  b0.facet([top[i],top[k],pt(...base[k],-.43),pt(...base[i],-.43)],'4a4e49',false,0,.91);
 }
 const support=b0.bake(mat);support.visible=false;root.add(support);
 const glow=lens.getObjectByName('DarkroomAperture67');
 const a=lens.getObjectByName('DarkroomShutterLeafNear67'),b=lens.getObjectByName('DarkroomShutterLeafFar67');
 return (s,frame)=>{
  // Case is in the non-walkable shore, looking through the old opening.
  support.visible=lens.visible=s.id===rehearsalRoom||s.id==='LampCinema';
  const on=!!visibleRehearsal(s);
  if(glow)glow.visible=on;
  const swing=on?.583:0;
  if(a)a.rotation.z=-swing;
  if(b)b.rotation.z=swing;
 };
}
