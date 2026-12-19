import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {oilRun} from './oil-yard-replay.mjs';
import {areas,dist,wrap,ahead,clear} from '../src/game/land.js';
import {houndGround,clawPrint} from '../src/game/tide/hound-stage.js';
import {oilState} from '../src/game/tide/oil-court.js';
import {heldPaw} from '../src/game/tide/threads.js';
import {bossNote} from '../src/game/ebb/signs.js';
import {breathe} from '../src/game/breath.js';
import {patterns} from '../src/game/catalog.js';
import {onScreenLine} from '../src/game/contact.js';
import {ventArc,ventHits,ventRadius} from '../src/game/tide/hound-vent.js';
import {Crossing} from '../src/game/ebb/crossing.js';

const ports=areas.Hunt.walls.filter(w=>w.type==='post');
function capture(s,reduced=false,stamp=null){
 const lit=[],dark=[];
 const sink=out=>({ribbon(...v){out.push(...v);}});
 const tools={trace:sink(lit),dye:sink(dark),hot:1,white:2,fire:3,reduced};
 if(stamp)clawPrint(stamp,tools);
 else houndGround(s,tools);
 assert.ok([...lit,...dark].every(([x,y,z,c,a])=>[x,y,z,a].every(Number.isFinite)));
 return {lit,dark};
}
const peak=vertices=>Math.max(...vertices.map(v=>v[2]));
function frames(mark,check){
 const {j}=oilRun(mark);
 const last=Math.max(...Object.keys(check).map(Number));
 for(let n=0;n<=last;n++,j.step({})){
  if(check[n])check[n](j.s,j.s.enemies.find(q=>q.model==='Hound'));
 }
}
test('the bell moves before takeoff, then the landing breaks sand under the two planted feet',()=>{
 frames('teeth',{
  90(s){assert.equal(capture(s).lit.length,8);},
  381(s){assert.deepEqual(capture(s),{lit:[],dark:[]});},
  452(s){
   const normal=capture(s),still=capture(s,true);
   assert.ok(peak(normal.dark)>.6);
   assert.ok(peak(still.dark)<.12&&still.dark.length>0);
   assert.ok(!normal.lit.length&&!still.lit.length);
  },
  581(s){assert.deepEqual(capture(s),{lit:[],dark:[]});},
 });
});
test('stamped claws stop at release, wakes never lead the body and recovery is dark',()=>{
 const marks=s=>s.fx.filter(f=>f.pawStamp);
 frames('hunt',{
  95(s){assert.deepEqual(marks(s).filter(f=>heldPaw(s,f)).map(f=>f.pawStamp),[1]);},
  133(s){
   const held=marks(s).filter(f=>heldPaw(s,f));
   assert.deepEqual(held.map(f=>f.pawStamp),[1,2]);
   assert.ok(capture(s,false,held[1]).lit.length>capture(s,false,held[0]).lit.length);
  },
  194(s){assert.ok(marks(s).length&&!marks(s).some(f=>heldPaw(s,f)));},
  223(s,e){
   const {lit,dark}=capture(s),{a,origin}=e.attack;
   const along=(x,y)=>(x-origin.x)*Math.cos(a)+(y-origin.y)*Math.sin(a);
   assert.ok(lit.length&&dark.length);
   for(const [x,y] of [...lit,...dark]){
    assert.ok(along(x,y)>=-.01&&along(x,y)<=along(e.x,e.y)+.01);
   }
  },
  274(s){
   assert.equal(capture(s).lit.length,0);
   assert.ok(peak(capture(s).dark)>.49&&peak(capture(s,true).dark)<.12);
  },
  318(s){assert.deepEqual(capture(s),{lit:[],dark:[]});},
 });
});
test('each collar plate takes exactly one live flame and the boss instruction changes on the second transfer',()=>{
 const testStep=n=>(s,e)=>{
  assert.equal(e.collar,n);
  assert.deepEqual(ports.map((p,i)=>oilState(s,p,i,0,true).lit),s.fight.lamps.map(Boolean));
  assert.equal(s.fight.lamps.filter(Boolean).length,2-n);
  assert.match(bossNote(s,e),n===2?/撞向熄火的炉口/:/炉火正被吸走/);
 };
 frames('eclipse',{183:testStep(0),184:testStep(1),238:testStep(1),239:testStep(2)});
});
test('only the locked collision target flashes. A cracked cargo jar cannot replay the brass impact',()=>{
 const v=oilRun('hunt-result'),start=v.marks['hunt-nightRake-live'];
 const {j}=oilRun('hunt-nightRake-live');
 const hits=new Set();
 let flashes=0;
 for(const c of v.tape.slice(start,v.marks.crash+1)){
  if(typeof c==='string'){j.press(c);continue;}
  for(let n=0;n<c[0];n++){
   j.step({x:c[1],y:c[2]});
   const {s}=j,a=s.enemies.find(e=>e.model==='Hound')?.attack;
   ports.forEach((p,i)=>{
    if(!oilState(s,p,i,0,true).target)return;
    assert.ok(a.locked&&a.stage==='wind'&&a.id==='nightSpring');
    flashes++;hits.add(i);
   });
  }
 }
 assert.ok(flashes>20);
 assert.deepEqual([...hits],[j.s.fight.brokenLamp]);
 const s=oilRun('crash').j.s,e=s.enemies.find(q=>q.model==='Hound');
 const i=s.fight.brokenLamp,impact=s.fx.find(f=>f.kind==='smash');
 assert.ok(capture(s).lit.length&&e.stagger);
 assert.match(bossNote(s,e),/近身追击/);
 impact.t=.082;
 assert.ok(oilState(s,ports[i],i,0,false).kick>.08);
 assert.equal(oilState(s,ports[i],i,0,true).kick,0);
 impact.r=3.362;
 assert.deepEqual(capture(s),{lit:[],dark:[]});
 assert.equal(oilState(s,ports[i],i,0,false).kick,0);
});

const fixture=process.env.EAVES_FIXTURE+'/248-candidate-vent-live-native.json';
test('the old vent replay paints every exposed side of the furnace without painting through it',
 {skip:!existsSync(fixture)},()=>{
 const cp=JSON.parse(readFileSync(fixture,'utf8').replace(/^\uFEFF/,''));
 const j=new Crossing(cp.state.seed,cp,{});j.resume();
 const {s}=j;
 if(s.panel?.type==='wake')j.press('accept');
 while(s.countdown)j.step({});
 const e=s.enemies.find(q=>q.model==='Hound'),a=e.attack,spec=patterns[a.id];
 const theta=([x,y])=>Math.atan2(y-a.origin.y,x-a.origin.x);
 const reach=([x,y])=>dist(a.origin,{x,y});
 const strips=[];
 const draw=breathe({
  axes:{right:{x:1,z:0},up:{x:0,y:.7,z:-.7}},glow(){},grain(){return .55},mist:{quad(){}},
  spark:{ribbon(...row){
   if(row[0][2]===.079&&row[1][2]===.17)
    strips.push([theta(row[0]),theta(row[2]),reach(row[1]),reach(row[3])]);
  }},
 });
 let visible=0,occluded=0;
 for(let tick=0;tick<137;tick++,j.step({})){
  if(a.stage!=='live')continue;
  const duration=a.duration||spec.release;
  strips.length=0;
  draw(s,1,{windups:[{e,a,spec}]});
  for(let i=0;i<580;i++){
   const angle=ventArc(a,i+.5,580);
   const span=strips.find(([p,q])=>wrap(p-angle)<=0&&wrap(q-angle)>=0);
   let edge=0;
   if(span){
    const [p,q,r,d]=span;
    edge=r+(d-r)*wrap(angle-p)/wrap(q-p);
   }
   for(let k=-2;k<=2;k++){
    const radius=ventRadius(a,duration)+k*.22,p=ahead(a.origin,angle,radius);
    if(!clear(p,.377,'Hunt')||!ventHits(a,p,duration,0))continue;
    const shown=onScreenLine(s,a.origin,p,.13);
    if(shown)visible++;else occluded++;
    assert.equal(radius<=edge+.005,shown);
   }
  }
 }
 assert.ok(visible>30000&&occluded>300);
});
