import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {direction,dist,wrap} from '../src/game/land.js';
import {lockCraft,lockWorkPose} from '../src/game/ebb/lock-craft.js';
import {catchesPlummet,lockClock,lockExposed,lockHint} from '../src/game/ebb/lock-watch.js';
import {lockLocal,lockCourt,lockKey,lockBeats} from '../src/game/ebb/lock-layout.js';
import {poseLow} from '../src/game/ebb/kinetics.js';
import * as T from '../src/vendor/three.min.js';
function lock(){
 const e={id:1,model:'GateWeight',hp:100,poise:100,stun:0,lockAct:0,...lockLocal([-2,1.1])};
 const g={id:2,model:'TideGaugeKeeper',hp:100,poise:100,stun:0,lockAct:0,...lockLocal([3,2.45])};
 const m={stage:2,counter:'divert',since:2,stepped:false,row:-1,p:lockLocal([.43,-2.8]),wheel:lockLocal([-.63,2.2])};
 const q={reverseCatch:1,scene:m,seq:1,n:1};
 const z={kind:'riseWater',nightField:1,shape:'sluice',flood:-1,t:1.16,wind:1.13,life:1.671,dry:.59};
 const s={id:lockCourt,p:{...lockLocal([-.6,3.23]),hp:100},enemies:[e,g],
   fight:{key:lockKey,id:lockCourt,timer:5.28,lockWatch:q,strokes:[z]},fx:[],notes:[],serial:0,seed:214,stream:214,kick:{},fields:[]};
 return {e,g,m,q,z,s};
}
test('the redirected water stalls the weight only when it reaches the actual dropped hardware',()=>{
 const {e,g,m,q,z,s}=lock();
 assert(catchesPlummet(s,q,m,e,z));
 z.t=z.wind-.01;assert(!catchesPlummet(s,q,m,e,z));z.t=z.wind+.01;
 m.p=lockLocal([-6.18,-4.69]);assert(!catchesPlummet(s,q,m,e,z));
 m.p=lockLocal([1,2]);assert(!catchesPlummet(s,q,m,e,z));
 m.p=lockLocal([.43,-.35]);assert(catchesPlummet(s,q,m,e,z),'the real wet-side lip can be reached before the centre');
 m.p=lockLocal([.43,-2.8]);m.counter='brake';assert(!catchesPlummet(s,q,m,e,z));
 m.counter='divert';delete q.reverseCatch;assert(!catchesPlummet(s,q,m,e,z));q.reverseCatch=1;
 lockClock(s);
 assert.equal(e.stun,1.136);assert.equal(g.stun,0);
 assert.equal(m.jammedAt,5.28);assert.equal(s.p.hp,100);
 assert.equal(e.hp,100);assert.equal(g.hp,100);
 assert.equal(z.dry,.59);assert.equal(z.flood,-1);
 s.fight.timer=5.38;e.stun=.91;
 lockClock(s);
 assert.equal(e.stun,.91,'the same pulse cannot reset the recovery');
 assert.equal(m.jammedAt,5.28);
});

const root=process.env.EAVES_FIXTURE;
test('real wet-side recovery outlasts the water without prolonging stun or preserving its hardware',{skip:!root},()=>{
 const old=JSON.parse(readFileSync(root+'/249-new-wet-plummet-jam-native.json','utf8').replace(/^\uFEFF/,''));
 const open=q=>{assert.ok(validCheckpoint(q));const j=new Crossing(q.state.seed,q,{});j.resume();
   if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});return j;};
 const j=open(old),s=j.s,op=s.enemies.find(e=>e.model==='GateWeight');
 assert.ok(lockCraft(s).jammed&&lockExposed(s).e===op);
 let approachTick=0;for(;approachTick<110&&s.fight.lockWatch.scene;approachTick++)j.step({});
 const t=s.fight.timer;
 assert.equal(lockCraft(s),null,'water and plummet draw from original scene only');
 assert.match(lockHint(s),/砣声还没站稳/);
 assert.ok(lockExposed(s).remaining>.26&&lockExposed(s).remaining<.28);
 const wet=checkpoint(s),reloaded=open(wet);
 assert.ok(Math.abs(lockExposed(reloaded.s).remaining-lockExposed(s).remaining)<.001);
 const dry=structuredClone(s);delete dry.fight.lockWatch.last.exposedUntil;
 assert.equal(lockExposed(dry),null,'unrelated stun or older last scene cannot claim wet snag');
 const gone=structuredClone(s);gone.enemies.find(e=>e.model==='GateWeight').hp=0;
 assert.equal(lockExposed(gone),null);
 const fake=structuredClone(s);fake.fight.lockWatch.last.exposedUntil+=2;
 assert.ok(!validCheckpoint(checkpoint(fake)));
 const startingHP=op.hp,hero=s.p.hp;
 let damageAt=null;
 for(let i=0;i<44;i++){
   const a=direction(s.p,op);
   if(lockExposed(s)&&dist(s.p,op)<3.3&&(approachTick+i)%5===0)j.press('light');
   j.step({x:Math.cos(a),y:Math.sin(a)});
   if(damageAt==null&&op.hp<startingHP)damageAt=s.fight.timer;
 }
 assert.ok(damageAt>t&&damageAt-t<.269,JSON.stringify({damageAt,t,health:op.hp,startingHP}));
 assert.equal(s.p.hp,hero);
 assert.equal(lockExposed(s),null);
});

test('the true handoff gives each old boss a different job without rotating the actual feet or steering the fight',{skip:!root},async()=>{
 const old=JSON.parse(readFileSync(root+'/249-native-original-duo-before-handoff.json','utf8').replace(/^\uFEFF/,''));
 assert.ok(validCheckpoint(old));
 const binary=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url)),bytes=binary.buffer.slice(binary.byteOffset,binary.byteOffset+binary.byteLength);
 const kit=(await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parseAsync(bytes,'')).scene;
 const figure=(e,lockWork,reduced)=>{
  const root=kit.getObjectByName(e.model).clone(true),parts={};root.traverse(o=>{if(o.name)parts[o.name]=o;});
  const neutral={drive:0,load:0,twist:0,release:0,cast:0,follow:0};
  assert.ok(poseLow({...e,lockWork},{root,parts},e.age,neutral,1.1,.51,0,reduced));
  root.updateMatrixWorld(true);
  const v=n=>parts[e.model+n];
  return {legs:['LegL','LegR'].map(n=>v(n).matrixWorld.toArray()),
   body:v('Body').matrixWorld.toArray(),head:v('Head').rotation.y,arm:v('ArmR').rotation.toArray().slice(0,3)};
 };
 for(const action of ['none','brake','divert']){
  const j=new Crossing(old.state.seed,old,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');
  while(j.s.countdown)j.step({});
  const s=j.s,q=s.fight.lockWatch;let hit=false,drop=false,water=false;
  for(let n=0;n<740&&!water&&s.fight&&!s.death;n++){
   const m=q.scene;
   if(!m){j.step({});continue;}
   const age=s.fight.timer-m.since;
   if(action!=='none'&&!m.counter&&m.stage===0&&age>.156){
    const p=s.p,z=action==='divert'?m.wheel:m.p,d=dist(p,z),aim=direction(p,z);
    if(!hit&&d<(action==='divert'?1.15:2.48)){
     if(action==='divert')j.press('interact');else j.press('heavy',aim,'look');
     hit=true;
    }
    j.step(d>(action==='divert'?1.05:2.12)?{x:Math.cos(aim),y:Math.sin(aim),aim,intent:'look'}:{aim,intent:'look'});
   }else j.step({});
   const ageNow=s.fight.timer-m.since;
   if(!drop&&ageNow>=lockBeats.drop+lockBeats.dropWind){
    const [e,g]=s.enemies,p=lockWorkPose(s,e),a=lockWorkPose(s,g);
    assert.ok(p.set>.93&&a.release===0);
    assert.equal(p.brake,action==='brake');assert.equal(p.drop,action==='brake'?0:1);
    const base=figure(e,undefined,false),posed=figure(e,p,false);
    assert.deepEqual(base.legs,posed.legs);assert.deepEqual(base.body,posed.body);assert.notDeepEqual(base.arm,posed.arm);
    drop=true;
   }
   const z=s.fight.strokes?.find(x=>x.kind==='riseWater');
   if(z){
    assert.ok(drop);
    assert.equal(m.counter,action==='none'?null:action);
    assert.equal(z.power,action==='brake'?13:27);
    const [w,e]=s.enemies,p=lockWorkPose(s,e),weight=lockWorkPose(s,w),reduced=lockWorkPose(s,e,true);
    const state=checkpoint(s);assert.ok(validCheckpoint(state));
    assert.equal(p.reversed,action==='divert');assert.ok(p.release>.96&&weight.set<.03);
    const base=figure(e,undefined,false),posed=figure(e,p,false),still=figure(e,reduced,true);
    assert.deepEqual(base.legs,posed.legs);assert.deepEqual(base.body,posed.body);
    assert.ok(Math.abs(posed.arm[0]-base.arm[0])>.6&&Math.abs(still.arm[0]-base.arm[0])>.5);
    if(action==='none'){
     const err=wrap(direction(e,m.wheel)-e.a);
     assert.ok(Math.abs(err)>1.6,'the ordinary rig is looking at the player, not the apparatus');
     assert.ok(Math.abs(wrap(err+posed.head-base.head))<Math.abs(err)-.76);
    }
    assert.equal(s.p.hp,78);
    assert.deepEqual(checkpoint(s).state,state.state,'pose never writes its timing or orientation to the save');
    water=true;
   }
  }
  assert.ok(water);
 }
});
