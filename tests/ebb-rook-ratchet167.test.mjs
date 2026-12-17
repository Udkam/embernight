import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ahead,dist,PI} from '../src/game/land.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {rookRackHits,rookRackKind,rookRackIndices,toothX,validRookRack,rookRackDelay} from '../src/game/ebb/rook-ratchet.js';
const root=process.env.EAVES_FIXTURE;
const load=n=>JSON.parse(readFileSync(root+'/'+n+'.json','utf8'));
function view(cp){
 const j=new Crossing(cp.state.seed,cp,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});return j;
}
test('a genuine Rook shot has two staggered sets of physical teeth, not a cone or continuous beam',{skip:!root},()=>{
 const q=load('167-rook-actual-arm'),zs=q.state.fight.strokes.filter(z=>z.kind===rookRackKind);
 assert.ok(validCheckpoint(q)&&zs.length===2&&zs.every(validRookRack));
 assert.equal(dist(zs[0],zs[1]),0);
 assert.ok(Math.abs(zs[1].wind-zs[0].wind-rookRackDelay)<.000002);
 assert.ok(zs[1].wind-zs[0].life>.45,'still time after taking the first hit');
 for(const [i,z] of zs.entries()){
  for(let k=0;k<7;k++){
   assert.equal(rookRackHits(z,toothX(k),.1,.081),rookRackIndices(i+1).includes(k));
   assert.equal(rookRackHits(z,toothX(k),1.21,.081),false);
  }
 }
 assert.ok(!q.state.fight.strokes.some(z=>z.kind==='rail'));
 const forged=structuredClone(q.state);forged.fight.strokes[0].reach+=.17;
 assert.ok(!validCheckpoint(checkpoint(forged)));
});

test('ordinary input can take the first gear then withdraw, or stand in the visible gap unhit; old battle stays old',{skip:!root},()=>{
 const cp=load('167-rook-actual-arm'),base=cp.state.p,s0=cp.state.fight.strokes.find(z=>z.kind===rookRackKind);
 const coord=(u,v)=>ahead(ahead(s0,s0.a,u),s0.a+PI*.5,v);
 for(const kind of ['gap','withdraw','count']){
  const j=view(cp),s=j.s,marks=s.fight.strokes.filter(z=>z.kind===rookRackKind);
  const target=coord(toothX(2),-.18),side=coord(toothX(2),-2.16);
  for(let i=0;i<225;i++){
   const p=s.p,aim=kind==='gap'?p:kind==='withdraw'&&marks[0].hit?side:target,d=dist(p,aim);
   if(i===55){assert.ok(validCheckpoint(checkpoint(s)));}
   j.step(d>.13?{x:(aim.x-p.x)/d,y:(aim.y-p.y)/d}:{});
  }
  assert.equal(base.hp-s.p.hp,kind==='gap'?0:14,kind);
  assert.equal(marks[0].hit,kind!=='gap');
  assert.equal(marks[1].hit,false);
 }
 const old=load('117-base-Turret-field');
 assert.ok(validCheckpoint(old));
 const j=view(old);
 for(let i=0;i<208;i++)j.step({});
 assert.ok(j.s.fight?.signatureVerbs==null&&!j.s.fight?.strokes?.some(z=>z.kind===rookRackKind));
});
