import test from 'node:test';
import assert from 'node:assert/strict';
import {leftoverTap} from '../src/game/remap.js';
test('the touch that opens a binding dialog is not a second click at the same point',()=>{
 const press={x:147,y:618,at:900};
 assert.equal(leftoverTap(press,{clientX:151,clientY:616},990),true);
 assert.equal(leftoverTap(null,{clientX:151,clientY:616},990),false);
 assert.equal(leftoverTap(press,{clientX:151,clientY:616},1720),false);
 assert.equal(leftoverTap(press,{clientX:194,clientY:616},990),false);
});

