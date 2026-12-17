import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {bearings} from '../src/game/ebb/exposure.js';
import {headAt} from '../src/game/ebb/photometry.js';
import {filmLips,lightSource,mountLightAt} from '../src/game/ebb/darkroom-cues.js';
import {bellPlan,projectionFloor} from '../src/game/ebb/courts.js';
import {ahead,combatClear,dist,direction,lineFree,PI} from '../src/game/land.js';

const read=name=>JSON.parse(readFileSync(new URL(name,import.meta.url)));
const near=read('./ebb-darkroom-edge67.json'),held=read('./ebb-darkroom-signed67.json');
const centre={x:bellPlan.x,y:0,darkroom:true,r:.377};
const room='DryHeart';
function resume(data){
 const j=new Crossing(214,data,{},{});j.resume();return j;
}

test('near every side of the real darkroom, cast directions use movement boundaries and continuous paths',()=>{
 let count=0,seconds=0;
 for(let k=0;k<projectionFloor.length;k++){
   const [x,y]=projectionFloor[k],[u,v]=projectionFloor[(k+1)%projectionFloor.length];
   for(let j=1;j<36;j++)for(const margin of [.41,.58,.86,1.12,1.33]){
     const seam={x:centre.x+x+(u-x)*j/36,y:y+(v-y)*j/36};
     const angle=direction(centre,seam),p={...ahead(seam,angle+PI,margin),r:.377,darkroom:true};
     if(!combatClear(room,centre,p,.377)||dist(p,centre)<5)continue;
     const a=bearings(room,p,angle),q=ahead(p,a,2.64);
     assert.ok(a!=null&&combatClear(room,p,q,.377)&&lineFree(room,p,q,.377));
     assert.ok(combatClear(room,p,ahead(p,a,2.48),.377),'the reel notch is on the same reachable course');
     const a2=bearings(room,p,a+1.387,a,1);
     if(a2!=null&&Math.abs(Math.sin(a2-a))>.487){
       const r=ahead(p,a2,2.64),arrived={...q,darkroom:true};
       assert.ok(combatClear(room,arrived,r,.377)&&lineFree(room,q,r,.377));seconds++;
     }
     count++;
   }
 }
 assert.equal(count,1368);assert.ok(seconds>400);
});

test('a real archived edge approach can stand in the newly chosen exposure and earn exactly one print',()=>{
 assert.ok(validCheckpoint(near)&&validCheckpoint(held));
 const j=resume(near),s=j.s;const start=s.p.hp;assert.equal(start,94);
 j.press('accept');for(let n=0;n<192;n++)j.step({});
 const before=s.serial,prints=s.fight.prints||0;
 let shot;
 for(let n=0;n<195&&!shot;n++){
   j.step({});shot=s.fight.strokes?.find(z=>z.shape==='shade'&&z.id>before);
 }
 assert.ok(shot);
 const witness=ahead(shot,shot.a,2.64);
 assert.ok(combatClear(room,s.p,witness,.377));
 for(let i=0;i<90&&dist(s.p,witness)>.28;i++){
    const a=direction(s.p,witness);j.step({x:Math.cos(a),y:Math.sin(a)});
 }
 assert.ok(dist(s.p,witness)<.34);
 for(let n=0;n<235&&shot.t<shot.wind+.036;n++)j.step({});
 assert.equal(s.p.hp,start);
 assert.equal(s.fight.prints,prints+1);
 assert.ok(shot.rested&&validCheckpoint(checkpoint(s)));
 const old=resume(held),signed=held.state.fight.strokes.find(z=>z.take===2);
 const restored=old.s.fight.strokes.find(z=>z.id===signed.id);
 assert.deepEqual(restored,signed,'a committed old shutter is not quietly moved on resume');
});

test('physical props use signed anchors and never cover the central film notch',()=>{
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const parts=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
 for(const name of ['DarkroomShutter67','DarkroomTracePlate67','DarkroomFilmLip67','DarkroomAperture67',
  'DarkroomShutterLeafNear67','DarkroomShutterLeafFar67'])assert.equal(parts.filter(q=>q.name===name).length,1,name);
 const lens=held.state.fight.strokes.find(z=>z.take===2);
 assert.equal(+dist(lightSource(lens),lens).toFixed(2),3.74);
 assert.equal(mountLightAt(lens),combatClear(room,centre,lightSource(lens),.427));
 const z={x:centre.x,y:centre.y,a:.13,wind:1.2,life:2.4,t:1.7,span:5.631,door:2.48,gap:1.198};
 const q=ahead(z,z.a,headAt(z)),gap=ahead(q,z.a+PI/2,z.door);
 for(const lip of filmLips(z)){assert.ok(lip);assert.ok(dist(gap,lip.p)>z.gap);}
});
