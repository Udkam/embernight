import assert from 'node:assert/strict';
import { test } from 'node:test';
import { RiverJourney as Game } from '../src/game/tide/river.js';
import { validCheckpoint, checkpoint } from '../src/game/tide/record.js';
import { areas, dist, lineDist, clear, ahead } from '../src/game/land.js';
import { telegraph, warningStep } from '../src/game/opposition.js';
import { impact } from '../src/game/contact.js';
import { bills, invitation, keeps, mainCalls } from '../src/game/tide/bills.js';
import { planks, safeOnDeck, charged, foldEta, edge, crane, swingEta } from '../src/game/tide/traces.js';
import { rehearsing, echoes, meet, smear, repertory } from '../src/game/tide/encore.js';
import { patterns } from '../src/game/catalog.js';
import { voyage } from './tidal-pilot.mjs';

function encounter(key='ark',seed=214) {
  const j=new Game(seed,null,{});j.press('accept');j.press('skip');
  const s=j.s,id=bills[key][0];
  Object.assign(s.p,{x:areas[id].x,y:areas[id].y+.713});j.arrive(id);
  if(bills[key][1].length===1){const entry=mainCalls[id][0];s.tide.ledger[entry]='won';s.tide.history[entry]={seconds:3,best:2,hurt:0,guards:1};}
  if(!mainCalls[id]){s.tide.city.visited=[id];s.done[id]=true;}
  j.press('interact');
  if(!s.fight||s.fight.key!==key)throw Error(key+' '+JSON.stringify(s.fight));
  return j;
}

test('every inlet has its own actors, wind-ups and second act',()=>{
  const seen=new Set();
  for(const key of ['skiff','paper','cord','ark','weaver','hart']){
    const {s}=encounter(key);
    for(const e of s.enemies) {
      const moves=new Set();
      for(const phase of [1,2])for(const d of [1.8,3.25,5,9,14]){
        let prev=null;
        for(let cycle=0;cycle<10;cycle++) {
          const id=repertory({...e,prev,cycle,phase},d);
          assert.ok(['tableau','arc'].includes(patterns[id].type));
          moves.add(id);
          prev=id;
        }
      }
      assert.ok(moves.size>=(e.boss?4:2),e.model);
      for(const k of moves){assert.ok(!seen.has(k),k);seen.add(k);}
    }
    assert.ok(validCheckpoint(checkpoint(s)));
  }
});

test('withdrawals settle every side call once, without an award or repeat prompt',()=>{
  for(const key of Object.keys(bills)){
    const j=encounter(key),{s}=j;
    j.defeat();
    assert.equal(s.tide.ledger[key],'lost');
    assert.ok(s.p.hp>0);
    assert.ok(!s.tide.reward);
    assert.notEqual(invitation(s,s.id),key);
    assert.equal(j.encounter(key),false);
    const saved=checkpoint(s);
    assert.ok(validCheckpoint(saved),key);
    const back=new Game(34,saved,{});
    back.resume();
    assert.equal(back.s.tide.ledger[key],'lost');
    assert.equal(back.encounter(key),false);
  }
});

test('each side trophy survives a reload before or after the decision',()=>{
  const all=new Set();
  for(const [key,ids] of Object.entries(keeps)){
    const j=encounter(key);
    j.win();
    const snap=checkpoint(j.s);
    assert.ok(validCheckpoint(snap));
    const back=new Game(7,snap,{});
    back.resume();
    assert.equal(back.s.panel.type,'spoils');
    assert.deepEqual(back.s.tide.pool.slice().sort(),ids.slice().sort());
    for(const k of ids) {assert.ok(!all.has(k));all.add(k);}
    const prize=back.s.tide.pool[0];
    back.press('accept');
    back.take(prize);
    assert.deepEqual(back.s.bag,[prize]);
    assert.ok(!back.s.tide.reward && !invitation(back.s,back.s.id));
    assert.ok(validCheckpoint(checkpoint(back.s)));
  }
  assert.equal(all.size,9);
});

test('the suspended cargo leaves reachable safe boards on both sides of each capstan',()=>{
  const o=areas.Keel;
  let checked=0;
  for(let x=-14;x<15;x+=1.92)for(let y=-11;y<12;y+=1.84){
    const p={x:o.x+x,y:o.y+y,r:.441};
    if(!clear(p,p.r,'Keel'))continue;
    for(let i=0;i<17;i++) {
      const e={x:o.x+11*Math.cos(7.14*i)*Math.sin(i),y:o.y+9*Math.sin(15.1*i),r:1.57};
      if(!clear(e,e.r,'Keel')||dist(e,p)<e.r+p.r)continue;
      const rafts=planks({id:'Keel',p},e);
      assert.ok(rafts.length>0 && rafts.length<=3);
      assert.ok(rafts.some(q=>dist(p,q)<9.71 && clear(q,2.074,'Keel') &&
        [...o.walls,e].every(w=>lineDist(w,p,q)>=w.r+p.r-.017)));
      checked++;
    }
  }
  assert.ok(checked>1300);
});

test('the rain of boats hits once across the room, and nowhere on an illuminated board',()=>{
  for (const safe of [true,false]) {
    const {s}=encounter('ark'),e=s.enemies[0],p=s.p;
    e.phase=2;
    telegraph(s,e,'holdfast');
    const a=e.attack, hp=p.hp;
    assert.ok(validCheckpoint(checkpoint(s)));
    if(safe)Object.assign(p,{x:a.rafts[0].x,y:a.rafts[0].y});
    else Object.assign(p,ahead(areas.Keel,0,12));
    assert.equal(safeOnDeck(p,a),safe);
    p.blink=0;
    meet(s,e,a,patterns.holdfast);
    p.blink=0;
    meet(s,e,a,patterns.holdfast);
    assert.equal(hp-p.hp,safe?0:patterns.holdfast.power);
    a.rafts=[];
    assert.ok(!validCheckpoint(checkpoint(s)));
  }
});

test('a dash cuts the crossing in one stroke, strips silk and breaks stance only once',()=>{
  const {s}=encounter('weaver'), e=s.enemies[0];
  telegraph(s,e,'brocade');
  const a=e.attack;
  for(const u of [.01,.32,.64]){
    a.winded=u*a.wind;
    a.left=(1-u)*a.wind;
    rehearsing(s,e,a);
  }
  assert.equal(a.lines.length,3);
  e.gather=0;
  const hp=e.hp;
  impact(s,e,{damage:100,stagger:15,melee:true});
  assert.equal(hp-e.hp,39);
  assert.ok(validCheckpoint(checkpoint(s)));
  s.p.dodge={t:.05};
  rehearsing(s,e,a);
  assert.equal(s.fight.snipped,3);
  assert.ok(e.stagger>0 && !e.attack);
  assert.equal(s.stats.breaks,1);
  assert.equal(s.fx.filter(f=>f.msg?.startsWith('断丝')).length,1);
  assert.ok(a.lines.every(l=>l.cut));
  assert.ok(!charged({...a,left:.197}));
  assert.ok(charged({...a,left:.196}));
  assert.ok(charged({...a,stage:'live'}));
});

test('the charged seam cannot be cut and a forged move cannot load on another actor',()=>{
  const {s}=encounter('weaver'), e=s.enemies[0];
  telegraph(s,e,'baste');
  const a=e.attack;
  a.winded=a.wind-.165;a.left=.165;
  s.p.dodge={t:.115};
  rehearsing(s,e,a);
  assert.ok(!a.lines.some(l=>l.cut));
  s.p.dodge=null;
  assert.ok(validCheckpoint(checkpoint(s)));
  a.lines[0].end.y=190;
  assert.ok(!validCheckpoint(checkpoint(s)));
  telegraph(s,e,'fold');
  assert.ok(!validCheckpoint(checkpoint(s)));
});

test('the deer plays back a stroke from the past, while a true hit ignores a false silhouette',()=>{
  const {s}=encounter('hart'),e=s.enemies[0],p=s.p;
  for(let i=0;i<17;i++){
    e.age=i*.129;p.a=.17*i;p.swing=i===7?{}:null;
    echoes(s,e,.129);
  }
  p.swing=null;
  const lastX=p.x;
  p.x+=2;
  e.phase=2;
  telegraph(s,e,'recall');
  warningStep(s,e,1/120);
  const q=e.attack.steps[0];
  assert.equal(q.x,lastX);
  assert.equal(q.a,.17*7);
  assert.ok(q.reach>0);
  assert.ok(validCheckpoint(checkpoint(s)));
  e.image={...ahead(p,0,1.421),r:e.r,a:0,t:0};
  smear(s,0,2,1,true);
  assert.ok(e.image);
  smear(s,0,2,1,false);
  assert.ok(!e.image);
  assert.equal(s.fight.falseHits,1);
  assert.ok(validCheckpoint(checkpoint(s)));
  const hp=p.hp;
  p.blink=0;
  echoes(s,e,.72);
  assert.equal(p.hp,hp);
  echoes(s,e,.061);
  assert.equal(hp-p.hp,17);
  echoes(s,e,.1);
  assert.equal(hp-p.hp,17);
});

test('gold tells track physical contact on either pass of a folded wing and both crane directions',()=>{
  const a={origin:{x:0,y:0},a:.31,reach:patterns.fold.reach,id:'fold'};
  const span=patterns.fold.release;
  for(const u of [0,.52])for(const r of [2,6,10,12.6]){
    const p={...ahead(a.origin,a.a+.31/r,r),r:.377};
    a.live=u*span;
    const eta=foldEta(a,p,span);
    assert.ok(Number.isFinite(eta));
    assert.ok(Math.abs(dist(edge(a,(a.live+eta)/span),p)-.364-p.r)<1e-6);
    assert.ok(dist(edge(a,(a.live+eta-.002)/span),p)>.364+p.r);
    assert.equal(foldEta(a,{x:3,y:-2,r:.38},span),Infinity);
  }
  for(const dir of [-1,1])for(const offset of [-.61,.018,.973]){
    const e={x:0,y:0,age:0,a:.49,attack:{...a,id:'winch',dir,stage:'live',orbit:3.166}};
    const p={...ahead(a.origin,a.a+offset,3.624),r:.381};
    const t=swingEta(e.attack,p);
    assert.ok(t>0 && t<patterns.winch.release);
    e.attack.live=t;
    assert.ok(Math.abs(dist(crane(e),p)-1.017-p.r)<1e-6);
  }
});

test('a continuous button-only journey can take the ten invitations and return to the stall',()=>{
  const {j,records,marks}=voyage({route:'turn',letter:true,chime:true,full:true,bell:true,rivals:true,
    outings:['Pharmacy','Sluices','Opera','Falls','Scribe','Bamboo','ReedHall','Ink','Keel','Beacon','Kiln','School','Ferry','Signs','Loom','Glass','Radio','Tram','Drums','Drums','warp/Pharmacy','Haven']});
  assert.ok(j.s.tide.stopped);
  assert.equal(records.length,1);
  assert.equal(records[0].battles.length,15);
  assert.equal(records[0].keepsakes.length,4);
  for(const key of Object.keys(bills))assert.ok(j.s.tide.ledger[key]);
  for(const key of Object.keys(keeps)){
    assert.ok(marks[key+'-change']<marks[key+'-result']);
    assert.ok(j.s.bag.some(k=>keeps[key].includes(k)));
  }
  assert.ok(marks['ark-holdfast'] && marks['hart-reflection'] && marks['weaver-brocade']);
});
