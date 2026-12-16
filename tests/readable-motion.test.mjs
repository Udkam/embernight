import test from 'node:test';
import assert from 'node:assert/strict';
import {attackFacing,visualRedirect} from '../src/game/readable-motion.js';
import {dist,areas,local} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
const wrap=d=>Math.atan2(Math.sin(d),Math.cos(d));
test('the skeleton eases into the same stroke bearing before first contact',()=>{
 const actor={a:Math.PI*.971,swing:{t:0,beats:[.131],beat:0,faceFrom:0}};
 assert.equal(attackFacing(actor),0);
 let previous=0;
 for(let t=.008;t<.129;t+=.008){
    actor.swing.t=t;
    const draw=attackFacing(actor);
    assert.ok(draw>=previous&&draw-previous<=.52);
    previous=draw;
 }
 actor.swing.t=.131;assert.ok(Math.abs(wrap(attackFacing(actor)-actor.a))<1e-8);
});
test('a deliberate early switch starts from the visible shoulder and resolves at contact; a late switch cannot rewind its pose',()=>{
 const actor={a:0,swing:{t:.033,beats:[.146],beat:0,faceFrom:Math.PI}};
 const start=attackFacing(actor);
 visualRedirect(actor,actor.swing,-.83);
 assert.equal(actor.swing.faceFrom,start);
 assert.equal(actor.swing.faceAt,.033);
 actor.a=-.83;
 assert.equal(attackFacing(actor),start);
 actor.swing.t=.129;visualRedirect(actor,actor.swing,3);
 assert.equal(actor.swing.faceAt,.033);
 actor.swing.t=.146;
 assert.ok(Math.abs(wrap(attackFacing(actor)-actor.a))<1e-8);
});

