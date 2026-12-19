import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import * as T from '../src/vendor/three.min.js';
import {areas,inside,tideLand,lineDist,dist} from '../src/game/land.js';
import {gradeSupport} from '../src/game/tide/ground.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {creeks,crossings,islands} from '../src/game/ebb/delta.js';
import {lockAt,lockGear,lockCourt} from '../src/game/ebb/lock-layout.js';
import {shiftCard} from '../src/game/ebb/lock-watch.js';
import {banks,shoreProps} from '../src/game/ebb/banks.js';
import {lockGearSeats,lockSeatScale,lockSeatTop,lockSeatFront,buildLockBrackets,mountLockGear} from '../src/game/ebb/lock-gear-seat.js';
import {sameNightOrders} from './night-lock-replay.mjs';
import {passage} from './ebb-pilot.mjs';

const bank=islands[lockCourt],room=areas[lockCourt],seats=lockGearSeats(bank);
const world=([x,y])=>({x:x+bank.x,y:y+bank.y});
const gates=0x7fffffff;
const scalar=(value,lo,hi,pad=.001)=>value>=lo-pad&&value<=hi+pad;
test('two existing wall sections carry the brackets, outside every original approach and nearby route level',()=>{
 const way=crossings.WatchHandoffWalk,old=way.points.map(([x,y])=>({x,y}));
 const nearest=p=>Math.min(...old.slice(1).map((q,i)=>lineDist(p,old[i],q)))-way.width*.5;
 assert.deepEqual(seats.map(q=>q.i),[0,13]);
 const floorCheck=[];
 for(const s of seats){
   for(const x of [-1.35,-.87,0,.87,1.35]){
     assert.ok(inside(room,world(s.at(x,-.16)),0),'brace starts on the original retaining wall side');
     assert.ok(!inside(room,world(s.at(x,.03)),0),'loading bed takes no original land');
   }
   let what=0,min=Infinity;
   for(let x=-1.4;x<=1.401;x+=.081)for(let d=.035;d<=2.995;d+=.081){
     const pos=world(s.at(x,d));min=Math.min(min,nearest(pos));
     // Include both the adjacent upper room and the old low AxleLanding.
     for(let i=0;i<=30;i++){
       const floor=-2.4+i*.16,p={...pos,floor,openRoutes:gates};
       assert.ok(!tideLand.support(p,.377,p)&&!gradeSupport(p,.377,floor),JSON.stringify({edge:s.i,p}));
       what++;
     }
   }
   assert.ok(min>1.15,JSON.stringify({edge:s.i,min}));
   floorCheck.push(what);
   let points=0,deck=0;
   buildLockBrackets({cap(poly,h){
     if(h===lockSeatTop){deck++;assert.equal(poly.length,4);}
   },side(){},facet(poly){
     assert.ok(poly.every(([,y])=>scalar(y,-2.4,lockSeatTop)));
     assert.ok(poly.some(([x,y,z])=>y<-1.9&&inside(room,world([x,z]),0)));
     points+=poly.length;
   }},[s]);
   assert.equal(deck,1);assert.ok(points>=20);
 }
 assert.ok(floorCheck.every(q=>q>30000));
 // The toe and low axle can overlap even though neither player's centre
 // can stand there. Include both corners exactly and survey bare support.
 const samples=(lo,hi,n)=>Array.from({length:n+1},(_,i)=>lo+(hi-lo)*i/n);
 for(const s of seats)for(const x of samples(-1.35,1.35,84))for(const d of samples(.027,lockSeatFront,88)){
   const pt=world(s.at(x,d));
   for(const floor of [-1.95,-1.21,-.783,-.67,-.51,0,.53,.9,1.6]){
     const q={...pt,floor,openRoutes:gates};
     assert.ok(!tideLand.support(q,.001,q)&&!gradeSupport(q,.001,floor),JSON.stringify({edge:s.i,q,x,d}));
   }
 }
});

test('the actual old fixed soles meet the top in both placements while the original spindle can rotate',async()=>{
 const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const raw=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
 const {scene}=await new T.GLTFLoader().setMeshoptDecoder(T.MeshoptDecoder).parseAsync(raw,'');
 const proto=scene.getObjectByName('NightSluiceWorks');assert.ok(proto);
 const readOnly=new T.Group(), mounted=[];
 const watch=mountLockGear(bank,(id,x,z,size,yaw,h)=>{
   assert.equal(id,'NightSluiceWorks');
   const root=proto.clone(true);root.position.set(x,h,z);root.rotation.y=yaw;root.scale.setScalar(size);
   mounted.push(root);readOnly.add(root);return root;
 },()=>({cap(){},side(){},facet(){},bake:()=>new T.Group()}),null,readOnly);
 const bases=mounted.map(q=>q.position.toArray());
 watch({row:1,stage:1,counter:'divert'},null);
 assert.ok(mounted.every(q=>q.getObjectByName('NightSluiceSpool').rotation.x>1));
 assert.deepEqual(mounted.map(q=>q.position.toArray()),bases);
 watch(null,{gauge:.9,lever:.45});assert.deepEqual(mounted.map(q=>q.position.toArray()),bases);
 const neighbours=shoreProps(bank).map(q=>({...q,key:typeof q.type==='string'?q.type:'BronzeLock',h:-.14}));
 neighbours.push({...banks[lockCourt].boat,key:'ReedFerry',h:-1.614,scale:.863});
 for(const seat of seats){
   const shell=proto.clone(true),foot=shell.getObjectByName('NightSluiceFoot');
   const spindle=shell.getObjectByName('NightSluiceSpool');
   assert.ok(foot?.geometry&&spindle?.geometry);
   shell.position.set(seat.head[0],seat.root,seat.head[1]);shell.rotation.y=seat.yaw;shell.scale.setScalar(lockSeatScale);
   const max=[];
   for(const a of [-2.046,-.991,-.252,0,.991,2.046]){
     spindle.rotation.x=a;shell.updateMatrixWorld(true);
     let footMin=Infinity,footN=0;
     for(const mesh of [foot,spindle]){
       const pos=mesh.geometry.attributes.position;
       for(let j=0;j<pos.count;j++){
         const q=new T.Vector3().fromBufferAttribute(pos,j).applyMatrix4(mesh.matrixWorld);
         const dx=q.x-seat.head[0],dz=q.z-seat.head[1],u=dx*Math.cos(seat.yaw)-dz*Math.sin(seat.yaw),v=1.96-(dx*Math.sin(seat.yaw)+dz*Math.cos(seat.yaw));
         assert.ok(Math.abs(u)<1.35&&v>1.05&&v<lockSeatFront-.07,JSON.stringify([a,u,v]));
         if(mesh===foot){footMin=Math.min(footMin,q.y);footN++;}
       }
     }
     assert.ok(Math.abs(footMin-lockSeatTop)<.0001);assert.ok(footN>500);
     max.push(footMin);
   }
   assert.ok(max.every(y=>y===max[0]),'the winding spool never lifts the fixed machine off its bracket');
   for(const q of neighbours){
     const model=scene.getObjectByName(q.key).clone(true);model.position.set(q.x,q.h,q.y);model.rotation.y=q.yaw;model.scale.setScalar(q.scale);model.updateMatrixWorld(true);
     let x0=Infinity,x1=-Infinity,v0=Infinity,v1=-Infinity;
     model.traverse(m=>{
       const p=m.geometry?.attributes.position;if(!p)return;
       for(let j=0;j<p.count;j++){
         const v=new T.Vector3().fromBufferAttribute(p,j).applyMatrix4(m.matrixWorld);
         const x=v.x-seat.wall[0],y=v.z-seat.wall[1],co=Math.cos(seat.yaw),si=Math.sin(seat.yaw);
         const u=x*co-y*si, out=-x*si-y*co;
         x0=Math.min(x0,u);x1=Math.max(x1,u);v0=Math.min(v0,out);v1=Math.max(v1,out);
       }
     });
     assert.ok(x0>1.35||x1<-1.35||v0>lockSeatFront||v1<-.19,[seat.i,q.key,x0,x1,v0,v1].join());
   }
 }
});

const root=process.env.EAVES_FIXTURE;
const paths=['249-native-original-duo-before-handoff.json','249-native-duo-won.json'];
test('both real original routes still win, sign once and return; old centres remain legal ground', {skip:!root||paths.some(f=>!existsSync(resolve(root,f)))},()=>{
 const read=f=>JSON.parse(readFileSync(resolve(root,f)));
 const first=read(paths[0]),win=read(paths[1]);
 assert.ok(validCheckpoint(first)&&validCheckpoint(win));
 passage({fromCheckpoint:win,collect:false,sideTrip({s,walk}){
   for(const [x,y] of lockGear){
     const p={x:x+lockAt[0],y:y+lockAt[1]};
     walk(p,.06);const saved=checkpoint(s);assert.ok(dist(p,s.p)<.06&&validCheckpoint(saved));
     const reopened=new Crossing(saved.state.seed,saved,{},{});reopened.resume();
     if(reopened.s.panel?.type==='wake')reopened.press('accept');
     assert.ok(dist(s.p,reopened.s.p)<.001);
   }
 }});
 for(const r of sameNightOrders(first)){
   assert.ok(r.win&&r.first[0]===r.order&&r.ledger===r.order);
   assert.ok(r.styles.includes(r.order==='gauge'?'hingeSweep':'driftPin'));
   const j=new Crossing(first.state.seed,structuredClone(first),{},{});j.resume();
   for(const q of r.tape){
     if(typeof q==='string')j.press(q);
     else{const [n,x,y,f]=q;for(let k=0;k<n;k++)j.step({x,y,light:!!(f&1),heavy:!!(f&2),guard:!!(f&4)});j.s.notes.length=0;}
   }
   const packed=checkpoint(j.s);
   assert.ok(validCheckpoint(packed));
   passage({fromCheckpoint:packed,collect:false,sideTrip({s,walk,roam,wait,command}){
     const money=s.cash; walk(shiftCard(s),.51);command('interact');wait(35);
     assert.equal(s.cash,money+31);assert.ok(s.tide.arc.lockSigned);
     command('interact');wait(35);assert.equal(s.cash,money+31);
     for(const n of ['WharfTrestle',lockCourt])roam(n,[creeks[s.id].find(q=>q.to===n&&q.path.slug==='WatchHandoffWalk')]);
     assert.equal(s.cash,money+31);assert.equal(s.p.hp,110);assert.ok(validCheckpoint(checkpoint(s)));
   }});
 }
});
