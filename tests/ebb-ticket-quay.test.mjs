import test from 'node:test';
import assert from 'node:assert/strict';
import {crossings} from '../src/game/ebb/delta.js';
import {foilGate} from '../src/game/ebb/foil-layout.js';
import {gradeSupport,legacyGradeFloor} from '../src/game/tide/ground.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {lineDist} from '../src/game/land.js';
import {lanternArcadeMesh} from '../src/game/ebb/lantern-arcade-set.js';
import {nightPassage} from '../src/game/ebb/night-passage.js';
import {receiptSill} from '../src/game/ebb/receipt-sill.js';

const {EarlyMarket:ticket,PaidLanternRoad:paid}=crossings;
const open=p=>({...p,openRoutes:foilGate.toll});
const old=(id,p)=>({id,p:{...p,floor:0}});
const shoulder={x:164.84,y:52.55}, centre={x:167.39,y:52.55};
test('the tallied landing offers genuine support without borrowing the return receipt gate',()=>{
 const a=gradeSupport(open(shoulder),.377,null);
 assert(a&&a.floor>.79);
 assert.equal(gradeSupport({...shoulder,openRoutes:foilGate.reopened},.377,null),null);
 assert.equal(gradeSupport(open(shoulder),.377,0),null);
 assert.equal(gradeSupport(open({x:169.38,y:61.54}),.377,null).floor,0);
 const [left,right,bottom,top]=ticket.lantern.bounds;
 for(let x=left;x<=right;x+=.17)for(let y=bottom;y<=top;y+=.17){
  const p={x,y},f=gradeProfile(ticket.lantern,x,y);
  if(f.edge<.01)continue;
  if(paid.points.slice(1).some(([x,y],i)=>{
   const [a,b]=paid.points[i];return lineDist(p,{x:a,y:b},{x,y})<=paid.width/2+.05;
  }))assert.equal(f.floor,0,'overlap must use the same planar support');
 }
});
test('real old-flat coordinate migrates only with the original ledgers and neither battle nor new side shoulder',()=>{
 assert(legacyGradeFloor(old('DebtStall',open(centre)))>.82);
 assert(legacyGradeFloor(old('UnlitToll',open(centre)))>.82);
 assert.equal(legacyGradeFloor(old('DebtStall',open(shoulder))),null);
 assert.equal(legacyGradeFloor(old('DebtStall',centre)),null);
 assert.equal(legacyGradeFloor(old('Firetrail',open(centre))),null);
 assert.equal(legacyGradeFloor({...old('DebtStall',open(centre)),fight:{}}),null);
});
test('the surveyed grade is the actual mesh, and no ribs enter standing clearance',()=>{
 let rendered=0;
 const floor={facet(v){for(const [x,h,y] of v){
  const f=gradeProfile(ticket.lantern,x,y);
  if(f.edge>.02)assert(h-f.floor<.115);
 }rendered++;}};
 const never={facet(){assert.fail('a dedicated mask or invisible rib is not needed');}};
 lanternArcadeMesh(floor,never,never,ticket);
 assert(rendered>4000);
});

test('the paid short cut marks both edges of its actual lion landing and retains the receipt gate',()=>{
 assert.equal(receiptSill(ticket).length,0);
 const marks=receiptSill(paid);
 assert.equal(marks.length,12);
 const [a,b]=paid.points.slice(-2).map(([x,y])=>({x,y}));
 for(const {shape,h} of marks)for(const [x,y] of shape){
   const d=lineDist({x,y},a,b);
   assert(d>.84&&d<paid.width/2-.58);
   assert(Math.abs(h)<.05);
 }
 for(const [id,dest] of [['DebtStall','LongWatch'],['LongWatch','DebtStall']]){
   const s={id,done:{},tide:{ledger:{undertowFiretrail:'won',undertowDebtStall:'won'},arc:{marketOpen:true,marketReceipt:true}}};
   assert.equal(nightPassage(s,dest).tag,'走收据灯路');
   assert.equal(nightPassage(s,dest).path[0].path.slug,paid.slug);
   s.tide.arc.marketReceipt=false;
   assert.notEqual(nightPassage(s,dest).tag,'走收据灯路');
 }
});
