// This is a mechanical skill envelope, not a player win-rate prediction.
import {ledger} from './ebb-rhythm.mjs';
import {writeFileSync} from 'node:fs';
const modes={
  short:{above:false,slots:[0,1,3,5],order:[2,4,5,1],collect:false,ending:'letgo'},
  roads:{above:false},
  collected:{above:true,evade:false},
  skilled:{above:true},
  noArt:{above:false,style:'plain'},
  repeat:{above:true,style:'hold'}
};
if(process.argv[4]==='coast'){
  for(const [key,opt] of Object.entries(modes))if(key!=='short')opt.rim=true;
  modes.unassisted={above:true,rim:true,rimSlots:[0,3,2],collect:false,ending:'remember'};
}
const pack={};
for(const seed of (process.argv[3]||'214').split(',').map(Number)){
  for(const [mode,spec] of Object.entries(modes)){
    const run=ledger({retries:0,seed,...spec});
    const rows=run.bouts||[],total=f=>rows.reduce((a,r)=>a+f(r),0);
    const rate=(rows,key)=>Math.round(100*rows.reduce((v,q)=>v+q[key],0)/rows.reduce((v,q)=>v+q.time,0));
    const duels=Object.keys(run.boss).map(q=>run.stats['undertow'+q]),last=run.stats.undertowDryHeart;
    const result={seed,mode,spec,clear:!run.error,stopped:run.error,won:total(q=>+q.won),hurt:total(q=>q.hurt),
      elapsed:+total(q=>q.duration).toFixed(2),guards:total(q=>q.guards),peak:Math.max(...rows.map(q=>q.hurt)),
      uptime:rate(duels,'blink'),interrupted:rate(duels,'stuck'),shield:rate(duels,'shielded'),
      last:last&&{duration:+last.played.toFixed(2),blink:rate([last],'blink'),stunned:rate([last],'stuck'),
        cues:last.memo,active:Object.values(last.marks).reduce((a,q)=>a+q,0)},rows};
    console.log([mode,seed,result.won,result.hurt,result.uptime,result.interrupted,result.shield,result.elapsed,result.last?.cues?.length||0,run.error?.split(' ')[1]||'ok'].join(' '));
    pack[seed+'-'+mode]=result;
  }
  if(process.argv[2])writeFileSync('work/'+process.argv[2]+'.json',JSON.stringify(pack,null,2));
}
