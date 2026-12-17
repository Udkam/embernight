import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {readStride,strideContact,stanceFractions} from '../src/game/tide/stride-contact.js';
import {bootContact,bootSoleY} from '../src/game/tide/first-motion.js';
import {crossings} from '../src/game/ebb/delta.js';
import {teaKilnHigh} from '../src/game/ebb/tea-kiln-way.js';

function shin(x,y,z,angle){
 const r=new T.Matrix4().makeRotationX(angle);
 return r.setPosition(x,y,z).elements;
}
test('the transformed boot contact is the authored heel or toe extremum, not an ankle proxy',()=>{
 for(const a of [-1.1,-.8,-.4,0,.4,.8,1.1]){
  const m=shin(432.091,1.78,89.88,a),p=bootContact(m);
  assert.ok(Math.abs(p.h-bootSoleY(m))<.000001);
  assert.ok(Math.abs(p.x-432.091)<.11&&Math.abs(p.z-89.88)<.47);
 }
});
test('walking contact samples separate real heights and never changes the saved actor',()=>{
 const o=crossings[teaKilnHigh].supply.points[3],p={x:o[0],y:o[1],floor:o[2],speed:6};
 const before={...p};
 const c=strideContact(p,[shin(p.x,p.floor+.46,p.y-.20,.18),shin(p.x,p.floor+.44,p.y+.16,-.17)]);
 assert.ok(c.boots.every(b=>Math.abs(b.ground-p.floor)<.18&&Math.abs(b.ground)>0));
 assert.ok(Math.abs(c.boots[0].ground-c.boots[1].ground)>.013);
 assert.ok(Math.abs(Math.min(...c.boots.map(b=>b.error+c.lift))-.014)<.003);
 assert.deepEqual(before,p);
 const floored=strideContact(p,[shin(p.x,p.floor+.73,p.y,0),shin(p.x,p.floor+.77,p.y,0)],()=>false);
 assert.equal(floored.lift,-.135);
});
test('the stance does not touch combat, charge, guard, dash, damage, knockback, boats or scenes',()=>{
 const p={hp:90,floor:0};
 const s={run:true,tide:{chronicle:{modern:true}}};
 const f={mode:'play'};
 assert.ok(readStride(s,p,f));
 for(const [k,v] of Object.entries({fight:{},cut:{},death:1,panel:{}}))assert.equal(readStride({...s,[k]:v},p,f),false,k);
 for(const [k,v] of Object.entries({swing:{},charge:1,dodge:{},guard:1,guardTail:1,z:.1,hurt:1,kx:.51,ky:.51,hp:0}))
  assert.equal(readStride(s,{...p,[k]:v},f),false,k);
 for(const [k,v] of Object.entries({subject:{},wardrobe:true,ferry:1,river:{},home:{},hide:true,mode:'scene'}))
  assert.equal(readStride(s,p,{...f,[k]:v}),false,k);
});

test('stance selection fades rather than flipping front foot at the equal-support instant',()=>{
 const blend=(a,b)=>stanceFractions([{error:a},{error:b}]);
 assert.deepEqual(blend(.024,.16),[0,0]);
 const q=blend(.273,.272);
 assert.ok(q.every(x=>x>.99));
 assert.ok(Math.abs(blend(.211,.212)[0]-blend(.212,.211)[0])<.025);
 assert.ok(blend(.24,.448)[0]>.9&&blend(.24,.448)[1]===0);
});
