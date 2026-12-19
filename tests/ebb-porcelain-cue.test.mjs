import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {dist,direction} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {deepTask} from '../src/game/ebb/passage.js';
import {glazeTracks,glazeTemperature} from '../src/game/ebb/glaze-court.js';
import {glazeRunKind} from '../src/game/ebb/glaze-run.js';
import {glazeDrawKind} from '../src/game/ebb/glaze-draw.js';
import {porcelainCue} from '../src/game/ebb/porcelain-cue.js';

const revive=data=>{
 assert.ok(validCheckpoint(data));
 const j=new Crossing(data.state.seed,data,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 while(j.s.countdown)j.step({});
 return j;
};
const live=z=>z.glazeTrack!=null&&!z.cut&&!z.hit&&z.t>=z.wind&&z.t<z.life;

// Keep the 6.7 m approach used for the moving paired cast. A live
// channel on the pursuit line survives the potter's first stagger.
test('a stagger does not waive the middle channel; crossing at the cold stone avoids its 17-point hit',()=>{
 const gate=passage({seed:214,order:[2],slots:[0,1,2,3,4,5],collect:false,finish:false,stop:'Vitrify-knock'});
 const before=checkpoint(gate.j.s);
 let exposed,hot=0,duet=0,paired=false,cracked=false;
 const run=passage({fromCheckpoint:before,collect:false,sideTrip({battle}){battle('Vitrify');},
  skirmish({s}){
   const e=s.enemies.find(q=>q.model==='Glazier');
   if(!e||s.fight.timer>14||e.phase>1)return;
   const d=dist(e,s.p),a=direction(s.p,e)+(d>6.7?0:Math.PI);
   return Math.abs(d-6.7)>.25?{x:Math.cos(a),y:Math.sin(a)}:{};
  },
  inspect(s){
   const b=s.fight,strokes=b.strokes||[];
   const burning=strokes.filter(live);
   if(burning.length){
    hot++;
    const clue=deepTask(s);
    assert.doesNotMatch(clue,/追击/);
    assert.match(clue,/还烫|都烫/);
    for(const q of burning)assert.equal(glazeTemperature(s,q.glazeTrack,q.glazeHalf),2);
    if(new Set(burning.map(z=>z.glazeTrack)).size>1)paired=true;
    if(strokes.some(z=>z.kind==='crack'&&!z.hit&&!z.cut&&z.t<z.life)&&clue.includes('金裂'))cracked=true;
    // This is a real saved stance at 4.15 s, immediately before a
    // stick held toward the boss enters the still-hot western half.
    if(!exposed&&b.timer>=4.149&&b.timer<4.158&&b.verse?.lift)exposed=checkpoint(s);
   }
   if(strokes.some(z=>z.kind===glazeRunKind&&!z.hit&&!z.cut&&z.t<z.life)){
    assert.match(deepTask(s),/双釉.*两股之间/);duet++;
   }
  }});
 assert.ok(run.bouts.some(q=>q.id==='Vitrify'&&q.won));
 assert.ok(hot>120&&duet>60&&paired&&cracked&&exposed);
 for(const choice of ['pursue','gap','pause']){
  const j=revive(exposed),{s}=j,hp=s.p.hp;
  const warning=s.fight.strokes.filter(live);
  assert.match(deepTask(s),/中沟还烫.*白瓷/);
  let hit=0;
  for(let i=1;i<=24;i++){
   const aim=choice==='pursue'?s.enemies[0]:choice==='gap'?glazeTracks[1].gap:null;
   const d=aim?dist(s.p,aim):0;
   j.step(d>.09?{x:(aim.x-s.p.x)/d,y:(aim.y-s.p.y)/d}:{});
   if(warning.some(z=>z.hit)){hit=i;break;}
  }
  assert.equal(hit,choice==='pursue'?3:0);
  assert.equal(hp-s.p.hp,choice==='pursue'?17:0);
  if(hit){
   const spent=warning.find(z=>z.hit);
   assert.ok(spent.t<spent.life);
   assert.equal(glazeTemperature(s,spent.glazeTrack,spent.glazeHalf),0);
  }
  if(choice==='gap')assert.ok(dist(s.p,glazeTracks[1].gap)<.15);
 }
});

const arm=process.env.EAVES_FIXTURE&&resolve(process.env.EAVES_FIXTURE,'162-new-arm.json');
test('the inward glaze names the opposed breaks, then stops calling the player back inside',
 {skip:!arm||!existsSync(arm)},()=>{
 const j=revive(JSON.parse(readFileSync(arm,'utf8'))),{s}=j;
 const z=s.fight.strokes.find(q=>q.kind===glazeDrawKind);
 assert.match(deepTask(s),/釉圈.*缺口/);
 let outside=false;
 for(let i=0;i<260&&z.t<z.life;i++){
  const a=z.a;
  j.step({x:Math.cos(a),y:Math.sin(a)});
  if(porcelainCue(s)?.includes('圈外'))outside=true;
 }
 assert.ok(outside);
 assert.equal(porcelainCue(s),null);
});

test('legacy fights and spent, obscured or interrupted marks cannot raise a spurious channel alert',()=>{
 const prior=JSON.parse(readFileSync(new URL('./ebb-glaze-before66.json',import.meta.url),'utf8'));
 assert.ok(validCheckpoint(prior));assert.equal(porcelainCue(prior.state),null);
 const z={kind:'kiln',glazeTrack:2,glazeHalf:0,t:.2,wind:.47,life:1.5};
 const s={id:'Vitrify',fight:{key:'encoreVitrify',glazeCourt:true,strokes:[z]}};
 assert.match(porcelainCue(s),/南沟.*白瓷/);
 for(const extra of [{hit:true},{cut:true},{t:1.5},{veiled:.3}]){
  assert.equal(porcelainCue({...s,fight:{...s.fight,strokes:[{...z,...extra}]}}),null);
 }
 for(const key of ['panel','cut','death'])assert.equal(porcelainCue({...s,[key]:{}}),null);
 assert.equal(porcelainCue({...s,fight:{...s.fight,glazeCourt:false}}),null);
});
