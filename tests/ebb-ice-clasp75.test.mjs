import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {iceClaspPose,iceHint,thawKnot} from '../src/game/ebb/ice-relay.js';
import {moves} from '../src/game/catalog.js';
import {ahead,direction,dist,PI} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const fixture=JSON.parse(readFileSync(new URL('./ebb-ice-clasp75-fixture.json',import.meta.url)));
function resume(c){
 assert.ok(validCheckpoint(c));
 const j=new Crossing(214,c,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 return j;
}
function play(j,tape){
 for(const x of tape){
  if(typeof x==='string'){j.press(x);continue;}
  const [n,dx,dy,m]=x;
  for(let i=0;i<n;i++)j.step({x:dx,y:dy,heavy:!!(m&2),light:!!(m&1),guard:!!(m&4)});
 }
}
const second=s=>s.fight.strokes.find(z=>z.iceStep===2);
const hp=s=>[s.p.hp,s.enemies.find(e=>e.model==='SnowBride').hp];
test('a real Snow Bride relay presents a physical clasp only once the first hearth has finished',()=>{
 const preview=resume(fixture.preview).s;
 assert.equal(iceClaspPose(preview),null);
 assert.match(iceHint(preview),/只是预告/);
 const j=resume(fixture.ready),z=second(j.s);
 const shown=iceClaspPose(j.s);
 assert.equal(shown.form,'open');
 assert.deepEqual(shown.point,z.iceKnot);
 assert.equal(shown.offer,true);
 assert.match(iceHint(j.s),/蓄重击/);
 play(j,fixture.anchor.tape.slice(0,fixture.anchor.beat));
 assert.equal(iceClaspPose(j.s).form,'broken');
 assert.equal(z.iceThawed,true);
 assert.deepEqual([z.x,z.y],[z.iceHome.x,z.iceHome.y]);
 assert.ok(validCheckpoint(checkpoint(j.s)));
 play(j,fixture.anchor.tape.slice(fixture.anchor.beat));
 assert.deepEqual(hp(j.s),[61,479]);
 const away=resume(fixture.preview);play(away,fixture.relay);
 assert.equal(second(away.s).iceThawed,undefined);
 assert.deepEqual(hp(away.s),[61,479]);
});
test('too late to start is not too late to release an already charged and aimed blow',()=>{
 const late=resume(fixture.late),q=iceClaspPose(late.s);
 assert.ok(q.left>.22&&q.left<.25&&q.legal&&!q.offer);
 assert.match(iceHint(late.s),/错过新蓄力/);
 play(late,fixture.lateTape);
 assert.equal(second(late.s).iceThawed,undefined);
 assert.deepEqual(hp(late.s),[37,479]);
 const lead=resume(fixture.ready),seq=fixture.armed;
 play(lead,seq.tape.slice(0,seq.before));
 assert.ok(iceClaspPose(lead.s).left<.32&&iceClaspPose(lead.s).offer);
 assert.match(iceHint(lead.s),/松开重击/);
 play(lead,seq.tape.slice(seq.before,seq.release));
 assert.match(iceHint(lead.s),/崩山已出手/);
 play(lead,seq.tape.slice(seq.release,seq.hit));
 assert.equal(second(lead.s).iceThawed,true);
 play(lead,seq.tape.slice(seq.hit));
 assert.deepEqual(hp(lead.s),[61,479]);
});
test('Sculta uses one reusable floor clasp, real pivot joints and physically separate breaking pieces',()=>{
 const b=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const doc=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 for(const n of ['IceFurnaceKnot75','IceFurnaceBed75','IceFurnacePin75','IceFurnaceJawLeft75','IceFurnaceJawRight75','IceFurnaceExposed75'])
  assert.equal(doc.nodes.filter(q=>q.name===n).length,1,n);
});

test('swept pin radius covers a real near-face contact without reaching empty ground or turning a back-cut into one',()=>{
 // Unit geometry reproduces the near face separately from the native
 // cursor A/B, which follows the unmodified archived opponent.
 for(const [gap,heading,expected] of [[.061,0,true],[.317,0,false],[.061,PI,false]]){
  const {s}=resume(fixture.ready),q=second(s),start={...s.p};
  const facing=direction(start,q.iceKnot),to=ahead(start,facing,dist(start,q.iceKnot)-gap);
  Object.assign(s.p,to);
  const g={key:'quake',started:start,heading:facing+PI,faceFrom:facing+heading,a:facing+PI};
  assert.equal(thawKnot(s,g,moves.quake),expected);
  assert.equal(!!q.iceThawed,expected);
 }
});
