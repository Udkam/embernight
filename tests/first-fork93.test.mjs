import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {guide,task,signals,landmark} from '../src/game/tide/story.js';
import {splitStage} from '../src/game/tide/first-fork.js';
import {brake} from '../src/game/tide/pressure.js';
import {station,wheel} from '../src/game/tide/ground.js';
import {dist,cos,sin,direction} from '../src/game/land.js';

const play=(route,stop,visits)=>voyage({journey:Crossing,seed:214,route,patrol:route==='rush',stop,
 onMark:(n,s)=>{
  if(visits.includes(n)){
   visits[n]=checkpoint(s);
   assert.ok(validCheckpoint(visits[n]));
  }
 }});
function restore(p){
 const j=new Crossing(p.state.seed,p,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let n=0;n<235&&(j.s.countdown||j.s.transition);n++)j.step({});
 return j;
}
function move(j,to,r=.18){
 for(let n=0;n<980;n++){
  if(dist(j.s.p,to)<r)return;
  const b=direction(j.s.p,to);j.step({x:cos(b),y:sin(b)});
 }
 assert.fail('unreachable '+JSON.stringify({p:j.s.p,to,mode:j.s.panel?.type}));
}
function look(j,key){
 const v=j.s.panel?.items.findIndex(i=>i.key===key);
 assert.ok(v>=0,JSON.stringify(j.s.panel?.items));
 j.press('#'+v);
}

test('west dock practice names itself without promising to rotate the bridge, and native north stays available',()=>{
 const v=['quay'];play('turn','quay',v);
 const j=restore(v.quay),s=j.s;
 assert.match(task(s),/沿北桥去百灯阶.*试钟是练习/);
 assert.equal(guide(s)?.label,'百灯阶');
 move(j,{x:-5.723,y:52.17},.31);
 assert.deepEqual([signals(s)?.id,signals(s)?.name],['drop','西桩试钟台']);
 j.press('interact');assert.match(s.panel.title,/练习/);look(j,'cancel');
 assert.equal(s.tide.route,null);assert.equal(s.tide.drop,null);
 move(j,{x:0,y:52.1},.34);move(j,{x:0,y:39.27},.27);
 assert.equal(s.id,'Steps');assert.equal(s.tide.route,null);
});

test('the upper landing does not favor the lower route; pinning the landing ends here and both structures remain executable',()=>{
 const v=['steps','ashore'];play('turn','ashore',v);
 const j=restore(v.steps),s=j.s;
 assert.equal(s.id,'Steps');assert.equal(s.tide.route,null);
 assert.equal(guide(s),null);assert.equal(landmark(s,'Steps'),null);
 assert.match(task(s),/直行过桥.*西轮放船.*青灯下桥/);
 for(let k=0;k<925;k++)j.step({});
 assert.equal(guide(s),null,'waiting is not a request to take the west stair');
 j.press('interact');
 assert.equal(guide(s)?.signal,'answer','asking for the paper pilot still shows the actual route');
 assert.equal(s.tide.route,null);
 for(let k=0;k<925;k++)j.step({});
 assert.equal(guide(s),null,'the requested route is not a permanent pin');
 move(j,{x:-3.665,y:39.40},.198);
 assert.equal(s.tide.route,null);assert.equal(guide(s),null);
 assert.deepEqual([signals(s)?.id,signals(s)?.name],['turn','百灯阶西轮']);
 j.press('interact');assert.match(s.panel.title,/百灯阶西轮/);look(j,'cancel');
 assert.equal(s.tide.route,null);assert.equal(s.p.bridge,'ns');
 j.press('interact');look(j,'crank');
 for(let k=0;k<475&&s.tide.turn;k++)j.step({});
 assert.equal(s.tide.route,'turn');assert.equal(s.p.bridge,'ew');
 assert.ok(validCheckpoint(checkpoint(s)));
 const r=restore(v.ashore),save=checkpoint(r.s);assert.ok(validCheckpoint(save));
 assert.equal(r.s.tide.route,'turn');assert.equal(r.s.p.bridge,'ew');
});

test('returning the lower call leads to the real east stairs, while a clean straight crossing still chooses the old rush route on arrival',()=>{
 const v=['below','reply'];play('reply','reply',v);
 const j=restore(v.below),s=j.s;
 assert.equal(guide(s)?.signal,'answer');assert.match(guide(s)?.label,/铜管/);
 assert.equal(s.p.floor,-3.6);
 j.press('interact');assert.equal(s.tide.signal,true);assert.equal(s.tide.route,'reply');
 const go=guide(s);
 assert.equal(go?.signal,'eastRiser');assert.equal(go?.label,'东侧楼梯');
 assert.ok(go?.pos.x>0);
 assert.equal(go?.line.at(-1)?.x,8);
 move(j,{x:8,y:29},.221);move(j,{x:8,y:18.61},.177);
 assert.ok(s.p.floor>=-.035);
 assert.equal(s.tide.route,'reply');
 assert.equal(s.tide.signal,true);
 const r=['crossNorth','early'];play('rush','early',r);
 assert.equal(r.crossNorth.state.tide.route,null);
 assert.equal(r.early.state.tide.route,'rush');assert.equal(r.early.state.id,'Haven');
});

test('the original floor supports the shape markers beside the crank, south access and lower passage',()=>{
 const stance={bridge:'ns',floor:0},d=splitStage.down,u=splitStage.up;
 assert.ok(dist(splitStage.gong,brake)<1.8&&dist(splitStage.crank,wheel)<.65);
 assert.equal(station({x:d.x,y:d.y},.12,stance),0);
 assert.equal(station({x:u.x,y:u.y},.12,{...stance,floor:-3.6}),-3.6);
});
