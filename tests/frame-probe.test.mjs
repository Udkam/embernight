import test from 'node:test';
import assert from 'node:assert/strict';
import {FrameProbe} from '../src/game/frame-probe.js';
test('separate callback jitter, render work, ink-only redraws and focus',()=>{
 const q=new FrameProbe();q.start(100);
 q.frame(100,true,false);q.paint(100,4,2);
 q.frame(116,true,false);q.paint(116,-1,2);
 q.frame(215,false,false);q.paint(215,4.3,2.4);
 const r=q.stop(250);
 assert.equal(r.callbacks,3);assert.equal(r.draws,2);assert.equal(r.overlays,1);assert.equal(r.focus,2);
 assert.equal(r.raf.p95,99);assert.equal(r.raf.slow,.5);
 assert.equal(r.drawGap.p95,115);
 assert.equal(r.gpuCPU.p95,4.3);
 q.start(300,true);q.frame(310,true,false);q.frame(326,true,false);
 const cold=q.stop(345);
 assert.ok(!q.frozen);assert.ok(!cold.draws&&cold.raf.p95===16&&cold.drawGap.p95===null);
});

