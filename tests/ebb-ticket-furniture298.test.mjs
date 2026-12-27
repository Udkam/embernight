import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {marketWindow} from '../src/game/ebb/foil.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {crossings,roadAllowed,islands,creeks} from '../src/game/ebb/delta.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {ticketFurniture,ticketFurnitureBlocked,ticketWorkingFloor} from '../src/game/ebb/ticket-furniture.js';
import {tideLand} from '../src/game/land.js';
import {passage} from './ebb-pilot.mjs';

test('the plain work floor fits wholly on the old ticket island and leaves both mouths unchanged',()=>{
 const o=islands.UnlitToll;
 const fill=[];
 ticketWorkingFloor({cap(poly,h,colour,glow){fill.push({poly,h,colour,glow});}});
 assert.equal(fill.length,11);
 const [desk,parcel]=ticketFurniture;
 assert.equal(desk.asset,'ReceiptCounter');assert.equal(parcel.asset,'NightTillParcels');
 assert.equal(desk.yaw,.55);assert.equal(desk.scale,.81);
 for(const e of ticketFurniture)assert.ok(ticketFurnitureBlocked({x:o.x+e.x,y:o.y+e.y}));
 for(const m of fill){
  assert.ok(m.h<=.008&&m.glow===0);
  for(const [x,y] of m.poly)assert.equal(tideLand.site({x:x+o.x,y:y+o.y},.377),'UnlitToll');
 }
 for(const {path} of creeks[o.id]){
  const [x,y]=path.points[0];
  assert.ok(!ticketFurnitureBlocked({x,y},.377));
  assert.ok(fill.flatMap(q=>q.poly).every(([a,b])=>Math.hypot(o.x+a-x,o.y+b-y)>1.57));
 }
});

function directWalk(j,to,range=.19){
 for(let i=0;i<2700;i++){
  const p=j.s.p,x=to.x-p.x,y=to.y-p.y,d=Math.hypot(x,y);
  if(d<range)return;
  j.step({x:x/d,y:y/d});
 }
 assert.fail('blocked while walking '+JSON.stringify([to,j.s.p.x,j.s.p.y,j.s.id]));
}
function restore(cp){
 assert.ok(validCheckpoint(cp));
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 for(let i=0;i<480&&j.s.countdown;i++)j.step({});
 return j;
}

test('a live traveller rounds both sides of the stamp desk and can stamp from outside the object',()=>{
 const r=passage({seed:214,order:[4],slots:[0,1,2,3,4,5],rim:false,collect:false,finish:false,market:true,
  stop:'Firetrail-won',snap:['Firetrail-won']});
 const cp=r.images.find(([id])=>id==='Firetrail-won')[1];
 const q=passage({fromCheckpoint:cp,collect:false,finish:false,sideTrip({s,roam}){
  roam('UnlitToll',[creeks.Firetrail.find(q=>q.to==='UnlitToll')]);
 }});
 const before=checkpoint(q.j.s);
 for(const side of [-1,1]){
  const j=restore(before),s=j.s,c=marketWindow(s),exit=crossings.EarlyMarket.points[0];
  assert.ok(!roadAllowed(s,crossings.EarlyMarket));
  directWalk(j,{x:c.x+3.2,y:c.y});
  directWalk(j,{x:c.x+2.9,y:c.y+side*1.8});
  directWalk(j,{x:c.x+side*.68,y:c.y+side*1.29});
  const at=deepSignal(s);
  assert.equal(at?.id,'marketWindow');
  assert.equal(at?.action,'盖早到章');
  assert.ok(!ticketFurnitureBlocked(s.p,s.p.r-.005));
  const cash=s.cash;
  j.press('interact');
  assert.ok(roadAllowed(s,crossings.EarlyMarket));
  assert.equal(s.cash,cash);
  directWalk(j,{x:exit[0],y:exit[1]});
  assert.ok(validCheckpoint(checkpoint(s)));
 }
});

const proof=process.env.EAVES_FIXTURE;
test('legitimate old imports recorded inside the old table and parcel recover near the same story point',{skip:!proof},()=>{
 const file=JSON.parse(readFileSync(proof+'/298-old-facf0cf-ticket-route.json','utf8'));
 for(const [key,cp] of Object.entries(file.entries)){
  const old=cp.state;
  assert.ok(ticketFurnitureBlocked(old.p,0));
  const j=restore(cp),s=j.s;
  assert.equal(s.id,old.id);
  assert.equal(s.p.floor,old.p.floor);
  const move=Math.hypot(s.p.x-old.p.x,s.p.y-old.p.y);
  assert.ok(move>.3&&move<1.08,JSON.stringify([key,move]));
  assert.ok(!ticketFurnitureBlocked(s.p,s.p.r-.002));
  assert.equal(s.cash,old.cash);
  assert.equal(s.tide.arc.marketOpen,old.tide.arc.marketOpen);
  assert.equal(s.tide.arc.marketReceipt,old.tide.arc.marketReceipt);
  assert.deepEqual(s.tide.ledger,old.tide.ledger);
  assert.ok(validCheckpoint(cp)&&validCheckpoint(checkpoint(s)));
  if(key!=='parcel')assert.equal(deepSignal(s)?.id,'marketWindow');
  const c={x:s.p.x,y:s.p.y+.83};directWalk(j,c,.51);
  assert.ok(validCheckpoint(checkpoint(s)));
 }
});
