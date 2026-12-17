import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,move,clear,tideLand} from '../src/game/land.js';
import {landscapeSheet,landscapeFrame,scrollHem} from '../src/game/ebb/landscape-sheet.js';
import {crossings} from '../src/game/ebb/delta.js';
import {clearanceMesh} from './surface-clearance.mjs';

const room=areas.Landscape;
const area=edge=>Math.abs(edge.reduce((sum,a,i)=>{
 const b=edge[(i+1)%edge.length];return sum+a.x*b.y-b.x*a.y;
},0)/2);
test('two playable paper banks enlarge the arena without replacing the old ink landings',()=>{
 const width=Math.max(...room.edge.map(p=>p.x))-Math.min(...room.edge.map(p=>p.x));
 assert.ok(width>=40.8&&width<41.1,width);assert.ok(area(room.edge)>990,area(room.edge));
 for(const sign of [-1,1]){
  const p={x:room.x+sign*14.3,y:room.y-7.83,floor:0,r:.393};
  move(p,sign*4.22,0,'Landscape');
  assert.ok(sign*(p.x-room.x)>18.40);assert.ok(!clear({x:p.x+sign*3.5,y:p.y},p.r,'Landscape'));
 }
 for(const id of ['ProofToLandscape','RegistryToLandscape','LandscapeToKiteYard','DrownedReturn']){
  const a=crossings[id],q=a.points.at(id.startsWith('Landscape')||id==='DrownedReturn'?0:-1);
  const p={x:q[0],y:q[1],r:.393,floor:0};
  assert.ok(tideLand.support({...p},p.r,p));assert.ok(clear(p,p.r,'Landscape'));
 }
 const visible=clearanceMesh();scrollHem(visible);
 for(let x=-18;x<18;x+=.337)for(let y=-16.4;y<-12.4;y+=.238){
   if(clear({x:room.x+x,y:room.y+y},.393,'Landscape'))assert.equal(visible.heights(x,y).length,0);
 }
 assert.ok(landscapeSheet.length>14);
});
test('representative normal and portrait battle framing retain the duellists and real void boundaries',()=>{
 const p={x:room.x+.71,y:room.y+.315},q={x:room.x-2.42,y:room.y-2.31},f=landscapeFrame(room,p,q,16/9);
 let n=0;for(let i=.5;i<128;i++)for(let j=.5;j<72;j++){
   const x=f.x+(i/128-.5)*f.w,y=f.z+((j/72-.5)*f.w*9/16-.675*Math.cos(f.phi))/Math.sin(f.phi);
   if(clear({x,y},.393,'Landscape'))n++;
 }
 assert.ok(n/9216>.76&&n/9216<.96,n/9216);
 for(const sign of [-1,1]){
  p.x=room.x+18.38*sign;q.x=p.x-7.15*sign;
  const wide=landscapeFrame(room,p,q,16/9),phone=landscapeFrame(room,p,q,390/844);
  for(const shot of [wide,phone])for(const x of [p.x,q.x])assert.ok(Math.abs(x-shot.x)+1.25<shot.w*.5);
  assert.ok(phone.w<wide.w*.7);
 }
});
