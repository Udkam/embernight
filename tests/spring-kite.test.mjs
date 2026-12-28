import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {primary} from '../src/game/layout.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {springFields} from '../src/game/ebb/spring-fields.js';
import {kiteProgress,kiteSite,kiteView,stepKite} from '../src/game/ebb/spring-kite.js';
import {mountKite} from '../src/game/ebb/spring-kite-view.js';
import {walkTheater} from './ebb-theater-replay.mjs';

const {x,z}=kiteSite,field=springFields.find(q=>q.id==='WindField');
const peak=field.points.findIndex(([u,v])=>u===x&&v===z);
const home=[islands.Petals.x,islands.Petals.y];
const west=field.points.slice(0,peak),north=field.points.slice(peak+1).reverse();
const fresh=()=>visitGarden(214,{}, {spring:true});
const approach=(a=-1.75,b=0,path=west)=>
  walkTheater(fresh(),[...crossings.MayflyToPetals.points,home,...path,[x+a,z+b]]);
const tick=(j,n)=>{for(let i=0;i<n;i++)j.step({});};

test('西坡上坪，在轻斩实际落刃时断红结。只读山图，穿过北坡仍记得纸燕',()=>{
  const j=approach(),{s}=j;
  assert.equal(s.id,'Petals');
  assert.equal(s.p.floor,kiteSite.floor);
  const q=kiteView(s);
  assert.equal(q.phase,'tangled');
  assert.ok(q.hint.includes(primary('light'))&&q.hint.includes(primary('dash')));
  assert.ok(kiteView(s,{pad:true}).hint.includes(primary('dash',true)));
  assert.ok(!kiteView(s,{touch:true}).hint.includes(primary('dash')));
  const story=structuredClone(s.tide.arc),cp=j.data;
  j.press('light',0,'look');
  tick(j,7);
  assert.equal(s.p.swing.beat,0);
  assert.equal(kiteProgress(s).done,false);
  tick(j,1);
  assert.equal(s.p.swing.beat,1);
  assert.equal(kiteView(s).choice,'cut');
  assert.equal(kiteView(s).age,0);
  assert.equal(j.data,cp);
  const notes=s.notes.length;
  stepKite(s);stepKite(s);
  assert.equal(s.notes.length,notes);
  tick(j,304);
  assert.equal(kiteView(s).phase,'away');
  assert.match(kiteView(s).hint,/孩子/);
  assert.deepEqual(s.tide.arc,story);
  assert.equal(kiteProgress(j.data.state).done,false);
  j.press('map');
  const paused=kiteProgress(s);
  assert.ok(s.panel&&paused.done&&!kiteView(s).hint);
  tick(j,12);
  assert.deepEqual(kiteProgress(s),paused);
  j.press('map');
  j.press('dash',0,'look');tick(j,30);
  assert.equal(kiteView(s).choice,'cut');
  walkTheater(j,[...north.toReversed(),home]);
  assert.equal(kiteView(s),null);
  assert.equal(kiteProgress(s).choice,'cut');
});

test('从北坡来，逆风闪过会松动，回身顺风才留线。进度不写入临时档',()=>{
  const j=approach(2,0,north),{s}=j;
  j.press('dash',Math.PI,'look');tick(j,42);
  assert.equal(kiteView(s).phase,'miss');
  assert.match(kiteView(s).hint,/向东|往东/);
  assert.ok(s.p.x<x-2);
  j.press('dash',0,'look');tick(j,4);
  assert.ok(s.p.dodge&&!kiteView(s).done&&s.p.x<x);
  tick(j,6);
  assert.ok(s.p.dodge&&s.p.x>x);
  assert.equal(kiteView(s).choice,'dash');
  tick(j,300);
  assert.equal(kiteView(s).phase,'held');
  assert.match(kiteView(s).hint,/接着放/);
  j.press('light',Math.PI,'look');tick(j,45);
  assert.equal(kiteView(s).choice,'dash');
  const cp=checkpoint(s);
  assert.ok(validCheckpoint(cp));
  assert.equal(kiteProgress(cp.state).done,false);
  const other=fresh();
  other.data=cp;other.resume();tick(other,1);
  assert.equal(kiteView(other.s).phase,'tangled');
  assert.equal(kiteView(s).phase,'held');
  walkTheater(j,[...west.toReversed(),home]);
  assert.equal(kiteView(s),null);
  assert.equal(kiteProgress(s).choice,'dash');
});

test('路过、背向、偏出草结与未受理的按键无效，前踏越过红结仍能斩开',()=>{
  const j=approach(-2,1.28),s=j.s;
  j.press('dash',0,'look');tick(j,45);
  assert.equal(kiteView(s).phase,'miss');
  walkTheater(j,[[x,z],[x-1.75,z]]);
  j.press('light',Math.PI,'look');tick(j,40);
  assert.ok(!kiteView(s).done);
  walkTheater(j,[[x-.51,z]]);
  assert.ok(!kiteView(s).done);
  j.press('light',0,'look');
  assert.ok(!kiteView(s).done);
  tick(j,9);
  assert.ok(s.p.x>x&&s.p.swing.key==='draw'&&!kiteView(s).done);
  tick(j,1);
  assert.equal(kiteView(s).choice,'cut');
  for(const patch of [{spring:false},{wick:{}},{fight:{}},{death:{}},{cut:{}},{run:false},
    {id:'Mayfly'},{p:structuredClone(s.p)}]){
    const other={...s,...patch};
    stepKite(other);
    assert.equal(kiteView(other),null);
    assert.ok(!kiteProgress(other)?.done);
  }
});

test('断线或留线都能立刻走。与同坡错开红结的实步对照，原攻击与闪身没有延长',()=>{
  for(const key of ['light','dash']){
    const j=approach(),control=approach(-1.75,-3.1);
    const {s}=j,other=control.s;
    for(const actor of [j,control]){
      tick(actor,96);
      actor.press(key,0,'look');
    }
    let story=0;
    for(let i=1;i<=225;i++){
      const a=s.p.x,b=other.p.x;
      j.step({x:1,digital:true});control.step({x:1,digital:true});
      assert.ok(!s.panel&&!s.cut&&!s.freeze&&!s.fight&&!s.ending);
      assert.ok(Math.abs((s.p.x-a)-(other.p.x-b))<1e-8);
      assert.equal(s.p.swing?.key,other.p.swing?.key);
      assert.equal(s.p.dodge?.t,other.p.dodge?.t);
      assert.equal(kiteProgress(s).done,i>=(key==='light'?8:6));
      assert.equal(kiteProgress(other).done,false);
      if(kiteView(s)?.hint.includes('孩子'))story++;
    }
    assert.ok(s.p.x>x+12&&story>72);
  }
});

test('纸燕和红结共用一批，风跟模拟时钟，减动停稳，两种结局留不同实景',t=>{
  const scene=new T.Scene(),set=mountKite(scene);
  t.after(()=>{set.dispose();scene.traverse(o=>o.geometry?.dispose());});
  set.draw(fresh().s,0,{});
  assert.equal(scene.children.length,0);
  const j=approach(),{s}=j;
  function sample(state=s,reduced=false,time=state.now){
    set.draw(state,time,{mode:'play',reduced});
    assert.equal(scene.children.length,1);
    const mesh=scene.children[0],g=mesh.geometry,n=g.drawRange.count;
    const {position,dye}=g.attributes;
    assert.ok(mesh.visible&&n>0&&n%3===0&&n<=position.count&&n<=dye.count);
    assert.ok(position.array.every(Number.isFinite)&&dye.array.every(Number.isFinite));
    return position.array.slice(0,n*3);
  }
  const before=sample(),mesh=scene.children[0],fixed=sample(s,true);
  assert.equal(mesh.layers.mask,1<<paintOnlyLayer);
  assert.ok(mesh.material.depthTest&&mesh.material.forceSinglePass);
  assert.deepEqual(sample(s,false,999),before);
  tick(j,51);
  assert.notDeepEqual(sample(),before);
  assert.deepEqual(sample(s,true),fixed);
  j.press('dash',0,'look');tick(j,96);
  const lift=sample();
  assert.deepEqual(sample(s,false,0),lift);
  tick(j,255);
  const held=sample();
  const cut=approach();
  cut.press('light',0,'look');tick(cut,350);
  const meadow=sample(cut.s);
  assert.ok(Math.max(...held.filter((_,i)=>i%3===1))>4);
  assert.ok(Math.max(...meadow.filter((_,i)=>i%3===1))<1);
  assert.equal(scene.children[0],mesh);
  for(const f of [{atlas:{}},{frontGarden:true},{wardrobe:true},{scroll:{}},{mode:'title'}]){
    set.draw(s,s.now,f);assert.ok(!mesh.visible);
  }
  let materials=0;
  mesh.material.addEventListener('dispose',()=>materials++);
  set.dispose();set.dispose();set.draw(s,0,{});
  assert.ok(!mesh.visible&&materials===1);
});
