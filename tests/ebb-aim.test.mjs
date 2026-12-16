import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {ahead,copy,dist,wrap} from '../src/game/land.js';
import {moves} from '../src/game/catalog.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

function pier(aimHelp=1){
  const j=new Crossing(214,null,{aimHelp},{});
  j.press('accept');
  j.press('skip');
  for(let i=0;i<181;i++)j.step({y:-1});
  const {p,enemies:[e]}=j.s;
  assert.equal(e.model,'Moth');
  return {j,p,e};
}
function hit(j,input={},run=()=>{}){
  j.press('light');
  for(let tick=0;tick<22&&!j.s.p.swing?.beat;tick++){
    run(tick);
    j.step(input);
  }
  assert.equal(j.s.p.swing?.beat,1);
}

test('a live moth crossing the shoulder during windup stays in the first cut, not a new target behind the player',()=>{
  for(const [n,level,success] of [[32,1,true],[35,2,true],[36,1,false],[32,0,false]]){
    const {j,e}=pier(level);
    for(let i=0;i<n;i++)j.step();
    const hp=e.hp;
    hit(j,{x:1});
    assert.equal(e.hp<hp,success);
  }
});
test('after the opening hit, letting go can follow the same body behind, directing a cut away cannot',()=>{
  for(const [input,lands] of [[{},true],[{x:1},false],[{aim:0},false]]){
    const {j,p,e}=pier();
    Object.assign(e,{stun:2},ahead(p,Math.PI,2.01));
    Object.assign(p,{a:0,who:e.id,attention:.61,join:.44,seq:1});
    const hp=e.hp;
    hit(j,input);
    assert.equal(p.swing.key,'draw');
    assert.equal(e.hp<hp,lands);
  }
});
test('closing a gap spends actual footwork and preserves reach, manual aim and the empty stroke',()=>{
  for(const [level,edge,lands] of [[0,3.35,false],[1,3.35,true],[1,3.55,false],[2,3.55,true],[2,4.03,false]]){
    const {j,p,e}=pier(level);
    const from=copy(p),hp=e.hp;
    Object.assign(e,{stun:2},ahead(p,0,edge+e.r));
    hit(j,{x:1});
    assert.equal(e.hp<hp,lands);
    const step=dist(from,p);
    assert.ok(step<=moves.cut.slide+(level===2?.36:.23)+.03);
    if(!lands)assert.ok(step<.85);
    else assert.ok(step+moves.cut.reach>=edge);
  }
});
test('an approaching enemy can enter the windup, but steering away drops it and a hit stays committed',()=>{
  for(const reverse of [false,true]){
    const {j,p,e}=pier();
    Object.assign(e,{stun:2},ahead(p,.22,4.4));
    const hp=e.hp,input={x:1};
    hit(j,input,k=>{
      if(k===2)Object.assign(e,ahead(p,.22,2.4));
      if(k===4){
        assert.equal(p.swing.target,e.id);
        assert.ok(validCheckpoint(checkpoint(j.s)));
        if(reverse)input.x=-1;
      }
    });
    assert.equal(e.hp<hp,!reverse);
    const a=p.swing.a;
    j.step({aim:a+Math.PI});
    assert.ok(Math.abs(wrap(p.swing.a-a))<1e-6);
  }
});
test('a receding target stays within the step budget without granting a longer dash',()=>{
  const {j,e,p}=pier();
  const hp=e.hp,from=copy(p);
  Object.assign(e,{stun:2},ahead(p,0,3.19+e.r));
  hit(j,{x:1},k=>{if(k)e.x+=.024;});
  assert.ok(e.hp<hp);
  assert.ok(dist(p,from)<1.09);
});
