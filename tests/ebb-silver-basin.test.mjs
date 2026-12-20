import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../src/vendor/three.min.js';
import {areas,dist,direction,ahead,clamp,wrap,inside} from '../src/game/land.js';
import {shotBlocked} from '../src/game/contact.js';
import {crossings,finished,islands} from '../src/game/ebb/delta.js';
import {ebbEstuarySurface as sea} from '../src/game/ebb/depth.js';
import {buildSilverCrest} from '../src/game/ebb/silver-basin-path.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {reflectedWalker,reflection} from '../src/game/ebb/silver-basin-glaze.js';
import {silverBasinFrame} from '../src/game/ebb/silver-basin-frame.js';
import {basinMark,silverTurn} from '../src/game/ebb/silver-basin-sight.js';
import {strokeLayer} from '../src/game/ebb/brush.js';
import {touched} from '../src/game/ebb/paint.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {arcadeReplay,playArcade} from './ebb-arcade-replay.mjs';
import {basinReplay,basinTape} from './ebb-silver-basin-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

const o=islands.Moonpool,{show,named,bounds,point}=await actorStage();
const step=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
const eps=(a,b,d=1e-6)=>assert.ok(Math.abs(a-b)<d,a+' vs '+b);
const restore=s=>{const cp=checkpoint(s);assert.ok(validCheckpoint(cp));return replayTheater(cp);};
const location=([x,y])=>({x,y});
const water=()=>named('SilverWashingBed').material.uniforms;
const live=(s,kind)=>s.fight.strokes.find(z=>basinMark(s,z)===kind);

// Use the real canvas layer, substituting an identity projection only so
// the outline can be compared with the simulation in world coordinates.
function paper(s,reduced=false){
 const marks=[],stack=[],noop=()=>{};
 const c=new Proxy({globalAlpha:1,save(){stack.push(this.globalAlpha);},
  restore(){this.globalAlpha=stack.pop();}},{get:(o,k)=>o[k]??noop});
 const draw=new Proxy({c,group:f=>f(),shape:(points,fill,line)=>marks.push({points,fill,line,alpha:c.globalAlpha})},
  {get:(o,k)=>o[k]??noop});
 strokeLayer(draw,s,{viewport:{scaleX:1},project:(x,y)=>({x,y})},
  {u:1,w:reduced?390:1280,h:reduced?844:720,portrait:reduced},{reduced});
 assert.equal(stack.length,0);
 assert.ok(marks.every(m=>m.points.every(([x,y])=>Number.isFinite(x+y))));
 return marks;
}

test('a first trip from Dust wins the two throwers and leaves over the crest for Arcade',()=>{
 const j=basinReplay('south'),s=j.s;
 assert.equal(s.id,o.id);assert.ok(!s.fight&&!finished(s,o.id));
 show(s);assert.ok(!named('GrindingRubbing')&&!water().silverWater.value.w);
 playArcade(j,basinTape('south','Moonpool-start'));
 assert.equal(s.fight.key,'undertowMoonpool');assert.equal(s.p.hp,102);
 assert.deepEqual(s.enemies.map(e=>e.model),['Lune','Lune','Lens']);
 assert.ok(s.toast.msg.includes('回刃')&&s.toast.msg.includes('月环缺口'));
 playArcade(j,basinTape('Moonpool-start','Moonpool-won'));
 assert.ok(finished(s,o.id)&&!s.fight&&!s.shots.length);
 show(restore(s).s);assert.ok(named('GrindingRubbing'));assert.equal(water().silverWater.value.w,1);
 playArcade(j,basinTape('Moonpool-won','Arcade-start'));
 assert.equal(s.id,'Arcade');assert.equal(s.fight.key,'undertowArcade');
 assert.equal(s.p.hp,110);
});

test('the ridge terminates under the old bank lip and leaves the raised shoulder and ink water clear',()=>{
 const road=crossings.MoonpoolToArcade;
 const distance=(bank,x,y)=>Math.min(...bank.bounds.map(q=>(x-q.x)*q.nx+(y-q.y)*q.ny));
 let west=-Infinity,east=-Infinity,support=0,shoulder=0;
 function at(x,h,y){
  const a=distance(areas.Arcade,x,y),b=distance(areas.Moonpool,x,y);
  const q=gradeProfile(road.observatory,x,y);
  west=Math.max(west,a);east=Math.max(east,b);
  assert.ok(q.edge>-.001,'outside the surveyed width');
  if(a>0||b>0||q.edge<.338)return;
  assert.ok(h>q.floor&&h-q.floor<.031,'tread clips the water or the walk');
  if(q.edge<1&&q.floor>1)shoulder++;
  support++;
 }
 buildSilverCrest({facet(ps,color){
  if(color!=='514e53')return;
  ps.forEach(p=>at(...p));
  for(let i=2;i<ps.length;i++)at(...ps[0].map((q,k)=>(q+ps[i-1][k]+ps[i][k])/3));
 }},road);
 assert.ok(support>1000&&shoulder>10);
 assert.ok(west>.06&&west<.47&&east>.02&&east<.14);
 const names=['lip','rise','crest','fall','neck','table','look'];
 const points=names.map(key=>basinReplay(key).s.p);
 assert.ok(points[2].floor>=1.03&&points[1].floor>0&&points[3].floor>0);
 assert.ok(points[5].x<points[6].x&&points[5].floor===0&&points[6].floor===0);
});

test('the northern cradle, fallen silver and both bridge decks stay out of the old walking surface',()=>{
 const s=basinReplay('north').s;show(s);
 assert.ok(named('MoonpoolMeridian194')&&named('MoonMeridianTread'));
 for(const slug of ['DustToMoonpool','MoonpoolToBlotter']){
  const deck=named('PolishRoad_'+slug),road=crossings[slug];
  assert.ok(deck&&bounds(deck.name).top<0&&bounds(deck.name).bottom<sea);
  const {position:p}=deck.geometry.attributes;
  for(const [x,y] of road.points){
   let reach=Infinity;
   for(let i=0;i<p.count;i++)reach=Math.min(reach,Math.hypot(x-p.getX(i),y-p.getZ(i)));
   assert.ok(reach<road.width*.5);
  }
 }
 const plate=named('CrackedMirror'),m=plate.geometry.attributes.position;
 let chip=0,dipped=0,high=0;
 for(let i=0;i<m.count;i++){
  const x=m.getX(i),y=m.getZ(i),h=m.getY(i);
  if(h>.009)assert.ok(!inside(areas.Moonpool,{x:o.x+x,y:o.y+y},0));
  if(h>4)high++;
  if(x>5&&x<10&&y<-12&&y>-17)h>sea?chip++:dipped++;
 }
 assert.ok(high&&chip&&dipped);
 const rock=named('MirrorQuarry').geometry.attributes.position;
 let shore=0,cliff=0,frame=0;
 for(let i=0;i<rock.count;i++){
  const x=rock.getX(i),z=rock.getZ(i),h=rock.getY(i);
  if(Math.abs(x)<9&&z>11.3&&z<15.2){
   assert.ok(h>sea&&h<.29);shore++;
  }
  if(z<-13&&x<-7&&h>1.32)cliff++;
  if(x>-7.94&&x<3.9&&z<-12.7&&z>-15.71){
   assert.ok(h<-.16,'the bluff cuts through the mirror or its axle');frame++;
  }
 }
 assert.ok(shore>100&&cliff>10&&frame>20);
});

test('the southern bank falls below the tide across the waterfall and tailwater of Sight',()=>{
 show(basinReplay('north').s);
 const mesh=named('MirrorQuarry'),rock=mesh.geometry.attributes.position;
 // At the outlet the facets can span two metres. A dry triangle can
 // bridge the falling water even with all three corners off to the side.
 const at=i=>mesh.geometry.index?.getX(i)??i;
 let wetBank=0;
 for(let i=0;i<(mesh.geometry.index?.count??rock.count);i+=3){
  const ids=[at(i),at(i+1),at(i+2)];
  const x=ids.map(k=>o.x+rock.getX(k)),z=ids.map(k=>o.y+rock.getZ(k));
  const h=Math.max(...ids.map(k=>rock.getY(k)));
  if(x.every(v=>v>266&&v<272)&&z.every(v=>v>-33&&v<-29)&&h>sea)wetBank++;
  if(Math.max(...x)<259.3||Math.min(...x)>263.7||Math.max(...z)<-31||Math.min(...z)>-26.1)continue;
  assert.ok(h<sea,'the wet mill discharges on dry ground at '+h);
 }
 assert.ok(wetBank>0,'the adjacent beach must remain');
});

test('moving off the reflected moon uncovers it, taking the rubbing persists, a rematch keeps the floor dark',()=>{
 const s=basinReplay('reflection').s,away=basinReplay('stepout').s;
 const [x,z,r]=reflection;
 for(const [state,across] of [[s,true],[away,false]]){
  show(state,true);const q=reflectedWalker(o,state),u=water();
  eps(u.silverWater.value.z,0);eps(u.silverWater.value.w,1);
  eps(u.castShadow.value.x,q.x);eps(u.castShadow.value.y,q.z);
  eps(u.castShadow.value.z,Math.cos(state.p.a));
  assert.equal(Math.hypot(q.x+.424-x,q.z+1.728-z)<r,across);
 }
 const note=basinReplay('instrument');
 show(note.s);assert.ok(named('GrindingRubbing'));
 note.press('interact');assert.equal(note.s.panel.type,'talk');note.press('#0');
 const back=restore(note.s).s;show(back);
 assert.ok(back.tide.arc.readings.includes(o.id)&&!named('GrindingRubbing'));
 const j=restore(s);j.press('interact');
 const duel=j.s.panel.items.findIndex(i=>i.key==='encore');assert.ok(duel>=0);
 j.press('#'+duel);assert.equal(j.s.fight.key,'encoreMoonpool');
 show(restore(j.s).s);assert.equal(water().silverWater.value.w,0);assert.ok(!named('GrindingRubbing'));
});

test('the real throwing wrist presents both tips, releases once, and restores untouched arms on reuse',()=>{
 const j=basinReplay('west',164),s=j.s,actor=s.enemies[0];
 const foot=()=>Math.min(bounds('LuneLegL').bottom,bounds('LuneLegR').bottom);
 const before=checkpoint(s).state;show(s);
 const arm=named('LuneArmL'),full=arm.geometry;
 assert.ok(actor.attack?.id==='silverEdge'&&actor.attack.stage==='wind');
 for(const [reduced,phi] of [[false,.766],[true,.941]]){
  const env=show(s,reduced,reduced?390/844:16/9);
  const mark=env.windups.find(q=>q.e.id===actor.id);
  assert.ok(mark&&dist(mark.tip,point('LuneArmL',-.398,.274,.174))<.001);
  const normal=new Vector3(0,0,1).transformDirection(arm.matrixWorld);
  assert.ok(Math.abs(normal.y*Math.sin(phi)+normal.z*Math.cos(phi))>.61);
  const head=point('LuneHead',0,.199,0);
  for(const [x,y] of [[-.03,.43],[-.13,-.44]]){
   const v=point('LuneArmL',x,y,.166);
   assert.ok(Math.hypot(v.x-head.x,(v.y-head.y)*Math.sin(phi)-(v.z-head.z)*Math.cos(phi))>.465);
  }
  assert.ok(foot()>.008&&foot()<.036);
 }
 assert.deepEqual(checkpoint(s).state,before);
 step(j,15);show(s);assert.equal(arm.geometry,full);assert.equal(s.shots.length,0);
 j.step({});show(s);const hand=arm.geometry,q=s.shots[0];
 assert.equal(q.owner,actor.id);assert.ok(q.back&&!q.turned);
 assert.ok(dist(point('LuneArmL',-.218,-.094,.147),q)<.12);
 assert.equal(full.attributes.position,hand.attributes.position);
 assert.ok(hand.index.count>0&&hand.index.count<full.index.count*.5);
 for(const i of hand.index.array)assert.ok(hand.attributes.color.getX(i)<.7);
 show(restore(s).s,true);assert.equal(named('LuneArmL').geometry,hand);
 show(arcadeReplay('Arcade-wave1',145).s);
 assert.equal(named('LuneArmL').geometry,full);
 show(s);assert.equal(named('LuneArmL').geometry,hand);
 const k=basinReplay('close',52);
 for(let i=52;i<=143;i+=7){
  show(k.s);assert.ok(foot()>.008&&foot()<.036,i+' '+foot());
  if(i<84)assert.ok(point('LuneArmL',-.398,.274,.174).z<.85);
  step(k,7);
 }
});

test('a reversal mark coincides with the real apex, never promising a turn through a body or the meridian housing',()=>{
 const j=basinReplay('west',238),s=j.s,[q,other]=s.shots;
 const turn=silverTurn(s,q);assert.ok(turn);
 assert.ok(q.back&&!q.turned&&other.back&&!other.turned);
 assert.equal(silverTurn(s,other),undefined);
 const mark=paper(s).find(m=>m.points.length===19);
 assert.ok(mark&&dist(location(mark.points[9]),turn.point)<1e-5);
 const b=restore(s);step(b,47);
 const x=b.s.shots.find(z=>z.owner===q.owner);
 assert.ok(!x.turned&&dist(x,turn.point)<x.speed/120);
 assert.equal(silverTurn(b.s,b.s.shots[1]),undefined);
 b.step({});assert.ok(x.turned&&x.speed>q.speed);
 assert.equal(silverTurn(b.s,x),undefined);
 assert.ok(!paper(b.s,true).some(m=>m.points.length===19));
 step(b,8);assert.equal(b.s.p.hp,97);
 const wall=basinReplay('wall'),v=wall.s.shots.find(z=>!z.turned&&z.back);
 assert.ok(v&&!shotBlocked(areas.Moonpool,v)&&(.879-v.t)*v.speed<4.91);
 assert.ok(shotBlocked(areas.Moonpool,v,ahead(v,v.a,(.879-v.t)*v.speed)));
 assert.equal(silverTurn(wall.s,v),undefined);
 wall.step({});assert.ok(v.dead&&!v.turned&&shotBlocked(areas.Moonpool,v));
});

test('the canvas for a close cast leaves the true gap empty and includes both collision pads and lane end caps',()=>{
 const j=basinReplay('close',55),s=j.s,pad=s.p.r*.226;
 const z=live(s,'edge'),lane=live(s,'glass');
 assert.ok(z&&lane&&z.t<z.wind&&lane.t>=lane.wind);
 for(const opt of [false,true]){
  const marks=paper(s,opt);
  const halo=marks.find(m=>m.fill&&m.points.length>80),ray=marks.find(m=>m.fill&&m.points.length===4);
  assert.ok(halo&&ray&&ray.alpha>=.72);
  const band=z.reach+pad;
  for(const [i,p] of halo.points.entries()){
   const v=location(p);
   eps(dist(v,z),z.r+(i<halo.points.length/2?band:-band));
   assert.ok(Math.abs(wrap(direction(z,v)-z.a))>=z.gap-.0001);
  }
  for(const k of [-1,1]){
   const edge=z.a+k*z.gap,dir=z.a+Math.PI;
   assert.ok(!touched(z,ahead(z,edge-k*.001,z.r),pad));
   assert.ok(touched(z,ahead(z,edge+k*.001,z.r),pad));
   assert.ok(touched(z,ahead(z,dir,z.r+k*(band-.001)),pad));
   assert.ok(!touched(z,ahead(z,dir,z.r+k*(band+.001)),pad));
  }
  for(const [x,y] of ray.points){
   const a=x-lane.x,b=y-lane.y,u=a*Math.cos(lane.a)+b*Math.sin(lane.a);
   eps(u,u<0?-pad:lane.reach+pad);
   eps(Math.abs(b*Math.cos(lane.a)-a*Math.sin(lane.a)),lane.r+pad);
  }
 }
 step(j,91);assert.ok(z.t>=z.wind&&!z.hit);
 assert.ok(paper(s).find(m=>m.fill&&m.points.length>80).alpha>=.72);
});

test('the same K catches both moon blades but cannot block the red halo, walking diagonally through its gap works',()=>{
 const early=basinReplay('early').s,parry=basinReplay('parry').s;
 assert.equal(early.p.hp,97);assert.equal(early.fight.guards,0);
 assert.equal(parry.p.hp,110);assert.equal(parry.fight.guards,1);
 const deflected=parry.shots.filter(q=>q.ally);
 assert.equal(deflected.length,2);assert.ok(deflected.every(q=>!silverTurn(parry,q)));
 const pass=basinReplay('close',90),z=live(pass.s,'edge');
 let crossing=0;
 for(let i=0;i<80;i++){
  pass.step({x:-1,y:1});
  if(z.t>=z.wind&&z.t<z.life&&Math.abs(dist(z,pass.s.p)-z.r)<z.reach){
   assert.ok(!touched(z,pass.s.p,pass.s.p.r*.226));crossing++;
  }
 }
 assert.ok(crossing>=12&&!z.hit);assert.equal(pass.s.p.hp,83);
 const slip=basinReplay('close',90);step(slip,80,{y:1});
 assert.equal(slip.s.p.hp,71);
 const fail=basinReplay('close',60),v=live(fail.s,'edge');
 step(fail,76,{y:1});fail.press('guard');step(fail,5,{y:1});
 assert.ok(fail.s.p.guard>0&&fail.s.p.hp===83&&!v.hit);
 fail.step({y:1});assert.ok(v.hit&&fail.s.p.hp===71);
 assert.equal(basinMark(fail.s,v),'spent');
 assert.ok(!paper(fail.s).some(m=>m.fill&&m.points.length>80));
});

test('an unanswered pair can kill, retry drops the old blades and keeps the rubbing hidden',()=>{
 const j=basinReplay('west',238),s=j.s;
 show(s);const count=named('LuneArmL').geometry.index.count;
 for(let i=0;i<3800&&!s.panel;i++)j.step({});
 assert.equal(s.panel.type,'retry');assert.ok(!finished(s,o.id));
 const again=s.panel.items.findIndex(q=>q.key==='again');assert.ok(again>=0);
 j.press('#'+again);
 assert.ok(!s.shots.length&&!s.fight.strokes?.length);
 assert.equal(s.p.hp,110);assert.equal(s.fight.key,'undertowMoonpool');
 step(j,101);show(s,true);
 assert.ok(!named('GrindingRubbing')&&named('LuneArmL').geometry.index.count>count);
 assert.ok(validCheckpoint(checkpoint(s)));
});

// Feeding the measured starting pose to the framing correction also
// exercises the common pursuit view with and without a locked opponent.
function pursuit(s,ratio){
 const live=s.enemies.filter(q=>q.hp&&q.targetable!==false),p=s.p;
 const e=live.find(q=>q.id===p.who)||live.slice().sort((a,b)=>dist(a,p)-dist(b,p))[0];
 const portrait=ratio<.928,phi=portrait?.941:.766;
 const span=Math.max(...live.map(q=>Math.max(Math.abs(q.x-p.x),Math.abs(q.y-p.y)*Math.sin(phi)*ratio)));
 const w=(portrait?Math.max(14.942,ratio*19.177):Math.max(22.77,ratio*12.837))+clamp((span-6.453)*.482,0,3.317);
 return {x:p.x+clamp((e.x-p.x)*.206,-2.63,2.63),z:p.y+clamp((e.y-p.y)*.151,-1.943,1.943),w,phi};
}
function boundsAt(s,ratio,home){
 const {x,z,w,phi}=home;
 const offset=z+(ratio<.928?1.853:-.381),low=Math.sin(phi),up=Math.cos(phi),width=w/ratio;
 const side=q=>(q.x-x)/w;
 const high=(q,h)=>((q.y-offset)*low-(h-.675)*up)/width;
 const group=[s.p,...s.enemies.filter(q=>q.hp)];
 return [Math.min(...group.map(side)),Math.max(...group.map(side)),Math.min(...group.map(q=>high(q,2.33))),Math.max(...group.map(q=>high(q,0)))];
}
test('the south and west attacks retain the raised hand, the other thrower and the walkable gap',()=>{
 for(const [name,t] of [['west',164],['west',238],['start',129],['close',132]]){
  const s=basinReplay(name,t).s;
  for(const aspect of [390/844,16/9,21/9]){
   const home=pursuit(s,aspect),framed=silverBasinFrame(s,aspect,home);
   const [left,right,top,low]=boundsAt(s,aspect,framed);
   assert.ok(left>-.418&&right<.418&&top>-.437&&low<.371);
   assert.equal(framed.phi,home.phi);
   assert.equal(silverBasinFrame(s,aspect,home,true),home);
   if(name==='start'&&aspect>1)assert.ok(top>boundsAt(s,aspect,home)[2]+.04);
  }
 }
 for(const key of ['fall','neck','table']){
  const s=basinReplay(key).s,home={x:s.p.x,z:s.p.y,phi:.71,w:26};
  assert.equal(silverBasinFrame(s,16/9,home),home);
 }
 const s=basinReplay('north').s,home={x:s.p.x,z:s.p.y,phi:.58,w:35};
 const frame=silverBasinFrame(s,16/9,home);
 assert.ok(frame.z<s.p.y&&frame.w<home.w);
 assert.equal(silverBasinFrame(s,16/9,home,true).phi,home.phi);
});
