import test from 'node:test';
import a from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {direction} from '../src/game/land.js';

const save=JSON.parse(readFileSync(new URL('./tide-57-wind.json',import.meta.url),'utf8'));
export function nightFall(kind,assist=false){
 a.ok(validCheckpoint(save));
 const j=new Crossing(save.state.seed,save,{assist},{});j.resume();
 if(j.s.panel?.type==='wake')j.press('accept');
 const s=j.s,p=s.p;
 for(let k=0;s.countdown&&k<250;k++)j.step({});
 const foe=s.enemies.find(x=>x.hp&&x.boss),away=direction(foe,p),side=away+Math.PI/2;
 a.equal(foe.attack.id,'nightFall');a.equal(foe.attack.stage,'wind');
 const before={hp:p.hp,foe:foe.hp,art:s.stats.arts,hurt:s.fight.hurt};
 const vector=kind==='dash'?{x:Math.cos(side),y:Math.sin(side)}:{};
 if(kind==='art')j.press('art',away,'stick');
 if(kind==='face')j.press('art');
 const samples=[];
 for(let t=1;t<=90;t++){
  if(kind==='dash'&&t===34)j.press('dash',side,'stick');
  j.step(vector);
  samples.push({hp:p.hp,foe:foe.hp,x:p.x,y:p.y,attack:foe.attack?.stage,blink:p.blink,move:p.swing?.key});
 }
 return {before,samples,after:{hp:p.hp,foe:foe.hp,art:s.stats.arts,hurt:s.fight.hurt}};
}
test('the same natural Hound wind can punish a committed offensive blade, but real movement or Assist still works',()=>{
 const art=nightFall('face'),idle=nightFall('idle'),dash=nightFall('dash'),retreat=nightFall('art'),assist=nightFall('face',true);
 a.deepEqual(art.before,idle.before);a.deepEqual(art.before,dash.before);a.deepEqual(art.before,retreat.before);
 a.equal(art.after.art-art.before.art,1);
 a.equal(art.before.foe-art.after.foe,81,'it was a real successful art, not ignored input');
 a.ok(art.samples.some(s=>s.move==='flurry')&&art.samples.some(s=>s.attack==='live'));
 a.equal(idle.after.hp,idle.before.hp-20);
 a.equal(art.after.hp,art.before.hp-20);
 a.equal(dash.after.hp,dash.before.hp);
 a.equal(retreat.after.hp,retreat.before.hp,'an art that physically leaves the hit remains safe');
 a.equal(assist.after.hp,assist.before.hp,'existing upper-city accessibility cover is preserved');
 a.ok(art.samples.find(s=>s.move==='flurry').blink>.5,'the art itself has not been globally shortened');
 a.ok(art.samples.find(s=>s.attack==='live').hp<art.before.hp,'the actual floor contact bypasses only late art cover');
});
