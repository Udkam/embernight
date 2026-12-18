import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {creeks,crossings,keyhole,roadAllowed,islands} from '../src/game/ebb/delta.js';
import {deepGuide,letter,deepSignal} from '../src/game/ebb/passage.js';
import {postSortingWay} from '../src/game/ebb/ink-waterways.js';
import {tideLand,inside,areas,dist,direction,nearestSafe} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const opts={skip:!process.env.EAVES_FIXTURE};
const load=n=>JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/'+n,'utf8').replace(/^\uFEFF/,''));
const rim=[[410.665,-108.109],[417.035,-108.109]];
function next(s,to){
 const q=deepGuide(s);
 assert.equal(q.road,postSortingWay);assert.equal(q.to,to);
 assert.ok(dist(s.p,q.pos)>.21&&dist(s.p,q.pos)<.83);
 const p={...q.pos};assert.ok(tideLand.support(p,s.p.r,s.p));
 assert.ok(Math.abs(p.floor-q.pos.floor)<.012);
 return q.pos;
}
function pin(command,to){
 command('map');command('loc/'+to);command('accept');command('pause');
}
for(const [from,to] of [['Posthouse','Cutcloud'],['Cutcloud','Posthouse']]){
 test('from either side of the sorting floor, the real '+from+' map pin follows supported steps to '+to+' and survives resuming',opts,()=>{
   const sides=[];
   for(const [x,y] of rim){
     const cp=load('285-old-mid-from-'+from+'.json');assert.ok(validCheckpoint(cp));
     let rest,note;
     passage({fromCheckpoint:cp,sideTrip({s,walk,command}){
       walk({x,y},.27);pin(command,to);
       assert.ok(!s.panel);assert.equal(s.pin,to);
       note=next(s,to);rest=checkpoint(s);assert.ok(validCheckpoint(rest));
     }});
     passage({fromCheckpoint:rest,sideTrip({s,wait}){
       assert.deepEqual(next(s,to),note);
       let last=s.p.floor,steps=0;
       for(;steps<470;steps++){
         if(s.id===to&&inside(areas[to],s.p,.377)&&Math.abs(s.p.floor)<.015)break;
         const q=deepGuide(s);
         assert.equal(q.to,to);
         assert.ok(tideLand.support({...q.pos},s.p.r,s.p));
         const a=direction(s.p,q.pos);wait(1,{x:Math.cos(a),y:Math.sin(a)});
         assert.ok(Math.abs(s.p.floor-last)<.055);
         last=s.p.floor;
       }
       assert.ok(steps<470);
       assert.equal(s.id,to);assert.equal(s.p.floor,0);
       assert.ok(validCheckpoint(checkpoint(s)));
     }});
     sides.push(note);
   }
   assert.notDeepEqual(sides[0],sides[1]);
 });
}

test('the old unearned south door still redirects, without turning readership into delivery or unlocking the cinema',opts,()=>{
 const cp=load('143-archive-middle-0.json');assert.ok(validCheckpoint(cp));
 passage({fromCheckpoint:cp,collect:false,counterplay:true,sideTrip({s,battle,roam,walk,command,menu,wait}){
   function follow(to,skim){
     const from=s.id,{path}=creeks[from].find(z=>z.to===to);
     for(const [i,[x,y]] of path.points.entries()){
       walk(i===0||i===path.points.length-1?nearestSafe(i?to:from,{x,y},.59):{x,y},.45);
       if(skim&&i===1){
         walk({x:410.665,y:-108.109},.23);
         assert.ok(tideLand.support({...deepGuide(s).pos},s.p.r,s.p));
         walk({x,y},.33);
       }
     }
     walk(islands[to],1.64);assert.equal(s.id,to);
   }
   roam('KiteYard');battle('KiteYard');walk(islands.KiteYard,.94);
   command('interact');menu('mail/seek/airmail');
   follow('Posthouse');walk(islands.Posthouse,1.2);command('interact');
   assert.ok(keyhole(s,'Posthouse')&&!s.fight&&!s.cut);
   assert.equal(deepGuide(s).goal,'Cutcloud');
   follow('Cutcloud',true);battle('Cutcloud');
   follow('Posthouse',true);battle('Posthouse');
   const a=s.tide.arc,oldCash=s.cash;
   walk(letter('Posthouse'),.57);assert.equal(deepSignal(s)?.id,'letter');
   command('interact');menu('resume');wait(25);
   assert.ok(a.readings.includes('Posthouse')&&a.posts.airmail==null);
   follow('Cutcloud',true);follow('Posthouse',true);
   assert.equal(s.cash,oldCash);assert.equal(a.posts.airmail,undefined);
   assert.equal(roadAllowed(s,crossings.UnrolledCinema),false);
   assert.equal(roadAllowed(s,crossings.LetterReturn),false);
   assert.ok(validCheckpoint(checkpoint(s)));
 }});
});

test('a cleared manual return takes the quiet bank, while choosing the active bank still starts its real encounter',opts,()=>{
 const cp=load('287-new-Eaves-newly-lowered-Cutcloud.json');assert.ok(validCheckpoint(cp));
 assert.ok(cp.state.done.Posthouse&&cp.state.done.KiteYard&&cp.state.done.Eaves&&!cp.state.done.Cutcloud);
 for(const to of ['Eaves','Cutcloud'])passage({fromCheckpoint:cp,sideTrip({s,command,wait}){
   pin(command,to);
   assert.equal(s.pin,to);
   const guide=deepGuide(s),revisiting=to==='Eaves';
   assert.equal(guide.road,postSortingWay);
   assert.equal(guide.to,revisiting?'Posthouse':'Cutcloud');
   const seen=new Set([s.id]);
   let n=0;
   for(;n<1600&&!s.fight;n++){
     if(revisiting&&s.id===to&&dist(s.p,islands.Eaves)<5.7)break;
     const q=deepGuide(s)?.pos;assert.ok(q);
     const a=direction(s.p,q);wait(1,{x:Math.cos(a),y:Math.sin(a)});
     seen.add(s.id);
   }
   assert.ok(n<1600);
   assert.equal(s.id,to);
   if(revisiting){
     assert.ok(!s.fight&&!seen.has('Cutcloud'));
     assert.deepEqual([...seen],['Posthouse','KiteYard','Eaves']);
   }else assert.equal(s.fight?.key,'undertowCutcloud');
   assert.ok(!s.done.Cutcloud);
   assert.equal(s.cash,cp.state.cash);assert.equal(s.p.hp,cp.state.p.hp);
   assert.ok(validCheckpoint(checkpoint(s)));
 }});
});
