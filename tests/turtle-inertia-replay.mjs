
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {Crossing} from '../src/game/ebb/crossing.js';
import {dist,clear,local,pathAround,direction,cos,sin,PI,ahead} from '../src/game/land.js';
import {turtleLoad} from '../src/game/ebb/drift-layout.js';
import {validCheckpoint} from '../src/game/tide/record.js';

// Demonstrate steering the same enemy, not altering positions or clocks.
export function lureBoth(checkpoint){
 assert.ok(validCheckpoint(checkpoint));
 const task=[];
for(const flank of [-1,1]){
 const j=new Crossing(checkpoint.state.seed,structuredClone(checkpoint));j.resume();
 const s=j.s, tape=[],samples=[];
 const wait=(n,i)=>{const {x,y,light=false,heavy=false,guard=false}=i||{x:0,y:0};tape.push([n,x,y,+light+2*heavy+4*guard]);
   for(let k=0;k<n;k++)j.step({x,y,light,heavy,guard});s.notes.length=0;};
 const press=x=>{tape.push(x);j.press(x);};
 if(s.panel?.type==='wake')press('accept');
 if(s.countdown)wait(s.countdown);
 for(let k=0;k<308&&s.fight&&!s.death;k++){
  const p=s.p,e=s.enemies.find(e=>e.hp),q=s.fight.drift;
  if(!e)break;
  if(k%4===0&&q)samples.push({t:+s.fight.timer.toFixed(3),x:+e.x.toFixed(3),y:+e.y.toFixed(3),side:q.side,roll:q.roll,tilt:q.tilt,h:p.hp,px:p.x,py:p.y,length:tape.length,force:turtleLoad(e.x)});
  const y=k<150?-3.48:k<229?2.78:-3.62;
  const spot=local(s.id,[flank*8.35,y]);
  let i={x:0,y:0};
  if(dist(p,spot)>.53){
    const angle=direction(p,pathAround(s.id,p,spot)[0]||spot);
    i={x:cos(angle),y:sin(angle)};
  }
  if(e.attack?.left<.19&&e.attack?.left>0&&p.steps&&!p.dashCD&&dist(e,p)<4.11){
   let a=direction(e,p);
   for(const bend of [0,.64,-.64,1.58,-1.58])if(clear(ahead(p,a+bend,2.1),.48,s.id)){
      press('dash');a+=bend;i={x:cos(a),y:sin(a)};break;
   }
  }
  if(p.flasks&&p.hp<45&&!p.healCD&&!p.swing)press('heal');
  wait(6,i);
 }
 task.push({flank,tape,samples,hp:s.p.hp});
}
const concordant=task[0].samples.flatMap((a,i)=>{
 const b=task[1].samples[i];
 return b&&a.t===b.t&&a.roll>.030&&b.roll<-.03&&!a.tilt&&!b.tilt&&a.x<335.9&&b.x>338.1?[[a,b]]:[];
});
 return {task,concordant};
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const proof=lureBoth(JSON.parse(readFileSync(process.argv[2])));
 assert.ok(proof.concordant.length>1);
 writeFileSync(process.argv[3],JSON.stringify(proof));
 console.log(JSON.stringify(proof.concordant.slice(0,3)));
}
