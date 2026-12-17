import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {mirrorBeat,mirrorRole,mirrorHint,drawMirrorPane} from '../src/game/ebb/silver-pane.js';
import {cos,sin,direction,ahead,dist} from '../src/game/land.js';
import {touched} from '../src/game/ebb/paint.js';

const fixtures=JSON.parse(readFileSync(new URL('./ebb-mirror-panes79-fixture.json',import.meta.url)));
function arrive(key){
 const saved=fixtures[key];assert.ok(validCheckpoint(saved));
 const j=new Crossing(214,saved,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
 assert.equal(j.s.id,'Manyfaces');
 return j;
}
const panes=j=>j.s.fight.strokes.filter(q=>q.kind==='pane');
function walk(j,n,x=0,y=0){for(let i=0;i<n;i++)j.step({x,y});}
test('the old archive preserves the first synchronized pair, later fold and lone Mirror Cast',()=>{
 const j=arrive('bare-1-pair-outer-wait'),d=panes(j);
 assert.deepEqual(d.map(x=>mirrorRole(x,d)),['duet','duet','lag']);
 assert.deepEqual(d.map(x=>mirrorBeat(x)),['open','open','open']);
 assert.ok(d[0].wind===d[1].wind&&d[2].wind-d[0].wind>.69);
 assert.match(mirrorHint(j.s),/折镜慢一拍/);
 const o=arrive('bare-1-pair-outer-close'),e=panes(o);
 assert.deepEqual(e.map(mirrorBeat),['closing','closing','open']);
 const k=arrive('bare-2-single-alone-wait'),f=panes(k);
 assert.equal(f.length,1);assert.equal(mirrorRole(f[0],f),'cast');
 const g=arrive('gift-1-pair-alone-wait'),p=panes(g);
 assert.ok(g.s.tide.arc.workshops.includes('Lightwell'));
 assert.deepEqual(p.map(x=>mirrorRole(x,p)),['duet','duet']);
 assert.match(mirrorHint(g.s),/同时落/);
});
test('both window drawings stay inside the real strike boundary, even with reduced motion',()=>{
 const j=arrive('bare-1-pair-outer-close'),d=panes(j);
 for(const q of d){
  const opts={path:[],stroke:[]},path=(x,y)=>[x,y];
  const pen={shape:(f)=>opts.path.push(...f),segment:(u,v,a,b)=>opts.stroke.push([u,v],[a,b])};
  for(const reduced of [true,false]){
   assert.ok(drawMirrorPane(pen,q,d,path,reduced));
   for(const [x,y] of [...opts.path,...opts.stroke])assert.ok(Math.abs(x)<=q.r+1e-8 && Math.abs(y)<=q.r+1e-8);
  }
  const edge=ahead(q,q.a,q.r);
  assert.ok(touched(q,edge,1e-8)&&!touched(q,ahead(q,q.a,q.r+.18),.117));
 }
});
test('same old pair, real inputs: the first answer can still lose to the delayed pane, and the workshop removes only that beat',()=>{
 const tap=leave=>{const j=arrive('bare-1-pair-outer-wait'),d=panes(j);
  walk(j,92,0,1);const interim={hp:j.s.p.hp,y:j.s.p.y};
  walk(j,leave);walk(j,80,1,0);walk(j,76);return {j,d,interim};};
 const early=tap(63),late=tap(73);
 assert.equal(early.interim.hp,106);assert.deepEqual(early.interim,late.interim);
 assert.ok(early.interim.y>10.75&&early.interim.y<10.87);
 assert.equal(early.j.s.p.hp,106);assert.equal(early.d[2].hit,false);
 assert.equal(late.j.s.p.hp,88);assert.equal(late.d[2].hit,true);
 assert.deepEqual(late.d.slice(0,2).map(x=>x.hit),[false,false]);
 const stand=arrive('bare-1-pair-outer-wait'),p=panes(stand);walk(stand,198);
 assert.equal(stand.s.p.hp,88);assert.equal(p[0].hit,true);
 const gift=arrive('gift-1-pair-alone-wait');
 walk(gift,92,0,1);walk(gift,203);
 assert.equal(gift.s.p.hp,115);
 const unmatched=arrive('bare-1-pair-outer-wait');walk(unmatched,92,0,1);walk(unmatched,203);
 assert.equal(unmatched.s.p.hp,88);
 assert.ok(validCheckpoint(checkpoint(early.j.s)));
});
test('phase two silver line can still be split by a genuine perpendicular dash, but not by ordinary walking',()=>{
 const trial=dash=>{
  const j=arrive('bare-2-pair-outer-wait'),p=j.s.p,z=j.s.fight.strokes.find(x=>x.kind==='mirror');
  const projected=(p.x-z.x)*cos(z.a)+(p.y-z.y)*sin(z.a),target=ahead(z,z.a,projected-1.6);
  const a=direction(p,target);
  walk(j,60,cos(a),sin(a));
  if(dash)j.press('dash');
  walk(j,21,cos(a),sin(a));
  return {p,z,left:j.s.fight.strokes.some(q=>q.id===z.id),cuts:j.s.tide.cuts};
 };
 const split=trial(true),walked=trial(false);
 assert.equal(split.p.hp,106);assert.equal(split.z.cut,true);assert.equal(split.left,false);
 assert.ok(walked.left&&!walked.z.cut);
});
