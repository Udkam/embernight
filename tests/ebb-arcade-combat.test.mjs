import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,dist,direction,ahead,wrap,lineDist} from '../src/game/land.js';
import {shotBlocked} from '../src/game/contact.js';
import {breathe} from '../src/game/breath.js';
import {finished} from '../src/game/ebb/delta.js';
import {touched} from '../src/game/ebb/paint.js';
import {strokeLayer} from '../src/game/ebb/brush.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {arcadePrint,nextArcadePrint} from '../src/game/ebb/arcade-print.js';
import {quills} from '../src/game/ebb/arcade-quills.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {replayTheater} from './ebb-theater-replay.mjs';
import {actorStage} from './ebb-actor-stage.mjs';
import {arcadeReplay,playArcade,arcadeTape} from './ebb-arcade-replay.mjs';

const {show,named,point,bounds}=await actorStage();
const close=(a,b,d=1e-6)=>assert.ok(Math.abs(a-b)<d,a+' vs '+b);
const wait=(j,n,i={})=>{for(let k=0;k<n;k++)j.step(i);};
const source=(s,model)=>s.enemies.find(e=>e.model===model);
const start=n=>arcadeReplay('Arcade-start',n);
const get=(s,k)=>s.fight.strokes.find(z=>arcadePrint(s,z)===k);
const toe=i=>point('RiverTine'+i,0,-.646,.897);
const old=s=>{const cp=checkpoint(s);assert.ok(validCheckpoint(cp));return replayTheater(cp);};

// Collect the actual canvas passes, with the identity view for measuring
// old contact edges in world units. Record the clip stack separately.
function paper(s,reduced){
 const cuts=[],shapes=[],stack=[],noop=()=>{};
 let clips=0;
 const c=new Proxy({globalAlpha:1,clip(){clips++;},save(){stack.push(this.globalAlpha);},
  restore(){this.globalAlpha=stack.pop();}},{get:(o,k)=>o[k]??noop});
 const draw=new Proxy({c,group:f=>f(),shape:(pts,fill)=>shapes.push({pts,fill,alpha:c.globalAlpha}),
  segment:(x,y,u,v,color,w)=>cuts.push({x,y,u,v,color,w})},{get:(o,k)=>o[k]??noop});
 strokeLayer(draw,s,{viewport:{scaleX:1},project:(x,y)=>({x,y})},
  {u:1,w:reduced?390:1280,h:reduced?844:720,portrait:reduced},{reduced});
 assert.equal(stack.length,0);assert.ok(cuts.every(q=>Number.isFinite(q.x+q.y+q.u+q.v)));
 return {cuts,shapes,clips};
}
function airborne(s,env){
 const strips=[];
 const render=breathe({spark:{ribbon(...pts){strips.push(pts);}},mist:{quad(){}},
  glow(){},grain:()=>.317,axes:{right:{x:1,z:0},up:{x:0,y:.707,z:.707}}});
 render(s,s.now,env);
 assert.ok(strips.flat().every(q=>q.slice(0,3).every(Number.isFinite)));
 return strips;
}

test('real Moonpool crossing reaches the automatic fight and replays through both waves',()=>{
 const j=arcadeReplay('Moonpool-done'),s=j.s;
 playArcade(j,arcadeTape('Moonpool-done','Arcade-door'));
 assert.equal(s.id,'Arcade');assert.ok(!s.fight&&!finished(s,'Arcade'));
 playArcade(j,arcadeTape('Arcade-door','Arcade-start'));
 assert.equal(s.fight.index,0);assert.deepEqual(s.enemies.map(e=>e.model),['Lens','Prism','Kite']);
 assert.equal(s.p.hp,110);
 playArcade(j,arcadeTape('Arcade-start','Arcade-wave1'));
 assert.equal(s.fight.index,1);assert.deepEqual(s.enemies.map(e=>e.model),['Comet','Lune','Prism']);
 playArcade(j,arcadeTape('Arcade-wave1'));
 assert.ok(finished(s,'Arcade')&&!s.fight&&!s.shots.length);assert.equal(s.p.hp,89);
 show(old(s).s);assert.equal(named('RiverCompass'),undefined);
});

test('sequence follows remaining times, both side edges and end caps match touched, spent prints vanish',()=>{
 const j=start(195),s=j.s,p=s.p,pad=p.r*.226;
 const first=get(s,'one'),late=get(s,'two'),lens=get(s,'glass');
 const next=()=>nextArcadePrint(s,s.fight.strokes);
 assert.equal(next(),first);assert.ok(lens.t>first.t&&first.t===late.t);
 for(const reduced of [false,true]){
  const {cuts,shapes,clips}=paper(s,reduced);
  assert.ok(clips>=3);
  for(const z of [first,late,lens]){
   const box=shapes.find(q=>q.pts.length===4&&dist({x:q.pts[0][0],y:q.pts[0][1]},z)<.609&&
     Math.abs(wrap(direction({x:q.pts[0][0],y:q.pts[0][1]},{x:q.pts[1][0],y:q.pts[1][1]})-z.a))<1e-5);
   assert.ok(box);
   for(const [x,y] of box.pts){
    const dx=x-z.x,dy=y-z.y,along=dx*Math.cos(z.a)+dy*Math.sin(z.a);
    close(Math.abs(dy*Math.cos(z.a)-dx*Math.sin(z.a)),z.r+pad);
    close(along,along<0?-pad:z.reach+pad);
   }
   const edge=ahead(ahead(z,z.a,2),z.a+Math.PI/2,z.r+pad);
   assert.ok(touched(z,ahead(edge,z.a+Math.PI/2,-.001),pad));
   assert.ok(!touched(z,ahead(edge,z.a+Math.PI/2,.001),pad));
  }
  const lit=cuts.filter(q=>q.color==='#fff3c5');
  assert.equal(lit.length,2);
  for(const q of lit)close(wrap(direction(q,{x:q.u,y:q.v})-first.a),0);
 }
 wait(j,26);assert.equal(next(),lens);
 wait(j,25);assert.equal(paper(s,true).cuts.filter(q=>q.color==='#fff3c5').length,4);
 j.step({});assert.equal(next(),late);assert.equal(arcadePrint(s,lens),'spent');
 assert.equal(paper(s,false).clips,2);
 wait(j,18);assert.equal(get(s,'one'),undefined);assert.equal(get(s,'two'),late);
 assert.equal(get(old(s).s,'two').id,late.id);
 assert.equal(next(),undefined);
});

test('turning on assistance at resume does not put the last print under the wrong foot',()=>{
 const s=start(265).s,cp=checkpoint(s),late=get(s,'two');
 assert.ok(!s.assist&&!get(s,'one')&&validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,cp,{assist:true});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 assert.ok(j.s.assist&&!get(j.s,'one'));
 assert.equal(get(j.s,'two').id,late.id);
 show(j.s,true);close(wrap(direction(late,toe('Two'))-late.a),0);
});

test('the two feet stamp in order while the upper bearing turns with a real side step',()=>{
 const j=start(150),s=j.s,e=source(s,'Prism');
 const first=get(s,'one'),late=get(s,'two'),angles=[first.a,late.a];
 show(s);assert.ok(dist(toe('One'),toe('Two'))>2.41);
 wait(j,55);wait(j,16,{x:0,y:-1});
 for(const reduce of [false,true]){
  show(s,reduce);const q=toe('One');
  assert.ok(q.z<.035&&toe('Two').z>.36);
  close(wrap(direction(first,q)-first.a),0);
 }
 wait(j,19,{x:0,y:-1});
 assert.ok(e.attack.locked&&Math.abs(e.attack.a-(first.a+late.a)*.5)>.245);
 const reload=old(s),rest=reload.s,prism=source(rest,'Prism');
 wait(reload,8);show(rest);assert.ok(toe('Two').z<.035);
 close(wrap(direction(late,toe('Two'))-late.a),0);
 const h=show(rest,true,390/844).windups.find(k=>k.e===prism);
 close(dist(h.tip,point('RiverCompass',0,.656,.624)),0);
 close(wrap(direction(prism,h.tip)-prism.attack.a),0);
 const needles=quills(prism,h.a,h.spec);
 assert.equal(needles.length,4);assert.ok(airborne(rest,{windups:[h]}).length>=12);
 wait(reload,8);assert.equal(prism.attack.stage,'live');
 const shots=rest.shots.filter(q=>q.owner===prism.id);
 assert.equal(shots.length,4);
 for(const [i,q] of shots.entries()){
  close(q.a,needles[i].dir);close(dist(q,needles[i].spawn),0);
 }
 assert.deepEqual([first.a,late.a],angles);
 close(get(rest,'two').a,angles[1]);
});

test('the same eastern wheel passes the ground cut and stops the actual airborne pin',()=>{
 const j=playArcade(start(),[[62,0,-1,0],[60,1,0,0],[33,0,1,0],[91,0,0,0]]);
 const s=j.s,z=get(s,'glass'),p=s.p,w=areas.Arcade.walls.find(q=>q.x>areas.Arcade.x);
 // Test the engraved centreline and the player's position separately:
 // feet can be inside its width without standing exactly on that axis.
 assert.ok(lineDist(w,z,ahead(z,z.a,z.reach))<.04&&lineDist(w,z,p)<w.r);
 assert.ok(touched(z,p,p.r*.226));assert.equal(p.hp,110);
 const q=s.shots.find(q=>q.owner===z.owner);
 assert.ok(!q.ally&&!q.cue&&shotBlocked(areas.Arcade,q,p));
 j.step({});assert.ok(z.hit);assert.equal(p.hp,98);
 wait(j,36);assert.ok(s.shots.includes(q)&&!q.cue&&!shotBlocked(areas.Arcade,q));
 j.step({});assert.ok(q.dead&&shotBlocked(areas.Arcade,q)&&!s.shots.includes(q));assert.equal(p.hp,98);
});

test('a red floor punishes held guard while walking, dash and a later guard all work as shown',()=>{
 const fail=start(231),bad=fail.s,hp=bad.p.hp;
 fail.press('guard');wait(fail,15);assert.ok(bad.p.guard>0);
 fail.step({});assert.equal(bad.p.hp,hp-12);wait(fail,122);assert.equal(bad.p.hp,hp-24);
 const walk=start(230);wait(walk,103,{x:0,y:-1});wait(walk,107);
 assert.equal(walk.s.p.hp,hp);
 const roll=start(218),evades=roll.s.stats.evades;
 roll.press('dash');wait(roll,32,{x:0,y:-1});wait(roll,190);
 assert.equal(roll.s.p.hp,hp);assert.equal(roll.s.stats.evades,evades+1);
 const parry=start(352),s=parry.s,guards=s.stats.guards;
 parry.press('guard');wait(parry,14);
 const q=s.shots.find(o=>o.owner===source(s,'Prism').id&&o.cue);
 assert.ok(q&&!q.ally);const view={...s,shots:[q]};
 assert.equal(airborne(view,{windups:[]}).length,4);
 wait(parry,3);assert.ok(q.ally);assert.equal(s.stats.guards,guards+1);assert.equal(s.p.hp,hp-12);
 assert.deepEqual(airborne(view,{windups:[]}),airborne({...view,id:'Sight'},{windups:[]}));
});

test('the comet leads with its tail raised but leaves a dangerous impression behind after passing',()=>{
 const j=arcadeReplay('Arcade-wave1',150),s=j.s,e=source(s,'Comet'),z=get(s,'tail');
 show(s);assert.ok(named('CometTail').rotation.x>.69);assert.equal(dist(e,z),0);
 wait(j,18);assert.equal(e.attack.stage,'live');assert.ok(z.t<z.wind);
 wait(j,53);show(s);
 assert.ok(dist(e,z)>z.reach+1&&e.attack.stage==='recover'&&z.fired&&!z.hit);
 assert.ok(named('CometTail').rotation.x<0);
 wait(j,109);assert.equal(get(s,'tail'),z);
 assert.ok(paper(s,true).shapes.some(q=>q.pts.length===4&&q.alpha>=.72));
});

test('retry loses both expired bearings and a pooled body recovers the original palace crystal',()=>{
 const j=start(195),s=j.s;
 show(s);const tool=named('RiverCompass');
 assert.ok(tool&&bounds('RiverShoe').bottom>=0);assert.equal(named('PrismBody'),undefined);
 const sight=arcadeReplay('Sight-start',127).s;
 show(sight);const crystal=named('PrismBody');
 assert.ok(crystal&&named('PrismOrbit'));assert.equal(named('RiverCompass'),undefined);
 assert.equal(crystal.material,tool.material);assert.equal(tool.layers.mask,crystal.layers.mask);
 show(s);assert.equal(named('RiverCompass'),tool);
 wait(j,1915);assert.equal(s.panel.type,'retry');assert.ok(!finished(s,'Arcade'));
 const again=s.panel.items.findIndex(q=>q.key==='again');assert.ok(again>=0);
 j.press('#'+again);assert.equal(s.fight.index,0);assert.equal(s.p.hp,110);
 assert.ok(!s.fight.strokes?.length&&!s.shots.length);
 show(s,true);assert.equal(named('RiverCompass'),tool);
 wait(j,185);assert.ok(get(s,'one')&&get(s,'two'));
});
