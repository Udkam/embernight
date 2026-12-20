import test from 'node:test';
import assert from 'node:assert/strict';
import {inkReplay} from './tide-ink-wash-replay.mjs';
import {groveReplay} from './tide-grove-replay.mjs';
import {replayTheater,walkTheater} from './ebb-theater-replay.mjs';
import {checkpoint} from '../src/game/tide/record.js';
import {areas,dist,tideLand,move} from '../src/game/land.js';
import {guidance} from '../src/game/libretto.js';
import {lead} from '../src/game/ebb/skiff.js';
import {outlines,drawCoasts,drawExposedBank} from '../src/game/ebb/shore-chart.js';
import {within} from '../src/game/terrain.js';
import {upperYard} from '../src/game/tide/upper-yard-layout.js';
import {section} from '../src/game/tide/town-layout.js';
import {groveBank} from '../src/game/tide/grove-bank.js';
import {lens} from '../src/game/tide/atlas.js';
import {spans,exposedLines,trace} from '../src/game/tide/survey.js';

const saves={};
const capture=(k,s)=>{
 if(['forest','bank4','bank5','stone','fork','cover'].includes(k))saves[k]=checkpoint(s);
};
groveReplay('bank',capture);
inkReplay('return',capture);
const at=k=>replayTheater(saves[k]);
// The visitor blocks sight to the middle of Ink at this approach.
saves.east=checkpoint(walkTheater(at('stone'),[[-70.55,23.22]]).s);

function follow(j,id,range){
 for(const key of ['map','loc/'+id,'accept','map'])j.press(key);
 const {s}=j,{p}=s;
 assert.equal(s.pin,id);
 const turns=[];
 let high=0,mist=0;
 for(let i=0;i<1400&&s.pin;i++){
  const g=guidance(s);
  assert.equal(g?.goal,id);
  if(g.to!==turns.at(-1))turns.push(g.to);
  const q=lead(p,g.line,range??4.32+1.13*Math.sin(1.93*s.played)),d=dist(p,q);
  assert.ok(d>.001);
  // A bend can be clear along the inked line and still clip the press
  // when a player holds the stick directly toward the visible boat.
  const n=Math.ceil(d/.105);
  let floor=p.floor;
  for(let k=1;k<=n;k++){
   const point={x:p.x+(q.x-p.x)*k/n,y:p.y+(q.y-p.y)*k/n};
   const actor={floor,bridge:p.bridge,groveRoot:p.groveRoot,sluice:p.sluice,freight:p.freight};
   assert.ok(tideLand.support(point,p.r,actor),[i,p.x,p.y,q.x,q.y].join(' '));
   floor=point.floor;
  }
  mist=Math.max(mist,Math.abs(floor-q.floor));
  high=Math.max(high,p.floor);
  j.step({x:(q.x-p.x)/d,y:(q.y-p.y)/d});
  assert.ok(!s.fight&&!s.panel&&!s.cut&&!s.death);
 }
 assert.equal(s.id,id);
 assert.equal(s.pin,null);
 assert.ok(mist<.05,'floating lead '+mist);
 return {turns,high};
}

test('Ink keeps the western pin past the hidden seat, and returns north of the Bamboo invitation',()=>{
 const j=at('east');
 assert.deepEqual(follow(j,'Falls',4.32).turns,['Bamboo','Scribe','Falls']);
 const back=replayTheater(checkpoint(j.s));
 assert.deepEqual(follow(back,'Ink',5.12).turns,['Scribe','Bamboo','Ink']);
 const visitor=at('east');
 follow(visitor,'Bamboo',4.32);
 assert.equal(visitor.s.id,'Bamboo');
});

test('the high approach rounds the loaded screw in both directions, even at maximum boat lead',()=>{
 for(const [k,d] of [['east',4.32],['bank4',5.45]]){
  const j=at(k);
  assert.ok(follow(j,'Hunt',d).high>1);
  follow(replayTheater(checkpoint(j.s)),'Ink',d);
 }
});

test('the moving boat clears both saddle corners without turning back or skipping the gatekeeper',()=>{
 const j=at('fork');
 for(let i=0;i<105;i++)j.step({});
 follow(j,'Hunt');
 follow(at('bank4'),'Haven');
 const trip=at('bank4'),{s}=trip;
 for(const key of ['map','loc/Falls','accept','map'])trip.press(key);
 for(let i=0;i<610&&!s.fight;i++){
  const q=lead(s.p,guidance(s).line,4.32+1.13*Math.sin(1.93*s.played)),d=dist(s.p,q);
  trip.step({x:(q.x-s.p.x)/d,y:(q.y-s.p.y)/d});
 }
 assert.equal(s.fight?.key,'watch');
 assert.equal(guidance(s),null);
 assert.equal(s.pin,'Falls');
 assert.ok(!s.tide.ledger.watch);
});

test('home from Ink and back via the real paper grade, including a reload on the rising fork',()=>{
 const j=at('east');
 assert.equal(guidance(j.s).goal,'Haven');
 const trip=follow(j,'Haven',4.32);
 assert.deepEqual(trip.turns,['Grove','Haven']);
 assert.ok(trip.high>.49);
 follow(replayTheater(checkpoint(j.s)),'Ink',4.32);
 assert.ok(!Object.hasOwn(saves.fork.state.p,'groveRoot'));
 assert.ok(at('fork').s.p.groveRoot);
 for(const target of ['Ink','Haven'])follow(at('fork'),target,4.1);
});

test('only the cleared shoal exposes the shoulder and oil apron, with two-way grounded paths',()=>{
 const a=at('forest').s.p,b=at('bank5').s.p;
 assert.equal(a.groveRoot,false);
 assert.ok(!exposedLines(a).length);
 assert.equal(tideLand.support({x:b.x,y:b.y},a.r,a),false);
 assert.ok(tideLand.support({x:b.x,y:b.y},b.r,b));
 assert.ok(trace(a,'Ink').every(q=>q.floor===0));
 const routes=spans(b);
 for(const line of exposedLines(b))assert.ok(routes.includes(line));
 for(const line of routes.filter(way=>way.some(([x,y,z])=>x< -45&&y>8&&z>0)||exposedLines(b).includes(way))){
  for(const path of [line,line.toReversed()]){
   const [x,y,floor=0]=path[0],p={x,y,floor,r:.393,groveRoot:true,bridge:b.bridge};
   for(const [u,v,h=0] of path){
    move(p,u-p.x,v-p.y);
    assert.ok(dist(p,{x:u,y:v})<.01&&Math.abs(p.floor-h)<.021,JSON.stringify([p,u,v,h]));
   }
  }
 }
});

test('the night plate and miniature follow the same shore through a won → unvisited save switch',()=>{
 for(const [k,open] of [['forest',false],['bank4',true],['forest',false]]){
  const j=at(k),{s}=j,p=s.p;
  for(const key of ['map','loc/Grove','magnify'])j.press(key);
  assert.equal(s.panel.type,'folio');
  const v=lens(s.panel,{w:1280,h:720});
  const q=outlines(upperYard,p),root=q.courtyards.find(a=>a.name===groveBank.id);
  const paper=[],mini=[],draw=log=>({shape(points){log.push(points)},segment(){}});
  drawExposedBank(draw(paper),p,v);
  const drawn=drawCoasts(draw(mini),s,(x,y)=>[x,y],3.1,areas.Grove,38,34);
  assert.equal(!!root,open);
  assert.equal(drawn.has('Ink'),open);
  assert.equal(!!paper.length,open);
  if(!open)continue;
  assert.ok(mini.some(row=>row.length===root.outline.length));
  assert.ok(paper.some(row=>row.length===root.outline.length));
  for(let x=-62.4;x<-45.9;x+=.19)for(let y=9;y<28.4;y+=.19){
   const {edge}=section(groveBank,x,y);
   if(Math.abs(edge)>.065)assert.equal(within(root,x,y),edge>=0);
  }
  assert.equal(q.shapes.some(a=>within(a,-47.57,2.21)),false,'solid screw only');
  for(const [[x,y],[u,w]] of q.shore){
   const dx=u-x,dy=w-y,t=.006/Math.hypot(dx,dy);
   const land=k=>q.shapes.some(a=>within(a,(x+u)/2-dy*k,(y+w)/2+dx*k));
   assert.notEqual(land(t),land(-t));
  }
 }
});
