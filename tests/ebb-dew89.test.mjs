import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {dewCopyPath,dewCopyPose,dewCopyReply,dewCopyRoom} from '../src/game/ebb/dew-copy.js';
import {letter,deepSignal} from '../src/game/ebb/passage.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,inside,lineFree,dist,local} from '../src/game/land.js';
import {creeks} from '../src/game/ebb/delta.js';
import {passage} from './ebb-pilot.mjs';
const read=p=>readFileSync(new URL(p,import.meta.url));
const f=JSON.parse(read('./ebb-dew89-fixture.json'));
const go=(j,n,i={})=>{for(let k=0;k<n;k++)j.step(i);};
function start(key='ready',p=f[key]){
 assert.ok(validCheckpoint(p));
 const j=new Crossing(214,p,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
 return j;
}
test('real original letter contact now writes a guide before the fold; the old east and south exits are not covered by the desk',()=>{
 const id=dewCopyRoom,flag=letter(id),track=dewCopyPath(flag);
 assert.deepEqual(track.trigger,flag);assert.ok(dist(track.desk,flag)>1.97&&dist(track.desk,flag)<2.04);
 assert.ok(inside(areas[id],track.desk,.66));assert.ok(lineFree(id,local(id,[4,-2.2]),flag,.377));
 for(const w of areas[id].walls)assert.ok(dist(w,track.desk)>w.r+.68);
 for(const r of creeks[id]){const [x,y]=r.path.points[0];assert.ok(dist({x,y},track.desk)>1.65);}
 const still=dewCopyPose(null,false),guide=dewCopyPose(.238,true),paper=dewCopyPose(.621,true),reduced=dewCopyPose(.65,true,true);
 assert.ok(!still.word&&still.fold>1.1&&guide.guide>still.guide+.12&&!guide.word);
 assert.ok(Math.abs(guide.fold-still.fold)<.04);
 assert.ok(paper.word&&paper.fold<.2&&reduced.word&&reduced.fold===0);
 assert.deepEqual(dewCopyPose(null,true,true),dewCopyPose(dewCopyReply+.01,true));
});
test('real E preserves the old health and posted memory before the physical copy and reading show',()=>{
 const j=start(),s=j.s,k=deepSignal(s);
 assert.equal(k.id,'letter');assert.equal(k.name,'栏边字帖');
 const amount=s.tide.arc.readings.length;
 const hp=s.p.hp;assert.equal(hp,115);
 j.press('interact');
 assert.equal(s.tide.arc.readings.length,amount+1);assert.equal(s.p.hp,120);assert.equal(s.panel,null);
 go(j,104);assert.equal(s.panel,null);
 const preserved=checkpoint(s);assert.ok(validCheckpoint(preserved));
 go(j,31);assert.ok(s.panel?.leaf?.id==='Dewfall'&&s.panel.type==='talk');
 j.press('accept');j.press('interact');go(j,141);
 assert.equal(s.tide.arc.readings.length,amount+1);assert.equal(s.p.hp,120);
 const saved=start('read',preserved);go(saved,135);
 assert.equal(saved.s.panel,null);assert.equal(saved.s.p.hp,120);
});
test('declining or walking away during the copy leaves the same physical bridge open and no stale dialogue',()=>{
 const j=start(),s=j.s,x=s.p.x;
 j.press('interact');go(j,93,{x:-1});assert.ok(s.p.x<x-4.0);
 go(j,68);assert.equal(s.panel,null);assert.ok(s.tide.arc.readings.includes('Dewfall'));
 const saved=checkpoint(s);assert.ok(validCheckpoint(saved));
 for(const [tag,p] of [['unread',f.ready],['read',saved]]){
  const q=passage({fromCheckpoint:p,sideTrip({s,roam}){
    const r=creeks.Dewfall.find(k=>k.to==='Aurora');
    roam('Aurora',[r]);assert.equal(s.id,'Aurora');
    assert.equal(s.tide.arc.readings.includes('Dewfall'),tag==='read');
  }});
  assert.equal(q.j.s.id,'Aurora');
 }
});
test('real source includes independent copy, paper hinge, glyphs and the wooden guide; original stage bounds remain unchanged',()=>{
 const raw=read('../src/game/ebb/city.glb'),g=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)));
 const names=g.scenes[g.scene].nodes.map(i=>g.nodes[i].name);
 for(const k of ['DewCopyDesk89','DewCopySheets89','DewCopyGuide89'])assert.ok(names.includes(k));
 for(const k of ['DewSingleLeaf89','DewReturningLeaf89','DewReturnInk89','DewRiverGuide89'])assert.ok(g.nodes.some(q=>q.name===k));
 const opening=start('arena');
 assert.ok(opening.s.fight&&!opening.s.done.Dewfall);
 assert.equal(deepSignal(opening.s),null);
});
