import {ahead,clear,dist,direction,lineFree,move,turn,PI} from '../land.js';
export const swallowPairRoom='Eaves';
const speeds={side:3.22};
export function swallowFeint(s,e,dt){
 const b=s.fight,p=s.p;
 if(e.swallowFeint)e.swallowFeint=0;
 if(!b?.swallowDuo||b.index!==0||s.id!==swallowPairRoom||e.model!=='Forktail'||e.attack||e.stun||e.stagger)return false;
 const lead=s.enemies.find(q=>q.id!==e.id&&q.hp&&q.model==='Forktail'&&q.attack?.id==='swiftV'&&
   ['wind','live'].includes(q.attack.stage));
 if(!lead||dist(lead,e)>12||dist(e,p)<1.26)return false;
 const a=lead.attack.a,ax=Math.cos(a),ay=Math.sin(a),origin=lead.attack.origin||lead;
 // Pick the side that the bird was already on. It never teleports or
 // closes the space through the leading bird's declared attack lane.
 const side=((e.x-origin.x)*-ay+(e.y-origin.y)*ax)>=0?1:-1;
 const aim=ahead(ahead(p,a,-.38),a+side*PI*.5,2.49);
 if(!clear(aim,e.r+.10,s.id)||!lineFree(s.id,e,aim,e.r+.06))return false;
 const d=dist(e,aim),directionOfMove=direction(e,aim);
 const next=ahead(e,directionOfMove,Math.min(d,speeds.side*dt));
 const real=(next.x-origin.x)*-ay+(next.y-origin.y)*ax;
 if(side*real<1.22||!clear(next,e.r+.05,s.id))return false;
 const prev={x:e.x,y:e.y};
 if(d>.16)move(e,next.x-e.x,next.y-e.y,s.id,true);
 const actual=dist(prev,e);
 e.a=turn(e.a,direction(e,p),dt*e.turn*.84);
 e.speedNow=actual/dt;
 e.walk+=actual;e.ai='approach';e.swallowFeint=side;
 return true;
}
