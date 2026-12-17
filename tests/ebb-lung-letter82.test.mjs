import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startLung,walkGills} from './lung-letter-replay.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {stitchPath,stitchMotion,stitchNeedle,stitchReply} from '../src/game/ebb/lung-letter.js';
import {letter,deepSignal} from '../src/game/ebb/passage.js';
import {islands,routeTo} from '../src/game/ebb/delta.js';
import {areas,dist} from '../src/game/land.js';
import {testimony} from '../src/game/ebb/testimony.js';

const idle=(j,n)=>{for(let k=0;k<n;k++)j.step({});};
test('the machine occupies the old valve footprint while its feed reaches the unchanged interaction point',()=>{
 const o=islands.Bronchus,note=letter(o.id),v=stitchPath(o,note);
 assert.ok(areas.Bronchus.walls.some(w=>dist(w,v.valve)<1e-9&&w.r>=1.36));
 assert.deepEqual(v.note,note);assert.ok(v.gap>1.3&&v.gap<1.65);
 assert.ok(dist(v.valve,v.inlet)<1.36);
 assert.equal(stitchMotion(.14).feed,0);
 assert.ok(stitchMotion(stitchNeedle).foot>.7);
 assert.ok(stitchMotion(.42).feed>0&&stitchMotion(.42).feed<.75);
 assert.equal(stitchMotion(.746,true).feed,1);
 assert.equal(stitchMotion(.801).show,false);
 assert.equal(stitchMotion(stitchReply+.002),null);
});
test('real interaction grants the original letter once, before the delayed reading overlay, with and without the workshop',()=>{
 for(const name of ['bare','repair']){
  const j=startLung(name),s=j.s;
  assert.equal(deepSignal(s)?.id,'letter');
  assert.equal(s.tide.arc.readings.includes('Bronchus'),false);
  const before={r:s.tide.arc.readings.length,hp:s.p.hp,max:s.p.maxHp,x:s.p.x,y:s.p.y};
  j.press('interact');
  assert.equal(s.panel,null);
  assert.equal(s.tide.arc.readings.length,before.r+1);
  assert.deepEqual([s.p.x,s.p.y,s.p.hp,s.p.maxHp],[before.x,before.y,before.hp,before.max]);
  const certain=checkpoint(s);
  assert.ok(validCheckpoint(certain));
  idle(j,82);assert.equal(s.panel,null);
  idle(j,25);
  assert.equal(s.panel?.title,'鲸骨船厂 · 两岸信');
  assert.match(testimony('Bronchus').line,/北边的木桥去鳃轮井/);
  j.press('accept');j.press('interact');
  assert.equal(s.tide.arc.readings.length,before.r+1);
  const reload=startLung(name,certain);
  assert.equal(reload.s.panel,null);
  assert.equal(reload.s.tide.arc.readings.length,before.r+1);
  idle(reload,113);assert.equal(reload.s.panel,null);
 }
});
test('the letter can be skipped entirely or read and followed along the original physical north bridge',()=>{
 const optional=startLung(),looking=startLung('repair');
 const path=routeTo('Bronchus','Gills',optional.s);
 assert.equal(path.length,1);assert.equal(path[0].to,'Gills');
 const raw=walkGills(optional);
 assert.equal(raw.id,'Gills');assert.ok(!raw.read.includes('Bronchus'));
 looking.press('interact');idle(looking,103);
 const repaired=walkGills(looking);
 assert.equal(repaired.id,'Gills');assert.ok(repaired.read.includes('Bronchus'));
 assert.ok(repaired.workshop.includes('Airlock')&&raw.hp>0&&repaired.hp>0);
 for(const item of [raw,repaired])assert.ok(validCheckpoint(item.state));
});
test('a real move is allowed during the feed and walking out does not bring up a stale letter overlay',()=>{
 const j=startLung('repair'),s=j.s,x=s.p.x;
 j.press('interact');
 for(let i=0;i<80;i++)j.step({x:-1,y:0});
 assert.ok(s.p.x<x-2.5);
 assert.ok(s.tide.arc.readings.includes('Bronchus'));
 idle(j,55);
 assert.equal(s.panel,null);
});
test('three new original meshes expose independently moving treadle, needle, wheel, and repair joint',()=>{
 const b=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const d=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 for(const root of ['LungStitch82','LungLetter82','LungPaperFeed82'])
  assert.equal(d.nodes.filter(q=>q.name===root).length,1);
 const root=d.nodes.find(q=>q.name==='LungStitch82');
 const parts=root.children.map(i=>d.nodes[i].name);
 for(const name of ['LungStitchWheel82','LungStitchTreadle82','LungStitchNeedle82','LungSpareJoint82'])
  assert.ok(parts.includes(name));
});
