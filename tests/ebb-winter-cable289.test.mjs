import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from '../src/vendor/three.min.js';
import {crossings,creeks,islands,roadAllowed,keyhole,finished} from '../src/game/ebb/delta.js';
import {winterControl,winterOpen} from '../src/game/ebb/winter-banks.js';
import {winterCableRoute,winterCableMoor,winterCoil,drawWinterCable} from '../src/game/ebb/winter-cable.js';
import {mountWinterControl} from '../src/game/ebb/winter-set.js';
import {ebbEstuarySurface} from '../src/game/ebb/depth.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {tideLand,nearestSafe} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';

const way=crossings.BehindIceWeir;
const fromEnv=process.env.EAVES_FIXTURE;
const load=n=>JSON.parse(readFileSync(fromEnv+'/'+n,'utf8'));
function mount(){
 const batch=()=>({polys:[],facet(v){this.polys.push(v);},bake(){const g=new T.Group();g.userData.polys=this.polys;return g;}});
 const group=new T.Group();
 const draw=mountWinterControl(islands.Moraine,group,batch,null);
 return {draw,wire:group.getObjectByName('BehindIceWeirHaulCord')};
}
test('the single released rope starts on the old coil and lands on the actual ice-wall lip, not a bridge or the water',()=>{
 const profile=way.winter,a=winterCableRoute(profile),tie=winterCableMoor(profile);
 assert.deepEqual(a[0],winterCoil(1,true));
 assert.deepEqual(a.at(-1),tie);
 const wall=gradeProfile(profile,tie[0],tie[2]);
 assert.ok(Math.abs(tie[1]-wall.floor-.123)<.0001);
 assert.ok(wall.edge<-.07&&wall.edge>-.22);
 let carry=0,above=0;
 for(let i=1;i<a.length;i++){
   for(let k=0;k<=18;k++){
     const [x,h,y]=a[i-1].map((p,j)=>p+(a[i][j]-p)*k/18);
     assert.ok(h-.019>ebbEstuarySurface+.3);
     const s=tideLand.support({x,y},.033,{floor:0,bridge:'ew',openRoutes:0});
     if(s){
       carry++;assert.ok(h>=.053&&h+.029<.112,'no protruding or through-floor cable on the old walk');
     }
     if(gradeProfile(profile,x,y).edge>.02)above++;
   }
 }
 assert.ok(carry>50);assert.equal(above,0);
 const {wire}=mount(),b={polys:[],facet(v){this.polys.push(v);}};
 drawWinterCable(b,profile,islands.Moraine.x,islands.Moraine.y);
 assert.deepEqual(wire.userData.polys,b.polys);
 assert.ok(!wire.visible);
});

for(const [side,file] of [['before','235-Wolf-uncleared-door.json'],['after','229-native-crystal-won-saltdrift-return.json']]){
 test(side+' old route shows the fixed cable only after release and returns to the same lever and chapel state',
   {skip:!fromEnv},()=>{
  const old=load(file);assert.ok(validCheckpoint(old));const {draw,wire}=mount();
  let completed;
  passage({fromCheckpoint:old,counterplay:true,sideTrip({s,walk,command,menu,wait,battle}){
   const sample={x:325.56,y:80.64};
   function edge(to){
     const from=s.id,{path}=creeks[from].find(q=>q.to===to);
     const grade=path.winter?.points.map(([x,y])=>[x,y]);
     const points=grade?(from===path.street?grade:grade.slice().reverse()):path.points;
     for(const [i,[x,y]] of points.entries())
       walk(i===0||i===points.length-1?nearestSafe(i?to:from,{x,y},.52):{x,y},.48);
     assert.equal(s.id,to);
   }
   if(side==='before'){
     edge('Crystal');walk(islands.Crystal,1.27);command('interact');
     assert.ok(keyhole(s,'Crystal')&&!s.fight&&!s.cut);
     edge('Muzzle');battle('Muzzle');
     assert.equal(keyhole(s,'Crystal'),'');
     edge('Float');edge('Moraine');
   }else edge('Moraine');
   walk(winterControl,.92);draw(s);
   assert.ok(!wire.visible&&!winterOpen(s)&&!roadAllowed(s,way));
   assert.ok(!tideLand.support({...sample},s.p.r,{...s.p,floor:-.744}));
   assert.equal(deepSignal(s)?.id,'winterWeir');
   const gold=s.cash,marks=s.tide.arc.readings.slice();
   command('interact');draw(s);
   assert.ok(winterOpen(s)&&roadAllowed(s,way)&&wire.visible);
   assert.ok(tideLand.support({...sample},s.p.r,{...s.p,floor:-.744}));
   assert.equal(s.cash,gold);assert.deepEqual(s.tide.arc.readings,marks);
   menu('resume');wait(21);
   edge('Float');edge('Snowdrift');edge('Crystal');
   if(side==='before')battle('Crystal');
   assert.ok(finished(s,'Crystal'));const wonCash=s.cash;
   edge('Snowdrift');edge('Float');edge('Moraine');
   walk(winterControl,.92);command('interact');draw(s);
   assert.ok(wire.visible);assert.equal(s.cash,wonCash);
   menu('resume');completed=checkpoint(s);assert.ok(validCheckpoint(completed));
  }});
  passage({fromCheckpoint:completed,sideTrip({s}){
   draw(s);assert.ok(wire.visible&&roadAllowed(s,way));
   assert.equal(s.cash,completed.state.cash);
  }});
 });
}
