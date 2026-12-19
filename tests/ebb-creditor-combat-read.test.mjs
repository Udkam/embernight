import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {areas,ahead,clear,dist,direction,lineFree,PI,wrap} from '../src/game/land.js';
import {offerReceipts,foilStep,foilClue,foilOpening,foilCutTarget,cutReceipt} from '../src/game/ebb/foil.js';
import {foilHold} from '../src/game/ebb/foil-layout.js';
import {ledgerReading,ledgerTrail} from '../src/game/ebb/foil-gesture.js';
import {foilSights} from '../src/game/ebb/foil-sight.js';
import {ruleStep,touched} from '../src/game/ebb/paint.js';
import {strokeLayer} from '../src/game/ebb/brush.js';
import {stageBossVerb,releaseBossVerb} from '../src/game/ebb/boss-verb-stages.js';
import {receiptLive} from '../src/game/ebb/receipt-stroke.js';

// Isolate one known action on the real court; full input replays and
// checkpoint coverage live in ebb-foil and ebb-distinct-verbs140.
function offer(key,phase=2){
 const {s}=new Crossing(214);
 s.id='DebtStall';
 const o=areas[s.id],e={model:'DebtGuest',id:14,hp:950,phase,stun:0,r:1.256,
  x:o.x,y:o.y+1,book:4,boss:true,windCD:0,poise:100,maxPoise:100,stagger:0,kx:0,ky:0};
 s.enemies=[e];Object.assign(s.p,{x:o.x,y:o.y-4});
 const q={actions:Array.isArray(key)?key:[key],offers:0,empty:0,nextEmpty:0,rewrites:0,casts:0};
 const b=s.fight={id:s.id,key:'undertowDebtStall',counterfoil:q,timer:3,signatureVerbs:1,strokes:[],guards:0,special:10};
 offerReceipts(s,e,0);
 const tear=()=>{b.timer=q.order.at+foilHold+.002;foilStep(s);};
 return {s,q,e,b,tear};
}
function draw(s,z,reduced=true){
 const calls=[],stack=[];
 const c=new Proxy({globalAlpha:1,save(){stack.push(this.globalAlpha);},restore(){this.globalAlpha=stack.pop();}},
  {get:(o,k)=>o[k]??(()=>{})});
 const d=new Proxy({c,group:f=>f()},{get:(o,k)=>o[k]??((...args)=>{
  if(!z||stack.length)calls.push({type:k,args,alpha:c.globalAlpha});
 })});
 if(z){
  const view={viewport:{scaleX:1},project:(x,y,height)=>({x,y:y-(height-.067)})};
  strokeLayer(d,{...s,fight:{...s.fight,strokes:[z]}},view,{u:1,w:1280,h:720,portrait:false},{reduced});
 }else foilSights(d,s,p=>[p.x,p.y],{reduced});
 assert.equal(stack.length,0);
 return calls;
}
const marks=(calls,k)=>calls.filter(q=>q.type===k);
const brackets=s=>draw(s).filter(q=>q.type==='shape'&&q.args[3]===5.1);
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' vs '+b);

test('a paid empty swing ends at the actual stun, and a second empty receipt cannot advertise another opening',()=>{
 const {s,q,e,b,tear}=offer('empty');
 tear();
 assert.equal(q.empty,1);assert.ok(foilOpening(s));
 assert.match(foilClue(s),/还击/);assert.equal(brackets(s).length,2);
 const initial=brackets(s);
 b.timer+=.12;e.stun-=.12;
 assert.deepEqual(brackets(s),initial,'reduced brackets do not drift');
 e.stun=0;assert.equal(foilOpening(s),null);
 assert.doesNotMatch(foilClue(s),/还击/);assert.equal(brackets(s).length,0);
 b.timer+=1;e.stun=.72;
 assert.equal(foilOpening(s),null,'unrelated later stun');
 e.stun=0;offerReceipts(s,e,0);tear();
 assert.equal(q.empty,1);assert.equal(q.last.open,undefined);
 assert.equal(ledgerReading(b).stamp,0);assert.equal(brackets(s).length,0);
 assert.match(foilClue(s),/没上当/);
 b.timer=q.nextEmpty;offerReceipts(s,e,0);tear();
 assert.equal(q.empty,2);assert.ok(foilOpening(s));
 e.phaseTime=.25;assert.equal(foilOpening(s),null);assert.equal(brackets(s).length,0);
});

test('only a tearable paper shows the notch, and cancellation and substitution have different outcomes',()=>{
 const early=offer('step',1);
 assert.equal(marks(draw(early.s),'diamond').length,0);
 for(const [keys,blank] of [[['quick','quick','quick'],true],[['charged','quick','step'],false]]){
  const {s,q,b,tear}=offer(keys),target=foilCutTarget(s),at=target.at;
  assert.equal(marks(draw(s),'diamond').length,1);
  assert.match(foilClue(s),blank?/可作废/:/可改招/);
  const angle=[0,PI*.5,PI,PI*1.5].find(a=>{
   const p=ahead(at,a+PI,2.153);return clear(p,.62,s.id)&&lineFree(s.id,p,at,.29);
  });
  assert.ok(Number.isFinite(angle));
  Object.assign(s.p,ahead(at,angle+PI,2.153));
  assert.equal(cutReceipt(s,{a:angle},{spread:.8,reach:3,art:true}),false);
  assert.equal(cutReceipt(s,{a:angle},{spread:.8,reach:3}),true);
  assert.equal(foilCutTarget(s),null);assert.equal(marks(draw(s),'diamond').length,0);
  assert.match(foilClue(s),blank?/作废/:/不能再改/);
  b.timer=q.order.at+foilHold-.009;
  assert.equal(ledgerReading(b).stamp>0,!blank);
  tear();
  assert.equal(ledgerReading(b).stamp>0,!blank);
  assert.equal(b.strokes.length,blank?0:1);
  assert.equal(q.last.key,blank?'blank':'charged');
 }
 const late=offer('quick');late.b.timer+=foilHold-.009;
 assert.equal(foilCutTarget(late.s),null);assert.doesNotMatch(foilClue(late.s),/可作废|可改招/);
 assert.equal(marks(draw(late.s),'diamond').length,0);
});

test('newly recorded ink cannot overwrite a locked receipt or join the two torn halves',()=>{
 const {b,q}=offer('step');
 q.trace={key:'quick',at:b.timer,x:0,y:0};
 assert.equal(ledgerTrail(b),null);
 q.order=null;
 q.last={at:b.timer,cut:2};
 assert.equal(ledgerTrail(b,true),null);
 b.timer+=.44;
 assert.equal(ledgerTrail(b,true).key,'quick');
});

test('the surviving second receipt keeps its count, actual endpoints and locked direction',()=>{
 for(const key of ['quick','step']){
  const {s,b,e,tear}=offer(key);tear();b.timer+=.6;
  const pad=s.p.r*.226,[first,follow]=b.strokes;
  assert.equal(marks(draw(s,first),'segment').length,2);
  const reply=draw(s,follow);
  assert.equal(marks(reply,'segment').length,4);
  b.strokes=[follow];e.x+=1.1;s.p.y+=2;
  assert.deepEqual(draw(s,follow),reply);
  const [[x,y],,[u,v]]=reply[0].args[0];
  const edge=(length,width)=>ahead(ahead(follow,follow.a,length),follow.a+PI/2,width);
  close(dist({x,y},edge(-pad,-follow.r-pad)),0);
  close(dist({x:u,y:v},edge(follow.reach+pad,follow.r+pad)),0);
  assert.ok(!touched(follow,edge(follow.reach+pad+.002,0),pad));
  assert.ok(draw(s,{...follow,t:follow.life-.001})[0].alpha>=.72);
  follow.hit=true;assert.deepEqual(draw(s,follow),[]);
 }
});

test('the guard cue belongs to the copied brace, never to an equally close quick cut',()=>{
 for(const key of ['brace','quick']){
  const {s,b,tear}=offer(key);tear();
  const z=b.strokes[0],hp=s.p.hp;
  Object.assign(s.p,ahead(z,z.a,2),{guard:.22});
  z.t=z.wind-.001;
  const shield=marks(draw(s,z),'shape').filter(q=>q.args[0].length===5);
  assert.equal(shield.length,key==='brace'?1:0);
  ruleStep(s,.005);
  assert.ok(z.hit);assert.equal(s.stats.guards,key==='brace'?1:0);
  assert.equal(s.p.hp,key==='brace'?hp:hp-18);
  assert.deepEqual(draw(s,z),[]);
 }
});

test('the square seal has just one full outline, and the copied ring leaves the real opening clear',()=>{
 const charge=offer('charged');charge.tear();
 const z=charge.b.strokes[0],pad=charge.s.p.r*.226;
 const marks=draw(charge.s,z);
 assert.equal(marks.filter(x=>x.args[0].length===4).length,2,'one contrast-backed perimeter');
 for(const [x,y] of marks[0].args[0])close(dist(z,{x,y}),Math.SQRT2*(z.r+pad));
 const form=offer('form');form.tear();
 const ring=form.b.strokes[0];
 for(const [x,y] of draw(form.s,ring)[0].args[0]){
  close(Math.abs(dist(ring,{x,y})-ring.r),ring.reach+pad);
  assert.ok(Math.abs(wrap(direction(ring,{x,y})-ring.a))>=ring.gap-1e-6);
 }
 assert.ok(!touched(ring,ahead(ring,ring.a,ring.r),pad));
 assert.ok(touched(ring,ahead(ring,ring.a+ring.gap+.04,ring.r),pad));
});

test('both beads keep their engraving and real landing radius through release, late entry and consumption',()=>{
 const {s,b,q,e}=offer('step');
 q.order=null;
 const a=e.attack={id:'tallySeal',wind:1.029,recovery:.62};
 assert.ok(stageBossVerb(s,e,a));
 const [first,reply]=b.strokes;
 const pending={...first,t:first.wind+.001};
 assert.equal(receiptLive(pending),false);
 assert.equal(marks(draw(s,pending),'circle').length,0);
 releaseBossVerb(s,e,a);
 const high=draw(s,{...reply,t:first.wind},true);
 const low=draw(s,{...reply,t:reply.wind-.1},true);
 assert.ok(marks(high,'diamond')[0].args[1]<marks(low,'diamond')[0].args[1]);
 for(const bead of [first,reply]){
  const hit={...bead,t:bead.life-.001},commands=draw(s,hit);
  assert.ok(receiptLive(hit)&&commands[0].alpha>=.72);
  for(const [x,y] of commands[0].args[0])close(dist({x,y},bead),bead.r+s.p.r*.226);
  assert.equal(marks(commands,'segment').length,5*bead.verbStep+1);
  assert.deepEqual(draw(s,{...hit,hit:true}),[]);
  assert.deepEqual(draw(s,{...hit,cut:true}),[]);
 }
});
