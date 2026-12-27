import test from 'node:test';
import assert from 'node:assert/strict';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {springSight} from '../src/game/ebb/spring-season.js';
import {ferrySunrise,startSpring} from '../src/game/ebb/spring-start.js';
import {fullscreenControl} from '../src/game/fullscreen.js';

function fixture(supported=true){
  const doc=new EventTarget(),win=new EventTarget(),root={};
  const counter={resize:0,focus:0,audio:0,entry:0,exit:0,paint:0};
  Object.assign(doc,{defaultView:win,documentElement:root,fullscreenEnabled:supported});
  function setFullscreen(on){
    doc.fullscreenElement=on?root:null;
    doc.dispatchEvent(new Event('fullscreenchange'));
  }
  root.requestFullscreen=async()=>{counter.entry++;setFullscreen(true)};
  doc.exitFullscreen=async()=>{counter.exit++;setFullscreen(false)};
  function button(){
    const span={};
    return Object.assign(new EventTarget(),{span,querySelector:()=>span,
      setAttribute(){},blur(){},focus(){doc.activeElement=this}});
  }
  const launch=button(),corner=button(),loading={hidden:false},section={hidden:true,querySelector:()=>launch};
  const ui={focus(){counter.focus++;doc.activeElement=this}};
  doc.getElementById=id=>({script:ui,loading,'spring-start':section})[id];
  const screen=fullscreenControl(doc,corner,{},()=>counter.resize++);
  const start=()=>startSpring(doc,screen,()=>counter.paint++,()=>counter.audio++);
  const key=(code,extra={})=>win.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{code,...extra}));
  return {doc,win,ui,section,launch,corner,counter,start,key,screen,setFullscreen};
}

test('the landing uses a real sunrise without consuming any movement, sound, hint or quest time',()=>{
  const s=visitGarden(214,{}, {spring:true}).s;
  const before=structuredClone(s),light=springSight(s);
  const ferry=ferrySunrise(s);
  assert.notEqual(ferry,s);
  assert.deepEqual(s, before);
  assert.deepEqual(springSight(s),light);
  assert.equal(ferry.notes.length,0);
  assert.equal(springSight(ferry).bloom,1);
  assert.equal(springSight(ferry).vision,1);
  assert.equal(springSight(s).vision,0);
});

test('a single launcher gesture enters the full document, not just the WebGL canvas',async()=>{
  for(const method of ['Enter','NumpadEnter','Alt+Enter','click']){
    const f=fixture(),ready=f.start();
    assert.equal(f.doc.activeElement,f.launch);
    assert.equal(f.launch.span.textContent,'全屏进入');
    f.key('KeyW');f.key('Enter',{repeat:true});f.key('Enter',{ctrlKey:true});
    assert.equal(f.counter.audio,0);
    assert.equal(f.counter.entry,0);
    f.win.dispatchEvent(new Event('resize'));
    assert.equal(f.counter.paint,2);
    f.win.addEventListener('keydown',f.screen.key);
    if(method==='click')f.launch.dispatchEvent(new Event('click'));
    else f.key(method==='Alt+Enter'?'Enter':method,{altKey:method==='Alt+Enter'});
    f.launch.dispatchEvent(new Event('click'));
    await ready;
    assert.equal(f.counter.entry,1);
    assert.equal(f.counter.exit,0);
    assert.ok(f.screen.active()&&f.section.hidden);
    assert.equal(f.counter.audio,1);
    assert.equal(f.doc.activeElement,f.ui);
    f.win.dispatchEvent(new Event('resize'));
    assert.equal(f.counter.paint,2);
    f.launch.dispatchEvent(new Event('click'));
    assert.equal(f.counter.audio,1);
  }
});

test('a loading-time fullscreen request keeps the audio gesture and cannot exit on Enter',async()=>{
  for(const method of ['click','Alt+Enter']){
    const f=fixture();
    f.win.addEventListener('keydown',f.screen.key);
    if(method==='click')f.corner.dispatchEvent(new Event('click'));
    else f.key('Enter',{altKey:true});
    await Promise.resolve();
    assert.equal(f.screen.active(),true);
    const ready=f.start();
    assert.equal(f.launch.span.textContent,'进入流萤渡');
    f.setFullscreen(false);
    assert.equal(f.launch.span.textContent,'全屏进入');
    f.setFullscreen(true);
    f.key('Enter');
    await ready;
    assert.equal(f.counter.audio,1);
    assert.equal(f.counter.entry,1);
    assert.equal(f.counter.exit,0);
    assert.equal(f.screen.active(),true);
  }
});

test('unavailable fullscreen does not strand the player behind the title',async()=>{
  const f=fixture(false),ready=f.start();
  assert.equal(f.launch.span.textContent,'进入流萤渡');
  f.key('Enter');
  await ready;
  assert.equal(f.counter.entry,0);
  assert.equal(f.counter.audio,1);
  assert.equal(f.doc.activeElement,f.ui);
});
