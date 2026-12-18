import test from 'node:test';
import assert from 'node:assert/strict';
import {watchStroke,paintWatchStroke} from '../src/game/ebb/bell-watch-sight.js';
import {ahead,TAU} from '../src/game/land.js';

test('Clappers draws the physical watch gap without painting over the other beat or altering the hit data',()=>{
  const z={x:12,y:-10,kind:'watch',shape:'ring',r:6.397,reach:.692,gap:.687,a:.34,t:.11,wind:1.782};
  assert.ok(watchStroke('Clappers',z));
  assert.equal(watchStroke('Firetrail',z),false);
  assert.equal(watchStroke('Clappers',{...z,kind:'bellglass'}),false);
  const project=p=>[p.x,p.y],next=Object.freeze(z),flat=[],fills=[],arcs=[];
  const d={segment:(...a)=>flat.push(a),shape:(...a)=>fills.push(a)};
  const circle=(r,at=0,len=TAU)=>{arcs.push([r,at,len]);return Array.from({length:45},(_,i)=>project(ahead(z,at+len*i/44,r)));};
  paintWatchStroke(d,next,z.a,project,circle,false);
  assert.equal(fills.length,0,'the late forecast cannot fill the safe notch');
  const low=z.r-z.reach,high=z.r+z.reach,angle=z.a-z.gap;
  assert.deepEqual(flat.at(-3).slice(0,4),[...project(ahead(z,angle,low)),...project(ahead(z,angle,high))]);
  assert.deepEqual(arcs.slice(0,2),[[high,z.a+z.gap,TAU-2*z.gap],[low,z.a+z.gap,TAU-2*z.gap]]);
  fills.length=flat.length=0;
  paintWatchStroke(d,{...z,t:z.wind},z.a,project,circle,true);
  assert.equal(fills.length,2,'the live floor only paints the original annulus');
  assert.equal(flat.length,8,'two notches per end distinguish the second strike without depending on color');
});

