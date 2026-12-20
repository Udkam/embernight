import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {habit} from './pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';
import {direction,dist} from '../src/game/land.js';
import {activeBell} from '../src/game/ebb/seventh-score.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';

const sets=new Map(),sounds=new Map();
const route=n=>n===6?{seed:214,order:[5,0,4,1,3,2],ending:'answer'}:
 {seed:216,order:[3,5,1,2,0].slice(0,n),slots:[0,2,3,5],collect:false,ending:'remember'};

// No teleports, replacement marks or manipulated attacks. A stage label is
// the first frame of its real windup. A numbered shot uses the same inputs
// as the campaign until the named frame, including side steps between beats.
export function anchoriteMarks(count=4){
 if(sets.has(count))return sets.get(count);
 assert.ok([4,5,6].includes(count));
 const book={},heard={};
 function keep(k,s){
  if(book[k])return;
  const cp=checkpoint(s);
  assert.ok(validCheckpoint(cp),k);
  book[k]=cp;heard[k]=s.notes.map(n=>({...n}));
 }
 const v=passage({...route(count),snap:['chamber','DryHeart-start','answer'],inspect(s){
  const u=activeBell(s);
  if(!u)return;
  const q=u.live,e=s.enemies.find(e=>e.model==='Anchorite'&&e.hp);
  if(e?.attack?.stage==='wind')keep(e.attack.id,s);
  if(e?.phaseTime>0&&e.phaseTime<.77)keep('turn',s);
  if(!q){
   if(u.chain?.ended==='recover'&&e?.stun>.61)keep('rest',s);
   return;
  }
  const z=s.fight.strokes?.find(z=>z.id===q.mark);
  const label=q.name==='chain'?'beat'+q.beat:q.name;
  if(q.reply)keep(label+'Answered',s);
  if(!z||z.cut)return;
  keep(label,s);
  if(z.t>=z.wind*.81&&z.t<z.wind)keep(label+'High',s);
  if(z.fired)keep(label+'Hit',s);
 }});
 for(const [k,cp] of v.images)book[k]=cp;
 assert.equal(v.j.s.tide.arc.bellClose.order.length,count);
 sets.set(count,book);
 sounds.set(count,heard);
 return book;
}
export function anchoriteSounds(count){
 anchoriteMarks(count);
 return sounds.get(count);
}
export function anchoriteReplay(count,key,n=0){
 const cp=anchoriteMarks(count)[key];
 assert.ok(cp,'missing bell frame '+count+'/'+key);
 const j=replayTheater(cp);
 for(let i=0;i<n;i++)j.step({});
 return j;
}

const trained=new Map();
const stick=a=>({x:Math.cos(a),y:Math.sin(a)});
// Reach both alternate responses without inserting a single history entry.
// Play normally through the kiln, then take the same defensive choice three
// times in the bell keeper's hearing before breaking his guard.
export function listeningMark(form){
 if(form==='approach')return anchoriteMarks(4).listen;
 assert.ok(form==='dodge'||form==='parry');
 if(trained.has(form))return trained.get(form);
 const j=anchoriteReplay(4,'ventHit'),{s}=j,p=s.p,b=s.fight,u=b.bellScore;
 const e=s.enemies.find(e=>e.model==='Anchorite'),parry=form==='parry';
 const heading=()=>direction(p,e);
 let heard=false;
 function input(){
  if(e.hp>(parry?1840:1760))return habit(j,'arc');
  const a=e.attack;
  if(u.ear.history.filter(q=>q.form===form&&b.timer-q.at<15).length>=3)heard=true;
  if(!e.phaseTime&&a?.stage==='wind'&&a.left<(parry?5:7)/120&&!p.dodge&&!p.guard&&!p.stun&&!p.blink){
   if(parry&&!a.red&&!p.guardCD)j.press('guard');
   else if(p.steps&&!p.dashCD){j.press('dash',heading(),'look');return stick(heading());}
  }
  if(!p.healCD&&!p.swing&&p.hp<55&&p.flasks)j.press('heal');
  if(heard&&e.phase===1&&!p.swing&&!p.dodge&&!p.guard&&!p.stun&&dist(p,e)<4.5){
   if(p.artCD===0&&(p.counter||p.focus>=45))j.press('art');
   else if(p.charge<=0)j.press('heavy',heading(),'look');
  }
  return dist(p,e)>2.25?stick(heading()):{};
 }
 for(let i=0;i<3600&&!s.panel&&s.fight===b&&!s.death&&u.live?.name!=='listen';i++){
  const controls=input();
  s.notes.length=0;
  for(let k=0;k<3&&u.live?.name!=='listen';k++)j.step(controls);
 }
 assert.equal(u.live?.mode,form);
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp),form);
 anchoriteSounds(4)[form]=s.notes.map(n=>({...n}));
 trained.set(form,cp);
 return cp;
}
