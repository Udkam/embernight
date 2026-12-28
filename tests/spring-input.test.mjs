import test from 'node:test';
import assert from 'node:assert/strict';
import {visitGarden} from '../src/game/ebb/garden-visit.js';

const trial=()=>visitGarden(214,{},{spring:true});
test('按键与刀谱只在偷春提示回身挑，切换输入设备仍可追查',()=>{
  for(const spring of [false,true]){
    const j=visitGarden(214,{},{spring});
    j.press('manual');
    for(const device of [0,1,2]){
      j.turnPage(device);j.turnPage(3);
      const m=j.s.panel;
      assert.equal(m.device,device);
      const list=m.items.filter(x=>x.title.startsWith('回身挑'));
      assert.equal(list.length,spring?1:0);
      if(spring)assert.match(list[0].text,/闪过.*重击.*反握.*落燕/);
    }
  }
});

function advance(j,n,input={}){
  for(let i=0;i<n;i++)j.step(input);
}

test('方向键首步响应、短程加速，反转先压步，松手不滑。摇杆保持按幅度行走',()=>{
  const stick=trial(),j=trial(),p=j.s.p;
  stick.step({x:1});
  const full=stick.s.p.speed;
  const start=p.x,speeds=[];
  for(let n=0;n<9;n++){
    j.step({x:1,digital:true});
    speeds.push(p.speed);
  }
  assert.ok(speeds[0]>.5*full&&speeds[0]<.75*full);
  for(let n=1;n<8;n++)assert.ok(speeds[n]>speeds[n-1]);
  assert.ok(Math.abs(speeds.at(-1)-full)<1e-8);
  const turn=p.x;
  j.step({x:-1,digital:true});
  assert.ok(start<p.x&&p.x<turn&&p.speed<.75*full);
  const stopped=[p.x,p.y];
  advance(j,45);
  assert.deepEqual([p.x,p.y],stopped);
  stick.step({x:.44});
  assert.ok(Math.abs(stick.s.p.speed-.44*full)<1e-8);
});

test('同拍防御取最后一次。反闪刚松键仍沿按下的方向走，旧重刃不在收势后偷出',()=>{
  for(const [sequence,action] of [
    [['guard','dash'],'dodge'],[['dash','guard'],'guard'],
    [['light','heavy','guard'],'guard'],[['heavy','dash'],'dodge']
  ]){
    const j=trial(),p=j.s.p;
    for(const key of sequence)j.press(key,Math.PI,'move');
    j.step({aim:0,intent:'look'});
    assert.ok(p[action],sequence.join(' '));
    if(action==='dodge')assert.ok(Math.cos(p.dodge.a)<-.99);
    assert.equal(p.buffer.length,0);
    for(let i=0;i<60;i++){
      j.step({});
      assert.ok(!p.swing&&!p.charge);
    }
  }
});

test('轻刃起手后早按的下一击只在衔接窗兑现一次，同步重复按下不多砍',()=>{
  for(const gap of [0,2,11,22]){
    const j=trial(),p=j.s.p;
    j.press('light');
    advance(j,gap);
    j.press('light');
    if(gap){
      const g=p.swing;
      assert.equal(g.key,'cut');
      for(let n=0;p.swing===g&&g.t<g.link;n++){
        assert.ok(n<120,'首刀未到可衔接时刻');
        j.step({});
        assert.equal(p.swing,g);
      }
    }
    advance(j,90);
    assert.deepEqual({...j.s.stats.moves},gap?{cut:1,draw:1}:{cut:1});
  }
});
