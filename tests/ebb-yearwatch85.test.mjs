import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {roomPlate} from '../src/game/ebb/murals.js';
import {areas,combatClear,direction,dist,local,nearestSafe,ahead} from '../src/game/land.js';
import {creeks,islands,roadAllowed} from '../src/game/ebb/delta.js';
import {banks} from '../src/game/ebb/banks.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
const read=p=>readFileSync(new URL(p,import.meta.url));
test('the Year Watch alone uses a dedicated neutral fight mat; the adjacent three festival spaces keep their original art',()=>{
 assert.equal(roomPlate('LongWatch'),18);
 for(const p of ['HourDrum','Firetrail','Clappers'])assert.equal(roomPlate(p),null);
 const src=read('../src/game/ebb/year-watch-print.js').toString();
 assert.doesNotMatch(src,/embernightAsset|fetch\(|https?:/);
});

test('the leaner stage is a root outside the floor and the fitted drums stay on the existing four matched obstacle centres',()=>{
 const id='LongWatch',site=islands[id],back=banks[id].list.find(x=>x.type===0);
 assert.ok(back.ny<-.96&&back.y<-13.5);
 const buff=read('../src/game/ebb/city.glb'),doc=JSON.parse(buff.subarray(20,20+buff.readUInt32LE(12)));
 const groups=doc.scenes[doc.scene].nodes.map(i=>doc.nodes[i]);
 for(const k of ['SilkStage','GardenDrum','YearLion','YearWatchStage85','YearWatchDrum85'])
   assert.equal(groups.filter(q=>q.name===k).length,1,k);
 const curtain=groups.find(q=>q.name==='YearWatchStage85');
 assert.deepEqual(curtain.children.map(i=>doc.nodes[i].name),['YearWatchBackstage85','YearWatchCloth85']);
 assert.equal(site.props.length,4);
 const hero={r:.377};
 for(const [x,y,r] of site.props){
   const p=local(id,[x,y]),a=direction(site,p),from={...nearestSafe(id,ahead(p,a+Math.PI,r+.748),.377),r:hero.r};
   assert.ok(areas[id].walls.some(w=>dist(w,p)<.0001&&w.r===r),'visual replaced the gameplay obstacle');
   assert.equal(combatClear(id,from,p),false);
 }
});

test('original finished save can physically cross both directions over the workshop and bridge with no repeated payout or story flags',()=>{
 const save=JSON.parse(read('./ebb-yearwatch85-return.json'));assert.ok(validCheckpoint(save));
 const moves=[];
 const a=passage({fromCheckpoint:save,sideTrip({s,roam,mark}){
   const arc=s.tide.arc,coin=s.cash,win=s.stats.fights;
   assert.equal(s.id,'LongWatch');
   for(const [k,dest] of ['HourDrum','LongWatch','Clappers','LongWatch'].entries()){
     const origin=s.id,path=creeks[origin].find(v=>v.to===dest&&roadAllowed(s,v.path));
     assert.ok(path,origin+' '+dest);
     mark('trip-'+k+'-depart',false);
     roam(dest,[path]);assert.equal(s.id,dest);
     mark('trip-'+k+'-arrive',false);
     assert.equal(s.fight,null);assert.equal(s.cash,coin);assert.equal(s.stats.fights,win);
     moves.push({dest,flags:[arc.readings.includes('LongWatch'),arc.workshops.includes('HourDrum')]});
   }
 }});
 assert.deepEqual(moves.map(q=>q.dest),['HourDrum','LongWatch','Clappers','LongWatch']);
 assert.ok(moves.every(q=>q.flags.every(Boolean)));
 assert.ok(Object.keys(a.marks).filter(n=>n.startsWith('trip-')).every(n=>Number.isFinite(a.marks[n])));
 assert.ok(a.tape.filter(q=>Array.isArray(q)&&Math.hypot(q[1],q[2])>.7).length>=17);
});
