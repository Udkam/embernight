import test from 'node:test';
import assert from 'node:assert/strict';
import {fairBridgeFrame} from '../src/game/ebb/fair-bridge-frame.js';
import {creeks,crossings} from '../src/game/ebb/delta.js';

test('the neutral festival bridge keeps the same exploration shot weight in either direction',()=>{
 const route=crossings.ClappersToUmbra;
 assert.ok(creeks.Clappers.some(q=>q.to==='Umbra'&&q.path.slug===route.slug));
 assert.ok(creeks.Umbra.some(q=>q.to==='Clappers'&&q.path.slug===route.slug));
 const [a,b,c]=route.points;
 const at=(id,p)=>fairBridgeFrame({id,p});
 const t=(id,[x,y])=>at(id,{x,y}).t;
 assert.equal(t('Clappers',a),0);
 assert.equal(t('Umbra',c),1);
 for(const [x,y] of [[219.57,-6.04],[220.03,-1.84],b]){
  assert.equal(t('Clappers',[x,y]),t('Umbra',[x,y]));
  assert.ok(t('Clappers',[x,y])>0&&t('Clappers',[x,y])<1);
 }
 assert.equal(at('HourDrum',{x:b[0],y:b[1]}),null);
 assert.equal(at('Clappers',{x:b[0]+12,y:b[1]}),null);
 for(const id of ['Clappers','Umbra']){
  for(const exit of creeks[id].filter(q=>q.path.slug!==route.slug)){
   for(const [x,y] of exit.path.points.slice(0,2))assert.equal(at(id,{x,y}),null);
  }
 }
 for(const end of [a,c]){
  const id=end===a?'Clappers':'Umbra',p={x:end[0],y:end[1]};
  assert.equal(fairBridgeFrame({id,p,fight:{key:'undertowUmbra'}}),null);
  assert.equal(fairBridgeFrame({id,p,cut:{name:'intro'}}),null);
 }
});
