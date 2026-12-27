import test from 'node:test';
import assert from 'node:assert/strict';
import {OrthographicCamera,Scene,Vector3} from '../src/vendor/three.min.js';
import {springFrame,watchSeason,callSpring} from '../src/game/ebb/spring-season.js';
import {springHorizon} from '../src/game/ebb/spring-horizon.js';
import {springLens,springGround} from '../src/game/ebb/spring-lens.js';
import {estuaryAir,morningFields,morningLight,waterLight} from '../src/game/ebb/spring-sun.js';
import {ebbEstuarySurface as level} from '../src/game/ebb/depth.js';
import {crossings,islands} from '../src/game/ebb/delta.js';

function coast(t){
  const scene=new Scene(),draw=springHorizon(scene),ridge=scene.getObjectByName('PineBluffs');
  scene.updateMatrixWorld(true);
  t.after(()=>{draw.dispose();scene.traverse(o=>o.geometry?.dispose());});
  return {draw,ridge};
}

function turnEast(x=270,z=-77,floor=-.26){
  const s={spring:true,run:true,now:0,p:{x,y:z,floor},tide:{arc:{cleared:[]},ledger:{}}};
  watchSeason(s);
  s.now=6;
  assert.ok(callSpring(s));
  return (seconds,ratio,quality)=>{
    s.now=6+seconds;
    watchSeason(s);
    const frame={mode:'play',x,z,y:.675+floor,phi:.766,theta:0,w:15.75*ratio,h:15.75,quality};
    springFrame(s,frame,ratio);
    return {s,frame};
  };
}

test('山脚和河面使用同一雾色函数，望春进退时光色与空气浓度同步',t=>{
  const {draw,ridge}=coast(t),fields=morningFields(),view=turnEast();
  const {uniforms:u,fragmentShader:cliff}=ridge.material;
  for(const shader of [waterLight,cliff]){
    assert.equal(shader.split(estuaryAir).length,2);
    assert.equal(shader.match(/shoreMist\(/g).length,2);
  }
  assert.ok(cliff.includes('point.y-('+level+')'));
  assert.ok(waterLight.includes('fwidth(at.xz)'));
  for(const seconds of [0,.53,1.1,3.6,5.49,6.73,7.9]){
    for(const quality of [0,1,2]){
      const {s,frame}=view(seconds,16/9,quality);
      draw(s,s.now,frame);
      morningLight(fields,frame);
      assert.equal(u.shoreAir.value,fields.springWeather.value.x);
      assert.equal(u.bloom.value,fields.springWeather.value.y);
    }
  }
});

test('晒色滩、墨坊东桥与藏名檐的宽屏右岸，岩面局部坐标和水平面拾取还原同一条世界水线',t=>{
  const {ridge}=coast(t);
  // DyeFlat at the end of the wide reveal. Intersect the actual triangles,
  // not a circular approximation of the mountain range.
  // The old near corner at (323,-152) crossed the playable scroll.
  // Its replacement must be outside the 74 m mist ramp on the bridge.
  // Keep sampling the near side of the ramp from the letter courtyard.
  const [,a,b]=crossings.DewfallToRegistry.points;
  const bridge=turnEast(a[0]+.18*(b[0]-a[0]),a[1]+.18*(b[1]-a[1]),0);
  const beach=turnEast();
  const eaves=turnEast(islands.NameEaves.x,islands.NameEaves.y,0);
  const {position}=ridge.geometry.attributes,ids=ridge.geometry.index;
  const coord=i=>new Vector3().fromBufferAttribute(position,ids.getX(i));
  const origin=ridge.material.uniforms.ridgeOrigin.value;
  for(const [site,view] of [['DyeFlat',beach],['DewfallToRegistry',bridge],['NameEaves',eaves]])
  for(const ratio of [1920/1080,2560/1080]){
    const {frame}=view(659/120,ratio,2);
    const {x,y,z,phi,theta,w,h}=frame;
    const eye=new OrthographicCamera(-w/2,w/2,h/2,-h/2,.1,72);
    eye.position.set(x+32*Math.sin(theta)*Math.cos(phi),y+32*Math.sin(phi),z+32*Math.cos(theta)*Math.cos(phi));
    eye.lookAt(x,y,z);
    springLens(eye,frame);
    let far=0,mid=0;
    for(let i=0;i<ids.count;i+=3){
      const a=coord(i),b=coord(i+1),c=coord(i+2);
      for(const [u,v] of [[a,b],[b,c],[c,a]]){
        if((u.y<level)===(v.y<level))continue;
        const point=u.clone().lerp(v,(level-u.y)/(v.y-u.y));
        const screen=point.clone().applyMatrix4(ridge.matrixWorld).project(eye);
        if(screen.x<.58||screen.x>1||Math.abs(screen.y)>1||Math.abs(screen.z)>1)continue;
        const water=springGround(eye,screen.x,screen.y,level);
        point.add(origin);
        assert.ok(Math.hypot(water.x-point.x,water.y-point.z)<1e-6);
        if(Math.hypot(water.x-eye.position.x,water.y-eye.position.z)>74)far++;
        else mid++;
      }
    }
    if(view===eaves)assert.ok(mid>20);
    else {
      assert.ok(far>20);
      assert.equal(mid,0);
    }
    t.diagnostic([site,ratio.toFixed(2),far,mid].join(' '));
  }
});
