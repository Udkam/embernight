import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,inside} from '../src/game/land.js';
import {plateCorners} from '../src/game/ebb/silver-plate.js';
import {rehearsalClock,rehearsalGlass,rehearsalLens,rehearsalPoint,rehearsalRoom} from '../src/game/ebb/rehearsal-plate.js';
const initial=()=>({run:true,id:rehearsalRoom,p:{...rehearsalGlass,floor:0,hp:110},now:1,fight:null,tide:{arc:{}}});

test('harmless rehearsal needs the real latch and reproduces the moving shadow without adding game state',()=>{
 const tick=rehearsalClock(),s=initial(),keys=Object.keys(s);
 assert.equal(tick(s),null);
 s.tide.arc.reelCurtain=true;
 let q=tick(s);assert.ok(q&&q.t===0);
 s.now+=1.07;q=tick(s);assert.ok(q.pose&&!q.shade);s.p.x+=.55;
 s.now+=.345;q=tick(s);assert.ok(q.shade&&q.fixed);
 assert.equal(s.p.hp,110);assert.equal(s.fight,null);assert.deepEqual(Object.keys(s),keys);
 assert.deepEqual(s.tide.arc,{reelCurtain:true});
 s.id='LampCinema';assert.equal(tick(s),null);
 s.id=rehearsalRoom;s.p={...rehearsalGlass,floor:0,hp:110};q=tick(s);
 s.now+=1.43;q=tick(s);assert.ok(q.fixed&&!q.shade);
 s.panel={type:'pause'};assert.equal(tick(s),null);
});

test('projection floor retains walk-up and walk-around and does not introduce a collision at the little lens',()=>{
 const a=areas[rehearsalRoom];
 for(const p of plateCorners.map(([u,v])=>rehearsalPoint(u,v)))assert(inside(a,p,.445));
 assert(!inside(a,rehearsalLens,.377),'lens outside playable rim rather than clipping the main line');
 assert.equal(a.walls.length,0);
});
