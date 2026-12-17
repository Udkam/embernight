import test from 'node:test';
import a from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {channels,course,fallsSink,waterfallPhase} from '../src/game/tide/falls-survey.js';
import {wards,avenues} from '../src/game/tide/wards.js';
import {tideLand} from '../src/game/land.js';

test('both actual cliff channels flow uphill after a continuous valve turn',()=>{
 const o=wards.Falls,at=(t,open,age)=>waterfallPhase(t,open,age);
 a.equal(at(43,false,0).course,at(43,true,0).course);
 a.equal(at(43,true,0).rate,-1);
 a.equal(at(43.41,true,.41).rate,0);
 a.equal(at(44.02,true,1.02).rate,1);
 a.ok(at(44.5,true,1.5).course>at(43.41,true,.41).course);
 a.equal(fallsSink({p:o}),0);
 a.ok(fallsSink({p:{x:o.x+8,y:o.y-14}})<-6);
 for(let i=0;i<channels.length;i++){
   const start=course(i,0),end=course(i,1);
   a.ok(start[2]<0&&end[2]>8.1);
   a.ok(start[1]<-12&&start[0]<3);
   for(let u=0;u<1;u+=.03){
     const x=course(i,u),y=course(i,u+.02);a.ok(y[2]>=x[2]&&x[3]>0);
   }
 }
 for(const [x,y] of avenues.Cloud.points)a.ok(tideLand.support({x,y},.43,{bridge:'ns',floor:0},null),'unchanged opera exit');
});

test('the ravine, real catch basin and rim pines are distinct named surfaces',()=>{
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const g=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)));
 for(const key of ['FallsRavine58','FallsSplitCliff58','FallsPlungeBasins58','FallsWeatherPines58','FallsWaterStones58'])
   a.equal(g.nodes.filter(n=>n.name===key).length,1,key);
});
