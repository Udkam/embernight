// All equipment effects pay out at a verified hit or a genuine defensive
// event. No button press, quiet room, miss, or replay creates a reward.
import {rackOf,pieces} from './armory.js';

function memory(s,key){
  const b=s.fight;
  if(!b||b.practice||!b.key?.startsWith('undertow')&&!b.key?.startsWith('encore')||
      rackOf(s)?.on!==key)return null;
  if(b.fitting?.key!==key||b.fitting.wave!==b.index)
    b.fitting={key,wave:b.index,foe:0,until:0,uses:0};
  return b.fitting;
}
export function armFit(s,event,source){
  const key={parry:'brine',evade:'shuttle',oil:'kiln'}[event];
  if(!key)return;
  const m=memory(s,key);
  if(!m||m.uses>=(key==='kiln'?1:2)||key==='brine'&&!source?.hp)return;
  m.until=s.fight.timer+({brine:1.52,shuttle:1.27,kiln:4.15}[key]);
  m.foe=source?.id||0;
}
const consume=(s,m)=>{m.uses++;m.until=0;s.fight.fitUses=(s.fight.fitUses||0)+1;};
export function stepFit(s){
  const m=memory(s,'white');
  if(!m||m.uses>=2||s.p.focus>92)return null;
  consume(s,m);s.p.focus+=8;return pieces.white.name;
}
export function fitContact(s,e,v,blocked,opened,cap){
  const key=rackOf(s)?.on;
  if(!key||!v.melee||v.quiet||blocked||v.damage<=0)return null;
  const p=s.p,b=s.fight,m=memory(s,key);
  if(!m||m.uses>=2)return null;
  const armed=m.until>b.timer;
  let poise=0;
  if(key==='brine'&&armed&&v.heavy&&!v.special&&!opened&&m.foe===e.id)poise=38;
  else if(key==='shuttle'&&armed&&v.drift){
    if(p.steps<cap){p.steps++;p.reload=0;}else p.focus=Math.min(100,p.focus+7);
  }
  else if(key==='stone'&&v.move==='quake'&&e.attack?.stage==='wind'&&!opened&&p.focus>=8){p.focus-=8;poise=46;}
  else if(key==='reed'&&m.uses===0&&!e.boss&&!e.sentry&&!v.special&&!v.heavy&&e.attack?.stage==='wind'&&e.attack.left>.19){
    e.attack=null;e.next=null;e.windCD=.641;e.stun=Math.max(e.stun,.207);
  }else if(key==='kiln'&&armed&&v.special&&m.uses===0&&p.focus<=88)p.focus+=12;
  else return null;
  consume(s,m);return {name:pieces[key].name,poise};
}
