import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {direction} from '../src/game/land.js';
import {turnToThree} from '../src/game/swordsman.js';
import {lowerMoves} from '../src/game/ebb/cast.js';
import {lowerSocket} from '../src/game/ebb/kinetics.js';
import {rulekeeperKit,mountRuleHall} from '../src/game/ebb/folded-gallery.js';
import {foldWidth,ruleReturn} from '../src/game/ebb/folded-measure.js';
import {ruleHallPose} from '../src/game/ebb/rule-corridor.js';
import {poseRulekeeper} from '../src/game/ebb/rulekeeper-pose.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';

const batch=()=>({cap(){},facet(){},line(){},side(){},bake:()=>new T.Group()});
const samples=['start','ruleShoulder','doubleGauge','change','fold-1','fold-2','done'];
const origin=Object.fromEntries(passage({seed:214,order:[4],slots:[0,1,2,3,4,5],
 collect:false,finish:false,measure:true,snap:samples.map(k=>'MeasureHall-'+k)}).images);
function resume(key,cp=origin['MeasureHall-'+key]){
 assert.ok(validCheckpoint(cp),key);
 const j=new Crossing(cp.state.seed,structuredClone(cp));j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 return j;
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' vs '+b);

test('the real hinge settles on the locked lane and the two cuts cross it from opposite sides',()=>{
 const kit=rulekeeperKit(T,batch,null),parts={};kit.traverse(q=>parts[q.name]=q);
 const place=(q,x,y,z)=>q.localToWorld(new T.Vector3(x,y,z));
 kit.scale.setScalar(1.28);
 for(const face of [0,Math.PI/2,-2.58,Math.PI])for(const reduced of [true,false]){
  const e={a:face,delta:true,model:'Rulekeeper',hp:1280};
  kit.rotation.set(0,turnToThree(face),0,'YXZ');
  const read=(id,stage,p,locked=true,duration)=>{
   const move=lowerMoves[id];
   e.attack=id?{...move,id,stage,locked,duration,live:stage==='live'?(duration||move.release)*p:0,
    left:stage==='wind'?move.wind*(1-p):move.recovery*(1-p)}:null;
   poseRulekeeper(e,kit,parts,0,0,0,reduced);kit.updateMatrixWorld(true);
   const {tip:v}=lowerSocket(e,parts,place);
   return {front:v.x*Math.cos(face)+v.z*Math.sin(face),high:v.y,
    side:v.z*Math.cos(face)-v.x*Math.sin(face),pin:parts.RuleLeaf.rotation.y};
  };
  const idle=read();
  assert.ok(read('gateSurvey','wind',.67,false).pin>=.8);
  for(const q of [read('gateSurvey','wind',.7),read('gateSurvey','live',1),read('gateSurvey','live',1,true,.075)]){
   close(q.pin,0);assert.ok(q.high>.25&&q.high<.34&&q.front>3&&Math.abs(q.side)<.01);
  }
  for(const [id,side] of [['ruleShoulder',1],['doubleGauge',-1]]){
   const hold=read(id,'wind',.7),release=read(id,'live',1/(120*lowerMoves[id].release)),end=read(id,'live',1);
   assert.ok(hold.side*side>1.5&&end.side*side<-2);
   assert.ok(release.front>2.8&&Math.abs(release.side)<.48);
   for(const q of [release,end])assert.ok(Math.abs(Math.atan2(q.side,q.front))<=lowerMoves[id].spread);
   const ready=read(id,'recover',1);
   for(const k in ready)close(ready[k],idle[k]);
  }
  e.phaseTime=1;read();assert.ok(!kit.visible);
  e.phaseTime=0;read();assert.ok(kit.visible);
 }
});

test('stationary perfect guards answer both shoulders, while the locked floor rule demands a sidestep',()=>{
 // Hit-stop inherited from the preceding exchange shifts the release by
 // several ticks. Guard against the live windup, then try one step late.
 for(const [key,guardTick,damage] of [['start',204,23],['ruleShoulder',93,18],['doubleGauge',65,21]]){
  for(const route of key==='start'?['wait','guard','walk']:['wait','guard','late']){
   const j=resume(key),s=j.s,hp=s.p.hp,guards=s.stats.guards;
   let pressed=false;
   for(let n=0;n<(key==='start'?262:151);n++){
    if(!pressed&&(route==='guard'&&n===guardTick||route==='late'&&s.p.hp<hp)){
     if(route==='guard'&&key!=='start'){
      assert.equal(s.enemies[0].attack.id,key);
      assert.equal(s.enemies[0].attack.stage,'wind');
     }
     j.press('guard',direction(s.p,s.enemies[0]),'look');pressed=true;
    }
    else j.step(route==='walk'&&n>=116&&n<156?{x:1}:{});
   }
   assert.equal(pressed,route==='guard'||route==='late');
   const guard=route==='guard'&&key!=='start';
   assert.equal(s.p.hp,hp-(guard||route==='walk'?0:damage));
   assert.equal(s.stats.guards,guards+Number(guard));
   assert.ok(validCheckpoint(checkpoint(s)));
  }
 }
});

test('wrong turn closes both sills, a real return draws the hinge back only once, and one win keeps the north wall',()=>{
 const {group,draw}=mountRuleHall(T,batch,null),node=k=>group.getObjectByName(k);
 group.position.set(181,0,129);
 const frame=(s,reduced=false)=>{
  draw(s,0,{reduced});group.updateMatrixWorld(true);
  return node('HallLeaf').localToWorld(new T.Vector3(foldWidth/2,0,0));
 };
 const turn=(s,side,blocked)=>{
  const tip=frame(s,true);close(tip.x,181+side*foldWidth);
  assert.ok(node('HallRule').visible);
  for(const [id,k] of [['CopperSill',-1],['StoneSill',1]]){
   const sill=node(id);assert.ok(sill.visible);
   assert.equal(sill.getObjectByName('SillBolt').visible,blocked);
   assert.equal(sill.getObjectByName('SillTeeth').visible,k===side);
  }
 };
 const wrong=resume('change');turn(wrong.s,-1,false);
 for(let n=0;n<620&&!wrong.s.fight.fold.turns;n++)wrong.step(wrong.s.p.y<128.7?{y:1}:{x:1});
 assert.ok(ruleHallPose(wrong.s).rejected);turn(wrong.s,-1,true);
 assert.ok(validCheckpoint(checkpoint(wrong.s)));
 const second=resume('fold-1'),s=second.s;
 turn(s,1,true);const combat=s.fight.timer;
 for(let i=0;i<80;i++)second.step({x:1});
 assert.equal(s.fight.fold.step,1);close(s.fight.timer,combat);
 for(let n=0;n<100&&s.fight.fold.step===1;n++)second.step({x:1});
 assert.equal(s.fight.fold.step,2);assert.ok(ruleReturn(s.enemies[0]));
 close(frame(s).x,181+foldWidth);
 // The travelling pilot records its next input boundary several ticks
 // after a crossing. Check both that aged save and the exact threshold.
 const delayed=resume('fold-2'),clock=ruleReturn(delayed.s.enemies[0]);
 close(clock.age,ruleReturn(origin['MeasureHall-fold-2'].state.enemies[0]).age);
 const back=resume('threshold',checkpoint(s)),e=back.s.enemies[0];
 close(ruleReturn(e).age,0);frame(back.s,true);
 assert.ok(!node('HallRule').visible&&!node('CopperSill').visible&&!node('StoneSill').visible);
 let prev=Infinity;
 for(let i=0;i<=68;i++){
  const tip=frame(back.s);assert.ok(tip.x<prev);prev=tip.x;
  if(i===68)assert.ok(Math.abs(tip.x-e.x)<.04&&Math.abs(tip.z-e.y)<.04);
  back.step({});
 }
 for(let i=0;i<150;i++)back.step({});
 assert.equal(ruleReturn(e),null);
 assert.equal(ruleReturn({...e,attack:null,stun:.961,windCD:.54}),null);
 frame(back.s);assert.ok(!node('HallRule').visible);
 const settled=resume('done').s;frame(settled);
 assert.ok(node('ProofNorthClosed154').visible&&!node('ProofPairedTrack').visible);
 settled.tide.ledger.undertowDebtStall='won';frame(settled);
 assert.ok(!node('ProofNorthClosed154').visible&&node('ProofPairedTrack').visible);
});
