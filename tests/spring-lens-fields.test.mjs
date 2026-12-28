import test from 'node:test';
import assert from 'node:assert/strict';
import {OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {springFields} from '../src/game/ebb/spring-fields.js';
import {kiteSite,kiteView} from '../src/game/ebb/spring-kite.js';
import {paintKite} from '../src/game/ebb/spring-kite-paper.js';
import {driftView} from '../src/game/ebb/spring-petal-drift.js';
import {gardenView} from '../src/game/ebb/garden-frame.js';
import {springFrame} from '../src/game/ebb/spring-season.js';
import {springLens} from '../src/game/ebb/spring-lens.js';
import {walkTheater} from './ebb-theater-replay.mjs';

const {sin,cos,abs,max}=Math;
const visit=()=>visitGarden(214,{},{spring:true});
const hill=springFields.find(q=>q.id==='WindField'),bed=springFields.find(q=>q.id==='DyeFlat');
const ticks=(j,n)=>{for(let i=0;i<n;i++)j.step({});};
function stop(south=false){
  const end=south?[[257.55,-75.95],[258.06,-74.3]]:[[257.12,-74.3]];
  const j=walkTheater(visit(),[...bed.points.slice(0,5),...end]);
  ticks(j,20);
  assert.ok(driftView(j.s).canTouch);
  return j;
}
// Settled walking request, upstream of the field and V lenses. A plain
// copy of the feet has no live visit marker and supplies the control view.
function frame(s,ratio=16/9,reduced=false){
  const p=s.p,w=max(22.77,12.837*ratio)*1.056;
  const f=gardenView(s,ratio,{x:p.x,z:p.y,w,theta:0,phi:.766},null,reduced);
  Object.assign(f,{mode:'play',room:s.id,z:f.z-.381,y:p.floor+.675,h:f.w/ratio,reduced});
  springFrame(s,f,ratio);
  return f;
}
function camera(f){
  const {x,y,z,w,h,phi,theta}=f;
  const eye=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
  eye.position.set(x+32*sin(theta)*cos(phi),y+32*sin(phi),z+32*cos(theta)*cos(phi));
  eye.lookAt(x,y,z);
  eye.updateMatrixWorld();
  springLens(eye,f);
  return eye;
}
function clear(eye,field,x,y,z){
  const point=new Vector3(x,y,z),ndc=point.clone().project(eye);
  const ray=new Vector3(ndc.x,ndc.y,-1).unproject(eye).sub(point);
  for(let i=1;i<=96;i++){
    const t=i/96,q=field.sample(x+t*ray.x,z+t*ray.z);
    if(q.edge>=0)assert.ok(q.floor<y+t*ray.y,'terrain crosses the sightline');
  }
  return ndc;
}

test('风骨坪在红结与飞燕之间留出东侧空间，放飞后退回原机位',()=>{
  const {x,z}=kiteSite,peak=hill.points.findIndex(([a,b])=>a===x&&b===z);
  const j=walkTheater(visit(),[...crossings.MayflyToPetals.points,[islands.Petals.x,islands.Petals.y],
    ...hill.points.slice(0,peak),[x-2.3,z]]);
  ticks(j,40);
  const s=j.s,p=s.p;
  for(const step of [0,184]){
    if(step){j.press('light',0,'look');ticks(j,step);}
    const q=kiteView(s);
    assert.equal(q.choice,step?'cut':null);
    for(const ratio of [16/9,21/9]){
      const f=frame(s,ratio),eye=camera(f),old=frame({...s,p:{...p}},ratio);
      assert.equal(f.theta,old.theta);
      assert.ok(f.phi<old.phi-.07&&f.phi>.35);
      const paw=clear(eye,hill,p.x,p.floor+.08,p.y),knot=clear(eye,hill,x,q.floor+.26,z);
      assert.ok(paw.x>-.27&&knot.x>paw.x+.08);
      let wing=0;
      paintKite(q,false,(_,points)=>{
        for(const [u,y,v] of points)if(y>2){
          const a=new Vector3(x+u,q.floor+y,z+v).project(eye);
          assert.ok(a.x<.70&&a.y<.84,'paper under the minimap or beyond the top edge');
          wing++;
        }
      });
      assert.ok(wing>100);
    }
  }
  ticks(j,190);
  assert.deepEqual(frame(s),frame({...s,p:{...p}}));
});

test('晒色滩向东、向南捧花保留原输入方向，停步、触水、托起分段构图',()=>{
  for(const south of [false,true]){
    const j=stop(south),s=j.s,p=s.p;
    const wait=frame(s),old=frame({...s,p:{...p}}),quiet=frame(s,16/9,true);
    assert.ok(wait.phi<old.phi&&wait.h<old.h);
    j.press('interact');
    assert.deepEqual(frame(s),wait);
    ticks(j,90);
    const q=driftView(s),held=frame(s);
    assert.equal(q.phase,'lift');
    assert.equal(held.theta,old.theta);
    assert.ok(held.h<wait.h-2.5&&held.phi<wait.phi);
    assert.ok(south?held.phi>.30:held.phi<.29);
    assert.deepEqual(frame(s,16/9,true),quiet);
    for(const ratio of [16/9,21/9]){
      const f=frame(s,ratio),eye=camera(f);
      const paw=clear(eye,bed,p.x,p.floor+.08,p.y),flower=clear(eye,bed,q.x,q.y,q.z);
      assert.ok((flower.x-paw.x)*ratio*450>54&&abs(flower.y)<.38);
      assert.ok(abs(f.w-ratio*f.h)<1e-8&&f.center.w===f.w&&f.center.x===f.x&&f.center.z===f.z);
    }
    j.press('map');
    assert.equal(s.panel.type,'folio');
    assert.deepEqual(frame(s),old);
    j.press('map');
    assert.deepEqual(frame(s),held);
    j.press('springSight');ticks(j,116);
    assert.equal(frame(s).survey,1);
    assert.ok(frame(s).h>14);
  }
});

test('捧花途中反闪入靛，染色不能打断收镜或重新推近',()=>{
  const j=stop(),s=j.s;
  j.press('interact');ticks(j,90);
  const a=-2.03;
  let previous=frame(s),bloom=false;
  j.press('dash',a,'look');
  for(let i=0;i<72;i++){
    j.step({x:cos(a),y:sin(a)});
    const f=frame(s);
    if(i<24&&driftView(s)?.phase==='bloom')bloom=true;
    assert.ok(abs(f.phi-previous.phi)<.006&&f.h>=previous.h-1e-8&&f.h-previous.h<.18);
    assert.deepEqual(frame(s),f);
    previous=f;
  }
  assert.ok(bloom);
  assert.deepEqual(previous,frame({...s,p:{...s.p}}));
});

test('望春过程中走过花心，远眺缓退时支路仍让镜',()=>{
  const j=stop(),s=j.s;
  j.press('springSight');ticks(j,116);
  for(let i=0;i<48;i++)j.step({x:1});
  const walk=frame(s);
  assert.ok(walk.survey>0&&walk.survey<1);
  assert.ok(driftView(s)?.visible);
  j.press('map');
  assert.equal(s.panel.type,'folio');
  assert.deepEqual(frame(s),walk);
});
