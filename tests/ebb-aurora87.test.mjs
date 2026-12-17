import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {orchardRoots,petalProfile,petals} from '../src/game/ebb/aurora-bloom.js';
import {touched,penAngle} from '../src/game/ebb/paint.js';
import {ahead,dist,PI,TAU} from '../src/game/land.js';

const archive=JSON.parse(readFileSync(new URL('./ebb-aurora87-fixture.json',import.meta.url)));
function load(key){
 const save=archive.old[key];
 assert.ok(validCheckpoint(save));
 const j=new Crossing(214,save,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 assert.equal(j.s.id,'Aurora');
 return j;
}
const flower=j=>j.s.fight.strokes.find(q=>q.kind==='flower'&&q.lobes>=5);
test('the open petal outlines include the exact analytic intersection with the genuine boon hole',()=>{
 for(const tag of ['1-plant','boon-1-plant','2-plant','boon-2-plant']){
   const j=load(tag),z=flower(j),half=PI/z.lobes;
   const radius=tag.startsWith('boon')?2.364:.411;
   assert.equal(z.hole,radius);
   const arc=petalProfile(z,0),starts=arc[0],ends=arc.at(-1);
   assert.ok(Math.abs(ends.a+starts.a)<1e-8);
   assert.ok(arc.every(p=>p.r>=radius&&Math.abs(p.r-petals(z,p.a))<1e-8));
   if(tag.startsWith('boon')){
    assert.ok(ends.a<half&&Math.abs(radius-ends.r)<1e-8);
    assert.ok(!touched(z,ahead(z,penAngle(z),radius-.17),.087));
   }else assert.ok(ends.a>=half-1.e-8);
   for(const i of [0,1,2]){
    assert.ok(touched(z,ahead(z,z.a+i*TAU/z.lobes,z.r*.798),.087));
    assert.ok(!touched(z,ahead(z,z.a+(i+.5)*TAU/z.lobes,z.r*.591),.087));
   }
 }
});
test('the real plant pivots after opening, never floats a root at a broad safe-looking gap',()=>{
 const j=load('2-plant'),z=flower(j);
 const f=orchardRoots(z),low=orchardRoots(z,true);
 assert.equal(f.length,7);assert.equal(low.length,7);
 assert.ok(f.every(q=>!q.open&&q.grow<.3&&Math.abs(dist(q,z)-z.r*.798)<1e-7));
 assert.deepEqual(low,orchardRoots({...z,t:z.wind-.02},true));
 const open=orchardRoots({...z,t:z.wind+.4},true);
 assert.ok(Math.abs(open[0].a-(z.a+z.spin*.4))<1e-9);
 assert.ok(open[0].open&&open[0].grow===1);
 assert.deepEqual(orchardRoots({...z,cut:true}),[]);
 assert.deepEqual(orchardRoots({...z,lobes:4}),[]);
});
test('actual ordinary walks: first dry gap, false-looking second gap, and separately vulnerable earned centre',()=>{
 for(const [tag,key] of [['1-plant','1-lane'],['1-plant','1-centre'],['boon-1-plant','boon-1-centre'],
                        ['2-plant','2-lane'],['2-plant','2-centre'],['boon-2-plant','boon-2-centre']]){
  const j=load(tag),z=flower(j),want=archive.inputs[key];
  for(const [,x,y] of want.tape)j.step({x,y});
  assert.equal(z.hit,want.expected,key);
  assert.equal(j.s.p.hp,want.hp,key);
 }
 const j=load('2-plant'),p=j.s.p,z=flower(j);
 for(let i=0;i<356;i++)j.step(i<80?{x:Math.SQRT1_2,y:-Math.SQRT1_2}:{});
 assert.equal(p.hp,106);assert.equal(z.hit,false);
 assert.ok(dist(p,z)>6.0&&dist(p,z)<6.2,'not the genuine inner aperture');
});
test('the physical bud fixture is side art, with one independently hinged bloom per already valid lobe',()=>{
 const raw=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const doc=JSON.parse(raw.subarray(20,20+raw.readUInt32LE(12)));
 const roots=doc.scenes[doc.scene].nodes.map(i=>doc.nodes[i]);
 assert.equal(roots.filter(x=>x.name==='AuroraBud87').length,1);
 for(const n of ['AuroraBudStem87','AuroraBudBlades87'])assert.ok(doc.nodes.some(q=>q.name===n));
});
