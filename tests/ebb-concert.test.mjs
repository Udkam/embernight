import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {marks} from '../src/game/ebb/earmarks.js';
import {suites,nocturnes} from '../src/game/ebb/program.js';
import {islands,heart,last} from '../src/game/ebb/delta.js';
import {movement,incoming,loopOffset,cycleLength,tempo,parts,scoreClock,envelope} from '../src/game/tide/music.js';
import {signal,answerTone,tollAnswer} from '../src/game/contact.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {direction,dist} from '../src/game/land.js';
import {passageAcoustics} from '../src/game/tide/acoustic-space.js';

const asset=f=>readFileSync(new URL('../src/assets/audio/tide/'+f,import.meta.url));
test('8 short acoustic cues: checksum, nonoverlap, full decay and no bleed',()=>{
  const manifest=JSON.parse(asset('earmarks.json'));
  const pcm=asset('earmarks.mp3');
  assert.equal(createHash('sha256').update(pcm).digest('hex'),manifest.sha256);
  assert.equal(manifest.bytes,pcm.length);
  assert.deepEqual(marks,manifest.cuts);
  let silence=0;
  for(const [start,duration] of Object.values(marks)){
    assert.ok(start>=silence+.064);
    assert.ok(duration>.11);
    silence=start+duration;
  }
  assert.ok(silence<manifest.seconds);
  assert.ok(marks.glint[1] < .18);
  assert.ok(marks.uncross[1] > marks.glint[1]*1.8);
  assert.ok(marks.homecall[1]>3);
});
test('there is one reaction cue per incoming action, and an answer needs two clean replies',()=>{
  const j=new Crossing(214); j.press('accept'); j.press('skip');
  const s=j.s; s.notes=[]; s.fight={};
  const original={};
  signal(s,original,s.p,4,.7,1);
  assert.equal(s.notes.length,0);
  for(let i=0;i<10;i++)signal(s,original,s.p,.1,.7,1);
  assert.deepEqual(s.notes.map(q=>q.clip),['glint']);
  answerTone(s);tollAnswer(s,s.p);
  assert.equal(s.notes.some(q=>q.clip==='pact'),false);
  answerTone(s);tollAnswer(s,s.p);tollAnswer(s,s.p);
  assert.equal(s.notes.filter(q=>q.clip==='pact').length,1);
});
test('named river variations follow height, lever, pressure, fight and second wave without resetting the clock',()=>{
  const s={run:true,id:'Docks',p:{floor:0},tide:{arc:{},ledger:{}}};
  assert.equal(movement(s),'fordWay');s.p.floor=-2;
  assert.equal(movement(s),'fordShallows');s.tide.turn=2;
  assert.equal(movement(s),'fordTurning');s.tide.turn=0;
  s.fight={key:'pier',index:0};assert.equal(movement(s),'fordRun');
  s.fight.index=1;assert.equal(movement(s),'fordStorm');
  assert.deepEqual(new Set(['fordWay','fordRun','fordStorm','fordShallows','fordTurning'].map(tempo)),new Set([120]));
  assert.equal(loopOffset(11.33,1.33,32),10);
  assert.equal(nocturnes.length,23);
  assert.deepEqual(nocturnes.find(x=>x.title==='两封散场信').mixes,['filmAfter','filmLetterLift','filmSeatReturn']);
  assert.deepEqual(nocturnes.find(x=>x.title==='六盏低灯').mixes,['bankOpen','bankChoose','bankListen']);
  assert.deepEqual(nocturnes.find(x=>x.title==='第七声前一拍').mixes,['washPaperWay','washPaperRun','washPaperStorm']);
  assert.deepEqual(nocturnes.find(x=>x.title==='两盘之间').mixes,['scaleWay','scaleRun','scaleStorm']);
  assert.deepEqual(nocturnes.find(x=>x.title==='侧台两针').mixes,['hemWay','hemRun','hemTow']);
});
test('each lower ward uses its own synchronized acoustic overture, struggle, reveal and coda',()=>{
  const ledger=JSON.parse(asset('ledger.json'));
  // The original eighteen-shore commissioning ledgers, excluding newer
  // encounter-specific suites which have the same individual checksum tests.
  const stems=Object.entries(ledger.parts).filter(([k])=>!/^(scale|hem|runnel|shore|book)/.test(k)&&/Bank$|Oars$|Flood$/.test(k));
  assert.equal(stems.length,45);
  const early=stems.slice(0,24),letters=stems.slice(24);
  assert.equal(early.reduce((n,[,v])=>n+v.notes,0),6354);
  assert.equal(letters.reduce((n,[,v])=>n+v.notes,0),4134);
  assert.equal(letters.reduce((n,[,v])=>n+v.tracks,0),81);
  assert.equal(stems.reduce((n,[,v])=>n+v.tracks,0),178);
  assert.equal(new Set(stems.map(([,v])=>v.sha256)).size,45);
  const keys=new Set();
  for(const o of Object.values(islands)){
    if(o.id===heart)continue;
    const s={run:true,id:o.id,p:{floor:0},tide:{arc:{},ledger:{}},enemies:[]};
    if(o.annex==='nightlock'){
      assert.equal(movement(s),'lungWay');
      for(const [state,cue] of [[{},'lungRun'],[{scene:{stage:1}},'lungStill'],[{first:'weight'},'lungRise'],[{first:'gauge'},'lungStorm']]){
        s.fight={lockWatch:state};assert.equal(movement(s),cue);assert.equal(tempo(cue),tempo('lungWay'));
      }
      continue;
    }
    if(o.id==='LongWatch'){
      assert.equal(movement(s),'lionWatchWay');
      assert.deepEqual(incoming(s,'lionWatchWay'),['lionTread','lionAnswer']);
      s.fight={index:0};assert.equal(movement(s),'lionWatchStep');
      const e={model:'YearLion',boss:true,hp:36,phase:1,phaseTime:.72};s.enemies.push(e);
      assert.equal(movement(s),'lionWatchBreath');
      e.phaseTime=0;e.phase=2;assert.equal(movement(s),'lionWatchStorm');
      s.fight.waiting=true;assert.equal(movement(s),'lionWatchAfter');
      for(const k of ['Way','Step','Breath','Storm','After'])assert.equal(cycleLength('lionWatch'+k),32);
      continue;
    }
    if(o.annex==='pair'){
      assert.equal(movement(s),'washPaperWay');
      for(const [state,cue] of [[{},'washPaperRun'],[{scene:{}},'washPaperCue'],[{first:'ink'},'washPaperStorm'],[{first:'lamp'},'washPaperRise']]){
        s.fight={pair:state};assert.equal(movement(s),cue);assert.equal(tempo(cue),120);
      }
      continue;
    }
    const [way,run,storm]=['lobby','cinema'].includes(o.annex)?['filmWay','filmRun','filmStorm']:nocturnes[o.id===last?7:o.outer?o.book+8:o.book+1].mixes;
    assert.equal(movement(s),way);keys.add(way);
    assert.deepEqual(incoming(s,way),[Object.keys(parts[run])[1]]);
    s.fight={index:0};assert.equal(movement(s),run);
    const boss={hp:3,boss:1,phase:1};s.enemies.push(boss);
    const rise=movement(s);boss.phaseTime=1;
    const still=movement(s);boss.phaseTime=0;boss.phase=2;
    assert.equal(movement(s),storm);
    assert.equal(new Set([way,run,rise,still,storm]).size,5);
    for(const name of [way,run,rise,still,storm]){
      assert.equal(tempo(name),tempo(way));
      assert.equal(cycleLength(name),cycleLength(way));
      assert.ok(suites[name]);
    }
  }
  assert.equal(keys.size,14);
});
test('both ways round the supper table use opposing answers but preserve the piano clock',()=>{
  const a={epilogue:null,chorus:0,posts:{airmail:1}};
  const s={run:true,id:heart,p:{floor:0},tide:{arc:a,ledger:{}},enemies:[]};
  const match=(name,keys)=>{
    const k=movement(s);
    assert.equal(k,name);assert.equal(tempo(k),72);assert.equal(cycleLength(k),50);
    assert.deepEqual(Object.keys(parts[k]),keys);
  };
  for(const dir of [1,-1]){
    a.posts.airmail=+(dir===1);a.chorus=0;s.id=heart;
    match('bowlWay',['bowlBank']);
    a.chorus=1;
    match(dir===1?'bowlAtDoor':'bowlAtWindow',['bowlBank',dir===1?'bowlOars':'bowlFlood']);
    a.chorus=3;
    match(dir===1?'bowlUnderEaves':'bowlByStove',['bowlBank','bowlOars','bowlFlood']);
    a.chorus=null;a.home=dir;a.epilogue='home';s.id='Haven';
    match(dir===1?'bowlAtTable':'bowlPouring',['bowlBank','bowlOars','bowlFlood']);
  }
});

test('real tailrace preloads but does not start the next theme; the shelter leaves the battle mix alone',{skip:!process.env.EAVES_FIXTURE},()=>{
 const old=JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/263-real-old-flat-Winder.json','utf8').replace(/^\uFEFF/,''));
 assert.ok(validCheckpoint(old));
 const j=new Crossing(old.state.seed,old,{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 const s=j.s,play=()=>movement(s),heard=[],missed=[];
 function walk(r){
  const at={x:r[0],y:r[1]};
  for(let i=0;i<950&&dist(s.p,at)>.09;i++){
   const a=direction(s.p,at);j.step({x:Math.cos(a),y:Math.sin(a)});
   if(!heard.length||heard.at(-1)!==play())heard.push(play());
   if(s.p.floor<-.2&&!incoming(s,play()).includes(s.id==='Gills'?'cogBank':'lungBank'))missed.push(s.p.y);
  }
  assert.ok(dist(s.p,at)<.12);
 }
 assert.equal(play(),'lungWay');
 assert.ok(incoming(s,play()).includes('cogBank'));
 walk([233.55,91.39]);
 const q=passageAcoustics(s,play(),null);
 assert.deepEqual(q,{place:'rook-tailrace',depth:1,water:.148,wind:5310,score:.853});
 assert.equal(play(),'lungWay');
 walk([232,98]);assert.equal(play(),'lungWay');
 assert.equal(passageAcoustics(s,play(),null).wind,6855);
 walk([233.55,91.39]);walk([234.13,88.8]);walk([234.29,86.39]);walk([234.55,83.25]);
 assert.equal(s.id,'Turret');assert.equal(play(),'cogWay');
 assert.ok(incoming(s,play()).includes('lungBank'));
 walk([234.24,87.91]);walk([233.55,91.39]);walk([232,97.88]);
 assert.equal(s.id,'Gills');assert.equal(play(),'lungWay');
 assert.deepEqual(heard,['lungWay','cogWay','lungWay']);assert.deepEqual(missed,[]);
 const fighting={...s,id:'Turret',fight:{},enemies:[{boss:true,hp:800,maxHp:1711,phase:1}]};
 assert.equal(movement(fighting),'cogRise');
 assert.equal(scoreClock(movement(fighting)),scoreClock('cogWay'));
 assert.equal(tempo(movement(fighting)),168);
 assert.equal(tempo('lungWay'),80);
 assert.equal(envelope('lungWay','cogWay'),.963);
 assert.notEqual(scoreClock('lungWay'),scoreClock('cogWay'));
 assert.notEqual(passageAcoustics(fighting,movement(fighting),null).place,'rook-tailrace');
});
