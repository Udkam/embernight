import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {indexRows} from '../src/game/tide/chronicle.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {dist,cos,sin,direction,tideLand} from '../src/game/land.js';
import {trace} from '../src/game/tide/survey.js';
import {signals} from '../src/game/tide/story.js';
import {wharfPassages,wharfEvidence,wharfSurface} from '../src/game/tide/wharf-survey.js';

function begin(data=null){
 const j=new Crossing(214,data,{});
 if(data){j.resume();if(j.s.panel?.type==='wake')j.press('accept');}
 else{j.press('accept');j.press('pause');}
 for(let k=0;k<245&&(j.s.countdown||j.s.transition);k++)j.step({});
 return j;
}
function walk(j,x,y,extent=.28,track=[]){
 const s=j.s;
 for(let i=0;i<390;i++){
  if(dist(s.p,{x,y})<=extent)return s.p;
  if(s.panel||s.fight)assert.fail('walk blocked by '+(s.panel?.type||s.fight?.key));
  const a=direction(s.p,{x,y});j.step({x:cos(a),y:sin(a)});
  track.push(s.p.floor);
 }
 assert.fail('blocked at '+JSON.stringify([s.p.x,s.p.y,s.p.floor,x,y]));
}
function line(j,points,out){for(const [x,y] of points)walk(j,x,y,.23,out);return j.s.p;}

test('the east gallery passes through its two openings and preserves cargo access and a usable original north route',()=>{
 const j=begin(),s=j.s;
 assert.equal(s.id,'Docks');
 walk(j,7.8,59.23);
 const pad=[];
 line(j,wharfPassages.gallery.points.slice(0,5),pad);
 const clue=wharfEvidence.gallery;
 walk(j,clue.x,clue.y);
 assert.equal(s.id,'Docks');assert.ok(s.p.x>20&&s.seen.Docks);
 assert.ok(pad.every(x=>x===0));
 assert.equal(signals(s)?.id,'dockSurvey/gallery');
 j.press('interact');assert.equal(s.panel.title,clue.name);
 assert.equal(indexRows(s,'story').filter(row=>row[0]==='wharf/gallery').length,1);
 j.press('accept');
 const old=checkpoint(s);assert.ok(validCheckpoint(old));
 const q=begin(old);assert.deepEqual(q.s.tide.chronicle.wharf,['gallery']);assert.ok(q.s.p.x>20);
 const route=trace(q.s.p,'Docks');assert.ok(route.length>2);
 assert.ok(route.every(to=>to.floor===0));
 j.press('interact');j.press('accept');
 assert.deepEqual(s.tide.chronicle.wharf,['gallery']);
 line(j,wharfPassages.gallery.points.slice(4),pad);
 walk(j,4.67,59.1);walk(j,0,58.1);walk(j,0,54.58);
 assert.equal(s.id,'Docks');assert.equal(s.tide.route,null);assert.equal(s.p.floor,0);
});

test('the raised drying terrace is traversable both ways, logs a distinct clue, and cannot be exited through the outer hillside',()=>{
 const j=begin(),s=j.s,steps=[],points=wharfPassages.terrace.points;
 walk(j,-4.2,61.6);
 line(j,points.slice(0,5),steps);
 const clue=wharfEvidence.terrace;
 walk(j,clue.x,clue.y);
 assert.ok(s.p.floor>1.59&&Math.max(...steps)>1.59);assert.equal(s.id,'Docks');
 assert.ok(!tideLand.support({x:-18.9,y:73.6},.377,s.p),'open air accepts a raised foot');
 assert.equal(signals(s)?.id,'dockSurvey/terrace');
 j.press('interact');assert.equal(s.panel.title,clue.name);j.press('accept');
 const data=checkpoint(s);assert.ok(validCheckpoint(data));
 const q=begin(data);
 assert.ok(Math.abs(q.s.p.floor-s.p.floor)<1e-7);
 assert.ok(trace(q.s.p,'Docks').some(p=>p.floor>.2),'navigation forgot the height');
 line(j,points.slice(4),steps);assert.ok(s.p.floor<.02);
 line(j,points.slice().reverse(),steps);assert.ok(s.p.floor<.02);
 walk(j,0,60.28);walk(j,0,54.7);
 assert.equal(s.tide.route,null);
 assert.deepEqual(s.tide.chronicle.wharf,['terrace']);
 assert.equal(indexRows(s,'story').filter(row=>row[0]==='wharf/terrace').length,1);
});

test('neither extra connection rewrites old lower pipe support or invents a second level beneath the dock',()=>{
 assert.equal(wharfSurface({x:0,y:29},.37,-3.6),null);
 assert.equal(wharfSurface({x:-18.9,y:69.9},.37,0),null);
 const under={x:0,y:29};
 assert.ok(tideLand.support(under,.37,{bridge:'ns',floor:-3.6},'Steps'));
 assert.equal(under.floor,-3.6);
 const old={x:-12.85,y:58.21};
 assert.ok(tideLand.support(old,.37,{bridge:'ns',floor:0}));
 assert.equal(old.floor,0);
});
