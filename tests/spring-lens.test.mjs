import test from 'node:test';
import assert from 'node:assert/strict';
import {OrthographicCamera,Vector3} from '../src/vendor/three.min.js';
import {springDistance,springLens,springGround} from '../src/game/ebb/spring-lens.js';

const {sin,cos,tan,PI}=Math;
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+' vs '+b);
const focus=f=>new Vector3(f.x,f.y,f.z);
const right=f=>new Vector3(cos(f.theta),0,-sin(f.theta));
const frame={x:227.51,y:1.15,z:-91.2,w:24,h:13.5,theta:-.47,phi:.19,vista:1};

function setView(f,camera=new OrthographicCamera(-1,1,1,-1,.1,72)){
  const {w,h,theta,phi}=f;
  Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});
  camera.position.set(f.x+32*sin(theta)*cos(phi),f.y+32*sin(phi),f.z+32*cos(theta)*cos(phi));
  camera.lookAt(focus(f));
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  return camera;
}

test('combat restores the exact orthographic view and the original ground picks',()=>{
  const camera=setView(frame);
  springLens(camera,frame);
  const f={...frame,phi:.817,vista:0};
  setView(f,camera);
  const plain=setView(f);
  springLens(camera,f);
  for(const k of ['matrixWorld','projectionMatrix','projectionMatrixInverse']){
    assert.deepEqual(camera[k].elements,plain[k].elements);
  }
  const d=plain.getWorldDirection(new Vector3());
  for(const [x,y] of [[0,0],[-1,1],[1,-1],[.84,.25]]){
    const origin=new Vector3(x,y,0).unproject(plain);
    const p=origin.clone().addScaledVector(d,(.93-origin.y)/d.y);
    const hit=springGround(camera,x,y,.93);
    close(hit.x,p.x);close(hit.y,p.z);
  }
});

test('the dolly preserves the focus plane while distant geometry shrinks continuously',()=>{
  const f={...frame,phi:.56};
  const camera=setView(f),axis=camera.getWorldDirection(new Vector3());
  const edge=focus(f).addScaledVector(right(f),f.w/2);
  let previous=Infinity;
  for(let i=0;i<=100;i++){
    const u=i/100;
    setView(f,camera);
    springLens(camera,f,u);
    const distance=camera.position.distanceTo(focus(f));
    close(distance,springDistance(f,u));
    const q=edge.clone().project(camera);
    close(q.x,1);close(q.y,0);
    const remote=edge.clone().addScaledVector(axis,27).project(camera);
    assert.ok(remote.x<previous&&remote.z>q.z&&remote.z<1);
    previous=remote.x;
    // Aim at the player, a raised deck and a reflected point below the water.
    for(const y of [.93,2.15,-1.04]){
      const point=new Vector3(f.x+3.1,y,f.z-2.4);
      const ndc=point.clone().project(camera);
      const hit=springGround(camera,ndc.x,ndc.y,y);
      close(hit.x,point.x);close(hit.y,point.z);
      close(ndc.unproject(camera).distanceTo(point),0);
    }
  }
});

test('wide and portrait reveals keep the ground, a 160 m ridge and a finite sky pick',()=>{
  for(const [ratio,h] of [[32/9,13],[16/9,15],[9/19,26]]){
    const f={...frame,w:h*ratio,h};
    const camera=setView(f);
    springLens(camera,f);
    const ray=y=>new Vector3(0,y,0).unproject(camera).sub(camera.position);
    close(ray(-1).angleTo(ray(1))*180/PI,42);
    const horizon=tan(f.phi)/tan(21*PI/180);
    assert.ok(horizon>.4&&horizon<.7);
    const ridge=focus(f).addScaledVector(new Vector3(-sin(f.theta),0,-cos(f.theta)),160);
    const peak=ridge.clone().add(new Vector3(0,17,0)).project(camera);
    assert.ok(peak.y>horizon&&peak.y<1&&peak.z<1&&peak.z>0);
    for(const y of [horizon-1e-8,horizon,horizon+1e-8,1]){
      const far=new Vector3(.76,y,1).unproject(camera);
      const sky=springGround(camera,.76,y,0);
      close(sky.x,far.x);close(sky.y,far.z);
    }
    const ground=springGround(camera,-.6,-1,f.y);
    const bottom=new Vector3(ground.x,f.y,ground.y).project(camera);
    close(bottom.y,-1);close(bottom.x,-.6);
    assert.ok(bottom.z>-1&&bottom.z<1);
  }
  assert.ok(springDistance({...frame,h:6})>=10);
});

test('a low portrait tilt keeps a foreground aim on the near bank',()=>{
  const f={...frame,w:12.3,h:26,vista:.25};
  const camera=setView(f);
  springLens(camera,f);
  const elevation=f.y+.255;
  const hit=springGround(camera,.42,-.95,elevation);
  const point=new Vector3(hit.x,elevation,hit.y);
  assert.ok(point.distanceTo(focus(f))<70);
  const ndc=point.project(camera);
  close(ndc.x,.42);close(ndc.y,-.95);
});
