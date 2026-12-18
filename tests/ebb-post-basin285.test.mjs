import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {areas,inside,nearestSafe,tideLand} from '../src/game/land.js';
import {crossings,creeks,roadAllowed} from '../src/game/ebb/delta.js';
import {gradeSupport,legacyGradeFloor} from '../src/game/tide/ground.js';
import {postSortingWay} from '../src/game/ebb/ink-waterways.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';

const w=crossings[postSortingWay],west={x:410.665,y:-108.109},east={x:417.035,y:-108.109};
const water={x:407.8,y:-108.109},floor=p=>gradeSupport(p,.377,null)?.floor;
test('the postal transfer basin adds a true lower crosswalk while leaving both existing doors flat',()=>{
 assert.equal(w.gate,undefined);assert.ok(!Object.hasOwn(crossings.LetterReturn,'ink'));
 for(const [i,room] of ['Cutcloud','Posthouse'].entries()){
   const [x,y]=w.points[i?2:0],p={x,y};
   assert.ok(inside(areas[room],p,.377));assert.equal(floor(p),0);
 }
 assert.ok(floor(west)<-1.06&&floor(east)<-1.06);
 assert.ok(Math.abs(floor(west)-floor(east))<.05);
 assert.equal(floor(water),undefined);
 assert.equal(legacyGradeFloor({id:'Posthouse',p:{...west,floor:0}}),null,'never upgrade a forged old save on the new bay');
 for(const p of [west,east])assert.ok(!tideLand.support({...p},.377,{...p,floor:0}));
});

for(const [from,to,name] of [
 ['Posthouse','Cutcloud','246-posthouse-legally-letter-taken.json'],
 ['Cutcloud','Posthouse','246-native-posthouse-Cutcloud.json']
]){
 test(from+' walks down to both working edges, leaves, returns and restores old feet without changing the letter',
  {skip:!process.env.EAVES_FIXTURE},()=>{
   const load=n=>JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/'+n,'utf8'));
   const route=creeks[from].find(z=>z.path.slug===postSortingWay).path;
   const point=(room,row)=>nearestSafe(room,{x:row[0],y:row[1]},.49);
   const own=point(from,route.points[0]),other=point(to,route.points.at(-1));
   const middle={x:413.885,y:-108.109},sleep=[];
   for(const first of [name,'285-old-mid-from-'+from+'.json']){
     const old=load(first);assert.ok(validCheckpoint(old)&&old.state.id===from);
     passage({fromCheckpoint:old,sideTrip({s,walk}){
       if(first===name)walk(own,.37);
       else{
         assert.equal(old.state.p.floor,0);
         assert.equal(s.p.x,old.state.p.x);assert.equal(s.p.y,old.state.p.y);
         assert.ok(s.p.floor<-1.06);
       }
       const prior=JSON.stringify([s.cash,s.p.hp,s.stats.coins,s.tide.arc,s.tide.chronicle]);
       const reels=roadAllowed(s,crossings.LetterReturn);
       walk(middle,.23);walk(west,.23);
       assert.ok(s.p.floor<-1.06&&!tideLand.support({...water},s.p.r,s.p));
       const cp=checkpoint(s);assert.ok(validCheckpoint(cp));sleep.push(cp);
       walk(east,.23);assert.ok(s.p.floor<-1.06);walk(middle,.23);
       walk(other,.37);assert.equal(s.id,to);assert.equal(s.p.floor,0);
       walk(middle,.23);walk(own,.37);assert.equal(s.id,from);assert.equal(s.p.floor,0);
       assert.equal(roadAllowed(s,crossings.LetterReturn),reels);
       assert.equal(JSON.stringify([s.cash,s.p.hp,s.stats.coins,s.tide.arc,s.tide.chronicle]),prior);
     }});
   }
   for(const cp of sleep)passage({fromCheckpoint:cp,sideTrip({s,walk}){
     assert.ok(s.p.floor<-1.06);
     assert.equal(s.p.x,cp.state.p.x);assert.equal(s.p.y,cp.state.p.y);
     walk(middle,.23);walk(other,.37);assert.equal(s.id,to);assert.equal(s.p.floor,0);
   }});
 });
}
