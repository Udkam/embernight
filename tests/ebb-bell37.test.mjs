import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {local,dist,clear,lineFree,pathAround,direction,cos,sin} from '../src/game/land.js';
import {last,heart,emblems,keyhole,ribbons} from '../src/game/ebb/delta.js';
import {deepSignal} from '../src/game/ebb/passage.js';
import {ringOrder} from '../src/game/ebb/seventh-score.js';
import {thresholdLine,thresholdLive,sixChimes,stoneAt,thresholdSlot} from '../src/game/ebb/bell-threshold.js';

const opts={seed:214,slots:[0,1,2,3,4,5],collect:false,finish:true,stop:'chamber'};
const proof=(s,key)=>{
 const q=checkpoint(s);assert.ok(validCheckpoint(q),key);
 if(process.env.THRESHOLD_PROOF)writeFileSync(resolve(process.env.THRESHOLD_PROOF,'37-'+key+'.json'),JSON.stringify(q));
 return q;
};
const state=s=>[s.cash,s.p.hp,s.stats.kills,s.tide.arc.cleared.slice(),!!s.tide.arc.verdictPending,s.tide.arc.epilogue,
 s.tide.arc.readings.slice(),{...s.tide.arc.posts},s.tide.arc.secrets.slice()];
function go(j,q,r=.67){
 for(let k=0;k<390&&dist(j.s.p,q)>r;k++){
  const s=j.s,step=(pathAround(s.id,s.p,q)[0]||q),a=direction(s.p,step);
  j.step({x:cos(a),y:sin(a)});
 }
 assert.ok(dist(j.s.p,q)<r,[j.s.p.x,j.s.p.y,sWhere(j)].join(' '));
}
const sWhere=j=>j.s.id;
test('four real returned shores open the door, the slate is optional and does not choose an ending',()=>{
 const order=[3,0,5,1],v=passage({...opts,order}),{j}=v,s=j.s;
 assert.equal(s.id,last);assert.equal(keyhole(s,last),'');assert.equal(emblems(s).length,4);
 assert.deepEqual(ringOrder(s),order);proof(s,'four-on-arrival');
 const before=state(s);
 assert.ok(thresholdLive(s));assert.equal(deepSignal(s)?.id,undefined);
 go(j,stoneAt);assert.equal(deepSignal(s).id,'thresholdStone');proof(s,'four-at-slate');
 j.press('interact');assert.equal(s.panel.title,'六响照名');assert.deepEqual(state(s),before);
 assert.match(s.panel.text||s.panel.body||JSON.stringify(s.panel),/空位/);
 j.press('accept');assert.equal(s.panel,null);assert.deepEqual(state(s),before);
 go(j,local(last),1.62);assert.equal(deepSignal(s).id,'challenge');
 j.press('interact');assert.equal(s.panel.title,'无名钟室');
 j.press('accept');assert.ok(s.fight);
 assert.deepEqual(s.fight.bellScore.order,order);assert.equal(thresholdLive(s),false);
});
test('six non-geographic slate ordinals match the real battle and a return never mutates the ledger',()=>{
 const order=[4,1,5,0,2,3],v=passage({...opts,order}),j=v.j,s=j.s;
 assert.equal(s.id,last);assert.deepEqual(ringOrder(s),order);proof(s,'six-on-arrival');
 const rows=sixChimes(s),q=thresholdLine(s,rows);
 assert.deepEqual(rows.map(r=>r.order),[4,2,5,6,1,3]);assert.deepEqual(q.miss,[]);assert.ok(rows.every(z=>!z.letter&&!z.gift));
 // Prove the display does not reclassify duplicate addressing as two children.
 const duplicate=structuredClone(s);duplicate.tide.arc.posts={[ribbons[0].id]:1,[ribbons[1].id]:0};
 assert.equal(sixChimes(duplicate)[1].letter,2);assert.match(thresholdLine(duplicate).text,/其中 1 人收到了两封/);
 go(j,stoneAt);proof(s,'six-at-slate');
 const before=state(s);j.press('interact');
 const back=s.panel.items.findIndex(x=>x.key==='hub');
 assert.ok(back>=0);j.select(back);
 assert.equal(s.id,heart);assert.deepEqual(state(s).slice(2),before.slice(2));
 go(j,local(heart),1.75);j.press('interact');j.select(s.panel.items.findIndex(q=>q.key==='approach'));
 assert.deepEqual(ringOrder(s),order);assert.equal(s.id,last);assert.equal(s.tide.arc.epilogue,null);
 assert.ok(thresholdLive(s));proof(s,'six-after-return');
});
test('the authored slate and stone leads are in the model and both endpoints are traversable',()=>{
 const g=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url)),nodes=JSON.parse(g.subarray(20,20+g.readUInt32LE(12))).nodes;
 for(const name of ['SixBanksWaterSlate','SixBanksStoneLeads',...Array.from({length:6},(_,k)=>'WaterSlateLeaf'+k)]){
  assert.equal(nodes.filter(n=>n.name===name).length,1,name);
 }
 assert.ok(clear(stoneAt,.53,last)&&lineFree(last,local(last,[0,3.84]),stoneAt,.53)&&lineFree(last,stoneAt,local(last),.53));
 assert.ok([...Array(6).keys()].every(i=>clear(thresholdSlot(i),.39,last)));
});
