import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {passage} from './ebb-pilot.mjs';
import {creeks,crossings,finished,keyhole,roadAllowed} from '../src/game/ebb/delta.js';
import {areas} from '../src/game/land.js';
import {table,workSignal} from '../src/game/ebb/workshops.js';
import {potsVolumes} from '../src/game/ebb/pots-layout.js';
import {spillSlug} from '../src/game/ebb/warm-tail.js';
import {teaBasket,teaSignal} from '../src/game/ebb/tea-service.js';

const summer='252-engine-Vitrify-won.json';
const starts={harvest:summer,basket:summer,four:summer,winter:'240-new-real-axle-Simmer-arrival.json'};

// Two existing checkpoints, ordinary button and stick input thereafter.
// The two roads meet the same Brewer with and without the four-cup gift.
export function teaReplay(route='harvest'){
 assert.ok(Object.hasOwn(starts,route),route);
 const source=starts[route],fromCheckpoint=JSON.parse(readFileSync(resolve(process.env.EAVES_FIXTURE||'.git/qa-v216-inputs',source),'utf8'));
 const full=route!=='winter';
 const {j,tape,marks}=passage({fromCheckpoint,collect:false,sideTrip({s,mark,walk,battle,wait,command,menu}){
  const stop=k=>mark(k,false);
  const southBank=()=>{
   const open=roadAllowed(s,crossings.AxleLanding);
   assert.equal(open,route==='winter');
   walk({x:383.6,y:155.86},.117);wait(63);stop('scarp');
   walk({x:373.68,y:157.82},.117);wait(63);stop('landingHead');
   if(open){
    walk({x:372.23,y:161.88},.117);wait(63);stop('highShore');
    assert.ok(s.p.floor>.5);
    walk({x:373.68,y:157.82},.117);
   }
   walk({x:378.14,y:153.35},.117);wait(63);stop('shoreReturn');
   assert.equal(s.p.floor,0);
  };
  const pickingTrip=()=>{
   const visit=(x,y,name)=>{
    walk({x,y},.137);
    assert.ok(!s.fight&&!s.panel);
    if(name){wait(37);mark(name);}
   };
   const use=name=>{
    assert.equal(teaSignal(s)?.name,name);
    command('interact');wait(21);
    assert.ok(!s.fight&&!s.panel);
   };
   visit(410.4,103.56);visit(406.85,98.93,'shoulder');
   visit(401.32,96.91,'bud');
   use('春梢');mark('picked');
   visit(399.27,94.73,'brow');
   assert.equal(s.p.floor,2.04);
   visit(394.28,96.91);visit(391.24,99.4,'sheds');visit(389.3,104.12);
   visit(383.09,106.06,'cradle');visit(382.98,111.95);
   visit(378.65,114.49);visit(376.51,116.17);visit(373.28,118.72,'bench');
   use('晒青匾');mark('heap');
   visit(373.34,119.61,'spreading');
   assert.ok(teaBasket(s).spread>0&&!teaBasket(s).cured);
   visit(373.36,121.53,'laid');
   assert.ok(teaBasket(s).cured);
   visit(376.13,125.2);visit(378.28,135.67,'ash');visit(387.81,140.09);
   visit(388.1,144.21,'well');
   const before=[s.cash,s.p.hp,s.tide.arc.workshops.length];
   use('井边东灶');mark('brew');
   const pot=teaBasket(s).steep;
   assert.equal(pot.leaves[1].show,route==='four'?0:1.656);
   visit(390.38,140.6,'eastLeaf');wait(136);mark('catch');
   assert.ok(pot.leaves[0].stepped&&!pot.leaves[1].stepped);
   visit(385.97,140.04,'westLeaf');wait(178);mark('infused');
   assert.ok(pot.leaves[1].stepped&&!teaBasket(s).steep);
   assert.deepEqual([s.cash,s.p.hp,s.tide.arc.workshops.length],before);
   assert.equal(finished(s,'Wither'),route==='four');
   assert.equal(keyhole(s,'Simmer'),'');
   battle('Simmer');
   assert.ok(finished(s,'Simmer'));
   wait(84);mark('steamOff');
   if(route==='basket')southBank();
  };
  const leg=(id,...names)=>{
   const way=creeks[s.id].find(q=>q.to===id);
   assert.ok(way&&roadAllowed(s,way.path),s.id+' → '+id);
   for(const [i,[x,y]] of way.path.points.entries()){
    walk({x,y},.43);
    if(names[i])stop(names[i]);
   }
   walk(areas[id],1.24);
   assert.equal(s.id,id);
   stop(id+'-landing');
  };
  assert.ok(keyhole(s,'Simmer'));
  if(full){
   leg('TeaBarges','kiln','ravine','basket');
   battle('TeaBarges');
   if(route==='basket')return pickingTrip();
   leg('Wither','wharf','ridge','green');
  }else{
   wait(51);stop('locked');
   leg('Wither','wellNorth','climb','ice');
  }
  battle('Wither');
  assert.equal(keyhole(s,'Simmer'),'');
  if(full){
   leg('Simmer','leaves','slope','mouth');
   leg('TwinPots','trough','aqueduct','spring');
   const channel=creeks.TwinPots.find(q=>q.path.slug===spillSlug).path;
   assert.ok(!roadAllowed(s,channel));
   wait(69);stop('square');
   for(const [i,key] of [0,1,2,1,0,1].entries()){
    const p=table(s).docks.findLast(d=>d.k===key);
    walk(p,.408);
    assert.equal(workSignal(s)?.k,key);
    if(!i)stop('empty');
    command('interact');wait(47);
    stop(['fill','pour','drain','saveTwo','refill','measure'][i]);
   }
   assert.deepEqual(potsVolumes(s),[4,3]);
   assert.ok(roadAllowed(s,channel));
   menu('resume');wait(47);stop('four');
   leg('Wither','sluice','cut','low','tail','ramp','return');
   leg('TeaBarges','drying','row','landing');
   if(route==='four')return pickingTrip();
   leg('TwinPots','load','terrace','basin');
   leg('Simmer','runoff','race','fire');
  }else leg('Simmer','leaves','slope','mouth');
  assert.equal(finished(s,'TwinPots'),full);
  battle('Simmer');
  assert.ok(finished(s,'Simmer'));
  wait(84);stop('steamOff');
  if(route==='winter')southBank();
 }});
 return {source,seed:j.s.seed,tape,marks};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 process.stdout.write(JSON.stringify(teaReplay(process.argv[2])),'utf8');
}
