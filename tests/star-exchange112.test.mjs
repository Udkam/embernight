import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,clear,direction,dist,cos,sin,PI} from '../src/game/land.js';
import {exchangeRoom,markAt,marks} from '../src/game/ebb/star-exchange.js';
import {touched} from '../src/game/ebb/paint.js';

const opts={seed:216,order:[5],slots:[0,2,3,5],collect:false,finish:false,exchange:true};
const samples=new Map();
let path;
function course(style='arc'){
 return passage({...opts,battleStyle:{StarExchange:style},skirmish({s,command}){
   const b=s.fight,q=b.exchange,p=s.p;
   if(style!=='guard'||!q)return;
   if((q.state==='forecast'||q.state==='landed')&&q.counter%2===0){
     const to=markAt(q.index,areas[exchangeRoom]),a=direction(p,to);
     return dist(p,to)>3.3?{x:cos(a),y:sin(a)}:{};
   }
   const z=b.strokes?.find(z=>z.kind==='starCut'&&!z.hit&&z.foilVerb==='brace');
   if(z&&z.t>=z.wind-.105&&z.t<z.wind&&touched(z,p,.04)&&!p.guardCD){command('guard');return {};}
 },inspect(s){
   const b=s.fight,q=b.exchange,e=s.enemies[0];
   if(!q||!e?.hp)return;
   const tag=q.state==='forecast'&&q.shade>=0?'false':q.state==='recover'&&q.cut?q.cut:q.state,key=tag+'-'+e.phase;
   if(style==='arc'&&!samples.has(key)){
     const v=checkpoint(s);
     assert.ok(validCheckpoint(v),key+' save');
     samples.set(key,v);
   }
   if(style==='guard'&&!samples.has('arc-contact')){
     const z=b.strokes?.find(z=>z.kind==='starCut'&&!z.fired&&z.foilVerb==='brace'&&z.t<.24);
     if(z&&!s.p.swing&&!s.p.dodge&&!s.p.stun&&s.p.parryGlow<.04&&s.p.blink<.04&&touched(z,s.p,.04))samples.set('arc-contact',checkpoint(s));
   }
 }});
}
function from(key){
 path??=course();
 const v=samples.get(key);
 assert.ok(v,key+' was naturally reached');
 const j=new Crossing(v.state.seed,v,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 for(let k=0;k<520&&j.s.countdown>0;k++)j.step({});
 return j;
}
function until(j,yes,input={},max=400){
 for(let n=0;n<max&&!yes();n++)j.step(input);
 assert.ok(yes(),'timeout '+JSON.stringify(j.s.fight?.exchange));
}
test('real marks are supported; the displayed phase-two false anchor does not move or hit the player',()=>{
 const o=areas[exchangeRoom];
 marks.forEach((_,i)=>assert.ok(clear(markAt(i,o),1.17,exchangeRoom)));
 const j=from('false-2'),s=j.s,b=s.fight,q=b.exchange,e=s.enemies[0],p=s.p;
 const start={x:e.x,y:e.y},truth=markAt(q.index,o),decoy=markAt(q.shade,o),hp=p.hp;
 assert.ok(dist(truth,decoy)>6&&dist(start,truth)>2);
 const bad=structuredClone(s);bad.fight.exchange.index=-1;
 assert.equal(validCheckpoint(checkpoint(bad)),false,'a flashing mark must own a real stone');
 const early=b.timer;
 j.step({});
 assert.equal(q.state,'forecast');
 assert.ok(dist(start,e)<.01&&b.timer>early);
 until(j,()=>q.state==='landed');
 assert.ok(dist(truth,e)<.012&&dist(decoy,e)>5);
 assert.equal(p.hp,hp);
 assert.ok(!b.strokes?.some(z=>z.kind==='starCut'));
 const go=direction(e,p)+PI*.5;
 until(j,()=>q.state==='recover',{x:cos(go),y:sin(go)});
 const z=b.strokes.find(z=>z.kind==='starCut');
 assert.ok(Math.abs(z.a-direction(z,p))<.2,'records facing after the intervening step');
});

test('the same committed sweep punishes a mistake, but an actual timed guard is available',()=>{
 assert.ok(course('guard').bouts.some(q=>q.id===exchangeRoom&&q.won));
 for(const guard of [false,true]){
   const j=from('arc-contact'),s=j.s,b=s.fight,p=s.p,hp=p.hp,z=b.strokes.find(q=>q.kind==='starCut');
   const fixed=z.a,parries=s.stats.guards;
   if(guard){until(j,()=>z.wind-z.t<.077);j.press('guard');}
   for(let k=0;k<135;k++)j.step({});
   assert.equal(z.a,fixed);
   if(guard){assert.equal(p.hp,hp);assert.ok(s.stats.guards>parries);}
   else assert.ok(hp-p.hp>=20);
 }
});

test('two routes settle, and losing returns to the same circuit without a pending landing',()=>{
 path??=course();
 assert.ok(path.bouts.some(q=>q.id===exchangeRoom&&q.won));
 assert.ok(course('return').bouts.some(q=>q.id===exchangeRoom&&q.won));
 const v=passage({...opts,lose:exchangeRoom,snap:[exchangeRoom+'-retry',exchangeRoom+'-done']});
 assert.deepEqual(v.bouts.filter(q=>q.id===exchangeRoom).map(q=>q.won),[false,true]);
 const [loss,won]=v.images.map(x=>x[1].state);
 assert.equal(loss.id,exchangeRoom);assert.equal(loss.fight,null);
 assert.equal(loss.tide.ledger['undertow'+exchangeRoom],undefined);
 assert.equal(won.tide.ledger['undertow'+exchangeRoom],'won');
 const j=from('false-2'),s=j.s;
 j.pause();
 const choose=()=>j.s.panel?.items.findIndex(o=>o.key==='putOff')??-1;
 for(let i=0;i<2&&choose()>=0;i++)j.press('#'+choose());
 assert.ok(!s.fight&&!s.enemies.length&&validCheckpoint(checkpoint(s)));
});
