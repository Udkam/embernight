import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {passage} from './ebb-pilot.mjs';
import {movement,incoming,parts,tempo,cycleLength,loopOffset,envelope} from '../src/game/tide/music.js';
import {routeCue,maskFor} from '../src/game/readable-sound.js';
import {cycles} from '../src/game/tide/soundbank.js';

const bytes=f=>readFileSync(new URL('../src/assets/audio/tide/'+f,import.meta.url));
test('the three verified acoustic recordings share a 30-second phrase, and each is distinct',()=>{
 const q=JSON.parse(bytes('ledger.json')),names=['scaleBank','scaleOars','scaleFlood'];
 assert.equal(q.themes.filter(t=>t==='两盘之间').length,1);
 const digests=new Set();
 for(const n of names){
  const a=q.parts[n],clip=bytes(n+'.mp3'),h=createHash('sha256').update(clip).digest('hex');
  assert.equal(a.frames,1440000);assert.equal(a.seconds,cycles[n]);assert.equal(a.bpm,112);
  assert.equal(a.channels,2);assert.equal(a.written_cells,16);assert.equal(a.phase_signature,'7/8 (2+2+3)');
  assert.equal(a.bytes,clip.length);assert.equal(a.sha256,h);assert.ok(a.peakDB<-6);digests.add(h);
 }
 assert.equal(digests.size,3);
 assert.equal(names.reduce((n,k)=>n+q.parts[k].notes,0),370);
});
test('the real Counterweights formation reduces only the score; the same downbeat and warning cues survive',()=>{
 const seen=new Set();
 const v=passage({seed:214,order:[4],slots:[0,1,2],finish:false,collect:false,inspect(s){
  if(s.id==='Counter'&&s.fight)seen.add(movement(s));
 }});
 assert.ok(v.bouts.some(q=>q.id==='Counter'&&q.won));
 for(const name of ['scaleRun','scaleStill','scaleStorm'])assert.ok(seen.has(name),[...seen].join(','));
 const s={run:true,id:'Counter',p:{floor:0},tide:{arc:{},ledger:{},chronicle:{modern:true}}};
 assert.equal(movement(s),'scaleWay');
 s.tide.chronicle.modern=false;assert.equal(movement(s),'cogWay');
 assert.ok(parts.scaleStill.scaleBank<parts.scaleRun.scaleBank*.51);
 assert.ok(parts.scaleStill.scaleOars<parts.scaleRun.scaleOars*.2);
 assert.equal(parts.scaleStill.scaleFlood,undefined);
 assert.equal(parts.scaleStorm.scaleFlood,.59);
 assert.ok(envelope('scaleRun','scaleStill')<.09);
 for(const name of ['scaleWay','scaleRun','scaleStill','scaleStorm','scaleAfter']){
  assert.equal(tempo(name),112);assert.equal(cycleLength(name),30);assert.equal(Object.keys(parts[name])[0],'scaleBank');
  assert.ok(Math.abs(loopOffset(46.278,4.12,cycleLength(name))-12.158)<1e-10);
 }
 assert.deepEqual(incoming(s,'scaleWay'),['scaleOars']);
 assert.deepEqual(incoming(s,'scaleStill'),['scaleFlood']);
 assert.equal(routeCue('hatch').metal,false);assert.equal(routeCue('plate').metal,false);
 assert.ok(maskFor('scaleStorm').strike<maskFor('cogStorm').strike);
});
