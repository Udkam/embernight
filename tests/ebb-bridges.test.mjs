// Fixtures come from input-only playthroughs of the unmodified handed-off
// Tide build and the 04 local milestone. They never use browser player slots.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {voyage} from './tidal-pilot.mjs';
import {habit} from './pilot.mjs';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {validCheckpoint,checkpoint,trialKey,progress} from '../src/game/tide/record.js';
import {byway} from '../src/game/tide/ground.js';
import {edition} from '../src/game/ebb/oath.js';
import {names,crossings,heart,books,last,roadAllowed} from '../src/game/ebb/delta.js';
import {landfall,ribbons} from '../src/game/ebb/tributaries.js';

const read=name=>JSON.parse(readFileSync(new URL('./ebb-'+name+'.json',import.meta.url)));
function button(j,k){
  const i=j.s.panel?.items?.findIndex(q=>q.key===k&&!q.disabled);
  assert.ok(i>=0,k+' at '+j.s.id);
  j.press('#'+i);
}
for(const name of ['finished','missed','battle'])test('an actual Tide export can continue without touching either old journal page: '+name,()=>{
  const q=read('legacy-'+name),frozen=structuredClone(q);
  const storage=new Map([[trialKey,0],[trialKey+'.a',q],[trialKey+'.b',null]]);
  const saves=progress(k=>storage.get(k),(k,v)=>{assert.ok(!k.startsWith(trialKey));storage.set(k,v);return true;},edition);
  const j=new Crossing(214,null,{},{save:data=>saves.put(data)});
  assert.ok(validCheckpoint(q));assert.equal(saves.current().value,null);
  j.readBackup(q);button(j,'restore');
  const s=j.s;
  if(name==='battle'){
    assert.equal(s.fight.key,'tow');assert.equal(s.tide.arc,undefined);
    assert.deepEqual(s.fight.waves,[['Hauler']]);button(j,'wake');
    for(let n=0;n<2000&&s.fight;n++){
      const input=habit({s,press:k=>j.press(k)},'arc',n);
      for(let i=0;i<6;i++)j.step(input);
    }
    assert.equal(s.tide.ledger.tow,'won');
    assert.ok(s.tide.arc.cleared.includes('tow'));
    assert.equal(s.tide.arc.start,null);
  }else{
    assert.equal(s.id,'Haven');button(j,'returnDeep');j.press('interact');
    button(j,'descend');button(j,'hub');
    assert.equal(s.id,heart);assert.ok(s.p.sluice);
    assert.equal(s.tide.ledger.hunt,name==='finished'?'won':'lost');
    assert.deepEqual(s.seals,name==='finished'?['hound']:[]);
    assert.equal(s.tide.arc.cleared.includes('hunt'),name==='finished');
    assert.deepEqual(s.tide.history,q.state.tide.history);
  }
  assert.ok(validCheckpoint(checkpoint(s)));assert.ok(validCheckpoint(saves.current().value));
  assert.deepEqual(q,frozen);assert.equal(storage.get(trialKey),0);
  assert.equal(storage.get(trialKey+'.b'),null);
});
test('04 checkpoints resume from the lower hall, middle of a glyph, ink attack and final choice',()=>{
  for(const [at,q] of read('04-watch')){
    const original=structuredClone(q);
    assert.ok(validCheckpoint(q),at);
    const j=new Crossing(214,q,{},{});j.resume();
    assert.equal(j.s.id,q.state.id);assert.equal(j.s.p.hp,q.state.p.hp);
    assert.deepEqual(j.s.tide.arc.workshops,[]);
    assert.deepEqual(j.s.tide.arc.readings,q.state.tide.arc.readings);
    if(at==='Landscape-world'){
      assert.ok(j.s.fight.strokes.length);button(j,'wake');
      const then=j.s.fight.timer,ready=j.s.countdown;for(let i=0;i<ready+70;i++)j.step({});
      assert.ok(j.s.fight.timer>then);
    }
    if(at==='answer')assert.ok(j.s.panel.items.find(q=>q.key==='vow/answer'&&!q.disabled));
    assert.ok(validCheckpoint(checkpoint(j.s)));assert.deepEqual(q,original);
  }
});
for(const route of ['turn','rush','reply'])test('foot patrol, both directions at the actual bridge and dyke state: '+route,()=>{
  const steps=new Map();
  const v=voyage({route,journey:Crossing,patrol:true,bell:true,letter:true,chime:true,stop:'stall',
    onMark(key,s){
      const gate=byway({x:-18.82,y:-10.56,floor:0,sluice:s.p.sluice});
      steps.set(key,{id:s.id,x:s.p.x,y:s.p.y,bridge:s.p.bridge,level:s.p.floor,turn:s.tide.turn,
        route:s.tide.route,sluice:s.p.sluice,gate:gate?.id,signal:s.tide.signal});
    }});
  assert.equal(v.j.s.id,'Haven');
  assert.equal(steps.get('gate').gate,undefined);
  assert.equal(steps.get('open').gate,'Dyke');
  assert.equal(steps.get('dykeReverse').id,'Hunt');
  assert.equal(steps.get('dykeReturned').id,'Haven');
  assert.equal(steps.get('stall').route,route);
  if(route==='rush'){
    assert.equal(steps.get('crossNorth').bridge,'ns');
    assert.ok(steps.get('crossNorth').y<20&&steps.get('crossSouth').y>38);
  }else if(route==='turn'){
    assert.ok(steps.get('crank').turn>0);assert.equal(steps.get('ashore').turn,0);
    assert.equal(steps.get('crossEast').bridge,'ew');
    assert.ok(steps.get('crossEast').x>11&&steps.get('crossWest').x<-7);
  }else{
    assert.equal(steps.get('below').level,-3.6);assert.equal(steps.get('underAgain').level,-3.6);
    assert.equal(steps.get('ventSouth').level,0);assert.equal(steps.get('crossBelow').level,0);
    assert.ok(steps.get('secondReply').signal);
  }
});
test('all six courts refuse early travel, open at the correct bank, and let the player return',()=>{
  const q=passage({seed:214,above:true,rim:true,checkLocks:[0,1,2,3,4,5],
    crossSeam:true,counterplay:true,back:true});
  const {marks,j}=q;
  assert.equal(j.s.id,'Haven');
  assert.equal(j.s.tide.arc.epilogue,'answer');
  assert.equal(j.s.tide.arc.readings.length,48);
  for(const [i,run] of ribbons.entries()){
    const [left,,court,right]=run.rows.map(row=>row[0]);
    const direct=[0,3,5].includes(i);
    const won=marks[(direct?right:left)+'-won'];
    assert.ok(marks[court+'-sealed']<won,court);
    assert.ok(won<=marks[court+'-unsealed'],court);
    assert.ok(marks[court+'-unsealed']<marks[court+'-won'],court);
    if(direct)assert.ok(marks[court+'-locked']<won,court);
    else assert.equal(marks[court+'-locked'],undefined);
    assert.ok(marks['border'+i+'-old']<marks['border'+i+'-new']);
  }
});
test('old six-bridge itinerary remains independent of the new coast',()=>{
  const {j}=passage({above:true,back:true});
  const s=j.s;
  assert.equal(Object.keys(s.seen).length,62);assert.equal(s.id,'Haven');
  assert.equal(s.tide.arc.readings.length,30);assert.equal(s.tide.arc.epilogue,'answer');
  assert.ok(!landfall.some(id=>s.seen[id]));
});
test('all lower bridges in both directions using genuine movement, then the last bell and the market',()=>{
  const v=passage({above:true,rim:true,survey:true,cinema:true,wharf:true,market:true,duet:true,nightLock:true,measure:true,hunt:true,exchange:true,crossSeam:true,back:true,eavesMode:'return'});
  const s=v.j.s,visits=new Set(Object.keys(s.seen));
  assert.equal(visits.size,98);
  for(const id of names)assert.ok(visits.has(id),id);
  assert.equal(v.traversed.length,2*Object.values(crossings).filter(way=>roadAllowed(s,way)).length);
  for(const slug of ['UnrolledCinema','LetterReturn','DriftMooring','EarlyMarket','PaidLanternRoad','FoldedStageWalk','WatchHandoffWalk','ShadeRegistration','PaperGoesHome'])assert.equal(v.traversed.filter(q=>q.slug===slug).length,2,slug);
  assert.equal(s.id,'Haven');assert.equal(s.tide.arc.epilogue,'answer');
  assert.ok(s.done[last]&&books.every(b=>s.done[b.rows[5][0]]));
  assert.ok(validCheckpoint(checkpoint(s)));
});

