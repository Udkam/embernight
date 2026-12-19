import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {areas,clear,direction,dist,local} from '../src/game/land.js';
import {moves} from '../src/game/catalog.js';
import {apronBrake,brakePair,brakeReady,brakeRehearsal,curtainCue,rehearsalCue,tripApronBrake} from '../src/game/ebb/apron-brake.js';
import {mountApronPleats,apronPleats} from '../src/game/ebb/working-curtain.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {resumeApron,walkBrake} from './ebb-apron-replay.mjs';

const source=Object.fromEntries(passage({seed:214,order:[1],slots:[0,1,2,3,4,5],
 collect:false,finish:false,stop:'Apron-won',
 snap:['Apron-arrive','Apron-start','Apron-world','Apron-pleat2','Apron-won']}).images);
const room=areas.Apron;
const inspect=(key,beat,opts)=>walkBrake(source['Apron-'+key],beat,opts);
const close=(a,b)=>assert.ok(Math.abs(a-b)<.00001,a+' vs '+b);
function gearSet(){
 const group=new T.Group();
 const batch=()=>{
  const vertices=[];
  return {facet(points){vertices.push(...points);},cap(){},side(){},line(){},bake(){
   const m=new T.Group();m.userData.vertices=vertices;return m;
  }};
 };
 const draw=mountApronPleats(room,group,batch,null);
 const frame=(s,reduced=false)=>{draw(s,{reduced});group.updateMatrixWorld(true);};
 return {frame,get:k=>group.getObjectByName(k)};
}

test('ordinary arrival gives a dry tap at either real gear and a cleared return cannot replay it',()=>{
 for(const beat of [1,2]){
  const gear=apronBrake(room,beat),{before,after}=inspect('arrive',beat);
  const b=before.state,f=after.state;
  assert.ok(brakeRehearsal(b)&&!f.fight&&brakeRehearsal(f));
  assert.equal(f.cash,b.cash);assert.deepEqual(f.tide.ledger,b.tide.ledger);
  assert.ok(f.fx.some(z=>z.apronBrake===beat&&z.dry));
  const prompts=[];
  rehearsalCue({text:t=>prompts.push(t)},b,(q,h)=>[q.x,q.y-h]);
  assert.equal(prompts.length,1);
  assert.ok(clear(gear.at,.12,'Apron'));
  assert.equal(clear(local('Apron',[gear.x,gear.y]),b.p.r,'Apron'),false);
  const win=inspect('won',beat);
  assert.ok(!win.after.state.fight&&!brakeRehearsal(win.before.state));
  assert.ok(!win.after.state.fx.some(z=>z.apronBrake));
  assert.equal(win.before.state.cash,win.after.state.cash);
 }
});

test('one downward tap drops its own cable and curtain only, with no free interruption of the puppeteer',()=>{
 for(const key of ['start','world'])for(const beat of [1,2]){
  const {before,after,pressed,angle}=inspect(key,beat);
  const b=before.state,f=after.state,owner=f.enemies[0];
  const {wire,panel}=brakePair(b,beat),other=brakePair(b,3-beat);
  assert.ok(pressed>0&&wire.curtain===panel.id&&panel.hanger===wire.id);
  assert.match(curtainCue(b),beat===1?/绞盘/:/铅匣/);
  assert.ok(brakeReady(b,{wire,panel}));
  assert.equal(f.fight.raised,1);assert.ok(!f.fight.verse.lift&&!owner.stun);
  assert.equal(owner.hp,b.enemies[0].hp);
  assert.equal(owner.attack?.id,b.enemies[0].attack?.id);
  assert.equal(f.p.hp,b.p.hp);assert.equal(f.cash,b.cash);
  assert.equal(brakePair(f,beat),null);
  assert.deepEqual(apronPleats(f).map(q=>q.z.id),[other.panel.id]);
  assert.ok(f.fight.strokes.some(z=>z.id===other.wire.id));
  assert.equal(f.fight.strokes.filter(z=>z.kind==='shuttle').length,key==='world'?1:0);
  const replay=resumeApron(before);
  replay.press('heavy',angle,'look');
  for(let i=0;i<45&&!replay.s.fight.raised;i++)replay.step({});
  assert.equal(replay.s.fight.raised,1);assert.ok(validCheckpoint(checkpoint(replay.s)));
  const again=resumeApron(after);again.press('heavy',angle,'look');
  for(let i=0;i<66;i++)again.step({});
  assert.equal(again.s.fight.raised,1);
  assert.equal(brakePair(again.s,beat),null);
  for(const opts of [{offset:Math.PI},{key:'light'}]){
   const miss=inspect(key,beat,opts).after.state;
   assert.ok(!miss.fight.raised&&!miss.fx.some(f=>f.apronBrake));
  }
 }
});

test('staying in the first drop costs 21 health; the lever buys that space but cannot cancel a later lunge',()=>{
 const {before,angle}=inspect('world',1);
 for(const key of ['heavy','light',null]){
  const j=resumeApron(before),s=j.s,hp=s.p.hp,{panel}=brakePair(s,1);
  if(key)j.press(key,angle,'look');
  for(let n=0;n<170;n++)j.step({});
  assert.equal(hp-s.p.hp,key==='heavy'?0:21);
  assert.equal(!!panel.hit,key!=='heavy');
  assert.equal(!!panel.cut,key==='heavy');
 }
 const late=inspect('world',1,{delay:110});
 assert.equal(late.after.state.p.hp,late.before.state.p.hp-21);
 assert.ok(!late.after.state.fight.raised);
 const right=inspect('world',2),s=right.j.s;
 let lunged=false;
 for(let i=0;i<270;i++){
  right.j.step({});
  if(s.enemies[0].attack?.id==='silkTwist'&&s.enemies[0].attack.stage==='live')lunged=true;
 }
 assert.ok(lunged&&s.p.hp<right.before.state.p.hp);
});

test('a loose wire, stale hanger, closed window, wrong floor or rear swing cannot work the brake',()=>{
 const {before,angle}=inspect('start',1),q=apronBrake(room,1);
 const strike={a:angle,key:'cleave',beat:0};
 for(const reject of [
  (s,w)=>delete w.curtain,(s,w,p)=>delete p.hanger,(s,w,p)=>p.owner++,
  (s,w,p)=>p.measure++,(s,w,p)=>p.side*=-1,(s,w,p)=>p.beat=2,
  (s,w,p)=>p.hit=true,(s,w)=>w.cut=true,(s,w)=>w.t=w.wind,
  (s,w,p)=>p.t=p.wind,s=>s.enemies[0].hp=0,s=>s.fight.waiting=true,
  s=>s.p.floor=.52,s=>s.death=1,s=>s.cut={},
  (s,w,p,g)=>g.beat=1,(s,w,p,g)=>g.key='quake',(s,w,p,g)=>g.a+=Math.PI,
  s=>Object.assign(s.p,local('Apron',[q.x-2.08,q.y]))
 ]){
  const s=resumeApron(before).s,{wire,panel}=brakePair(s,1),g={...strike};
  Object.assign(s.p,{x:q.at.x+.86,y:q.at.y});g.a=direction(s.p,q.at);
  reject(s,wire,panel,g);
  assert.equal(tripApronBrake(s,g,moves.cleave),false,reject.toString());
  assert.ok(!s.fight.raised&&!panel.cut);
 }
 const held=resumeApron(before).s,{wire}=brakePair(held,1);
 wire.t=wire.wind-.1;
 assert.ok(brakePair(held,1)&&!brakeReady(held,brakePair(held,1)));
 assert.doesNotMatch(curtainCue(held),/重击/);
});

test('reel and lead boxes stay in the old skids, with each one returning on its own turn',()=>{
 const {frame,get}=gearSet();
 for(const beat of [1,2]){
  const gear=apronBrake(room,beat),machine=get(beat===1?'ApronReel':'ApronLeads');
  const arm=get('ApronBrake'+beat),key=get('ApronTeeth'+beat);
  const {before,after}=inspect('world',beat);
  frame(before.state);assert.ok(key.visible&&arm.rotation.z*gear.side<-.5);
  const height=machine.position.y,angle=machine.rotation.x;
  assert.ok(machine.userData.vertices.length>60);
  for(const p of machine.userData.vertices){
   const v=machine.localToWorld(new T.Vector3(...p));
   assert.ok(dist({x:v.x,y:v.z},gear)<gear.r&&v.y>0&&v.y<1.3);
  }
  frame(after.state);assert.ok(arm.rotation.z*gear.side>0);
  frame(source['Apron-won'].state);assert.ok(!key.visible);
  close(arm.rotation.z,0);
  if(beat===1){assert.ok(angle<-.8);close(machine.rotation.x,0);}
  else{assert.ok(height>.1);close(machine.position.y,0);}
  frame(before.state,true);assert.ok(key.visible);
  frame({...after.state,id:'Judges'});assert.ok(!key.visible);close(arm.rotation.z,0);
 }
});

test('a saved release has one rising hem and one live panel, with a persistent pair of paper actors on return',()=>{
 const {frame,get}=gearSet();
 for(const beat of [1,2]){
  const {before,after}=inspect('world',beat),other=3-beat;
  const lowered=get('ApronVelvet'+beat),shadow=get('ApronShadow'+beat),hem=get('ApronHem'+beat);
  const j=resumeApron(after);
  frame(before.state);close(lowered.scale.y,1);
  const panel=brakePair(before.state,beat).panel;
  const release=j.s.fx.find(f=>f.curtainLift===beat);
  assert.ok(release);nearAxis(release,panel);
  frame(j.s);
  const top=hem.geometry.attributes.position.getY(0);
  for(let n=0;n<25;n++)j.step({});
  frame(j.s);
  assert.ok(hem.visible&&hem.geometry.attributes.position.getY(0)>top+1);
  assert.ok(lowered.scale.y<.26&&shadow.rotation.z!==0);
  close(get('ApronVelvet'+other).scale.y,1);
  assert.ok(get('ApronHem'+other).visible);
  frame(j.s,true);assert.ok(!hem.visible&&lowered.scale.y<.26);
  close(shadow.rotation.z,0);
  frame({...j.s,death:1});close(lowered.scale.y,1);assert.ok(!hem.visible);
  frame(source['Apron-won'].state);
  assert.ok(lowered.scale.y<.11&&get('ApronVelvet'+other).scale.y<.11&&!hem.visible);
 }
 function nearAxis(release,panel){
  close(release.curtainAxis,panel.a);close(release.curtainSpan,panel.reach);
  close(release.curtainEdge,panel.side*panel.r);
 }
});
