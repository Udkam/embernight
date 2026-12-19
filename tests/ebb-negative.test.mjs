import test from 'node:test';
import assert from 'node:assert/strict';
import {clear,ahead,lineFree,dist} from '../src/game/land.js';
import {headAt,aperture,flashHit,rolls,shutters,clickAt} from '../src/game/ebb/photometry.js';
import {bearings} from '../src/game/ebb/exposure.js';
import {last,reel,islands,deltaWaves} from '../src/game/ebb/delta.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {deepTask} from '../src/game/ebb/passage.js';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
const {PI}=Math;

test('shadow widens behind the original silhouette; the moving strip only hurts outside its gap',()=>{
  const m={shape:'shade',...shutters.master};
  assert.equal(flashHit(m,0,0,.1),true);
  assert.equal(flashHit(m,2,0,.1),false);
  assert.equal(flashHit(m,3,aperture(m,3),.12),true);
  assert.equal(flashHit(m,6,aperture(m,3),.12),false);
  const z={shape:'reel',...rolls.master};
  z.life=z.wind+z.time;z.t=z.wind;z.door=z.notch;
  assert.equal(headAt(z),-z.span);
  assert.equal(flashHit(z,0,0,.113),false);
  assert.equal(flashHit(z,-z.span,z.door,.113),false);
  z.t=clickAt(z);
  assert.ok(Math.abs(headAt(z))<1e-9);
  assert.ok(flashHit(z,0,0,.113));
  assert.equal(flashHit(z,0,z.door,.113),false);
  z.t=z.life;assert.equal(headAt(z),z.span);
});

test('each shutter and the next notch have a connected landing, including edges and both buttresses',()=>{
  let n=0;
  for(let x=-15;x<15;x+=.61)for(let y=-13;y<13;y+=.62){
    const p={x:islands[last].x+x,y};
    if(!clear(p,.4,last))continue;
    for(let i=0;i<4;i++){
      const a=bearings(last,p,i*PI/2),point=ahead(p,a,2.64),notch=ahead(p,a,rolls.master.notch);
      assert.ok(clear(point,.562,last)&&clear(notch,.384,last)&&lineFree(last,p,point,.379));
      for(const sign of [1,-1]){
        const a2=bearings(last,p,a+sign*1.387,a,sign),back=ahead(p,a2,2.64);
        assert.ok(clear(back,.509,last)&&lineFree(last,point,back,.396));
        assert.ok(dist(point,back)<5.32);
      }
      n++;
    }
  }
  assert.ok(n>5200);
});
const direct={seed:214,order:[2,4,5,1],collect:false,slots:[0,1,3,5],ending:'letgo',
  darkroom:true,back:true,counterplay:true};
test('the darkroom needs a completed answer, not a new map ID or a free seal',()=>{
  const snap=['answer','negative','Pinhole-shade11','Reelrunner-roll1','Apparitor-shade22','portrait'];
  // Keeping the old film gap does not block the actor's red dash. On
  // retry, use an ordinary sidestep before returning to the old image.
  let dodged=false;
  function sideStep({s,command}){
    if(s.fight.key!==reel)return;
    const e=s.enemies.find(q=>q.hp&&q.model==='Apparitor');
    const a=e?.attack,p=s.p;
    if(a?.id!=='longCape'||!a.locked||a.stage!=='wind'||a.left>.22)return;
    const c=Math.cos(a.a),d=Math.sin(a.a);
    const side=(p.y-e.y)*c-(p.x-e.x)*d;
    if(Math.abs(side)>1.85)return;
    const sign=side<0?-1:1;
    if(!p.dodge&&!p.dashCD&&p.steps&&!p.buffer.some(t=>t.key==='dash')){
      if(deepTask(s).includes('退幕'))dodged=true;
      command('dash');
    }
    return {x:-sign*d,y:sign*c};
  }
  const run=passage({...direct,snap,lose:reel,skirmish:sideStep});
  assert.ok(dodged);
  assert.equal(run.images.length,snap.length);
  assert.deepEqual(run.bouts.slice(-2).map(z=>z.won),[false,true]);
  assert.equal(run.j.s.tide.arc.epilogue,'letgo');
  assert.ok(run.bouts.at(-1).prints>6);
  assert.equal(run.j.s.tide.arc.echoes.find(e=>e.id===last).count,1);
  assert.ok(!run.j.s.tide.ledger[reel]&&run.j.s.tide.ledger[islands[last].key]);
  deltaWaves[reel].flat().forEach(m=>assert.ok(run.seen.includes(m)));
  for(const [name,q] of run.images){
    assert.ok(validCheckpoint(q),name);
    const j=new Crossing(214,q,{},{});j.resume();
    assert.equal(j.s.id,last);
    if(name==='answer'){
      assert.equal(j.encounter(reel),false);
      assert.ok(!j.s.panel.items.some(v=>v.key==='mail/photo'));
    }
    if(name==='portrait')assert.ok(j.s.tide.arc.echoes.some(e=>e.id===last));
    if(!j.s.fight)continue;
    const b=j.s.fight;
    assert.equal(b.key,reel);assert.ok(!b.heirs&&!b.recalled&&!b.coda);
    const cut=structuredClone(j.s);
    cut.fight.strokes[0].reach=412;
    assert.equal(validCheckpoint(checkpoint(cut)),false);
    const i=j.s.panel.items.findIndex(z=>z.key==='wake');assert.ok(i>=0);
    j.press('#'+i);
    const steps=j.s.countdown+138;
    for(let k=0;k<steps;k++)j.step({});
    assert.ok(validCheckpoint(checkpoint(j.s)),name);
  }
});
test('a short route cannot tank the shutters by holding light attack without a counter',()=>{
  const result=passage({...direct,debug:true,retries:0,counterplay:false,battleStyle:{[reel]:'hold'}});
  assert.match(result.error?.message||'',/lost encoreDryHeart/);
  const q=result.bouts.at(-1);
  assert.ok(q.hurt>=q.hp&&!q.won&&q.guards===0,JSON.stringify(q));
  assert.equal(result.j.s.tide.arc.echoes.length,0);
  const j=result.j;j.press('#1');
  assert.equal(j.s.tide.arc.rallies[reel].held,true);
  assert.ok(validCheckpoint(checkpoint(j.s)));
  j.press('interact');assert.equal(j.s.panel?.rally,reel);
  j.press('accept');assert.equal(j.s.fight?.key,reel);
});
