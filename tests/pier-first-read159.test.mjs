import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,inside,tideLand} from '../src/game/land.js';
import {pierRead,pierLead,pierRouteCenter} from '../src/game/tide/pier-read.js';
import {harborSkin} from '../src/game/tide/harbor-stage.js';
const s={id:'Docks',tide:{letter:false}};
test('the readable wharf stones follow the real support and the look-ahead yields before the first fight',()=>{
 for(let y=50.5;y<64.35;y+=.125){
  const x=pierRouteCenter(y),p={x,y,floor:0};
  assert.ok(inside(areas.Docks,p,.06));
  assert.ok(tideLand.support(p,.393,p));
  assert.ok(harborSkin(x,y).edge>.393&&p.floor===0);
  assert.ok(pierRead(x,y).inside&&!pierRead(x+3.1,y).inside);
  assert.notEqual(pierRead(x,y).color,pierRead(x+3.1,y).color);
  for(const portrait of [true,false]){
   assert.ok(Math.abs(pierLead(s,p,portrait)-pierLead(s,{...p,y:y+.11},portrait))<.06);
  }
 }
 assert.ok(pierLead(s,{x:0,y:59.85,floor:0},false)<-1.94);
 for(const p of [{x:8.3,y:60,floor:0},{x:0,y:50.95,floor:0},{x:0,y:62,floor:-1.28}])
  assert.equal(pierLead(s,p,false)||0,0);
 assert.equal(pierLead({...s,fight:{key:'pier'}},{x:0,y:55,floor:0},false),0);
 assert.equal(pierLead({...s,tide:{letter:true}},{x:0,y:59.85,floor:0},false),0);
});
