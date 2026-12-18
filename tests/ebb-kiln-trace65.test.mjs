import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {flueBowlOnGrate,kilnTrace,kilnPlaces,kilnTraceSignal} from '../src/game/ebb/kiln-trace.js';
import {deepSignal,puzzle} from '../src/game/ebb/passage.js';
import {finished} from '../src/game/ebb/delta.js';
import {indexRows} from '../src/game/tide/chronicle.js';
import {clear,dist,areas} from '../src/game/land.js';
import {flueBowlRest} from '../src/game/ebb/flue-floor.js';
import {halfBowlPose} from '../src/game/ebb/flue-performance.js';
import {mountKilnTrace} from '../src/game/ebb/kiln-trace-set.js';
import * as T from '../src/vendor/three.min.js';

const paper=s=>indexRows(s,'story').find(x=>x[0]==='kilnBowl');
const pocket=s=>[s.cash,s.stats.coins,s.stats.kills,s.tide.arc.decisions.slice(),
 s.tide.arc.readings.slice(),s.tide.arc.emblems?.slice()];
const safeKeys=[ 'Flue-won','65-before-pick','65-carried','65-before-fit','65-signed','65-close-held','65-fitted','65-return' ];

test('the matching gold stand shares the bowl mesh and no ritual button or collision footprint',()=>{
 assert.ok(clear(kilnPlaces.grate,.61,'Flue'));
 assert.ok(clear(kilnPlaces.reach,.61,'Shardgate'));
 assert.ok(dist(kilnPlaces.reach,kilnPlaces.bench)<1.75);
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const nodes=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
 for(const name of ['KilnOxHalfBowl63','KilnFittingStand65','KilnBenchSocket65','KilnJoinedGold65','KilnRinseMark65','KilnStapleMark65','KilnSealMark65'])
   assert.equal(nodes.filter(n=>n.name===name).length,1,name);
});

test('an optional recovered bowl survives a true bridge and battle, repairs once, and teaches but cannot earn the seal',()=>{
 const baseline=passage({seed:214,route:'turn',order:[2],slots:[0,1,2,3],finish:false,
  collect:false,prepareReturn:false,stop:'Flue-won',snap:['Flue-won']});
 const plain=baseline.images.find(([s])=>s==='Flue-won')?.[1];
 let atPick,atFit;
 assert.ok(validCheckpoint(plain));
 const game=passage({fromCheckpoint:plain,finish:false,collect:false,snap:safeKeys,verbose:!!process.env.SEAM65_PROOF,
  sideTrip({s,j,walk,roam,battle,menu,command,mark,wait}){
    assert.equal(kilnTrace(s),null);assert.equal(paper(s),undefined);
    walk(kilnPlaces.grate,.491);mark('65-before-pick');
    atPick=pocket(s);
    assert.equal(deepSignal(s).id,'kilnShard');
    command('interact');mark('65-carried');
    assert.equal(kilnTrace(s),'carried');assert.equal(kilnTraceSignal(s),null);
    assert.deepEqual(pocket(s),atPick);assert.match(paper(s)[2],/另|半边/);
    roam('Shardgate');battle('Shardgate');assert.ok(finished(s,'Shardgate'));
    walk(kilnPlaces.reach,.49);mark('65-before-fit');
    const chips=puzzle(s),pledges=JSON.stringify(s.tide.arc.pledges);
    assert.deepEqual(chips.order,[0,2,1]);assert.equal(chips.step,0);
    for(const p of chips.posts)assert.ok(dist(p,kilnPlaces.reach)>1.96,'bench never consumes the ritual key');
    atFit=pocket(s);
    assert.equal(deepSignal(s).id,'kilnSeam');
    command('interact');assert.equal(s.cut.name,'kilnJoin');mark('65-signed');wait(167);
    assert.ok(s.cut?.elapsed>1.2);mark('65-close-held');wait(201);
    assert.equal(s.cut,null);mark('65-fitted');
    assert.equal(kilnTrace(s),'fitted');
    assert.deepEqual(pocket(s),atFit);
    assert.equal(JSON.stringify(s.tide.arc.pledges),pledges);
    assert.match(paper(s)[2],/金扣合缝/);
    command('interact');
    assert.equal(s.panel.title,'补好也要留个缺口');menu('resume');
    assert.deepEqual(pocket(s),atFit);
    roam('Flue');walk(kilnPlaces.grate,.51);mark('65-return');
    assert.equal(kilnTraceSignal(s),null);
    assert.deepEqual(pocket(s),atFit);
    assert.equal(j.s.id,'Flue');
  }});
 const saves=Object.fromEntries(game.images),repaired=saves['65-fitted'];
 assert.ok(validCheckpoint(repaired));
 const old=new Crossing(214,repaired,{},{});old.resume();assert.equal(kilnTrace(old.s),'fitted');
 // These are the same named Object3D nodes used by the stage, driven by
 // a replay of the completed workshop route, not a second progress flag.
 const parts={},keys=['KilnJoinedGold65','KilnStaple65','KilnRinseMark65','KilnStapleMark65','KilnSealMark65'];
 const draw=mountKilnTrace(areas.Shardgate,name=>{
   const o=new T.Group();
   if(name==='KilnFittingStand65')for(const k of keys){
     const n=new T.Group();n.name=k;parts[k]=n;o.add(n);
     if(k==='KilnStaple65')n.position.set(0,.987,.502);
   }
   return o;
 });
 const stepper=new Crossing(214,saves['65-signed'],{});stepper.resume();const times={};
 for(let i=0;i<370&&stepper.s.cut;i++){
   draw(stepper.s,{reduced:false});const ms=stepper.s.cut.elapsed;
   for(const k of keys)if(k!=='KilnStaple65'&&parts[k].visible&&!(k in times))times[k]=ms;
   const clamp=parts.KilnStaple65.position;
   if(ms<1.69)assert.equal(clamp.z,.502);
   if(ms>=1.917&&ms<2.04)assert.ok(Math.abs(clamp.z-.073)<.0001);
   stepper.step({});
 }
 assert.ok(times.KilnRinseMark65<times.KilnStapleMark65&&times.KilnStapleMark65<times.KilnJoinedGold65&&times.KilnJoinedGold65<times.KilnSealMark65);
 draw(stepper.s,{reduced:false});
 assert.ok(parts.KilnJoinedGold65.visible&&!parts.KilnSealMark65.visible&&parts.KilnStaple65.position.z===.502);
 const reduced=new Crossing(214,saves['65-signed'],{});reduced.resume();draw(reduced.s,{reduced:true});
 assert.ok(parts.KilnJoinedGold65.visible&&parts.KilnSealMark65.visible&&!parts.KilnRinseMark65.visible&&!parts.KilnStapleMark65.visible);
 const view=s=>[s.id,s.p.x,s.p.y,s.p.hp,s.p.focus,...pocket(s),s.tide.arc.pledges,kilnTrace(s)];
 for(const name of ['65-signed','65-close-held']){
    const replay=new Crossing(214,saves[name],{},{});replay.resume();assert.equal(replay.s.cut.name,'kilnJoin');
    replay.press('skip');
    assert.equal(replay.s.cut,null);assert.deepEqual(view(replay.s),view(old.s));
 }
 const impossible=structuredClone(saves['65-close-held'].state);impossible.p.x+=.2;
 impossible.tide.arc.kilnTrace='carried';assert.equal(validCheckpoint(checkpoint(impossible)),false);
 const trial=passage({fromCheckpoint:repaired,finish:false,collect:false,
  sideTrip({s,walk,command,mark,menu,wait}){
   const posts=puzzle(s).posts,oldCount=s.tide.arc.secrets.length;
   for(const [i,k] of [0,2,1].entries()){
    walk(posts[k],.49);assert.equal(deepSignal(s).id,'rune');mark('65-rune-'+i);
    command('interact');wait(24);
    assert.equal(s.tide.arc.pledges[2],i+1);
   }
   assert.equal(s.tide.arc.secrets.length,oldCount+1);
   assert.equal(kilnTrace(s),'fitted');assert.equal(s.panel.type,'talk');
   mark('65-rune-earned');menu('resume');
  }});
 const falseNote=structuredClone(saves['65-carried'].state);falseNote.tide.arc.kilnTrace='fitted';
 assert.equal(validCheckpoint(checkpoint(falseNote)),false,'not repaired just by looking at the book');
 const falseVictory=structuredClone(plain.state);falseVictory.seen.Flue=false;falseVictory.tide.arc.kilnTrace='carried';
 assert.equal(validCheckpoint(checkpoint(falseVictory)),false,'unseen bowl cannot exist');
 if(process.env.SEAM65_PROOF){
   const put=(name,obj)=>writeFileSync(resolve(process.env.SEAM65_PROOF,name+'.json'),JSON.stringify(obj));
   put('65-legacy-flue-won',plain);put('65-kiln-tape',{cmds:game.tape,marks:game.marks,bouts:game.bouts});
   for(const [name,data] of game.images)if(name.startsWith('65-'))put(name,data);
   put('65-rune-tape',{cmds:trial.tape,marks:trial.marks});
 }
});

test('one half bowl settles on the real grate and stays visible in battle without becoming a pickup',()=>{
 const stages=passage({order:[2],slots:[0,1,2,3,4,5],collect:false,finish:false,
  snap:['Flue-intro','Flue-start','Flue-won','Vitrify-won']});
 const data=key=>stages.images.find(q=>q[0]===key)[1];
 const intro=data('Flue-intro').state,live=data('Flue-start').state,won=data('Flue-won').state,w=flueBowlRest;
 const root=new T.Group(),head=new T.Group(),bowl=new T.Group();
 root.add(head);head.add(bowl);
 root.position.set(areas.Flue.x-.8,.11,areas.Flue.y-5.8);root.scale.setScalar(1.594);head.rotation.set(.64,.22,-.04);
 const act=fall=>({flueAct:{fall,bow:.28,shake:0}}),item={root,parts:{KilnOxHead:head,KilnOxHalfBowl63:bowl}};
 for(const f of [0,.44,.9999,1]){
  halfBowlPose(act(f),item);
  assert.notEqual(bowl.visible,flueBowlOnGrate(intro,act(f)));
  if(f===.9999){
   const point=bowl.getWorldPosition(new T.Vector3()),q=bowl.getWorldQuaternion(new T.Quaternion()),size=bowl.getWorldScale(new T.Vector3());
   assert.ok(Math.hypot(point.x-kilnPlaces.grate.x,point.z-kilnPlaces.grate.y,point.y-w.height)<.002);
   assert.ok(q.angleTo(new T.Quaternion().setFromEuler(new T.Euler(w.pitch,w.yaw,w.roll,'YXZ')))<.003);
   assert.ok(Math.abs(size.x-1)<.001&&Math.abs(size.y-1)<.001&&Math.abs(size.z-1)<.001);
  }
 }
 assert.ok(flueBowlOnGrate(live,{}));
 assert.equal(kilnTraceSignal({...live,p:{...live.p,...kilnPlaces.grate}}),null);
 assert.ok(flueBowlOnGrate(won,{}));
 assert.ok(stages.bouts.filter(q=>q.won&&['Silt','Spin','Biscuit','Flue','Shardgate','Vitrify'].includes(q.id)).length>=6);
 assert.ok(data('Vitrify-won').state.tide.arc.kilnTrace==null,'the entire chapter can be won without picking it up');
});
