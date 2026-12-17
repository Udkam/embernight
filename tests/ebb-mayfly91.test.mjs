import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {creeks,islands,finished} from '../src/game/ebb/delta.js';
import {letter,deepSignal} from '../src/game/ebb/passage.js';
import {roomPlate} from '../src/game/ebb/murals.js';
import {areas,inside,clear,dist,lineDist,local} from '../src/game/land.js';
import {mayflyRoom,mayflyTurns,lampFoot,lampRack} from '../src/game/ebb/mayfly-plan.js';

const f=JSON.parse(readFileSync(new URL('./ebb-mayfly91-fixture.json',import.meta.url)));
const scene=islands[mayflyRoom];
const edges=creeks[mayflyRoom];
const get=(id,to)=>creeks[id].find(w=>w.to===to);
const lamp=(x,y)=>({x:scene.x+x,y:scene.y+y});

test('both stamps point along real different open mouths and the net stand has no false deck',()=>{
 const [north,east]=mayflyTurns(edges);
 assert.deepEqual([north.to,east.to],['Petals','Dewfall']);
 assert.ok(north.p.y < scene.y-6.5 && east.p.x>scene.x+6.1);
 for(const mark of [north,east]){
  const path=get('Mayfly',mark.to).path;
  assert.ok(clear(mark.p,.42,mayflyRoom));
  assert.ok(dist(mark.p,mark.start)>1.15&&dist(mark.p,mark.start)<1.72);
  assert.ok(lineDist(mark.p,mark.start,mark.end)<.27*path.width+.8);
 }
 assert.deepEqual([north.art,east.art],['MayflyPetalSill91','MayflyPaperSill91']);
 assert.ok(!inside(areas.Mayfly,lamp(lampRack.x+lampRack.r,lampRack.y)));
 assert.ok(scene.props.some(([x,y,r])=>x===lampFoot[0]&&y===lampFoot[1]&&Math.abs(r-.811)<.001));
 assert.ok(clear(letter('Mayfly'),.43,'Mayfly'));
});

test('all three older roads still carry real round trips in an unaltered completed Mayfly archive',()=>{
 const trace=[];
 const v=passage({fromCheckpoint:f.won,collect:false,finish:false,sideTrip({s,roam,mark}){
  for(const to of ['Arcade','Petals','Dewfall']){
    roam(to,[get('Mayfly',to)]);
    assert.equal(s.id,to);assert.ok(!s.death);
    trace.push([to,s.p.hp,s.p.openRoutes]);
    mark('reach-'+to);
    roam('Mayfly',[get(to,'Mayfly')]);
    assert.equal(s.id,'Mayfly');assert.ok(!s.death);
    mark('return-'+to);
  }
  assert.ok(finished(s,'Mayfly')&&finished(s,'Dewfall'));
 }});
 assert.ok(trace.every(row=>row[1]>0));
 assert.ok(v.tape.length>70);
 assert.ok(validCheckpoint(checkpoint(v.j.s)));
});

test('approach the existing lamp slip by movement and take the exact original receipt once',()=>{
 let old,done;
 const v=passage({fromCheckpoint:f.won,collect:false,finish:false,snap:['before','after'],sideTrip({s,walk,command,wait,mark,menu}){
   const p=letter(mayflyRoom);
   walk({x:230,y:-89},.56);
   assert.notEqual(deepSignal(s)?.id,'letter');
   walk(p,.491);
   const l=deepSignal(s);
   assert.equal(l.id,'letter');assert.equal(l.action,'翻灯签');
   old={n:s.tide.arc.readings.length,hp:s.p.maxHp,rest:s.cash};
   mark('before');command('interact');
   done={n:s.tide.arc.readings.length,hp:s.p.maxHp,rest:s.cash};
   assert.equal(done.n,old.n+1);
   assert.ok([0,5].includes(done.hp-old.hp));assert.equal(done.rest,old.rest);
   menu('resume');wait(29);command('interact');
   assert.equal(s.tide.arc.readings.length,done.n);assert.equal(s.p.maxHp,done.hp);
   mark('after');
 }});
 assert.ok(v.images.every(([,p])=>validCheckpoint(p)));
 assert.ok(v.j.s.tide.arc.readings.includes(mayflyRoom));
});

test('all six distinct lamp shells and both named solid inlays are packed in the actual stage',()=>{
 assert.equal(roomPlate('Mayfly'),19);assert.equal(roomPlate('Petals'),null);assert.equal(roomPlate('Dewfall'),null);
 const data=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const doc=JSON.parse(data.subarray(20,20+data.readUInt32LE(12)));
 const root=new Set(doc.scenes[doc.scene].nodes.map(i=>doc.nodes[i].name));
 assert.ok(['MayflyNetRack91','MayflySixLamps91','MayflyLampSlip91','MayflyPetalSill91','MayflyPaperSill91'].every(x=>root.has(x)));
 const o=doc.nodes.find(x=>x.name==='MayflySixLamps91');
 const six=o.children.map(i=>doc.nodes[i].name).filter(k=>k.startsWith('MayflyWick91_'));
 assert.deepEqual(six,Array.from({length:6},(_,i)=>'MayflyWick91_'+i));
 assert.ok(validCheckpoint(f.arena)&&f.arena.state.fight.key==='undertowMayfly');
});
