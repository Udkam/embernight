import test from 'node:test';
import assert from 'node:assert/strict';
import {swallowLetterMotion,swallowLetterTime,swallowLetterRack,swallowLetterRoom} from '../src/game/ebb/swallow-letter.js';
import {islands} from '../src/game/ebb/delta.js';
import {letter} from '../src/game/ebb/passage.js';

test('a single paper physically travels from the replaced stand to the unchanged post, then opens',()=>{
 const room=islands[swallowLetterRoom],old=room.props.find(([x,y])=>x===swallowLetterRack[0]&&y===swallowLetterRack[1]);
 assert.ok(old);
 assert.deepEqual(letter(swallowLetterRoom),{x:366.89,y:-92.16});
 const a=swallowLetterMotion(0),middle=swallowLetterMotion(.4),end=swallowLetterMotion(swallowLetterTime);
 assert.ok(a.feed===0&&a.crease>.50);
 assert.ok(middle.feed>.6&&middle.lift>.14&&middle.crease>.49);
 assert.ok(end.feed===1&&end.crease<.03&&Math.abs(end.lift)<.001);
 assert.equal(swallowLetterMotion(null),null);
});
test('reduced motion preserves visible before and after paper states without flight or stacking',()=>{
 const a=swallowLetterMotion(.49,true), b=swallowLetterMotion(.56,true);
 assert.equal(a.feed,0);assert.equal(b.feed,1);assert.ok(b.crease<a.crease);
 assert.ok(a.lift===0&&b.lift===0);
});
