import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {areas,direction,dist,local} from '../src/game/land.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {touched} from '../src/game/ebb/paint.js';
import {markAt,exchangeRoom} from '../src/game/ebb/star-exchange.js';
import {passage} from './ebb-pilot.mjs';
import {replayTheater} from './ebb-theater-replay.mjs';

const saves=new Map(),done=new Set();
function keep(name,s){
 if(saves.has(name))return;
 const cp=checkpoint(s);
 assert.ok(validCheckpoint(cp),name);
 saves.set(name,cp);
}
function walkReeds(mode){
 passage({seed:214,order:[3],slots:[0,3,5],collect:false,finish:false,hunt:mode,inspect(s){
  const e=s.enemies.find(v=>v.model==='SiltWarden'&&v.hp);
  if(!e)return;
  const a=e.attack,q=s.fight.reedHunt;
  if(a?.stage==='wind'){
   if(mode==='track'&&a.id==='poleCut'){
    if(e.phase===1)keep('poleLift',s);
    if(a.left<=.12&&a.cue)keep(e.phase===1?'poleGold':'poleGold2',s);
   }
   if(mode==='lure'&&a.id==='pocketSlide'&&a.locked)keep('slide',s);
  }
  if(mode==='track'&&q?.hidden)keep('hidden',s);
  if(q?.open===mode&&e.stun)keep(mode,s);
 }});
}

// Follow the second stone to within hook range just as the guard route
// does in star-exchange112. The default approach stays at rail range.
function followStone({s,command}){
 const q=s.fight.exchange,p=s.p;
 if(!q)return;
 if((q.state==='forecast'||q.state==='landed')&&q.counter%2===0){
  const target=markAt(q.index,areas[exchangeRoom]),a=direction(p,target);
  return dist(p,target)>3.3?{x:Math.cos(a),y:Math.sin(a)}:{};
 }
 const z=s.fight.strokes?.find(v=>v.kind==='starCut'&&!v.hit&&v.foilVerb==='brace');
 if(z&&z.t>=z.wind-.105&&z.t<z.wind&&touched(z,p,.04)&&!p.guardCD){command('guard');return {};}
}
function walkStars(guard){
 passage({seed:216,order:[5],slots:[0,2,3,5],collect:false,finish:false,exchange:true,
  battleStyle:{StarExchange:guard?'guard':'arc'},skirmish:guard?followStone:undefined,inspect(s){
   const b=s.fight,q=b.exchange,e=s.enemies[0],p=s.p;
   if(!q||!e?.hp)return;
   const a=e.attack,z=b.strokes?.find(v=>v.kind==='starCut'&&!v.fired&&v.t<.24);
   if(guard){
    if(z?.foilVerb==='brace'&&!p.swing&&!p.dodge&&!p.stun&&p.parryGlow<.04&&p.blink<.04&&touched(z,p,.04))keep('arc',s);
    return;
   }
   if(a?.id==='compassHook'&&a.stage==='wind'){
    if(e.phase===1)keep('hookLift',s);
    if(a.left<=.12&&a.cue)keep(e.phase===1?'hookGold':'hookGold2',s);
   }
   if(q.state==='forecast')keep(q.shade>=0?'falseStar':'forecast',s);
   if(q.state==='landed')keep('landed',s);
   if(z&&q.cut==='line'&&touched(z,p,.04))keep('line',s);
  }});
}
export function poleStarCheckpoint(tag){
 if((tag==='openBank'||tag==='covered')&&!saves.has(tag)){
  const j=poleStarReplay('hidden'),s=j.s,goal=tag==='covered'?local(s.id,[11.1,-8.8]):{...s.p};
  for(let n=0;n<650;n++){
   const a=direction(s.p,goal);
   j.step(dist(s.p,goal)>.22?{x:Math.cos(a),y:Math.sin(a)}:{});
   if(s.fight?.strokes?.some(z=>z.kind==='reedLunge')){keep(tag,s);break;}
  }
 }
 if(tag==='emerge'&&!saves.has(tag)){
  const cp=JSON.parse(readFileSync(process.env.EAVES_FIXTURE+'/271-old-armed-reed-lunge.json','utf8').replace(/^\uFEFF/,''));
  assert.ok(validCheckpoint(cp));saves.set(tag,cp);
 }
 if(!saves.has(tag)){
  const route=['poleLift','poleGold','poleGold2','track','hidden'].includes(tag)?'track':
   ['lure','slide'].includes(tag)?'lure':tag==='arc'?'guard':'stars';
  if(!done.has(route)){
   if(route==='track'||route==='lure')walkReeds(route);
   else walkStars(route==='guard');
   done.add(route);
  }
 }
 assert.ok(saves.has(tag),tag+' must occur through ordinary play');
 return structuredClone(saves.get(tag));
}
export function poleStarReplay(tag,ticks=0,input={}){
 const j=replayTheater(poleStarCheckpoint(tag));
 for(let k=0;k<ticks;k++)j.step(input);
 return j;
}
