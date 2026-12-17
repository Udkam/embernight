import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {keep} from '../src/game/tide/shots.js';
import {takeOver} from '../src/game/tide/keeper.js';
import {signals} from '../src/game/tide/story.js';
import {tideLand} from '../src/game/land.js';

function start(saved){
 const j=new Crossing(214,saved,{});if(saved)j.resume();else{j.press('accept');j.press('pause');}
 for(let n=0;n<250&&(j.s.countdown||j.s.transition);n++)j.step({});
 return j;
}
test('the copper response keeps the west gate and a grounded NPC at the pipe, not at every old footprint',()=>{
 const j=start(),s=j.s,p=s.p;
 Object.assign(p,{x:-1.1,y:29,floor:-3.6});j.arrive('Steps');
 assert.equal(keep(s,{},p),null);
 assert.equal(signals(s)?.id,'answer');j.press('interact');
 assert.equal(s.tide.signal,true);assert.equal(s.tide.route,'reply');assert.equal(p.freight,true);
 const fixed=keep(s,{},p);assert.ok(fixed&&fixed.speed===0&&fixed.floor===-3.6);
 assert.ok(tideLand.support({...fixed},.23,{...p,...fixed}));
 for(let i=0;i<33;i++)j.step({x:-1,y:0});
 const to=keep(s,{},p);assert.ok(to&&to.x===fixed.x&&to.y===fixed.y);
 for(let i=0;i<127;i++)j.step({x:-1,y:0});
 assert.ok(s.p.x<-8.17);
 assert.equal(keep(s,{},p),null);
 assert.equal(s.tide.trail.length,0);
});
test('old saved trail remains compatible but is not played back; only the stall can hold him in Haven',()=>{
 const j=start(),s=j.s,p=s.p;
 Object.assign(p,{x:-1.1,y:29,floor:-3.6});j.arrive('Steps');j.press('interact');
 Object.assign(p,{x:-8.91,y:29,floor:-3.6});
 s.tide.trail=[{x:-7.05,y:29,floor:-3.6,a:0},{x:-8.87,y:29,floor:-3.6,a:0}];
 const old=checkpoint(s);assert.ok(validCheckpoint(old));
 const restored=start(old),v=restored.s;
 assert.equal(v.tide.signal,true);assert.equal(v.p.freight,true);
 assert.equal(v.tide.trail.length,0);assert.equal(old.state.tide.trail.length,2);
 assert.equal(keep(v,{},v.p),null);
 Object.assign(v.p,{x:4.64,y:3.04,floor:0});restored.arrive('Haven');
 const here=keep(v,{},v.p);
 Object.assign(v.p,{x:-4.53,y:6.67});
 const there=keep(v,{},v.p);
 assert.equal(here.x,there.x);assert.equal(here.y,there.y);assert.equal(here.speed,0);
 const film={keeper:{x:98,y:17,floor:0}};
 assert.equal(keep(v,film,v.p),film.keeper);
 takeOver(v);
 assert.equal(keep(v,{},v.p),v.p,'player-controlled rescue still takes over');
 assert.equal(keep(v,{wardrobe:true},v.p),null);
});
