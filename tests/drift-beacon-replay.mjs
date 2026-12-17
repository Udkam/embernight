import { readFileSync,writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { Crossing } from '../src/game/ebb/crossing.js';
import { checkpoint,validCheckpoint } from '../src/game/tide/record.js';
import { driftBeacon } from '../src/game/ebb/drift-guide.js';
import { driftHeight } from '../src/game/ebb/drift.js';
import { dist,direction,cos,sin,pathAround } from '../src/game/land.js';

function inspected(source){
 assert.ok(validCheckpoint(source));const j=new Crossing(source.state.seed,structuredClone(source));j.resume();return j;
}
const keys=(j,c)=>{
 if(typeof c==='string'){j.press(c);return;}
 const [n,x,y,mask=0]=c;
 for(let k=0;k<n;k++)j.step({x,y,light:!!(mask&1),heavy:!!(mask&2),guard:!!(mask&4)});
 j.s.notes.length=0;
};
const observation=s=>[+(s.fight?.timer||0).toFixed(4),s.p.x,s.p.y,s.p.hp,s.enemies.find(e=>e.model==='BackCityTurtle')?.hp,
 s.fight?.drift?.steps,s.fight?.drift?.cords,s.fight?.drift?.roll,s.fight?.drift?.floodMark];

export function sampleRoutes(arch,start){
 return arch.map(row=>{
   const j=inspected(start),options=[];
   for(const [i,key] of row.tape.entries()){
     keys(j,key);
     const target=driftBeacon(j.s);
     if(target?.kind==='rope'&&target.d>5)options.push({after:i+1,target,...{pose:observation(j.s)}});
   }
   const thin=options.filter((_,i)=>i%7===0);
   for(const val of options.sort((a,b)=>b.target.d-a.target.d).slice(0,5))
      if(!thin.some(x=>x.after===val.after))thin.unshift(val);
   assert.ok(thin.length>1);
   return {i:row.i,choices:thin,tape:row.tape,report:row.report,end:observation(j.s)};
 });
}
function seek(j,z,n,log){
 const p=j.s.p,a=direction(p,pathAround(j.s.id,p,z)[0]||z);
 const move=dist(p,z)>.27?[n,cos(a),sin(a),0]:[n,0,0,0];log.push(move);keys(j,move);
}
export function dryRun(source){
 const attempt=(saved,go)=>{
   const j=inspected(saved),s=j.s,tape=[];
   if(s.panel?.type==='wake'){tape.push('accept');keys(j,'accept');}
   if(s.countdown){tape.push([s.countdown,0,0,0]);keys(j,tape.at(-1));}
   const start=observation(s),z=driftBeacon(s)?.z,old=s.fight.drift.steps;
   if(!z||!s.fight.drift.floodMark)return null;
   for(let i=0;i<280&&s.fight.drift.steps===old&&s.p.hp>0;i++){
     if(go)seek(j,z,1,tape);else{tape.push([1,0,0,0]);keys(j,tape.at(-1));}
   }
   return {tape,start,end:observation(s),height:driftHeight(s,s.p),target:z};
 };
 const j=inspected(source),s=j.s,trace=[];
 if(s.panel?.type==='wake'){trace.push('accept');keys(j,'accept');}
 if(s.countdown){trace.push([s.countdown,0,0,0]);keys(j,trace.at(-1));}
 for(let i=0;i<1160&&s.fight&&s.p.hp>26;i++){
   const q=s.fight.drift,look=driftBeacon(s);
   if(look?.kind==='roof'&&look.d<5.8&&q.water>.34&&q.floodMark>.75){
     const ready=checkpoint(s),stay=attempt(ready,false),moved=attempt(ready,true);
     if(stay&&moved&&stay.end[3]===stay.start[3]-23&&moved.end[3]===moved.start[3]&&
         stay.end[5]===stay.start[5]+1&&moved.end[5]===moved.start[5]+1&&moved.end[4]===moved.start[4]){
       return {ready,trace,look,moved,stay};
     }
   }
   const x=(i%280<140?336.439:338.717)-.312*Math.cos(i*.042);
   const y=i%440<230?190.137:185.786;
   const e=s.enemies.find(x=>x.hp>0),p=s.p;
   if(e.attack&&e.attack.left<.188&&e.attack.left>0&&p.steps&&!p.dashCD&&dist(e,p)<4.56){trace.push('dash');keys(j,'dash');}
   if(p.hp<52&&p.flasks&&!p.healCD&&!p.swing){trace.push('heal');keys(j,'heal');}
   seek(j,{x,y},2,trace);
 }
 throw Error('no genuine crest comparison '+JSON.stringify(observation(s)));
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const out=resolve(process.argv[2]),get=k=>JSON.parse(readFileSync(resolve(out,k+'.json'),'utf8'));
 const cables=sampleRoutes(get('43-weighted-routes'),get('20-DriftDeck-start'));
 const {ready,...flood}=dryRun(get('43-Roof-Flood-Native'));
 writeFileSync(resolve(out,'49-real-flood.json'),JSON.stringify(ready));
 writeFileSync(resolve(out,'49-beacon-actions.json'),JSON.stringify({cables,flood}));
 console.log(JSON.stringify({wires:cables.map(q=>({i:q.i,n:q.choices.length,max:q.choices[0],end:q.end})),from:flood.moved.start,dry:flood.moved.end,wet:flood.stay.end}));
}
