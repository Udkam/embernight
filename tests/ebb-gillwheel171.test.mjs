import test from 'node:test';
import assert from 'node:assert/strict';
import {gillWheel,wheelAt} from '../src/game/ebb/gillwheel-set.js';
import {gillwheelKit} from '../src/game/ebb/gillwheel-geometry.js';
import {areas,inside} from '../src/game/land.js';
import {crossings} from '../src/game/ebb/delta.js';
import {gillService} from '../src/game/ebb/iron-lung-way.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';

test('old sealed float is the only running wheel permit; reduced motion uses a clear stable attitude',()=>{
 const s={tide:{arc:{workshops:[]}}};
 assert.deepEqual(wheelAt(s,4),wheelAt(s,5));
 s.tide.arc.workshops.push('Airlock');
 assert.equal(wheelAt(s,4).live,true);
 assert.ok(Math.abs(wheelAt(s,4).angle-wheelAt(s,5).angle-.467)<.000001);
 assert.deepEqual(wheelAt(s,4,true),wheelAt(s,5,true));
 assert.deepEqual(s.tide.arc.workshops,['Airlock']);
});

test('eight authored machine roots turn off the real walkway and its old fight collision',()=>{
 assert.equal(gillwheelKit.length,8);
 const o=crossings[gillService].lung,a=gillWheel.yaw,c=Math.cos(a),s=Math.sin(a);
 for(const {name,points,indices} of gillwheelKit){
  const rotor=['drum','paddles','rings','spokes'].includes(name);
  assert(indices.every(i=>i<points.length/3));
  for(let frame=0;frame<(rotor?16:1);frame++){
   const b=frame*Math.PI/8,C=Math.cos(b),S=Math.sin(b);
   for(let i=0;i<points.length;i+=3){
    const [x,h,z]=points.slice(i,i+3).map(n=>n/10000),vx=x*C-h*S;
    const p={x:gillWheel.x+vx*c+z*s,y:gillWheel.y-vx*s+z*c};
    assert(gradeProfile(o,p.x,p.y).edge<-.38);
    assert(!inside(areas.Gills,p,0)&&!inside(areas.Bronchus,p,0));
   }
  }
 }
});
