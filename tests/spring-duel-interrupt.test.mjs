import test from 'node:test';
import assert from 'node:assert/strict';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {graftCuttable} from '../src/game/ebb/grafted-bud.js';
import {rootReady} from '../src/game/ebb/nursery-way.js';
import {direction,dist} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
import {playArcade} from './ebb-arcade-replay.mjs';

const visit=spring=>visitGarden(214,{},{spring});
// Record one regular run through the workshop. The duel is played again
// from the ferry, without injecting the boss, a hit or a stagger.
const {marks,tape}=passage({fromCheckpoint:checkpoint(visit(false).s),collect:false,finish:false,
  sideTrip({battle}){battle('Petals');battle('Aurora');}});
const through=(spring,label)=>playArcade(visit(spring),tape.slice(0,marks['Aurora-'+label]));

test('撒种蓄力破势只收回尚未抛出的两颗芽，已出手、花阵、水珠与普通访客不变',()=>{
  function replay(spring){
    const j=through(spring,'start'),{s}=j,b=s.fight,e=s.enemies[0];
    const caught=new Set();
    for(const op of tape.slice(marks['Aurora-start'],marks['Aurora-recognition'])){
      if(typeof op==='string'){j.press(op);continue;}
      const [n,x,y,bits]=op;
      for(let i=0;i<n;i++){
        const a=e.attack,strokes=b.strokes;
        j.step({x,y,light:!!(bits&1),heavy:!!(bits&2),guard:!!(bits&4)});
        if(a?.id!=='sow'||a.verbBeat||e.attack===a||!e.stagger)continue;
        const buds=strokes.filter(z=>z.kind==='bud');
        assert.equal(buds.length,2);
        const recalled=spring&&a.stage==='wind';
        for(const z of buds){
          assert.equal(z.cut,recalled);
          assert.equal(b.strokes.includes(z),!recalled);
        }
        if(a.stage==='wind'){
          for(const kind of ['flower','dew']){
            const field=strokes.find(z=>z.kind===kind);
            assert.ok(field&&!field.cut&&b.strokes.includes(field),kind);
          }
        }
        caught.add(a.stage);
        assert.ok(validCheckpoint(checkpoint(s)));
      }
    }
    assert.deepEqual(caught,new Set(['recover','wind']));
    assert.ok(rootReady(s)&&s.panel?.leaf?.ack);
    return [s.stats,s.tide.arc.ring,s.tide.arc.peals,s.cash];
  }
  assert.deepEqual(replay(true),replay(false));
});

test('转场后留出中距，轻击断芽后冲入花心，再斜闪擦过花朝',()=>{
  const j=through(true,'change'),{s}=j,e=s.enemies[0],p=s.p;
  function until(ready,move=()=>({})){
    for(let n=0;!ready();n++){
      assert.ok(n<100);
      const input=move();
      for(let i=0;i<6;i++)j.step(input);
    }
  }
  until(()=>!e.phaseTime,()=>{
    const a=direction(p,e.land);
    return dist(p,e.land)>7.2?{x:Math.cos(a),y:Math.sin(a)}:{};
  });
  until(()=>!!e.attack);
  const a=e.attack,b=s.fight,bud=b.strokes.find(z=>z.kind==='graftBud');
  assert.ok(bud&&graftCuttable(s,bud)&&bud.verbBeat===a.verbBeat);
  assert.ok(!b.strokes.some(z=>z.kind==='bud'));
  const hp=p.hp;
  playArcade(j,[[64,0,0,0],'light',[16,0,0,0]]);
  assert.ok(bud.cut&&!b.strokes.includes(bud));
  assert.equal(e.attack,a);
  assert.equal(a.stage,'wind');
  assert.ok(validCheckpoint(checkpoint(s)));
  until(()=>e.cycle>=2);
  const thrust=e.attack,flower=b.strokes.find(z=>z.kind==='flower');
  assert.equal(thrust.id,'gild');
  assert.ok(thrust.red&&flower.lobes===7);
  const center=direction(p,flower);
  playArcade(j,[[6,0,0,0],'dash',[30,Math.cos(center),Math.sin(center),0]]);
  assert.ok(dist(p,flower)<flower.hole&&!flower.hit);
  until(()=>thrust.locked);
  const flank=thrust.a+1.25*Math.PI,evades=s.stats.evades,petals=s.tide.arc.ring;
  playArcade(j,[[59,0,0,0],'dash',[7,Math.cos(flank),Math.sin(flank),0]]);
  assert.ok(thrust.contact&&!flower.hit);
  assert.equal(s.stats.evades,evades+1);
  assert.equal(s.tide.arc.ring,petals+1);
  assert.equal(p.hp,hp);
});
