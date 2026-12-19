import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {areas,ahead,direction,PI} from '../src/game/land.js';
import {netRail,netTouch} from '../src/game/ebb/boss-verb-stages.js';
import {deepTask} from '../src/game/ebb/passage.js';

const base={seed:214,slots:[0,1,2,3,4,5],collect:false,finish:false};
const plans=[
 ['Crystal',{...base,order:[3]},'iceSweepNet',[0,-5]],
 ['DebtStall',{...base,order:[4],rim:false,market:true,prepareReturn:true,counterplay:true},'ledgerBead',[0,-5]]
];
const go=q=>{
 const j=new Crossing(214,q,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let i=0;i<400&&j.s.countdown;i++)j.step({});
 return j;
};
const pack=(s,name)=>{
 const q=checkpoint(s);assert.ok(validCheckpoint(q),name);
 if(process.env.EMBER_STAGE_OUT)writeFileSync(process.env.EMBER_STAGE_OUT+'/140-'+name+'.json',JSON.stringify(q));
 return q;
};
function present(kind,s){return s.fight.strokes.filter(z=>z.kind===kind);}
function natural(id,opts,kind,[u,v]){
 const original=passage({...opts,stop:id+'-won',snap:[id+'-world']});
 assert.ok(original.bouts.some(x=>x.id===id&&x.won),'ordinary full fight retained');
 const origin=original.images[0][1],j=go(origin),s=j.s,o=areas[id];
 // With no remaining flask, standing through two copied quick cuts and
 // a seal can leave fewer than 38 HP before the beads even appear. Walk
 // across the torn paper's locked heading, then return to the same spot.
 const dry=id==='DebtStall'&&s.p.flasks===0,avoided=new Set();
 let firstHP;
 for(let n=0;n<2100&&s.fight&&!s.death;n++){
  if(s.p.hp<57&&s.p.flasks>0&&n%87===0)j.press('heal');
  const copy=dry&&s.fight.counterfoil?.last;
  let dx=o.x+u-s.p.x,dy=o.y+v-s.p.y;
  if(copy?.key==='quick'){
   const pair=s.fight.strokes.filter(z=>z.foilCast===copy.turn&&z.foilVerb==='quick'&&!z.hit&&!z.cut);
   if(pair.length){
    for(const z of pair)avoided.add(z);
    dx+=Math.sin(copy.a)*2.35;dy-=Math.cos(copy.a)*2.35;
   }
  }
  const d=Math.hypot(dx,dy);
  j.step(d>.45?{x:dx/d,y:dy/d}:{});
  if(!present(kind,s).length)continue;
  firstHP??=s.p.hp;
  if(s.p.hp>=38&&!s.shots.some(q=>!q.ally)){
   if(dry){
    assert.equal(s.p.flasks,0);
    assert.ok(avoided.size>=2&&[...avoided].every(z=>!z.hit&&z.t>=z.life),'both preceding cuts missed on foot');
   }
   return pack(s,id+'-organic');
  }
 }
 assert.fail(firstHP==null?'ordinary input did not call '+kind:kind+' appeared at '+firstHP+' HP without a valid comparison window');
}

for(const [id,opts,kind,target] of plans)test(id+' naturally produces a different attack; the actual escape is still a plain walk',()=>{
 const q=natural(id,opts,kind,target),bad=go(q),good=go(q),hp=bad.s.p.hp;
 const z=present(kind,bad.s)[0];
 assert.equal(bad.s.enemies[0].attack.verbBeat,z.verbBeat);
 assert.match(deepTask(good.s),id==='Crystal'?/冰绳|冰网/:/两枚珠影/);
 const snow=id==='Crystal';
 if(snow){
  assert.equal(present(kind,bad.s).length,1);
  assert.ok(netRail(z)>2.74&&netRail({...z,t:z.wind+.58})<.045);
  assert.equal(netTouch({...z,t:z.wind+.58},z.netNotch,0,.10),false);
  assert.equal(netTouch({...z,t:z.wind+.58},z.netNotch+1.75,0,.10),true);
 }else{
  const beads=present(kind,bad.s);
  assert.deepEqual(beads.map(k=>k.verbStep),[1,2]);
  assert.ok(beads[1].wind-beads[0].wind>.59);
 }
 const vector=snow?z.a+PI/2:direction(present(kind,bad.s).at(-1),bad.s.p);
 for(let t=0;t<227;t++){
  bad.step({});
  good.step(t>=29&&t<109?{x:Math.cos(vector),y:Math.sin(vector)}:{});
 }
 assert.ok(bad.s.p.hp<hp,[bad.s.p.hp,hp]);
 assert.equal(good.s.p.hp,hp,[good.s.p.hp,hp]);
 assert.equal(bad.s.shots.filter(o=>!o.ally&&o.owner===z.owner).length,0);
 const cancel=go(q);
 cancel.s.enemies[0].attack=null;cancel.s.enemies[0].stun=.71;
 cancel.step({});assert.equal(present(kind,cancel.s).length,0,'not thrown cannot bite later');
 const wrong=structuredClone(q.state);wrong.fight.strokes.find(x=>x.kind===kind).r=.617;
 assert.ok(!validCheckpoint(checkpoint(wrong)));
});
