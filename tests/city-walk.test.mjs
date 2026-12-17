import assert from 'node:assert/strict';
import test from 'node:test';
import { RiverJourney } from '../src/game/tide/river.js';
import { checkpoint, validCheckpoint } from '../src/game/tide/record.js';
import { trace, spans } from '../src/game/tide/survey.js';
import { lens, toggleLens, aimLens, inspect, fingers } from '../src/game/tide/atlas.js';
import { carriage } from '../src/game/tide/skyline.js';
import { wards } from '../src/game/tide/wards.js';
import { inlets } from '../src/game/tide/inlets.js';
import { places, stops } from '../src/game/tide/story.js';
import { echoTime } from '../src/game/tide/errands.js';
import { dist, move, areas } from '../src/game/land.js';
import { voyage } from './tidal-pilot.mjs';
import {wharfPassages} from '../src/game/tide/wharf-survey.js';

const outfits=["Pharmacy","Sluices","Opera","Falls","Scribe","Bamboo","ReedHall","Ink","Keel","Beacon","Kiln","School","Ferry","Signs","Loom","Glass","Radio","Tram","Drums","Drums","warp/Pharmacy","Haven"];
const ticks=(j,n,i={})=>{while(n--) j.step(i);};
function start(key) {
  const j=new RiverJourney(517);
  j.press('accept');j.press('skip');
  const s=j.s;
  Object.assign(s.p,stops[key],{y:areas[key].y+1.627});
  j.arrive(key);
  return j;
}
function resume(j) {
  const data=checkpoint(j.s);
  assert.ok(validCheckpoint(data));
  const q=new RiverJourney(data.state.seed,data);
  q.resume();
  return q;
}
test('twenty-four addresses and four keepsakes by controls alone, both cable-car directions and one manual warp',()=>{
  const {records,saveds,marks,j}=voyage({route:'turn',letter:true,chime:true,full:true,bell:true,captures:true,outings:outfits});
  const out=records[0];
  assert.equal(out.visits.length,24);
  assert.deepEqual(new Set(out.visits),new Set(places));
  assert.deepEqual(new Set(out.excursions),new Set(Object.keys(wards)));
  assert.deepEqual(new Set(out.keepsakes),new Set(['west','east','south','north']));
  assert.equal(j.s.p.maxHp,128);
  assert.equal(out.rides,2);
  for(const k of ['downline','upline','silk','counterweight','lightning','beat153'])assert.ok(marks[k]>0);
  assert.ok(saveds.every(validCheckpoint));
  assert.ok(out.finished);
});

test('every street and quay has a physical, walkable approach in both bridge states',()=>{
  for(const bridge of ['ns','ew'])for(const sluice of [false,true]){
    const options={bridge,sluice,r:.393,floor:0};
    const lanes=spans(options),newPassages=Object.values(wharfPassages);
    assert.equal(lanes.length,(sluice?46:44)+newPassages.length+2); // the port pair, with the east inspection loop only once the east sluice is open
    for(const {points} of newPassages)
      assert.equal(lanes.filter(line=>points.every(p=>line.includes(p))).length,1);
    for(const id of places)for(const goal of [...Object.keys(wards),...Object.keys(inlets)]){
      if (id===goal)continue;
      const actor={...options,...stops[id]};
      const path=trace(actor,goal);
      assert.ok(path.length,id+' to '+goal);
      for(const q of path) {
        move(actor,q.x-actor.x,q.y-actor.y);
        assert.ok(dist(actor,q)<.044 && Math.abs(actor.floor-q.floor)<.055,id+' to '+goal+' at '+JSON.stringify(q));
      }
      assert.ok(dist(actor,areas[goal])<1.54);
    }
  }
});

test('a failed lightning cue is safe and the next one accepts the normal guard window',()=>{
  let j=start('Radio');
  j.press('interact');
  const hp=j.s.p.hp;
  j.press('guard');ticks(j,205);
  assert.equal(j.s.p.hp,hp);
  assert.deepEqual(j.s.tide.city.visited,[]);
  assert.equal(j.s.tide.city.trial.tick,205);
  ticks(j,192);
  assert.ok(echoTime(j.s.tide.city.trial).flash);
  j=resume(j);
  j.press('guard');ticks(j,18);
  assert.equal(j.s.tide.city.trial,null);
  assert.deepEqual(j.s.tide.city.visited,['Radio']);
  assert.ok(j.s.stats.guards);
  j.press('interact');assert.deepEqual(j.s.tide.city.visited,['Radio']);
});
test('an early drum strike is ignored, missed beats and walking out do not erase city progress',()=>{
  let j=start('Drums');
  const hit=()=>j.press('interact');
  hit();ticks(j,43);hit();
  assert.equal(j.s.tide.city.trial.hits,0);
  ticks(j,121);hit();
  assert.equal(j.s.tide.city.trial.hits,0);
  ticks(j,98);hit();
  assert.equal(j.s.tide.city.trial.hits,1);
  j=resume(j);
  assert.equal(j.s.tide.city.trial.hits,1);
  ticks(j,110,{x:1});
  assert.equal(j.s.tide.city.trial,null);
  const hp=j.s.p.hp;
  ticks(j,110,{x:-1});
  hit();
  for(const n of [115,93,159]){ticks(j,n);hit();}
  assert.ok(j.s.done.Drums);
  assert.equal(j.s.p.hp,hp);
  assert.equal(j.s.tide.city.trips,0);
  hit();
  assert.equal(j.s.cut.name,'downline');
  j.press('skip');
  assert.equal(j.s.id,'Tram');
});
test('the cable follows both landings, can resume mid-ride, and skips without a free second gift',()=>{
  let j=start('Tram');
  j.press('interact');
  const seat=()=>carriage(j.s);
  assert.ok(dist(seat(),{...wards.Tram,y:wards.Tram.y+3.2})<.01);
  ticks(j,524);
  assert.ok(seat().floor>11.4);
  const at=seat();
  j=resume(j);
  assert.deepEqual(at,seat());
  ticks(j,530);
  assert.equal(j.s.cut,null);
  assert.equal(j.s.id,'Drums');
  assert.ok(dist(j.s.p,{...wards.Drums,y:wards.Drums.y+3.2})<.021);
  assert.equal(j.s.tide.city.trips,1);
  assert.deepEqual(j.s.tide.city.visited,['Tram']);
});
test('a camera cut, forged district gift, or illegal beat cannot be smuggled into a checkpoint',()=>{
  const j=start('Opera');j.press('interact');
  const s=j.s;
  for(const modify of [
    z=>z.cut.name='kindle',z=>z.tide.city.visited.push('Opera'),
    z=>z.tide.city.granted.push('west'),z=>z.tide.city.trial={id:'Drums',hits:3,tick:107},
    z=>z.tide.city.pulse.id='Radio',z=>z.tide.city.trips=-1,
  ]){
    const q=structuredClone(s);
    modify(q);
    assert.equal(validCheckpoint(checkpoint(q)),false);
  }
  assert.equal(validCheckpoint(checkpoint(s)),true);
});
test('the map keeps the same landmark beneath a wheel or pinch and never selects on drag release',()=>{
  for (const portrait of [true,false]){
    const L=portrait ? {portrait,w:482,h:1045,u:.815} : {portrait,w:1400,h:805,u:.97};
    const m={page:0,cursor:'Docks',zoom:1};
    const point=areas.Grove;
    function pos(){m.view=lens(m,L);const [x,y]=m.view.at(point);return {x:x*L.u,y:y*L.u};}
    const a=pos();
    aimLens(m,a,2.1);
    assert.ok(dist(a,pos())<.1);
    const calls=[];
    const g=fingers(), b={press:k=>calls.push(k)};
    g.begin(m,2,a,'loc/Grove',true);
    g.begin(m,1,{x:a.x+34,y:a.y},undefined,true);
    g.move(m,1,{x:a.x+61,y:a.y});pos();
    g.end(m,1,a,true,b);g.end(m,2,a,true,b);
    assert.ok(m.zoom>3);
    g.begin(m,2,a,'loc/Grove',true);g.move(m,2,{x:a.x+18,y:a.y});g.end(m,2,a,true,b);
    assert.deepEqual(calls,[]);
    inspect(m,'Glass');
    assert.equal(m.look.x,areas.Glass.x);
    toggleLens(m);
    assert.equal(m.zoom,1);
    assert.ok(dist(a,pos())<.1);
  }
});
