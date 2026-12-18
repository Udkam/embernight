import test from 'node:test';
import assert from 'node:assert/strict';
import {paintTypeBlock} from '../src/game/ebb/typeblock-sight.js';

function proof({kind='syllable',side=-1,live=false,reduced=false,progress=.38}={}){
 const calls=[];
 const d=Object.fromEntries(['shape','text','segment'].map(name=>[name,(...args)=>calls.push({name,args})]));
 const z=Object.freeze({kind,side,shape:'box',r:1.264,x:10,y:20});
 const painted=paintTypeBlock(d,z,(x,y)=>[z.x+x,z.y+y],p=>[p.x,p.y],16,progress,live,reduced);
 return {painted,calls};
}

test('type cases preserve a single exact fixed collision footprint',()=>{
 const a=proof(), b=proof({live:true}), c=proof({reduced:true});
 const bounds=r=>[[10-r,20-r],[10+r,20-r],[10+r,20+r],[10-r,20+r]];
 for(const q of [a,b,c]){
  assert.ok(q.painted);
  assert.deepEqual(q.calls.filter(i=>i.name==='shape').map(i=>i.args[0]),[bounds(1.264),bounds(1.264)]);
 }
 assert.notEqual(a.calls[0].args[1],b.calls[0].args[1]);
 assert.equal(a.calls.filter(x=>x.name==='segment').length,9);
 assert.equal(c.calls.filter(x=>x.name==='segment').length,8);
});

test('the two separate characters remain discernible and other strokes are untouched',()=>{
 assert.deepEqual(proof().calls.filter(x=>x.name==='text').map(x=>x.args[0]),['日','日']);
 assert.deepEqual(proof({side:1}).calls.filter(x=>x.name==='text').map(x=>x.args[0]),['月','月']);
 assert.deepEqual(proof({kind:'seal'}),{painted:false,calls:[]});
 assert.deepEqual(proof({kind:'wire'}),{painted:false,calls:[]});
});
