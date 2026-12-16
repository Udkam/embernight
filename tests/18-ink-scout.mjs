import { passage } from './ebb-pilot.mjs';
import { checkpoint, validCheckpoint } from '../src/game/tide/record.js';
import { inkResidue } from '../src/game/ebb/ink-borrow.js';
import { squadWitness } from '../src/game/ebb/squad.js';
import { fanCue } from '../src/game/ebb/ink-formation.js';
import {writeFileSync} from 'node:fs';
const report={};
for(const seed of [214,328,533]){
  const actual={};
  const v=passage({seed,order:[0],slots:[0,1,2,3,4,5],finish:false,prepareReturn:true,collect:false,
    debug:true,failed:(phase,q)=>writeFileSync(process.argv[2]+'/18-bad-'+seed+'.json',JSON.stringify([phase,q])),
    snap:['Washbank-start','Album-start','Landscape-start','Landscape-field','returnedBench'],
    inspect(s){
      const b=s.fight,f=b.inkSet,k=b.inkArt;
      if(!f&&!b.brushFerry)return;
      const row=actual[s.id]??={models:{},stages:[],time:0,visits:0};
      row.visits++;row.time=b.timer;
      if(f){
        const pair=squadWitness(s),fan=fanCue(s),left=inkResidue(s);
        row.max=Math.max(row.max||0,s.enemies.filter(e=>e.hp>0).length);
        for(const e of s.enemies)row.models[e.paperRole]=e.model;
        const set=JSON.stringify([f.next,diff(pair),!!fan?.locked,f.flaps,k?.left||0,k?.used||0,!!left]);
        if(set!==row.mark){row.mark=set;row.stages.push({at:+b.timer.toFixed(2),roster:[...s.enemies.filter(e=>e.hp>0)].map(e=>[e.paperRole,e.hp,e.gather]),flag:set});}
      }
      if(k)row.art=k;
    }});
  report[seed]={actual,error:v.error?.stack,pass:v.bouts?.filter(b=>['Washbank','Album','Landscape'].includes(b.id)),length:v.tape.length,where:v.j.s.id};
  for(const [key,data] of v.images||[])if(seed===214)writeFileSync(process.argv[2]+'/18-'+key+'.json',JSON.stringify(data));
}
console.log(JSON.stringify(report,null,2));
writeFileSync(process.argv[2]+'/18-scout.json',JSON.stringify(report,null,2));
if(Object.values(report).some(q=>q.error))process.exitCode=1;
function diff(q){return !!q;}