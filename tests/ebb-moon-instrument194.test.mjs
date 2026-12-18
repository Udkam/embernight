import test from 'node:test';
import assert from 'node:assert/strict';
import {islands,crossings} from '../src/game/ebb/delta.js';
import {moonStation,moonBearing,moonMeridianModel} from '../src/game/ebb/moon-meridian-set.js';
import {moonmeridianKit} from '../src/game/ebb/moon-meridian-geometry.js';
import {moonCrest} from '../src/game/ebb/observatory-way.js';

test('the real Sculta assembly replaces one old bounded obstacle and faces the climb',()=>{
 const room=islands.Moonpool;
 assert.ok(room.props.some(p=>p[0]===moonStation.x&&p[1]===moonStation.y&&p[2]===moonStation.r));
 assert.equal(moonmeridianKit.length,11);
 assert.equal(moonmeridianKit.reduce((n,p)=>n+p.indices.length/3,0),2864);
 let bottom=Infinity,top=-Infinity,reach=0;
 for(const part of moonmeridianKit)for(let i=0;i<part.points.length;i+=3){
   const [x,y,z]=part.points.slice(i,i+3).map(q=>q/10000);
   bottom=Math.min(bottom,y);
   top=Math.max(top,y);
   reach=Math.max(reach,Math.hypot(x,z));
 }
 assert.ok(reach<moonStation.r-.12&&bottom<.021&&top>1.4&&top<1.44);
 const grouped=moonMeridianModel(()=>({facet(){},bake(){return new (groupClass)();}}),null);
 assert.equal(grouped.name,'MoonpoolMeridian194');
 assert.ok(bottom+grouped.position.y>=0&&bottom+grouped.position.y<.003);
 const [cx,cy]=crossings[moonCrest].observatory.points.find(p=>p[2]>1);
 const x=cx-room.x-moonStation.x,y=cy-room.y-moonStation.y;
 const a=moonBearing();
 assert.ok(Math.abs(x*Math.cos(a)-y*Math.sin(a))<1e-8);
});
import {Group as groupClass} from '../src/vendor/three.min.js';
