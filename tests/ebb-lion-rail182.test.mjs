import {readFileSync} from 'node:fs';
import {validCheckpoint} from '../src/game/tide/record.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {ahead,clear,PI,dist} from '../src/game/land.js';
import {lionCourt} from '../src/game/ebb/lion-watch.js';
import {lionRail,lionRailPlan,railReach,railPower,railWidth,railOffset,railDelay,validLionRail} from '../src/game/ebb/lion-rail.js';
import {stageBossVerb,validBossVerb,releaseBossVerb} from '../src/game/ebb/boss-verb-stages.js';
import {playOuter} from '../src/game/ebb/rimscore.js';

function group(compatible=true){
 // Fixture: test known walkable LongWatch section, not asserted to have
 // been an observed run. Native evidence is recorded separately.
 const j=new Crossing(214),s=j.s;
 s.id=lionCourt;s.p.x=185.62;s.p.y=-25.3;
 const e={id:3,model:'YearLion',phase:2,r:1.31,hp:1254,x:187.36,y:-26.66,a:0};
 s.enemies=[e];s.fight={key:'undertowLongWatch',strokes:[],special:0,...(compatible?{signatureVerbs:1}:{})};
 return {s,e};
}
const clearAt=(s,q,r=.22)=>clear(q,r,s.id);
test('paired rails lock two exact physical bands with a safe center and two real paths out',()=>{
 const {s,e}=group(),p=lionRailPlan(s,e,s.p);
 assert.ok(p);
 assert.ok(Math.abs(dist(p.first,p.second)-2*railOffset)<1e-6);
 const c={x:(p.first.x+p.second.x)*.5,y:(p.first.y+p.second.y)*.5};
 for(const u of [0,2,4,6,railReach]){
  for(const line of [p.first,p.second]){
   const q=ahead(line,p.a,u);
   for(const side of [-1,1])assert.ok(clearAt(s,ahead(q,p.a+PI/2,side*railWidth)));
  }
  assert.ok(clearAt(s,ahead(c,p.a,u),.39));
 }
 const a={id:'bowLion',wind:1.07};e.attack=a;
 assert.ok(stageBossVerb(s,e,a)&&validBossVerb(s));
 const out=s.fight.strokes;
 assert.equal(out.length,2);
 assert.ok(out.every(validLionRail));
 assert.ok(Math.abs(out[1].wind-out[0].wind-railDelay)<1e-6);
 assert.equal(out[0].power,railPower);
 playOuter(s,e,a);
 assert.equal(out.length,2,'no old bowLion fuse as a second effect');
 assert.ok(releaseBossVerb(s,e,a)&&out.every(z=>z.verbThrown));
});
test('standing corners, existing live fuse chains and older battles keep the former skill',()=>{
 const {s,e}=group();const a={id:'bowLion',wind:1.07};
 s.fight.strokes=[{kind:'fuse',life:1.8,t:.31}];
 assert.equal(lionRailPlan(s,e,s.p),null);
 assert.equal(stageBossVerb(s,e,a),false);
 const old=group(false);
 assert.equal(stageBossVerb(old.s,old.e,a),false);
 playOuter(old.s,old.e,a);
 assert.equal(old.s.fight.strokes.length,3);
 assert.ok(old.s.fight.strokes.every(q=>q.kind==='fuse'&&q.verbBeat==null));
 assert.ok(validBossVerb(old.s));
});
const real=process.env.EAVES_FIXTURE;
test('real held bow live phase releases only the printed band, not the old burst',{skip:!real},()=>{
 const save=JSON.parse(readFileSync(real+'/182d-native-natural-pair.json'));
 assert.ok(validCheckpoint(save));
 const j=new Crossing(214,save,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 const s=j.s,b=s.fight,e=s.enemies.find(q=>q.model==='YearLion');
 const revived=b.strokes.filter(z=>z.kind===lionRail);
 assert.equal(revived.length,2);
 let noReplay=s.p.hp,caught=false;
 for(let i=0;i<141;i++){
  j.step({});
  if(revived[0].hit){caught=true;break;}
 }
 assert.ok(caught&&revived[0].verbThrown&&revived[1].verbThrown);
 assert.equal(noReplay-s.p.hp,20);
 assert.equal(e.attack.contact,false,'the normal burst contact never applies');
});
