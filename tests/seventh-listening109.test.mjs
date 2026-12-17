import test from 'node:test';
import assert from 'node:assert/strict';
import {openEar,recordReply,chooseReply,validEar} from '../src/game/ebb/seventh-listening.js';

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
