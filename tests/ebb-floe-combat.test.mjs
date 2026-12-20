import assert from 'node:assert/strict';
import test from 'node:test';
import {dist,direction,ahead,areas,wrap} from '../src/game/land.js';
import {inArc,onScreenLine} from '../src/game/contact.js';
import {objective} from '../src/game/libretto.js';
import {displayedNotice} from '../src/game/hud.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {lowerMoves} from '../src/game/ebb/cast.js';
import {touched} from '../src/game/ebb/paint.js';
import {strokeLayer} from '../src/game/ebb/brush.js';
import {floeField,foxReturn,lakeFight,floeCue} from '../src/game/ebb/floe-cue.js';
import {floeAttack,floeContour,sweepLength,lakePrints} from '../src/game/ebb/floe-sight.js';
import {iceStride} from '../src/game/ebb/floe-motion.js';
import {floeCut} from '../src/game/ebb/floe-cut.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {floeReplay} from './ebb-floe-replay.mjs';

const {show,point,bounds,named}=await actorStage();
const start=n=>floeReplay('start',n);
const near=(a,b,epsilon=1e-5)=>assert.ok(Math.abs(a-b)<epsilon,a+' / '+b);
const tick=(j,n,q={})=>{for(let i=0;i<n;i++)j.step(q);};
const fox=s=>s.enemies.find(e=>e.model==='Fox');
const restore=s=>{const q=checkpoint(s);assert.ok(validCheckpoint(q));return replayTheater(q);};
const prints=s=>lakePrints(s,s.fight.strokes||[]);

// Sample the actual brush for both aspect ratios. The camera is a
// simulated projection; count complete paths on the canvas separately
// from the wrist and jaw checks against the shipped character rigs.
function paint(s,portrait,reduced){
 const w=portrait?390:1280,h=portrait?844:720,scale=portrait?24:43;
 const project=(x,y,z)=>({x:w*.5+(x-s.p.x)*scale,y:h*.549+((y-s.p.y)*.713-.702*z)*scale});
 const noop=()=>{},stack=[],paths=[],cuts=[];
 const c=new Proxy({globalAlpha:1,save(){stack.push(this.globalAlpha);},restore(){this.globalAlpha=stack.pop();},
  ellipse(x,y,rx,ry){cuts.push({x,y,rx,ry});}},{get:(o,k)=>o[k]??noop});
 const d=new Proxy({c,group:f=>f(),shape:(pts,fill,stroke,width)=>paths.push({pts,fill,stroke,width})},{get:(o,k)=>o[k]??noop});
 strokeLayer(d,s,{viewport:{scaleX:scale},project},{u:1,w,h,portrait},{reduced});
 assert.equal(stack.length,0);
 for(const path of paths)assert.ok(path.pts.flat().every(Number.isFinite));
 return {paths,cuts,project,w,h};
}

test('two old steps flash in order, the first can hurt before the fox has even left the ground',()=>{
 const j=start(110),s=j.s;
 assert.equal(s.p.hp,104);assert.ok(lakeFight(s));
 const [late,first]=prints(s);
 assert.ok(first.z.wind<late.z.wind&&!first.blocked&&late.blocked);
 assert.ok(dist(first.z,late.z)<.51&&dist(first.z,late.z)>.44);
 assert.ok(!fox(s).snap);
 for(const {r,z} of [late,first]){
  near(r,z.r+s.p.r*.226);
  assert.ok(touched(z,ahead(z,.26,r-.001),s.p.r*.226));
  assert.ok(!touched(z,ahead(z,.26,r+.001),s.p.r*.226));
 }
 assert.equal(floeCue(s),objective(s));assert.match(objective(s),/两道爪印/);
 assert.ok(!displayedNotice(s));
 const old={...s,toast:{msg:'狐影会扑向旧脚印，逆着它走'}};
 assert.equal(displayedNotice(old),null);
 const coin={msg:'灯油已满'};assert.equal(displayedNotice({...s,toast:coin}),coin);
 tick(j,30);assert.equal(s.p.hp,104);tick(j,1);
 assert.equal(s.p.hp,89);assert.equal(fox(s).attack.stage,'wind');
 assert.equal(floeField(s,first.z),'spent');
 assert.equal(prints(s).length,1);assert.ok(!prints(s)[0].blocked);
 assert.equal(prints(s)[0].z.id,late.z.id);assert.match(objective(s),/一道/);
 const loaded=restore(s).s;assert.equal(prints(loaded).length,1);
 assert.equal(prints(loaded)[0].z.id,late.z.id);
});

test('walking left can clear both prints and still leave a body to guard, or clear the entire launch',()=>{
 const j=start(50),s=j.s;
 tick(j,45,{x:-1,y:0});tick(j,63);
 const back=restore(s),count=s.stats.perfect;
 tick(back,10);assert.equal(back.s.p.hp,89);
 assert.ok(fox(back.s).attack.contact&&!floeAttack(back.s,fox(back.s)));
 j.press('guard');tick(j,10);
 assert.equal(s.p.hp,104);assert.equal(s.stats.perfect,count+1);
 assert.ok(fox(s).stun&&!iceStride(fox(s))&&!floeAttack(s,fox(s)));
 assert.ok(prints(s).some(q=>q.z.kind==='paw'));
 assert.match(objective(s),/别折返/);
 const late=start(152),before=late.s.stats.perfect;
 late.press('guard');tick(late,30);
 assert.equal(late.s.p.hp,89);assert.equal(late.s.stats.perfect,before+1);
 assert.ok(late.s.enemies.some(e=>e.model==='Otter'&&e.stun));
 const walk=start(110);tick(walk,45,{x:-1,y:0});tick(walk,55);
 assert.equal(walk.s.p.hp,104);assert.equal(walk.s.stats.perfect,count);
 assert.ok(!foxReturn(walk.s,fox(walk.s)));
});

test('a locked charge shrinks with the actual body and the otter leaves frost at its launch point',()=>{
 const j=start(80),s=j.s,e=fox(s);
 assert.ok(floeAttack(s,e).turning);
 tick(j,30);const lane=floeAttack(s,e);
 near(lane.r,lowerMoves.foxStep.width+.891*s.p.r);
 near(dist(lane.start,lane.end),e.attack.reach);
 tick(j,62);const live=floeAttack(s,e);
 assert.equal(live.start,e);near(dist(lane.end,live.end),0);
 assert.ok(dist(live.start,live.end)<e.attack.reach*.64);
 tick(j,29);assert.ok(!floeAttack(s,e));
 const drag=start(360),u=drag.s,otter=u.enemies.find(k=>k.attack?.id==='slideOtter');
 const rail=floeAttack(u,otter),z=prints(u)[0].z;
 assert.equal(floeField(u,z),'frost');near(dist(rail.start,z),0);
 assert.ok(otter.attack.reach<lowerMoves.slideOtter.reach-.52);
 assert.ok(otter.attack.duration<lowerMoves.slideOtter.release-.015);
 near(rail.r,lowerMoves.slideOtter.width+.891*u.p.r);
 tick(drag,39);
 const skid=floeAttack(u,otter);
 assert.ok(dist(skid.start,z)>.94);near(dist(skid.end,rail.end),0);
 assert.ok(prints(u)[0].live&&iceStride(otter).pounce);
 tick(drag,8);assert.equal(u.p.hp,66);
 assert.ok(otter.attack.contact&&!floeAttack(u,otter));
 assert.ok(prints(u)[0].live);
});

// Northeast shelter. The red sweep has already cost 14 health; the
// following bite need not cost another 12 even though the player is
// inside its nominal arc. The stick is physically limited to length one.
function shelter(n=417){
 const j=start(110),k=1/Math.hypot(1,.19);
 tick(j,75,{x:k,y:.19*k});tick(j,n-185);
 return j;
}
test('a fallen eave screens the bite on a real route, including an in-progress restore',()=>{
 const j=shelter(),s=j.s;
 const e=s.enemies.find(e=>e.attack?.id==='biteOtter'&&e.attack.stage==='live');
 const c=floeAttack(s,e);
 assert.ok(inArc(c.origin,c.a.a,c.r-c.pad,c.spread,s.p,c.pad));
 assert.ok(!onScreenLine(s,c.origin,s.p));
 assert.ok(dist(c.origin,s.p)>2.56&&sweepLength(c,direction(c.origin,s.p))<.619);
 const back=restore(s);assert.equal(back.s.p.hp,90);
 for(const run of [j,back]){
  tick(run,23);assert.equal(run.s.p.hp,90);
  assert.equal(run.s.enemies.find(q=>q.id===e.id).attack.contact,false);
 }
});

test('both tangents keep their moving blade while the actual two ribbon triangles stay on the near side',t=>{
 const wall=areas.Float.walls.find(q=>q.x===311),k=1/Math.hypot(1,.19);
 let total=0;
 for(const [wait,walk,at,attack] of [[145,75,238,'biteOtter'],[110,72,423,'foxFeint']]){
  const j=start(wait),s=j.s;
  tick(j,walk,{x:k,y:.19*k});tick(j,at-wait-walk);
  const cut=s.fx.find(f=>f.kind==='cut'&&f.enemy&&f.r===lowerMoves[attack].reach);
  assert.ok(cut);
  for(const wrong of [{enemy:false},{heavy:true},{kind:'wave'},{key:'lift'},{a:cut.a+.06},{y:cut.y+.5}]){
   assert.equal(floeCut(s,{...cut,...wrong},null,1),false);
  }
  assert.equal(floeCut({...s,id:'Crust'},cut,null,1),false);
  const angle=direction(cut,wall),arc=Math.asin((wall.r+.07)/dist(cut,wall));
  const edges=new Set();
  let liveFrames=0;
  while(s.fx.includes(cut)&&liveFrames<60){
   const trace={ribbon(l,r,u,v){
    // vapor.ribbon uploads two triangles in Float32 format. Check both
    // edges and their interiors instead of just the unclipped centreline.
    for(const tri of [[l,r,u],[u,r,v]]){
     const [a,b,c]=tri.map(([x,y])=>[Math.fround(x),Math.fround(y)]);
     for(let i=0;i<=3;i++)for(let n=0;n<=3-i;n++){
      const axis=m=>(a[m]*(3-i-n)+b[m]*i+c[m]*n)/3;
      const q={x:axis(0),y:axis(1)};
      assert.ok(onScreenLine(s,cut,q));
      const da=wrap(direction(cut,q)-angle);
      if(dist(cut,q)>cut.r-.223&&Math.abs(da)>arc&&Math.abs(da)<arc+.081)edges.add(Math.sign(da));
      total++;
     }
    }
   }};
   assert.ok(floeCut(s,cut,trace,1));liveFrames++;j.step({});
  }
  assert.ok(liveFrames>=31&&liveFrames<60);
  assert.deepEqual([...edges].sort(),[-1,1]);
 }
 assert.ok(total>135000);t.diagnostic(total+' projected samples');
});

test('both fan boundaries agree with the live hit tests at touching distance, open ground and behind the roof',()=>{
 for(const s of [start(399).s,shelter().s]){
  const c=s.enemies.map(e=>floeAttack(s,e)).find(m=>m?.origin);
  assert.ok(c&&floeContour(c).length>=88);
  const reach=c.r-c.pad;
  for(let n=0;n<257;n++){
   const theta=Math.PI*2*n/257;
   const radius=sweepLength(c,theta);
   const battle=r=>{
    const p=ahead(c.origin,theta,r);
    return inArc(c.origin,c.a.a,reach,c.spread,p,c.pad)&&onScreenLine(s,c.origin,p);
   };
   assert.ok(battle(radius-.0001));
   assert.ok(!battle(radius+.0001));
  }
 }
});

test('a genuine rear step appears only on a later recovery and adds no damage or third mark',()=>{
 const j=start(96),s=j.s;
 tick(j,87,{x:-1,y:0});tick(j,352);
 const foxAt=fox(s),home=foxReturn(s,foxAt);
 assert.ok(home&&dist(home,foxAt)>2.774);
 assert.match(floeCue(s),/折回/);assert.equal(s.p.hp,82);
 assert.ok(!floeAttack(s,foxAt)&&prints(s).every(q=>q.z.kind!=='paw'));
 assert.ok(!foxReturn(s,{...foxAt,snap:{x:foxAt.x+.73,y:foxAt.y}}));
 for(const run of [restore(s),j]){
  const e=fox(run.s);
  tick(run,32);
  assert.ok(!e.attack&&foxReturn(run.s,e));
  tick(run,1);near(dist(e,home),0);
  assert.equal(run.s.p.hp,82);
  assert.ok(!foxReturn(run.s,e)&&!e.snap&&e.gather>0);
  assert.ok(prints(run.s).every(q=>q.z.kind!=='paw'));
 }
});

test('dive, low skid and coiled sweep use separate joints, plant correctly and reset on interruption',()=>{
 const wind=start(140).s,dive=start(172).s,slide=start(360).s,tail=start(427).s;
 show(wind);const low=point('FoxHead').z;
 assert.ok(low<.69);near(bounds('Fox').bottom,.014);
 assert.ok(named('FoxTailL').rotation.y>.67&&named('FoxTailR').rotation.y<-.67);
 assert.ok(point('OtterHead').z>.73);
 show(dive);const high=point('FoxHead').z;
 assert.ok(high>low+.67);assert.ok(bounds('Fox').bottom>.29);
 show(dive,true,390/844);assert.ok(point('FoxHead').z<high-.19);
 show(slide);assert.ok(point('OtterHead').z<.48&&named('OtterArmR').rotation.z>.41);
 near(bounds('Otter').bottom,.014);
 show(tail);assert.ok(named('FoxTailL').rotation.y>.6&&named('FoxTailR').rotation.y>.6);
 assert.ok(Math.abs(named('FoxBody').rotation.y)>.92);
 show(wind);near(point('FoxHead').z,low);
 const early=start(50);tick(early,45,{x:-1,y:0});tick(early,63);
 early.press('guard');tick(early,10);show(early.s);
 near(named('FoxArmR').rotation.z,0);
 show(start(0).s);near(named('OtterTail').rotation.x,0);near(named('OtterArmL').rotation.z,0);
});

test('both view sizes show real warnings and preserve a clear hero silhouette in a three-body pileup',()=>{
 for(const n of [110,140,151,184,360,399,427,449]){
  const s=start(n).s;
  for(const portrait of [false,true]){
   const {cuts,paths,w,h}=paint(s,portrait,portrait);
   assert.ok(cuts.length);
   const inFrame=([x,y])=>x>0&&x<w&&y>0&&y<h;
   const free=([x,y])=>cuts.every(c=>((x-c.x)/c.rx)**2+((y-c.y)/c.ry)**2>1);
   const edges=paths.filter(m=>m.pts.length>=18&&m.stroke);
   assert.ok(edges.some(m=>m.pts.filter(q=>inFrame(q)&&free(q)).length>11));
   if(n===399){
    assert.match(objective(s),/双尾/);
    assert.ok(edges.some(m=>m.stroke==='#ff6248'));
   }
   if(n===110)assert.ok(paths.some(m=>m.stroke==='#fd996fc2'));
  }
 }
});

test('old fight keys, independent calls and defeat do not resurrect an old footprint',()=>{
 const first=start(110).s,z=first.fight.strokes[0];
 assert.equal(floeField({...first,id:'Snowdrift'},z),undefined);
 assert.equal(floeField({...first,fight:{...first.fight,key:'unrelated'}},z),undefined);
 assert.equal(floeField(first,{...z,owner:first.enemies[1].id}),undefined);
 assert.equal(floeField(first,{...z,cut:true}),'spent');
 assert.equal(floeField(first,{...z,hit:true}),'spent');
 const loaded=restore(first);
 assert.deepEqual(prints(loaded.s).map(q=>q.z.id),prints(first).map(q=>q.z.id));
 const retry=start(1480),s=retry.s;
 assert.ok(!s.fight&&s.panel?.type==='retry'&&!s.done.Float);
 retry.press('#0');tick(retry,56);assert.equal(s.p.hp,104);
 assert.ok(lakeFight(s)&&!s.tide.arc.readings.includes('Float'));
 assert.ok(prints(s).every(q=>q.z.t<.1));
 const again=floeReplay('centre',850);again.press('interact');again.press('#1');tick(again,145);
 const encore=restore(again.s).s;
 assert.equal(encore.fight.key,'encoreFloat');
 assert.ok(prints(encore).length===2&&prints(encore).every(q=>q.z.kind==='frost'));
 assert.match(floeCue(encore),/滑扑/);
});
