import test from 'node:test';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {passage} from './ebb-pilot.mjs';
import {Crossing} from '../src/game/ebb/crossing.js';
import {validCheckpoint,checkpoint} from '../src/game/tide/record.js';
import {postAt,postSeconds} from '../src/game/ebb/postflight.js';
import {areas,clear,direction,ahead,dist,lineDist,PI} from '../src/game/land.js';
const opts={seed:214,order:[0],slots:[0,1,2,3,4,5],rim:true,finish:false,collect:false,stop:'Posthouse-won',snap:['Posthouse-start','Posthouse-world']};
const go=(cp)=>{
 const j=new Crossing(214,cp,{},{});j.resume();if(j.s.panel?.type==='wake')j.press('accept');
 for(let i=0;i<450&&j.s.countdown;i++)j.step({});
 return j;
};
const store=(s,label)=>{
 const q=checkpoint(s);assert.ok(validCheckpoint(q),label);
 if(process.env.EMBER_POST_QA)writeFileSync(process.env.EMBER_POST_QA+'/141-'+label+'.json',JSON.stringify(q));
 return q;
};
test('real mailroom flight follows its sweeping body, instead of spawning another fan',()=>{
 const v=passage(opts),o=areas.Posthouse;
 assert.ok(v.bouts.some(x=>x.id==='Posthouse'&&x.won),'whole normal battle retained');
 const phase=v.images.find(([id])=>id==='Posthouse-world')[1];
 const j=go(phase),s=j.s;let cp=null;
 for(let n=0;n<1720&&s.fight&&!s.death;n++){
  if(s.p.hp<58&&s.p.flasks>0&&n%81===0)j.press('heal');
  const dx=o.x-s.p.x,dy=o.y-6-s.p.y,d=Math.hypot(dx,dy);
  j.step(d>.41?{x:dx/d,y:dy/d}:{});
  if(s.enemies[0]?.attack?.postFlight&&s.p.hp>=44&&!s.shots.some(z=>!z.ally)){cp=store(s,'post-natural');break;}
 }
 assert.ok(cp,'true retreat and regular turn produced flight');
 const a=go(cp),b=go(cp),x=a.s.enemies[0],f=x.attack.postFlight,hp=a.s.p.hp;
 const t=direction(postAt(f,.42),postAt(f,.58))+PI*.5;
 assert.ok(clear(ahead(b.s.p,t,2.75),.47,'Posthouse'));
 let close=0,tails=0;
 for(let n=0;n<267;n++){
  a.step({});
  b.step(n>=38&&n<102?{x:Math.cos(t),y:Math.sin(t)}:{});
  if(x.attack?.postFlight&&x.attack?.stage==='live'){
   const p=postAt(f,x.attack.live/postSeconds);
   assert.ok(dist(p,x)<.091,'actual B-frame tracks prerecorded curve');
   close++;
  }
  if(x.attack?.stage==='recover'&&x.attack.postFlight){assert.ok(dist(x,f.z)<.03);tails++;}
 }
 assert.ok(close>70&&tails>5);
 assert.equal(a.s.p.hp,hp-14);
 assert.equal(b.s.p.hp,hp);
 assert.equal(a.s.shots.filter(q=>!q.ally&&q.owner===x.id).length,0);
 const hand=postAt(f,.52);
 assert.ok(lineDist(hand,f.o,f.z)>1.15,'distinct curvature, not a renamed straight lunge');
 const corrupt=structuredClone(cp.state);corrupt.enemies[0].attack.postFlight.z.x+=30;
 assert.ok(!validCheckpoint(checkpoint(corrupt)));
});
