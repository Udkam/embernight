import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {areas,local,dist,clear} from '../src/game/land.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {washShelf,washRecord} from '../src/game/ebb/wash-shelf.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {indexRows} from '../src/game/tide/chronicle.js';

const dest=process.env.WASH_PROOF;
const save=(name,s)=>{const p=checkpoint(s);assert.ok(validCheckpoint(p));if(dest)writeFileSync(resolve(dest,name+'.json'),JSON.stringify(p));};
const area=points=>Math.abs(points.reduce((u,q,i)=>{
 const n=points[(i+1)%points.length];return u+q.x*n.y-n.x*q.y;
},0))*.5;
test('expanded Washbank has a real working shore, earned readable paper, and the same two outgoing forks',()=>{
 const old=[[-12.6,-9.3],[3.4,-12.8],[8.749,-7.429],[12.6,0],[10.4,8.9],[-6.2,12.7],[-12.6,0]].map(([x,y])=>({x,y}));
 assert.ok(area(areas.Washbank.edge)>area(old)*1.52);
 const q=passage({seed:214,order:[0],finish:false,collect:false,sideTrip({s,roam,walk,command,wait}){
  roam('Washbank');save('124-Washbank-cleared',s);
  const p=local('Washbank',washShelf),cash=s.cash,st=s.stats.kills;
  assert.ok(clear(p,.44,'Washbank'));
  walk(local('Washbank',[-10.52,-2.09]),.41);walk(local('Washbank',[-14.0,1.42]),.38);walk(p,.4);
  assert.ok(dist(s.p,p)<.5&&s.p.x<307.3);
  assert.equal(deepSignal(s)?.id,'washAccount');
  for(let i=0;i<2;i++){
   command('interact');assert.equal(s.panel?.title,washRecord.name);command('accept');wait(23);
  }
  assert.equal(s.tide.arc.washAccount,true);
  assert.equal(indexRows(s,'story').filter(a=>a[0]==='washAccount').length,1);
  assert.deepEqual([s.cash,s.stats.kills],[cash,st]);save('124-Washbank-read-shelf',s);
  for(const id of ['Album','Blotter']){
    roam(id);assert.equal(s.id,id);
    roam('Washbank');assert.equal(s.id,'Washbank');
  }
 }});
 assert.ok(q.bouts.find(q=>q.id==='Washbank'&&q.won));
});
