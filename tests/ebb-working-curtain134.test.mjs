import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {apronPleats} from '../src/game/ebb/working-curtain.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,clear,dist} from '../src/game/land.js';
import {apronHandlingFixture,apronAnswerBoard} from '../src/game/ebb/apron-workboards.js';
import {creeks} from '../src/game/ebb/delta.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {passage} from './ebb-pilot.mjs';

test('apron fabric follows the two genuine strikes and clears on the matching cut',()=>{
 const options={above:true,rim:true,back:true,seed:214,stop:'Apron-won'};
 const source=passage({...options,snap:['Apron-start','Apron-pleat1','Apron-won','Apron-change']});
 const cut=passage({...options,counterplay:true,snap:['Apron-raised']});
 for(const [at,c] of [...source.images,...cut.images]){
  assert.ok(validCheckpoint(c),at);
  const j=new Crossing(214,c,{},{});j.resume();
  const s=j.s,a=apronPleats(s),low=apronPleats(s,true);
  assert.equal(low.length,a.length);
  if(at==='Apron-pleat1'){
   assert.deepEqual(a.map(m=>m.z.beat),[1,2]);
   assert.equal(a[0].z.id,s.fight.strokes.find(z=>z.hanger&&z.beat===1).id);
   assert.ok(a.every((m,i)=>m.z===low[i].z&&m.drop>0&&m.drop<=1));
   assert.deepEqual(apronPleats({...s,id:'Judges'}),[]);
   assert.deepEqual(apronPleats({...s,death:{}},true),[]);
   const mark={...a[0].z,t:a[0].z.wind};
   assert.equal(apronPleats({...s,fight:{strokes:[mark]}})[0].drop,1);
  }
  if(at==='Apron-raised')assert.equal(a.length,1);
  if(at==='Apron-won')assert.deepEqual(a,[]);
  const dir=process.env.EMBER_CURTAIN_QA_DIR;
  if(dir)writeFileSync(dir+'/134-'+at+'.json',JSON.stringify(c));
 }
 assert.ok(source.bouts.some(x=>x.id==='Apron'&&x.won));
 assert.ok(cut.bouts.find(x=>x.id==='Apron').raised>=2);
});


test('two working stage props replace oversized lamps inside their same blocking circles; the knocking mark is flush',()=>{
 const o=areas.Apron,lower=o.props.filter(p=>p[1]>0);
 assert.equal(lower.length,2);
 const outlines=[];
 for(const [x,y,r] of lower){
  const q=[];
  apronHandlingFixture({facet(face){q.push(...face);}},x,y,r);
  assert.ok(q.length>80);
  assert.ok(q.every(([a,h,b])=>Math.hypot(a-x,b-y)<r-.06&&h>=0&&h<1.20));
  assert.ok(q.some(([a,h,b])=>Math.hypot(a-x,b-y)>r*.83&&h<.28));
  assert.equal(clear({x:o.x+x,y:o.y+y},.39,'Apron'),false);
  outlines.push(new Set(q.map(p=>p[1].toFixed(4))).size);
 }
 assert.notEqual(outlines[0],outlines[1]);
 const top=[];
 apronAnswerBoard({cap(p,h){top.push(h);},line(a,b,w,h){top.push(h);}});
 assert.ok(top.length>=6&&top.every(h=>h>0&&h<.025));
 assert.ok(clear(o,.39,'Apron'));
});
test('true arrival, both finished encounters and a revisit still walk through the original Apron knock location',{skip:!process.env.EAVES_FIXTURE},()=>{
 const q=JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/223-judges-first-win.json','utf8').replace(/^﻿/,''));
 assert.ok(validCheckpoint(q));
 const o=areas.Apron,route=(from,to)=>[creeks[from].find(q=>q.to===to)];
 const run=passage({fromCheckpoint:q,collect:false,sideTrip({s,walk,roam,battle,command}){
  roam('Props',route('Judges','Props'));battle('Props');
  assert.equal(s.tide.ledger.undertowProps,'won');
  roam('Apron',route('Props','Apron'));walk(o,.103);
  assert.ok(dist(s.p,o)<.105&&s.p.floor===0&&!s.fight&&!s.done.Apron);
  battle('Apron');assert.equal(s.tide.ledger.undertowApron,'won');
  const money=s.cash,ledger=s.tide.arc.readings.slice();walk(o,.103);
  assert.ok(s.p.floor===0&&dist(s.p,o)<.105);
  roam('Props',route('Apron','Props'));roam('Apron',route('Props','Apron'));walk(o,.103);
  command('interact');
  assert.ok(!s.fight);assert.deepEqual(s.tide.arc.readings,ledger);
  assert.equal(s.cash,money);assert.ok(validCheckpoint(checkpoint(s)));
  if(s.panel)command('accept');
  roam('Props',route('Apron','Props'));roam('Judges',route('Props','Judges'));
  assert.equal(s.cash,money);
 }});
 assert.equal(run.j.s.id,'Judges');
});
