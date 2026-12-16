import {passage} from './ebb-pilot.mjs';
import {bankPreview} from '../src/game/ebb/bank-cues.js';
import {writeFileSync} from 'node:fs';

const report={};
for(const seed of [214,328,533]){
  const stats={};
  const route=passage({seed,order:[1,2,5],slots:[0,1,2,3,4,5],rim:true,finish:false,collect:false,prepareReturn:true,debug:true,
    snap:['Spin-start','Sight-start','Frit-start','Dewfall-start','returnedBench'],failed:(k,data)=>writeFileSync(process.argv[2]+'/19-bad-'+seed+'.json',JSON.stringify([k,data])),
    inspect(s){
      const b=s.fight,d=b?.inkSet,k=d?.bank;
      if(!d||!['Spin','Sight','Frit','Dewfall'].includes(s.id))return;
      const q=stats[s.id]??={peak:0,actors:{},phases:[],t:0};
      q.peak=Math.max(q.peak,s.enemies.filter(e=>e.hp>0).length);
      for(const e of s.enemies)q.actors[e.paperRole]=e.model;
      const cue=bankPreview(s);
      const phase=JSON.stringify([d.next,k?.calls||0,k?.finished||0,k?.broken||0,k?.borrowed||0,!!k?.opening,cue?.kind||null]);
      if(q.key!==phase){q.phases.push([+b.timer.toFixed(2),phase]);q.key=phase;}
      q.t=b.timer;
    }});
  report[seed]={stats,error:route.error?.stack,rooms:route.j.s.id,bouts:route.bouts.filter(b=>['Spin','Sight','Frit','Dewfall'].includes(b.id))};
  if(seed===214)for(const [key,value] of route.images)writeFileSync(process.argv[2]+'/19-'+key+'.json',JSON.stringify(value));
}
writeFileSync(process.argv[2]+'/19-scout.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(Object.entries(report).map(([seed,r])=>({
 seed,area:r.rooms,err:r.error,bouts:r.bouts,casting:Object.fromEntries(Object.entries(r.stats).map(([k,o])=>[k,[o.peak,o.phases.map(p=>p[1])]])),
})),null,2));
if(Object.values(report).some(q=>q.error))process.exitCode=1;
