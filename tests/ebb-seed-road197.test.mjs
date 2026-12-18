import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {crossings} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {seedhouseRoad,seedhouseSignal} from '../src/game/ebb/seedhouse.js';
import {deepGuide,deepTask} from '../src/game/ebb/passage.js';
const path=crossings.PetalsToAurora;
const point=(x,y)=>({x,y,floor:gradeProfile(path.nursery,x,y).floor});
const base={id:'Petals',p:point(244.57,-131.6)};
test('the actual raised shared road has both local endpoints, without selecting a global destination',()=>{
 const q=seedhouseRoad(base);
 assert.equal(q.to,'Aurora');assert.equal(q.label,'晓钟花园');
 assert.ok(q.pos.x>base.p.x&&q.pos.floor>.8);
 const back=seedhouseRoad({...base,id:'Aurora'});
 assert.equal(back.to,'Petals');assert.ok(back.pos.x<base.p.x);
 for(const patch of [{pin:'Dewfall'},{fight:{}},{panel:{}},{death:1},{p:{...base.p,floor:0}},{p:{...base.p,y:-138.5}}])
  assert.equal(seedhouseRoad({...base,...patch}),null);
});
test('actual old road preview keeps a pin and preserves the workshop flag and prompt',{skip:!process.env.EAVES_FIXTURE},()=>{
 const s=JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/145-PetalsToAurora-1-mid.json')).state;
 assert.ok(s.tide.arc.workshops.includes('Petals'));
 assert.equal(s.pin,null);
 assert.match(deepTask(s),/通晓钟花园/);
 assert.equal(deepGuide(s).to,'Aurora');
 const marked={...s,pin:'Dewfall'};
 assert.match(deepTask(marked),/垂露亭/);
 const p=point(244.81,-127.87);
 assert.equal(seedhouseSignal({...s,p}).id,'seedhouseNote');
 assert.equal(deepGuide({...s,p}),null);
 const plain={...s,p,tide:{...s.tide,arc:{...s.tide.arc,workshops:[]}}};
 assert.equal(seedhouseSignal(plain),null);
 assert.equal(deepGuide(plain).to,'Aurora');
});
