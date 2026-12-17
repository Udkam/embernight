import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {orreryDeck,orreryView} from '../src/game/ebb/orrery-harbor.js';
import {areas,clear} from '../src/game/land.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';

const polyArea=(points)=>Math.abs(points.reduce((sum,[x,y],i)=>{const [a,b]=points[(i+1)%points.length];return sum+x*b-y*a;},0))/2;
test('Orrery decks and their regular camera overlap real playable floor, not an empty water frame',()=>{
 const o=areas.Epicycle;
 const near={x:o.x+1,y:o.y+1},boss={x:o.x-1.5,y:o.y-.9};
 const f=orreryView(o,near,boss,16/9);
 let inView=0,n=0;
 for(let j=8.5;j<63;j++)for(let i=.5;i<128;i++){
  const x=f.x+(i/128-.5)*f.w,y=f.z+((j/72-.5)*f.w*9/16-.68*Math.cos(f.phi))/Math.sin(f.phi);
  n++;if(clear({x,y},.393,'Epicycle'))inView++;
 }
 const dim={floor:polyArea(o.edge.map(q=>[q.x,q.y])),surveyFloor:polyArea(orreryDeck),view:inView/n};
 assert.ok(dim.floor>1050&&dim.view>.77&&dim.view<.98,JSON.stringify(dim));
 assert.ok(clear({x:o.x+18,y:o.y},.393,'Epicycle'));
 assert.ok(clear({x:o.x-17.8,y:o.y+1},.393,'Epicycle'));
 assert.ok(!clear({x:o.x+22.79,y:o.y},.393,'Epicycle'));
 const p=orreryView(o,{x:o.x-14,y:o.y},{x:o.x-6,y:o.y-3},390/844);
 assert.ok(p.w<24&&Math.abs(p.x-(o.x-14))<4.8);
 if(process.env.EMBER_ORRERY_DIR)writeFileSync(process.env.EMBER_ORRERY_DIR+'/138-floor.json',JSON.stringify(dim));
});
test('original Orrery room, reward and normal keyboard-model fight remain attainable',()=>{
 const v=passage({seed:214,order:[5],slots:[0,1,2,3,5],collect:false,finish:false,
  stop:'Epicycle-won',snap:['Epicycle-start','Epicycle-view','Epicycle-world','Epicycle-won']});
 assert.ok(v.bouts.find(q=>q.id==='Epicycle')?.won);
 for(const [at,k] of v.images){
  assert.ok(validCheckpoint(k),at);
  if(process.env.EMBER_ORRERY_DIR)writeFileSync(process.env.EMBER_ORRERY_DIR+'/138-'+at+'.json',JSON.stringify(k));
 }
});
