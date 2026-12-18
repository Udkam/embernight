import test from 'node:test';
import assert from 'node:assert/strict';
import {drawWolfTrail} from '../src/game/ebb/wolf-sight.js';

function frame(z,ready=false,urgent=false){
 const layer=[];
 const ok=drawWolfTrail({shape(...a){layer.push(a);}},z,(x,y)=>[x,y],ready,urgent);
 return {ok,layer};
}

test('paw stamps preserve the original delayed impact disc, rather than the decorative floor glyph',()=>{
 const stroke={kind:'paw',r:1.504,wind:.741,power:15};
 const first=frame(stroke),warning=frame(stroke,false,true),hit=frame(stroke,true);
 assert(first.ok&&warning.ok&&hit.ok);
 for(const f of [first,warning,hit]){
  for(const [x,y] of f.layer[0][0])assert(Math.abs(Math.hypot(x,y)-stroke.r)<1e-10);
 }
 assert.equal(warning.layer.length,first.layer.length+3);
 assert.equal(hit.layer.length,warning.layer.length);
 assert.deepEqual(stroke,{kind:'paw',r:1.504,wind:.741,power:15});
 assert.equal(frame({kind:'else',r:2}).ok,false);
});
test('white wolf line is a track with centred feet, using exact rectangular damage support',()=>{
 const stroke={kind:'pawline',r:.887,reach:7.422};
 const {layer}=frame(stroke);
 assert.deepEqual(layer[0][0],[[0,-.887],[7.422,-.887],[7.422,.887],[0,.887]]);
 for(const [points] of layer)for(const [x,y] of points){
  assert(x>=0&&x<=7.422);assert(Math.abs(y)<=.887);
 }
});
