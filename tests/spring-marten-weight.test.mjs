import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {tideStage} from '../src/game/tide/stage.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {martenMotion} from '../src/game/ebb/marten-motion.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {doorway,scrollFrame,scrollState,unfolded} from '../src/game/ebb/spring-scroll-space.js';
import {scrollSignal} from '../src/game/ebb/spring-scroll-path.js';
import {scrollSample,scrollRidge} from '../src/game/ebb/spring-scroll-terrain.js';

async function rigFile(name){
  const b=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
const [base,tide,city,kit]=await Promise.all(['embernight','tide/tide','ebb/city','ebb/spring-marten'].map(rigFile));
const scene=new T.Scene(),light=lighting({info:{}},true);
const stage=mountDelta(scene,city,light,tideStage(scene,tide,light));
const cast=mount(scene,base,light,stage,kit,true);
const trial=()=>visitGarden(214,{},{spring:true});

const load=name=>JSON.parse(readFileSync(new URL('./fixtures/landscape-61-'+name+'.json',import.meta.url),'utf8'));
const tick=(j,count=1,input={})=>{for(let k=0;k<count;k++)j.step(input);};
const site=s=>unfolded(scrollState(s),s.p);
function enter(){
  const initial=load('entry').state;
  const j=visitGarden(initial.seed,{},{spring:true});
  j.data=checkpoint({...initial,spring:true,cut:null,p:{...initial.p,...doorway}});
  assert.ok(validCheckpoint(j.data));
  j.resume();tick(j);
  assert.equal(scrollSignal(j.s)?.id,'unfold');
  j.press('interact');
  assert.ok(scrollState(j.s));
  return j;
}
function reach(j,x,z,max=1600){
  for(let k=0;k<max;k++){
    const p=site(j.s),dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    if(d<.012)return;
    const v=Math.min(1,d*120/(j.s.p.pace>.69?9.06:6.614));
    j.step({x:dx/d*v,y:dz/d*v});
  }
  assert.fail('missed '+[x,z]+' from '+JSON.stringify(site(j.s)));
}
test.after(()=>light.dispose());

const axes=['weightDrop','weightLean','weightBank','weightLead'];
const step=(j,x=0,y=0)=>{
  j.step({x,y});
  return martenMotion(j.s.p);
};
function draw(j,reduced=false){
  const {s}=j,{p}=s,center={x:p.x,z:p.y,w:26,depth:19};
  const f={...center,room:s.id,mode:'play',quality:2,h:15,center,phi:.75,theta:0,reduced,scroll:scrollFrame(s,reduced)};
  const t=reduced?0:s.now,env=cast.draw(s,t,f);
  const hero=scene.children.find(o=>o.name==='Pilgrim'&&o.visible);
  hero.updateMatrixWorld(true);
  return {hero,env,t,f};
}

test('weight changes follow accepted starts, direction changes and braking in the 120 Hz simulation',()=>{
  for(const [x,y,mode] of [[1,0,'right'],[-1,0,'left'],[0,1,'reverse']]){
    const j=trial();
    tick(j,12);
    const run=step(j,0,-1);
    assert.equal(run.weightEvent?.mode,'push');
    tick(j,44,{x:0,y:-1});
    const first=step(j,x,y);
    assert.equal(first.weightEvent?.mode,mode);
    let peak=0;
    for(let i=0;i<30;i++){
      const q=step(j,x,y);
      peak=Math.max(peak,Math.abs(q.weightBank));
      for(const key of axes)assert.ok(Number.isFinite(q[key]));
    }
    assert.ok(peak>.06);
    const stop=step(j);
    assert.equal(stop.weightEvent?.mode,'stop');
    tick(j,12);
    const {s}=j,m=martenMotion(s.p);
    assert.ok(Math.abs(m.weightDrop)>.02);
    const point=()=>draw(j).hero.getObjectByName('Moonblade').matrixWorld.elements.slice();
    const blade=point();
    assert.deepEqual(point(),blade);
    assert.deepEqual(martenMotion(s.p),m);
    tick(j,10);
    const replay=martenMotion(s.p,10/120);
    for(const key of axes)assert.ok(Math.abs(m[key]-replay[key])<1e-7);
    tick(j,78);
    for(const key of axes)assert.equal(martenMotion(s.p)[key],0);
  }
});

function onBank(){
  const j=enter(),g=scrollRidge(j.s.seed,2,0),d=g.r+1.65;
  const go=(u,v)=>reach(j,g.x+u*g.ux+v*g.nx,g.z+u*g.uz+v*g.nz);
  tick(j,172);
  reach(j,0,0);reach(j,60,0);reach(j,96,0);
  go(-3.26,-d);tick(j,88);
  go(-.3,-d);go(2.24,-d);tick(j,64);
  go(1.06,-d);go(-.76,-d);
  const first=checkpoint(j.s);
  // Walk around the solid western cliff, then return to the original
  // strike point. The semicircle under the ledge is now inside rock.
  tick(j,49);go(-3.7,-d);go(-4,-9);go(-8,-14);go(-19,-14);
  go(-23,-8);go(-22,1);go(-16,5.7);
  assert.equal(scrollState(j.s).pass.sides,2);
  go(-3.2,d);tick(j,94);go(2.37,d);tick(j,75);go(.16,d);go(-.38,d);
  assert.equal(scrollState(j.s).pass.sides,3);
  return [first,checkpoint(j.s)];
}

test('the whole hook and its resampled edge clear both slopes of the opened pass',()=>{
  const point=new T.Vector3();
  for(const cp of onBank())for(const reduced of [false,true]){
    assert.ok(validCheckpoint(cp));
    const j=trial();
    j.data=cp;j.resume();
    const s=j.s,a=scrollState(s),p=s.p;
    const gap=(x,y,z)=>z-scrollSample(a,x,y).floor-.005;
    let steel=Infinity,glint=Infinity,count=0;
    const pen={base(){},ribbon(...v){
      for(const [x,y,z] of v){
        glint=Math.min(glint,gap(x,y,z));count++;
      }
    }};
    j.press('heavy');
    let swung=false;
    for(let i=0;i<98;i++){
      step(j);
      if(p.swing?.key==='cleave')swung=true;
      const {hero,env,t,f}=draw(j,reduced);
      const hook=hero.getObjectByName('PruningHook');
      for(let k=0;k<hook.geometry.attributes.position.count;k++){
        hook.getVertexPosition(k,point).applyMatrix4(hook.matrixWorld);
        steel=Math.min(steel,gap(point.x,point.z,point.y));
      }
      env.martenFx(s,t,f,env,pen,pen,false);
    }
    assert.ok(swung&&count>0,'expected a heavy swing and its trail');
    assert.ok(steel>.002,'blade clearance '+steel);
    assert.ok(glint>.002,'edge clearance '+glint);
    assert.ok(validCheckpoint(checkpoint(s)));
  }
});
