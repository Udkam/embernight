import test from 'node:test';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,inside,tideLand,dist} from '../src/game/land.js';
import {signals} from '../src/game/tide/story.js';
import {indexRows} from '../src/game/tide/chronicle.js';
import {harborClue,harborGrade,harborLower,harborYard} from '../src/game/tide/harbor-layout.js';
import {buildHarborSkin} from '../src/game/tide/harbor-stage.js';
import {clearanceMesh} from './surface-clearance.mjs';

function start(save){
 const j=new Crossing(214,save,{}); if(save)j.resume();else{j.press('accept');j.press('pause');}
 for(let k=0;k<245&&(j.s.countdown||j.s.transition);k++)j.step({});
 return j;
}
function walk(j,targets){
 for(const [x,y] of targets){
  let prev=j.s.p.floor,walked=false;
  for(let i=0;i<640;i++){
   const s=j.s,p=s.p,dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
   if(d<.18){walked=true;break;}
   assert.ok(!s.fight&&!s.panel&&!s.cut,JSON.stringify([x,y,s.id,s.panel?.type]));
   j.step({x:dx/d,y:dy/d});
   assert.ok(Math.abs(p.floor-prev)<.10,JSON.stringify(['no discontinuity in berth ramp',p.x,p.y,prev,p.floor]));
   prev=p.floor;
  }
  assert.ok(walked,JSON.stringify([x,y,j.s.p.x,j.s.p.y,j.s.p.floor]));
 }
}
test('the landing leads from the unchanged original start to a low quay, real journal and the far warehouse landing',()=>{
 const j=start();
 assert.equal(j.s.id,'Docks');const y=j.s.p.y;
 assert.ok(y>59.8&&y<59.9);
 walk(j,[[-3.64,63.34],[-5.37,66.61],...harborLower.slice(0,5)]);
 assert.equal(j.s.id,'Docks');assert.ok(j.s.p.floor< -1.19);
 assert.equal(signals(j.s).id,'harborManifest');
 j.press('interact');
 assert.equal(j.s.panel.title,harborClue.name);j.press('accept');
 const data=checkpoint(j.s);assert.ok(validCheckpoint(data));
 const q=start(data);
 assert.equal(q.s.p.floor,j.s.p.floor);assert.equal(q.s.p.x,j.s.p.x);
 assert.equal(indexRows(q.s,'story').filter(a=>a[0]==='harborManifest').length,1);
 walk(q,harborLower.slice(5));
 assert.ok(Math.abs(q.s.p.floor)<.06);assert.equal(q.s.id,'Docks');
 walk(q,[[18.08,65.35],[21.26,60.48]]);
 assert.equal(signals(q.s).id,'dockSurvey/gallery');
});
test('sailing south from the work pier does not skip the old school or ferry plans; actual standing surface is visible on both grades',()=>{
 const skin=clearanceMesh();buildHarborSkin(skin);
 let count=0;
 for(let x=-11.4;x<24.1;x+=.29)for(let y=62.1;y<75.3;y+=.29){
  const {floor}=harborGrade({x,y});
  const q={x,y,floor,bridge:'ns'};
  if(!tideLand.support(q,.377,q)||tideLand.site(q)!=='Docks')continue;
  // The v97 gallery and its existing elevated terrace were not remeshed.
  if((y<66.91&&x>10.12)||(x< -10.4&&y<69.6))continue;
  if(!inside(areas.Docks,q,.02)&&harborGrade(q).edge<.08)continue;
  count++;
  const z=skin.heights(x,y),m=JSON.stringify([x,y,q.floor,z]);
  assert.ok(z.some(v=>Math.abs(v-q.floor)<.11),'floor drawn at avatar feet '+m);
  assert.ok(z.every(v=>v<q.floor+.14||v>=q.floor+2),'no constructed slope overlaps '+m);
 }
 assert.ok(count>1400,'survey stood nowhere');
 const j=start();walk(j,[[6.71,61.62],[2.72,65.3],[-5.37,66.61],...harborLower.slice(0,5)]);
 for(let i=0;i<104;i++)j.step({x:0,y:1});
 assert.equal(j.s.id,'Docks');assert.ok(j.s.p.y<75.15);
});
