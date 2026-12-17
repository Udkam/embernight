import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {dist,local,clear,lineFree,direction,ahead} from '../src/game/land.js';
import {iceRoute,hearthPair,iceHint,pairHearth,thawKnot} from '../src/game/ebb/ice-relay.js';
import {moves} from '../src/game/catalog.js';
import {touched} from '../src/game/ebb/paint.js';
const options={seed:214,order:[3],slots:[0,1,2,3,4,5],finish:false,collect:false};
const step=(j,n,i={})=>{while(n-->0)j.step(i);};
const save=(s,n)=>{
 const q=checkpoint(s);assert.ok(validCheckpoint(q),n);
 if(process.env.ICE_PROOF)writeFileSync(resolve(process.env.ICE_PROOF,'36-'+n+'.json'),JSON.stringify(q));
 return q;
};
const running=(s)=>s.fight.strokes.find(q=>q.iceStep===2);
function configured(assist=false){
 const v=passage({...options,stop:'Crystal-start'}),j=v.j,s=j.s,b=s.fight,e=s.enemies[0];
 assert.equal(iceRoute(s),true);s.transition=s.countdown=0;s.assist=assist;s.death=0;
 Object.assign(s.p,local('Crystal'),{a:0,blink:0,kx:0,ky:0,guard:0,focus:40,stun:0,hp:92});
 Object.assign(e,local('Crystal',[4.7,7.2]),{gather:0,phase:2,phaseTime:0,transform:false,attack:null,windCD:9,stun:9});
 b.timer=1;b.special=9;b.strokes=[];b.rule=2;
 assert.ok(pairHearth(s,e,0));
 for(const z of b.strokes)z.measure=b.rule;
 b.verse={number:2,face:3,age:0,opening:4.65,next:6.47,opened:false,lift:false,missed:false,spent:false,owner:e.id};
 return {j,s,b,e};
}
test('new phase is present during the real campaign, wins; it does not change base stats or ignore old saves',()=>{
 const observed=new Set();
 const v=passage({...options,snap:['Crystal-start','Crystal-change','Crystal-world','Crystal-won'],
 inspect(s){if(iceRoute(s))for(const z of s.fight.strokes||[])if(z.iceStep) observed.add(z.iceStep);}});
 assert.ok(v.bouts.some(q=>q.id==='Crystal'&&q.won));assert.deepEqual([...observed],[1,2]);
 for(const [key,q] of v.images)save(q.state,key);
 const c=configured(),b=c.b;
 const rolls=[c.e.maxHp,c.e.maxPoise];
 assert.deepEqual(rolls,[2044,212]);
 const s=structuredClone(c.s),a=c.b.strokes[0];
 delete s.fight.iceWeave;s.fight.strokes=[];s.fight.special=.36;s.fight.verse=null;
 Object.assign(s.p,{x:a.x,y:a.y,a:direction(c.e,a)});
 save(s,'old-shape');assert.equal(iceRoute(s),false);
});
test('brazier footprints link along live geometry, not through four columns',()=>{
 let total=0,fitted=0;
 for(let x=-13;x<15;x+=1.1)for(let y=-12;y<11;y+=1){
  const p=local('Crystal',[x,y]);if(!clear(p,.74,'Crystal'))continue;
  total++;
  const m=hearthPair(p,1);if(!m)continue;
  fitted++;assert.ok(clear(m.a,2.5,'Crystal')&&clear(m.b,2.5,'Crystal'));
  assert.ok(lineFree('Crystal',p,m.a,.42)&&lineFree('Crystal',m.a,m.b,.6));
  assert.ok(dist(m.a,m.b)>5.31&&dist(m.a,m.b)<7.46);
 }
 assert.ok(fitted/total>.9,[fitted,total].join('/'));
});
test('standing still takes the second snow sweep; moving to its real destination avoids both',()=>{
 const fail=configured(),run=configured();
 for(const g of [fail,run]){
  const a=g.b.strokes[0],b=running(g.s),{s}=g;
  assert.ok(b.iceAt>a.life&&b.wind-b.iceAt>2&&b.iceKnot);
  assert.ok(!touched(a,a)&&touched(b,a)&&!touched(b,b));
  Object.assign(s.p,{x:a.x,y:a.y,a:direction(a,b),kx:0,ky:0});
  const start=g.b.strokes[0];start.t=b.t=start.wind-.565;
  g.b.verse.age=start.t;b.special=6.47-start.t;
 }
 assert.equal(fail.s.p.hp,92);save(fail.s,'standing-preview');
 const q=running(run.s),p=run.s.p,home=q.iceHome,phi=direction(home,q);
 step(run.j,119);step(fail.j,119);assert.equal(p.hp,92);assert.equal(fail.s.p.hp,92);
 assert.ok(iceHint(run.s)?.includes('换位'));
 for(let i=0;i<230&&dist(p,q)>1.05;i++)
   run.j.step({x:Math.cos(phi),y:Math.sin(phi)});
 assert.ok(dist(p,q)<1.06,'normal walk reaches second hearth');
 step(run.j,183);step(fail.j,260);assert.equal(run.s.p.hp,92);
 assert.ok(fail.s.p.hp<92,'second sweep hits if feet stay at first hearth');
});
test('the hearth is an original low inlay with a separate hot panel, and assist resuming cannot reorder the relay',()=>{
 const g=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const nodes=JSON.parse(g.subarray(20,20+g.readUInt32LE(12))).nodes;
 for(const name of ['SnowChapelHearth','SnowHearthGrate','SnowHearthEmber'])
  assert.equal(nodes.filter(n=>n.name===name).length,1,name);
 const f=configured(true),a=f.b.strokes[0],b=f.b.strokes[1];
 assert.equal(a.wind,2.03*1.17);assert.equal(b.wind,4.51*1.17);
 assert.ok(b.iceAt>a.life&&b.wind-b.iceAt>2.4);
 f.s.assist=false;save(f.s,'assist-pending');
 assert.equal(a.wind,2.03*1.17);assert.equal(b.wind,4.51*1.17);
});
test('charging quake versus tapping or firing away changes only the active second refuge',()=>{
 const g=configured(),s=g.s,p=s.p,z=running(s),old=Object.freeze({x:z.x,y:z.y});
 Object.assign(p,{x:z.iceHome.x,y:z.iceHome.y,a:direction(z.iceHome,z.iceKnot),blink:0,lock:0});
 const swing={key:'quake',a:p.a};
 z.t=z.iceAt-.27;assert.equal(thawKnot(s,swing,moves.quake),false);
 z.t=z.iceAt+.25;g.b.strokes.shift();g.b.verse.age=z.t;g.b.special=6.47-z.t;
 assert.equal(thawKnot(s,{...swing,key:'heavy'},moves.quake),false);
 assert.equal(thawKnot(s,{...swing,a:p.a+Math.PI},moves.quake),false);
 assert.equal(thawKnot(s,swing,{...moves.quake,art:true}),false);
 save(s,'knot-window');
 assert.equal(thawKnot(s,swing,moves.quake),true);assert.ok(z.iceThawed);
 assert.ok(dist(z,z.iceHome)<.01&&dist(z,old)>5.3);
 assert.equal(thawKnot(s,swing,moves.quake),false);
 assert.equal(p.focus,40);assert.equal(p.hp,92);
 save(s,'knot-thawed');
 const from=z.iceHome,dir=direction(from,z.iceKnot);
 const walked=structuredClone(s),qw=running(walked);delete qw.iceThawed;Object.assign(qw,qw.iceNext);
 Object.assign(walked.p,ahead(from,dir,2.75));
 assert.equal(thawKnot(walked,{...swing,a:dir,heading:dir,started:from},moves.quake),true,'straight charge crossed it before the hit frame');
 const bad=structuredClone(s);bad.fight.strokes[0].x+=.321;
 assert.equal(validCheckpoint(checkpoint(bad)),false);
 const missing=structuredClone(s);delete missing.fight.strokes[0].iceKnot;
 assert.equal(validCheckpoint(checkpoint(missing)),false);
});
