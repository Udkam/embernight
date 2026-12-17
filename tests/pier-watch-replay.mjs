
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {Crossing} from '../src/game/ebb/crossing.js';
import {dist,direction,cos,sin,pathAround,clear} from '../src/game/land.js';
import {pierBell} from '../src/game/tide/pier-watch-layout.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {voyage} from './tidal-pilot.mjs';
import {habit} from './pilot.mjs';

const triple=(u)=>[u.x,u.y,u.hp];
export function approachPair(seed=214){
 const make=full=>{
   const pictures={};
   const v=voyage({journey:Crossing,seed,letter:true,dockTrace:true,full,style:'return',stop:'pier-nip',
     onMark(key,s){pictures[key]={here:s.id,p:triple(s.p),t:s.fight?.timer,phase:s.fight?.index,
        bell:structuredClone(s.fight?.bells?.find(q=>q.answer)),alive:s.enemies.filter(e=>e.hp).map(e=>({id:e.id,kind:e.model,x:e.x,y:e.y,hp:e.hp})),text:s.toast?.msg,arc:s.tide.arc.ring,pan:s.panel?.type};}});
   if(v.error)throw v.error;
   assert.ok(v.marks['pier-parry']&&v.marks['pier-nip']);
   return {...v,pictures};
 };
 const all={};
 for(const mode of ['hammer','echo']){
   const start=make(false),{j,tape,marks,pictures}=start,s=j.s,out={},initial=pierBell(s);
   assert.ok(initial?.hp===82&&initial.charge<1.98);
   const show=name=>{
     const e=s.enemies.find(x=>x.hp),q=s.fight?.bells?.find(x=>x.id===initial.id);
     marks[name]=tape.length;
     out[name]={x:s.p.x,y:s.p.y,hp:s.p.hp,bell:q&&{hp:q.hp,charge:q.charge,x:q.x,y:q.y},
       guards:s.fight?.guards,bells:s.stats.bells,returned:s.p.parryGlow,
       arc:s.tide.arc.ring,enemies:s.enemies.filter(e=>e.hp).map(v=>[v.model,v.hp,v.stagger]),
       clock:s.fight?.timer,where:s.id,objective:s.tide.ledger.pier,
       tech:e?.attack?.id,phase:s.fight?.index};
   };
   const press=k=>{tape.push(k);j.press(k);};
   const wait=(n,i={})=>{
     const {x=0,y=0,light=false,heavy=false,guard=false}=i;
     tape.push([n,x,y,+light+2*heavy+4*guard]);
     for(let k=0;k<n;k++)j.step({x,y,light,heavy,guard});
   };
   const walk=(to,tolerance=.21)=>{
     if(dist(s.p,to)<tolerance)return {};
     const a=direction(s.p,pathAround(s.id,s.p,to,true)[0]||to);
     return {x:cos(a),y:sin(a)};
   };
   const killClock=()=>s.fight?.bells?.find(x=>x.id===initial.id)?.hp===0;
   show('second-entry');
   let pressed=false,warning=false,cleared=false;
   for(let n=0;n<1400&&s.fight&&!s.death;n++){
     if(killClock()){show('bell-broken');cleared=true;break;}
     const q=s.fields.find(z=>z.sourceBell===initial.id&&!z.hit),before=s.fight.timer;
     const dangers=s.enemies.filter(e=>e.hp&&e.attack?.stage==='wind');
     if(mode==='hammer'){
       const r=dist(s.p,initial);
       if(r>2.618){wait(5,walk(initial,1.72));continue;}
       if(!s.p.swing&&!s.p.charge&&!s.p.stun&&!s.p.dodge){
         if(!pressed){pressed=true;show('strike-windup');}
         // The ordinary lockless heavy swing naturally selects the nearby
         // prop. Ensuring the player is inside the actual arc is the work.
         press('heavy');wait(34,{...walk(initial,1.17),heavy:true});wait(4,{...walk(initial,1.17)});continue;
       }
       wait(5);continue;
     }
     if(q){
       const left=q.delay-q.t+Math.max(0,dist(s.p,q)-q.width-s.p.r*.714)/q.speed;
       if(left<.45&&!warning){show('ring-forecast');warning=true;}
       if(left<=.074&&left>-.015&&!s.p.guard&&!s.p.stun&&!s.p.dodge&&!pressed){
         show('receive');press('guard');pressed=true;
       }
       wait(2);
     }else{
       const scout={x:initial.x+3.97,y:initial.y+2.46};
       const harm=dangers.find(e=>e.attack.left<.19&&dist(e,s.p)<4.68);
       if(harm&&!s.p.stun&&!s.p.dashCD&&s.p.steps&&!s.p.guard&&before<3.0){
         press('dash');wait(4,walk(scout));
       }else wait(5,walk(scout));
     }
   }
   assert.ok(cleared&&pressed,mode+' failed '+JSON.stringify({hp:s.p.hp,second:out['second-entry'],wave:s.fight?.index,time:s.fight?.timer,warning,pressed}));
   assert.ok(out['bell-broken'].enemies.some(e=>e[2]>.63),mode+' did not break the real stance');
   if(mode==='echo')assert.ok(warning&&out['bell-broken'].returned>.06);
   if(mode==='hammer')assert.equal(out['bell-broken'].returned,0);
   for(let n=0;n<1500&&s.fight&&!s.death;n++){
     const e=s.enemies.find(x=>x.hp);
     if(e)wait(6,habit({s,press},'arc',n));
     else wait(6);
   }
   assert.equal(s.tide.ledger.pier,'won',mode+' failed to complete arena');
   if(s.panel?.type==='spoils')press('accept');
   wait(40);
   show('after-arena');
   for(const target of [{x:0,y:48.47},{x:0,y:42.71},{x:0,y:39.4}]){
     for(let k=0;k<340&&dist(s.p,target)>.31;k++)wait(5,walk(target));
     assert.ok(dist(s.p,target)<.35,mode+' blocked leaving the pier at '+JSON.stringify(triple(s.p)));
   }
   assert.equal(s.id,'Steps');show('across-bridge');
   const cp=checkpoint(s);assert.ok(validCheckpoint(cp));
   all[mode]={tape,marks,pictures,out,cp};
 }
 const normal=make(true);
 all.normal={tape:normal.tape.slice(0,normal.marks.dock),facts:normal.pictures.dock};
 assert.deepEqual(all.normal.facts.p,all.hammer.pictures.dock.p);
 return all;
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 const data=approachPair(Number(process.argv[3])||214);
 writeFileSync(process.argv[2],JSON.stringify(data));
 console.log(JSON.stringify(Object.entries(data).map(([k,r])=>[k,r.tape.length,r.out?Object.entries(r.out).map(([n,z])=>[n,z.hp,z.bell?.hp,z.arc,z.where,z.enemies]):r.facts.p])));
}
