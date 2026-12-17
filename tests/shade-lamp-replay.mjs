import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writeFileSync } from 'node:fs';
import { passage } from './ebb-pilot.mjs';
import { Crossing } from '../src/game/ebb/crossing.js';
import { checkpoint,validCheckpoint } from '../src/game/tide/record.js';
import { shadeReach,shadeBeams,shadeContains } from '../src/game/ebb/shade-lamp.js';
import { dist,direction,lineFree,pathAround,ahead,local,cos,sin,PI } from '../src/game/land.js';

const shape={seed:214,order:[1],slots:[0,1,2,3,4,5],rim:true,finish:false,collect:false,stop:'Wings-start',snap:['Wings-start']};
export const startShade=()=>passage(shape).images[0][1];
const press=(j,t,k)=>{t.push(k);j.press(k);};
const wait=(j,t,cmd)=>{
 t.push(cmd);const [n,x,y,q=0]=cmd;
 for(let i=0;i<n;i++)j.step({x,y,light:!!(q&1),heavy:!!(q&2),guard:!!(q&4)});
 j.s.notes.length=0;
};
function enter(save,tape){
 assert.ok(validCheckpoint(save));
 const j=new Crossing(save.state.seed,structuredClone(save));j.resume();
 if(j.s.panel?.type==='wake')press(j,tape,'accept');
 if(j.s.countdown)wait(j,tape,[j.s.countdown,0,0,0]);
 return j;
}
function motion(j,tape,z,n=4,mask=0){
 const s=j.s,p=s.p,q=lineFree(s.id,p,z,.41)?z:pathAround(s.id,p,z)[0]||z;
 const a=direction(p,q);
 wait(j,tape,dist(p,z)<.25?[n,0,0,mask]:[n,cos(a),sin(a),mask]);
}
const view=s=>({
 here:s.id,p:[s.p.x,s.p.y,s.p.hp,s.p.frost||0],clock:s.fight?.timer,rig:s.fight?.shadeRig?structuredClone(s.fight.shadeRig):null,
 enemies:s.enemies.filter(e=>e.hp).map(e=>[e.model,e.id,e.x,e.y,e.hp,e.stun,e.stagger,e.poise]),
 cloth:s.fight?.craftWork?{...s.fight.craftWork}:null,relief:s.fight?.craftRelief??null,coin:s.cash,
});
function orient(j,t,z){
 const a=direction(j.s.p,z);wait(j,t,[2,.597*cos(a),.597*sin(a),0]);return a;
}
function landBoth(saved,choice,turn){
 const tape=[],j=enter(saved,tape),s=j.s,q=s.fight.shadeRig,snaps=[];
 const beams=shadeBeams(s);
 if(!q||beams.length!==2)return null;
 for(const i of choice){
   for(let n=0;n<225&&dist(s.p,beams[i].handle)>.612&&s.p.hp>0;n++)motion(j,tape,beams[i].handle);
   if(s.p.hp<=0||shadeReach(s)?.i!==i)return null;
   if(turn&&q.mode[i]===0)press(j,tape,'interact');
   snaps.push({i,n:tape.length,at:view(s)});
   wait(j,tape,[79,0,0,0]);
 }
 return {j,tape,snaps};
}

export function findShade(save,allowLight=true){
 const ways=[[0],[1],[0,1],[1,0]],traces=[];
 for(const hands of ways)for(const approach of [.78,1.77,3.39,4.713])for(const attack of ['light','heavy']){
  const h=landBoth(save,hands,allowLight);if(!h)continue;
  const {j,tape,snaps}=h,s=j.s,b=s.fight,start=view(s),target=shadeBeams(s)[hands.at(-1)];
  let charging=false,until=0,ready=0,mark=0,previous=null,thread=null;
  for(let i=0;i<1450&&s.p.hp>18&&s.fight;i++){
    const q=s.fight.shadeRig,drift=s.enemies.find(e=>e.model==='Drifter'&&e.hp),p=s.p;
    if(!drift)break;
    if(b.craftWork&&!thread){thread={num:tape.length,seen:view(s),save:checkpoint(s)};}
    if((allowLight&&q.seams||!allowLight&&b.craftRelief&&!q.seams)&&thread){
      return {tape,snaps,thread,start,end:view(s),mark,hands,approach,attack};
    }
    if(b.craftRelief&&!q.seams&&allowLight)break;
    if(p.hp<49&&p.flasks&&!p.healCD&&!p.swing&&p.frost<2){press(j,tape,'heal');}
    if(drift.attack?.left<.16&&drift.attack.left>0&&p.steps&&!p.dashCD&&dist(drift,p)<3.1){press(j,tape,'dash');}
    if(charging){
      if(b.timer<until){wait(j,tape,[4,0,0,2]);continue;}
      charging=false;ready=b.timer+.52;
    }
    if(b.timer<ready||b.craftWork){wait(j,tape,[3,0,0,0]);continue;}
    const a=dist(p,drift),lamp=allowLight?shadeBeams(s)[target.i]:target;
    const closeIn=allowLight&&a>approach&&!shadeContains(s,lamp,drift);
    if(closeIn&&i%175<55){
      motion(j,tape,ahead(lamp.origin,lamp.angle,3.37),4);
      continue;
    }
    if(a>2.313){motion(j,tape,drift,4);continue;}
    if(p.lag||p.stun||p.swing){wait(j,tape,[3,0,0,0]);continue;}
    orient(j,tape,drift);press(j,tape,attack);mark++;
    if(attack==='heavy'){charging=true;until=b.timer+.63;}else ready=b.timer+.77;
    previous=view(s);
  }
  traces.push({hands,approach,attack,thread:!!thread,mark,at:view(s),previous});
 }
 const selectable=traces.filter(o=>o.thread);
 if(!selectable.length)throw Error('no living shade support '+JSON.stringify(traces.slice(0,3)));
 throw Error('no requested response '+JSON.stringify(selectable.slice(0,4).map(({hands,approach,at,mark,...rest})=>({hands,approach,at,mark}))));
}
export function recoverFromLight(saved){
 for(const a of [0,PI*.25,-PI*.25,-PI*.5,PI*.5,PI*.75,-PI*.75,PI]){
  const tape=[],j=enter(saved,tape),s=j.s,p=s.p,from=view(s),target=ahead(p,a,5.318);
  if(!lineFree(s.id,p,target,.49))continue;
  for(let i=0;i<182&&p.hp===from.p[2];i++)motion(j,tape,target,1);
  const after=view(s);
  if(after.p[2]===from.p[2]&&after.rig.seams===1&&dist(p,{x:from.p[0],y:from.p[1]})>3.9)
    return {tape,from,after};
 }
 return null;
}

export function sameThread(saved,lamp){
 const s=()=>{const j=new Crossing(saved.state.seed,structuredClone(saved));j.resume();return j;};
 const dark=s(),bright=s(),spliced=[],opened=[],waitTape=[];
 let beforeDark,beforeLight;
 const input=(j,t,x)=>typeof x==='string'?press(j,t,x):wait(j,t,x);
 for(const [i,k] of lamp.tape.entries()){
   if(k!=='interact')input(dark,spliced,k);
   input(bright,opened,k);
   if(i+1===lamp.thread.num){beforeDark=view(dark.s);beforeLight=view(bright.s);}
 }
 assert.ok(beforeDark?.cloth&&beforeLight?.cloth);
 assert.equal(beforeDark.cloth.owner,beforeLight.cloth.owner);
 assert.equal(beforeDark.cloth.peer,beforeLight.cloth.peer);
 assert.deepEqual(beforeDark.p,beforeLight.p);
 assert.deepEqual(beforeDark.enemies,beforeLight.enemies);
 assert.equal(dark.s.fight.shadeRig.seams,0);
 assert.equal(bright.s.fight.shadeRig.seams,1);
 const midDark=checkpoint(dark.s),midLight=checkpoint(bright.s);
 for(let i=0;i<160&&(!dark.s.fight.craftRelief||dark.s.fight.shadeRig.tow);i++){
   const cmd=[1,0,0,0];waitTape.push(cmd);input(dark,[],cmd);input(bright,[],cmd);
 }
 assert.ok(dark.s.fight.craftRelief);
 const endDark=view(dark.s),endLight=view(bright.s);
 const peer=beforeDark.cloth.peer;
 const darkPose=endDark.enemies.find(e=>e[1]===peer),lightPose=endLight.enemies.find(e=>e[1]===peer);
 assert.ok(darkPose&&lightPose&&darkPose[4]===lightPose[4]);
 assert.ok(endDark.rig.pulls===1&&endDark.rig.travel>.63&&endLight.rig.pulls===0&&endLight.rig.travel===0,
   JSON.stringify({dark:endDark.rig,light:endLight.rig,darkPose,lightPose}));
 return {beforeDark,beforeLight,midDark,midLight,endDark,endLight,waitTape,dark:spliced,light:opened};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const out=resolve(process.argv[2]),saved=startShade();
 const unlit=findShade(saved,false),lit=findShade(saved,true);
 const exact=sameThread(saved,lit);
 const recovery=recoverFromLight(exact.midLight);
 assert.ok(recovery,'there is at least one real step-out after breaking the thread');
 const proof={unlit,lit,exact,recovery};
 writeFileSync(resolve(out,'51-wings-start.json'),JSON.stringify(saved));
 writeFileSync(resolve(out,'51-turned-thread.json'),JSON.stringify(lit.thread.save));
 writeFileSync(resolve(out,'51-after-light-cut.json'),JSON.stringify(exact.midLight));
 writeFileSync(resolve(out,'51-unturned-same-thread.json'),JSON.stringify(exact.midDark));
 writeFileSync(resolve(out,'51-shade-actions.json'),JSON.stringify(proof));
 console.log(JSON.stringify({lit:[lit.start.p,lit.end.p,lit.end.rig,lit.thread.num,lit.tape.length],unlit:[unlit.start.p,unlit.end.p,unlit.end.rig,unlit.thread.num,unlit.tape.length],same:[exact.endLight.rig,exact.endDark.rig,exact.beforeLight.p]}));
}
