import test from 'node:test';
import assert from 'node:assert/strict';
import {pen} from '../src/game/ink.js';
import {option,panel} from '../src/game/libretto.js';
import {books} from '../src/game/ebb/delta.js';
import {springBeat,springPage} from '../src/game/ebb/spring-beat.js';
import {martenPerformance} from '../src/game/ebb/spring-performance.js';
import {paperStage} from '../src/game/ebb/paperstage.js';

function visit(id,keys,leaf,returned=false){
  const m=panel('talk','',keys.map(key=>option(key,key)));
  if(leaf)m.leaf=leaf;
  return {id,spring:true,panel:m,tide:{ledger:returned?{undertowAurora:'won'}:{},
    arc:{cleared:returned?['undertowAurora']:[],posts:{},readings:[]}}};
}

test('开工坊和翻寄笺各自取景，留种匣、工坊指路、六岸回邮都不触发叩门',()=>{
  const north=visit('Petals',['resume','mail/seek/seedbed']);
  assert.equal(springPage(north,false),'Petals');
  assert.equal(springPage(visit('Petals',['resume','mail/address/seedbed']),true),'Petals');
  assert.equal(springPage(visit('Petals',['resume']),false),null);
  assert.equal(springPage(visit('Petals',['nextRoad','resume','mail/seek/seedbed']),false),null);
  assert.equal(springPage(visit('Dewfall',['nextRoad']),true),'Dewfall');
  assert.equal(springPage(visit('Aurora',['mail/index'],{id:'Dewfall',scene:'letter'}),false),'Dewfall');
  const knock=visit('Aurora',['contest','hub','resume']);
  assert.equal(springPage(knock,false),'Aurora');
  assert.equal(springPage(knock,true),null);
  assert.equal(springPage({...knock,spring:false},false),null);
  assert.equal(springPage({...knock,panel:null},false),null);
  assert.equal(springPage(visit('Aurora',['nextRoad','encore']),true),'Aurora');
  for(const scene of ['letter','address','sent','send']){
    const index=visit('Mayfly',['mail/archive'],{id:'Aurora',scene});
    assert.equal(springPage(index,false),null);
    assert.equal(springPage(index,true),null);
  }
});

test('先接住再摸耳，墨痕和还花各落后三帧，减动停在同一张版画',()=>{
  const at=(page,f,won=false)=>springBeat(page,f/24,won);
  let elapsed=0;
  for(let tick=1;tick<=120;tick++){
    elapsed+=1/120;
    if(tick%5===0)assert.deepEqual(springBeat('Aurora',elapsed,false),at('Aurora',tick/5));
  }
  assert.ok(at('Aurora',10.5).reveal>0&&at('Aurora',10.5).reveal<1);
  assert.equal(at('Petals',4).land,1);
  assert.equal(at('Petals',7).bend,1);
  assert.equal(at('Petals',7).touch,0);
  assert.equal(at('Petals',16,true).touch,1);
  for(let f=0;f<=24;f++){
    assert.equal(at('Dewfall',f).echo,at('Dewfall',f-3).reach);
    assert.equal(at('Aurora',f,true).follow,at('Aurora',f-3,true).step);
  }
  for(const page of ['Petals','Dewfall','Aurora'])for(const won of [true,false]){
    assert.deepEqual(springBeat(page,0,won,true),at(page,24,won));
    assert.deepEqual(at(page,24,won),springBeat(page,1.36,won));
  }
});

// Exercise the real pen, page routing, arms and stamps. Record local print
// origins, not a snapshot of the SVG contours or a browser pixel comparison.
function recorder(t){
  for(const key of ['Path2D','document']){
    const old=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key];});
  }
  const noop=()=>{},gradient=()=>({addColorStop:noop});
  const context=methods=>new Proxy({globalAlpha:1,createLinearGradient:gradient,
    createRadialGradient:gradient,...methods},{get:(o,k)=>o[k]??noop});
  let cuts=0;
  globalThis.Path2D=class{constructor(){cuts++;}};
  globalThis.document={createElement:()=>({getContext:()=>context()})};
  const stack=[];
  let frame,eye,mat=[1,0,0,1,0,0];
  const c=context({
    save(){stack.push(mat);},
    restore(){mat=stack.pop();},
    translate(x,y){
      const [a,b,c,d,u,v]=mat;
      mat=[a,b,c,d,u+a*x+c*y,v+b*x+d*y];
    },
    rotate(angle){
      const [a,b,c,d,u,v]=mat,m=Math.cos(angle),n=Math.sin(angle);
      mat=[a*m+c*n,b*m+d*n,c*m-a*n,d*m-b*n,u,v];
    },
    scale(x,y){
      const [a,b,c,d,u,v]=mat;
      mat=[x*a,x*b,y*c,y*d,u,v];
    },
    beginPath(){eye=null;},
    ellipse(x,y,r){eye={x,r,arch:0};},
    bezierCurveTo(x1,y1,x2,y2,x,y){
      if(x1>x)eye={x:(x1+x)/2,r:(x1-x)/2,arch:y-y1};
    },
    fill(path){
      // The five petals, empty pads and belt guard each have their own ink.
      const [a,b,,,x,y]=mat;
      if(!path&&eye&&this.fillStyle==='#ffe2a4')frame.eyes.push(eye);
      if(path&&this.fillStyle==='#643730')frame.branch=y;
      if(path&&this.fillStyle==='#252137')frame.ink.push(Math.hypot(a,b));
      if(path&&this.fillStyle==='#a8d9c3')frame.echo=Math.hypot(a,b);
      if(path&&this.fillStyle==='#fff7e6')frame.petals.push([x,y]);
      if(path&&this.fillStyle==='#ce886e')frame.pads.push([x,y]);
      if(path&&this.fillStyle==='#f4b844')frame.guards.push([x,y]);
      if(!path&&['#22746c','#b53226'].includes(this.fillStyle))frame.seals.push(this.fillStyle);
    },
    measureText:()=>({width:21}),fillText(value){frame.names.push(value);}
  });
  const d=pen({getContext:()=>c});
  return (s,f)=>{
    frame={petals:[],pads:[],guards:[],names:[],seals:[],ink:[],eyes:[]};
    paperStage(d,s,0,0,1,f/24);
    assert.equal(stack.length,0);
    assert.deepEqual(mat,[1,0,0,1,0,0]);
    return {...frame,cuts};
  };
}

test('实绘的枝头先下沉再回弹，字帖末横的长度在三帧后映到水里',t=>{
  const draw=recorder(t);
  const north=visit('Petals',['resume','mail/address/seedbed'],undefined,true);
  const east=visit('Mayfly',['mail/index'],{scene:'letter',id:'Dewfall'});
  const [ready,catching,held]=[0,7,24].map(f=>draw(north,f));
  assert.ok(ready.branch<held.branch&&held.branch<catching.branch);
  assert.deepEqual(held.petals,[]);
  assert.deepEqual(held.ink,[]);
  assert.equal(draw(east,5).echo,undefined);
  for(const f of [3,8,13]){
    const stroke=draw(east,f),water=draw(east,f+3);
    assert.equal(stroke.branch,undefined);
    assert.ok(Math.abs(stroke.ink.at(-1)-water.echo)<1e-9);
    assert.deepEqual(water.petals,[]);
  }
});

test('叩门时版画与行囊同步眯眼装乖，露馅后才睁圆眼瞟尾',t=>{
  const draw=recorder(t),knock=visit('Aurora',['contest']);
  const rest=draw(knock,0).eyes;
  assert.equal(rest.length,2);
  for(const f of [5,8,9,12,13.4,15,19.2]){
    const eyes=draw(knock,f).eyes,beat=springBeat('Aurora',f/24,false);
    const {expression}=martenPerformance({},f/24,{},null,null,beat);
    assert.equal(eyes.length,2);
    eyes.forEach(({x,r,arch},i)=>{
      assert.ok(Math.abs(r/rest[i].r-1-expression.joy)<1e-9);
      if(f>=8&&f<=12)assert.ok(arch>0);
      if(f<=12)assert.ok(Math.abs(x-rest[i].x)<1e-9);
      if(f>=15)assert.ok(arch===0&&x>rest[i].x);
    });
  }
});

test('刀始终在腰，空爪在先，收回一爪，胜后只在水中开花且不出圆框',t=>{
  const draw=recorder(t),knock=visit('Aurora',['contest']);
  const home=visit('Aurora',['mail/close'],{id:'Aurora',scene:'recognition'},true);
  const before=structuredClone([knock,home]);
  for(let f=0;f<=24;f++){
    const a=draw(knock,f),b=draw(home,f);
    assert.deepEqual(a.guards,[[0,0]]);
    assert.equal(a.petals.length,f<=10?0:5);
    if(f>=9&&f<=15)assert.equal(a.pads.length,2);
    if(f>=19)assert.equal(a.pads.length,1);
    assert.equal(b.petals.length,5);
    for(const [,y] of a.petals)assert.ok(y<0);
    for(const [x,y] of b.petals)assert.ok(y>65&&Math.hypot(x,y+7)+25<131);
  }
  assert.deepEqual([knock,home],before);
  const held=draw(knock,24);
  for(let f=0;f<24;f++)assert.equal(draw(knock,f+.37).cuts,held.cuts);
  assert.deepEqual(draw(knock,240),held);
});

test('重读按信件落款选择画面，寄出和收回的印色、六个收件人仍在',t=>{
  const draw=recorder(t);
  for(const won of [false,true]){
    for(const id of ['Mayfly','Dewfall','Aurora']){
      const s=visit('Aurora',['mail/index'],{id,scene:'letter'},won);
      const pic=draw(s,24);
      assert.equal(pic.petals.length,id==='Aurora'&&won?5:0);
      assert.ok(pic.petals.every(([,y])=>y>65));
      assert.deepEqual(pic.seals,['#22746c']);
    }
    for(const scene of ['address','send','sent']){
      const s=visit('Petals',['mail/archive'],{id:'Aurora',scene},won);
      const pic=draw(s,24);
      assert.deepEqual(pic.petals,[]);
      assert.deepEqual(pic.pads,[]);
      assert.deepEqual(pic.names,books.map(book=>book.scion));
      assert.deepEqual(pic.seals,[scene==='send'?'#b53226':'#22746c']);
    }
  }
});
