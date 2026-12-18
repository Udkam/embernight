import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {crossings,creeks,roadAllowed} from '../src/game/ebb/delta.js';
import {areas,inside,nearestSafe,tideLand} from '../src/game/land.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {mountSpillMouth,spillMouthLip} from '../src/game/ebb/warm-tail.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const way=crossings.PotWarmTail,fixture=process.env.EAVES_FIXTURE;
const load=n=>JSON.parse(readFileSync(fixture+'/'+n,'utf8'));
function mouth(id){
 const o=areas[id],parts=[];
 const batch=()=>({tri:[],facet(p){this.tri.push(p);},bake(){return {tri:this.tri,visible:true};}});
 const draw=mountSpillMouth(o,{add(...x){parts.push(...x);}},batch,null,way,s=>roadAllowed(s,way));
 return {o,parts,draw,lip:spillMouthLip(o,way)};
}
const roomRoad=id=>creeks[id].find(z=>z.path.slug===way.slug).path.points;
function axis(id){
 const [a,b]=roomRoad(id),l=Math.hypot(b[0]-a[0],b[1]-a[1]);
 return {a,u:(b[0]-a[0])/l,v:(b[1]-a[1])/l};
}
function attempt(s,walk,wait){
 const id=s.id,{a,u,v}=axis(id);assert.ok([way.street,way.end].includes(id));
 walk(nearestSafe(id,{x:a[0],y:a[1]},.48),.41);wait(112,{x:u,y:v});
 const x=s.p.x-a[0],y=s.p.y-a[1],side=y*u-x*v,along=x*u+y*v,lip=spillMouthLip(areas[id],way);
 assert.equal(s.id,id);assert.equal(s.p.floor,0);assert.ok(!s.fight&&!roadAllowed(s,way));
 const gap=lip.rim(side)+.086-along;
 assert.ok(gap>s.p.r&&gap-s.p.r<.16,JSON.stringify({id,side,along,gap,body:s.p.r}));
 assert.ok(validCheckpoint(checkpoint(s)));
}

test('each original shutter follows the exact stone lip, with its frames off the current dry floor',()=>{
 for(const id of [way.street,way.end]){
   const {o,parts,lip}=mouth(id);
   for(const [kind,q] of parts.entries())for(const face of q.tri)for(let j=1;j<face.length-1;j++){
     const tri=[face[0],face[j],face[j+1]];
     for(let i=0;i<=12;i++)for(let k=0;k<=12-i;k++){
       const u=i/12,v=k/12,[x,,y]=tri[0].map((n,l)=>n+(tri[1][l]-n)*u+(tri[2][l]-n)*v);
       const p={x:x+o.x,y:y+o.y};
       assert.ok(!inside(o,p,.0001));
       if(!kind)assert.ok(gradeProfile(way.winter,p.x,p.y).edge<-.24);
     }
   }
   assert.ok(lip.cleats.length>=4,'honour the actual angled/bent lip');
 }
});

test('closed shutters align with actual stopped feet, and one earned condition cannot release the mouth',
 {skip:!fixture},()=>{
  for(const file of ['130-mouth-closed.json','241-native-Wither-first-victory.json','290-pots-only-legitimate.json']){
    const old=load(file);assert.ok(validCheckpoint(old));
    passage({fromCheckpoint:old,sideTrip({s,walk,wait}){
      const pre=[s.cash,s.p.hp],flag=s.tide.arc.workshops.includes('TwinPots'),won=s.tide.ledger.undertowWither==='won';
      assert.notEqual(flag,won,'one condition only');
      const a=mouth(s.id);a.draw(s);
      assert.ok(a.parts[1].visible);attempt(s,walk,wait);assert.deepEqual([s.cash,s.p.hp],pre);
      const [x,y]=way.points[2];assert.ok(!tideLand.support({x,y},s.p.r,{...s.p,floor:-1.4}));
    }});
  }
});

test('released old mouth and mid-water saves traverse both ways without the now-hidden shutter or a new reward',
 {skip:!fixture},()=>{
 for(const file of ['130-mouth-open.json','130-water-cut-current-height.json']){
  const old=load(file);assert.ok(validCheckpoint(old));
  passage({fromCheckpoint:old,sideTrip({s,walk}){
   const cash=s.cash,at=way.points.map(([x,y])=>({x,y}));
   assert.ok(roadAllowed(s,way));
   for(const id of [way.street,way.end]){
     const a=mouth(id);a.draw(s);assert.ok(!a.parts[1].visible);
   }
   if(file.endsWith('open.json'))assert.equal(s.p.floor,0);else assert.ok(s.p.floor<-1.3);
   for(const p of at.slice(file.endsWith('open.json')?0:2))walk(p,.42);
   assert.equal(s.id,way.end);assert.equal(s.p.floor,0);
   for(const p of at.toReversed())walk(p,.42);
   assert.equal(s.id,way.street);assert.equal(s.p.floor,0);
   assert.equal(s.cash,cash);assert.ok(validCheckpoint(checkpoint(s)));
  }});
 }
});
