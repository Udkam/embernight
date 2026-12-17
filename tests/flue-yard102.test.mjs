import test from 'node:test';
import assert from 'node:assert/strict';
import {areas,move,clear,tideLand} from '../src/game/land.js';
import {bestiary,patterns} from '../src/game/catalog.js';
import {mouthPoint,flueMouths} from '../src/game/ebb/flue-floor.js';
import {flueFrame} from '../src/game/ebb/flue-yard.js';
import {crossings} from '../src/game/ebb/delta.js';
const room=areas.Flue;

test('furnace ox uses real new side floor with the original three flues, red charge and stats',()=>{
 const poly=room.edge,w=Math.max(...poly.map(q=>q.x))-Math.min(...poly.map(q=>q.x));
 const a=Math.abs(poly.reduce((d,p,i)=>{const q=poly[(i+1)%poly.length];return d+p.x*q.y-q.x*p.y;},0)/2);
 assert.ok(w>=38.96&&w<=39.13);
 assert.ok(a>895&&a<1040,a);
 assert.equal(bestiary.KilnOx.hp,1633);assert.equal(patterns.oxrun.power,23);assert.equal(patterns.oxrun.reach,14.45);
 assert.equal(flueMouths.length,3);
 for(let i=0;i<3;i++)assert.ok(clear(mouthPoint(room,i),1.49,'Flue'));
 for(const sign of [-1,1])for(const r of [.377,1.357]){
   const p={x:room.x+sign*9.81,y:room.y+(sign>0?.729:-6.40),r,floor:0};
   move(p,sign*8.37,0,'Flue');
   const cap=Math.min(18.18,(sign>0?19.62:19.42)-r);
   assert.ok(sign*(p.x-room.x)>cap-.19&&sign*(p.x-room.x)<cap+.044,[p.x,p.y,sign,r]);
   const aim={x:room.x+20.43*sign,y:p.y};
   assert.equal(clear(aim,r,'Flue'),false);
   move(p,sign*4.17,0,'Flue');
   assert.ok(clear(p,r,'Flue'));
 }
});

test('representative default battle camera presents real floor; tall view follows the live side not an empty wide board',()=>{
 const center={x:room.x+.123,y:room.y+.951},ox={x:room.x+3.1,y:room.y-1.96};
 const f=flueFrame(room,center,ox,16/9);
 let count=0;
 for(let i=.5;i<128;i++)for(let j=.5;j<72;j++){
   const sx=f.x+(i/128-.5)*f.w,sy=f.z+((j/72-.5)*f.w*9/16-.675*Math.cos(f.phi))/Math.sin(f.phi);
   if(clear({x:sx,y:sy},.377,'Flue'))count++;
 }
 assert.ok(count/9216>.75&&count/9216<.93,count/9216);
 const p={x:room.x+18.1,y:room.y+.73},q={x:p.x-8.25,y:p.y-2.6};
 const side=flueFrame(room,p,q,16/9),phone=flueFrame(room,p,q,390/844);
 assert.ok(Math.abs(p.x-side.x)+1.7<=side.w*.5);
 assert.ok(Math.abs(p.x-phone.x)+1.7<=phone.w*.5&&Math.abs(q.x-phone.x)+1.7<=phone.w*.5);
 assert.ok(phone.w<side.w*.66);
});

test('expanded arena never steals the grade of the original high and low kiln approaches',()=>{
 const hi={x:429.723,y:54.688,floor:1.61,bridge:'ns'},lo={x:398.87,y:41.88,floor:-.94,bridge:'ns'};
 assert.ok(tideLand.support({...hi},.377,hi));
 assert.ok(tideLand.site(hi,.06)!=='Flue');
 assert.ok(tideLand.site({x:room.x,y:room.y,bridge:'ns',floor:0},.377)==='Flue');
 assert.equal(crossings.BiscuitToFlue.width,4.68);assert.equal(crossings.FlueToVitrify.width,4.68);
});
