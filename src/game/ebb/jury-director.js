import {areas,clamp,direction,mix,wrap} from '../land.js';

export const juryRoom='Judges',juryArrival='juryArrival',juryKey='undertow'+juryRoom;
export const jurySpawnSpot=o=>({x:o.x,y:o.y-6.61});
// Exact surveyed collision stanchions: the lamps have geometry already
// occupying these two positions, so this scene adds no invisible wall.
export const juryLights=[[-6.54,-4.6],[6.54,-4.6]];
export const juryRows=[
 [juryRoom,1.43,'',''],
 [juryRoom,2.24,'影子不在面具里。往灯背后走。','判影关'],
];
export const juryCues=[[.43,'pipe',.31,.64],[1.48,'plate',.39,.91],[2.46,'pipe',.28,.61]];
const allowed=s=>s.id===juryRoom&&s.tide?.chronicle?.modern&&!s.fight&&!s.death&&
 !s.done[juryRoom]&&!s.tide.arc?.attempts?.[juryKey];
export const canShowJury=s=>!!(allowed(s)&&!s.cut&&!s.heard[juryArrival]);
export const validJury=s=>s.cut?.name!==juryArrival||!!(allowed(s)&&s.heard[juryArrival]===true);
export function tribunalBeat(s,reduced=false){
 const staged=s.cut?.name===juryArrival,t=staged?s.cut.elapsed:0;
 const settle=u=>{const d=clamp(u);return d*d*(3-2*d);};
 if(staged){
  const lift=reduced?(s.cut.index?1:0):settle((t-2.52)/.49);
  const entrance=reduced?(s.cut.index?1:0):settle((t-2.68)/.83);
  return {lamp:0,light:(reduced?.87:settle((t-.31)/.69))*(1-lift),pull:reduced?(s.cut.index?.94:0):settle((t-1.4)/.87),
   witness:reduced?.99:settle((t-2.21)/.56),lift,entrance,projection:true};
 }
 const z=s.id===juryRoom&&s.fight?.strokes?.find(q=>q.kind==='judgment'&&!q.cut&&!q.hit&&q.t<q.wind+.14);
 if(z)return {lamp:z.juryLamp??(Math.cos(z.a)>0?1:0),light:.68+.32*clamp(z.t/z.wind),pull:0,witness:0,projection:false,stageLight:z.juryLamp!=null,activeLine:z.juryLamp!=null?z:null};
 return {lamp:0,light:s.done[juryRoom]?.33:.14,pull:0,witness:0,projection:false};
}
export function juryArrivalFrame(s,frame,subject,actor,reduced,portrait){
 const o=areas[juryRoom],p=s.p,t=s.cut.elapsed,q=tribunalBeat(s,reduced),first=s.cut.index===0;
 const [lx,ly]=juryLights[0],light={x:o.x+lx,y:o.y+ly},spot=jurySpawnSpot(o);
 const remain=1-q.entrance;
 // The mask stays on the cloth. A separate, real-bodied performer becomes
 // visible behind the lift and steps onto the unchanged battle foothold.
 const judge=actor('ShadowCourt',spot.x+.60*remain,spot.y-1.75*remain,t,0,1);
 const turn=direction(judge,p),startTurn=direction({x:spot.x+.60,y:spot.y-1.75},spot);
 Object.assign(judge,{delta:true,book:1,posture:'judge',a:turn+wrap(startTurn-turn)*remain,flank:1,phase:1,phaseTime:0,speedNow:Math.sin(Math.PI*q.entrance)*2.5,walk:q.entrance*3.7});
 const paperActor={x:o.x-1.68+3.47*q.pull,y:o.y-5.62};
 Object.assign(subject,{x:p.x,y:p.y,a:direction(p,{
  x:mix(paperActor.x,judge.x,q.lift),y:mix(paperActor.y,judge.y,q.lift)})});
 const f=first?frame(mix(light.x,o.x-2.97,.45)+.61,light.y-.81,1.42,portrait?14.94:14.48,-.25,.64,true):
   frame(mix(light.x,p.x,.55)+.34*q.pull,mix(judge.y,p.y,.34)-.19,1.12,portrait?22.74:20.03,-.17,.815,false);
 if(!first&&q.lift>.16)f.actors.push(judge);
 f.juryTheatre=q;
 return f;
}
