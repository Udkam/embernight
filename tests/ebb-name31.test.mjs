import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {creeks,roadAllowed,crossWays,finished,islands,names,keyhole} from '../src/game/ebb/delta.js';
import {paperHomeRoom,paperGates,paperRoutes} from '../src/game/ebb/paper-home-layout.js';
import {paperAt,paperInvite,paperLand,paperRoute,paperReceiver,paperHanded} from '../src/game/ebb/paper-home.js';
import {docketBench} from '../src/game/ebb/docket.js';
import {deepSignal,deepGuide} from '../src/game/ebb/passage.js';
import {indexRows} from '../src/game/tide/chronicle.js';
import {clear} from '../src/game/land.js';
import * as T from '../src/vendor/three.min.js';
import {mountPaperHome} from '../src/game/ebb/paper-home-set.js';

const base={seed:214,order:[0],slots:[0,1,2,3],finish:false,collect:false};
const save=(s,n)=>{
 const q=checkpoint(s);assert.ok(validCheckpoint(q),n);
 if(process.env.EAVES_PROOF)writeFileSync(resolve(process.env.EAVES_PROOF,'31-'+n+'.json'),JSON.stringify(q));
 return q;
};
const link=(a,b)=>creeks[a].find(x=>x.to===b);
for(const mode of ['return','archive'])test('true input crosses the covered lane and the chosen route in both directions: '+mode,()=>{
 const v=passage({...base,seed:mode==='return'?214:328,sideTrip({s,j,walk,command,roam,menu,wait}){
  const entry=link('Registry',paperHomeRoom),q=paperRoutes[mode],other=paperRoutes[mode==='return'?'archive':'return'];
  assert.ok(s.done.Registry&&!roadAllowed(s,entry.path));
  assert.ok(keyhole(s,paperHomeRoom));
  walk(docketBench,.61);command('interact');menu('docket/'+mode);wait(31);
  assert.equal(paperInvite(s),undefined);
  assert.ok(!roadAllowed(s,entry.path));
  save(s,'old-style-choice-'+mode);
  assert.equal(deepSignal(s)?.id,'paperInvite');command('interact');wait(31);
  assert.equal(paperInvite(s),mode);assert.ok(roadAllowed(s,entry.path));assert.ok(crossWays(s)&paperGates.reaching);
  save(s,'entry-'+mode);
  roam(paperHomeRoom,[entry]);
  assert.equal(s.id,paperHomeRoom);assert.ok(s.seen[paperHomeRoom]);assert.ok(!finished(s,paperHomeRoom));
  assert.equal(deepGuide(s)?.label,'折纸木夹');
  assert.ok(!roadAllowed(s,link(paperHomeRoom,q.to).path));assert.ok(!roadAllowed(s,link(paperHomeRoom,other.to).path));
  const before=[s.cash,s.stats.coins,s.p.hp,s.tide.arc.readings.length];
  walk(paperAt(),.692);save(s,'rack-ready-'+mode);
  assert.equal(deepSignal(s)?.id,'paperRelay');command('interact');assert.equal(s.panel?.title,q.verb);menu('resume');wait(34);
  assert.ok(finished(s,paperHomeRoom));assert.equal(paperLand(s),mode);
  assert.deepEqual([s.cash,s.stats.coins,s.p.hp,s.tide.arc.readings.length],before);
  assert.ok(roadAllowed(s,link(paperHomeRoom,q.to).path));assert.ok(!roadAllowed(s,link(paperHomeRoom,other.to).path));
  const bearing=paperRoute(s);
  assert.equal(bearing.to,q.to);assert.equal(bearing.way,link(paperHomeRoom,q.to).path.slug);
  assert.ok(indexRows(s,'story').some(x=>x[0]==='nameEaves'));
  const chosen=save(s,'rack-placed-'+mode);
  roam(q.to,[link(paperHomeRoom,q.to)]);assert.equal(s.id,q.to);save(s,'exit-'+mode);
  const box=paperReceiver(s);
  assert.ok(box&&!box.done&&box.key===mode);assert.equal(paperReceiver(s,other.to),null);
  walk(box.pos,.56);
  assert.equal(deepSignal(s)?.id,'paperReceiver');
  assert.ok(!indexRows(s,'story').some(x=>x[0]==='eavesReceipt'));
  const beforeHand=[s.cash,s.stats.coins,s.p.hp,s.tide.arc.readings.length,Object.keys(s.done).join(',')];
  command('interact');assert.equal(s.panel?.title,q.receiver);assert.equal(paperHanded(s),mode);
  menu('resume');wait(37);
  command('interact');menu('resume');wait(22);
  assert.deepEqual([s.cash,s.stats.coins,s.p.hp,s.tide.arc.readings.length,Object.keys(s.done).join(',')],beforeHand);
  assert.equal(indexRows(s,'story').filter(x=>x[0]==='eavesReceipt').length,1);
  const answered=save(s,'receiver-'+mode),tampered=structuredClone(answered.state);
  tampered.tide.chronicle.paperHanded=other.to==='Aurora'?'archive':'return';
  assert.equal(validCheckpoint(checkpoint(tampered)),false);
  roam(paperHomeRoom,[link(q.to,paperHomeRoom)]);assert.equal(s.id,paperHomeRoom);
  roam('Registry',[link(paperHomeRoom,'Registry')]);assert.equal(s.id,'Registry');save(s,'rejoined-'+mode);
  const unit=new Crossing(s.seed,chosen,{},{});unit.resume();assert.equal(paperLand(unit.s),mode);
  // Direct tampering cannot make the other branch appear in the save.
  const invalid=structuredClone(chosen.state);invalid.tide.chronicle.paperHome=mode==='return'?'archive':'return';
  assert.equal(validCheckpoint(checkpoint(invalid)),false);
 }});
 assert.equal(v.j.s.id,'Registry');
});
test('older choices do not open the new bridge by themselves, nor erase the actual ledger',()=>{
 for(const mode of ['archive','return']){
  const v=passage({...base,sideTrip({s,walk,command,menu}){
    walk(docketBench,.55);command('interact');menu('docket/'+mode);
    const old=save(s,'uninvited-'+mode),t=new Crossing(s.seed,old,{},{});t.resume();
    assert.equal(t.s.tide.chronicle.docket,mode);
    assert.ok(!paperInvite(t.s)&&!(crossWays(t.s)&paperGates.reaching));
    assert.ok(validCheckpoint(checkpoint(t.s)));
  }});
  assert.equal(v.j.s.id,'Registry');
 }
});
test('authored gameplay room has unique name, editable compound roots and three individually named real gates',()=>{
 assert.equal(names.filter(x=>x===paperHomeRoom).length,1);
 assert.equal(islands[paperHomeRoom].zh,'藏名檐');
 assert.ok(clear(paperAt(),.61,paperHomeRoom));
 assert.equal(creeks[paperHomeRoom].length,3);
 assert.equal(new Set(creeks[paperHomeRoom].map(x=>x.path.slug)).size,3);
 const raw=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url)),nodes=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12))).nodes;
 for(const name of ['NameEavesArch','NameEavesRack','NameEavesMarker','PaperRackFlap','HangingName','EavesLowCradle','EavesTallWindow','EavesCarriedSlip'])
   assert.equal(nodes.filter(x=>x.name===name).length,1,name);
});

const paperLayers=(room)=>{
 const pieces=[];
 const draw=mountPaperHome(islands[room],(name)=>{
  const node=new T.Group();node.name=name;pieces.push(node);return node;
 });
 return {draw,sheets:()=>pieces.filter(q=>q.name==='EavesCarriedSlip'&&q.visible)};
};

test('each old folded-paper route transfers one visible sheet only at its own receiver, once',{skip:!process.env.EAVES_FIXTURE},()=>{
 for(const mode of ['archive','return']){
  const q=paperRoutes[mode],other=paperRoutes[mode==='archive'?'return':'archive'];
  const old=JSON.parse(readFileSync(resolve(process.env.EAVES_FIXTURE,'46-placed-'+mode+'.json'),'utf8'));
  assert.ok(validCheckpoint(old));
  const from=paperLayers(paperHomeRoom),to=paperLayers(q.to),wrong=paperLayers(other.to);
  passage({fromCheckpoint:old,collect:false,sideTrip({s,walk,command,menu,roam,wait}){
   const paint=(reduced=false)=>{for(const a of [from,to,wrong])a.draw(s,s.now,{reduced});};
   const count=(f,t)=>assert.deepEqual([from.sheets().length,to.sheets().length,wrong.sheets().length],[f,t,0]);
   paint();count(1,0);assert.equal(paperHanded(s),undefined);
   roam(q.to,[link(paperHomeRoom,q.to)]);
   const box=paperReceiver(s);walk(box.pos,.56);
   paint();count(1,0);assert.ok(!box.done);
   const original=[s.cash,s.stats.coins,s.p.hp,s.tide.arc.readings.length];
   command('interact');paint();count(0,0);
   assert.equal(paperHanded(s),mode);
   menu('resume');paint();count(0,1);
   const raised=to.sheets()[0].position.clone();
   wait(65);paint();count(0,1);
   const final=to.sheets()[0].position.clone();
   assert.ok(Math.abs(raised.y-final.y-.16)<.0001);assert.ok(raised.distanceTo(final)>.34);
   const saved=checkpoint(s);assert.ok(validCheckpoint(saved));
   const restart=new Crossing(saved.state.seed,saved,{},{});restart.resume();
   for(const reduced of [true,false]){
    const room=paperLayers(q.to);room.draw(restart.s,0,{reduced});
    assert.equal(room.sheets().length,1);assert.ok(room.sheets()[0].position.distanceTo(final)<1e-6);
   }
   command('interact');menu('resume');wait(30);paint();
   assert.ok(to.sheets()[0].position.distanceTo(final)<1e-6);
   assert.deepEqual([s.cash,s.stats.coins,s.p.hp,s.tide.arc.readings.length],original);
   roam(paperHomeRoom,[link(q.to,paperHomeRoom)]);paint();count(0,1);
   assert.ok(!roadAllowed(s,link(paperHomeRoom,other.to).path));
  }});
 }
});
