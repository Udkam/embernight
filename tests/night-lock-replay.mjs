
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {validCheckpoint} from '../src/game/tide/record.js';
import {habit} from './pilot.mjs';
import {watchState} from '../src/game/ebb/lock-watch.js';
import {lockCourt} from '../src/game/ebb/lock-layout.js';
import {dist,direction,clear,pathAround,PI,ahead} from '../src/game/land.js';
import {touched} from '../src/game/ebb/paint.js';

// Both tapes start from the exact same checksum. Only public buttons and
// 120 Hz stick samples are emitted; no rescaling, health edit or teleport.
export function sameNightOrders(seedFile){
 assert.ok(validCheckpoint(seedFile));
 assert.equal(seedFile.state.id,lockCourt);
 const receipts=[];
for(const order of ['gauge','weight']){
 const pref=order==='gauge'?'TideGaugeKeeper':'GateWeight';
 const src=structuredClone(seedFile),j=new Crossing(src.state.seed,src,{},{});j.resume();
 const s=j.s,tape=[];
 const press=k=>{tape.push(k);j.press(k)};
 if(s.panel?.type==='wake')press('accept');
 const wait=(time,i={})=>{const {x=0,y=0,light=false,heavy=false,guard=false}=i;
  tape.push([time,x,y,+light+2*heavy+4*guard]);
  for(let k=0;k<time;k++)j.step({x,y,light,heavy,guard});s.notes.length=0;
 };
 const savedCountdown=s.countdown;
 if(s.countdown)wait(s.countdown);
 const first=s.fight,seen=new Set(),mt={};
 const sidestep=(p,b,others)=>{
   const danger=b.strokes?.filter(q=>!q.hit&&!q.cut&&q.wind-q.t<.223&&touched(q,p,.113))||[];
   if(!danger.length||p.blink||p.guard||p.dodge||p.stun)return null;
   let choice,score=-1e9;
   for(let i=0;i<16;i++){
     const a=PI*i/8,c=ahead(p,a,3.31);
     if(!clear(c,.436,s.id))continue;
     const score0=-danger.reduce((v,q)=>v+(touched(q,c,.186)?11:0),0)-dist(others,c)*.381-i*.019;
     if(score0>score){score=score0;choice=a;}
   }
   if(choice==null)return null;
   if(!p.dashCD&&p.steps&&!p.buffer.some(q=>q.key==='dash'))press('dash');
   return {x:Math.cos(choice),y:Math.sin(choice)};
 };
 for(let n=0;n<2250&&s.fight===first&&!s.death;n++){
   const b=s.fight,p=s.p,q=watchState(s),e=s.enemies.find(v=>v.model===pref&&v.hp)||s.enemies.find(v=>v.hp);
   if(!e)break;
   if(q.first&&!mt.first){mt.first=[q.first,n,tape.length,s.p.hp,s.enemies.map(v=>[v.model,v.hp])];}
   for(const z of b.strokes||[])seen.add(z.kind);
   const solo=q.first==='gauge'?'hingeSweep':'driftPin';
   let i=sidestep(p,b,e);
   if(!i&&q.first&&!seen.has(solo)&&dist(e,p)<6.381){
     const back=direction(e,p);
     for(const f of [0,.687,-.687,1.58,-1.58])if(clear(ahead(p,back+f,1.1),.48,s.id)){i={x:Math.cos(back+f),y:Math.sin(back+f)};break;}
   }
   if(!i){
     i=habit({s,press},'arc',n,pref);
     if(dist(p,e)>2.7&&!i.light&&!i.heavy&&Math.abs(i.x||0)+Math.abs(i.y||0)<.113){
       const a=direction(p,pathAround(s.id,p,e)[0]||e);i={x:Math.cos(a),y:Math.sin(a)};
     }
   }
   wait(6,i);
 }
 for(let i=0;i<76&&s.fight===first&&!s.death;i++)wait(6);
 if(s.panel?.type==='spoils')press('accept');
 receipts.push({order,savedCountdown,first:mt.first,win:s.done[lockCourt]||false,ledger:s.tide.arc.lockFirst,
  hero:s.p.hp,styles:[...seen],records:tape.length,where:s.id,remaining:s.enemies.map(v=>[v.model,v.hp]),tape});
}
 return receipts;
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const receipts=sameNightOrders(JSON.parse(readFileSync(process.argv[2])));
 for(const {order,first,win,ledger,styles} of receipts){
  assert.ok(win);assert.equal(first[0],order);assert.equal(ledger,order);
  assert.ok(styles.includes(order==='gauge'?'hingeSweep':'driftPin'));
 }
 writeFileSync(process.argv[3],JSON.stringify(receipts));
 console.log(JSON.stringify(receipts.map(({tape,...result})=>result)));
}
