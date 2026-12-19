import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {table} from '../src/game/ebb/workshops.js';
import {inlay} from '../src/game/ebb/marquetry.js';
import {creeks,islands,roadAllowed,crossings} from '../src/game/ebb/delta.js';

function art(s){
 const rows=[];
 const d=new Proxy({},{get(_,op){
  return (...args)=>rows.push([op,...args]);
 }});
 inlay(d,s,(p,h)=>[p.x,p.y,h]);
 return rows;
}

test('either real mirror seat leaves the same fixed world portrait, never a new interaction or a key on its own',()=>{
 const start=passage({seed:214,order:[1],rim:true,slots:[0,1,2,3,4,5],rimSlots:[0],
  collect:false,finish:false,snap:['GlassShed-won'],stop:'GlassShed-won'});
 const cp=start.images.find(q=>q[0]==='GlassShed-won')[1],after=[];
 assert.ok(validCheckpoint(cp));
 for(const candidate of [0,1,2]){
  const run=passage({fromCheckpoint:cp,collect:false,finish:false,sideTrip({s,walk,roam,battle,menu,command,wait}){
   const go=id=>roam(id,[creeks[s.id].find(q=>q.to===id)]);
   const at=key=>table(s)?.docks.find(q=>q.k===key),back=crossings.DoubledSilver;
   go('Lightwell');
   const wrong=candidate===2?2:1;
   walk(at(wrong),.58);command('interact');
   assert.equal(table(s).v,0);assert.ok(!s.done.Lightwell&&!s.panel);
   assert.equal(art(s).filter(q=>q[0]==='rect').length,2);
   assert.ok(!roadAllowed(s,back));
   if(candidate){
    const pos=at(candidate);
    walk(at(0),.59);
    for(let i=0;i<3;i++){command('interact');wait(5);}
    assert.equal(table(s).v,3);
    const cash=s.cash;
    walk(pos,.59);command('interact');
    assert.equal(s.panel?.title,'同照');
    assert.ok(s.done.Lightwell&&!table(s));
    assert.equal(s.cash,cash);
    assert.ok(!roadAllowed(s,back),'the portrait cannot unlock the bridge before the real fight');
    const expect=art(s);
    assert.deepEqual(expect.map(q=>q[0]),['shape','shape','segment','segment','shape','shape','segment','segment']);
    const room=islands.Lightwell;
    for(const [row,seat] of [[expect[0],[-5.18,-1.41]],[expect[4],[1.41,5.18]]]){
     for(const [x,y,h] of row[1]){
      assert.ok(Math.hypot(x-room.x-seat[0],y-room.y-seat[1])<1);
      assert.equal(h,.081);
     }
    }
    menu('resume');wait(90);
    assert.ok(!s.panel);
    assert.deepEqual(art(s),expect);
    const saved=checkpoint(s);assert.ok(validCheckpoint(saved));
    assert.ok(!saved.state.tide.arc.inlays?.Lightwell&&!saved.state.tide.arc.tries?.Lightwell);
    const j=new Crossing(saved.state.seed,saved,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');
    for(let i=0;i<520&&j.s.countdown;i++)j.step({});
    assert.deepEqual(art(j.s),expect,'only the existing finished flag supplies the portrait at reload');
    after.push(expect);
   }
   go('Manyfaces');battle('Manyfaces');
   assert.equal(s.tide.ledger.undertowManyfaces,'won');
   assert.equal(s.cash,386);
   assert.equal(roadAllowed(s,back),!!candidate);
   assert.equal(art(s).length,0);
   go('Lightwell');
   if(candidate)assert.deepEqual(art(s),after.at(-1));
   else assert.equal(art(s).filter(q=>q[0]==='rect').length,2);
   go('GlassShed');
   assert.ok(validCheckpoint(checkpoint(s)));
   assert.equal(s.cash,386);
  }});
  assert.equal(run.j.s.id,'GlassShed');
 }
 assert.deepEqual(after[0],after[1]);
});
