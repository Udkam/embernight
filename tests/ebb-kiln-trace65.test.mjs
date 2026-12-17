import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {kilnTrace,kilnPlaces,kilnTraceSignal} from '../src/game/ebb/kiln-trace.js';
import {deepSignal,puzzle} from '../src/game/ebb/passage.js';
import {finished} from '../src/game/ebb/delta.js';
import {indexRows} from '../src/game/tide/chronicle.js';
import {clear,dist} from '../src/game/land.js';

const paper=s=>indexRows(s,'story').find(x=>x[0]==='kilnBowl');
const pocket=s=>[s.cash,s.stats.coins,s.stats.kills,s.tide.arc.decisions.slice(),
 s.tide.arc.readings.slice(),s.tide.arc.emblems?.slice()];
const safeKeys=[ 'Flue-won','65-before-pick','65-carried','65-before-fit','65-signed','65-close-held','65-fitted','65-return' ];

test('the matching gold stand shares the bowl mesh and no ritual button or collision footprint',()=>{
 assert.ok(clear(kilnPlaces.grate,.61,'Flue'));
 assert.ok(clear(kilnPlaces.reach,.61,'Shardgate'));
 assert.ok(dist(kilnPlaces.reach,kilnPlaces.bench)<1.75);
 const glb=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
 const nodes=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12))).nodes;
 for(const name of ['KilnOxHalfBowl63','KilnFittingStand65','KilnBenchSocket65','KilnJoinedGold65','KilnRinseMark65','KilnStapleMark65','KilnSealMark65'])
   assert.equal(nodes.filter(n=>n.name===name).length,1,name);
});

test('an optional recovered bowl survives a true bridge and battle, repairs once, and teaches but cannot earn the seal',()=>{
 const baseline=passage({seed:214,route:'turn',order:[2],slots:[0,1,2,3],finish:false,
  collect:false,prepareReturn:false,stop:'Flue-won',snap:['Flue-won']});
 const plain=baseline.images.find(([s])=>s==='Flue-won')?.[1];
 let atPick,atFit;
 assert.ok(validCheckpoint(plain));
 const game=passage({fromCheckpoint:plain,finish:false,collect:false,snap:safeKeys,verbose:!!process.env.SEAM65_PROOF,
  sideTrip({s,j,walk,roam,battle,menu,command,mark,wait}){
    assert.equal(kilnTrace(s),null);assert.equal(paper(s),undefined);
    walk(kilnPlaces.grate,.491);mark('65-before-pick');
    atPick=pocket(s);
    assert.equal(deepSignal(s).id,'kilnShard');
    command('interact');mark('65-carried');
    assert.equal(kilnTrace(s),'carried');assert.equal(kilnTraceSignal(s),null);
    assert.deepEqual(pocket(s),atPick);assert.match(paper(s)[2],/另|半边/);
    roam('Shardgate');battle('Shardgate');assert.ok(finished(s,'Shardgate'));
    walk(kilnPlaces.reach,.49);mark('65-before-fit');
    const chips=puzzle(s),pledges=JSON.stringify(s.tide.arc.pledges);
    assert.deepEqual(chips.order,[0,2,1]);assert.equal(chips.step,0);
    for(const p of chips.posts)assert.ok(dist(p,kilnPlaces.reach)>1.96,'bench never consumes the ritual key');
    atFit=pocket(s);
    assert.equal(deepSignal(s).id,'kilnSeam');
    command('interact');assert.equal(s.cut.name,'kilnJoin');mark('65-signed');wait(167);
    assert.ok(s.cut?.elapsed>1.2);mark('65-close-held');wait(201);
    assert.equal(s.cut,null);mark('65-fitted');
    assert.equal(kilnTrace(s),'fitted');
    assert.deepEqual(pocket(s),atFit);
    assert.equal(JSON.stringify(s.tide.arc.pledges),pledges);
    assert.match(paper(s)[2],/金扣合缝/);
    command('interact');
    assert.equal(s.panel.title,'补好也要留个缺口');menu('resume');
    assert.deepEqual(pocket(s),atFit);
    roam('Flue');walk(kilnPlaces.grate,.51);mark('65-return');
    assert.equal(kilnTraceSignal(s),null);
    assert.deepEqual(pocket(s),atFit);
    assert.equal(j.s.id,'Flue');
  }});
 const saves=Object.fromEntries(game.images),repaired=saves['65-fitted'];
 assert.ok(validCheckpoint(repaired));
 const old=new Crossing(214,repaired,{},{});old.resume();assert.equal(kilnTrace(old.s),'fitted');
 const view=s=>[s.id,s.p.x,s.p.y,s.p.hp,s.p.focus,...pocket(s),s.tide.arc.pledges,kilnTrace(s)];
 for(const name of ['65-signed','65-close-held']){
    const replay=new Crossing(214,saves[name],{},{});replay.resume();assert.equal(replay.s.cut.name,'kilnJoin');
    replay.press('skip');
    assert.equal(replay.s.cut,null);assert.deepEqual(view(replay.s),view(old.s));
 }
 const impossible=structuredClone(saves['65-close-held'].state);impossible.p.x+=.2;
 impossible.tide.arc.kilnTrace='carried';assert.equal(validCheckpoint(checkpoint(impossible)),false);
 const trial=passage({fromCheckpoint:repaired,finish:false,collect:false,
  sideTrip({s,walk,command,mark,menu,wait}){
   const posts=puzzle(s).posts,oldCount=s.tide.arc.secrets.length;
   for(const [i,k] of [0,2,1].entries()){
    walk(posts[k],.49);assert.equal(deepSignal(s).id,'rune');mark('65-rune-'+i);
    command('interact');wait(24);
    assert.equal(s.tide.arc.pledges[2],i+1);
   }
   assert.equal(s.tide.arc.secrets.length,oldCount+1);
   assert.equal(kilnTrace(s),'fitted');assert.equal(s.panel.type,'talk');
   mark('65-rune-earned');menu('resume');
  }});
 const falseNote=structuredClone(saves['65-carried'].state);falseNote.tide.arc.kilnTrace='fitted';
 assert.equal(validCheckpoint(checkpoint(falseNote)),false,'not repaired just by looking at the book');
 const falseVictory=structuredClone(plain.state);falseVictory.seen.Flue=false;falseVictory.tide.arc.kilnTrace='carried';
 assert.equal(validCheckpoint(checkpoint(falseVictory)),false,'unseen bowl cannot exist');
 if(process.env.SEAM65_PROOF){
   const put=(name,obj)=>writeFileSync(resolve(process.env.SEAM65_PROOF,name+'.json'),JSON.stringify(obj));
   put('65-legacy-flue-won',plain);put('65-kiln-tape',{cmds:game.tape,marks:game.marks,bouts:game.bouts});
   for(const [name,data] of game.images)if(name.startsWith('65-'))put(name,data);
   put('65-rune-tape',{cmds:trial.tape,marks:trial.marks});
 }
});
