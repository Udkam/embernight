import test from 'node:test';
import assert from 'node:assert/strict';
import {springBeat} from '../src/game/ebb/spring-beat.js';

const fields=['hide','open','reveal','glance','recoil','home'];
function sample(scene,elapsed,returned,reduced){
  const beat=springBeat(scene,elapsed,returned,reduced);
  const pose={};
  for(const key of fields){
    const value=beat[key];
    assert.ok(Number.isFinite(value)&&value>=0&&value<=1,
      `${scene} 第 ${elapsed} 秒的 ${key} 越界，实际为 ${value}`);
    pose[key]=value;
  }
  assert.equal(pose.home,Number(returned));
  if(returned||scene!=='Aurora')assert.equal(pose.reveal,0);
  if(scene!=='Aurora')assert.equal(pose.open,0);
  return pose;
}

test('映花庭先摊空爪，尾花露出后才瞟尾、转肩，停住时仍能看清空爪',()=>{
  const at=frame=>sample('Aurora',frame/24,false);
  assert.ok(at(5).hide>0);
  for(let frame=0;frame<=24;frame++){
    const pose=at(frame);
    for(const [key,start,end] of [['open',5,9],['reveal',10,12],['glance',12,15],['recoil',15,19]]){
      if(frame<=start)assert.equal(pose[key],0,`第 ${frame} 帧过早出现 ${key}`);
      if(frame===end)assert.equal(pose[key],1,`第 ${frame} 帧未完成 ${key}`);
    }
  }
  const hold=at(24);
  assert.ok(hold.open>0);
  assert.equal(hold.reveal,1);
  assert.deepEqual(at(24*60),hold);
});

test('先还花再走北路、重读东路或翻到其他纸页都不重演露馅，减动首帧即为终姿',()=>{
  for(const returned of [true,false]){
    for(const scene of ['Aurora','Petals','Dewfall','Mayfly','letter']){
      const end=sample(scene,1.36,returned);
      for(const elapsed of [0,.5,1.36,60]){
        sample(scene,elapsed,returned);
        assert.deepEqual(sample(scene,elapsed,returned,true),end);
      }
    }
  }
});

test('计时异常时权重保持有限，穿插回访和倒放不改变同一时刻的姿势',()=>{
  const before=sample('Aurora',11/24,false);
  for(const elapsed of [-1,NaN,Infinity,-Infinity,Number.MAX_VALUE]){
    sample('Aurora',elapsed,false);
    sample('Petals',elapsed,true);
  }
  sample('Aurora',1,true);
  sample('Dewfall',0,false);
  assert.deepEqual(sample('Aurora',11/24,false),before);
});
