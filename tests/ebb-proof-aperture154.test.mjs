import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {proofNorthWall,mountRuleHall} from '../src/game/ebb/folded-gallery.js';
import {proofEntry,proofNote,debtReceipt,proofReceiptCopy,mountReceipt} from '../src/game/ebb/receipt.js';
import {receiptKit} from '../src/game/ebb/receipt-geometry.js';
import {gradeProfile} from '../src/game/ebb/graded-path.js';
import {crossings,islands} from '../src/game/ebb/delta.js';
import {measureReturn} from '../src/game/ebb/measure-return.js';
import {Group} from '../src/vendor/three.min.js';
const ring=()=>{};
const root=process.env.EAVES_FIXTURE;
const collect=(out)=>({
 cap(poly,y){out.push(poly.map(([x,z])=>[x,y,z]));},
 side(a,b,y,z){out.push([[...a.slice(0,1),y,a[1]],[b[0],y,b[1]],[b[0],z,b[1]],[a[0],z,a[1]]]);},line:()=>{},ring,
 facet(v){out.push(v);},
 bake(){return new Group();}
});
test('the already existing north wall is cut all the way through the actual entry, and blocked in the old state',()=>{
 const base=[],plug=[],header=[];proofNorthWall(collect(base),collect(plug),collect(header));
 const h=islands.MeasureHall,g=crossings[measureReturn].measure;
 const sweep=(polys)=>{
  let hits=0;
  for(const v of polys)for(let i=1;i<v.length-1;i++){
   const tr=[v[0],v[i],v[i+1]];
   for(let j=0;j<=36;j++)for(let k=0;k+j<=36;k++){
    const [x,z,y]=tr[0].map((u,n)=>(u*j+tr[1][n]*k+tr[2][n]*(36-j-k))/36);
    const q=gradeProfile(g,h.x+x,h.y+y);
    if(q.edge>.028&&z>q.floor+.14&&z<q.floor+2.1)hits++;
   }
  }
  return hits;
 };
 assert.equal(sweep(base),0);
 assert.equal(sweep(header),0);
 assert.ok(sweep(plug)>50,'former whole wall really cut into this footprint');
 assert.ok(proofEntry.clear>2.70);
 const stub=(a,b)=>({id:'DebtStall',p:debtReceipt,tide:{ledger:{undertowDebtStall:a,undertowMeasureHall:b}}});
 const half=stub('won'),both=stub('won','won');
 assert.ok(proofNote(half)&&proofNote(both));
 assert.equal(proofNote(both,true),null);
 assert.notEqual(proofReceiptCopy(half),proofReceiptCopy(both));
 const model=mountRuleHall({Group},()=>collect([]),null);
 model.draw(half,.3);assert.ok(model.group.getObjectByName('ProofNorthClosed154').visible);
 model.draw(both,1);assert.ok(!model.group.getObjectByName('ProofNorthClosed154').visible);
 assert.ok(model.group.getObjectByName('ProofNorthLintel154').visible);
 assert.equal(receiptKit.reduce((n,q)=>n+q.indices.length/3,0),324);
});
test('the original prop base keeps ordinary collision and the gameplay of both old saves is unchanged',{skip:!root},()=>{
 const open=JSON.parse(readFileSync(root+'/152-legacy-debt-revisit.json','utf8')).state;
 const sealed=JSON.parse(readFileSync(root+'/152-legacy-debt-before.json','utf8')).state;
 assert.equal(proofNote(open),null,'not a forced modal');
 assert.match(proofReceiptCopy(sealed),/另一半/);
 assert.match(proofReceiptCopy(open),/两条刻痕/);
 const prop=islands.DebtStall.props.find(([x,y])=>Math.hypot(x+islands.DebtStall.x-debtReceipt.x,y+islands.DebtStall.y-debtReceipt.y)<.01);
 assert.equal(prop[2],debtReceipt.r);
 const r=mountReceipt(()=>collect([]),null,0,0,0);
 const a=r.draw(sealed,0),b=r.draw(open,0);
 assert.notEqual(a,b);
 const mutated=structuredClone(sealed),old=r.draw(mutated,0);
 mutated.tide.ledger.undertowMeasureHall='won';
 assert.equal(r.draw(mutated,1),old);
 assert.ok(r.draw(mutated,1.36)<old&&r.draw(mutated,2)===b);
});
