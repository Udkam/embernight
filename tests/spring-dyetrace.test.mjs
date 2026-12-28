import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {dodgeArrival} from '../src/game/land.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {martenMotion} from '../src/game/ebb/marten-motion.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {springFieldAt,springFields} from '../src/game/ebb/spring-fields.js';
import {buildFieldGround} from '../src/game/ebb/spring-field-set.js';
import {springDyeTrace,waterTraceAt} from '../src/game/ebb/spring-dyetrace.js';
import {walkTheater} from './ebb-theater-replay.mjs';

const field=springFields.find(q=>q.id==='DyeFlat');
const near=(a,b,tolerance=.00004)=>assert.ok(Math.abs(a-b)<tolerance,a+' vs '+b);
function stage(t,x=247,z=-74.3){
  const game=visitGarden(214,{},{spring:true}),{s}=game;
  Object.assign(s.p,{x,y:z,floor:springFieldAt(x,z).floor,a:0,drift:0});
  game.step({});
  const scene=new T.Scene(),draw=springDyeTrace(scene);
  t.after(()=>draw.dispose());
  const mesh=scene.getObjectByName('SpringDyeTrace'),g=mesh.geometry;
  function show(options={},time=s.now){
    draw(s,time,{mode:'play',quality:2,...options});
    return mesh.visible&&g.drawRange.count>0;
  }
  function run(n,input,interval=1){
    for(let i=1;i<=n;i++){
      game.step(input);
      if(i%interval===0||i===n)show();
    }
  }
  function active(){
    const {position:p,printAt:q,dye}=g.attributes;
    const ids=new Set(g.index.array.subarray(0,g.drawRange.count));
    return [...ids].map(i=>({x:p.getX(i),h:p.getY(i),z:p.getZ(i),along:q.getX(i),
      across:q.getY(i),born:q.getZ(i),side:q.getW(i),pigment:dye.getX(i),wet:dye.getY(i)}));
  }
  assert.equal(show(),false,'no splash on spawn');
  return {s,game,run,show,draw,active,mesh,g,scene};
}
const pads=points=>points.filter(p=>p.side&&p.along===0&&p.across===0);

test('ordinary input carries the courier through both wet crossings without bringing a wake to the ferry',t=>{
  const game=visitGarden(214,{},{spring:true}),scene=new T.Scene(),draw=springDyeTrace(scene);
  t.after(()=>draw.dispose());
  const mesh=scene.getObjectByName('SpringDyeTrace');
  for(const [path,shore] of [[field.points,'Dewfall'],[field.points.toReversed(),'Mayfly']]){
    let across=0;
    walkTheater(game,path,s=>{
      draw(s,s.now,{mode:'play',quality:1});
      if(mesh.visible&&springFieldAt(s.p.x,s.p.y)?.wet>.5)across++;
    });
    assert.ok(across>120);
    assert.equal(game.s.id,shore);
    assert.ok(!mesh.visible&&!game.s.fight&&!game.s.saved);
  }
});

test('only an accepted support deposits a wave at the centre of that actual paw',t=>{
  const {run,s,active,show}=stage(t);
  run(30,{});
  assert.equal(show(),false);
  const before=s.p.openRoutes;
  const touched=[];
  for(let i=0;i<78;i++){
    run(1,{x:1});
    for(const pad of pads(active())){
      if(touched.some(p=>p.born===pad.born))continue;
      const m=martenMotion(s.p),key=pad.side<0?'L':'R';
      assert.ok(m.moving&&m['load'+key]);
      const u=m['x'+key]+.102*Math.sin(m['toe'+key]);
      const v=m['z'+key]+.102*Math.cos(m['toe'+key]);
      near(pad.born,m.t);
      near(pad.x,m.x+u*Math.sin(m.yaw)+v*Math.cos(m.yaw));
      near(pad.z,m.y-u*Math.cos(m.yaw)+v*Math.sin(m.yaw));
      touched.push(pad);
    }
  }
  assert.ok(touched.length>=3);
  for(let i=1;i<touched.length;i++){
    assert.notEqual(touched[i].side,touched[i-1].side);
    assert.ok(touched[i].x-touched[i-1].x>1.15);
  }
  const saved=structuredClone(s);
  show();show({},999);
  assert.deepEqual(structuredClone(s),saved);
  assert.equal(s.p.openRoutes,before);
  run(126,{});
  assert.equal(show(),false,'a stationary actor kept emitting water');
});

test('a sharp cut while the outside foot is loading does not stack concentric rings',t=>{
  const {run,active}=stage(t,253,-78);
  run(24,{x:1});
  run(13,{x:-.6,y:.8});
  const touched=pads(active());
  assert.ok(touched.length>=2);
  for(let i=1;i<touched.length;i++){
    const a=touched[i-1],b=touched[i];
    assert.ok(a.side!==b.side||b.born-a.born>.08);
  }
});

test('turning over the same supporting paw throws the outer spray farther, onto a real wet landing',t=>{
  function turn(direction){
    const {run,g,scene,show,mesh}=stage(t,253,-74.3);
    run(24,{x:1});run(13,{x:-.6,y:.8*direction});
    const {position:p,surge:k,printAt:q,dye}=g.attributes;
    const live=[...new Set(g.index.array.slice(0,g.drawRange.count))];
    const centre=live.findLast(i=>!q.getX(i)&&!q.getY(i));
    const index=live.findLast(i=>k.getW(i)===1);
    assert.ok(k.getY(centre)*direction<-.56);
    assert.equal(q.getZ(centre),q.getZ(index));
    near(p.getX(centre),p.getX(index));near(p.getZ(centre),p.getZ(index));
    const dx=q.getX(index),dz=q.getY(index);
    const bed=springFieldAt(p.getX(index)+dx,p.getZ(index)+dz);
    assert.ok(bed?.wet>.1&&dye.getY(index)>.1);
    near(p.getY(index)+k.getY(index),bed.floor+.012);
    const halfHeight=18.6*k.getZ(index)**2*.25;
    assert.ok(halfHeight>.07&&halfHeight<.53);
    for(let j=0;j<5;j++)assert.equal(k.getW(index+j),j+1);
    assert.equal(scene.children.length,1);
    const version=p.version;
    for(const [quality,count] of [1,2,4].entries()){
      show({quality});assert.equal(mesh.material.uniforms.beads.value,count);
      assert.equal(p.version,version);
    }
    return Math.hypot(dx,dz);
  }
  assert.ok(turn(-1)>turn(1)*1.8);
});

test('Aurora shares a single spring contact batch below the boards, never on them or during combat',t=>{
  const game=visitGarden(214,{},{spring:true}),{s}=game;
  s.id=s.tide.arc.chapter='Aurora';
  Object.assign(s.p,{x:261,y:-142.43,floor:0,a:0,drift:0});
  const scene=new T.Scene(),draw=springDyeTrace(scene);
  t.after(()=>draw.dispose());
  const mesh=scene.getObjectByName('SpringDyeTrace'),g=mesh.geometry;
  const show=opts=>draw(s,s.now,{mode:'play',quality:2,...opts});
  for(let i=0;i<46;i++){game.step(i<5?{}:{x:1});show();}
  assert.ok(!s.fight&&waterTraceAt(s,s.p)&&mesh.visible);
  assert.equal(waterTraceAt(s,{...s.p,floor:.18}),false);
  assert.equal(waterTraceAt({...s,spring:false},s.p),false);
  assert.equal(waterTraceAt({...s,fight:{}},s.p),false);
  assert.equal(waterTraceAt(s,{...s.p,y:-129}),false);
  const {position:p,surge:k,dye}=g.attributes;
  let jets=0;
  for(const i of new Set(g.index.array.slice(0,g.drawRange.count))){
    near(p.getY(i),.029);assert.equal(dye.getX(i),0);
    if(k.getW(i)===1)jets++;
  }
  assert.ok(jets>=2);assert.equal(scene.children.length,1);
  show({atlas:true});assert.ok(!mesh.visible);
  show();assert.ok(!mesh.visible);
  for(let i=0;i<45;i++){game.step({x:1});show();}
  assert.ok(mesh.visible);
  s.fight={};show();assert.ok(!mesh.visible);
});

test('a dash pulls a continuous ribbon of local mineral colour, even at zero reported walking speed',t=>{
  for(const [x,z,sign] of [[252,-79.4,-1],[265.7,-73,1]]){
    const {game,s,run,show,active,mesh,g,scene}=stage(t,x,z);
    game.press('dash');
    run(10,{x:1},5);
    assert.ok(s.p.dodge&&!s.p.speed);
    assert.ok(show({quality:0}));
    assert.equal(scene.children.length,1);
    assert.equal(mesh.layers.mask,1<<paintOnlyLayer);
    assert.ok(mesh.material.depthTest&&!mesh.material.depthWrite&&mesh.material.transparent);
    assert.ok(mesh.material.side!==T.DoubleSide||mesh.material.forceSinglePass);
    const live=active().filter(q=>!q.side&&!q.across&&q.wet>.05);
    assert.ok(live.length>=6);
    assert.ok(live.every(p=>p.pigment*sign>.6));
    assert.ok(live.at(-1).x-live[0].x>2);
    for(let i=1;i<live.length;i++){
      assert.ok(live[i].x>live[i-1].x&&live[i].x-live[i-1].x<.36);
      assert.ok(live[i].born>live[i-1].born);
    }
    run(15,{x:1});
    const wake=active().filter(q=>!q.side&&q.wet>0);
    assert.ok(wake.length>0&&g.drawRange.count/3<600);
    assert.ok(wake.every(p=>p.x<=x+dodgeArrival.distance+.01));
    assert.ok(wake.some(p=>p.across<-.5)&&wake.some(p=>p.across>.5));
    run(135,{},5);
    assert.equal(show(),false);
  }
});

test('slower views and grouped replays recover the same steps and dash as 120 Hz',t=>{
  function sample(interval){
    const {game,run,active}=stage(t);
    run(120,{x:1},interval);
    const walk=pads(active());
    game.press('dash');
    run(30,{x:1},interval);
    return [...walk,...active().filter(q=>!q.side&&!q.across)];
  }
  const full=sample(1);
  assert.ok(full.filter(p=>p.side).length>=3&&full.some(p=>!p.side));
  for(const interval of [2,4,15,52,80]){
    const other=sample(interval);
    assert.equal(other.length,full.length);
    other.forEach((p,i)=>{
      for(const key in p)near(p[key],full[i][key]);
    });
  }
});

test('the film follows the actual rising triangles, tapers on the lip and ends before dry land',t=>{
  const triangles=[];
  buildFieldGround({facet(face,colour,top){
    if(!top)return;
    for(let i=1;i<face.length-1;i++)triangles.push([face[0],face[i],face[i+1]]);
  }},field);
  function level(x,z){
    for(const [a,b,c] of triangles){
      const ax=b[0]-a[0],az=b[2]-a[2],bx=c[0]-a[0],bz=c[2]-a[2],det=ax*bz-az*bx;
      if(Math.abs(det)<1e-9)continue;
      const u=((x-a[0])*bz-(z-a[2])*bx)/det,v=(ax*(z-a[2])-az*(x-a[0]))/det;
      if(u>=0&&v>=0&&u+v<=1)return a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);
    }
    assert.fail('trace outside the actual bed');
  }
  const {s,run,active,show}=stage(t,265,-75);
  let sampled=0,faint=false,full=false;
  for(let i=0;i<12;i++){
    run(10,{x:1,y:-.54},5);
    const film=active().filter(p=>p.wet>0);
    for(const p of film){
      const q=springFieldAt(p.x,p.z);
      assert.ok(q?.wet>0&&q.edge>0);
      faint||=p.wet<.15;full||=p.wet>.88;
    }
    for(const p of film.filter((_,j)=>j%31===0)){
      const gap=p.h-level(p.x,p.z);
      assert.ok(gap>.004&&gap<.043,'film clearance '+gap);
      sampled++;
    }
  }
  assert.ok(full&&faint&&sampled>20);
  assert.equal(springFieldAt(s.p.x,s.p.y).wet,0);
  assert.ok(show(),'the last splash vanished at the dry threshold');
  run(100,{},5);
  assert.equal(show(),false);
  run(36,{x:1,y:-.54});
  assert.equal(show(),false);
});

test('pauses and extra paints hold the buffers, while discontinuities and hidden modes discard history',t=>{
  const {game,s,show,run,mesh,g,active,draw}=stage(t);
  run(44,{x:1});
  const held=active(),clock=mesh.material.uniforms.clock.value;
  const version=g.attributes.position.version;
  game.press('pause');
  for(let i=0;i<15;i++){game.step({});show({quality:i%3},33+i);}
  assert.deepEqual(active(),held);
  assert.equal(mesh.material.uniforms.clock.value,clock);
  assert.equal(g.attributes.position.version,version);
  game.press('back');
  Object.assign(s.p,{x:263,y:-75,floor:springFieldAt(263,-75).floor});
  game.step({});
  assert.equal(show(),false,'teleport painted a connecting ribbon');
  run(41,{x:-1});
  assert.ok(show());
  assert.equal(show({reduced:true}),false);
  assert.equal(show(),false,'enabling motion replayed the old footprints');
  run(36,{x:-1});
  assert.ok(show());
  s.fight={};
  assert.equal(show(),false);
  s.fight=null;
  assert.equal(show(),false);
  run(34,{x:-1});assert.ok(show());
  s.now-=.3;assert.equal(show(),false);
  assert.equal(show({frontGarden:true}),false);
  assert.equal(show({wardrobe:true}),false);
  Object.assign(s.p,{x:227,y:-91,floor:0});
  assert.equal(show(),false);
  let freed=0,geometry=0;
  mesh.material.addEventListener('dispose',()=>freed++);
  g.addEventListener('dispose',()=>geometry++);
  draw.dispose();draw.dispose();
  assert.deepEqual([freed,geometry],[1,0],'the theatre owns the geometry');
  assert.equal(show(),false);
});
