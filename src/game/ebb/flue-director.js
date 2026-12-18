import {areas,clamp,direction,mix,wrap} from '../land.js';
import {flueSpawnSpot,mouthPoint} from './flue-floor.js';
import {flueFrame} from './flue-yard.js';

export const flueArrival='flueArrival';
export const flueRows=[
 ['Flue',1.527,'它低着头。那半只碗，还没从角间放下。','炉口'],
 ['Flue',2.275,'白角一亮，就向侧边让。别让那半只也进火里。','旅人'],
];
export const flueCues=[[.412,'plate',.337,.691],[1.862,'crock',.533,.831],[2.682,'hatch',.312,.992]];
const span=(t,start,w)=>{const u=clamp((t-start)/w);return u*u*(3-2*u);};
export const canShowFlue=s=>!!(s.id==='Flue'&&s.tide?.chronicle?.modern&&!s.heard[flueArrival]&&
  !s.fight&&!s.cut&&!s.death&&!s.done.Flue&&!s.tide.arc?.attempts?.undertowFlue);
export const validFlue=s=>s.cut?.name!==flueArrival||s.id==='Flue'&&!!s.heard[flueArrival]&&
  s.tide?.chronicle?.modern&&!s.done.Flue&&!s.tide.arc?.attempts?.undertowFlue;

export function flueBeat(t,first,reduced){
 if(reduced)return first?{step:.19,bow:.48,fall:0,heat:.12,shake:0,gaze:0}:{step:1,bow:.17,fall:1,heat:.86,shake:0,gaze:.92};
 const step=span(t,.19,1.468),bow=span(t,.401,.654)*(1-span(t,2.304,.748));
 const fall=span(t,1.724,.644),heat=span(t,1.182,1.121)*(1-.36*span(t,3.07,.73));
 const shake=Math.sin(8.9*t)*span(t,1.57,.18)*(1-span(t,2.42,.62));
 return {step,bow,fall,heat,shake,gaze:span(t,2.596,1.054)};
}
export function flueArrivalFrame(s,frame,subject,actor,reduced,portrait,ratio=portrait?390/844:16/9,view={}){
 const t=s.cut.elapsed,first=s.cut.index===0,b=flueBeat(t,first,reduced),room=areas.Flue,p=s.p;
 const q=mouthPoint(room,0);
 const spot=flueSpawnSpot(room),settle=reduced?(first?0:1):span(t,2.93,.80);
 const ox=actor('KilnOx',mix(room.x-.64+.589*b.step,spot.x,settle),
  mix(room.y-4.683-1.39*b.step,spot.y,settle),t,0,1);
 const look=direction(ox,q);
 ox.a=look+wrap(direction(ox,p)-look)*mix(.94*b.gaze,1,settle)+.098*b.shake*(1-settle);
 Object.assign(ox,{delta:true,book:2,posture:'ox',flank:1,phase:1,phaseTime:0,flueAct:{...b,mouth:q},walk:b.step*7.61+settle*1.48,speedNow:reduced?0:.71*span(t,.2,.5)*(1-span(t,1.115,.55))+.68*Math.sin(Math.PI*settle)});
 const handoff=first?0:reduced?1:span(t,2.73,1.01);
 const attention=direction(p,ox);
 Object.assign(subject,{x:p.x,y:p.y,a:attention+wrap((p.a??attention)-attention)*handoff,pose:'idle'});
 const n=portrait?1.08:1;
 const shot=first?frame(room.x+.916,room.y-7.29,1.268,(8.48+.388*b.bow)*n,1.921,.442,true):
   frame(mix(q.x,p.x,.407),mix(q.y,p.y,.46),.718,(14.94+2.04*b.fall)*n,1.517,.601,false);
 // Keep the bowl's drop in the close shot. On its tail, return to the
 // real arena frame before control returns, rather than blending after it.
 if(handoff>0){
  const live=flueFrame(room,p,spot,ratio),touch=view.touch;
  const z=live.z+(touch?(portrait?1.853:.094):-.381);
  const w=live.w*(touch&&!portrait?1.031:1)*(view.zoom||1);
  Object.assign(shot,{x:mix(shot.x,live.x,handoff),z:mix(shot.z,z,handoff),
   y:mix(shot.y,.675+(p.floor||0),handoff),w:mix(shot.w,w,handoff),
   theta:mix(shot.theta,0,handoff),phi:mix(shot.phi,live.phi,handoff)});
 }
 shot.actors.push(ox);shot.flueAct={...b,mouth:q};
 return shot;
}
