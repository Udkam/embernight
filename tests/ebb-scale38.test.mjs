import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {local,dist,clear,lineFree,direction,ahead} from '../src/game/land.js';
import {scaleStep,scaleRoom,scaleFoot,scaleLever,scaleReach,balanceWitness} from '../src/game/ebb/counter-scale.js';
import {touchSlots} from '../src/game/tide/ribbon.js';

const opt={seed:214,order:[4],slots:[0,1,2],finish:false,collect:false};
const run=(j,n,i={})=>{for(let k=0;k<n;k++)j.step(i);};
const save=(s,name)=>{
 const q=checkpoint(s);assert.ok(validCheckpoint(q),name);
 if(process.env.SCALE_PROOF)writeFileSync(resolve(process.env.SCALE_PROOF,'38-'+name+'.json'),JSON.stringify(q));
 return q;
};
function stage(){
 const j=passage({...opt,stop:'Counter-start'}).j,s=j.s,b=s.fight;
 const mag=s.enemies.find(e=>e.model==='Magnet'),pend=s.enemies.find(e=>e.model==='Pendulum');
 assert.ok(b.scaleTactics);
 s.countdown=s.transition=0;s.toast=null;
 Object.assign(s.p,{...scaleLever,a:0,hp:100,blink:0,guard:0,kx:0,ky:0,stun:0});
 for(const [i,e] of [mag,pend].entries())
  Object.assign(e,local(scaleRoom,i?[1.2,2.574]:[-2.85,-1.52]),{gather:0,windCD:9,think:2.6,stun:0,stagger:0,attack:null,kx:0,ky:0});
 b.strokes=[];b.timer=b.clock=1.12;b.attacker=0;
 const q=scaleStep(s,1/120);
 assert.deepEqual(q,[mag.id,pend.id]);
 return {j,s,b,mag,pend,z:balanceWitness(s).mark};
}

test('the pair follows a real route, throws one physical sweep at a time, and both original waves can be cleared',()=>{
 const scenes=new Set(),v=passage({...opt,snap:['Counter-start','Counter-done'],inspect(s){
   const w=balanceWitness(s);if(!w)return;
   assert.equal(w.owner.model,'Magnet');assert.equal(w.peer.model,'Pendulum');
   assert.ok(!s.enemies.some(e=>e.attack?.stage==='live'),'the duo owns the attack, not two hidden extra hits');
   scenes.add(w.mark.id);
 }});
 assert.ok(v.bouts.some(q=>q.id==='Counter'&&q.won));
 for(const [key,q] of v.images)save(q.state,key);
 assert.ok(scenes.size,'a real battle activated the formation');
});
test('real side step or reachable brake saves the same hit; the original stationary position takes 18',()=>{
 const idle=stage(),side=stage(),release=stage(),remote=stage();
 assert.ok(dist(scaleLever,scaleFoot)>1.4&&clear(scaleLever,.48,scaleRoom));
 for(const q of [idle,side,release,remote]){
  q.z.t=.446;q.b.clock+=.446;q.b.timer+=.446;
 }
 const before=[release.s.cash,release.s.p.focus,release.s.p.hp,release.mag.hp,release.pend.hp];
 release.s.p.stun=.18;assert.equal(scaleReach(release.s),null);release.s.p.stun=0;
 assert.ok(scaleReach(release.s));assert.ok(touchSlots(release.s,{w:390,h:844,portrait:true,small:true}).some(z=>z.key==='interact'&&z.label==='卸砣'));
 save(release.s,'live-sweep');
 release.j.press('interact');
 assert.equal(balanceWitness(release.s),null);
 assert.ok(release.pend.stun>=.7);assert.deepEqual([release.s.cash,release.s.p.focus,release.s.p.hp,release.mag.hp,release.pend.hp],before);
 run(idle.j,183);run(release.j,183);run(side.j,35,{x:0,y:-1});run(side.j,148);
 assert.equal(idle.s.p.hp,82);assert.equal(side.s.p.hp,100);assert.equal(release.s.p.hp,100);
 save(release.s,'released-on-brake');
 Object.assign(remote.s.p,local(scaleRoom,[-1.41,2.574]));
 remote.j.press('interact');assert.ok(balanceWitness(remote.s));
 assert.equal(scaleReach(remote.s),null);
});
test('removing a participant or stunning the correct partner cancels the committed move; old mid-wave saves get no switch',()=>{
 const kill=stage(),stun=stage(),old=stage();
 kill.mag.hp=0;run(kill.j,2);assert.equal(balanceWitness(kill.s),null);
 stun.pend.stun=.7;run(stun.j,2);assert.equal(balanceWitness(stun.s),null);
 const q=structuredClone(old.s);delete q.fight.scaleTactics;delete q.fight.scalePair;q.fight.strokes=[];
 save(q,'old-counter-wave');assert.equal(scaleStep(q,1/120),null);
 const malformed=stage();malformed.z.reach=130;assert.equal(validCheckpoint(checkpoint(malformed.s)),false);
});
test('the hanging balance replaces a real existing obstacle with separate authored joints',()=>{
 const g=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url)),nodes=JSON.parse(g.subarray(20,20+g.readUInt32LE(12))).nodes;
 for(const n of ['CounterPaperScale','ScaleLiftingBeam','ScaleTiller','ScaleCounterBowlPaper','ScaleCounterBowlMetal'])
   assert.equal(nodes.filter(q=>q.name===n).length,1,n);
 assert.equal(clear(scaleFoot,.44,scaleRoom),false);
 assert.ok(clear(scaleLever,.4,scaleRoom));
 assert.ok(lineFree(scaleRoom,scaleLever,ahead(scaleLever,direction(scaleFoot,scaleLever),1.2),.4));
});
