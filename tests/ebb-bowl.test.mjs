import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {basinNote,basinSignal,underLedger,underPath,underStory} from '../src/game/ebb/under-ledger.js';
import {heart,creeks,crossings,finished} from '../src/game/ebb/delta.js';
import {indexRows} from '../src/game/tide/chronicle.js';
import {clear,dist} from '../src/game/land.js';
import {makeBasin} from './basin-witness-replay.mjs';
import {basinWitnessSpot} from '../src/game/ebb/basin-witness-layout.js';

const save=(s,name)=>{
 const last=checkpoint(s);assert.ok(validCheckpoint(last),name);
 if(process.env.BOWL_PROOF)writeFileSync(resolve(process.env.BOWL_PROOF,'26-'+name+'.json'),JSON.stringify(last));
 return last;
};
const base={seed:214,collect:true,finish:false,prepareReturn:true,playBowl:true,slots:[0,1,3,5]};
test('both first witnessed above-ground choices enter the same basin but tell the right cause and physically take different streets',()=>{
 for(const [route,it,order,name] of [['turn','seals',[0],'Washbank'],['reply','letters',[4],'Catch']]){
  const v=passage({...base,route,routeChoice:it,order,snap:['bowl-down','hub','route-picked',name+'-arrive'],
   sideTrip({s,walk,warp,menu,wait,command}){
    assert.ok(finished(s,name));assert.equal(underLedger(s)?.first,name);
    assert.ok(underStory(s).line.includes(route==='turn'?'让船转了':'铜管'));
    warp(heart);walk(basinNote,.713);assert.equal(s.tide.arc.chartRoute,it);
    assert.equal(basinSignal(s)?.id,'basinNote');save(s,'rub-ready-'+route);
    const pockets=[s.cash,s.stats.coins,s.bag.length,s.tide.arc.readings.length];
    command('interact');assert.equal(s.panel?.title,'碗沿少了一耳');menu('resume');wait(23);
    assert.ok(underLedger(s).rubbed);assert.ok(indexRows(s,'story').some(x=>x[0]==='bowl'));
    assert.equal(basinSignal(s)?.id,'basinEcho');save(s,'echo-ready-'+route);
    const witness=s.tide.arc.readings[0];command('interact');
    assert.equal(s.panel?.title,'把第一句话交回去');menu('resume');wait(23);
    assert.equal(underLedger(s).echo,witness);assert.deepEqual([s.cash,s.stats.coins,s.bag.length,s.tide.arc.readings.length],pockets);
    assert.equal(basinSignal(s),null);assert.ok(indexRows(s,'story').some(x=>x[0]==='echo'));
    save(s,'echo-done-'+route);
   }});
  assert.equal(v.j.s.id,heart);
  assert.deepEqual(v.images.map(x=>x[0]),['bowl-down','hub','route-picked',name+'-arrive']);
  const [[,cut],[,landed],[,chosen],[,first]]=v.images;
  assert.equal(cut.state.cut.name,'bowlDown');assert.equal(cut.state.tide.chronicle.under.route,route);
  assert.equal(landed.state.cut,null);assert.equal(chosen.state.tide.arc.chartRoute,it);
  const arrow=underPath(chosen.state);
  assert.equal(arrow.id,name);
  assert.ok(creeks[heart].some(q=>q.to===arrow.id&&dist({x:q.path.points[0][0],y:q.path.points[0][1]},arrow.aim)<.01));
  assert.equal(first.state.tide.chronicle.under.first,name);
  for(const [mark,sv] of v.images)if(process.env.BOWL_PROOF)writeFileSync(resolve(process.env.BOWL_PROOF,'26-'+route+'-'+mark+'.json'),JSON.stringify(sv));
 }
});
test('scene skips and pause/save cannot grant the rubbing or a first thought, and no visit sets either course automatically',()=>{
 const v=passage({...base,route:'rush',stop:'bowl-down',snap:['bowl-down']});
 const j=new Crossing(214,v.images[0][1],{},{});j.resume();
 const s=j.s;
 assert.equal(s.id,heart);assert.equal(s.cut.name,'bowlDown');assert.ok(!s.tide.arc.chartRoute);
 const before=[s.stats.kills,s.stats.coins,s.cash,s.p.hp,s.tide.arc.readings.length];
 j.press('accept');assert.equal(s.cut.index,1);save(s,'halfway');
 j.press('skip');assert.equal(s.cut,null);
 assert.equal(underLedger(s).first,null);assert.equal(underLedger(s).rubbed,false);assert.equal(underLedger(s).echo,null);
 assert.deepEqual([s.stats.kills,s.stats.coins,s.cash,s.p.hp,s.tide.arc.readings.length],before);
 assert.ok(!s.tide.arc.chartRoute&&underStory(s).line.includes('直桥'));
 assert.ok(!underPath(s));
 const corrupt=structuredClone(s);corrupt.tide.chronicle.under.first='Epicycle';
 assert.equal(validCheckpoint(checkpoint(corrupt)),false);
 corrupt.tide.chronicle.under.first=null;corrupt.tide.chronicle.under.echo='Washbank';
 assert.equal(validCheckpoint(checkpoint(corrupt)),false);
});
test('the authored basin and rubbing slate fit a physically reachable side without taking any bridge out of the network',()=>{
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url)),parts=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
 for(const key of ['UnderBasin','UnderBasinClay','UnderBasinLug','UnderRubbingSlate','RubbingPaper','BasinWetTickets','BasinReplyHorn','BasinEmptySeat'])
  assert.equal(parts.filter(n=>n.name===key).length,1,key);
 assert.ok(clear(basinNote,.58,heart));
 assert.ok(clear(basinWitnessSpot,.57,heart));
 assert.equal(Object.values(crossings).filter(r=>r.street===heart||r.end===heart).length>=6,true);
});
test('each actual upper crossing has a different tangible account and no automatically completed chapter task',()=>{
 const names=new Set();
 for(const kind of ['turn','reply','rush']){
   const r=makeBasin(kind);
   const a=r.normal.seen;
   assert.ok(r.fromFresh>230&&a.read.read&&a.read.story.includes('basinWitness'));
   assert.equal(a.landed.artifact,a.read.artifact);
   assert.equal(a.landed.read,false);
   assert.equal(a.read.rubbed,false);
   assert.equal(a.read.first,null);
   names.add(a.read.artifact);
 }
 assert.equal(names.size,3);
});
