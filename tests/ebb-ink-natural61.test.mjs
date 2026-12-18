import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {hairline,profile} from '../src/game/ebb/quill.js';
import {ferryBeat} from '../src/game/ebb/ink-borrow.js';
import {deepTask,deepSignal} from '../src/game/ebb/passage.js';

const fixture=name=>JSON.parse(readFileSync(new URL('./fixtures/'+name,import.meta.url)));
test('without rewriting a single combat value, a full input tape cuts, borrows, crosses and earns the real ink ferry',()=>{
 const save=fixture('landscape-61-entry.json'),proof=fixture('landscape-61-tape.json');
 assert.ok(validCheckpoint(save));
 const game=new Crossing(save.state.seed,save,{},{});game.resume();
 const s=game.s,seen={},record=(tag)=>{seen[tag]={
   state:ferryBeat(s)?.stage,where:s.id,task:deepTask(s),p:s.p.hp,boss:s.enemies[0]?.hp,
   q:s.fight?.inkArt,borrowed:s.tide.arc.inkFerry,landing:deepSignal(s)?.id
 };};
 const marks=Object.entries(proof.tags).filter(([tag])=>tag!=='cast2');
 marks.push(['first-expiry',proof.events.find(q=>q.k==='cast2').at]);
 let fights;
 const real={};
 const draw=(z,reduced)=>{
  const planks=[],folds=[];
  hairline({
   circle(){},diamond(){},
   shape(...args){if(args[2]==='#52442a')folds.push(args[0]);},
   segment(...args){if(args[4]==='#f4e0b8')planks.push(args.slice(0,4));},
  },z,(x,y)=>[x,y],reduced?11:39,Math.min(1,z.t/z.wind),z.t>=z.wind,reduced);
  return {planks,folds};
 };
 function sampleBridge(){
  const f=ferryBeat(s);
  if(!f?.bridge||real[f.stage])return;
  real[f.stage]=checkpoint(s);
  assert.ok(validCheckpoint(real[f.stage]));
  for(const reduced of [false,true]){
   const z=f.bridge,{planks,folds}=draw(z,reduced);
   if(f.stage==='laying'){
    assert.ok(z.wind-z.t>1.23);
    assert.equal(planks.length,0,'a bridge cannot look fully spanable before the signed pulse');
    assert.equal(folds.length,2);
    for(const [i,face] of folds.entries())
     assert.ok(face.every(([x,y])=>(y-profile(z,x).c)*(i?1:-1)>.49*profile(z,x).r));
   }else{
    assert.ok(z.t>=z.wind&&z.t-z.wind<.01);
    assert.equal(folds.length,0);assert.equal(planks.length,7);
    for(const [x,y,x2,y2] of planks){
     assert.equal(x2,x);assert.ok(Math.abs(x-z.bridgeAt)<z.bridgeW);
     assert.ok(y<profile(z,x).c&&y2>profile(z,x).c);
    }
    assert.equal(draw({...z,hit:true},reduced).planks.length,0);
    assert.equal(draw({...z,t:z.life},reduced).planks.length,0);
   }
  }
  assert.deepEqual(real[f.stage].state,checkpoint(s).state);
 }
 for(let i=0;i<=proof.tape.length;i++){
   for(const [tag,n] of marks)if(i===n)record(tag);
   if(i===proof.tape.length)break;
   const q=proof.tape[i];
   if(typeof q==='string'){game.press(q);if(i===0)fights=s.fight;continue;}
   const [n,x,y,b]=q;
   for(let k=0;k<n;k++){game.step({x,y,light:!!(b&1),heavy:!!(b&2),guard:!!(b&4)});sampleBridge();}
   s.notes.length=0;
 }
 const atBridge=proof.events.find(x=>x.k.startsWith('bridge')).k;
 assert.deepEqual(Object.keys(real),['laying','walk']);
 for(const [stage,save] of Object.entries(real)){
  const restored=new Crossing(save.state.seed,save,{},{});restored.resume();
  assert.equal(ferryBeat(restored.s)?.stage,stage);
  assert.deepEqual(draw(ferryBeat(restored.s).bridge,true),draw(ferryBeat(save.state).bridge,true));
 }
 assert.equal(s.assist,false);assert.equal(seen.start.boss,2056);assert.equal(seen.start.p,105);
 assert.equal(seen.ink1.state,'borrow');assert.equal(seen['first-expiry'].state,undefined);
 assert.equal(seen.load1.state,'held');assert.match(seen.load1.task,/墨已收住/);
 assert.equal(seen[atBridge].state,'laying');assert.match(seen[atBridge].task,/纸板未定/);
 assert.equal(seen.cross.state,undefined);assert.equal(seen.cross.boss,1973);
 assert.equal(seen.cross.p,47);assert.equal(fights.hurt,150);
 assert.equal(seen.out.borrowed,true);assert.equal(seen.boat.landing,'inkboat');
 assert.equal(seen.return.where,'Sounding');assert.equal(s.done.Landscape,true);
});
