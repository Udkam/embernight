import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../src/vendor/three.min.js';
import {actorStage} from './ebb-actor-stage.mjs';
import {handReplay,closeHand} from './ebb-hand-replay.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {skyReplay} from './ebb-sky-replay.mjs';
import {signals} from '../src/game/tide/story.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {eclipseLeafState} from '../src/game/ebb/eclipse-leaf-set.js';
import {handOffer} from '../src/game/ebb/hand-offer.js';
import {letter} from '../src/game/ebb/passage.js';
import {stain} from '../src/game/ebb/festival-joinery.js';

const wait=(j,n,x=0)=>{for(let i=0;i<n;i++)j.step({x});};
const letterAt=()=>letter('Umbra');
const pageAt=(a)=>a.named('UmbraLetter');
const bedAt=(a)=>a.named('UmbraLetterBed');
const scene=actorStage();
function proof(mesh,colour){
 const {position:v,color}=mesh.geometry.attributes;
 const swatch=stain(colour),dots=[];
 for(let i=0;i<color.count;i++){
  const rgb=Math.round(color.getX(i)*255)*65536+Math.round(color.getY(i)*255)*256+Math.round(color.getZ(i)*255);
  if(rgb===swatch)dots.push([v.getX(i),v.getZ(i)]);
 }
 return dots;
}

test('the sloping ink street and folded light match the empty mould, with one edge resting on the tray until E',async()=>{
 const a=await scene,j=handReplay('letter',1.88),s=j.s;
 wait(j,15,-1);wait(j,6,1);wait(j,17);
 assert.equal(signals(s)?.id,'letter');
 assert.ok(signals(s).d>1&&signals(s).d<1.3);
 a.show(s);
 const paper=pageAt(a),well=bedAt(a),note=letterAt();
 assert.equal(eclipseLeafState(s),'waiting');
 const ink=proof(paper,'294551'),stamp=proof(well,'d69f52');
 assert.ok(ink.length>12&&Math.min(...ink.map(p=>p[0]))<-.21&&Math.max(...ink.map(p=>p[0]))>.2);
 assert.deepEqual(ink,stamp);
 const light=proof(paper,'ffd66c');
 assert.ok(light.length&&light.every(p=>p[0]>.21&&p[1]<-.02));
 assert.deepEqual(light,proof(well,'ffd66c'));
 // The fold's high point is real geometry. It does not simply brighten
 // the flat ink, and the brass impression lies below every inked vertex.
 const sheet=paper.geometry.attributes,corner=[];
 for(let i=0;i<sheet.position.count;i++){
  const x=sheet.position.getX(i),y=sheet.position.getY(i),z=sheet.position.getZ(i);
  const along=z*Math.cos(.29)-x*Math.sin(.29);
  if(sheet.color.getX(i)>.93&&sheet.color.getY(i)>.62&&sheet.color.getZ(i)<.19)
   corner.push(y-.18686-.282*along);
 }
 assert.ok(corner.length&&Math.min(...corner)>.008&&Math.max(...corner)>.031);
 // World-space distance to the original inclined bronze surface. No
 // silhouette or screen proxy is used to decide if the paper has lifted.
 const v=paper.geometry.attributes.position,p=new T.Vector3(),gaps=[];
 for(let i=0;i<v.count;i++){
  p.fromBufferAttribute(v,i).applyMatrix4(paper.matrixWorld);
  const depth=(p.z-note.y)*Math.cos(.29)-(p.x-note.x)*Math.sin(.29);
  gaps.push(p.y-.089-(depth+.29)*(.261-.089)/.61);
 }
 assert.ok(Math.min(...gaps)>.008&&Math.min(...gaps)<.022);
 assert.ok(Math.max(...gaps)>.076&&Math.max(...gaps)<.166);
 wait(j,26,-1);wait(j,11);
 a.show(s);
 assert.notEqual(signals(s)?.id,'letter');
 assert.equal(pageAt(a),paper);
 assert.equal(paper.rotation.x,0);
 assert.equal(eclipseLeafState(s),'waiting');
 assert.ok(!s.tide.arc.readings.includes('Umbra'));
});

test('the same sheet follows the real copper palm, then stays filed across reloads and the live eclipse',async()=>{
 const a=await scene;
 for(const quiet of [false,true]){
  const j=handReplay('letter'),s=j.s,show=()=>a.show(s,quiet,quiet?390/844:1280/720);
  show();
  const sheet=pageAt(a),tray=bedAt(a);
  j.press('interact');show();
  assert.equal(eclipseLeafState(s),'filed');assert.equal(pageAt(a),sheet);
  const centre=()=>a.point('UmbraLetter',0,.18686,0);
  const start=centre();
  wait(j,33);show();assert.deepEqual(centre(),start);
  closeHand(j);
  let small=0;
  for(let i=0;i<=123;i++){
   show();
   const v=handOffer(s);
   assert.equal(bedAt(a),tray);
   if(i<=80)assert.equal(pageAt(a),sheet);
   if(pageAt(a)){
    assert.ok(v.confirmed&&v.kind==='letter');
    const p=centre();
    assert.ok(Math.hypot(p.x-v.palm.x,p.y-v.palm.y,p.z-v.palm.z-.071)<.0001);
    if(sheet.scale.x<.7)small++;
   }
   if(i===19){
    const saved=checkpoint(s);
    assert.ok(validCheckpoint(saved));
    const r=replayTheater(saved);
    a.show(r.s,quiet);assert.equal(bedAt(a),tray);assert.ok(!pageAt(a));
    // The renderer skips strictly false. Check the old pooled mesh too.
    assert.equal(sheet.visible,false);
    assert.equal(r.s.tide.arc.readings.filter(id=>id==='Umbra').length,1);
    assert.notEqual(signals(r.s)?.id,'letter');
   }
   j.step({});
  }
  assert.ok(small>15&&!pageAt(a));assert.equal(sheet.visible,false);
  const duel=skyReplay('Umbra-world');a.show(duel.s,quiet);
  assert.ok(duel.s.fight);assert.ok(!pageAt(a)&&!bedAt(a));
  assert.equal(sheet.visible,false);
  const fresh=handReplay('letter');a.show(fresh.s,quiet);
  assert.equal(pageAt(a),sheet);assert.equal(sheet.scale.x,1);
  fresh.press('interact');closeHand(fresh);fresh.press('dash');fresh.step({x:1});
  a.show(fresh.s,quiet);assert.ok(fresh.s.p.dodge&&!pageAt(a));assert.equal(sheet.visible,false);
  assert.equal(eclipseLeafState(fresh.s),'filed');
 }
});

test('the fixture sees an unset visibility flag exactly as the real scene traversal does',async()=>{
 const a=await scene,j=handReplay('letter');
 a.show(j.s);
 const page=pageAt(a),parent=page.parent;
 const before=[page.visible,parent.visible];
 try{
  for(const [flag,group,expected] of [[undefined,true,true],[false,true,false],[true,false,false]]){
   page.visible=flag;parent.visible=group;
   let drawn=false;
   parent.traverseVisible(node=>{if(node===page)drawn=true;});
   assert.equal(drawn,expected);assert.equal(pageAt(a)===page,drawn);
  }
 }finally{
  [page.visible,parent.visible]=before;
 }
});
