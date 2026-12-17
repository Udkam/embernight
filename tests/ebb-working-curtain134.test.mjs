import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {apronPleats} from '../src/game/ebb/working-curtain.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {passage} from './ebb-pilot.mjs';

test('apron fabric follows the two genuine strikes and clears on the matching cut',()=>{
 const options={above:true,rim:true,back:true,seed:214,stop:'Apron-won'};
 const source=passage({...options,snap:['Apron-start','Apron-pleat1','Apron-won','Apron-change']});
 const cut=passage({...options,counterplay:true,snap:['Apron-raised']});
 for(const [at,c] of [...source.images,...cut.images]){
  assert.ok(validCheckpoint(c),at);
  const j=new Crossing(214,c,{},{});j.resume();
  const s=j.s,a=apronPleats(s),low=apronPleats(s,true);
  assert.equal(low.length,a.length);
  if(at==='Apron-pleat1'){
   assert.deepEqual(a.map(m=>m.z.beat),[1,2]);
   assert.equal(a[0].z.id,s.fight.strokes.find(z=>z.hanger&&z.beat===1).id);
   assert.ok(a.every((m,i)=>m.z===low[i].z&&m.drop>0&&m.drop<=1));
   assert.deepEqual(apronPleats({...s,id:'Judges'}),[]);
   assert.deepEqual(apronPleats({...s,death:{}},true),[]);
   const mark={...a[0].z,t:a[0].z.wind};
   assert.equal(apronPleats({...s,fight:{strokes:[mark]}})[0].drop,1);
  }
  if(at==='Apron-raised')assert.equal(a.length,1);
  if(at==='Apron-won')assert.deepEqual(a,[]);
  const dir=process.env.EMBER_CURTAIN_QA_DIR;
  if(dir)writeFileSync(dir+'/134-'+at+'.json',JSON.stringify(c));
 }
 assert.ok(source.bouts.some(x=>x.id==='Apron'&&x.won));
 assert.ok(cut.bouts.find(x=>x.id==='Apron').raised>=2);
});

