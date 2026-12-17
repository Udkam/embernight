import {readFileSync} from 'node:fs';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';
import {Crossing} from '../src/game/ebb/crossing.js';
import {ahead,cos,sin,direction,pathAround,dist,wrap} from '../src/game/land.js';

const fixtures=JSON.parse(readFileSync(new URL('./ebb-whale-pressure80-fixture.json',import.meta.url)));
export function whaleStart(tag){
 const cp=fixtures[tag];
 if(!validCheckpoint(cp))throw Error('invalid real court archive '+tag);
 const j=new Crossing(214,cp,{},{});
 j.resume();if(j.s.panel?.type==='wake')j.press('accept');while(j.s.countdown)j.step({});
 return j;
}
export function pressureRun(tag,opts={}){
 const j=whaleStart(tag),s=j.s,p=s.p;
 const jet=s.fight.strokes.find(q=>q.shape==='lee'),salt=s.fight.strokes.find(q=>q.kind==='brine'),rib=jet.ribs[opts.rib||0];
 const tape=[],evidence={},steps=[],damages=[];
 const r=opts.distance??3.52;
 let dest=ahead(jet,rib.bearing,r),n=0;
 while(n<450&&!s.death){
  if(n===opts.return)dest=ahead(jet,rib.bearing,4.4);
  if(n===opts.dash){tape.push('dash');j.press('dash');}
  const q=opts.stay||dist(p,dest)<.125?null:pathAround(s.id,p,dest)[0]||dest;
  const a=q?direction(p,q):null,x=a==null?0:cos(a),y=a==null?0:sin(a);
  const tup=tape.at(-1);
  if(Array.isArray(tup)&&tup[1]===x&&tup[2]===y)tup[0]++;
  else tape.push([1,x,y,0]);
  const hp=p.hp,before=[p.x,p.y,jet.t,salt?.t];
  j.step({x,y});
  const row=()=>({ticks:n,x:p.x,y:p.y,hp:p.hp,radius:dist(jet,p),angle:wrap(direction(jet,p)-rib.bearing),
   jetHit:jet.hit,saltHit:salt?.hit,jetTime:jet.t,saltTime:salt?.t,after:before});
  if(hp!==p.hp)damages.push(row());
  if(!steps.length&&jet.t>=jet.wind){
   steps.push(row());
   if(salt){const cp=checkpoint(s);if(!validCheckpoint(cp))throw Error('unrestorable after exhale');evidence.afterJet=cp;}
  }
  if(salt&&steps.length===1&&salt.t>=salt.wind)steps.push(row());
  if((salt?salt.t>=salt.life:jet.t>=jet.life))break;
  n++;
 }
 return {tag,opts,tape,steps,damages,evidence,result:[p.x,p.y,p.hp]};
}
