import test from 'node:test';
import assert from 'node:assert/strict';
import {pen} from '../src/game/ink.js';
import {directions,keymap} from '../src/game/layout.js';
import {modal} from '../src/game/menus.js';
import {groundAxes} from '../src/game/street-frame.js';
import {walkLine} from '../src/game/street-route.js';
import {islands} from '../src/game/ebb/delta.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {nightPassage} from '../src/game/ebb/night-passage.js';
import {springSurvey} from '../src/game/ebb/spring-atlas.js';
import {surveyTrail} from '../src/game/ebb/spring-atlas-trail.js';
import {springFieldAt,springFields} from '../src/game/ebb/spring-fields.js';
import {kiteProgress} from '../src/game/ebb/spring-kite.js';
import {copySpringFoot} from '../src/game/ebb/spring-paths.js';
import {driftView} from '../src/game/ebb/spring-petal-drift.js';
import {springFrame} from '../src/game/ebb/spring-season.js';

const visit=()=>visitGarden(214,{},{spring:true});
const key=(j,code)=>directions[code]?j.navigate(...directions[code]):j.press(keymap[code]);
const fieldIds=['WindField','DyeFlat'];
if(!globalThis.Path2D){
  globalThis.Path2D=class {};
  test.after(()=>{delete globalThis.Path2D;});
}

// Keep the actual hit order, including the six-shore switch and page tabs.
function sheet(j,w=1280,h=720,touch=false){
  const s=j.s,L={w,h,mx:w/2,my:h/2,portrait:w<h,u:1,small:h<686,short:h<555,cozy:w<974};
  const text=[],noop=()=>{},gradient=()=>({addColorStop:noop});
  const c=new Proxy({globalAlpha:1,createLinearGradient:gradient,createRadialGradient:gradient,
    measureText:t=>({width:t.length*16}),fillText:t=>text.push(t)},{get:(o,k)=>o[k]??noop});
  const d=pen({getContext:()=>c}),atlas=springSurvey(s,L);
  modal(d,s,L,{atlas,touch,pad:false});
  const keys=new Set(d.hot.map(q=>q.key));
  if(atlas.preview){
    assert.ok(!keys.has('warp')&&!keys.has('mark'));
    for(const point of atlas.preview.route.points){
      const [x,y]=atlas.project(...point);
      assert.ok(x>5&&x<atlas.width-5&&y>5&&y<atlas.height-5);
    }
  }
  return {keys,preview:atlas.preview,text:text.join(''),click(name){
    const hit=d.hot.find(q=>q.key===name);
    assert.ok(hit,name);
    const x=hit.x+hit.w/2,y=hit.y+hit.h/2;
    assert.ok(x>0&&x<w&&y>0&&y<h);
    assert.equal(d.hit(x,y)?.key,name);
    j.press(name);
  }};
}

test('山图两处步行签可点可读，细览包住整条路，翻页、合图都不替人走路',()=>{
  for(const [w,h] of [[1280,720],[960,540],[2100,900]]){
    const j=visit(),{s}=j;
    key(j,'KeyM');
    const foot=structuredClone(s.p),book=structuredClone(s.tide);
    const draw=()=>sheet(j,w,h,w===960);
    for(const id of fieldIds){
      draw().click('trail/'+id);
      assert.equal(s.panel.cursor,id);
      const {route,note}=draw().preview;
      assert.ok(!note.done&&route.distance>30);
      assert.match(draw().text,id==='WindField'?/七瓣圃北坡/:/流萤渡东南/);
      draw().click('magnify');
      assert.equal(draw().preview.route,route);
      draw().click('magnify');
      draw().click('trail/'+id);
      assert.equal(s.panel.cursor,'Mayfly');
    }
    draw().click('accept');
    assert.equal(s.panel.cursor,'WindField');
    draw().click('accept');
    assert.equal(s.panel.cursor,'DyeFlat');
    draw().click('accept');
    assert.equal(s.panel.cursor,s.id);
    assert.deepEqual(s.p,foot);
    assert.deepEqual(s.tide,book);
    assert.equal(s.pin,null);
    key(j,'Digit1');draw().click('page/1');j.press('page/0');
    assert.equal(s.panel.cursor,s.id);
    key(j,'Digit2');key(j,'KeyM');key(j,'KeyM');
    assert.equal(s.panel.cursor,s.id);
  }
});

test('数字键和小键盘只预览，W/S 回主路，保留园内和六岸旧标记',()=>{
  for(const pin of ['Aurora','Registry']){
    const j=visit(),{s}=j;
    key(j,'KeyM');j.press('loc/'+pin);key(j,'Enter');
    if(s.panel.world)j.press('springWorld');
    const start=s.panel.cursor;
    assert.equal(s.pin,pin);
    for(const code of ['Digit1','Numpad2']){
      key(j,code);
      const id=s.panel.cursor;
      assert.ok(fieldIds.includes(id));
      key(j,'KeyT');j.mark(id,true);j.mark(id);
      assert.equal(s.id,'Mayfly');
      assert.equal(s.pin,pin);
      assert.ok(!sheet(j).keys.has('mark'));
      key(j,code);
      assert.equal(s.panel.cursor,start);
    }
    key(j,'Digit1');key(j,'Digit2');key(j,'Enter');
    assert.equal(s.panel.cursor,start);
    for(const code of ['KeyW','KeyS']){
      key(j,'Digit1');key(j,code);
      assert.ok(islands[s.panel.cursor]&&!sheet(j).preview);
      assert.equal(s.pin,pin);
    }
    key(j,'Digit2');j.press('springWorld');
    assert.equal(s.panel.world,true);
    assert.ok(islands[s.panel.cursor]);
    key(j,'Digit1');assert.ok(islands[s.panel.cursor]);
    j.press('springWorld');j.press('loc/Mayfly');key(j,'Enter');
    assert.equal(s.pin,null);
  }
  const old=visitGarden(214);
  key(old,'KeyM');key(old,'Digit1');old.press('trail/DyeFlat');
  assert.equal(old.s.panel.cursor,'Mayfly');
  assert.equal(old.s.panel.title,'夜图');
});

test('四岛和两侧坡口都从实脚沿地高到场心，战时、卷内和非试行脚印不生成支路',()=>{
  const {s}=visit();
  for(const field of springFields){
    function check(id,x,y,floor){
      const p=copySpringFoot(s.p,{...s.p,x,y,floor});
      const route=surveyTrail({...s,p,id,pin:'Aurora'},field.id);
      assert.ok(route&&route.distance>0);
      assert.deepEqual(route.points[0],[x,y,floor]);
      assert.deepEqual(route.points.at(-1).slice(0,2),field.center);
      assert.ok(walkLine(p,route.points.slice(1).map(([x,y,floor])=>({x,y,floor}))));
      return route;
    }
    for(const id of ['Mayfly','Petals','Dewfall','Aurora']){
      const {x,y}=islands[id],route=check(id,x,y,0);
      assert.equal(route.stops.at(-1),route.landing);
      assert.equal(route.landing,route.first?field.street:field.end);
      const [a,b]=route.first?field.points[0]:field.points.at(-1);
      assert.ok(route.points.some(([u,v])=>Math.hypot(u-a,v-b)<1e-6));
    }
    for(const [x,y] of [field.points[3],field.points.at(-4)]){
      const from=check(field.street,x,y,field.sample(x,y).floor);
      assert.equal(from.landing,null);
      assert.deepEqual(from.stops,[]);
    }
    for(const blocked of [visitGarden(214).s,{...s,p:structuredClone(s.p)},
      {...s,fight:{}},{...s,wick:{}},{...s,tide:{arc:{scroll:{inside:true}}}}])
      assert.equal(surveyTrail(blocked,field.id),null);
  }
});

function hold(letters,yaw=0){
  let u=0,v=0;
  for(const letter of letters){
    const [a,b]=directions['Key'+letter];
    u+=a;v+=b;
  }
  const d=Math.hypot(u,v),[x,y]=groundAxes(u,v,yaw);
  return {x:x/d,y:y/d,digital:true};
}

// Only eight keyboard directions. Let the actual opening camera settle
// while walking and check every route segment without assigning a position.
function follow(j,points){
  const {s}=j,p=s.p;
  for(const [x,y] of points){
    for(let i=0;Math.hypot(x-p.x,y-p.y)>.16;i++){
      assert.ok(i<26&&!s.panel&&!s.fight&&!s.cut,'未能走到 '+[x,y]);
      const f={mode:'play',x:p.x,z:p.y,y:0,theta:0,phi:.766,w:23,h:13};
      springFrame(s,f,16/9);
      const [u,v]=groundAxes(x-p.x,y-p.y,-f.theta),h=Math.max(Math.abs(u),Math.abs(v));
      const keys=(Math.abs(u)>.414*h?(u>0?'D':'A'):'')+(Math.abs(v)>.414*h?(v>0?'S':'W'):'');
      j.step(hold(keys,f.theta));
    }
  }
  for(let i=0;i<25;i++)j.step({});
}

test('从流萤渡按步行线放飞或留线，旧摆渡仍回原岛，远处可再读纸燕去向',()=>{
  for(const choice of ['cut','dash']){
    const j=visit(),{s}=j;
    key(j,'KeyM');key(j,'Digit1');
    const {preview,text}=sheet(j);
    assert.match(text,/轻斩红结.*从西往东闪过/);
    key(j,'KeyM');follow(j,preview.route.points);
    assert.equal(springFieldAt(s.p.x,s.p.y).field.id,'WindField');
    assert.equal(kiteProgress(s).done,false);
    if(choice==='cut')key(j,'KeyJ');
    else j.press(keymap.Space,0,'move');
    for(let i=0;i<91;i++)j.step(choice==='dash'&&i<8?hold('D'):{});
    assert.equal(kiteProgress(s).choice,choice);
    key(j,'KeyM');j.press('loc/Mayfly');
    assert.ok(nightPassage(s,'Mayfly').boat);
    key(j,'Digit1');key(j,'KeyT');
    assert.equal(s.id,'Petals');
    key(j,'Digit1');key(j,'KeyT');
    assert.equal(s.id,'Mayfly');
    key(j,'KeyM');key(j,'Digit1');
    assert.match(sheet(j).text,choice==='cut'?/纸燕飞过北坡/:/线还留在花下/);
  }
});

test('晒色滩停步可捧花，途中过图不丢跟随，靛水与朱水各留原来的回话',()=>{
  for(const dye of ['blue','red']){
    const j=visit(),{s}=j;
    key(j,'KeyM');key(j,'Digit2');
    const {route}=sheet(j).preview;
    key(j,'KeyM');follow(j,route.points);
    assert.equal(driftView(s).canTouch,true);
    key(j,'KeyM');key(j,'Digit2');
    assert.match(sheet(j).text,/按 E 捧花/);
    key(j,'KeyM');key(j,'KeyE');
    for(let i=0;i<140;i++)j.step({});
    assert.equal(driftView(s).phase,'follow');
    key(j,'KeyM');key(j,'Digit2');
    assert.match(sheet(j).text,/等我长大.*靛水.*朱水/);
    key(j,'KeyM');
    for(let i=0;i<148&&!driftView(s)?.done;i++)j.step(hold(dye==='blue'?'AW':'D'));
    assert.equal(driftView(s).dye,dye);
    key(j,'KeyM');key(j,'Digit2');
    assert.match(sheet(j).text,dye==='blue'?/白舟.*撑船接你/:/小灯.*点灯等你/);
  }
});
