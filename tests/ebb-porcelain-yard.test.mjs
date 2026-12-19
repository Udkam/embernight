import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,inside,tideLand,dist} from '../src/game/land.js';
import {deepTask,deepSignal,deepGuide} from '../src/game/ebb/passage.js';
import {crossings,keyhole,crossWays} from '../src/game/ebb/delta.js';
import {walkLine} from '../src/game/street-route.js';
import {surveyFoot,oldBanks,oldDecks,lots,within,onLand} from '../src/game/terrain.js';
import {porcelainYard,settlingVats,clayTread,slipDepth,coolingRise} from '../src/game/ebb/porcelain-yard.js';
import {kilnDraftGate,draftDoor} from '../src/game/ebb/kiln-spine.js';
import {coldSignal,coldNote} from '../src/game/ebb/kiln-way.js';
import {kilnSupport} from '../src/game/tide/ground.js';
import {kilnPlaces} from '../src/game/ebb/kiln-trace.js';

const save=s=>{const cp=checkpoint(s);assert.ok(validCheckpoint(cp),[s.id,s.p.x,s.p.y,s.p.floor]);return cp;};
const stops=new Map();
function from(stop,sideTrip){
 if(!stops.has(stop)&&typeof stop==='string'){
  const game=passage({seed:214,order:[2],slots:[0,1,2,3,4,5],collect:false,counterplay:true,finish:false,stop});
  stops.set(stop,save(game.j.s));
 }
 return passage({fromCheckpoint:stops.get(stop)||stop,collect:false,finish:false,sideTrip});
}
function follow(v,rows){
 return rows.map(([x,y])=>{
  v.walk({x,y},.118);
  assert.ok(dist({x,y},v.s.p)<.124,[x,y]);
  assert.ok(!v.s.fight&&!v.s.cut&&!v.s.panel);
  return save(v.s);
 });
}
const tread=[[373.01,15.8],[373.12,19.37],[373.71,24.91],[373.18,27.81],[371.88,30.49],[372.42,35.73],[372.42,39.6]];
const behind=[[364.63,15.06],[364.78,9.69],[366.41,6.92],[372.31,5.15],[378.33,6.48],[380.57,9.68],[380.17,15.04]];
const wheel=[[419.35,46.75],[423.46,46.09],[426.38,49.62],[429.64,54.62],[424.85,54.99],[418.96,55.07]];
const down=[[413.71,52.78],[408.21,50.21],[403.61,46.52],[399.44,44.33],[395.55,46.52]];
const rake=[[395.31,47.91],[395.22,49.93],[395.37,53.33],[395.82,56.67],[398.85,59.87],[399.42,63.57],[399.42,67.57]];
const yard=lots.filter(q=>q.zone===porcelainYard);

test('the old six dry decks keep both shoulders; water and ceramic foundations have no walk support',()=>{
 assert.ok(yard.length>=3);
 for(const id of porcelainYard.rooms)assert.ok(oldBanks.has(id));
 for(const slug of porcelainYard.lanes){
  assert.ok(oldDecks.has(slug));
  const {width,points}=crossings[slug];
  for(let j=1;j<points.length;j++){
   const [x,y]=points[j-1],dx=points[j][0]-x,dy=points[j][1]-y;
   for(let k=0;k<=128;k++)for(const side of [-1,0,1]){
    const t=side*(width*.5-.024)/Math.hypot(dx,dy);
    const p={x:x+dx*k/128-dy*t,y:y+dy*k/128+dx*t};
    assert.ok(surveyFoot(p,.01,0,0)||porcelainYard.rooms.some(id=>inside(areas[id],p,.01)),
     'old foot missing at '+[slug,p.x,p.y]);
   }
  }
 }
 for(const ring of [...settlingVats,...yard.flatMap(q=>q.blocks)]){
  const xs=ring.map(p=>p[0]),ys=ring.map(p=>p[1]);let samples=0;
  for(let x=Math.min(...xs);x<Math.max(...xs);x+=.38)for(let y=Math.min(...ys);y<Math.max(...ys);y+=.36){
   if(!onLand(x,y,ring))continue;
   const p={x,y,openRoutes:kilnDraftGate};
   assert.ok(!surveyFoot(p,.033,null));
   assert.ok(!tideLand.support({x,y},.377,p),[x,y]);samples++;
  }
  assert.ok(samples>31);
 }
 for(const id of ['BiscuitToFlue','FlueToVitrify','FritToFlue','TintToSpin','ShardgateToTeaBarges','VitrifyToTeaBarges'])
  assert.ok(!oldDecks.has(id));
});

test('the lower mud tread saves in both directions, retains a distant pin and leads behind the mixing pan',()=>{
 let middle,back;
 from('Biscuit-won',v=>{
  const before=save(v.s);
  const trail=follow(v,tread.toReversed());middle=trail[3];
  for(const {state:s} of trail){
   const {x,y,floor}=s.p;
   assert.ok(Math.abs(floor-(onLand(x,y,clayTread)?slipDepth(y):0))<.001);
  }
  assert.equal(middle.state.p.floor,-.718);
  assert.match(deepTask(middle.state),/泥脊.*拉坯房/);
  back=follow(v,behind)[3];
  assert.equal(v.s.id,'Spin');
  assert.equal(before.state.stats.fights,v.s.stats.fights);
  assert.equal(before.state.cash,v.s.cash);
  assert.equal(before.state.p.openRoutes,v.s.p.openRoutes);
  assert.equal(keyhole(v.s,'Vitrify'),'先取牛尾炉的钥');
 });
 for(const pin of ['Silt','Spin','Biscuit','Flue','Vitrify','Sounding']){
  const s=structuredClone(middle.state);s.pin=pin;
  const g=deepGuide(s);
  assert.equal(g?.goal,pin,pin);assert.ok(walkLine(s.p,g.line));
  assert.equal(s.pin,pin);
 }
 from(middle,v=>{follow(v,tread.slice(4));assert.equal(v.s.id,'Biscuit');});
 from(back,v=>{follow(v,behind.slice(0,3).toReversed());assert.equal(v.s.id,'Silt');});
});

test('the kiln-back loop connects the ox court to both ends of its throat without stepping on its foundation',()=>{
 const loop=[[416.7,30],[404.34,27],[404.28,23.46],[405.61,17.67],[410.91,12.89],
  [415.44,11.74],[418.83,11.27],[425.8,12.31],[431.93,16.47],[431.93,23.73],[429.25,28.43]];
 from('Flue-won',v=>{
  const before=save(v.s);
  const route=follow(v,loop);
  assert.equal(v.s.id,'Flue');
  assert.match(deepTask(route[6].state),/窑背/);
  const g=deepGuide(route[6].state);
  assert.ok(g?.line?.length&&walkLine(route[6].state.p,g.line));
  assert.equal(v.s.stats.fights,before.state.stats.fights);
  assert.equal(v.s.p.openRoutes,before.state.p.openRoutes);
 });
});

test('under each recessed lip the guide leaves by the front and the kiln shard is still the only pickup',()=>{
 const title=state=>surveyFoot(state.p,.03)?.sign?.(state.p.x,state.p.y);
 let mouth;
 from('Flue-won',v=>{
  const here=follow(v,[[416.7,30],[420.6,27],[421.1,23.7],[421.11,20.73]]);
  mouth=here.at(-1);
  assert.equal(title(mouth.state),'牛尾炉口');
  for(const {state:s} of here){
   assert.match(deepTask(s),/半只碗/);
   const g=deepGuide(s);
   assert.ok(g.line&&walkLine(s.p,g.line));
   assert.ok(dist(g.line.at(-1),kilnPlaces.grate)<.01);
  }
  assert.ok(deepGuide(v.s).pos.y>v.s.p.y);
  assert.equal(deepSignal(v.s),null);
  const s=structuredClone(v.s);s.pin='Spin';
  const pin=deepGuide(s);assert.equal(pin.goal,'Spin');
  assert.ok(walkLine(s.p,pin.line)&&pin.pos.y>s.p.y);
 });
 from(mouth,v=>{
  v.walk(kilnPlaces.grate,.49);
  assert.equal(deepSignal(v.s)?.id,'kilnShard');
  v.command('interact');
  assert.equal(v.s.tide.arc.kilnTrace,'carried');
  const {state:s}=follow(v,[[421.11,20.73]])[0];
  assert.doesNotMatch(deepTask(s),/拾起半只碗|窑背/);
 });
 from('Biscuit-won',v=>{
  follow(v,[[373.01,15.8],[372.4,12.48],[372.31,11.44]]);
  const {s}=v,guide=deepGuide(s);
  assert.equal(title(s),'磨盘下');
  assert.match(deepTask(s),/磨盘下往南/);
  assert.ok(guide.pos.y>s.p.y&&walkLine(s.p,guide.line));
  assert.equal(guide.to,'Biscuit');
 });
});

test('the closed shutter leaves the cold bowl reachable and sends a reader to the crown, not down the water cut',()=>{
 from('Flue-won',v=>{
  follow(v,[[412.2,39.14],[401.9,40.36],[399.5,40.65],[399.44,44.33],[395.53,46.11],[395.31,47.91]]);
  const {s}=v;
  assert.equal(deepSignal(s)?.id,'coldEarBowl');
  assert.match(deepTask(s),/歪耳碗/);
  v.command('interact');v.wait(102);v.menu('resume');v.wait(61);
  assert.equal(s.tide.arc.coldEarBowl,true);
  assert.match(deepTask(s),/闸还关着.*登窑脊/);
  const g=deepGuide(s);assert.equal(g.to,'Flue');
  assert.ok(walkLine(s.p,g.line));
  for(const q of g.line)assert.ok(q.y<48.38);
  assert.equal(s.p.openRoutes&kilnDraftGate,0);
  save(s);
 });
});

test('both narrow ends of the repair mould lead out, including the walk behind the jaws and a distant map pin',()=>{
 from('Vitrify-won',v=>{
  const before=save(v.s);
  const rows=follow(v,[[414,78.65],[420.47,76.16],[418.29,72.11],[418.29,69.17],
   [412.61,69.15],[412.91,65.38],[417.51,63.22],[421.68,63.14],[424.66,64.98],[424.81,69.67],[420.3,72.06]]);
  for(const k of [3,6,7,8]){
   const s=rows[k].state;
   assert.equal(deepSignal(s),null);
   for(const pin of ['Shardgate','Vitrify','Sounding']){
    const next={...s,pin},g=deepGuide(next);
    assert.equal(g?.goal,pin);assert.ok(walkLine(s.p,g.line));
   }
  }
  assert.equal(v.s.stats.fights,before.state.stats.fights);
  assert.equal(v.s.p.openRoutes,before.state.p.openRoutes);
 });
});

test('the old wheel physically opens the unloading incline; the far-side return can turn the same bowl exactly once for pay',()=>{
 let midway,fromSouth;
 from('Flue-won',v=>{
  const {s}=v,[x,y]=rake[2],floor=coolingRise(y,x),body={x,y,floor,r:s.p.r};
  assert.ok(!tideLand.support({x,y},s.p.r,body));
  assert.equal(surveyFoot(body,.02),null);
  const before=save(s);
  const top=follow(v,wheel);
  for(const {state:q} of top.slice(3)){
   assert.match(deepTask(q),/转轮|泄压轮/);
   assert.equal(deepGuide(q)?.label,'窑尾泄压轮');
   assert.ok(walkLine(q.p,deepGuide(q).line));
   const pin={...q,pin:'Vitrify'};
   assert.equal(deepGuide(pin)?.goal,'Vitrify');
   assert.doesNotMatch(deepTask(pin),/转轮|泄压轮/);
  }
  assert.equal(deepSignal(s)?.id,'kilnDraft');
  v.command('interact');v.wait(37);
  assert.equal(crossWays(s)&kilnDraftGate,0);
  assert.match(deepTask(s),/稍等再下窑坡/);
  assert.equal(surveyFoot(body,.02,floor,crossWays(s)),null);
  save(s);v.wait(94);
  assert.ok(crossWays(s)&kilnDraftGate);
  assert.ok(surveyFoot(body,.02,floor,crossWays(s)));
  const vent=follow(v,down);
  for(const {state:q} of vent.slice(0,-1)){
   assert.match(deepTask(q),/下冷窑/);assert.ok(walkLine(q.p,deepGuide(q).line));
  }
  const path=follow(v,rake);midway=path[2];
  assert.equal(s.id,'Shardgate');
  assert.match(deepTask(midway.state),/退火坡.*金缮阶/);
  for(const {state:q} of path.slice(1,5)){
   assert.ok(Math.abs(q.p.floor-coolingRise(q.p.y,q.p.x))<.002);
   const guide=deepGuide(q);
   assert.equal(guide?.to,'Shardgate');assert.ok(walkLine(q.p,guide.line));
  }
  const back=follow(v,rake.toReversed());
  fromSouth=back.at(-1);
  assert.match(deepTask(back[1].state),/退火坡.*冷窑/);
  assert.equal(deepSignal(s)?.id,'coldEarBowl');
  assert.equal(s.cash,before.state.cash);
  assert.equal(s.stats.fights,before.state.stats.fights);
 });
 from(midway,v=>{follow(v,rake.slice(3));assert.equal(v.s.id,'Shardgate');});
 from(fromSouth,v=>{
  const {s}=v,start=s.cash;
  assert.equal(s.id,'Shardgate');assert.match(deepTask(s),/翻看歪耳碗/);
  assert.equal(coldSignal({...s,tide:{arc:{}}}),null);
  for(let j=0;j<2;j++){
   v.command('interact');v.wait(102);
   assert.equal(s.panel?.title,coldNote.title);
   assert.equal(s.cash,start+coldNote.loot);
   v.menu('resume');v.wait(61);
   assert.equal(deepSignal(s)?.action,'再看碗底');
   save(s);
  }
  const returnTrip=follow(v,down.toReversed());
  for(const {state:q} of returnTrip.slice(1)){
   assert.match(deepTask(q),/去流釉庭/);assert.ok(walkLine(q.p,deepGuide(q).line));
  }
 });
 const forged=structuredClone(midway.state);delete forged.tide.arc.kilnDraftAt;
 assert.equal(validCheckpoint(checkpoint(forged)),false);
 assert.equal(surveyFoot(draftDoor,.02,draftDoor.h,kilnDraftGate),null);
});

test('where the new incline joins the cold yard, even a sidestep remains inside the old save-height tolerance',()=>{
 const lip=yard.find(lot=>lot.gate===kilnDraftGate);
 let checked=0;
 for(let x=394.4;x<396.16;x+=.04)for(let y=47.06;y<49.31;y+=.047){
  if(!within(lip,x,y,.02))continue;
  const legacy=kilnSupport({x,y},.02,null);if(!legacy)continue;
  assert.ok(Math.abs(legacy.floor-coolingRise(y,x))<.02,[x,y]);checked++;
 }
 assert.ok(checked>1000);
});
