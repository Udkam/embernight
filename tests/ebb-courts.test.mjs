import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,clear,local,dist,move,pathAround,direction,cos,sin,TAU} from '../src/game/land.js';
import {islands,last,creeks,books} from '../src/game/ebb/delta.js';
import {courts,bellPlan,finalKey,darkKey,stations} from '../src/game/ebb/courts.js';
import {refugeAt} from '../src/game/ebb/belltower.js';
import {routeStatus,travelClue} from '../src/game/ebb/spurs.js';

test('twenty-seven distinct boss courts, no dead doorway or fake obstruction',()=>{
 const wards=Object.values(islands).filter(o=>o.boss);
 const profiles=new Set(wards.map(o=>JSON.stringify(o.props)));
 assert.equal(wards.length,27);
 assert.equal(profiles.size,27);
 for(const o of wards){
  assert.ok(courts[o.id]);
  for(const w of areas[o.id].walls)assert.ok(dist(w,o)>2&&o.props.some(([x,y,r])=>w.r===r&&Math.abs(w.x-x-o.x)<.002&&Math.abs(w.y-y-o.y)<.002));
  for(const {path} of creeks[o.id]){
    const [x,y]=path.points[0],q={x,y};
    assert.ok(clear(q,.475,o.id));
    assert.ok(pathAround(o.id,q,o).length);
  }
 }
});
test('the shared bell-room floor, not an extra stage, opens a paired movement limit',()=>{
 const place=areas[last],area=place.edge.reduce((d,p,i,a)=>{
   const q=a[(i+1)%a.length];
   return d+((p.x-place.x)*q.y-(q.x-place.x)*p.y)/2;
 },0);
 assert.ok(area>1300);
 const a={...local(last,[0,0]),r:.38,courtInner:true};
 move(a,20,0,last,true);assert.ok(dist(place,a)<=11.042);
 a.courtInner=false;
 move(a,7,0,last);assert.ok(dist(place,a)>17);
 const b={...a,darkroom:true};
 move(b,-6,0,last);assert.ok(dist(place,b)<14.03);
 assert.ok(clear(b,.38,last));
});
test('eighth bell stations all survive position probing from centre, edges and the bridge approaches',()=>{
 for(const k of stations)assert.ok(clear(k,2.759,last));
 let reach=0,stationsUsed=new Set();
 for(let k=0;k<24;k++)for(const r of [.1,5.1,9.81,11.44,14.58,16.48,18.1]){
   const q=local(last,[r*cos(TAU*k/24),r*sin(TAU*k/24)]);
   if(!clear(q,.411,last))continue;
   const v=refugeAt(q,k,k%2?1:-1);
   assert.ok(v.distance<17.9&&v.index>=0);
   assert.ok(clear(v.q,2.759,last));
   assert.ok(v.path.length&&dist(v.path.at(-1),v.q)<.002);
   assert.ok(dist(v.q,bellPlan)>15);
   stationsUsed.add(v.index);reach++;
 }
 assert.ok(reach>144&&stationsUsed.size===8);
});
test('the route board follows the real ferry and district victories, not a separate quest flag',()=>{
 const s={tide:{ledger:{},arc:{secrets:[],ferries:[],chartRoute:'seals'}}};
 assert.equal(routeStatus(s)?.id,'Washbank');
 s.tide.arc.chartRoute='letters';assert.equal(routeStatus(s)?.id,'Catch');
 s.tide.arc.ferries.push('cog');assert.equal(routeStatus(s)?.id,'Pendula');
 assert.match(travelClue(s,'Pendula'),/折渡/);
 s.tide.ledger.undertowPendula='won';s.tide.arc.secrets.push('cog');
 assert.equal(routeStatus(s)?.id,'Catch');
 const seal=books[4].rows[5][0];s.tide.ledger['undertow'+seal]='won';
 assert.equal(routeStatus(s)?.id,'Dust');
});

