import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {visitGarden} from '../src/game/ebb/garden-visit.js';
import {checkpoint,validCheckpoint,validState} from '../src/game/tide/record.js';
import {doorway,scrollFrame,scrollState,unfolded,scrollListening,signing} from '../src/game/ebb/spring-scroll-space.js';
import {scrollSignal} from '../src/game/ebb/spring-scroll-path.js';
import {scrollPlaces,scrollSelection} from '../src/game/ebb/spring-scroll-compass.js';
import {inkLanding} from '../src/game/ebb/ink-borrow.js';
import {playArcade} from './ebb-arcade-replay.mjs';
import {habit} from './pilot.mjs';

const load=name=>JSON.parse(readFileSync(new URL('./fixtures/landscape-61-'+name+'.json',import.meta.url),'utf8'));
const tick=(j,count=1,input={})=>{for(let k=0;k<count;k++)j.step(input);};
const site=s=>unfolded(scrollState(s),s.p);
function enter(){
  const initial=load('entry').state;
  const j=visitGarden(initial.seed,{},{spring:true});
  j.data=checkpoint({...initial,spring:true,cut:null,p:{...initial.p,...doorway}});
  assert.ok(validCheckpoint(j.data));
  j.resume();tick(j);
  assert.equal(scrollSignal(j.s)?.id,'unfold');
  j.press('interact');
  assert.ok(scrollState(j.s));
  return j;
}
function reach(j,x,z,max=1600){
  for(let k=0;k<max;k++){
    const p=site(j.s),dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);
    if(d<.012)return;
    const v=Math.min(1,d*120/(j.s.p.pace>.69?9.06:6.614));
    j.step({x:dx/d*v,y:dz/d*v});
  }
  assert.fail('missed '+[x,z]+' from '+JSON.stringify(site(j.s)));
}
function pick(j,key){
  const i=j.s.panel.items.findIndex(q=>q.key===key);
  assert.ok(i>=0,key);j.press('#'+i);
}
function ready(j,z=-48){
  reach(j,.0325878579342,z+.0488818937583);tick(j,80);
  assert.equal(scrollSignal(j.s)?.id,'challenge');
  j.press('interact');pick(j,'contest');
  // This historical entry has already seen the painter's introduction.
  assert.ok(j.s.cut||j.s.fight?.key==='undertowLandscape');
}
function finish(j){
  const {s}=j,b=s.fight,p=s.p;
  for(let n=0;n<1200&&s.fight===b&&!s.death&&!s.panel;n++){
    const e=s.enemies.find(e=>e.hp>0);
    if(e&&p.counter>0&&!p.swing&&!p.buffer.length&&Math.hypot(e.x-p.x,e.y-p.y)<6)j.press('art');
    tick(j,6,habit(j,'arc',n));
  }
  assert.ok(s.done.Landscape);
  pick(j,'mail/close');tick(j,40);
  assert.ok(validCheckpoint(checkpoint(s)));
  reach(j,1.1,-48.5);tick(j,40);
  assert.equal(scrollSignal(s)?.id,'seal');
  j.press('interact');assert.ok(signing(s));
}

test('the in-memory painting survives a visit resume, never an unrelated JSON copy',()=>{
  const j=enter(),s=j.s;
  reach(j,6.2,-12.7);j.press('interact');
  assert.ok(s.p.floor>0);
  const cp=checkpoint(s);
  assert.ok(validCheckpoint(cp));
  assert.equal(validState(JSON.parse(JSON.stringify(cp.state))),false);
  const other=visitGarden(s.seed,{},{spring:true});
  other.data=cp;other.resume();
  assert.equal(scrollState(other.s).marks,1);
  const a=scrollState(other.s);
  assert.notEqual(a,scrollState(s));
  const page=a.i; a.i=.4;
  assert.equal(validState(other.s),false);
  a.i=page;other.s.p.floor+=.8;
  assert.equal(validState(other.s),false);
  assert.ok(validCheckpoint(cp));
});

test('V yields the label to the echo and M navigates from the actual selection, then folds home',()=>{
  const j=enter(),s=j.s;
  tick(j,480);
  j.press('springSight');assert.ok(scrollListening(s));
  assert.equal(scrollSignal(s).id,'leaveScroll');
  tick(j,322);assert.ok(!scrollListening(s));
  tick(j,127,{x:0,y:-1});
  const lead=scrollFrame(s).boat.z;
  tick(j,61,{x:0,y:1});
  assert.equal(scrollFrame(s).boat.z,lead,'boat reversed when the player looked back');
  j.press('map');
  const rows=scrollPlaces(s),selected=scrollSelection(rows,s.panel,scrollFrame(s));
  assert.equal(selected.kind,'master');
  j.navigate(0,1);
  const next=rows[(rows.indexOf(selected)+1)%rows.length];
  assert.equal(s.panel.scrollId,next.id);
  j.press('accept');
  assert.equal(scrollFrame(s).cue.kind,next.kind);
  j.press('map');j.press('scrollReturn');
  assert.deepEqual(site(s),{x:0,z:8});
  assert.equal(scrollFrame(s).trail.length,1);
  j.press('interact');assert.equal(scrollState(s),null);
  assert.equal(scrollSignal(s).id,'unfold');
  assert.ok(validCheckpoint(checkpoint(s)));
});

test('a dash may cross a diagonal fold without teleporting its attack or activating another room',()=>{
  const j=enter(),s=j.s;
  reach(j,0,23);reach(j,23,23);
  const a=scrollState(s),start=site(s);
  j.press('dash');let previous=start;
  for(let i=0;i<32;i++){
    tick(j,1,{x:Math.SQRT1_2,y:Math.SQRT1_2});
    const q=site(s);
    assert.ok(Math.hypot(q.x-previous.x,q.z-previous.z)<.46);
    previous=q;
    assert.equal(s.id,'Landscape');
    assert.ok(!s.fight&&!s.panel);
    assert.ok(validCheckpoint(checkpoint(s)));
  }
  assert.deepEqual([a.i,a.j],[1,1]);
  assert.ok(Math.hypot(previous.x-start.x,previous.z-start.z)>4);
});

test('defeat at the rim, restock and re-enter from the centre without a second first visit',()=>{
  const j=enter();
  ready(j,-44.73);j.press('skip');
  for(let attempt=0;attempt<3;attempt++){
    assert.equal(j.s.fight.key,'undertowLandscape');
    assert.equal(j.fold(),false);
    for(let k=0;k<12000&&!j.s.panel;k++)j.step({});
    assert.equal(j.s.panel?.type,'retry');
    if(attempt<2)pick(j,'again');
  }
  pick(j,'settle');j.press('interact');pick(j,'rallyHome');
  j.press('interact');pick(j,'rejoin');
  j.press('pause');pick(j,'putOff');j.press('pause');pick(j,'foldScroll');
  j.press('interact');j.press('interact');reach(j,0,-48);
  assert.equal(scrollSignal(j.s).id,'rally');
  j.press('interact');pick(j,'rejoin');
  assert.equal(j.s.fight.key,'undertowLandscape');
  assert.ok(validCheckpoint(checkpoint(j.s)));
});

test('ordinary victory permits the paw seal and one following step, without a free ferry',()=>{
  const j=enter(),s=j.s;ready(j);j.press('skip');
  finish(j);
  tick(j,136);assert.ok(!scrollState(s).signed);
  assert.ok(!j.fold());
  tick(j,4);assert.ok(scrollState(s).signed);
  assert.equal(inkLanding(s),null);
  tick(j,150);assert.ok(!signing(s));
  assert.ok(!scrollFrame(s).shadow.ready);
  reach(j,4.4,-55.6);
  assert.equal(scrollSignal(s),null);
  tick(j,410);
  assert.equal(scrollSignal(s)?.node?.kind,'shadow');
  j.press('interact');tick(j,30);
  assert.equal(scrollFrame(s).shadow.stepAt,-100);
  tick(j,17,{x:-1,y:0});
  const step=scrollFrame(s).shadow.stepAt;
  assert.ok(step>0);tick(j,80,{x:1,y:0});
  assert.equal(scrollFrame(s).shadow.stepAt,step);
  assert.equal(scrollState(s).marks,8192);
  j.press('map');j.press('scrollReturn');j.press('interact');j.press('interact');
  assert.equal(scrollFrame(s).shadow,null);
  assert.ok(scrollState(s).signed);
  assert.equal(inkLanding(s),null);
  assert.ok(validCheckpoint(checkpoint(s)));
});

test('cut real ink, charge across it, walk over the live bridge and sail to Sounding',()=>{
  const j=enter(),s=j.s;ready(j);
  // The historical replay shares only this opening cut. Continue from the
  // current stroke instead of inheriting a win or a boat from the old tape.
  playArcade(j,load('tape').tape.slice(0,25));
  const b=s.fight,m=b.inkArt.mark,z=b.strokes[0],p=s.p;
  assert.ok(m&&z.paperCut&&!b.inkArt.crossed);
  const angle=Math.atan2(m.y-p.y,m.x-p.x);
  const dir={x:Math.cos(angle),y:Math.sin(angle)};
  tick(j,28);j.press('heavy');tick(j,54,{...dir,heavy:true});
  tick(j,1,dir);tick(j,23);
  assert.ok(z.bridgeAt>0&&!b.inkArt.crossed);
  tick(j,56,{x:-Math.sin(z.a),y:Math.cos(z.a)});
  assert.ok(b.inkArt.crossed);
  assert.equal(inkLanding(s),null);
  finish(j);
  j.press('skip');assert.ok(scrollState(s).signed&&!signing(s));
  assert.ok(!scrollFrame(s).boat.visible);
  assert.ok(s.tide.arc.inkFerry);
  reach(j,4.23,-41.59);
  assert.equal(scrollSignal(s)?.id,'inkboat');
  j.press('interact');tick(j,124);
  assert.equal(s.id,'Sounding');
  assert.equal(scrollState(s),null);
  assert.ok(validCheckpoint(checkpoint(s)));
});

