import test from 'node:test';
import assert from 'node:assert/strict';
import {islands,creeks} from '../src/game/ebb/delta.js';
import {orchardBankLead,orchardTrellis} from '../src/game/ebb/aurora-trellis.js';
test('the north trellis is founded outside the combat support and three unchanged approaches',()=>{
 const site=islands.Aurora,paint=[],trace=orchardTrellis(site,{facet(v){paint.push(v);}});
 assert.ok(trace>32&&trace<44);
 const side=(x,y)=>Math.min(...site.edge.map(([a,b],i)=>{
   const [u,v]=site.edge[(i+1)%site.edge.length];
   return ((u-a)*(y-b)-(v-b)*(x-a))/Math.hypot(u-a,v-b);
 }));
 let n=0;
 for(const face of paint)for(let k=1;k<face.length-1;k++){
  const A=face[0],B=face[k],C=face[k+1];
  for(let i=0;i<=7;i++)for(let j=0;j<=7-i;j++){
   const λ=i/7,μ=j/7,[x,h,y]=A.map((a,l)=>a*(1-λ-μ)+B[l]*λ+C[l]*μ);
   if(h>=-.10){assert.ok(side(x,y)<-.09);n++;}
  }
 }
 assert.ok(n>2500);
 for(const q of creeks.Aurora)for(const [,y] of q.path.points)
  assert.ok(y-site.y>-3,'the real path mouths remain clear: '+q.path.slug);
});
test('the north-bank exploration camera keeps battle and the original exit views untouched',()=>{
 const site=islands.Aurora;
 const s={p:{x:site.x,y:site.y-10.9,floor:0}};
 assert.ok(orchardBankLead(s,site,true)>5);
 assert.ok(orchardBankLead(s,site,false)<2.7);
 assert.equal(orchardBankLead({...s,fight:{}},site,true),0);
 assert.equal(orchardBankLead({...s,p:{...s.p,y:site.y+2}},site,true),0);
 assert.equal(orchardBankLead({...s,p:{...s.p,floor:1.04}},site,true),0);
 assert.equal(orchardBankLead(s,islands.Petals,true),0);
});
