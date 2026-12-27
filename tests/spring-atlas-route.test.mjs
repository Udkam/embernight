import test from 'node:test';
import assert from 'node:assert/strict';
import {Controller} from '../src/game/controller.js';
import {pen} from '../src/game/ink.js';
import {directions,keymap} from '../src/game/layout.js';
import {modal} from '../src/game/menus.js';
import {creeks,heart} from '../src/game/ebb/delta.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {nightPassage} from '../src/game/ebb/night-passage.js';
import {rootReady} from '../src/game/ebb/nursery-way.js';
import {deepGuide,deepTask} from '../src/game/ebb/passage.js';
import {checkpoint} from '../src/game/tide/record.js';
import {playArcade} from './ebb-arcade-replay.mjs';
import {passage} from './ebb-pilot.mjs';

const sites=['Mayfly','Petals','Dewfall','Aurora'];
const wide=[1400,805],portraitScreen=[482,950],compact=[918,532];
const visit=()=>visitGarden(214,{}, {spring:true});
if(!globalThis.Path2D){
  globalThis.Path2D=class {};
  test.after(()=>{delete globalThis.Path2D;});
}
function dispatch(j,action){
  if(action==='mark'||action==='warp')j.mark(j.s.panel.cursor,action==='warp');
  else if(action==='back')j.close();
  else j.press(action);
}
const key=(j,code)=>directions[code]?j.navigate(...directions[code]):dispatch(j,keymap[code]);

// Use the game's actual region order and hit testing. The canvas records
// labels in logical units only. It doesn't stand in for visual acceptance.
function sheet(j,[w,h]=wide){
  const s=j.s,lines=[],noop=()=>{},gradient=()=>({addColorStop:noop});
  const c=new Proxy({globalAlpha:1,createLinearGradient:gradient,createRadialGradient:gradient,
    measureText:t=>({width:t.length*16}),fillText:t=>lines.push(t)},{get:(o,k)=>o[k]??noop});
  const d=pen({getContext:()=>c}),portrait=w<h;
  assert.equal(s.panel?.type,'folio');assert.equal(s.panel.page,0);
  const world=s.panel.world,title=world?'夜图':'山图';
  assert.equal(s.panel.title,title);
  // The full chart draws its district poster on a separate canvas.
  const stub=world&&!globalThis.document;
  if(stub)globalThis.document={createElement:()=>({getContext:()=>c})};
  try{
    modal(d,s,{w,h,mx:w/2,my:h/2,portrait,u:1,small:h<686,short:h<555,cozy:w<974},{touch:w<974,pad:false});
  }finally{if(stub)delete globalThis.document;}
  const keys=d.hot.map(q=>q.key),text=lines.join('');
  assert.equal(d.hot.find(q=>q.key==='page/0')?.label,title);
  const locations=new Set(keys.filter(k=>k.startsWith('loc/')));
  if(world)assert.ok(locations.size>sites.length);
  else{
    assert.deepEqual(locations,new Set(sites.map(id=>'loc/'+id)));
    assert.doesNotMatch(text,/无名钟室|河印|河心|信物|阿釜|\/\s*48/);
  }
  const route=nightPassage(s,s.panel.cursor);
  assert.equal(keys.includes('mark'),route.mayPin);
  assert.equal(keys.includes('warp'),!!route.boat);
  return {text,click(name){
    const r=d.hot.find(q=>q.key===name);
    assert.ok(r,name);
    const x=r.x+r.w/2,y=r.y+r.h/2;
    assert.ok(x>0&&x<w&&y>0&&y<h,name);
    const hit=d.hit(x,y)?.key;
    assert.equal(hit,name);
    dispatch(j,hit);
  }};
}

test('园图宽窄屏与细览均可点选四地，标记沿首段指路，原地可撤标',()=>{
  for(const screen of [wide,portraitScreen,compact]){
    const j=visit(),s=j.s;
    assert.doesNotMatch(deepTask(s),/\/\s*48/);
    key(j,'KeyM');
    for(const detail of [false,true]){
      assert.equal(!!s.panel.detail,detail);
      for(const id of sites){
        sheet(j,screen).click('loc/'+id);
        assert.equal(s.panel.cursor,id);
        assert.equal(s.pin,null);
        if(id===s.id)continue;
        sheet(j,screen).click('mark');
        assert.equal(s.pin,id);
        const path=nightPassage(s,id).path;
        assert.equal(deepGuide(s).to,path[0].to);
        if(id==='Aurora')assert.deepEqual(path.map(q=>q.to),['Petals','Aurora']);
        sheet(j,screen).click('loc/Mayfly');
        sheet(j,screen).click('mark');
        assert.equal(s.pin,null);
      }
      sheet(j,screen).click('magnify');
    }
    assert.equal(s.panel.detail,false);
  }
});

test('键盘上下只在四地循环，切换行囊与设置后保留指向和细览',()=>{
  const j=visit(),s=j.s;
  key(j,'KeyM');
  for(const dir of [1,-1])for(let i=1;i<=4;i++){
    key(j,dir>0?'ArrowDown':'ArrowUp');
    assert.equal(s.panel.cursor,sites[(4+dir*i)%4]);
  }
  key(j,'ArrowUp');key(j,'Space');key(j,'Enter');
  assert.equal(s.pin,'Aurora');
  key(j,'KeyT');
  assert.equal(s.id,'Mayfly','未通摆渡时不传送');
  key(j,'ArrowRight');assert.equal(s.panel.page,1);assert.equal(s.panel.title,'行囊');
  j.mark('Petals');j.press('loc/Dewfall');
  key(j,'ArrowRight');assert.equal(s.panel.page,2);assert.equal(s.panel.title,'设置');
  assert.equal(s.tide.folio,1);
  j.mark('Petals');j.press('page/0');
  assert.equal(s.panel.cursor,'Aurora');assert.equal(s.panel.detail,true);assert.equal(s.panel.title,'山图');
  assert.equal(s.pin,'Aurora');
  key(j,'KeyM');key(j,'KeyM');
  assert.equal(s.panel.cursor,'Aurora');
  key(j,'Enter');assert.equal(s.pin,null);
  key(j,'KeyM');key(j,'Escape');
  j.press('#'+s.panel.items.findIndex(q=>q.key==='map'));
  assert.equal(s.panel.back,'pause');
  sheet(j).click('page/1');j.press('page/0');sheet(j).click('back');
  assert.equal(s.panel.type,'pause');
  j.press('back');j.press('bag');j.press('map');j.press('map');
  assert.equal(s.panel.title,'行囊');assert.equal(s.panel.page,1);
  j.press('page/0');assert.equal(s.panel.title,'山图');
});

test('手柄 VIEW、方向、X、A、Y 与合图复用同一卷轴',()=>{
  const j=visit(),s=j.s,pad=new Controller();
  function tap(button){
    for(const active of [button,-1]){
      const buttons=Array.from({length:16},(_,i)=>({pressed:i===active}));
      const frame=pad.sample([{connected:true,index:0,mapping:'standard',axes:[0,0,0,0],buttons}],1/60,s);
      if(frame.nav)j.navigate(...frame.nav);
      for(const action of frame.commands)dispatch(j,action);
    }
  }
  tap(8);tap(12);assert.equal(s.panel.cursor,'Aurora');
  tap(2);tap(0);tap(3);
  assert.equal(s.panel.detail,true);assert.equal(s.pin,'Aurora');assert.equal(s.id,'Mayfly');
  tap(13);tap(0);assert.equal(s.pin,null);
  tap(8);assert.equal(s.panel,null);
});

test('山图与夜图双向切换，保留园外引路且可回脚下撤标',()=>{
  for(const screen of [wide,portraitScreen,compact]){
    const j=visit(),s=j.s;
    j.press('map');assert.equal(s.panel.world,false);
    j.press('loc/Steps');j.press('loc/invalid');
    assert.equal(s.panel.cursor,s.id);assert.equal(s.panel.world,false);
    j.press('magnify');
    sheet(j,screen).click('springWorld');
    assert.equal(s.panel.world,true);assert.equal(s.panel.detail,false);
    sheet(j,screen).click('loc/Arcade');assert.equal(s.panel.cursor,'Arcade');
    sheet(j,screen).click('loc/Registry');sheet(j,screen).click('mark');
    assert.equal(s.pin,'Registry');
    j.press('page/2');j.press('springWorld');j.press('page/0');
    assert.equal(s.panel.world,true);assert.equal(s.panel.cursor,'Registry');
    key(j,'ArrowDown');assert.notEqual(s.panel.cursor,'Registry');
    key(j,'ArrowUp');assert.equal(s.panel.cursor,'Registry');
    sheet(j,screen).click('springWorld');
    assert.equal(s.panel.world,false);assert.equal(s.panel.cursor,s.id);
    assert.equal(s.pin,'Registry');
    j.press('map');j.press('map');
    assert.equal(s.panel.world,false);assert.equal(s.panel.cursor,s.id);
    sheet(j,screen).click('springWorld');
    assert.equal(s.panel.cursor,'Registry');
    j.press('springWorld');sheet(j,screen).click('mark');assert.equal(s.pin,null);
  }
});

test('园外选点自动切夜图，摆渡仍需解锁，普通访客与园外不切换山图',()=>{
  const j=visit(),s=j.s;
  j.press('map');j.press('loc/Registry');assert.equal(s.panel.world,true);
  assert.equal(s.panel.title,'夜图');assert.equal(s.panel.cursor,'Registry');
  j.press('warp');assert.equal(s.id,'Mayfly');
  j.press('map');
  j.press('interact');j.press('#'+s.panel.items.findIndex(q=>q.key==='hub'));
  assert.equal(s.id,heart);
  j.press('map');j.press('springWorld');
  assert.equal(s.panel.title,'夜图');assert.equal(s.panel.world,undefined);
  j.press('loc/Mayfly');j.press('warp');
  assert.equal(s.id,'Mayfly');assert.ok(nightPassage(s,heart).boat);
  j.press('map');j.press('loc/'+heart);assert.equal(s.panel.world,true);
  j.press('warp');assert.equal(s.id,heart);assert.equal(s.panel,null);
  const old=visitGarden(214);
  old.press('map');old.press('springWorld');assert.equal(old.s.panel.world,undefined);
  old.press('loc/Registry');old.press('accept');
  assert.equal(old.s.panel.title,'夜图');assert.equal(old.s.pin,'Registry');
});

test('实际过两岸、叩门、战斗暂停和还花回程，战斗保留提示且禁摆渡',()=>{
  const j=visit(),s=j.s;
  const {marks,tape}=passage({fromCheckpoint:checkpoint(visitGarden(214).s),collect:false,
    sideTrip({s,roam,battle}){
      for(const id of ['Dewfall','Petals','Aurora']){
        roam(id,[creeks[s.id].find(q=>q.to===id)]);battle(id);
      }
    }});
  let start=0;
  function advance(mark){
    assert.ok(marks[mark]>start,mark);
    playArcade(j,tape.slice(start,marks[mark]));start=marks[mark];
  }
  for(const id of ['Dewfall','Petals','Aurora']){
    advance(id+'-arrive');assert.equal(s.id,id);
    assert.doesNotMatch(deepTask(s),/\/\s*48/);
    j.press('map');assert.equal(s.panel.cursor,id);
    assert.doesNotMatch(sheet(j).text,/根桥已通/);
    j.press('map');
  }
  advance('Aurora-sow');
  const cue=deepTask(s),fight=s.fight;
  assert.ok(cue&&fight&&!rootReady(s));
  j.press('map');j.press('loc/Mayfly');j.press('dash');
  assert.ok(sheet(j,portraitScreen).text.includes(cue));
  j.press('warp');assert.equal(s.fight,fight);assert.equal(s.id,'Aurora');
  j.press('map');advance('Aurora-recognition');
  j.press('map');assert.equal(s.panel.type,'talk');
  advance('Aurora-won');assert.ok(rootReady(s));
  j.press('map');
  const home=sheet(j);
  assert.match(home.text,/根桥.*雨沟/);
  home.click('loc/Mayfly');sheet(j).click('warp');
  assert.equal(s.id,'Mayfly');assert.equal(s.panel,null);assert.ok(rootReady(s));
});
