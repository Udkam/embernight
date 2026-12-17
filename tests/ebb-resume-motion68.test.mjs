import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Controller} from '../src/game/controller.js';
import {Crossing} from '../src/game/ebb/crossing.js';
const samples=(axes,pressed)=>[{mapping:'standard',connected:true,index:0,axes,
  buttons:Array.from({length:16},(_,i)=>({pressed:pressed.includes(i)}))}];

test('arming a restored fight can keep held stick direction but drops all held action and aim commands',()=>{
 const p=new Controller(),live={countdown:1};
 p.sample(samples([.246,.852,.802,.13],[2,4,5]),.016,live);
 const incoming={x:p.frame.x,y:p.frame.y};
 assert.ok(incoming.y>.78&&p.frame.aim!=null&&p.frame.held.includes('light'));
 p.flush(true);
 assert.deepEqual([p.frame.x,p.frame.y],[incoming.x,incoming.y]);
 assert.equal(p.frame.aim,null);assert.deepEqual(p.frame.held,[]);assert.deepEqual(p.frame.commands,[]);
 const ignored=p.sample(samples([.246,.852,0,0],[2,4,5]),.016,{});
 assert.ok(ignored.y>.78);assert.deepEqual(ignored.held,[]);assert.deepEqual(ignored.commands,[]);
 p.sample(samples([0,0,0,0],[]),.016,{});
 const press=p.sample(samples([0,0,0,0],[2]),.016,{});
 assert.deepEqual(press.held,['light']);assert.deepEqual(press.commands,['light']);
 p.flush();assert.deepEqual([p.frame.x,p.frame.y],[0,0]);assert.deepEqual(p.frame.held,[]);
});

test('restored combat signals only at the exact countdown boundary, not while an attack is held',()=>{
 const archive=JSON.parse(readFileSync(new URL('./ebb-darkroom-edge67.json',import.meta.url)));
 let normal=0,ready=0;
 const j=new Crossing(214,archive,{},{
   flush(){normal++;},releaseCountdown(){ready++;},
 });
 j.resume();const s=j.s,coords=[s.p.x,s.p.y],stamina=s.p.focus,id=s.serial;
 assert.ok(s.panel?.type==='wake');
 j.press('accept');const oldCount=normal;assert.equal(s.countdown,192);
 for(let k=0;k<191;k++)j.step({x:.6,y:.7,light:true});
 assert.equal(ready,0);assert.equal(s.countdown,1);
 j.press('art');
 j.step({x:.6,y:.7,light:true});
 assert.deepEqual([s.countdown,ready,normal],[0,1,oldCount]);
 assert.deepEqual([s.p.x,s.p.y],coords);assert.equal(s.p.focus,stamina);assert.equal(s.serial,id);
 j.step({});assert.equal(ready,1);
 const old=new Crossing(214,archive,{},{flush(){normal++;}});old.resume();old.press('accept');
 const then=normal;for(let k=0;k<192;k++)old.step({});
 assert.equal(normal,then+1,'non-browser integration can keep its ordinary flush');
});
