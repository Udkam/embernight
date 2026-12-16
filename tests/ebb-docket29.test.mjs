import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {clear,dist,local,direction,ahead} from '../src/game/land.js';
import {docketBench,docketMemo,docketSignal,pairDocket,useDocket,usedSlit} from '../src/game/ebb/docket.js';
import {touched} from '../src/game/ebb/paint.js';
import {indexRows} from '../src/game/tide/chronicle.js';

const opt={seed:214,order:[0],slots:[0,1,2,3,4,5],finish:false,collect:false};
const run=(j,n,i={})=>{for(let k=0;k<n;k++)j.step(i);};
const save=(s,name)=>{
 const q=checkpoint(s);assert.ok(validCheckpoint(q),name);
 if(process.env.DOCKET_PROOF)writeFileSync(resolve(process.env.DOCKET_PROOF,'29-'+name+'.json'),JSON.stringify(q));
 return q;
};
test('the ordinary campaign actually fights both ranks and returns to the live paper route',()=>{
 const pressure=new Map();
 const v=passage({...opt,prepareReturn:true,snap:['Registry-start','Registry-change','Registry-done','Proof-arrive','Landscape-done'],
  inspect(s){
   if(!useDocket(s))return;
   for(const z of s.fight.strokes||[])if(z.docketGap!=null&&!pressure.has(z.id))pressure.set(z.id,[z.docketTurn,z.a,z.wind]);
  }});
 assert.equal(v.j.s.id,'Sounding');
 assert.ok(v.bouts.some(q=>q.id==='Registry'&&q.won));assert.ok(v.bouts.some(q=>q.id==='Landscape'&&q.won));
 assert.ok([...pressure.values()].some(q=>q[0]===0),'the first real seal fires');
 assert.ok([...pressure.values()].some(q=>q[0]===1),'the rotating second seal fires');
 for(const [key,sv] of v.images)if(process.env.DOCKET_PROOF)writeFileSync(resolve(process.env.DOCKET_PROOF,'29-'+key+'.json'),JSON.stringify(sv));
});
function configured(){
 const v=passage({...opt,stop:'Registry-start'}),j=v.j,s=j.s,b=s.fight,e=s.enemies[0];
 s.transition=s.countdown=0;
 Object.assign(s.p,local('Registry'),{a:0,blink:0,kx:0,ky:0,guard:0});
 Object.assign(e,local('Registry',[-4.716,.042]),{gather:0,phase:2,phaseTime:0,transform:false,attack:null,windCD:9,stun:3.1});
 b.timer=1;b.special=9;b.strokes=[];b.rule=2;
 const list=pairDocket(s,e,true,3);
 assert.equal(list.length,2);
 for(const z of list)z.measure=b.rule;
 b.verse={number:2,face:0,age:0,opening:2.58,next:4.95,opened:false,lift:false,missed:false,spent:false,owner:e.id};
 return {j,s,b,e,list};
}
test('slit and paint share exact shapes, unsafe stillness takes damage, and deliberate standing in the gutter matters',()=>{
 const a=configured(),b=configured();
 const z=a.list[0],t=a.list[1];
 assert.ok(touched(z,a.s.p),'standing where the boss saw you is inside the stamp');
 assert.ok(t.wind-z.wind>.9&&t.a!==z.a&&t.veiled>=z.life&&t.wind-t.veiled>.563);
 const aligned={x:z.x,y:z.y};assert.ok(!touched(z,aligned));
 assert.ok(clear(aligned,.472,'Registry'));
 assert.ok(touched(z,ahead(aligned,z.a,z.docketGap+.162)));
 assert.ok(!touched(z,ahead(aligned,z.a+Math.PI*.5,z.r+.41)));
 const low=()=>a.s.p.hp;
 for(const p of [a,b]){
   const z=p.list[0];z.t=z.wind-.401;p.list[1].t=.122;
 }
 const saved=save(a.s,'paint-danger');const malformed=structuredClone(saved.state);malformed.fight.strokes[0].docketGap=9;
 assert.equal(validCheckpoint(checkpoint(malformed)),false);
 const q=b.list[0];
 const at=ahead(q,q.a-.009,-.971);
 Object.assign(b.s.p,at,{blink:0});save(b.s,'paint-ready');
 const moment=q.t;q.t=q.wind-.705;save(b.s,'paint-native-ready');q.t=moment;
 const untouched=b.s.p.hp,original=low();
 run(a.j,52);
 assert.ok(low()<original,'unmoved player gets hurt');
 run(b.j,28,{x:1});run(b.j,24);
 assert.equal(b.s.p.hp,untouched);
 assert.ok(b.b.verse.lift,'standing in the white slit gives a punish window');
 save(b.s,'paint-exposed');
 const choose=configured();const first=choose.list[0];
 Object.assign(choose.s.p,ahead(first,first.a+Math.PI*.5,first.r+.851),{blink:0});
 const atStart=choose.s.p.hp;
 run(choose.j,162);assert.ok(choose.s.p.hp===atStart&&!choose.b.verse?.lift,'going around remains safe without inventing a counter');
});
test('the real paper is optional; leaving one of two records cannot reopen or repay the old combat',()=>{
 for(const mode of ['archive','return']){
  const v=passage({...opt,slots:[0,1,2,3],sideTrip({s,j,walk,command,menu}){
   walk(docketBench,.54);
   assert.equal(docketSignal(s)?.id,'docketProof');save(s,'receipt-ready-'+mode);
   const before=[s.cash,s.stats.coins,s.p.hp,s.tide.arc.readings.length,s.tide.arc.cleared.slice()];
   command('interact');assert.equal(s.panel.title,'木柄上的两道牙印');menu('docket/'+mode);
   assert.equal(s.tide.chronicle.docket,mode);assert.ok(docketMemo(s));assert.ok(indexRows(s,'story').some(x=>x[0]==='docket'));
   assert.equal(docketSignal(s),null);assert.deepEqual([s.cash,s.stats.coins,s.p.hp,s.tide.arc.readings.length,s.tide.arc.cleared.slice()],before);
   save(s,'receipt-saved-'+mode);
  }});
  assert.ok(v.j.s.done.Registry);
 }
});
test('the original press and paper are semantic meshes, located entirely outside required door starts',()=>{
 const g=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url)),nodes=JSON.parse(g.subarray(20,20+g.readUInt32LE(12))).nodes;
 for(const name of ['DocketPrintingPress','DocketMovingSeal','DocketPointer','DocketReceipt','DocketProofPaper'])
  assert.equal(nodes.filter(n=>n.name===name).length,1,name);
 assert.ok(clear(docketBench,.56,'Registry'));
});

test('a near-edge orientation with no legal primary space starts one visible seal and stays checkpointable',()=>{
 const v=passage({seed:328,order:[0],slots:[0,1,2,3],finish:false,collect:false,snap:['Registry-world']});
 assert.ok(v.bouts.some(q=>q.id==='Registry'&&q.won));
 const found=v.images.find(([key])=>key==='Registry-world')[1];
 assert.ok(validCheckpoint(found));
 const marks=found.state.fight.strokes.filter(z=>z.docketGap!=null);
 assert.ok(marks.length>=1);
 assert.equal(marks[0].docketTurn,0);
 assert.equal(marks[0].veiled,undefined);
});
