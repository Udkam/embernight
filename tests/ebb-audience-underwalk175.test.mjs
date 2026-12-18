import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {buildBackstage} from '../src/game/ebb/backstage-set.js';
import {legacyGradeFloor,gradeSupport} from '../src/game/tide/ground.js';
import {audienceUnderwalk} from '../src/game/ebb/backstage.js';

const w=crossings[audienceUnderwalk],b=w.silk,old=process.env.EAVES_FIXTURE;
const read=n=>JSON.parse(readFileSync(old+'/'+n+'.json')).state;
test('the low aisle uses the original latch, resolves old planar bridge loads, and does not open the other outcome',{skip:!old},()=>{
 const off=read('19-Cinema-latch'),stay=read('53-stay-chose'),restored=read('53-restore-chose');
 assert(!roadAllowed(off,w)&&roadAllowed(stay,w)&&roadAllowed(restored,w));
 assert(!roadAllowed(stay,crossings.LetterReturn));
 for(const id of ['LampCinema','ReelFoyer']){
  const p={...stay.p,x:473.97,y:-100.42,floor:0};
  assert.equal(legacyGradeFloor({...stay,id,p}),-.62);
  assert.equal(legacyGradeFloor({...off,id,p:{...off.p,x:p.x,y:p.y,floor:0}}),null);
 }
 assert(gradeSupport({x:471.23,y:-100.14,openRoutes:stay.p.openRoutes},.41,null).floor<-.53);
});
test('both concert aisle sidewall projections are real visible structure outside the common tread',()=>{
 const trim=new Set(['455261','9b7775','514354','876365','544954']);let n=0;
 buildBackstage({facet(points,colour){
  if(!trim.has(colour))return;
  for(const [x,_,y] of points){n++;assert(gradeProfile(b,x,y).edge<-.058,'walkable frame collision '+[x,y]);}
 }},w);
 assert(n>200);
});
