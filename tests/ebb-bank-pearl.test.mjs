import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {bankPreview} from '../src/game/ebb/bank-cues.js';
import {bankSights} from '../src/game/ebb/bank-sight.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

function project(s){
 const cue=bankPreview(s);
 assert.ok(cue?.pearl);
 const points=[],trails=[];
 const plane=q=>[q.x,q.y];
 const draw={shape(){},segment(...args){trails.push(args);},diamond(x,y){points.push([x,y]);}};
 bankSights(draw,s,plane,30);
 assert.equal(points.length,3,'two displaced echoes and one transferable pearl');
 const [l,r,p]=points;
 assert.deepEqual(p,plane(cue.pearl));
 const dx=cue.b.x-cue.a.x,dy=cue.b.y-cue.a.y;
 assert.ok(Math.hypot(dx,dy)>0);
 assert.ok(Math.abs((l[0]-r[0])*dx+(l[1]-r[1])*dy)<1e-7);
 assert.ok(Math.hypot(l[0]-r[0],l[1]-r[1])>1.9);
 assert.ok(Math.abs(l[0]+r[0]-p[0]*2)+Math.abs(l[1]+r[1]-p[1]*2)<1e-7);
 assert.equal(trails.length,Number(cue.progress>.66));
 if(trails.length)assert.deepEqual(trails[0].slice(0,4),[...plane(cue.b),...p]);
 return points;
}

test('Frit opens the first pearl flight in ordinary play and restores its moving mirrors',()=>{
 const {j}=passage({seed:214,order:[1],rim:true,slots:[0,1,2,3,4,5],collect:false,finish:false,stop:'Frit-start'});
 const s=j.s;
 assert.equal(s.fight?.key,'undertowFrit');
 for(let i=0;i<360&&!bankPreview(s)?.pearl;i++)j.step({});
 const first=project(s);
 for(let i=0;i<160&&bankPreview(s)?.progress<.72;i++)j.step({});
 assert.ok(bankPreview(s)?.progress>.66);
 const second=project(s);
 assert.notDeepEqual(first[2],second[2]);
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp));
 const loaded=new Crossing(cp.state.seed,cp,{},{});loaded.resume();
 if(loaded.s.panel?.type==='wake')loaded.press('accept');
 assert.deepEqual(project(loaded.s),second);
});
