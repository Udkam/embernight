import assert from 'node:assert/strict';
import test from 'node:test';
import {Group} from '../src/vendor/three.min.js';
import {potterWalk,potterCheckpoint,potterClash} from './ebb-potter-house-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {dist} from '../src/game/land.js';
import {chargeReady} from '../src/game/catalog.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {displayedNotice} from '../src/game/hud.js';
import {mountWarmBowls,soupSteps} from '../src/game/ebb/porcelain-crossing.js';
import {mountPocket} from '../src/game/ebb/porcelain-pocket.js';
import {soupInHand,canFerry,courseText} from '../src/game/ebb/ferry.js';
import {deepGuide,deepSignal} from '../src/game/ebb/passage.js';
import {potterView} from '../src/game/ebb/porcelain-view.js';
import {bankPreview,bankReceiver,sightOfBank,bankCache,axleOffer,bankLine,validBank} from '../src/game/ebb/bank-cues.js';
import {bankSights} from '../src/game/ebb/bank-sight.js';

function pieces(build){
 const items={};
 const make=(name,paint)=>{
  const node=items[name]=new Group();
  paint({facet(v){
   for(const xyz of v)assert.ok(xyz.every(Number.isFinite),name);
  }});
  return node;
 };
 return [items,build(make)];
}

test('a cold bowl, a spilt bowl and a full one take different routes through the very same two dishes',()=>{
 const [parts,frame]=pieces(mountWarmBowls),steam=parts.WarmCup;
 const [[x,,y],[u,,v]]=soupSteps(),seen=[];
 let size=0;
 potterWalk((s,m)=>{
  const light=frame(s,s.played,false);
  seen.push(m);
  if(['blue','cold','dry'].includes(m)){
   assert.equal(soupInHand(s),0);assert.ok(steam.visible);
   assert.equal(steam.position.x,x);assert.ok(Math.abs(steam.position.z-y)<.5);
   assert.equal(light.length,0);assert.ok(!canFerry(s,'Shardgate'));
   if(m!=='blue')assert.match(courseText(s),m==='dry'?/洒了汤/:/凉了/);
  }
  if(['steam','full','walk','give'].includes(m)){
   assert.ok(soupInHand(s)>0);
   assert.equal(deepGuide(s),null);
   assert.ok(steam.visible&&Math.abs(steam.position.x-s.p.x)<.5);
   assert.ok(light.length===1&&light[0].x===u&&light[0].y===v);
   assert.match(courseText(s),/金边碗/);
   if(m==='full')size=steam.scale.x;
   if(m==='walk')assert.ok(steam.scale.x<size);
   frame(s,0,true);const y=steam.position.y;
   frame(s,49,true);assert.equal(steam.position.y,y);
  }
  if(['done','doors','high','room','center'].includes(m)){
   assert.ok(canFerry(s,'Shardgate'));assert.equal(steam.visible,false);
   assert.equal(soupInHand(s),0);assert.ok(validCheckpoint(checkpoint(s)));
  }
  if(m==='center')assert.equal(s.id,'Spin');
 });
 assert.deepEqual(seen.slice(-12),['fall','back','sluice','behind','flume','high','rim','edge','shed','wall','room','center']);
});

test('the high crossing looks over the mill and returns to a still frame under reduced motion',()=>{
 const home={x:372,z:7,phi:.754,theta:0,w:26},s={id:'Silt',p:{x:372.31,y:5.15}};
 const view=p=>potterView({...s,p},16/9,home,false,false);
 assert.ok(view(s.p).phi>1);
 assert.ok(view({x:372.31,y:14.91}).phi<.7);
 assert.deepEqual(potterView(s,16/9,home,false,true),home);
 assert.deepEqual(view({x:108,y:7}),home);
 const mid=view({x:391.191,y:8.75});
 assert.ok(mid.theta<0&&mid.w<25.1);
});

// Save an actual input run, never synthesize an open door.
let frames;
function record(){
 if(frames)return frames;
 frames={};
 potterClash((s,m)=>{
   const cp=checkpoint(s);
   assert.ok(validCheckpoint(cp),m);
   frames[m]=structuredClone(cp);
 });
 return frames;
}
function at(m){return structuredClone(record()[m].state);}
const point=p=>[p.x*36,p.y*29];
function paint(s){
 const paths=[],draw={
  shape:(p,c,edge,w)=>paths.push([p,edge,w]),
  segment:(x,y,u,v,c,w)=>paths.push([[[x,y],[u,v]],c,w]),
  diamond:()=>assert.fail('the wooden catch must not be hidden under a floating diamond'),
 };
 bankSights(draw,s,point,36);
 return paths;
}

test('the inside cut, the recovery of the stunned cart and the threshold for releasing a charge agree with the HUD',()=>{
 const trace=at('trace');
 assert.match(bankLine(trace),/内弯/);
 const hostile=bankPreview(trace);
 assert.equal(hostile.trace.length,3);
 assert.deepEqual(paint(trace)[0][0],hostile.trace.map(point));
 for(const k of ['cut','pause','hold']){
  const s=at(k);
  assert.equal(axleOffer(s).state,'charge');
  assert.match(bankLine(s),/蓄满/);
  assert.equal(displayedNotice(s),null);
 }
 assert.ok(at('hold').p.charge<chargeReady&&at('ready').p.charge>=chargeReady);
 for(const k of ['ready','release']){
  const s=at(k),offer=axleOffer(s);
  assert.equal(offer.state,'release');
  assert.deepEqual(offer.points.at(-1),bankReceiver(s));
  assert.match(bankLine(s),/松开/);
  assert.ok(paint(s).length>0);
 }
 assert.equal(axleOffer(at('strike')).state,'strike');
});

test('neither an unavailable cart nor a mark expiring before contact promises an opening',()=>{
 const s=at('ready'),cart=axleOffer(s).wheel;
 const t=s.fight.inkArt.mark.ends;
 s.fight.inkArt.mark.ends=s.fight.timer+.04;
 assert.equal(axleOffer(s),null);
 s.fight.inkArt.mark.ends=t;
 cart.stun=.81;
 assert.equal(axleOffer(s).state,'dazed');
 assert.equal(paint(s).length,0);
 cart.stun=0;cart.x=403;
 assert.equal(axleOffer(s).state,'far');
 cart.hp=0;
 assert.equal(axleOffer(s).state,'empty');
 assert.equal(paint(s).length,0);
});

test('a redirected cart loses the lunge wound at its old origin, runs both legs and opens only at the last tick',()=>{
 const s=at('redirect'),q=sightOfBank(s),offer=axleOffer(s);
 assert.equal(offer.state,'rolling');
 assert.equal(offer.wheel.attack,null);
 assert.equal(q.borrowed,1);
 assert.ok(q.play.redirect&&q.play.ratio>0&&q.play.ratio<1);
 assert.deepEqual(offer.points.at(-1),bankReceiver(s));
 assert.match(bankLine(s),/过弯/);
 const j=replayTheater(record().bend);
 for(let i=0;i<55;i++)j.step({});
 assert.ok(!sightOfBank(j.s).opening);
 j.step({});
 assert.ok(sightOfBank(j.s).opening);
 assert.equal(j.s.p.hp,110);
 assert.equal(sightOfBank(at('near')).opening,false);
 const hit=at('open'),gate=sightOfBank(hit);
 assert.equal(gate.opening,true);assert.equal(gate.doorAt,hit.fight.timer);
 assert.equal(axleOffer(hit),null);
 assert.match(bankLine(hit),/围裙/);
 assert.equal(paint(hit).length,0);
 gate.doorAt=hit.fight.timer+1;
 assert.equal(validBank(hit),false);
 delete gate.doorAt;
 assert.equal(validBank(hit),true);
});

test('the charge, the elbow and the landing keep both the retreating player and the brass heel in view',()=>{
 for(const k of ['ready','strike','redirect','bend','near','open','wake']){
  const s=at(k),end=bankReceiver(s);
  for(const [ratio,width] of [[16/9,22.77],[390/844,14.942]]){
   for(const reduced of [false,true]){
    const home={x:s.p.x,z:s.p.y,phi:.766,theta:0,w:width};
    const v=potterView(s,ratio,home,ratio<1,reduced);
    for(const p of [s.p,end,...(axleOffer(s)?.points||[])]){
     assert.ok(Math.abs(p.x-v.x)<v.w*.446,JSON.stringify([k,p.x,v.x,v.w]));
    }
   }
  }
 }
});

test('the sliding pocket is physical, one-use and reversible across old, new and reduced-motion views',()=>{
 const [parts,draw]=pieces(mountPocket),lid=parts.ApronShutter,foil=parts.ApronFoil;
 draw(at('near'),false);
 const x=lid.position.x,z=lid.position.z;
 assert.ok(lid.visible&&!foil.visible);
 draw(at('open'),false);
 assert.ok(lid.visible&&lid.position.x===x&&foil.visible);
 draw(at('wake'),false);
 assert.ok(lid.visible&&lid.position.x>x&&lid.position.z<z);
 draw(at('open'),true);
 assert.ok(!lid.visible&&foil.visible);
 const won=at('clean'),stash=bankCache(won);
 assert.equal(stash.name,'坯门工具柜');assert.equal(stash.coin,18);
 assert.ok(dist(stash.pos,{x,y:z})<.000001);assert.equal(won.cash,194);
 assert.ok(!sightOfBank(won));draw(won,false);
 assert.ok(!lid.visible&&foil.visible);
 const here=at('drawer');
 assert.equal(deepSignal(here).action,'翻看皮围裙');
 const j=replayTheater(record().drawer);
 j.press('interact');
 assert.equal(j.s.panel.title,stash.name);assert.equal(j.s.cash,won.cash+stash.coin);
 j.press('accept');
 assert.equal(bankCache(j.s),null);
 assert.equal(j.s.toast?.msg?.includes('围裙里有碎金')??false,false);
 const empty=at('empty');
 assert.equal(empty.cash,j.s.cash);
 draw(empty,false);
 assert.ok(!lid.visible&&!foil.visible);
 const back=replayTheater(record().empty);back.press('interact');
 assert.equal(back.s.cash,empty.cash);
 draw(at('cut'),false);
 assert.ok(lid.visible&&!foil.visible&&lid.position.x===x&&lid.position.z===z);
});

test('releasing too soon or missing the cut keeps the lock shut and exposes the player to the original attack',()=>{
 for(const [hold,cut] of [[52,true],[63,true],[68,false]]){
  const j=replayTheater(potterCheckpoint());
  const run=(n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
  run(31);run(47,{x:.39,y:-.92});run(28,{x:.39,y:-.92,light:cut});run(13);
  j.press('heavy');run(hold,{x:-1,heavy:true});run(246);
  const s=j.s,q=sightOfBank(s);
  assert.ok(s.p.hp<110);
  assert.equal(q.broken,cut?1:0);
  assert.equal(q.borrowed,0);assert.equal(q.opening,false);
  assert.equal(bankCache(s),null);
 }
});
