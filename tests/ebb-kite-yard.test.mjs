import test from 'node:test';
import assert from 'node:assert/strict';
import {designs,tether} from '../src/game/ebb/workshops.js';
import {kiteYard,buildKiteYard,kiteBits,mountKiteYard,kiteYardLead} from '../src/game/ebb/kite-yard-set.js';

function batch(){
 return {marks:[],cap(p,h){this.marks.push(h);},line(a,b,w,h){this.marks.push({a,b,h});},bake(){return this;}};
}
test('all eight physical rope poses trace the exact workbench graph and remain flush to existing ground',()=>{
 const base=batch(),boards=designs[0].docks.map(()=>[batch(),batch()]),wires=Array.from({length:8},batch),done=batch();
 buildKiteYard(base,boards,wires,done);
 for(const [bits,w] of wires.entries()){
  const rope=tether(bits);
  assert.deepEqual(w.marks.filter((m,i)=>i%2===0).map(r=>[r.a,r.b]),rope.slice(1).map((p,i)=>[rope[i],p]));
 }
 assert([...boards.flat(),...wires,base,done].flatMap(b=>b.marks).every(m=>(m?.h??m)<.12));
 assert(!designs[0].turn(5,1)[1]);assert(designs[0].turn(7,2)[1]);
});
test('only the correct committed physical rope is visible; completed old craft restores without a second flag',()=>{
 const group={add(...meshes){this.meshes=meshes;}};
 const update=mountKiteYard({id:kiteYard},group,batch,null);
 const s={done:{},tide:{arc:{inlays:{KiteYard:7},workshops:[]}}};
 const shown=()=>group.meshes.slice(7,15).flatMap((mesh,n)=>mesh.visible?[n]:[]);
 update(s);assert.deepEqual(shown(),[7]);assert.equal(group.meshes.at(-1).visible,false);
 delete s.tide.arc.inlays;s.tide.arc.workshops.push(kiteYard);s.done[kiteYard]=true;
 assert.equal(kiteBits(s),3);
 update(s);assert.deepEqual(shown(),[3]);assert.equal(group.meshes.at(-1).visible,true);
});

test('portrait focus keeps the real south goal visible only near the workbench and not on bridges or in battle',()=>{
 const o={id:kiteYard,x:369,y:-134};
 const s={p:{x:373,y:-137,floor:0}};
 assert(kiteYardLead(s,o,true)>3&&kiteYardLead(s,o,false)<1.4);
 assert.equal(kiteYardLead({...s,fight:{}},o,true),0);
 assert.equal(kiteYardLead({p:{x:377.3,y:-137,floor:0}},o,true),0);
 assert.equal(kiteYardLead({p:{x:373,y:-143,floor:0}},o,true),0);
 assert.equal(kiteYardLead({p:{x:373,y:-136,floor:-.65}},o,true),0);
});
