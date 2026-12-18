import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {postPacket,packetPlan,packetEnds,packetHit,paintPacket} from '../src/game/ebb/post-packet.js';
import {ahead,clear,lineFree,nearestSafe,direction,dist,PI} from '../src/game/land.js';
import {creeks} from '../src/game/ebb/delta.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const opts={seed:214,order:[0],slots:[0,1,2,3,4,5],rim:true,finish:false,collect:false,
 stop:'Posthouse-won',snap:['Posthouse-start','Posthouse-won']};
function open(cp){
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 for(let i=0;i<480&&j.s.countdown;i++)j.step({});
 return j;
}
const mark=s=>s.fight?.strokes?.find(z=>z.kind===postPacket);
const towards=(p,q)=>{const a=direction(p,q);return {x:Math.cos(a),y:Math.sin(a),aim:a};};
const stance={x:419,y:-134};

test('the new Posthouse encounter retains the real doorway, fights through a dispatch, and returns by the old choice of road',()=>{
 let seen=false,dodged=false,look=0;
 const v=passage({...opts,skirmish({s}){
   if(s.id!=='Posthouse'||s.enemies[0].phase!==1)return;
   const z=mark(s);
   if(z){
     seen=true;assert.ok(!z.hit);
     if(z.t<.62)return {};
     if(z.t<.94)return towards(s.p,ahead(s.p,z.a+PI*.5,1));
     if(z.verbThrown&&z.t>=z.life-.09)dodged=true;
     if(z.t<z.life)return {};
   }
   if(!seen&&look++<120)return dist(s.p,stance)>.4?towards(s.p,stance):{};
 }});
 const won=v.bouts.find(x=>x.id==='Posthouse');
 assert.ok(seen&&dodged&&won?.won&&won.attempt===0);
 const [start,back]=opts.snap.map(k=>v.images.find(([name])=>name===k)[1]);
 assert.ok(validCheckpoint(start)&&validCheckpoint(back));
 const j=open(start),s=j.s;
 for(let i=0;i<650&&!s.death&&!mark(s);i++)j.step(dist(s.p,stance)>.4?towards(s.p,stance):{});
 assert.ok(mark(s),'regular movement naturally selects the new version');
 const warned=checkpoint(s);
 assert.ok(validCheckpoint(warned));const lane=mark(s);
 const xs=[];
 for(const a of [null,lane.a+PI*.5,lane.a-PI*.5,lane.a]){
   const k=open(warned),b=k.s,p=b.p,start=p.hp;
   let live,oldHit=0;
   for(let n=0;n<265;n++){
     k.step(a!=null&&n>=36&&n<59?{x:Math.cos(a),y:Math.sin(a)}:{});
     const z=mark(b);if(z?.verbThrown&&!live){live=checkpoint(b);assert.ok(validCheckpoint(live));}
     assert.equal(b.shots.length,0);
     assert.ok(!b.fight.strokes.some(x=>x.kind==='letterfold'));
     if(z?.hit)oldHit++;
     if(z?.t>z?.life-.018)break;
   }
   assert.ok(live);
   assert.equal(p.hp,a==null?start-14:start);
   assert.equal(oldHit>0,a==null);
   const re=open(live);
   assert.deepEqual(packetEnds(mark(re.s)),packetEnds(mark(live.state)));
   if(a!=null){
     const hp=b.enemies[0].hp;
     for(let n=0;n<130&&b.enemies[0].hp===hp;n++){
       const e=b.enemies[0],d=dist(e,p),a=direction(p,e);
       if(n%19===0&&d<3.23)k.press('light',a,'look');
       k.step(d>2.21?towards(p,e):{aim:a});
     }
     assert.ok(b.enemies[0].hp<hp);
     assert.equal(p.hp,start);
   }
   xs.push([p.hp,oldHit]);
 }
 assert.equal(xs.length,4);
 passage({fromCheckpoint:back,sideTrip({s,walk}){
   const cash=s.cash;
   function follow(to){
     const from=s.id,route=creeks[from].find(q=>q.to===to).path.points;
     for(const [i,[x,y]] of route.entries())
       walk(i===0||i===route.length-1?nearestSafe(i?to:from,{x,y},.45):{x,y},.42);
     assert.equal(s.id,to);assert.equal(s.p.floor,0);
   }
   follow('Cutcloud');follow('Posthouse');
   assert.equal(s.cash,cash);assert.ok(s.done.Posthouse&&validCheckpoint(checkpoint(s)));
 }});
});

test('Posthouse paper is committed only where the real terrain leaves two kinds of escape; preview is not collision',()=>{
 const p={x:418.70,y:-133.745},e={x:412.40,y:-133.39,r:1.129};
 const lane=packetPlan(e,p);assert.ok(lane);
 assert.ok(lineFree('Posthouse',lane.base,ahead(lane.base,lane.a,lane.reach),.782));
 assert.ok(lineFree('Posthouse',p,ahead(p,lane.a,1.43),.455));
 assert.equal(packetPlan(e,ahead(e,0,2.4)),null,'too near for a rail');
 const boundary={x:407.7622,y:-131.6887};
 assert.ok(clear(boundary,.377,'Posthouse'));
 assert.ok(!lineFree('Posthouse',boundary,ahead(boundary,direction(e,boundary),1.43),.455));
 assert.equal(packetPlan(e,boundary),null,'no valid passage past the rack');
 const rim={x:409.6,y:-138.8},rimAngle=direction(e,rim);
 assert.ok(clear(rim,.455,'Posthouse')&&lineFree('Posthouse',rim,ahead(rim,rimAngle,1.43),.455));
 assert.ok(!clear(ahead(rim,rimAngle,1.43),.455,'Posthouse'));
 assert.equal(packetPlan(e,rim),null,'a clear cabinet ray is not a floor escape');
 const z={...lane,r:.664,wind:1.133,t:.69},trace=[];
 const painter={shape(points){trace.push(points);}};
 paintPacket(painter,z,(x,y)=>[x,y],false);
 assert.deepEqual(trace[0],[[0,-z.r],[z.reach,-z.r],[z.reach,z.r],[0,z.r]]);
 assert.ok(!packetHit(z,1,0,0));
 z.t=1.44;z.verbThrown=true;trace.length=0;
 paintPacket(painter,z,(x,y)=>[x,y],true);
 const [rear,head]=packetEnds(z);
 assert.deepEqual(trace[0],[[rear,-z.r],[head,-z.r],[head,z.r],[rear,z.r]]);
 assert.ok(!packetHit(z,rear-.8,0,0)&&packetHit(z,head-.2,0,0)&&!packetHit(z,head+.7,0,0));
});

test('old natural Phase I wind retains seven real projectiles and no new dispatch',{skip:!process.env.EAVES_FIXTURE},()=>{
 const saved=JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/286-real-original-mail-wind.json','utf8'));
 assert.ok(validCheckpoint(saved));
 const j=open(saved),s=j.s;let max=0;
 for(let i=0;i<208;i++){j.step({});assert.ok(!mark(s));max=Math.max(max,s.shots.length);}
 assert.equal(max,7);
});
