import {ahead,clamp,areas} from '../land.js';
import {shotBlocked} from '../contact.js';

const fire=[1,.566,.181],cream=[1,.945,.756],brass=[.89,.412,.147];
const at=(p,z)=>({x:p.x,y:p.y,z});
export function arcadeCast(e,a){
 return (e.model==='Prism'&&a?.id==='scatterLight')||(e.model==='Lens'&&a?.id==='glassLine');
}

export function quills(e,a,spec){
 // Use shotFan's initial position and angular spacing. Only show a short
 // piece of the impending shot. A projectile, unlike the ground print,
 // cannot travel through one of the two spools.
 const list=[];
 for(let i=0;i<spec.shots;i++){
  const dir=a.a+(i-(spec.shots-1)*.5)*spec.angle;
  const spawn={...ahead(e,dir,e.r*.591),r:.236};
  if(shotBlocked(areas.Arcade,spawn))continue;
  let d=1.611;
  while(d>.18&&shotBlocked(areas.Arcade,spawn,ahead(spawn,dir,d)))d-=.212;
  if(d>.18)list.push({spawn,dir,d});
 }
 return list;
}

export function raiseQuills({e,a,spec,tip,pose},stroke,glow){
 if(a.stage!=='wind')return;
 const progress=clamp((pose.u-.056)*1.22);
 if(!progress)return;
 for(const {spawn,dir,d} of quills(e,a,spec)){
  const toe=at(spawn,.891),reach=d*(.29+.71*progress);
  const front=at(ahead(spawn,dir,reach),.891);
  const heel=at(ahead(spawn,dir,Math.max(0,reach-.511)),.891);
  if(tip)stroke(tip,toe,.018,brass,.5*progress,.14*progress);
  stroke(toe,heel,.022,fire,.24*progress,.56*progress);
  stroke(heel,front,a.locked?.071:.048,a.locked?cream:fire,.92*progress,progress,.012);
  if(a.locked)glow(front,front.z,.164,cream,.69);
 }
}

// Leave returned shots to the game's friendly treatment. A hostile needle
// only opens its pair of barbs during the real, unobstructed parry cue.
export function flyingQuill(q,stroke,glow,spill){
 const mid=at(q,.891),r=q.r;
 const tip=at(ahead(q,q.a,r*1.04),.891);
 const tail=at(ahead(q,q.a,r*-2.29),.891);
 const c=q.cue?cream:fire;
 const width=r*(q.cue?.531:.397);
 stroke(tail,mid,r*.086,brass,.19,.79,width);
 stroke(mid,tip,width,c,q.cue?.96:.69,.91,r*.043);
 if(q.cue)for(const side of [-1,1]){
  const wing=at(ahead(ahead(q,q.a,-r*1.431),q.a+Math.PI/2,r*side*1.744),.891);
  stroke(wing,mid,.062,cream,.96,.59,.017);
 }
 spill(q,r*1.98,c,q.cue?.36:.117);
 glow(mid,.891,r*(q.cue?1.78:1.27),c,q.cue?.69:.328);
}
