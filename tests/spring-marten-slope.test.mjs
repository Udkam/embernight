import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {lighting} from '../src/game/lacquer.js';
import {mount} from '../src/game/rig.js';
import {mountDelta} from '../src/game/ebb/stage.js';
import {tideStage} from '../src/game/tide/stage.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {enterScroll,inWindow,scrollFrame,scrollState} from '../src/game/ebb/spring-scroll-space.js';
import {scrollAt,scrollRidge} from '../src/game/ebb/spring-scroll-terrain.js';
import {martenMotion} from '../src/game/ebb/marten-motion.js';
import {poseMartenPaws} from '../src/game/ebb/marten-paws.js';
import {clearanceMesh} from './surface-clearance.mjs';

async function model(name){
  const b=readFileSync(new URL('../src/game/'+name+'.glb',import.meta.url));
  const loader=new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder);
  return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
const [base,tide,city,kit]=await Promise.all(['embernight','tide/tide','ebb/city','ebb/spring-marten'].map(model));
const scene=new T.Scene(),light=lighting({info:{}},true);
after(()=>light.dispose());
const stage=mountDelta(scene,city,light,tideStage(scene,tide,light));
const cast=mount(scene,base,light,stage,kit,true);
const vec=(...a)=>new T.Vector3(...a),point=vec(),parts={};
let root;

function draw(s,reduced){
  const {p}=s,q=scrollFrame(s,reduced),center={x:p.x,z:p.y,w:26,depth:19};
  cast.draw(s,reduced?0:s.now,{...center,room:s.id,mode:'play',h:15,center,phi:.75,theta:0,reduced,scroll:q});
  if(!root){
    root=scene.children.find(o=>o.name==='Pilgrim'&&o.visible);
    root.traverse(o=>parts[o.name]=o);
  }
  root.updateMatrixWorld(true);
  const lamp=s.tide.route==='turn'?stage.parts.ServiceLamp:stage.parts.TideWick;
  const grip=lamp.getObjectByName('LampGrip').getWorldPosition(vec());
  assert.ok(grip.distanceTo(parts.WristL.localToWorld(vec(.001,-.093,.055)))<1e-6);
  const core=lamp.getObjectByName('LampCalyx').localToWorld(vec(0,-.271,0));
  for(const name of ['HaunchL','HockL','PawL']){
    const leg=parts[name];
    let gap=Infinity;
    for(let i=0;i<leg.geometry.attributes.position.count;i++){
      leg.getVertexPosition(i,point).applyMatrix4(leg.matrixWorld);
      gap=Math.min(gap,point.distanceTo(core));
    }
    assert.ok(gap>.14,'上坡抬腿碰到灯腹 '+[name,gap]);
  }
  assert.equal(root.position.x,p.x);
  assert.equal(root.position.z,p.y);
  return q;
}

// Build the reference from the indexed draw mesh, not the ankle probes.
function ground(q){
  const tile=stage.scrollTiles(q).find(t=>t.i===q.i&&t.j===q.j);
  const g=tile.root.getObjectByName('ScrollLeaf').geometry,surface=clearanceMesh();
  const v=i=>vec().fromBufferAttribute(g.attributes.position,g.index.getX(i)).toArray();
  for(let i=0;i<g.index.count;i+=3)surface.add([v(i),v(i+1),v(i+2)]);
  const x=q.ox+tile.root.position.x,z=q.oz+tile.root.position.z;
  return mesh=>{
    let low=Infinity;
    for(let i=0;i<mesh.geometry.attributes.position.count;i++){
      mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
      const y=surface.heights(point.x-x,point.z-z)[0];
      low=Math.min(low,point.y-y);
    }
    return low;
  };
}

function bank(side){
  const j=visitGarden(214,{},{spring:true}),s=j.s;
  s.id=s.tide.arc.chapter='Landscape';
  s.seen.Landscape=true;
  assert.ok(enterScroll(s));
  const a=scrollState(s),p=scrollRidge(a.seed,2,0);
  a.i=p.i;a.j=p.j;
  const pos=(u,v)=>({x:p.x+p.ux*u+side*p.nx*v,z:p.z+p.uz*u+side*p.nz*v});
  const d=p.r+1.65,start=pos(-3.44,d+.55);
  Object.assign(s.p,inWindow(a,start),{a:Math.atan2(p.uz+.024*side*p.nz,p.ux+.024*side*p.nx),
    floor:scrollAt(a,start.x,start.z).floor});
  for(let k=0;k<60;k++)j.step({});
  return {j,s,pos,d};
}

for(const reduced of [false,true]){
  test('阿缺两岸举灯、接羽、穿口下坡与收步，脚垫贴住各自的纸面 '+(reduced?'减动':'普通'),t=>{
    let low=Infinity,contact=0,drop=0,hipStep=0,count=0;
    for(const side of [1,-1]){
      const {j,s,pos,d}=bank(side);
      const below=ground(draw(s,reduced));
      let prev,hip;
      const lengths=['ShinL','ShinR','HeelL','HeelR'].map(name=>[parts[name],parts[name].position.clone()]);
      function measure(rest=false){
        const q=draw(s,reduced),p=s.p,m=martenMotion(p);
        const h=root.position.y-p.floor;
        for(const [bone,at] of lengths)assert.ok(bone.position.equals(at));
        if(hip!=null)hipStep=Math.max(hipStep,Math.abs(h-hip));
        hip=h;
        let bottom=Infinity;
        for(const key of ['L','R']){
          const pad=below(parts['Paw'+key]),joint=below(parts['Hock'+key]);
          low=Math.min(low,pad,joint);bottom=Math.min(bottom,pad,joint);
          if(m['padload'+key])contact=Math.max(contact,pad);
          if(rest){
            assert.ok(Math.abs(pad-.002)<.003,'站定时左右脚各自落地 '+[side,key,pad]);
            const up=vec(0,1,0).transformDirection(parts['Heel'+key].matrixWorld);
            assert.ok(up.y<.98&&up.y>.84,'脚掌沿坡倾斜');
          }
        }
        if(prev!=null)drop=Math.max(drop,prev-bottom);
        prev=bottom;count++;
        return q;
      }
      function wait(n){
        for(let k=0;k<n;k++)j.step({});
        prev=hip=null;
        return measure(true);
      }
      function go(u,v,speed){
        const target=pos(u,v);
        for(let i=0;i<200;i++){
          const q=scrollFrame(s),x=target.x-q.x,z=target.z-q.z,r=Math.hypot(x,z);
          if(r<.005)return;
          const f=Math.min(speed/r,120/(s.p.pace>.69?9.06:6.614));
          j.step({x:x*f,y:z*f});measure();
        }
        assert.fail('未走到目标 '+[u,v]);
      }
      j.press('interact');
      assert.equal(measure(true).pass.offer.at,s.now);
      wait(51);wait(79);
      go(-2.052,d+.19,.51);go(-.38,d,.63);
      assert.ok(scrollFrame(s).pass.offer.caughtAt>0);
      assert.equal(wait(349).pass.sides,3);
      go(0,d-.94,.72);go(0,.2,1);go(0,-d,1);go(.17,-d-4.1,1);
      assert.ok(scrollState(s).pass.crossed);
      for(let k=0;k<39;k++){j.step({});measure();}
    }
    t.diagnostic(count+' 帧，最低余量、最大承重间隙、单步回落、髋高变化 mm '+
      [low,contact,drop,hipStep].map(a=>(a*1000).toFixed(2)).join(' / '));
    assert.ok(low>=-.001&&contact<.006);
    assert.ok(drop<.023&&hipStep<.027);
  });
}

test('原地、跨页和历史姿势按各自根部采样，平地与战斗保留原解',()=>{
  const {s}=bank(1),p=s.p,q=draw(s,false);
  const at=(scroll,floor=p.floor,shift=0)=>{
    root.position.set(p.x+shift,floor,p.y);
    poseMartenPaws({parts,root},{...p,floor},martenMotion(p),{scroll});
    root.updateMatrixWorld(true);
    return [root,parts.PawL,parts.PawR].flatMap(o=>{
      const a=o.matrixWorld.toArray();
      a[12]-=shift;
      return a;
    });
  };
  const base=at(null),banked=at(q);
  assert.notDeepEqual(banked,base);
  assert.deepEqual(at({...q,combat:true}),base);
  assert.deepEqual(at({...q,x:0,z:-48}),banked);
  const next=at({...q,i:q.i+1,ox:q.ox-48},p.floor,-48);
  assert.ok(next.every((v,k)=>Math.abs(v-banked[k])<1e-9));
  assert.deepEqual(at({...q,ox:p.x,oz:p.y+48},0),at(null,0));
  assert.deepEqual(at(q),banked);
});
