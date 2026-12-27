import test from 'node:test';
import assert from 'node:assert/strict';
import {STEP} from '../src/game/journey.js';
import {dodgeArrival,groundWalkSpeed,wrap} from '../src/game/land.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {martenMotion} from '../src/game/ebb/marten-motion.js';
import {martenSample} from '../src/game/ebb/spring-marten.js';

const directions=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]]
  .map(([x,y])=>({x,y}));
const angle=d=>Math.atan2(d.y,d.x);
const trial=()=>visitGarden(214,{},{spring:true});
const close=(a,b,label)=>assert.ok(Math.abs(a-b)<1e-7,`${label}，实测 ${a}，预期 ${b}`);

function running(dir){
  const j=trial();
  for(let i=0;i<56;i++)j.step(dir);
  return j;
}

test('八向起步的前后突进与左右横闪沿按键方向移动，落地前回头不改变轨迹',()=>{
  const ticks=Math.ceil(dodgeArrival.duration/STEP);
  for(const [k,start] of directions.entries())for(const turn of [0,2,4,6]){
    const j=trial(),p=j.s.p,aim=angle(start),dir=directions[(k+turn)%8];
    // 只转身，保留渡口中心的无障碍距离。突进期间始终瞄准原方向。
    for(let i=0;i<35;i++)j.step({aim});
    const origin={x:p.x,y:p.y},heading=angle(dir);
    j.press('dash');
    for(let i=1;i<=ticks;i++){
      const {x,y}=p;
      j.step({...dir,aim});
      const q=martenMotion(p),label=`朝向 ${k} 转 ${turn}，第 ${i} 步`;
      const dx=p.x-origin.x,dy=p.y-origin.y;
      const distance=p.dodge?.walked??dodgeArrival.distance;
      close(dx,distance*Math.cos(heading),label);
      close(dy,distance*Math.sin(heading),label);
      close(q.speed,Math.hypot(p.x-x,p.y-y)/STEP,label);
      assert.equal(!!p.dodge,i<ticks,label);
      if(p.dodge)close(wrap(q.dashDir-heading),0,label);
      if(i===1){
        assert.ok(q.speed>groundWalkSpeed&&p.blink>0,label);
        close(wrap(q.yaw-heading),0,label);
      }
      if(turn&&i===ticks-1)assert.ok(Math.abs(wrap(p.a-heading))>.5,'落地前应已朝瞄准方向回头');
    }
  }
});

test('八向跑动中左右急转九十度，跨过正西的角度边界不会提前打断转身余势',()=>{
  let reference;
  for(const [k,start] of directions.entries())for(const side of [-1,1]){
    const j=running(start),dir=directions[(k+8+side*2)%8];
    for(let i=0;i<14;i++)j.step(dir);
    const q=martenMotion(j.s.p);
    close(wrap(q.yaw-angle(dir)),0,'急转后应已转正');
    const residual=side*q.turn;
    assert.ok(residual>0&&residual<1,'转身余势应逐步减弱');
    reference??=residual;
    close(residual,reference,`朝向 ${k} 向 ${side} 转弯后的余势`);
  }
});

test('八向折返时，突进和锁定瞄准倒跑各自保持同向横摆，历史朝向不翻转',()=>{
  const reference=new Map();
  for(const locked of [false,true])for(const [k,start] of directions.entries()){
    const j=running(start),{s}=j,reverse=directions[(k+4)%8];
    const from=s.p.a,input=locked?{...reverse,aim:angle(start)}:reverse;
    if(!locked)j.press('dash');
    j.step(input);
    const {now,prior}=martenSample(s.p,s.now);
    // land.turn 对恰好 180° 的平局取正向，不能由 atan2 在 ±π 上的舍入决定。
    if(!locked)assert.ok(now.turn>0&&now.turnLag>0,`朝向 ${k} 的转身或肩部滞后方向翻转`);
    close(wrap(prior(STEP/2).yaw-from),locked?0:Math.PI/2,`朝向 ${k} 的半步回采`);
    j.step(input);
    j.step(input);
    const {lateral}=martenMotion(s.p);
    if(k===0)reference.set(locked,lateral);
    close(lateral,reference.get(locked),`${locked?'倒跑':'突进'}朝向 ${k} 的第三步横摆`);
  }
});

test('向正后方略偏左或偏右突进，仍各自沿短弧转身',()=>{
  for(const side of [-1,1]){
    const j=trial(),{s}=j,from=s.p.a;
    j.press('dash');
    j.step({x:side*1e-6,y:1});
    const {now,prior}=martenSample(s.p,s.now);
    assert.ok(side*now.turn>0&&side*now.turnLag>0);
    assert.ok(side*wrap(prior(STEP/2).yaw-from)>0);
  }
});
