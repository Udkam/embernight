import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {dist,move,tideLand} from '../src/game/land.js';
import {trace,spans} from '../src/game/tide/survey.js';
import {signals} from '../src/game/tide/story.js';
import {freightRoad,marketRoad,townRoads,section,townBounds,townFoot,centerlineLength} from '../src/game/tide/town-layout.js';
import {buildTownSurface} from '../src/game/tide/town-stage.js';
import {clearanceMesh} from './surface-clearance.mjs';

function river(){
 const j=new Crossing(214,null,{});j.press('accept');j.press('pause');
 for(let t=0;t<250&&(j.s.countdown||j.s.transition);t++)j.step({});
 return j;
}
function place(j,id,x,y,floor){
 Object.assign(j.s.p,{x,y,floor});j.arrive(id);
 if(!j.s.tide.ledger.pier){j.s.tide.ledger.pier='won';j.s.tide.history.pier={seconds:23,best:14,hurt:7,guards:1};j.s.done.Docks=true;}
}
function travel(j,pts,summary=[]){
 let d=0,frames=0;
 for(const [x,y,grade] of pts){
  let n=0;
  for(;dist(j.s.p,{x,y})>.17&&n<580;n++){
   const s=j.s,p=s.p,tail=dist(p,{x,y}),h=p.floor,ox=p.x,oy=p.y;
   assert.equal(s.fight,null);assert.equal(s.panel,null);
   j.step({x:(x-p.x)/tail,y:(y-p.y)/tail});
   assert.ok(Math.abs(p.floor-h)<.119,JSON.stringify([x,y,'wrong step',p.x,p.y,h,p.floor]));
   d+=Math.hypot(p.x-ox,p.y-oy);
  }
  assert.ok(n<580,JSON.stringify([x,y,grade,j.s.p.x,j.s.p.y,j.s.p.floor]));
  if(grade!=null)assert.ok(Math.abs(grade-j.s.p.floor)<.12);
  summary.push([j.s.id,j.s.p.floor]);frames+=n;
 }
 return {m:d,sec:frames/120};
}

test('the same old pipe makes a real physical gate passable but is not required for the market',()=>{
 const j=river();
 place(j,'Steps',-1.10,29,-3.60);
 assert.equal(signals(j.s).id,'answer');
 const original=checkpoint(j.s);
 assert.ok(validCheckpoint(original),'closed old-route save');
 travel(j,[[-8.94,29,-3.6],[-10.74,29,-3.6]]);
 for(let k=0;k<195;k++)j.step({x:-1,y:0});
 assert.ok(j.s.p.x>-11.30&&j.s.p.x<-11.16);
 const long=travel(j,[[-8.94,29,-3.6],[-8,29,-3.6],[-8,35.65,-.69],[-8,39.41,0],[-2.35,39.41],[0,39.2],[0,46],[-4.46,48.5],[-9.16,48.31,0]]);
 assert.equal(j.s.id,'Docks');assert.equal(j.s.tide.signal,false);
 assert.ok(!j.s.enemies.length);
 const q=new Crossing(214,original,{});q.resume();q.press('interact');
 assert.equal(q.s.tide.signal,true);assert.equal(q.s.tide.route,'reply');assert.equal(q.s.p.freight,true);
 const open=travel(q,freightRoad.points);
 assert.ok(open.m+2<long.m,[open.m,long.m].join('/'));
 assert.equal(q.s.id,'Docks');assert.ok(q.s.p.floor>=-.01);assert.ok(!q.s.enemies.length);
 const down=[...freightRoad.points].reverse();
 travel(q,down.slice(1,5));
 const midway=checkpoint(q.s);assert.ok(validCheckpoint(midway));
 const recovered=new Crossing(214,midway,{});recovered.resume();
 assert.equal(recovered.s.p.floor,q.s.p.floor);assert.equal(recovered.s.p.freight,true);
 travel(recovered,down.slice(5));
 assert.equal(recovered.s.id,'Steps');assert.equal(recovered.s.p.floor,-3.6);
 assert.equal(recovered.s.tide.ledger.pier,'won');
});

test('the old east landing now has a real covered ascent into the same market; old rush slope still works',()=>{
 const j=river();
 place(j,'Steps',8,18.51,0);
 assert.ok(!j.s.tide.signal);
 travel(j,marketRoad.points.slice(1,5));
 assert.ok(j.s.p.floor>.88&&j.s.id==='Steps');
 const old=checkpoint(j.s);assert.ok(validCheckpoint(old));
 const rider=new Crossing(214,old,{});rider.resume();
 assert.equal(rider.s.p.floor,j.s.p.floor);
 travel(rider,[...marketRoad.points.slice(5),[2.79,4.69],[1.6,.42]]);
 assert.equal(rider.s.id,'Haven');assert.equal(rider.s.tide.route,'rush');assert.equal(signals(rider.s).id,'stall');
 rider.press('interact');assert.equal(rider.s.panel.title,'热汤摊');rider.press('pause');
 travel(rider,[[0,2.82],[0,8.93],[0,16.71],[0,19.65]]);
 assert.equal(rider.s.id,'Steps');assert.equal(rider.s.p.floor,0);
 assert.ok(!rider.s.enemies.length);
});

test('state-sensitive map exposes the physical return only after responding and does not join two floors in midair',()=>{
 const pipe={x:-8.18,y:29,floor:-3.6,bridge:'ns',sluice:false};
 assert.ok(!spans(pipe).some(l=>l.some(q=>q[0]===freightRoad.points[2][0]&&q[1]===freightRoad.points[2][1])));
 pipe.freight=true;const navigable=spans(pipe);
 assert.ok(navigable.some(l=>l.some(q=>q[0]===freightRoad.points[2][0]&&q[1]===freightRoad.points[2][1])));
 const map=trace({...pipe,x:-14.79,y:29.78},'Docks');assert.ok(map.some(p=>p.x<=-14&&p.floor<-2),JSON.stringify(map));
 for(const row of [[-12.68,29,-3.6],[-16.38,37.27,-3.54],[7.3,12.4,.91]]){
   const p={x:row[0],y:row[1],floor:row[2],r:.377,bridge:'ns',freight:true};
   const f=tideLand.support({...p},p.r,p);
   const render=townFoot(p,p.r);
   assert.ok(render&&f);
   if(row[2]< -3)assert.ok(!townFoot({...p,floor:0},p.r));
 }
});

test('new footings follow the very same walkable contour at 4,000 actual capsule samples; no extra region count',()=>{
 let count=0;
 for(const way of townRoads){
   const mesh=clearanceMesh();buildTownSurface(mesh,way);
   const b=townBounds(way);
   for(let x=b[0]+.14;x<b[1];x+=.145)for(let y=b[2]+.09;y<b[3];y+=.145){
      const z=section(way,x,y),p={x,y,floor:z.floor,bridge:'ns',freight:true,groveRoot:true},q={...p};
      if(z.edge<.44||!tideLand.support(q,.377,p)||Math.abs(z.floor-q.floor)>.115)continue;
      const possible=mesh.heights(x,y),note=JSON.stringify([way.id,x,y,z.floor,q.floor,possible]);
      assert.ok(possible.some(h=>Math.abs(q.floor-h)<.123),note);
      assert.ok(possible.every(h=>h<q.floor+.11||h>q.floor+2.1),note);count++;
   }
 }
 assert.ok(count>4000,count);
 assert.ok(centerlineLength(freightRoad)>24&&centerlineLength(marketRoad)>13);
});
