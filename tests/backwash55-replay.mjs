// True ordinary input takes and delivers the optional letter. No synthetic checkpoints.
import a from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {voyage} from './tidal-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {areas,inside,pathAround,dist,direction,tideLand,lineFree} from '../src/game/land.js';
import {trace} from '../src/game/tide/survey.js';
import {signals} from '../src/game/tide/story.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {washer,receiver,tether,washTicks,backwash,letterMemo,paperSite} from '../src/game/tide/backwash.js';
import {indexRows} from '../src/game/tide/chronicle.js';

export function backwashRun(stopNatural='ReedHall-open'){
 const route=voyage({journey:Crossing,seed:214,route:'turn',letter:true,chime:true,bell:true,
    style:'arc',outings:['Pharmacy','Sluices','Opera','Falls','Scribe','Bamboo','ReedHall'],stop:stopNatural});
 const base=checkpoint(route.j.s);
 const j=new Crossing(base.state.seed,base,{},{});j.resume();
 const s=j.s,tape=[],marks={},stops={};
 function key(k){tape.push(k);j.press(k);}
 function step(n,x=0,y=0){
   tape.push([n,x,y,0]);
   for(let k=0;k<n;k++)j.step({x,y});
 }
 function save(k){
   a.ok(s.run&&!s.cut&&!s.fight&&s.p.hp>0);
   const cp=checkpoint(s);a.ok(validCheckpoint(cp),k);
   marks[k]=tape.length;stops[k]=cp;
 }
 function steer(q){
   const angle=direction(s.p,q),n=dist(s.p,q);
   step(Math.max(1,Math.min(14,Math.round(n*13.5))),Math.cos(angle),Math.sin(angle));
 }
 function reach(id,q,near=.49){
   let last=s.p.x+s.p.y;
   for(let i=0;i<350;i++){
     a.ok(!s.fight&&!s.cut&&!s.panel,'safe road '+id+' from '+s.id);
     if(s.id===id&&dist(s.p,q)<near){step(3);return;}
     const target=s.id===id&&inside(areas[id],q)?pathAround(id,s.p,q,true)[0]||q:trace(s.p,id)[0];
     a.ok(target,'known traversable way to '+id+' from '+s.id);
     steer(target);
     if(i%25===24){const metric=s.p.x+s.p.y;a.ok(Math.abs(metric-last)>.035,'held at '+s.id+' '+[s.p.x,s.p.y]);last=metric;}
   }
   throw Error('no route to '+id+' from '+s.id+' '+[s.p.x,s.p.y]);
 }
 if(stopNatural==='Falls-open'){
   a.equal(s.id,'Falls');a.ok(!paperSite(s,s.id));
   reach('Falls',washer);key('interact');a.equal(backwash(s),null);return {base,stops,tape,marks};
 }
 a.equal(s.id,'ReedHall');a.ok(s.tide.city.granted.includes('west'));
 a.equal(backwash(s),null);a.ok(!letterMemo(s));
 const economy=()=>JSON.stringify([s.stats.kills,s.stats.coins,s.cash,s.p.hp,s.p.maxHp,s.p.flasks,s.tide.city.granted,s.tide.city.visited,s.tide.arc.decisions]);
 const saved=economy();
 a.ok(tideLand.support({...washer},.45,s.p,null)&&tideLand.support({...receiver},.45,s.p,null)&&tideLand.support({...tether},.45,s.p,null));
 a.ok(lineFree('Falls',washer,receiver,.31,true));
 reach('Falls',washer);save('washer');
 a.equal(signals(s)?.id,'backwash');
 key('interact');save('wet');a.ok(backwash(s).wet>0&&!backwash(s).read&&!letterMemo(s));
 step(66);save('rising');a.ok(s.now-backwash(s).wet<washTicks);
 reach('Falls',receiver);
 if(!signals(s))step(171);
 a.equal(signals(s)?.id,'backwash');save('receiver');
 key('interact');save('read');a.ok(backwash(s).read>=backwash(s).wet+washTicks-1e-5&&!letterMemo(s));
 const atRead=backwash(s).read;
 key('interact');step(10);a.equal(backwash(s).read,atRead);
 reach('ReedHall',tether);save('tie');
 a.equal(signals(s)?.id,'backwash');
 key('interact');save('sent');a.ok(backwash(s).sent>=backwash(s).read&&letterMemo(s));
 a.ok(indexRows(s,'story').some(x=>x[0]==='backwashLetter'));
 const sent=backwash(s).sent;
 key('interact');step(251);save('drop');a.equal(backwash(s).sent,sent);a.equal(economy(),saved);
 const restored=new Crossing(base.state.seed,stops.rising,{},{});restored.resume();
 a.equal(restored.s.now,stops.rising.state.now);a.deepEqual(backwash(restored.s),backwash(stops.rising.state));
 return {base,stops,tape,marks};
}

if(process.argv[2]){
 const x=backwashRun();
 const root=process.argv[2];
 for(const [k,cp] of Object.entries(x.stops))writeFileSync(root+'/55-'+k+'.json',JSON.stringify(cp));
 writeFileSync(root+'/55-backwash-tape.json',JSON.stringify({tape:x.tape,marks:x.marks}));
 writeFileSync(root+'/55-compatible-upper.json',JSON.stringify(x.base));
 console.log(x.tape.length,JSON.stringify(x.marks));
}
