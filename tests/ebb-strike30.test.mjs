import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {passage} from './ebb-pilot.mjs';
import {impact,deflect,strikePlayer} from '../src/game/contact.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {local,direction,dist} from '../src/game/land.js';
import {readImpact,materialFor,keepTell} from '../src/game/strike-read.js';
import {drawStrikeMark} from '../src/game/strike-mark.js';
const base={seed:214,order:[0],slots:[0,1],finish:false,collect:false};
const cut=(s,n)=>{
 const sv=checkpoint(s);assert.ok(validCheckpoint(sv),n);
 if(process.env.STRIKE_PROOF)writeFileSync(resolve(process.env.STRIKE_PROOF,'30-'+n+'.json'),JSON.stringify(sv));
};
function pose(place='Washbank'){
 const {j}=passage({...base,stop:place+'-start'});
 const s=j.s,e=s.enemies[0],other=s.enemies[1];
 s.countdown=s.transition=0;s.fight.special=8;s.fx=[];s.notes=[];
 s.tide.arc.ring=0;
 Object.assign(s.p,local(place,[0,3.237]),{a:-Math.PI/2,guard:0,blink:0,stun:0,kx:0,ky:0,focus:78});
 Object.assign(e,local(place,[0,1.43]),{a:Math.PI/2,gather:0,attack:null,windCD:8,stun:0,stagger:0});
 Object.assign(other,local(place,[-6.1,-.3]),{gather:0,attack:null,windCD:9});
 return {j,s,e};
}
const note=s=>s.fx.findLast(z=>z.response);
test('material contacts come from actual light/blocked/heavy/poise events; misses produce no contact',()=>{
 const {s,e}=pose();
 cut(s,'ready-edge');
 const priorKills=s.stats.kills,hp=e.hp,a=direction(s.p,e),v={damage:21,stagger:28,push:.1,melee:true,dir:a};
 assert.equal(impact(s,e,v),1);assert.ok(hp>e.hp);
 assert.equal(note(s).response,'edge');assert.equal(s.stats.kills,priorKills);
 const blocked=pose('Blotter');blocked.e.a=direction(blocked.e,blocked.s.p);cut(blocked.s,'ready-glance');
 assert.equal(impact(blocked.s,blocked.e,v),2);assert.equal(note(blocked.s).response,'glance');
 const heavy=pose('Blotter');cut(heavy.s,'ready-weight');
 impact(heavy.s,heavy.e,{...v,heavy:true,damage:39});assert.equal(note(heavy.s).response,'weight');
 const breaker=pose('Blotter');breaker.e.poise=1;cut(breaker.s,'ready-break');
 impact(breaker.s,breaker.e,{...v,heavy:true,damage:39});
 assert.equal(note(breaker.s).response,'break');assert.ok(breaker.e.stagger>0);
 const miss=pose();const no=miss.s.fx.filter(x=>x.response).length;miss.e.gather=.249;
 assert.equal(impact(miss.s,miss.e,v),0);assert.equal(miss.s.fx.filter(x=>x.response).length,no);
});
test('parry, partial guard and injury remain distinct outcomes without altering HP adjudication',()=>{
 const parry=pose(),hp=parry.s.p.hp;
 parry.s.p.guard=.219;deflect(parry.s,parry.e);
 assert.equal(parry.s.p.hp,hp);assert.equal(parry.s.fx.find(o=>o.kind==='parry')?.response,'perfect');
 const chip=pose();Object.assign(chip.s.p,{guardTail:.336,guardHeld:true});
 assert.equal(strikePlayer(chip.s,{source:chip.e,power:24,red:false}),'block');
 assert.equal(chip.s.p.hp,103);assert.equal(note(chip.s).response,'chip');
 const damage=pose();
 assert.equal(strikePlayer(damage.s,{source:damage.e,power:24,red:true}),'hurt');
 assert.equal(damage.s.p.hp,86);assert.equal(note(damage.s).response,'wound');
});
test('low motion/reading mode preserves distinct silhouettes, reduces flash, and respects present danger',()=>{
 const reco=pose();assert.equal(keepTell(reco.s),false);
 reco.e.attack={cue:true};assert.equal(keepTell(reco.s),true);
 reco.e.attack.cue=false;
 reco.s.fight.strokes=[{...reco.s.p,r:1,wind:.9,t:.71}];
 assert.equal(keepTell(reco.s),true);reco.s.fight.strokes[0].veiled=.788;assert.equal(keepTell(reco.s),false);
 const stats=(response,reduced,tell=false)=>{
  const out=[],ret=drawStrikeMark({group(fn,x,y,angle,a){out.push(['angle',angle,a]);fn();},
    shape(p,...args){out.push(['shape',p,args]);},circle(){out.push('circle');},glow(){out.push('glow');},diamond(){out.push('diamond');}},
   {response,a:.71},0,0,48,.21,{reduced,tell});
  assert.ok(ret);return out;
 };
 const names=['glance','edge','weight','break','guard','perfect','chip','wound'];
 assert.equal(new Set(names.map(k=>JSON.stringify(stats(k,true)))).size,names.length);
 assert.equal(stats('perfect',true).includes('glow'),false);
 assert.equal(stats('perfect',false,true).includes('glow'),false);
 assert.equal(stats('perfect',false).includes('glow'),true);
 assert.equal(stats('perfect',true)[0][1],0);
 for(const [n,k] of [['Kite','paper'],['Inkstone','china'],['Hound','wood'],['Unknown','metal']])assert.equal(materialFor(n),k);
 assert.equal(readImpact({execute:true},false,41,true),'break');
});
test('ordinary inputs still finish the early and late ink wards; a genuine startup can be used to test parry',()=>{
 let before=false,marks=0;
 const v=passage({...base,slots:[0,1,2,3,4,5],
   inspect(s){
      if(s.fx.some(q=>q.response))marks++;
      const e=s.enemies.find(e=>e.hp&&e.attack?.cue&&e.attack.stage==='wind'&&dist(e,s.p)<3.4);
      if(!before&&e&&s.id==='Washbank'&&!s.p.stun&&!s.fx.some(o=>o.kind==='parry')){
        try{cut(s,'live-telegraph');before=true;}catch{}
      }
   }});
 assert.ok(marks>450&&v.bouts.some(q=>q.id==='Landscape'&&q.won));
 assert.ok(before,'take an actual natural cue, not a forced recoil');
});
