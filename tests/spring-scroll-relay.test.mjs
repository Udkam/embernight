import test from 'node:test';
import assert from 'node:assert/strict';
import {scrollAt,scrollPage,scrollSize} from '../src/game/ebb/spring-scroll-terrain.js';
import {inWindow} from '../src/game/ebb/spring-scroll-space.js';
import {walkPass,passFrame} from '../src/game/ebb/spring-scroll-pass.js';
import {scrollLook} from '../src/game/ebb/spring-scroll-view.js';

// Seed 214, uninterrupted travel at 120 Hz. The page changes before the
// first ridge lets go. At that instant the next one is already in range.
const stride=4/53;
const seams=[
  {tick:4908,i:-5,j:0,dx:-1,dz:0,steps:355},
  {tick:7431,i:-8,j:-1,dx:0,dz:-1,steps:334}
];

function approach({i,j,dx,dz,steps},reduced,ratio){
  const state={seed:214,i,j,marks:0},live={},s={now:8};
  return (offset,pause=0)=>{
    const x=i*scrollSize+dx*(steps+offset)*stride;
    const z=j*scrollSize+dz*(steps+offset)*stride;
    const local=inWindow(state,{x,z}),page=scrollPage(state,local.x,local.y);
    state.i=page.i;state.j=page.j;
    const {floor,clearance}=scrollAt(state,x,z);
    assert.ok(clearance>.377,'route clipped a mountain');
    s.now+=pause||1/120;
    walkPass(s,state,live,x,z);
    const pass=passFrame(s,state,live,x,z,reduced);
    assert.ok(pass);
    assert.equal(state.pass,undefined);
    const p={...inWindow(state,{x,z}),floor,drift:Math.atan2(dz,dx),speed:pause?0:120*stride};
    const sheet={state,x,z,pass,entry:0,ask:-100,sign:-100};
    const look=scrollLook(sheet,p,s.now,ratio,reduced);
    // Strip accepted movement and page translation from the camera target.
    const view={...look,x:look.x-p.x,z:look.z-p.y,y:look.y-floor};
    return {page:[page.i,page.j],ridge:[pass.i,pass.j],view};
  };
}

for(const seam of seams)test('相邻山口交接时保留行走视角，步 '+seam.tick,()=>{
  const {i,j,dx,dz}=seam,next=[i+dx,j+dz];
  for(const reduced of [true,false])for(const ratio of [16/9,21/9]){
    const move=approach(seam,reduced,ratio);
    const start=move(-72);
    assert.deepEqual(start.page,[i,j]);
    for(let k=-71;k<=-2;k++)move(k);
    const before=move(-1),after=move(0);
    assert.deepEqual(before.page,next);
    assert.deepEqual(before.ridge,[i,j]);
    assert.deepEqual(after.ridge,next);
    assert.deepEqual(after.view,before.view);

    let prev=after.view;
    for(let step=1;step<=60;step++){
      const {view,ridge}=move(step);
      assert.deepEqual(ridge,next);
      assert.ok(Math.abs(view.phi-prev.phi)<Math.PI/180,'pitch jumped');
      assert.ok(Math.hypot(view.x-prev.x,view.y-prev.y,view.z-prev.z)<2*stride,'aim jumped');
      assert.ok(Math.abs(view.theta-prev.theta)<Math.PI/180,'bearing jumped');
      assert.ok(Math.abs(view.w/prev.w-1)<.0125,'zoom jumped');
      if(reduced&&step===13)assert.deepEqual(move(step,2).view,view);
      prev=view;
    }
    // The arrival must finish. A fresh view at the same place should agree.
    assert.ok(Math.abs(prev.phi-after.view.phi)>.05);
    assert.deepEqual(prev,approach(seam,reduced,ratio)(60).view);
  }
});
