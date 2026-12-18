import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {ahead,direction,dist,wrap} from '../src/game/land.js';
import {primeDriftJaw,roofHeight} from '../src/game/ebb/drift.js';
import {jawPath,jawWait,jawNear,jawReach,jawHalf} from '../src/game/ebb/drift-jaw.js';
import {driftPos,roofs} from '../src/game/ebb/drift-layout.js';
import {driftSights} from '../src/game/ebb/drift-sight.js';

const setup={seed:214,order:[3],slots:[0,1,2,3,4,5],rim:true,wharf:true,collect:false,
  finish:false,prepareReturn:true,counterplay:true,stop:'DriftDeck-start'};
const tick=(j,n,input={})=>{for(let i=0;i<n;i++)j.step(input);};
const stage=j=>{
  for(let i=0;i<1200;i++){
    const {s}=j,p=s.p,e=s.enemies[0];
    if(s.fight.drift?.jaw)return;
    const a=direction(p,e);j.step(dist(p,e)>2.48?{x:Math.cos(a),y:Math.sin(a)}:{});
  }
};
const fresh=()=>passage(setup).j;
const fork=snap=>{
  assert.ok(validCheckpoint(snap));
  const j=new Crossing(snap.state.seed,snap,{},{});
  j.resume();
  if(j.s.resume)tick(j,j.s.resume);
  return j;
};
test('the turtle catches a standing pilgrim in dry space once, but either lateral footwork or dash escapes',()=>{
  const j=fresh();stage(j);
  const s=j.s,g=s.fight.drift.jaw;
  assert.ok(g&&g.age<.02);
  const hp=s.p.hp,at={x:s.p.x,y:s.p.y},a=g.a+Math.PI/2;
  const saved=checkpoint(s);
  tick(j,117);assert.equal(s.p.hp,hp-24);assert.ok(s.fight.drift.jaw.land);
  const caught=checkpoint(s);assert.ok(validCheckpoint(caught));
  tick(j,40);assert.equal(s.p.hp,hp-24);assert.ok(dist(at,s.p)>1.48);
  assert.equal(s.fight.drift.jaw,null);
  while(s.fight&&!s.death&&s.p.hp>0&&s.fight.timer<13)tick(j,1);
  assert.ok(s.death||s.panel?.type==='retry');
  if(!s.panel)tick(j,220);
  assert.ok(!s.fight&&s.panel?.type==='retry');
  const retry=s.panel.items.findIndex(x=>x.key==='again'&&!x.disabled);
  assert.ok(retry>=0);j.press('#'+retry);
  assert.equal(s.id,'DriftDeck');assert.equal(s.fight.jawRules,1);assert.ok(!s.fight.drift?.jaw);
  const resumed=fork(caught);tick(resumed,130);assert.equal(resumed.s.p.hp,hp-24);
  for(const dash of [false,true]){
    const walked=fork(saved);assert.ok(walked.s.fight.drift.jaw);
    const toward={x:Math.cos(a),y:Math.sin(a)};
    if(dash){tick(walked,35);walked.press('dash',a);}
    tick(walked,dash?134:51,toward);if(!dash)tick(walked,99);
    assert.equal(walked.s.p.hp,hp);
  }
});
test('roof, pillar, edge, flood, and pre-update fights do not become throw surfaces',()=>{
  const j=fresh();stage(j);const s=j.s,e=s.enemies[0],q=s.fight.drift,h=v=>roofHeight(s,v);
  const [x,y]=driftPos,roof={x:x+roofs[0].x,y:y+roofs[0].y};
  assert.equal(jawPath(s,q,h,roof,ahead(roof,Math.PI/2,1.2),s.p.r),false);
  assert.equal(jawPath(s,q,h,{x:326.33,y:184.66},{x:329.19,y:184.66},s.p.r),false);
  assert.equal(jawPath(s,q,h,{x:337,y:178.5},{x:336.6,y:176.45},s.p.r),false);
  const before=s.p.hp;q.phase=2;q.floodMark=.8;
  tick(j,12);assert.equal(s.fight.drift.jaw,null);assert.equal(s.p.hp,before);
  const legacy=fresh();
  delete legacy.s.fight.jawRules;
  assert.ok(validCheckpoint(checkpoint(legacy.s)));
  tick(legacy,24);
  const old=legacy.s.fight.drift;
  legacy.s.fight.timer=8;
  primeDriftJaw(legacy.s,legacy.s.enemies[0]);
  assert.equal(old.jaw,undefined);
});

test('the drawn jaws mark the real physical opening, including the short ordinary sidestep',()=>{
  const j=fresh();stage(j);const s=j.s,g=s.fight.drift.jaw,p=s.p;
  assert.ok(g&&g.age<.02);
  const draw=[];const d={shape:(path)=>draw.push(path),diamond(){},shade(){},text(){}};
  driftSights(d,s,(a,h)=>[a.x,a.y],{w:1280,h:720});
  const edges=draw.filter(v=>v.length===13);
  assert.equal(edges.length,4,'two contours, each with a contrasting backing');
  const from=([x,y])=>({x,y}),angle=q=>wrap(direction(g,q)-g.a);
  for(const path of edges){
    for(const xy of path)assert.ok(Math.abs(Math.abs(angle(from(xy)))-jawHalf)<1e-6);
    assert.ok(Math.abs(dist(g,from(path[0]))-jawNear)<1e-6);
    assert.ok(Math.abs(dist(g,from(path.at(-1)))-jawReach)<1e-6);
  }
  for(const tooth of draw.filter(v=>v.length===3)){
    assert.ok(tooth.every(q=>Math.abs(angle(from(q)))<=jawHalf+.00001));
  }
  const goal=ahead(g,g.a+.63,2.08),hp=p.hp;
  for(let n=0;n<120;n++){
    const dx=goal.x-p.x,dy=goal.y-p.y,delta=Math.hypot(dx,dy);
    j.step(delta>.06?{x:dx/delta,y:dy/delta}:{});
  }
  assert.equal(p.hp,hp);
  assert.ok(Math.abs(angle(p))>jawHalf&&Math.abs(angle(p))<.71&&dist(g,p)<jawReach);
  assert.equal(g.land,undefined);
});
