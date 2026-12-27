import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from '../src/vendor/three.min.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {rootReady,rootGate} from '../src/game/ebb/nursery-way.js';
import {callSpring,inSpring,springFrame,springSight,watchSeason} from '../src/game/ebb/spring-season.js';
import {morningFields,morningLight} from '../src/game/ebb/spring-sun.js';
import {springVeins} from '../src/game/ebb/spring-veins.js';
import {lighting,paintOnlyLayer} from '../src/game/lacquer.js';

const visit=()=>visitGarden(214,{}, {spring:true});
const ticks=(j,n,move={})=>{for(let i=0;i<n;i++)j.step(move);};
function frame(j,ratio=16/9,reduced=false,props={}){
  const f={mode:'play',x:225,y:1,z:-93,h:14,w:14*ratio,theta:.12,phi:.97,quality:1,reduced,...props};
  springFrame(j.s,f,ratio);
  return f;
}

test('the low opening gives control back on actual movement and never leaks to the other garden',()=>{
  const j=visit(),old=visitGarden(214);
  assert.equal(frame(j).vista,1);
  assert.equal(frame(j,1,true).vista,0);
  assert.equal(frame(j,1,false,{wardrobe:true}).vista,undefined);
  assert.equal(frame(old).vista,undefined);
  assert.equal(callSpring(old.s),false);
  ticks(j,1,{x:0,y:-1});
  ticks(j,46,{x:0,y:-1});
  assert.ok(frame(j).vista<1&&frame(j).vista>.31);
  ticks(j,52,{x:0,y:-1});
  assert.equal(frame(j).vista,.31);
  assert.equal(frame(j,390/844).vista,.18);
  assert.ok(j.s.p.y< -92);
});

test('a vision is a simulation-clock effect only, unaffected by the number of draws',()=>{
  const j=visit(),twin=visit();
  const mark=structuredClone(j.s);
  assert.equal(j.press('springSight'),true);
  assert.deepEqual(structuredClone(j.s),mark);
  assert.equal(twin.press('springSight'),true);
  const fields=morningFields();
  let previous=0;
  for(let i=0;i<720;i++){
    ticks(j,1);
    const f=frame(j);
    morningLight(fields,f);
    assert.equal(f.sunrise.radius,fields.springWeather.value.z);
    assert.ok(f.sunrise.radius>=previous);
    previous=f.sunrise.radius;
  }
  ticks(twin,720);
  assert.deepEqual(springSight(j.s),springSight(twin.s));
  assert.equal(springSight(j.s).sunrise.radius,186);
  assert.equal(rootReady(j.s),false);
  assert.equal(j.s.p.openRoutes&rootGate,0);
  assert.deepEqual(j.s.tide.ledger,mark.tide.ledger);
  assert.equal(j.press('springSight'),true);
  ticks(j,96);
  assert.equal(springSight(j.s).bloom,0);
  assert.equal(springSight(j.s).playing,false);
  assert.equal(frame(j).vista,.31);
  assert.equal(j.s.saved,twin.s.saved);
});

test('the waterline stays on the cast point, fades on cancel and does not decide combat',()=>{
  const j=visit();
  const {x,y}=j.s.p;
  j.press('springSight');
  ticks(j,155);
  assert.equal(frame(j).vista,1);
  ticks(j,94,{x:1,y:0});
  const v=frame(j);
  assert.equal(v.sunrise.x,x);
  assert.equal(v.sunrise.z,y);
  assert.ok(v.survey>0&&v.survey<1);
  j.press('pause');
  const before=springSight(j.s);
  assert.equal(j.press('springSight'),false);
  ticks(j,43);
  assert.deepEqual(springSight(j.s),before);
  j.press('back');
  j.s.fight={key:'undertowAurora'};
  watchSeason(j.s);
  assert.equal(inSpring(j.s),false);
  assert.equal(frame(j).vista,undefined);
  assert.equal(springSight(j.s).playing,false);
  assert.equal(j.press('springSight'),false);
  j.s.fight=null;
  watchSeason(j.s);
  assert.equal(springSight(j.s).playing,false);
});

test('after the story closes, morning stays while a second wave can run independently',()=>{
  const j=visit(),{s}=j;
  s.tide.ledger.undertowAurora='won';
  s.tide.arc.cleared.push('undertowAurora');
  s.panel={type:'talk'};
  watchSeason(s);
  assert.equal(springSight(s).playing,false);
  s.panel=null;
  watchSeason(s);
  const start=springSight(s);
  assert.ok(start.playing&&start.home);
  assert.equal(start.sunrise.radius,0);
  assert.equal(springSight(s,true).playing,false);
  assert.equal(springSight(s,true).bloom,1);
  ticks(j,980);
  const done=springSight(s);
  assert.equal(done.bloom,1);
  assert.equal(done.playing,false);
  assert.equal(done.sunrise.radius,186);
  j.press('springSight');
  ticks(j,130);
  const again=springSight(s);
  assert.ok(again.sunrise.pulseRadius>0&&again.sunrise.pulseRadius<13);
  assert.equal(again.bloom,1);
  assert.equal(again.sunrise.radius,186);
  assert.equal(again.sunrise.reveal,1);
  assert.ok(rootReady(s));
});

test('reduced motion is a still warm vista with no spontaneous camera or airborne material',()=>{
  const j=visit();
  assert.equal(frame(j,1,true).vista,0);
  j.press('springSight');
  const f=frame(j,1,true);
  assert.equal(f.bloom,1);
  assert.equal(f.sunrise.radius,186);
  assert.equal(f.sunrise.strength,0);
  assert.equal(f.sunrise.pulseRadius,0);
  const g=new Group(),draw=springVeins(g);
  draw(j.s,12,f);
  assert.equal(g.children[0].visible,false);
  j.press('springSight');
  assert.equal(frame(j,1,true).vista,0);
  assert.equal(frame(j,1,true).bloom,0);
  draw.dispose();
});

test('the two world-space canopy draws use the tree heart, depth and quality, no reflection or shadow',()=>{
  const j=visit(),g=new Group(),draw=springVeins(g),tree=g.children[0];
  draw(j.s,0,frame(j));
  assert.equal(tree.visible,false);
  j.press('springSight');
  ticks(j,351);
  const f=frame(j),counts=[];
  for(const quality of [0,1,2]){
    draw(j.s,0,{...f,quality});
    assert.ok(tree.visible);
    assert.equal(tree.children.length,2);
    let count=0;
    for(const mesh of tree.children){
      const a=mesh.geometry.attributes;
      assert.equal(a.color,undefined);
      assert.equal(mesh.layers.mask,1<<paintOnlyLayer);
      assert.equal(a.position.count,a.wood.count);
      assert.ok(a.position.array.every(Number.isFinite));
      assert.ok(mesh.geometry.index.array.every(i=>i<a.position.count));
      assert.ok(mesh.geometry.drawRange.count<=mesh.geometry.index.count);
      count+=mesh.geometry.drawRange.count/3;
    }
    counts.push(count);
  }
  assert.ok(counts[0]<counts[1]&&counts[1]<counts[2]&&counts[2]<30000);
  const [bark,dust]=tree.children,u=bark.material.uniforms;
  assert.equal(bark.material.depthWrite,true);
  assert.equal(dust.material.depthWrite,false);
  assert.deepEqual(u.destination.value.toArray(),[249.5,10.8,-166.5]);
  assert.equal(u.source.value.x,227);
  assert.equal(u.source.value.z,-91);
  assert.ok(u.advance.value>1);
  j.press('springSight');
  ticks(j,89);
  draw(j.s,0,frame(j));
  assert.equal(tree.visible,false);
  let releases=0;
  for(const mesh of tree.children)mesh.material.addEventListener('dispose',()=>releases++);
  draw.dispose();draw.dispose();
  assert.equal(releases,2);
});

test('only permanently unprinted garden surfaces elide unused mural shading',()=>{
  const l=lighting({info:{}},true),m=l.material(),actor=l.material(1);
  const prepare=m=>{const s={fragmentShader:m.fragmentShader};m.onBeforeCompile(s);return s.fragmentShader;};
  const original=prepare(m),key=m.customProgramCacheKey();
  assert.match(original,/texture2D\(panelArt,/);
  m.uniforms.printGain.value=0;
  assert.equal(prepare(m),original);
  m.uniforms.printGain={value:0};
  assert.notEqual(m.customProgramCacheKey(),key);
  const plain=prepare(m);
  assert.doesNotMatch(plain,/texture2D\(panelArt,/);
  assert.match(plain,/dayEdge\(world.xz/);
  // Several garden props replace the complete uniform set after construction.
  m.uniforms={};
  assert.equal(m.customProgramCacheKey(),key);
  assert.equal(prepare(m),original);
  actor.uniforms.printGain={value:0};
  assert.match(prepare(actor),/texture2D\(panelArt,/);
  l.dispose();
});
