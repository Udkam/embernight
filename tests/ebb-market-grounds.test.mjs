import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {islands,crossings,crossWays} from '../src/game/ebb/delta.js';
import {fairDoors,freightGate,storeDoor,lineKnot,cargoSlack,slipFloor} from '../src/game/ebb/festival-yard.js';
import {clearHaul,haulCue,haulEnd,cutGoods,drawGoodsKnot} from '../src/game/ebb/market-haul.js';
import {moves} from '../src/game/catalog.js';
import {direction,tideLand,dist} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {walkLine} from '../src/game/street-route.js';
import {deepGuide,deepTask} from '../src/game/ebb/passage.js';

const file=process.env.EAVES_FIXTURE&&resolve(process.env.EAVES_FIXTURE,'150-old149-Clappers-won.json');
const available={skip:!file||!existsSync(file)};
const play=sideTrip=>passage({fromCheckpoint:JSON.parse(readFileSync(file,'utf8')),collect:false,sideTrip});
const cut={key:'cut',beat:0,a:-Math.PI/2};
const state=()=>({p:{hp:110,x:188.68,y:11.48,a:cut.a,floor:-.63,r:.377,bridge:'ns'},
 tide:{ledger:{undertowFiretrail:'won'},arc:{}},seen:{Firetrail:true},id:'Firetrail'});
const south=({walk,roam})=>{
 roam('Firetrail');walk(islands.Firetrail,.27);
 for(const [x,y] of crossings.FiretrailToHourDrum.lantern.unload.points.slice(0,5))walk({x,y},.18);
};
function readable(s){
 const g=deepGuide(s);
 assert.ok(g?.line.length>0&&g.pos===g.line[0]);
 assert.ok(walkLine(s.p,g.line));
 assert.equal(deepTask(s),g.clue);
 return g;
}
test('a shut freight door and its lifting frame stand clear of the curved public approach',()=>{
 for(let x=185.71;x<189.96;x+=.091){
  const q={x,y:storeDoor-.19};
  const p={floor:slipFloor(q.y,x),bridge:'ns'};
  assert.ok(!tideLand.support(q,.377,p));
  assert.ok(tideLand.support(q,.377,{...p,openRoutes:freightGate}));
  assert.ok(Math.abs(q.floor-p.floor)<.013);
 }
 for(const side of [-.52,.52]){
  let floor=0;
  const points=crossings.FiretrailToHourDrum.lantern.unload.points;
  for(const [j,[x,y]] of points.slice(1).entries()){
   const [u,v]=points[j],n=Math.hypot(x-u,y-v);
   for(let k=0;k<=48;k++){
    const q={x:u+(x-u)*k/48-side*(y-v)/n,y:v+(y-v)*k/48+side*(x-u)/n};
    assert.ok(tideLand.support(q,.377,{floor,bridge:'ns'}));
    assert.ok(Math.abs(q.floor-floor)<.107);
    floor=q.floor;
   }
  }
 }
});
test('the loading line ignores backswing, repeat contact, wall, wrong floor and other input contexts',()=>{
 for(const tweak of [s=>s.panel={},s=>s.fight={},s=>s.cut={},s=>s.death=.21,
   s=>s.p.floor=0,s=>s.p.y+=4,s=>s.p.hp=0,s=>delete s.seen.Firetrail,s=>delete s.tide.ledger.undertowFiretrail]){
  const s=state();tweak(s);
  assert.equal(cutGoods(s,cut,moves.cut),false);
  assert.equal(s.tide.arc.freightLoose,undefined);
 }
 for(const g of [{...cut,a:-cut.a},{...cut,beat:1},{...cut,key:'cleave'},{...cut,a:NaN}]){
  const s=state();assert.equal(cutGoods(s,g,moves.cut),false);
 }
 const s=state();
 assert.ok(clearHaul(s,lineKnot));
 s.p.x=184.03;
 assert.equal(clearHaul(s,lineKnot),false);
});
test('a rope behind the head does not cover the face and only a facing slash gets the ready label',()=>{
 for(const width of [390,1280]){
  const s=state(),d={text:(...a)=>labels.push(a),shape:()=>polygons++},labels=[];
  let polygons=0;
  const project=(p,h)=>[width/2+(p.x-s.p.x)*49,365+(p.y-s.p.y)*33-h*41];
  const cue=haulCue(s,lineKnot,project,width);
  assert.ok(cue.ready&&cue.covered);
  drawGoodsKnot(d,s,project,width);
  assert.equal(polygons,0);
  assert.equal(labels[0][0],'轻击挑绳');
  assert.ok(Math.abs(labels[0][1]-width/2)>41);
  s.p.a+=Math.PI;
  drawGoodsKnot(d,s,project,width);
  assert.equal(labels[1][0],'转身对绳');
  s.p.y+=3;drawGoodsKnot(d,s,project,width);
  assert.ok(polygons>0);assert.equal(labels.length,2);
 }
});
test('the original Clappers save can cut on the eighth tick, pass north, reload under the beam and come back',available,()=>{
 let middle;
 play(v=>{
  const {s,walk,wait,command}=v;
  south(v);
  const ledger=structuredClone(s.tide.ledger),cash=s.cash,battles=s.stats.fights;
  assert.equal(haulEnd(s),lineKnot);
  const a=direction(s.p,lineKnot);
  wait(2,{x:Math.cos(a),y:Math.sin(a)});
  command('light');wait(7);
  assert.ok(!fairDoors(s)&&!s.fx.some(f=>f.shutter));
  wait(1);assert.ok(fairDoors(s));
  assert.equal(s.fx.filter(f=>f.shutter).length,1);
  assert.equal(crossWays(s),s.p.openRoutes);
  assert.equal(haulEnd(s),null);assert.equal(cutGoods(s,cut,moves.cut),false);
  wait(58);
  for(const [x,y] of [[188.71,9.83],[188.09,5.37],[187.8,3.52]]){
   walk({x,y},.14);assert.equal(readable(s).to,'LongWatch');
  }
  middle=checkpoint(s);assert.ok(validCheckpoint(middle));
  assert.deepEqual(s.tide.ledger,ledger);assert.equal(s.stats.fights,battles);assert.equal(s.cash,cash);
 });
 for(const change of [s=>s.tide.arc.freightLoose=false,s=>delete s.seen.Firetrail,
   s=>delete s.tide.ledger.undertowFiretrail,s=>s.p.openRoutes&=~freightGate,
   s=>{delete s.tide.arc.freightLoose;s.p.openRoutes&=~freightGate;}]){
  const copy=structuredClone(middle);change(copy.state);assert.equal(validCheckpoint(copy),false);
 }
 passage({fromCheckpoint:middle,collect:false,sideTrip({s,walk}){
  assert.ok(fairDoors(s));
  for(const [x,y] of [[187.29,2.28],[187.63,-2.08],[186.09,-6.09],[187.27,-10.13],[188.28,-14.04]])walk({x,y},.22);
  assert.equal(s.id,'LongWatch');
  for(const [x,y] of [[187.84,-7.95],[187.49,3.02],[188.34,9.43]])walk({x,y},.22);
  assert.ok(dist(s.p,lineKnot)<.8);
  assert.ok(validCheckpoint(checkpoint(s)));
 }});
});
test('a returning player can lift the same shutter from the other bank without claiming another room',available,()=>{
 play(({s,walk,roam,wait,command})=>{
  roam('LongWatch');walk({x:187.2,y:-13.5},.24);walk({x:186.03,y:-7.85},.17);
  assert.equal(haulEnd(s),cargoSlack);
  const cash=s.cash;
  wait(2,{x:0,y:1});command('light');wait(8);assert.ok(fairDoors(s));
  wait(50);
  for(const [x,y] of [[186.07,-6.09],[187.43,-2.32],[187.76,2.67],[188.4,9.2]]){
   walk({x,y},.19);assert.equal(readable(s).to,'Firetrail');
  }
  assert.equal(s.cash,cash);assert.ok(validCheckpoint(checkpoint(s)));
 });
});
