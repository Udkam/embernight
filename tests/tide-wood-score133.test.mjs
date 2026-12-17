import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {Concert} from '../src/game/concert.js';
import {voyage} from './tidal-pilot.mjs';
import {groveBank} from '../src/game/tide/grove-bank.js';
import {movement,incoming,parts,tempo,scoreClock,cycleLength} from '../src/game/tide/music.js';
import {cycles} from '../src/game/tide/soundbank.js';
import {signals} from '../src/game/tide/story.js';
test('the same fought forest and real bell drive the new mix without supplying any new puzzle or trigger',()=>{
 const v=voyage({journey:Crossing,route:'turn',letter:true,chime:false,stop:'orchard'});if(v.error)throw v.error;
 const j=v.j,s=j.s,walk=(x,y)=>{
  for(let i=0;i<1240;i++){
   const p=s.p,dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
   if(d<.392)return;
   assert.ok(!s.fight&&!s.panel);j.step({x:dx/d,y:dy/d});
  }
  assert.fail('no real arrival '+JSON.stringify([x,y,s.p.x,s.p.y,s.id]));
 };
 assert.equal(movement(s),'woodWalk');
 walk(-44.72,23.08);
 assert.equal(signals(s)?.id,'chime');assert.equal(movement(s),'woodBell');
 j.press('interact');
 assert.ok(s.tide.chime);assert.equal(movement(s),'woodBell','keel and plate get the live tail');
 for(let i=0;i<330;i++)j.step({});
 assert.equal(movement(s),'woodWalk','do not keep the entire score hushed after the live ring is gone');
 walk(-46.72,23.05);
 for(const [i,[x,y]] of groveBank.points.entries()){walk(x,y);if(i===4)assert.equal(movement(s),'woodRidge');}
 walk(-42.4,12.13);walk(-38.3,7.70);
 assert.equal(movement(s),'woodGate');
 walk(-38.4,7);walk(-39.2,3);walk(-40.14,-1.82);
 assert.equal(s.id,'Hunt');assert.equal(movement(s),'woodGate','room edge does not cut the phrase');
 assert.deepEqual(incoming(s,movement(s)),['fang','claws']);
 assert.ok(parts.woodBell.fordBank/parts.woodWalk.fordBank<.31);
 const h={...s,fight:{key:'hunt'},enemies:[{phaseTime:0}],tide:{...s.tide,stageSeen:2}};
 assert.equal(movement(h),'midnight','old phase music and warning remain priority');
});
test('the conductor retains the common orchestra and phase through all four new variations',async()=>{
 const c=Object.create(Concert.prototype),sources=[];
 const gain=()=>({gain:{setValueAtTime(v){this.value=v;},linearRampToValueAtTime(v){this.value=v;},cancelScheduledValues(){}}});
 c.ctx={currentTime:2,createGain:gain,createBufferSource:()=>{
  const q={connect:g=>({connect:()=>g}),start(t,off){this.at=t;this.offset=off;},stop(t){this.end=t;}};
  sources.push(q);return q;
 }};
 Object.assign(c,{counters:{rolls:0,songs:0},live:new Map(),fail:[],generation:0,warm:[],banks:new Map()});
 c.bank=k=>Promise.resolve({duration:cycles[k]});
 const wait=()=>new Promise(ok=>setImmediate(ok));
 c.change('fordTurning');await wait();const strings=c.live.get('fordBank'),origin=c.origin;
 for(const key of ['woodWalk','woodBell','woodRidge','woodGate']){
  c.ctx.currentTime+=2.31;
  c.change(key);await wait();
  assert.equal(c.origin,origin);assert.equal(c.live.get('fordBank'),strings);assert.equal(c.live.get('fordBank').gain.gain.value,parts[key].fordBank);
  assert.equal(scoreClock(key),tempo('shore'));assert.equal(cycleLength(key),64);
 }
 assert.ok(Math.abs(c.live.get('chain').offset-9.24)<.0001);
 c.change('fire');await wait();assert.notEqual(c.origin,origin);assert.ok(c.live.has('fang'));
});
