import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {crossings,roadAllowed} from '../src/game/ebb/delta.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {buildBackstage} from '../src/game/ebb/backstage-set.js';
import {legacyGradeFloor,gradeSupport} from '../src/game/tide/ground.js';
import {tideLand} from '../src/game/land.js';
import {letterGantry} from '../src/game/ebb/backstage.js';

const way=crossings[letterGantry],r=way.silk;
const old=process.env.EAVES_FIXTURE;
const load=n=>JSON.parse(readFileSync(old+'/'+n+'.json')).state;
const peak=r.points.find(p=>p[2]===1.43);

test('restored film keeps the archived gate and carries real usable widening in both directions',{skip:!old},()=>{
 const yes=load('53-restore-chose'),no=load('53-stay-chose');
 assert(roadAllowed(yes,way)&&!roadAllowed(no,way));
 assert(gradeSupport({x:peak[0],y:peak[1],openRoutes:yes.p.openRoutes},.43,null)?.floor===1.43);
 assert.equal(gradeSupport({x:peak[0],y:peak[1],openRoutes:no.p.openRoutes},.43,null),null);
 assert.equal(legacyGradeFloor({...yes,p:{...yes.p,x:peak[0],y:peak[1],floor:0}}),1.43);
 assert.equal(legacyGradeFloor({...no,p:{...no.p,x:peak[0],y:peak[1],floor:0}}),null);
 for(const coords of [r.points,r.points.toReversed()]){
  let prev=0;
  for(let j=1;j<coords.length;j++)for(let k=0;k<=31;k++){
   const a=coords[j-1],z=coords[j],u=k/31,p={...yes.p,x:a[0]+(z[0]-a[0])*u,y:a[1]+(z[1]-a[1])*u,floor:prev};
   assert(tideLand.support(p,.393,p));assert.ok(Math.abs(p.floor-prev)<.13);prev=p.floor;
  }
  assert.equal(prev,0);
 }
 assert.equal(way.width,3.821);
 assert.ok(Math.max(...r.points.map(p=>p[3]*2))>8.13);
});

test('visible drying press and hanging sheets are all outside supported pedestrian tread',()=>{
 const set=new Set(['423544','9b765a','976e53','524c48','636a79','726775','516176','b9a16d']);
 let n=0;buildBackstage({facet(verts,colour){
  if(!set.has(colour))return;
  for(const [x,_,y] of verts){n++;assert(gradeProfile(r,x,y).edge<-.075,'press face inside the working route '+[x,y]);}
 }},way);
 assert(n>80);
});
