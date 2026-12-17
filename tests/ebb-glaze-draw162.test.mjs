import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ahead,areas,dist,direction,PI} from '../src/game/land.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {paintBossVerb} from '../src/game/ebb/boss-verb-set.js';
import {glazeDrawKind,glazeDrawPlan,glazeDrawTime,glazeRadius,glazeDrawTouch,validGlazeDraw} from '../src/game/ebb/glaze-draw.js';
const fixture=process.env.EAVES_FIXTURE;
const load=n=>JSON.parse(readFileSync(fixture+'/'+n+'.json','utf8'));
function resume(cp){
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});return j;
}

test('a real second-phase glaze is locked to one physical pair of inward arcs and two unpainted exits',{skip:!fixture},()=>{
 const cp=load('162-new-arm');assert.ok(validCheckpoint(cp));
 const s=cp.state,z=s.fight.strokes.find(q=>q.kind===glazeDrawKind),e=s.enemies[0];
 assert.equal(e.phase,2);assert.ok(validGlazeDraw(z));assert.equal(s.fight.strokes.filter(q=>q.glazeTrack!=null).length,0);
 const ash={...z,t:z.wind+.04},near={...z,t:z.wind+glazeDrawTime-.04};
 assert.ok(glazeRadius(ash)>4.3&&glazeRadius(near)<1.56);
 for(const q of [ash,near]){
  const r=glazeRadius(q);
  for(const safe of [q.a,q.a+PI])assert.ok(!glazeDrawTouch(q,ahead(q,safe,r),.086),'holes remain open');
  for(const danger of [q.a+PI*.5,q.a-PI*.5])assert.ok(glazeDrawTouch(q,ahead(q,danger,r),.086),'actual moving rim');
  assert.ok(!glazeDrawTouch(q,ahead(q,q.a+PI*.5,r+.58),.086),'negative space');
 }
 assert.equal(glazeDrawPlan(s,e,areas.Hunt),null);
 const layers=[];
 const draw={shape(p,f,c,w,closed=true){layers.push([p,f,closed]);}};
 assert.ok(paintBossVerb(draw,ash,()=>{throw Error('must use actual world projection')},(q,h)=>[q.x,q.y,h],1,true,true));
 assert.equal(layers.filter(v=>v[1]==='#d99362b9').length,2);
 assert.ok(layers.every(([p])=>p.every(q=>q.every(Number.isFinite))));
 const swapped=structuredClone(cp.state);swapped.fight.strokes.find(q=>q.kind===glazeDrawKind).gap=.016;
 assert.ok(!validCheckpoint(checkpoint(swapped)),'altered safe gap rejected on load');
});

test('genuine saved Glazier hits once from standing, both normal movement responses work and the old cast stays old',{skip:!fixture},()=>{
 const cp=load('162-new-arm'),old=load('66-ordinary-warm-2');
 assert.ok(validCheckpoint(cp)&&validCheckpoint(old));assert.equal(old.state.fight.signatureVerbs,undefined);
 const legacy=resume(old);for(let i=0;i<219;i++)legacy.step({x:.04,y:.08});
 assert.ok(!legacy.s.fight?.strokes.some(x=>x.kind===glazeDrawKind));
 for(const mode of ['stand','slot','outer']){
  const j=resume(cp),s=j.s,z=s.fight.strokes.find(q=>q.kind===glazeDrawKind),hp=s.p.hp,id=z.id;
  const to=mode==='slot'?ahead(z,z.a,3.22):ahead(z,direction(z,s.p),5.15);
  for(let i=0;i<225;i++){
   const d=dist(s.p,to);
   if(i===63){assert.ok(validCheckpoint(checkpoint(s)));assert.equal(z.id,id);}
   j.step(mode==='stand'||d<.11?{}:{x:(to.x-s.p.x)/d,y:(to.y-s.p.y)/d});
  }
  assert.equal(s.p.hp,mode==='stand'?hp-13:hp,mode);
  assert.equal(z.hit,mode==='stand',mode);
 }
});
