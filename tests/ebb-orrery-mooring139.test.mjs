import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {deepTask} from '../src/game/ebb/passage.js';
import {checkedMooring} from '../src/game/ebb/orrery-mooring.js';
import {areas,clear,ahead,PI} from '../src/game/land.js';

const sample=(s,key)=>{
 const q=checkpoint(s);assert.ok(validCheckpoint(q),key);
 if(process.env.EMBER_MOOR_QA)writeFileSync(process.env.EMBER_MOOR_QA+'/139-'+key+'.json',JSON.stringify(q));
 return q;
};
const go=q=>{
 const j=new Crossing(214,q,{},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 for(let n=0;n<400&&j.s.countdown;n++)j.step({});
 return j;
};
test('both true phase-two outer moorings fire by ordinary approach; a late walk defeats the marked strike',()=>{
 const old=passage({seed:214,order:[5],slots:[0,1,2,3,5],collect:false,finish:false,
  stop:'Epicycle-won',snap:['Epicycle-world','Epicycle-won']});
 assert.ok(old.bouts.some(b=>b.id==='Epicycle'&&b.won));
 const q=old.images[0][1],area=areas.Epicycle;
 for(const side of [-1,1]){
  const j=go(q),s=j.s,depth=-8;
  let warning=null;
  for(let n=0;n<2180&&s.fight&&!s.death;n++){
   const tx=area.x+side*(n<370?12.87:16.1),ty=area.y+depth;
   const dx=tx-s.p.x,dy=ty-s.p.y,d=Math.hypot(dx,dy);
   j.step(d>.33?{x:dx/d,y:dy/d}:{});
   warning=s.fight?.strokes?.find(p=>p.orreryPort!=null);
   if(warning)break;
  }
  assert.ok(warning&&warning.orreryPort===(side>0?1:0));
  assert.equal(s.fight.strokes.filter(z=>z.power>0&&!z.hit&&!z.cut&&z.t+.171<z.life).length,1);
  assert.match(deepTask(s),/泊绳将收/);
  const v=sample(s,side>0?'natural-east':'natural-west');
  const fake=structuredClone(s);fake.fight.strokes.find(z=>z.orreryPort!=null).x+=1;
  assert.ok(!validCheckpoint(checkpoint(fake)));
  const a=go(v),b=go(v),hp=a.s.p.hp,z=warning;
  assert.ok(!checkedMooring({...a.s.p,x:area.x},a.s.enemies[0]));
  const dir=[z.a+PI*.5,z.a-PI*.5].sort((a,k)=>Math.cos(k)*-side-Math.cos(a)*-side)
   .find(x=>[.5,1,1.5,1.8].every(n=>clear(ahead(b.s.p,x,n),.405,'Epicycle')));
  assert.ok(Number.isFinite(dir));
  for(let k=0;k<218;k++){
   a.step({});b.step(k>=94&&k<137?{x:Math.cos(dir),y:Math.sin(dir)}:{});
  }
  assert.ok(a.s.p.hp<hp,side);
  assert.equal(b.s.p.hp,hp,side);
  assert.ok(validCheckpoint(checkpoint(b.s)));
 }
 const legacy=structuredClone(q.state);delete legacy.fight.orreryMooring;
 const archive=go(sample(legacy,'legacy-no-mooring'));
 for(let n=0;n<525;n++)archive.step({x:-.8,y:-.6});
 assert.ok(!archive.s.fight?.strokes?.some(z=>z.kind==='mooringCast'));
 assert.equal(archive.s.fight?.orreryMooring,undefined);
});
