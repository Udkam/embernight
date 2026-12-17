import test from 'node:test';
import assert from 'node:assert/strict';
import {openEar,recordReply,chooseReply,validEar} from '../src/game/ebb/seventh-listening.js';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {direction,cos,sin} from '../src/game/land.js';

test('an old battle does not acquire an ear; only resolved Anchorite outcomes can become a five-result history',()=>{
 const s={fight:{timer:0,bellScore:{}}},boss={model:'Anchorite'};
 assert.equal(recordReply(s,boss,'approach'),false);
 const ear=s.fight.bellScore.ear=openEar();
 assert.equal(recordReply(s,{model:'Warden'},'approach'),false);
 assert.equal(recordReply(s,boss,'heldKey'),false);
 assert.equal(recordReply(s,boss,'approach'),true);
 assert.equal(recordReply(s,boss,'approach'),false);
 for(let i=1;i<=6;i++){
   s.fight.timer=i;
   assert.ok(recordReply(s,boss,['parry','dodge','approach'][i%3]));
 }
 assert.equal(ear.history.length,5);
 assert.equal(chooseReply(ear,6),null);
 assert.ok(validEar(JSON.parse(JSON.stringify(ear)),6));
 assert.equal(validEar(ear,4),false);
});

test('ordinary four-seal play causes one visible adaptation; running in takes damage, holding out retains life',()=>{
 let snap,number=0,last=null;
 const v=passage({seed:216,order:[3,5,1,2],slots:[0,2,3,5],collect:false,ending:'remember',inspect(s){
   const score=s.fight.bellScore;
   if(score?.live?.name!=='listen')return;
   if(last!==score.live.mark){++number;last=score.live.mark;}
   if(!snap){assert.equal(score.live.mode,'approach');snap=checkpoint(s);}
 }});
 assert.equal(number,1);
 assert.ok(validCheckpoint(snap)&&v.bouts.some(b=>b.id==='DryHeart'&&b.won));
 assert.equal(v.j.s.tide.arc.epilogue,'remember');
 for(const close of [true,false]){
   const j=new Crossing(snap.state.seed,snap,{},{});j.resume();
   if(j.s.panel?.type==='wake')j.press('accept');
   const s=j.s,e=s.enemies.find(e=>e.model==='Anchorite'),hp=s.p.hp,initial=direction(s.p,e)+(close?0:Math.PI);
   for(let k=0;k<500&&s.countdown>0;k++)j.step({});
   assert.ok(!s.countdown);
   for(let k=0;k<104;k++){
     const walk=close?k<31:k<46;
     j.step(walk?{x:cos(initial),y:sin(initial)}:{});
   }
   if(close)assert.ok(hp-s.p.hp>=20,'running back into reach takes a real hit');
   else assert.equal(s.p.hp,hp,'letting the strike expire does not spend life');
 }
});
test('three repeated resolved outcomes lock a single choice; expired outcomes cannot steer the next encounter',()=>{
 const ear=openEar(),s={fight:{timer:0,bellScore:{ear}}},e={model:'Anchorite'};
 ['approach','parry','approach','dodge','approach'].forEach((k,i)=>{
   s.fight.timer=i;
   assert.ok(recordReply(s,e,k));
 });
 assert.equal(chooseReply(ear,4),'approach');
 assert.equal(chooseReply(ear,20),null);
 ear.used=true;
 assert.equal(chooseReply(ear,4),null);
});

test('the same ordinary four-seal route can win by returning guards or borrowing rather than just the aggressive plan',()=>{
 for(const style of ['return','borrow']){
   const v=passage({seed:216,order:[3,5,1,2],slots:[0,2,3,5],collect:false,ending:'remember',battleStyle:{DryHeart:style}});
   const b=v.bouts.find(b=>b.id==='DryHeart');
   assert.ok(b.won&&b.guards>=5&&b.duration<55);
   assert.equal(v.j.s.tide.arc.epilogue,'remember');
 }
 for(const form of ['dodge','parry']){
   const history=[form,'approach',form,'approach',form].map((k,at)=>({form:k,at}));
   assert.equal(chooseReply({history,used:false},4),form);
 }
});

test('standing still in the four-seal finale dies; near retry replays the round, not the long entry or an ending',()=>{
 const v=passage({seed:216,order:[3,5,1,2],slots:[0,2,3,5],collect:false,ending:'remember',
  lose:'DryHeart',snap:['DryHeart-retry','answer']});
 const runs=v.bouts.filter(b=>b.id==='DryHeart');
 assert.deepEqual(runs.map(x=>x.won),[false,true]);
 const {state:s}=v.images.find(([k])=>k==='DryHeart-retry')[1];
 assert.equal(s.id,'DryHeart');
 assert.equal(s.fight,null);
 assert.equal(s.cut,null);
 assert.equal(s.tide.arc.fallen.key,'undertowDryHeart');
 assert.equal(s.tide.arc.epilogue,null);
 assert.equal(v.j.s.tide.arc.epilogue,'remember');
});
