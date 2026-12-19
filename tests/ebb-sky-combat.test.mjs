import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,dist,direction,wrap,ahead,lineDist,PI} from '../src/game/land.js';
import {shotBlocked} from '../src/game/contact.js';
import {deepTask} from '../src/game/ebb/passage.js';
import {lunarFront,strokeLayer} from '../src/game/ebb/brush.js';
import {skyContact,onSkyPath} from '../src/game/ebb/sky-strike.js';
import {touched,penAngle} from '../src/game/ebb/paint.js';
import {shutterHit,shutterPlan} from '../src/game/ebb/orrery-shutter.js';
import {displayedNotice} from '../src/game/hud.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {skyReplay} from './ebb-sky-replay.mjs';

const {show,named,point,bounds}=await actorStage();
const close=(x,y,eps=1e-6)=>assert.ok(Math.abs(x-y)<eps,x+' vs '+y);
const step=(j,n,buttons={})=>{for(let k=0;k<n;k++)j.step(buttons);};
const held=a=>({x:Math.cos(a),y:Math.sin(a)});
const world=([x,y])=>({x,y});
const tip=(e,i=e.flank)=>e.model==='Eclipse'?
 point(i>0?'EclipseArmR':'EclipseArmL',i*1.038,-.162,.764):
 point(i>0?'OrreryArmR':'OrreryArmL',i*.979,.211,.553);
const delta=(a,b)=>Math.hypot(dist(a,b),a.z-b.z);
const old={skip:!process.env.EAVES_FIXTURE};

// Capture physical outlines in the actual combat pass. The Canvas clip
// stack is recorded separately so the edge at a boot can still be tested.
function floor(s,reduced=false){
 const rows=[],stack=[],noop=()=>{};
 const c=new Proxy({globalAlpha:1,save(){stack.push(this.globalAlpha);},
  restore(){this.globalAlpha=stack.pop();}},{get:(o,k)=>o[k]??noop});
 const d=new Proxy({c,group:f=>f(),shape:(pts,fill,stroke,width)=>{
  if(stack.length)rows.push({pts:pts.map(world),fill,stroke,width,alpha:c.globalAlpha});
 }},{get:(o,k)=>o[k]??noop});
 const view={viewport:{scaleX:1},project:(x,y)=>({x,y})};
 strokeLayer(d,s,view,{u:1,w:reduced?390:1280,h:reduced?844:720,portrait:reduced},{reduced});
 assert.equal(stack.length,0);
 for(const r of rows)assert.ok(r.pts.every(q=>Number.isFinite(q.x+q.y)));
 return rows;
}

test('the two guardable swipes carry their gold on a raised hand and close on the actual player',()=>{
 for(const [key,at] of [['cornerMoon',30],['skyChord',29]]){
  const j=skyReplay(key),s=j.s,e=s.enemies[0],hp=s.p.hp;
  for(const reduced of [false,true]){
   const w=show(s,reduced,reduced?390/844:16/9).windups.find(q=>q.e===e);
   assert.ok(w.cue&&w.power>1&&w.tip.z>3.36&&w.tip.z-tip(e,-e.flank).z>1.68);
   close(delta(tip(e),w.tip),0);
  }
  step(j,at-1);
  assert.ok(e.attack.cue&&!e.attack.contact);assert.equal(s.p.hp,hp);
  j.step({});
  const env=show(s);
  assert.ok(e.attack.contact&&e.attack.stage==='live'&&s.p.hp===hp-21);
  assert.ok(Math.abs(wrap(direction(e,tip(e))-e.attack.a))<.12);
  assert.ok(tip(e).z<1.86&&!env.windups.some(q=>q.e===e));
  assert.equal(named(e.model+'Body').material.uniforms.wick.value.w,0);
  assert.doesNotMatch(deepTask(s),/弹反|挥空/);
 }
});

test('a real guard lifts the striking hand before yielding, with no jump on the final glow tick',()=>{
 for(const [key,until] of [['cornerMoon',220],['skyChord',122]]){
  const j=skyReplay(key),s=j.s,e=s.enemies[0],hp=s.p.hp,guards=s.stats.guards;
  let last,peak=0;
  for(let n=0;n<=until;n++){
   const env=show(s,true,390/844),now=[tip(e,1),tip(e,-1)];
   if(last)for(let i=0;i<2;i++)peak=Math.max(peak,delta(last[i],now[i]));
   assert.ok(bounds(e.model+'Body').bottom>=-.001);
   if(n===19)j.press('guard');
   if(n===33){
    assert.ok(!e.attack&&e.stun>0&&tip(e).z<1.9);
    assert.ok(!env.windups.some(q=>q.e===e));
    assert.equal(s.stats.guards,guards+1);
    assert.match(deepTask(s),/还击/);
   }
   if(n===84)assert.ok(tip(e).z>3.14);
   if(n===148){
    assert.ok(e.stagger>0&&tip(e).z<1.06);
    assert.match(deepTask(s),/追击/);
   }
   last=now;j.step({});
  }
  assert.ok(peak<.68,peak);assert.equal(s.p.hp,hp);
  assert.doesNotMatch(deepTask(s),/追击|还击/);
 }
});

test('walking out of a committed sliding swipe ends gold before the swipe, with no phantom hit',()=>{
 const j=skyReplay('skyChordLift'),s=j.s,e=s.enemies[0],hp=s.p.hp;
 const side=held(direction(e,s.p)+PI/2);
 step(j,73,side);assert.ok(show(s).windups.find(w=>w.e===e)?.cue);
 step(j,17,side);assert.ok(!show(s).windups.find(w=>w.e===e)?.cue);
 step(j,11,side);assert.equal(e.attack.stage,'live');
 assert.doesNotMatch(deepTask(s),/弹反|等星/);
 step(j,19,side);
 assert.match(deepTask(s),/挥空/);assert.equal(s.p.hp,hp);
 assert.ok(!e.attack.contact&&!show(s).windups.some(q=>q.e===e));
});

test('the red twin-blade burst defeats the same guard and leaves a separately aimed open ring',()=>{
 const j=skyReplay('lunarBlast'),s=j.s,e=s.enemies[0],hp=s.p.hp;
 const w=show(s).windups.find(q=>q.e===e),q=skyContact(s);
 assert.ok(!w.cue&&w.a.red&&w.tip.z>3.6&&w.accents[0].z>3.6);
 close(delta(w.accents[0],tip(e,-e.flank)),0);
 close(q.r,e.attack.reach+s.p.r*.891*.67);
 step(j,19);j.press('guard');step(j,6);
 assert.equal(s.p.hp,hp-21);assert.ok(!skyContact(s));
 assert.match(deepTask(s),/月环/);
 const z=s.fight.strokes.find(z=>z.kind==='moon');
 assert.ok(Math.abs(wrap(z.a-e.attack.a))>.7);
 const band=floor(s).find(r=>r.fill&&r.pts.length===130);
 close(wrap(direction(z,band.pts[0])-z.a),z.gap);
 close(wrap(direction(z,band.pts[64])-z.a),-z.gap);
 assert.ok(!touched(z,ahead(z,z.a,z.r),s.p.r*.226));
 assert.ok(touched(z,ahead(z,z.a+z.gap+.001,z.r),s.p.r*.226));
});

test('an archived double shadow keeps the second beat sparse while the spent first beat recedes',old,()=>{
 const j=skyReplay('oldDouble',89),s=j.s,hp=s.p.hp,marks=s.fight.strokes;
 const fore=lunarFront('Umbra',marks),next=marks.find(z=>z!==fore);
 const shadows=()=>floor(s).filter(r=>r.fill&&r.pts.length===74);
 const one=shadows();
 assert.equal(one.length,1);close(dist(one[0].pts[0],fore),0);
 close(dist(one[0].pts[1],fore),fore.r+s.p.r*.226);
 close(wrap(direction(fore,one[0].pts[1])-fore.a),-fore.reach);
 assert.match(deepTask(s),/再闪/);
 step(j,17);assert.match(deepTask(s),/迎着月影/);
 j.press('guard');step(j,15);
 assert.equal(s.p.hp,hp-21);assert.ok(fore.hit&&!next.hit);
 assert.equal(lunarFront(s.id,s.fight.strokes),fore);assert.equal(shadows().length,0);
 step(j,69);
 assert.equal(lunarFront(s.id,s.fight.strokes),next);
 assert.equal(shadows().length,1);
 const q=skyContact(s);
 close(dist(q.start,q.end),2.48);
 assert.ok(!onSkyPath(s));assert.doesNotMatch(deepTask(s),/横闪/);
 step(j,27);assert.equal(s.p.hp,hp-21);
 assert.ok(!skyContact(s)&&validCheckpoint(checkpoint(s)));
});

test('a perfect field dodge does not retire an independently aimed red rush or advertise a chase',old,()=>{
 const j=skyReplay('oldDouble',106),s=j.s,hp=s.p.hp,ev=s.stats.evades;
 j.press('dash',s.fight.strokes[0].a+PI*.5,'look');step(j,15);
 assert.equal(s.stats.evades,ev+1);assert.equal(s.p.hp,hp);
 assert.ok(s.fight.verse.lift);assert.doesNotMatch(deepTask(s),/追击/);
 step(j,58);assert.ok(onSkyPath(s));assert.match(deepTask(s),/横闪/);
 step(j,102);assert.equal(s.p.hp,hp-25);
 const t=skyReplay('oldDouble');
 step(t,61,held(-PI/4));t.press('dash');step(t,108,held(-PI/4));
 step(t,90,held(PI*.75));step(t,126);
 assert.equal(t.s.p.hp,hp);assert.ok(validCheckpoint(checkpoint(t.s)));
});

test('the second-act prow closes before hurt, clears after contact and leaves the pending tide dodgeable',()=>{
 const j=skyReplay('EclipseTurn',305),s=j.s,e=s.enemies[0],hp=s.p.hp;
 const span=()=>{show(s);return dist(tip(e,1),tip(e,-1));};
 assert.ok(span()>4&&onSkyPath(s));
 const q=skyContact(s);
 close(q.r,e.attack.width+s.p.r*.891);
 step(j,39);assert.ok(span()<1.16&&skyContact(s).start===e);
 step(j,37);assert.equal(s.p.hp,hp-25);assert.ok(!skyContact(s));
 step(j,56);assert.match(deepTask(s),/再闪/);
 step(j,27);assert.match(deepTask(s),/迎着月影/);
 const ev=s.stats.evades;
 j.press('dash',s.fight.strokes[0].a+PI*.5,'look');step(j,17);
 assert.equal(s.stats.evades,ev+1);assert.equal(s.p.hp,hp-25);
 assert.equal(skyReplay('EclipseTurn',481).s.p.hp,hp-25-21);
});

test('the two rotating gaps and the advancing side of the shaft stay on the abandoned station',()=>{
 const j=skyReplay('Epicycle-world',252),s=j.s,e=s.enemies[0],hp=s.p.hp;
 const z=s.fight.strokes,rings=z.filter(q=>q.kind==='celestial'),rod=z.find(q=>q.kind==='meridian');
 const pad=s.p.r*.226;
 assert.ok(dist(e,rod)>7&&rings.length===2&&rings[0].spin*rings[1].spin<0);
 assert.ok(s.fight.verse.lift);assert.match(deepTask(s),/扫杆/);
 for(const reduced of [true,false]){
  const rows=floor(s,reduced);
  for(const ring of rings){
   const angle=penAngle(ring),half=ring.reach+pad;
   const track=rows.find(r=>r.fill&&r.pts.length===130&&Math.abs(dist(ring,r.pts[0])-ring.r-half)<.0001);
   close(dist(ring,rod),0);close(dist(ring,track.pts.at(-1)),ring.r-half);
   close(wrap(direction(ring,track.pts[0])-angle),ring.gap);
   close(wrap(direction(ring,track.pts[64])-angle),-ring.gap);
   assert.ok(!touched(ring,ahead(ring,angle,ring.r),pad));
   assert.ok(touched(ring,ahead(ring,angle+ring.gap+.001,ring.r),pad));
   const fins=rows.filter(r=>!r.fill&&r.pts.length===3&&Math.abs(dist(ring,r.pts[1])-ring.r)<.0001);
   assert.equal(fins.length,3);
   for(const {pts:[tail,point]} of fins)
    assert.ok(wrap(direction(ring,point)-direction(ring,tail))*ring.spin>0);
  }
  const lane=rows.find(r=>r.fill&&r.pts.length===4);
  const point=(u,v)=>ahead(ahead(rod,penAngle(rod),u),penAngle(rod)+PI*.5,v);
  close(dist(lane.pts[0],point(-pad,-rod.r-pad)),0);
  close(dist(lane.pts[2],point(rod.reach+pad,rod.r+pad)),0);
  const tooth=rows.find(r=>r.pts.length===3&&!r.fill&&dist(r.pts[1],rod)<2);
  assert.ok(wrap(direction(rod,tooth.pts[1])-penAngle(rod))*rod.spin>0);
 }
 step(j,7);assert.equal(s.p.hp,hp-17);assert.ok(rod.hit);
 assert.doesNotMatch(deepTask(s),/追击|扫杆/);
 assert.ok(!floor(s).some(r=>r.fill&&r.pts.length===4));
 step(j,91);assert.equal(s.p.hp,hp-17-18);
 assert.equal(floor(s).filter(r=>r.fill&&r.pts.length===130).length,1);
 const safe=skyReplay('Epicycle-world',154,held(PI*.75));
 step(safe,277);assert.equal(safe.s.p.hp,hp);
});

test('a short walk leads the pilot into a guardable charge while his rings are still dangerous',()=>{
 for(const guard of [true,false]){
  const j=skyReplay('Epicycle-world',100,{x:1,y:0}),s=j.s,e=s.enemies[0],hp=s.p.hp,guards=s.stats.guards;
  step(j,192);
  const q=skyContact(s);
  assert.ok(onSkyPath(s)&&!e.attack.cue);
  close(dist(q.start,q.end),9.92);
  step(j,26);
  assert.ok(e.attack.cue);assert.match(deepTask(s),/弹反/);
  step(j,14);
  const w=show(s).windups.find(v=>v.e===e),ray=skyContact(s);
  assert.ok(w.cue&&e.attack.stage==='live');
  close(delta(w.tip,tip(e)),0);assert.ok(Math.abs(wrap(direction(e,w.tip)-e.attack.a))<.09);
  assert.ok(dist(q.start,e)>1.56);
  const edge=floor(s).find(r=>r.pts.length===31);
  for(const p of edge.pts)close(lineDist(p,ray.start,ray.end),ray.r);
  if(guard)j.press('guard');
  step(j,11);
  assert.equal(s.p.hp,guard?hp:hp-19);
  assert.equal(s.stats.guards,guards+(guard?1:0));
  assert.ok(!skyContact(s)&&!show(s).windups.some(v=>v.e===e));
  assert.match(deepTask(s),/环/);assert.doesNotMatch(deepTask(s),/追击/);
  if(guard){
   step(j,35);show(s);
   const orbit=named('OrreryOrbit').rotation,turn=orbit.z*e.flank;
   assert.ok(e.stagger>0&&turn>0);
   step(j,27);show(s);
   assert.ok(orbit.z*e.flank>1&&orbit.z*e.flank>turn+.46);
  }
 }
});

test('the main falling star tracks, then leaves a fixed footprint that can be walked out of',()=>{
 const j=skyReplay('comet2'),s=j.s,e=s.enemies[0],hp=s.p.hp;
 const stars=s.fight.strokes.filter(q=>q.kind==='comet');
 assert.equal(stars.length,3);close(stars[1].wind-stars[0].wind,.211);
 assert.ok(!skyContact(s).a.locked);
 step(j,32);assert.ok(!floor(s).some(r=>r.pts.length===57));
 step(j,13);
 const target=skyContact(s),center={...target.center};
 assert.ok(target.a.locked&&target.a.red);
 const high=show(s).windups.find(v=>v.e===e);
 assert.ok(high.tip.z>3.7&&high.accents[0].z>3.7);
 step(j,83,{x:0,y:-1});
 assert.ok(dist(s.p,center)>target.r+.88);
 assert.match(deepTask(s),/已出大圈/);
 for(const reduced of [true,false]){
  const rows=floor(s,reduced);
  const rim=rows.find(r=>r.pts.length===57);
  for(const p of rim.pts)close(dist(center,p),target.r);
  const circles=rows.filter(r=>r.fill&&r.pts.length===45);
  assert.equal(circles.length,3);
  for(const z of stars)
   assert.ok(circles.some(r=>r.pts.every(p=>Math.abs(dist(z,p)-z.r-s.p.r*.226)<.0001)));
  assert.equal(rows.filter(r=>r.fill&&r.pts.length===8).length,4);
 }
 step(j,89);assert.equal(s.p.hp,hp);assert.ok(!skyContact(s));
 const failed=skyReplay('comet2',175).s;
 assert.equal(failed.p.hp,hp-22);assert.match(deepTask(failed),/伴星/);
 show(failed);assert.ok(bounds('OrreryBody').bottom>=0&&tip(failed.enemies[0]).z<1.56);
 const wrong=skyReplay('comet2',45);
 step(wrong,83,{x:-1,y:0});step(wrong,36);
 assert.equal(wrong.s.p.hp,hp-13);assert.ok(wrong.s.fight.strokes.some(z=>z.kind==='comet'&&z.hit));
});

test('cancelling the main star erases only that mark, and leaves all three independent falls',()=>{
 const j=skyReplay('skyFall'),s=j.s;
 assert.ok(skyContact(s)?.center);step(j,9);
 assert.ok(!s.enemies[0].attack&&!skyContact(s));
 assert.ok(!show(s).windups.length);assert.match(deepTask(s),/伴星/);
 const counts=()=>floor(s).filter(r=>r.fill&&r.pts.length===45).length;
 assert.equal(counts(),3);assert.ok(!floor(s).some(r=>r.pts.length===57));
 step(j,57);assert.equal(counts(),2);
 assert.ok(validCheckpoint(checkpoint(s)));
});

test('the mooring arm changes sides, with the rope envelope just one walking frame across the harm boundary',()=>{
 for(const side of [-1,1])for(const walk of [18,19]){
  const j=skyReplay(side>0?'east':'west',94),s=j.s,e=s.enemies[0],hp=s.p.hp;
  const z=s.fight.strokes.find(z=>z.kind==='mooringCast'),pad=s.p.r*.226;
  assert.equal(z.orreryPort,(side+1)/2);assert.ok(!e.attack);
  show(s,true,390/844);
  const low=tip(e,-side);
  assert.ok(Math.abs(wrap(direction(e,low)-direction(e,z)))<.16);
  assert.ok(tip(e,side).z-low.z>1.74);
  step(j,walk,held(z.a-side*PI*.5));step(j,97-walk);
  show(s);
  assert.ok(tip(e,-side).z-low.z>1.15);
  const distToAxis=q=>lineDist(q,z,ahead(z,z.a,z.reach));
  assert.ok(distToAxis(s.p)>z.r,'the former unpadded edge misses both positions');
  assert.equal(touched(z,s.p,pad),walk===18);
  for(const reduced of [false,true]){
   const lane=floor(s,reduced).find(r=>r.fill&&r.pts.length===4);
   const start=ahead(z,z.a,-pad),end=ahead(z,z.a,z.reach+pad);
   for(const p of lane.pts)close(lineDist(p,start,end),z.r+pad);
   close(dist(lane.pts[0],lane.pts[1]),z.reach+2*pad);
  }
  assert.equal(s.p.hp,hp);j.step({});
  assert.equal(s.p.hp,hp-(walk===18?19:0));assert.equal(z.hit,walk===18);
  assert.equal(floor(s).some(r=>r.fill&&r.pts.length===4),walk===19);
  if(walk===19)assert.match(deepTask(s),/绷紧/);
  // Hit-stop leaves the spent rope in the pool for nine extra ticks.
  // Stop at release, before the next independent fan starts to wind up.
  for(let i=0;i<50&&s.fight.strokes.includes(z);i++)j.step({});
  show(s);
  assert.ok(!s.fight.strokes.some(z=>z.kind==='mooringCast'));
  assert.ok(!e.attack);
  close(named('OrreryOrbit').rotation.z,0);
 }
});

test('the closing brass iris reads as two hands, preserves the true shadow, and never advertises seven shots',()=>{
 for(const exit of [null,'shadow','outer']){
  const j=skyReplay('iris'),s=j.s,e=s.enemies[0],hp=s.p.hp;
  const z=s.fight.strokes.find(z=>z.kind==='skyShutter'),plan=shutterPlan(s,e,s.p);
  const walk=n=>{
   for(let i=0;i<n;i++){
    const to=exit&&plan[exit];
    j.step(to&&dist(to,s.p)>.19?held(direction(s.p,to)):{});
   }
  };
  walk(82);show(s);
  assert.ok(e.attack.verbBeat===z.verbBeat&&!skyContact(s));
  assert.ok(dist(tip(e,1),tip(e,-1))<.73);
  const silhouette=floor(s).find(r=>r.fill&&r.pts.length>=64);
  for(const p of silhouette.pts){
   const a=direction(z,p),d=dist(z,p);
   assert.ok(shutterHit(z,ahead(z,a,d*.997)));
   assert.ok(!shutterHit(z,ahead(z,a,d*1.003)));
  }
  walk(51);
  assert.equal(s.p.hp,hp);assert.ok(!z.verbThrown);
  assert.match(deepTask(s),exit==='shadow'?/守住器影/:exit?/圈外/:/铜盘将亮/);
  walk(1);
  assert.equal(s.shots.length,0);assert.ok(z.verbThrown);
  assert.equal(s.p.hp,hp-(exit?0:16));
  assert.equal(floor(s).some(r=>r.fill&&r.pts.length>=64),!!exit);
  if(exit)assert.match(deepTask(s),/铜光未散/);
  else assert.doesNotMatch(deepTask(s),/星沙|铜盘将亮/);
 }
});

test('seven projected directions match actual fire, with four disappearing against the western plate and none in clear water',()=>{
 for(const blocked of [false,true]){
  const j=skyReplay(blocked?'west':'east',425),s=j.s,e=s.enemies[0];
  if(blocked)step(j,461,{x:1,y:0});
  show(s);
  const q=skyContact(s);
  assert.ok(q.fan&&q.a.locked&&!q.a.verbBeat);
  assert.match(deepTask(s),/星沙/);
  assert.ok(Math.abs(named('OrreryOrbit').rotation.x)>.45);
  const rays=floor(s).filter(r=>r.pts.length===2&&r.width===2.6);
  assert.equal(rays.length,7);
  const o={x:e.x,y:e.y};
  step(j,blocked?15:9,{x:1,y:0});
  assert.equal(s.shots.length,7);assert.ok(!skyContact(s));
  const survivors=[];
  for(let k=0;k<7;k++){
   const [a,b]=rays[k].pts,shot=s.shots[k],spawn={...ahead(o,shot.a,e.r*.591),r:shot.r};
   close(wrap(direction(a,b)-shot.a),0);
   assert.ok(!shotBlocked(areas.Epicycle,spawn,b));
   if(blocked&&k>=3){
    assert.ok(dist(o,b)<1.5);
    assert.ok(shotBlocked(areas.Epicycle,spawn,ahead(b,shot.a,.01)));
   }else{
    assert.ok(dist(o,a)>3&&dist(o,b)>5);survivors.push(shot.id);
   }
  }
  step(j,12,{x:1,y:0});
  assert.deepEqual(s.shots.map(q=>q.id),survivors);
 }
});

test('fresh and restored sky fights suppress only the obsolete room banner while a live caption exists',()=>{
 for(const key of ['cornerMoon','skyChord']){
  const s=skyReplay(key).s,prior=structuredClone(s.toast);
  assert.ok(prior.msg&&prior.msg!==deepTask(s));
  assert.equal(displayedNotice(s),null);assert.deepEqual(s.toast,prior);
  for(const patch of [{fight:null},{cut:{t:.3}},{enemies:[]},{death:true}]){
   assert.equal(displayedNotice({...s,...patch}),s.toast);
  }
  const timely={...s.toast,msg:'刀意还差 6 · 命中或弹反积攒'};
  assert.equal(displayedNotice({...s,toast:timely}),timely);
  assert.ok(validCheckpoint(checkpoint(s)));
 }
});

test('two spent dodges do not produce an impossible dodge prompt on the last old shadow tick',old,()=>{
 const j=skyReplay('oldDouble',18),s=j.s,z=s.fight.strokes[0],hp=s.p.hp;
 j.press('dash',z.a,'look');step(j,47);j.press('dash',z.a,'look');step(j,53);
 assert.equal(s.p.steps,0);assert.ok(touched(z,s.p,s.p.r*.226)&&z.wind-z.t<.02);
 assert.doesNotMatch(deepTask(s),/闪/);
 step(j,3);assert.equal(s.p.hp,hp-21);
});

test('the archived moon turn retains the protected silhouette, unclipped leap and reduced pose between pooled attacks',old,()=>{
 const s=skyReplay('oldTurn',66).s,e=s.enemies[0],before=structuredClone(s);
 assert.ok(e.phaseTime>0&&e.leap>e.phaseTime&&!e.attack);
 const pose=reduced=>{
  assert.ok(!show(s,reduced).windups.some(w=>w.e===e));
  assert.ok(!skyContact(s));
  return [tip(e,1),tip(e,-1)];
 };
 const base=pose(false),quiet=pose(true);
 assert.ok(delta(base[0],quiet[0])>.62);
 show(skyReplay('lunarBlast',26).s);
 assert.deepEqual(pose(false),base);assert.deepEqual(s,before);
 assert.ok(validCheckpoint(checkpoint(s)));
});
