import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {GLTFLoader,Group,MeshBasicMaterial,MeshoptDecoder,Vector3} from '../src/vendor/three.min.js';
import {paintOnlyLayer} from '../src/game/lacquer.js';
import {useScrollFoot} from '../src/game/ebb/spring-scroll-foot.js';
import {scrollFrame,walkScroll} from '../src/game/ebb/spring-scroll-space.js';
import {scrollAt,scrollRidge,scrollRoots,scrollSize} from '../src/game/ebb/spring-scroll-terrain.js';
import {mountScrollSky} from '../src/game/ebb/spring-scroll-sky.js';
import {mountScrollTern} from '../src/game/ebb/spring-scroll-tern.js';

const near=(x,y,tol=1e-7)=>assert.ok(Math.abs(x-y)<tol,x+' vs '+y);
function visit(t,i=2,j=0){
  const state={inside:true,i,j,entry:1,seed:214,marks:0,home:'return',signed:false};
  const s={spring:true,now:10,seed:214,id:'Landscape',done:{},p:{x:319,y:-137,floor:0},
    fx:[],shots:[],fields:[],tide:{arc:{scroll:state},trail:[]}};
  useScrollFoot(s.p,state);
  const group=new Group(),draw=mountScrollSky({group});
  const root=group.getObjectByName('ScrollDistance');
  const ridge=scrollRidge(state.seed,i,j),d=ridge.r+1.65;
  function frame(settings={},q=scrollFrame(s,settings.reduced)){
    if(q)group.position.set(q.ox,0,q.oz);
    draw(s,s.now,{mode:'play',phi:.571,theta:0,vista:.46,w:24.24,h:13.64,
      x:s.p.x,y:s.p.floor+.675,z:s.p.y-1.05,quality:2,...settings,scroll:q});
    group.updateMatrixWorld();
    return {q,ink:group.getObjectByName('ScrollHeronInk'),echo:root.children[0].material.uniforms.wingEcho.value};
  }
  // Use the same side and ridge as the played approach. Walk around the
  // outer toe before writing on the other side. Never force a side bit.
  function step(u,n){
    const x=ridge.x+u*ridge.ux+n*ridge.nx,z=ridge.z+u*ridge.uz+n*ridge.nz;
    const bed=scrollAt(state,x,z);
    assert.ok(bed.clearance>.45);
    s.p.x=319+x-state.i*scrollSize;s.p.y=-137+z-state.j*scrollSize;s.p.floor=bed.floor;
    s.now+=.1;walkScroll(s);
    return frame();
  }
  function write(n){
    for(let k=0;k<=10;k++)step(-2.05+.41*k,n);
    for(let k=1;k<=6;k++)step(2.05-.41*k,n);
    return frame();
  }
  function open(){
    write(-d);
    assert.equal(state.pass.sides,2);
    const wall=scrollRoots(state.seed,i,j).find(p=>p.side===-Math.sign(ridge.ux));
    const end=wall.sections.at(-1).s+1;
    // The old route through the arch now hits the inside of the wall.
    // Walk beyond the whole sloping bank, including the next page.
    let u=-.41,v=-d;
    for(const [x,z] of [[u,-13.5],[-end,-13.5],[-end,13.5],[-2.05,13.5],[-2.05,d]]){
      const n=Math.ceil(Math.hypot(x-u,z-v)/.41);
      for(let k=1;k<=n;k++)step(u+(x-u)*k/n,v+(z-v)*k/n);
      u=x;v=z;
    }
    write(d);
    assert.equal(state.pass.sides,3);
    return s.now;
  }
  t.after(()=>{
    useScrollFoot(s.p,null);
    draw.dispose();
    group.traverse(o=>o.geometry?.dispose());
  });
  return {s,group,draw,root,frame,ridge,step,open,d};
}

test('横穿十公里空场，邻页候选山口不唤出低影和额外批次',t=>{
  const {s,frame,group}=visit(t);
  let seen=0;
  for(let k=0;k<10000;k++){
    s.p.x++;s.now+=.1;
    walkScroll(s);
    const {q,ink}=frame();
    if(q.pass)seen++;
    assert.equal(ink,undefined);
  }
  assert.ok(seen>0);
  assert.equal(group.children.length,1);
  t.diagnostic(seen+' nearby pass samples, no ink allocation');
});

test('折鹭预兆落在两道回纹外，脚印折返时收墨，半开只让远峰应一声',t=>{
  const {s,frame,step,d,ridge}=visit(t);
  const {ink,q}=step(-2.05,-d);
  assert.equal(q.pass.side,2);
  assert.ok(ink.visible);
  const {bearing,wing}=ink.material.uniforms;
  const dx=ink.position.x+bearing.value.x-ridge.x,dz=ink.position.z+bearing.value.y-ridge.z;
  const outward=-dx*ridge.nx-dz*ridge.nz-ridge.r;
  assert.ok(outward-wing.value.x>=3.2&&outward+wing.value.x<5.4);
  near(dx*ridge.ux+dz*ridge.uz,0);
  assert.ok(wing.value.w>0&&wing.value.w<=.24);
  const xyz=ink.geometry.attributes.position,version=xyz.version;
  for(let k=1;k<=10;k++)step(-2.05+.41*k,-d);
  assert.ok(frame().q.pass.armed&&wing.value.w<.06);
  assert.equal(xyz.version,version);
  for(let k=1;k<=6;k++)step(2.05-.41*k,-d);
  assert.equal(frame().q.pass.sides,2);
  s.now+=.45;
  assert.ok(!ink.visible&&frame().echo<-.29);
  assert.equal(frame({reduced:true}).echo,0);
  assert.equal(frame({atlas:true}).echo,0);
  s.now+=2;
  near(frame().echo,0);
  assert.ok(!ink.visible);
});

test('按真实折鹭姿势逐帧投影，近页和十公里外的头、身、展翼同轨，贴合纸面三角',t=>{
  let count=0,peak=0;
  for(const i of [2,208]){
    const {s,open,frame}=visit(t,i,i===2?0:-1),start=open();
    for(let k=0;k<=240;k++){
      s.now=start+k/60;
      const {q,ink,echo}=frame({quality:k%3});
      const bird=q.pass.bird;
      if(!bird.visible||k<12)assert.ok(!ink.visible);
      if(k>=50&&k<=168)assert.ok(ink.visible);
      if(k===83)assert.ok(echo>.98);
      if(!ink.visible)continue;
      const u=ink.material.uniforms,b=u.bearing.value,neck=u.neck.value,w=u.wing.value;
      const x=ink.matrixWorld.elements[12]+b.x,z=ink.matrixWorld.elements[14]+b.y;
      near(x,bird.x+q.ox);near(z,bird.z+q.oz);
      near(x+b.z*neck.x-b.w*neck.y,bird.head.x+q.ox);
      near(z+b.w*neck.x+b.z*neck.y,bird.head.z+q.oz);
      near(b.z,Math.cos(bird.heading));near(b.w,Math.sin(bird.heading));
      near(neck.z,bird.pitch);near(neck.w,bird.bank);near(w.z,bird.fold);
      near(w.x,bird.span*.5*Math.abs(Math.cos(bird.bank)));
      assert.ok(w.w>0&&w.w<=.34);
      const g=ink.geometry,{position,damp}=g.attributes;
      peak=Math.max(peak,g.drawRange.count/3);
      if(k%20===0){
        for(const m of new Set(g.index.array.subarray(0,g.drawRange.count))){
          const ground=scrollAt(q.state,ink.position.x+position.getX(m),ink.position.z+position.getZ(m));
          near(position.getY(m),ground.floor+.008,2e-7);
          near(damp.getX(m),ground.water);
        }
      }
      count++;
    }
  }
  assert.ok(peak<=392);
  t.diagnostic(count+' projected poses, peak '+peak+' triangles');
});

test('水影展幅与实骨在同一拍到顶，减动时展幅保持不变',async t=>{
  const data=readFileSync(new URL('../src/game/ebb/spring-scroll-tern.glb',import.meta.url));
  const asset=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    .parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
  const scene=new Group(),pose=mountScrollTern(asset,scene,{material:()=>new MeshBasicMaterial()});
  const skin=scene.getObjectByName('TingPaper'),v=new Vector3();
  t.after(()=>{skin.material.dispose();skin.geometry.dispose();});
  const {s,frame,open}=visit(t),start=open();
  function width(k,reduced=false){
    s.now=start+k/120;
    const {q,ink}=frame({reduced});
    pose(s,{scroll:q,reduced});scene.updateMatrixWorld(true);
    assert.ok(ink.visible&&scene.getObjectByName('RiverHeron').visible);
    const {bearing,wing}=ink.material.uniforms,{z:c,w:d}=bearing.value;
    // Project the animated skin in world coordinates. Reusing the
    // precomputed span here would not detect a delayed animation table.
    let hi=-Infinity,lo=Infinity;
    for(let j=0;j<skin.geometry.attributes.position.count;j++){
      skin.getVertexPosition(j,v).applyMatrix4(skin.matrixWorld);
      const offset=v.z*c-v.x*d;
      hi=Math.max(hi,offset);lo=Math.min(lo,offset);
    }
    near(hi-lo,2*wing.value.x,reduced?.01:.045);
    return [hi-lo,2*wing.value.x];
  }
  // Sample either side of the principal strokes, including halfway
  // between the 60 Hz keys. The trough at tick 114 follows the launch.
  for(const k of [92,114,144,186,244,286]){
    const widths=[-3,-2,-1,0,1,2,3].map(tick=>width(k+tick));
    function peak(index){
      const samples=widths.map(pair=>pair[index]*(k===114?-1:1));
      return samples.indexOf(Math.max(...samples));
    }
    const actual=peak(0);
    assert.ok(actual>0&&actual<6&&Math.abs(actual-peak(1))<=1,'tick '+k);
  }
  width(99);
  const still=width(45,true);
  for(const k of [99,155])assert.deepEqual(width(k,true),still);
});

test('过十公里页界时只切换相机原点，不重采同一处鸟影',t=>{
  const {s,open,frame}=visit(t,208,-1);
  s.now=open()+1.04;
  const {ink,q}=frame(),state=q.state;
  const seam=scrollSize*(state.i+.5),version=ink.geometry.attributes.position.version;
  const u=ink.material.uniforms.bearing.value;
  for(const dir of [-1,1,-1,1]){
    s.p.x=319+seam+.002*dir-state.i*scrollSize;
    walkScroll(s);
    const next=frame();
    assert.equal(next.q.i,dir>0?209:208);
    assert.strictEqual(next.ink,ink);assert.ok(ink.visible);
    near(ink.matrixWorld.elements[12]+u.x-s.p.x,q.pass.bird.x-next.q.x);
    near(ink.matrixWorld.elements[14]+u.y-s.p.y,q.pass.bird.z-next.q.z);
    assert.equal(ink.geometry.attributes.position.version,version);
  }
});

test('空场不添批次，减动、山图、战斗、归岸与重入都不重播，退出只回收一次',t=>{
  const {s,frame,draw,group,root,open}=visit(t);
  assert.equal(frame({},{...scrollFrame(s),pass:null}).ink,undefined);
  const start=open();
  s.now=start+.92;
  const {ink,q}=frame({reduced:true});
  assert.ok(ink.visible&&q.pass.bird.visible);
  assert.equal(root.children.length,3);
  assert.equal(ink.layers.mask,1<<paintOnlyLayer);
  assert.ok(ink.material.depthTest&&!ink.material.depthWrite&&ink.material.forceSinglePass);
  assert.ok(!ink.castShadow&&!ink.receiveShadow);
  const g=ink.geometry,u=ink.material.uniforms;
  const bytes=[g.index,...Object.values(g.attributes)].reduce((n,b)=>n+b.array.byteLength,0);
  assert.ok(bytes<6000);
  const version=g.attributes.position.version;
  for(let k=0;k<70;k++){
    assert.equal(frame({reduced:true}).echo,0);
    assert.strictEqual(frame({atlas:true}).ink,ink);
    assert.ok(!ink.visible);
  }
  assert.equal(g.attributes.position.version,version);
  frame({},{...q,pass:{...q.pass,bird:{visible:false}}});
  assert.ok(!ink.visible);
  for(const other of [{combat:true},{i:0,j:-1},{pass:null},
    {pass:{...q.pass,openAt:-100,halfAt:-100}},{entry:s.now}]){
    near(frame({},{...q,...other}).echo,0);
    assert.ok(!ink.visible);
  }
  const bird=q.pass.bird;
  frame({},{...q,nodes:[{kind:'echo',x:bird.x,z:bird.z}]});
  near(ink.position.x+u.clearance.value.z,bird.x);
  near(ink.position.z+u.clearance.value.w,bird.z);
  s.now=start+1.65;
  frame({reduced:true});assert.ok(!ink.visible);
  frame();assert.ok(ink.visible);
  frame({},null);assert.ok(!ink.visible&&!root.visible);
  assert.equal(group.children.length,2);
  let mats=0,geos=0;
  ink.material.addEventListener('dispose',()=>mats++);
  g.addEventListener('dispose',()=>geos++);
  draw.dispose();draw.dispose();frame();
  assert.ok(!ink.visible&&!root.visible);
  assert.equal(mats,1);assert.equal(geos,0);
  t.diagnostic(bytes+' bytes, one shared ink patch');
});
