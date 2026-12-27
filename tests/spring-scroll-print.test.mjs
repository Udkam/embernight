import test from 'node:test';
import assert from 'node:assert/strict';
import {pen} from '../src/game/ink.js';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {enterScroll,scrollState} from '../src/game/ebb/spring-scroll-space.js';
import {recognition} from '../src/game/ebb/postdesk.js';
import {paperStage} from '../src/game/ebb/paperstage.js';
import {springPostPrint} from '../src/game/ebb/spring-print.js';

function approach(home){
  const j=visitGarden(214,{},{spring:true}),s=j.s;
  s.id=s.tide.arc.chapter='Landscape';
  s.seen.Landscape=true;
  s.tide.ledger.undertowRegistry='won';
  if(home)s.tide.chronicle.paperHanded=home;
  assert.ok(enterScroll(s));
  scrollState(s).j=-1;
  Object.assign(s.p,{x:319,y:-137});
  j.press('interact');
  assert.ok(s.panel.items.some(q=>q.key==='contest'));
  return j;
}

// Use the actual paper stage, including its implicit ward leaf. Record the
// brush binding and the two sides of the letter in local print coordinates.
function recorder(t){
  const noop=()=>{},gradient=()=>({addColorStop:noop});
  const context=methods=>new Proxy({globalAlpha:1,createLinearGradient:gradient,
    createRadialGradient:gradient,...methods},{get:(o,k)=>o[k]??noop});
  let cuts=0,frame;
  for(const key of ['Path2D','document']){
    const prev=Object.getOwnPropertyDescriptor(globalThis,key);
    t.after(()=>{if(prev)Object.defineProperty(globalThis,key,prev);else delete globalThis[key];});
  }
  globalThis.Path2D=class{constructor(){cuts++;}};
  globalThis.document={createElement:()=>({getContext:()=>context()})};
  const stack=[];
  let a=0,x=0,y=0,k=1;
  const d=pen({getContext:()=>context({
    save(){stack.push([a,x,y,k]);},
    restore(){[a,x,y,k]=stack.pop();},
    translate(u,v){
      x+=k*(u*Math.cos(a)-v*Math.sin(a));
      y+=k*(v*Math.cos(a)+u*Math.sin(a));
    },
    rotate(r){a+=r;},scale(z){k*=z;},
    stroke(path){if(path&&this.strokeStyle==='#cd9454')frame.paper={a,x,y,k};},
    fill(path){
      if(path&&this.fillStyle==='#9f3525')frame.brush={a,x,y};
      if(!path&&this.fillStyle==='#b33323')frame.pads.push([x,y]);
      if(path&&this.fillStyle==='#ffffec')frame.petals.push([x,y]);
    }
  })});
  return (s,time)=>{
    frame={pads:[],petals:[]};
    paperStage(d,s,0,0,1,time,'#1');
    assert.deepEqual([stack.length,a,x,y,k],[0,0,0,0,1]);
    return {...frame,cuts};
  };
}

test('画师赴约悬笔，战后搁笔，两次纸舟都把右舷空印留给玩家',t=>{
  const draw=recorder(t);
  for(const home of ['return','archive','']){
    const j=approach(home),s=j.s;
    const start=draw(s,0),held=draw(s,1.36);
    assert.ok(held.brush.y<start.brush.y&&held.brush.y<held.paper.y);
    assert.equal(held.cuts,start.cuts);
    recognition(j);
    const rest=draw(s,0);
    assert.ok(rest.brush.y>rest.paper.y&&Math.abs(rest.brush.a-held.brush.a)>.7);
    assert.ok(rest.paper.k>held.paper.k);
    assert.deepEqual(draw(s,1.36),rest);
    for(const q of [start,held,rest]){
      assert.equal(q.pads.length,home==='return'?6:0);
      assert.equal(q.petals.length,home==='archive'?7:0);
      const {x,y,k}=q.paper;
      for(const [u,v] of [...q.pads,...q.petals])assert.ok(Math.hypot(u-x,v-y)<12*k);
    }
    assert.equal(scrollState(s).signed,false);
  }
});

test('非春版、回信、回访和别处的叩门都交还原画',()=>{
  const s=approach('archive').s;
  const ward={id:'Landscape',scene:'ward'};
  for(const leaf of [ward,{...ward,scene:'recognition'}]){
    assert.equal(springPostPrint(null,{...s,spring:false},leaf,1),false);
    assert.equal(springPostPrint(null,s,{...leaf,id:'Aurora'},1),false);
  }
  assert.equal(springPostPrint(null,s,{...ward,scene:'letter'},1),false);
  s.panel.items=[{key:'encore'},{key:'resume'}];
  assert.equal(springPostPrint(null,s,ward,1),false);
});
