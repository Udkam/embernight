import {test} from 'node:test';
import assert from 'node:assert/strict';
import {breakKeel,haulPlan,haulWitness,keelKey,keelMove,validKeel} from '../src/game/ebb/keel-haul.js';

function crew(){
 const bodies=[['Otter',276.74,100.43],['CaseCrab',271.87,102.13],['CaseCrab',273.76,94.67]];
 return {id:'Keelbone',fight:{key:keelKey,index:1,clock:1.12,keelHaul:1,footmarks:Array(4).fill({x:273.33,y:99.31})},p:{x:273.33,y:99.31,r:.43},
  enemies:bodies.map(([model,x,y])=>({model,x,y,hp:100,windCD:0}))};
}
test('the keel crew needs two living ready braces and a walkable lateral exit',()=>{
 const s=crew(),[otter,left,right]=s.enemies;
 const setup=haulPlan(s);assert.ok(setup);assert.deepEqual(setup.braces,[left,right]);assert.equal(setup.otter,otter);
 for(const [body,attr,val] of [[left,'hp',0],[right,'stun',.42],[left,'gather',.5],[otter,'attack',{stage:'live'}]]){
  const old=body[attr];body[attr]=val;assert.equal(haulPlan(s),null);body[attr]=old;
 }
 s.fight.index=0;assert.equal(haulPlan(s),null);s.fight.index=1;
 s.fight.clock=2.4;assert.equal(haulPlan(s),null);s.fight.clock=1.12;
 s.p.x+=9;assert.equal(haulPlan(s),null);
});
test('an old journal retains independent attacks; the locked Otter owns the new tell',()=>{
 const s=crew();delete s.fight.keelHaul;
 assert.equal(haulPlan(s),null);assert.equal(haulWitness(s),null);assert.ok(validKeel(s));
 const [otter,crab]=s.enemies;
 const attack={id:keelMove,locked:true,keel:true};otter.attack=attack;
 assert.equal(validKeel(s),false);
 s.fight.keelHaul=2;assert.ok(validKeel(s));assert.equal(haulWitness(s).otter,otter);
 assert.equal(haulPlan(s),null);
 crab.attack=attack;assert.equal(validKeel(s),false);delete crab.attack;
 attack.locked=false;assert.equal(validKeel(s),false);attack.locked=true;
 s.fight.key='undertowGills';assert.equal(validKeel(s),false);
});

test('a brace can be broken before, but not after, the charge commitment',()=>{
 const s=crew(),[otter,crab]=s.enemies;s.fight.keelHaul=2;
 otter.attack={id:keelMove,locked:true,keel:true,stage:'wind',left:.23};
 assert.equal(breakKeel(s,crab),false);assert.ok(otter.attack);
 otter.attack.left=.49;assert.equal(breakKeel(s,otter),false);
 assert.equal(breakKeel(s,crab),true);assert.equal(otter.attack,null);assert.ok(otter.windCD>=.7);
 assert.equal(haulPlan(s),null);
});
