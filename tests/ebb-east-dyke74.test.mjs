import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {voyage} from './tidal-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {RiverJourney} from '../src/game/tide/river.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {sceneHint,indexRows} from '../src/game/tide/chronicle.js';
import {chapterInk} from '../src/game/tide/firstbell-stage.js';
import {eastDikePose,eastDikeMarks} from '../src/game/tide/east-dyke.js';
import {byway} from '../src/game/tide/ground.js';
import {trace} from '../src/game/tide/survey.js';
import {inspectionLine,inspectionFoot} from '../src/game/tide/dyke-inspection.js';

test('the actual Hound win opens the dry road before the off-route lock dressing finishes, without a central panel',()=>{
 const rows={};
 const q=voyage({seed:214,journey:Crossing,route:'turn',chime:true,letter:true,style:'arc',stop:'stall',patrol:true,
  onMark(k,s){
   if(k==='gate')assert.equal(eastDikePose(s),null);
   if(k==='hunt-result'){
    assert.ok(sceneHint(s)?.kind==='end');
    assert.equal(chapterInk({},s,{},{}),false);
    const state=eastDikePose(s);
    assert.ok(state.dry&&state.f<.02);
    assert.ok(!state.tally);
    const now=s.now,x=s.p.x,y=s.p.y,kills=s.stats.kills;
    assert.deepEqual(eastDikePose(s,true),{...state,f:1,tally:true});
    assert.deepEqual([s.now,s.p.x,s.p.y,s.stats.kills],[now,x,y,kills]);
    assert.ok(validCheckpoint(checkpoint(s)));
    assert.ok(indexRows(s,'story').some(a=>a[0]==='eastDyke'));
   }
   if(['dyke','market','dykeReverse','dykeReturned'].includes(k)){
    rows[k]=[s.id,s.p.hp,s.cash,s.stats.kills,s.p.flasks];
    assert.equal(eastDikePose(s)?.f,1);
   }
 }});
 assert.equal(q.error,undefined);
 assert.equal(rows.dyke[0],'Hunt');
 assert.equal(rows.market[0],'Haven');
 assert.equal(rows.dykeReverse[0],'Hunt');
 assert.deepEqual(rows.dykeReturned,rows.market);
 assert.equal(q.j.s.tide.ledger.hunt,'won');
 assert.deepEqual(q.j.s.seals,['hound']);
});

test('the old manual latch has a real shut/open state; art does not make a false shortcut or fake a Hound win',()=>{
 const q=voyage({seed:214,journey:RiverJourney,route:'reply',loss:['hunt'],relay:'missed',stop:'market',
  onMark(k,s){
   if(k==='fallback'){
    assert.equal(s.tide.ledger.hunt,'lost');
    assert.deepEqual(eastDikePose(s),{dry:false,age:Infinity,f:0,tally:false});
    assert.ok(eastDikeMarks.every(p=>!byway({...p,floor:0},.377,s.p.sluice)));
   }
   if(k==='open'){
    assert.equal(s.tide.relayResult,'manual');
    assert.deepEqual(eastDikePose(s),{dry:true,age:Infinity,f:1,tally:true});
    assert.ok(eastDikeMarks.every(p=>byway({...p,floor:0},.377,s.p.sluice)?.id==='Dyke'));
    assert.ok(!indexRows(s,'story').some(a=>a[0]==='eastDyke'));
   }
 }});
 assert.equal(q.error,undefined);
 assert.equal(q.j.s.id,'Haven');
 assert.deepEqual(q.j.s.seals,[]);
});

test('east dyke assembly names the actual mechanism joints and the two road marks share one geometry',()=>{
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const nodes=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
 for(const key of ['EastDykeWheelhouse74','EastDykeSaltTurn74','EastDykeChain74','EastDykePlummet74',
   'EastDykeOrder74','EastDykePassTall74'])assert.equal(nodes.filter(n=>n.name===key).length,1,key);
 assert.notEqual(eastDikeMarks[0].angle,eastDikeMarks[1].angle);
});

test('open east dyke leaves the upper route intact and a lower maintenance loop can actually be crossed and saved',()=>{
 const {j}=voyage({seed:214,journey:Crossing,route:'turn',chime:true,letter:true,style:'arc',stop:'dyke'});
 const s=j.s,a=inspectionLine,before=[s.cash,s.stats.kills,s.p.hp];
 const path=[a[0],...a.slice(1),[-10.84,-1.14],[-7,.6],[0,.69]];
 function walk(points){
  let low=0;
  for(const [x,y] of points){
   let passed=false;
   for(let i=0;i<930;i++){
    const dx=x-s.p.x,dy=y-s.p.y,d=Math.hypot(dx,dy);
    low=Math.min(low,s.p.floor);
    if(d<.14){passed=true;break;}
    j.step({x:dx/d,y:dy/d});
   }
   assert.ok(passed,'walk progressed '+JSON.stringify([x,y,s.p.x,s.p.y,s.p.floor,s.id]));
   if(s.p.floor<-.61){
    assert.ok(validCheckpoint(checkpoint(s)),'physical lower-deck save');
    for(const to of ['Haven','Hunt']){
     const signed=trace(s.p,to);assert.ok(signed.length>1&&signed.at(-1).floor===0,JSON.stringify([to,s.p.x,s.p.y,s.p.floor,signed]));
    }
   }
  }
  return low;
 }
 assert.equal(inspectionFoot({x:-24.12,y:-3.4},.377,null,false),null);
 assert.equal(inspectionFoot({x:-24.12,y:-3.4},.377,.5,true),null);
 assert.ok(walk(path)<-.75);
 assert.equal(s.id,'Haven');
 assert.deepEqual([s.cash,s.stats.kills,s.p.hp],before);
 assert.ok(walk([...path.toReversed(),[-18.82,-12.64],[-24.27,-15.34],[-31,-14.16]])<-.75);
 assert.equal(s.id,'Hunt');
 assert.ok(walk([[-24.27,-15.34],[-18.82,-12.64],[-18.82,-7.62],[-14.73,-3.11],[-10.84,-1.14],[-7,.6],[0,.69]])>-.06);
 assert.equal(s.id,'Haven');
});
