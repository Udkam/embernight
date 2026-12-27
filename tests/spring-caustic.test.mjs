import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {springCaustic} from '../src/game/ebb/spring-caustic.js';

// Sample the shipped scalar expressions directly. The Node suite has no
// WebGL context and must not depend on a second hand-tuned copy of the field.
const {abs,sin,cos,min,max,sqrt,hypot,PI}=Math;
const clamp=(x,a,b)=>min(b,max(a,x));
function smoothstep(a,b,x){
  const t=clamp((x-a)/(b-a),0,1);
  return t*t*(3-2*t);
}
const body=springCaustic.slice(springCaustic.indexOf('{')).replace(/\bfloat\b/g,'let');
const sample=runInNewContext('(function(world,foot,age,power,fray)'+body+')',
  {sin,cos,abs,min,max,sqrt,smoothstep,clamp,vec3:(r,g=r,b=r)=>[r,g,b]});
const foot={x:227,y:-91};
function light(x,z,t,wet=.58,power=1){
  return sample({x:foot.x+x,y:.27,z:foot.y+z},foot,t,power,wet);
}

test('caustics are self-contained, additive and anchored to the world trigger',()=>{
  assert.match(springCaustic,/vec3 springCaustic\(vec3 world,vec2 foot,float age,float power,float fray\)/);
  assert.doesNotMatch(springCaustic,/uniform|texture|gl_Frag|#include|discard/);
  for(const t of [-1,0,5.8,10])assert.deepEqual(light(.7,-.3,t),[0,0,0]);
  for(const t of [.26,.8,1.6,3.9,5.52]){
    for(const [x,z] of [[0,0],[.12,-.08],[6,8],[-10,0],[0,12]])assert.deepEqual(light(x,z,t),[0,0,0]);
    for(let i=-40;i<=40;i++){
      const x=i*.125,z=sin(i*.23)*2.67;
      const rgb=light(x,z,t),dim=light(x,z,t,.58,.5);
      const moved=sample({x:249+x,y:2.3,z:-104+z},{x:249,y:-104},t,1,.58);
      assert.deepEqual(light(x,z,t,.58,0),[0,0,0]);
      assert.ok(rgb[0]>=rgb[1]&&rgb[1]>=rgb[2]&&rgb[2]>=0&&rgb[0]<1.7);
      assert.ok(rgb.every((v,k)=>abs(v*.5-dim[k])<1e-8&&abs(v-moved[k])<1e-8));
    }
  }
});

test('the gather stays near the paws, outruns neither the tide nor the fade',()=>{
  function extent(t){
    let peak=0,furthest=0,sum=0;
    const power=smoothstep(0,.43,t)*(1-smoothstep(4.37,5.84,t));
    for(let i=-48;i<=48;i++)for(let j=-48;j<=48;j++){
      const x=i/5,z=j/5,r=light(x,z,t,.6,power)[0];
      if(r>.06)furthest=max(furthest,hypot(x,z));
      peak=max(peak,r);sum+=r;
    }
    return {peak,furthest,sum};
  }
  const hint=extent(.21),gather=extent(.45),wave=extent(.71),sky=extent(2.6);
  assert.ok(hint.peak>.08&&hint.furthest<2&&gather.peak>hint.peak&&gather.furthest<1.6);
  assert.ok(wave.furthest>2&&wave.furthest<4);
  assert.ok(sky.furthest>7&&sky.furthest<10&&sky.sum>wave.sum*2);
  assert.ok(extent(5.42).sum<sky.sum*.08);
});

test('thin reflected folds travel continuously, leave openings and favour damp cuts',t=>{
  for(const time of [1.18,2.8,4.07]){
    let dry=0,wet=0,tick=0,later=0,bright=0,filled=0;
    const rows=26,points=113;
    for(let i=0;i<rows;i++){
      const radius=.6+i*.31;
      let row=0;
      for(let j=0;j<points;j++){
        const angle=2*PI*j/points,x=radius*cos(angle),z=radius*sin(angle);
        const red=light(x,z,time)[0];
        if(red>.12)row++;
        dry+=light(x,z,time,0)[0];
        wet+=light(x,z,time,1)[0];
        tick+=abs(red-light(x,z,time+1/120)[0]);
        later+=abs(red-light(x,z,time+.36)[0]);
      }
      bright+=row;filled=max(filled,row/points);
    }
    const coverage=bright/(rows*points);
    t.diagnostic(time+'s lit '+(coverage*100).toFixed(1)+'%, fullest arc '+(filled*100).toFixed(1)+'%');
    assert.ok(coverage>.025&&coverage<.24&&filled<.58,'a full ring or a dense wash');
    assert.ok(tick>0&&tick<later*.33,'motion jumps or freezes');
    assert.ok(wet>1.3*dry&&dry>0,'stone grain does not affect the light');
  }
});
