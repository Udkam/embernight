import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {areas,lineDist,tideLand} from '../src/game/land.js';
import {crossings,crossWays,roadAllowed,routeTo} from '../src/game/ebb/delta.js';
import {silverCrossing,silverGate,silverReady,silverRoad} from '../src/game/ebb/silver-return.js';
import {silverMesh,silverOccluded,silverVisibility} from '../src/game/ebb/silver-return-set.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';
const main=crossings[silverRoad],lower=crossings.FritToLightwell,cross=silverCrossing;
const pt=([x,y])=>({x,y});
function width(q,p){return Math.min(...q.points.slice(1).map((r,i)=>lineDist(p,pt(r),pt(q.points[i]))));}
function live(cp){
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let i=0;i<510&&j.s.countdown;i++)j.step({});
 return j;
}
function walk(j,[x,y],steps=1100){
 for(let i=0;i<steps;i++){
  const p=j.s.p,dx=x-p.x,dy=y-p.y,d=Math.hypot(dx,dy);
  if(d<.36)return true;
  j.step({x:dx/d,y:dy/d});
 }
 return false;
}
function keep(s,n){
 const cp=checkpoint(s);assert.ok(validCheckpoint(cp));
 if(process.env.EMBER_SILVER_QA)writeFileSync(process.env.EMBER_SILVER_QA+'/148-'+n+'.json',JSON.stringify(cp));
 return cp;
}
test('real shared projection crosses in two safe layers, with clear low headroom and a nonblocking cutaway',()=>{
 assert.ok(width(lower,cross)<.41);
 const h=gradeProfile(main.silver,cross.x,cross.y);
 assert.ok(h.floor>2.44&&h.edge>2.3);
 assert.ok(tideLand.support({...cross,floor:0,openRoutes:silverGate},.43,{...cross,floor:0,openRoutes:silverGate}));
 assert.ok(silverOccluded({p:{...cross,floor:0}}));
 assert.ok(!silverOccluded({p:{...cross,floor:h.floor}}));
 assert.ok(silverVisibility({p:{...cross,floor:0}})>.15&&silverVisibility({p:{...cross,floor:0}})<.21);
 assert.equal(silverVisibility({p:{...cross,floor:h.floor}}),1);
 assert.equal(silverVisibility({p:{x:cross.x+7.3,y:cross.y,floor:0}}),1);
 let checked=0;
 const accept=(roof=false)=>({facet(poly){
  const mid=poly[0].map((_,k)=>poly.reduce((n,p)=>n+p[k],0)/poly.length);
  for(const [x,h,y] of [...poly,mid]){
   const d=width(lower,{x,y}),u=gradeProfile(main.silver,x,y);
   if(d<lower.width*.5+.20&&u.floor>1.35&&Math.hypot(x-cross.x,y-cross.y)<4.18){
    assert.ok(h>1.89,'visible deck edges or supports protrude into the lower route '+JSON.stringify([x,y,h,d,u.floor]));
    checked++;
   }
  }
 }});
 silverMesh(accept(),accept(true),main);
 assert.ok(checked>15,'test scanned rendered lower collision overhead');
});
test('two prior goals really unlock the shortcut, original low route survives and saves retain the correct level',()=>{
 const o={seed:214,order:[1],rim:true,slots:[0,1,2,3,4,5],collect:false,finish:false,
  snap:['GlassShed-won','Manyfaces-won','Frit-won']};
 const r=passage(o),snap=id=>r.images.find(q=>q[0]===id)[1];
 const cp=snap('GlassShed-won'),p=live(cp);
 assert.ok(!roadAllowed(p.s,main)&&!silverReady(p.s));
 assert.ok(routeTo('GlassShed','Manyfaces',p.s).length>1);
 assert.equal(walk(p,main.points[1],321),false,'the solid approach cannot fall through a closed upper bridge');
 keep(cp.state,'closed-start');
 const won=snap('Manyfaces-won'),j=live(won);
 assert.ok(roadAllowed(j.s,main)&&silverReady(j.s)&&crossWays(j.s)&silverGate);
 const legacy=structuredClone(j.s);legacy.p.openRoutes&=~silverGate;
 assert.ok(validCheckpoint(checkpoint(legacy)),'true old permission omission is derivable');
 const w=live(checkpoint(legacy));
 assert.ok(w.s.p.openRoutes&silverGate);
 const forged=structuredClone(cp.state);forged.p.openRoutes|=silverGate;
 assert.ok(!validCheckpoint(checkpoint(forged)),'cannot enable with position or an unsolicited old flag');
 keep(j.s,'open-start');
 for(const [i,v] of main.points.toReversed().entries()){
  assert.ok(walk(j,v),'actual upper walk');
  if(i===1){
   assert.ok(walk(j,[cross.x,cross.y]));
   assert.ok(j.s.p.floor>2.44);
   const high=keep(j.s,'upper-crossing'),view=live(high);
   assert.ok(Math.abs(view.s.p.floor-j.s.p.floor)<.025);
  }
 }
 assert.equal(j.s.id,'GlassShed');
 const low=live(snap('Frit-won'));
 keep(low.s,'old-lower-start');
 for(const [i,v] of lower.points.entries()){
  assert.ok(walk(low,v),'actual old low walk');
  if(i===1){assert.ok(walk(low,[cross.x,cross.y]));assert.equal(low.s.p.floor,0);keep(low.s,'lower-crossing');}
 }
 assert.equal(low.s.id,'Lightwell');
 assert.ok(roadAllowed(low.s,main));
});