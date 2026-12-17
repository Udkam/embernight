import test from 'node:test';
import a from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {backwashRun} from './backwash55-replay.mjs';
import {validBackwash,washer,receiver,tether,paperSite} from '../src/game/tide/backwash.js';

test('the known west ward path permits a new physical receipt without adding a second reward',()=>{
 const early=backwashRun('Falls-open');
 a.ok(!paperSite(early.base.state,'Falls'));
 const r=backwashRun();
 a.ok(r.marks.receiver>r.marks.rising&&r.marks.tie>r.marks.read);
 a.ok(r.stops.sent.state.tide.chronicle.backwash.sent-r.stops.wet.state.tide.chronicle.backwash.wet>5);
 const invalid=structuredClone(r.stops.sent.state);
 invalid.tide.chronicle.backwash.read=invalid.tide.chronicle.backwash.wet;
 a.equal(validBackwash(invalid),false);
 a.ok([washer,receiver,tether].every((p,i,b)=>b.every((q,j)=>i===j||Math.hypot(q.x-p.x,q.y-p.y)>2.82)));
});

test('the staged wet paper, sill, turnwheel and goose cord have baked named geometry',()=>{
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const g=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)));
 for(const group of ['BackwashSplinedWheel','BackwashWheelPinion','BackwashRunnelSill','BackwashWetFeathers','BackwashGoosePaper','BackwashGooseTie','BackwashCordLoop','BackwashStoneRunnel','BackwashCourierWingL','BackwashCourierWingR'])
   a.ok(g.nodes.some(n=>n.name===group),group);
});
