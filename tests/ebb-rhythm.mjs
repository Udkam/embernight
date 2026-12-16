// Observe outcomes without changing battle state or giving the pilot hidden moves.
import {passage} from './ebb-pilot.mjs';
import {writeFileSync} from 'node:fs';
import {islands} from '../src/game/ebb/delta.js';
const clean=()=>({marks:{},strikes:{},cuts:{},memo:[],mobs:{},dead:0,drama:0,wind:0,played:0,time:0,stuck:0,blink:0,clone:0,top:0,shielded:0,pending:0,hero:0});
export function ledger(opts) {
  const stats={},attacks=new Set(),effects=new Set();
  let damage=0,was=false;
  const inspect=s=>{
    const p=s.p,b=s.fight,e=s.enemies.filter(q=>q.hp>0),boss=e.find(q=>q.boss);
    if(!islands[s.id])return;
    const key=b.key;
    const a=stats[key]??=clean();
    if(!a.time){
      a.about=[s.form,s.seals,p.hp,p.maxHp,p.flasks,p.focus,p.shield,s.talismans];
      damage=s.stats.damage;
      was=false;
    }
    const inc=s.stats.damage-damage;
    if(inc){
      const id=p.swing?.key||'echo';
      a.cuts[id]=(a.cuts[id]||0)+inc;damage=s.stats.damage;
    }
    if(b.memory!==undefined&&b.memory!==a.memo.at(-1))a.memo.push(b.memory);
    a.time++;
    a.played=b.timer;
    if(s.stop||s.formShift)a.drama++;
    if(p.blink>0)a.blink++;
    if(p.clone>0)a.clone++;
    if(p.shield)a.shielded++;
    if(p.swing)a.hero++;
    if(p.focus>=90)a.top++;
    if(boss){
      if(boss.stun||boss.stagger)a.stuck++;
      if(boss.attack?.stage==='wind')a.wind++;
    }
    if(!was&&boss?.stagger)a.dead++;
    was=boss?.stagger;
    for(const q of e){
      const action=q.attack;
      const item=a.mobs[q.model]??={wind:0,live:0,stunned:0};
      if(q.stun||q.stagger||q.air)item.stunned++;
      if(action&&(!attacks.has(action)||!attacks.has(action.id+'/'+q.id+'/'+action.stage))){
        const ID=action.id+'/'+q.id+'/'+action.stage;
        if(!attacks.has(action))item.wind++;
        attacks.add(action);attacks.add(ID);
        if(action.stage==='live')item.live++;
      }
    }
    for(const z of b.strokes||[]){
      if(z.t>=z.wind&&!effects.has(z)){
        effects.add(z);
        a.marks[z.kind]=(a.marks[z.kind]||0)+1;
      }
      if(z.hit&&effects.has(z)&&!effects.has(z.id)){
        effects.add(z.id);
        a.strikes[z.kind]=(a.strikes[z.kind]||0)+1;
      }
    }
  };
  const v=passage({debug:true,above:true,back:true,...opts,inspect});
  const boss={},mob={},tot=clean();
  for(const [key,item] of Object.entries(stats)){
    const obj=islands[key.slice(8)];
    if(obj?.boss){
      const frac=name=>Math.round(100*item[name]/item.time);
      const dmg=Object.values(item.cuts).reduce((a,c)=>a+c,0);
      boss[obj.id]=[+item.played.toFixed(1),frac('blink'),frac('stuck'),item.dead,frac('wind'),frac('hero'),frac('top'),frac('shielded'),Math.round(dmg),Object.values(item.marks).reduce((a,b)=>a+b,0),Object.values(item.strikes).reduce((a,b)=>a+b,0)].join('/');
    }
    for(const [name,m] of Object.entries(item.mobs)){
      const row=mob[name]??={n:0,wind:0,live:0};
      row.n++;row.wind+=m.wind;row.live+=m.live;
    }
    for(const [name,val] of Object.entries(item.cuts))tot.cuts[name]=(tot.cuts[name]||0)+val;
  }
  return {stats,boss,mob,damage:tot.cuts,bouts:v.bouts,patterns:v.patterns,seen:v.seen,error:v.error?.message};
}
if(process.argv[1]?.endsWith('ebb-rhythm.mjs')){
  const opts=process.argv[3]?JSON.parse(process.argv[3]):{};
  const q=ledger(opts);
  if(process.argv[2])writeFileSync('work/'+process.argv[2]+'.json',JSON.stringify(q,null,2));
  console.log(q.error||'ok',q.damage,q.boss,q.stats.undertowDryHeart?.memo,q.stats.undertowLandscape?.about);
}
