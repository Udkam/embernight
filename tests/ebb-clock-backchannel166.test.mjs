import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {areas,inside,dist} from '../src/game/land.js';
import {crossings,routeTo,roadAllowed,crossWays} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {clockBackchannel,clockBackGate,clockBackReady} from '../src/game/ebb/clock-backchannel.js';
import {clockChannelMesh,hookFrame} from '../src/game/ebb/clock-backchannel-set.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {nightPassage} from '../src/game/ebb/night-passage.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const root=process.env.EAVES_FIXTURE,way=crossings[clockBackchannel],names=['Pendula','Clappers'];
const load=n=>JSON.parse(readFileSync(root+'/'+n+'.json','utf8'));
const walkLength=pts=>pts.slice(1).reduce((n,p,i)=>n+Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]),0);

test('the drained clock sluice lies below both unchanged thresholds and the closed metal floats on no old floor',()=>{
 const profile=way.clock;
 assert.ok(Math.min(...profile.points.map(p=>p[2]))<-.78);
 assert.equal(profile.points[0][2],0);assert.equal(profile.points.at(-1)[2],0);
 let facets=0;
 clockChannelMesh({facet(points){
  facets++;
  for(const [x,h,y] of points){
   const q=gradeProfile(profile,x,y);
   if(q.edge>.05)assert.ok(h<=q.floor+.074);
  }
 }},way);
 assert.ok(facets>2500);
 for(const id of names){
  hookFrame(areas[id],{facet(){}},{facet(points){
   for(const [x,h,y] of points)assert.ok(!inside(areas[id],{x,y},.004),'closed metal must not occupy an existing saveable floor');
  }});
 }
});

test('with real old rite and both victories the alternate route is shorter, but a single condition or forged gate is not enough',{skip:!root},()=>{
 const [wheel,both,noWheel]=['71-awarded','150-old149-Clappers-won','166-real-missing-wheel'].map(load);
 for(const sv of [wheel,both,noWheel])assert.ok(validCheckpoint(sv));
 assert.equal(clockBackReady(wheel.state),false);
 assert.equal(clockBackReady(noWheel.state),false);
 assert.equal(clockBackReady(both.state),true);
 assert.equal(roadAllowed(wheel.state,way),false);
 assert.equal(roadAllowed(noWheel.state,way),false);
 assert.equal(roadAllowed(both.state,way),true);
 assert.equal(both.state.p.openRoutes&clockBackGate,0);
 const fake=structuredClone(noWheel.state);
 fake.p.openRoutes=(crossWays(fake)|clockBackGate);
 assert.ok(!validCheckpoint(checkpoint(fake)));
 const find=s=>routeTo(...names,s);
 const closed=find(noWheel.state),open=find(both.state);
 assert.ok(closed.some(q=>q.to==='Firetrail')&&open.length===1&&open[0].path.slug===clockBackchannel);
 assert.equal(nightPassage(both.state,'Pendula').tag,'走回更短闸');
 assert.ok(nightPassage(noWheel.state,'Pendula').tag.includes('未通'));
 assert.ok(closed.reduce((n,q)=>n+walkLength(q.path.points),0)-walkLength(open[0].path.points)>20);
});
test('the genuinely earned short route is walked and saved in both directions, without granting coins or replaying either battle',{skip:!root},()=>{
 const cp=load('150-old149-Clappers-won'),j=new Crossing(cp.state.seed,cp,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
 const s=j.s,before=[s.p.hp,s.cash,s.stats.coins,s.stats.fights,s.tide.arc.readings.length,s.tide.arc.secrets.length];
 const go=([x,y])=>{
  for(let i=0;i<800;i++){
   const d=Math.hypot(x-s.p.x,y-s.p.y);
   if(d<.12)return; j.step({x:(x-s.p.x)/d,y:(y-s.p.y)/d});
  }
  assert.fail('actual player stuck at '+JSON.stringify([x,y,s.id,s.p.x,s.p.y,s.p.floor]));
 };
 for(const direction of [-1,1]){
  let lowest=0,low=false;
  const path=direction<0?way.clock.points.slice().reverse():way.clock.points;
  for(const p of path){
   go(p);lowest=Math.min(lowest,s.p.floor);
   if(!low&&s.p.floor<-.62){
    const sv=checkpoint(s);assert.ok(validCheckpoint(sv));
    const back=new Crossing(sv.state.seed,sv,{},{});back.resume();if(back.s.panel?.type==='wake')back.press('accept');
    assert.equal(back.s.p.floor,s.p.floor);assert.ok(back.s.p.openRoutes&clockBackGate);
    low=true;
   }
  }
  assert.ok(lowest<-.77&&low);
  assert.equal(s.id,direction<0?'Pendula':'Clappers');
 }
 assert.deepEqual([s.p.hp,s.cash,s.stats.coins,s.stats.fights,s.tide.arc.readings.length,s.tide.arc.secrets.length],before);
});
