import {creeks,islands} from './delta.js';
import {clamp,groundWalkSpeed} from '../land.js';
import {section} from '../tide/town-layout.js';

// Points past the last bridge stone are local to the receiving court.
// Mayfly crosses the pounce, Moonpool turns off the returning crescent,
// and the long Sight diagonal reaches the side of the refracting pair.
const bends={
 Mayfly:[[1.34,6.32],[.568,5.58],[-.91,5.109],[-2.368,4.36],[-3.167,3.44],[-3.292,2.24]],
 Moonpool:[[-6.56,-.874],[-5.887,-1.259],[-5.326,-2.49],[-4.422,-3.82],[-3.203,-4.55],[-1.589,-4.881],[-.32,-4.864]],
 Sight:[[-2.518,-6.244],[-1.842,-5.603],[-.329,-4.963],[1.34,-4.109],[2.713,-3.223],[3.661,-2.347],[4.021,-1.162]]
};

const courses=new Map();
function course(to){
 if(typeof to!=='string'||!Object.hasOwn(bends,to))return;
 if(courses.has(to))return courses.get(to);
 const o=islands[to],way=creeks.Arcade.find(q=>q.to===to&&!q.path.gate).path;
 const points=way.points.map(p=>p.slice());
 const bank=points.length-1;
 for(const [x,y] of bends[to])points.push([o.x+x,o.y+y]);
 let length=0;
 const spans=[];
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i-1],dx=points[i][0]-x,dy=points[i][1]-y,n=Math.hypot(dx,dy);
  spans.push({x,y,dx:dx/n,dy:dy/n,n,start:length});length+=n;
 }
 const path={way,points:Object.freeze(points.map(Object.freeze)),spans,bank,end:spans[bank].start};
 courses.set(to,path);
 return path;
}

// Always take the ordinary road. A sealed overhead walk that happens to
// end at the same place cannot receive a lamp or become passable this way.
export const watercourse=to=>course(to)?.points||[];

const fade=t=>{const v=clamp(t);return v*v*(3-2*v);};
function closeTo(path,p){
 let nearest,dist2=1.213**2;
 for(const [i,q] of path.spans.entries()){
  const t=clamp((p.x-q.x)*q.dx+(p.y-q.y)*q.dy,0,q.n);
  const x=q.x+t*q.dx,y=q.y+t*q.dy,d=(x-p.x)**2+(y-p.y)**2;
  if(d>=dist2)continue;
  const next=t<q.n*.5?path.spans[i-1]:path.spans[i+1];
  const turn=Math.min(t,q.n-t);
  const w=next ? .5*fade(1-turn/.787) : 0;
  const dx=(1-w)*q.dx+w*(next?.dx||0),dy=(1-w)*q.dy+w*(next?.dy||0),scale=Math.hypot(dx,dy);
  nearest={x,y,segment:i,along:q.start+t,turn,dx:dx/scale,dy:dy/scale};
  dist2=d;
 }
 if(!nearest)return null;
 const grade=path.way.observatory;
 const floor=grade&&nearest.segment<path.bank?section(grade,p.x,p.y,true).floor:0;
 if(!(Math.abs((p.floor??0)-floor)<=.139))return null;
 return {...nearest,distance:Math.sqrt(dist2)};
}

// Also recognise the dry braking margins, where the force is zero but
// the traveller is still following the course and not the three notes.
export function onCourse(s,to){
 const path=course(to);
 if(!path)return false;
 const q=closeTo(path,s.p);
 return !!q&&q.along>1.034&&q.along<path.end;
}

function battle(s,to){
 const b=s.fight,p=s.p;
 if(b.waiting||s.id!==to||(b.key!=='undertow'+to&&b.key!=='encore'+to))return;
 if(to==='Mayfly'){
  const e=s.enemies.find(e=>e.hp&&e.model==='Mantis'&&e.attack?.id==='mantisLeap'&&
    e.attack.locked&&!e.attack.contact&&e.attack.stage!=='recover');
  if(e)return {key:'sidestep',power:.41,a:e.attack.a};
 }else if(to==='Moonpool'){
  const blade=s.shots.find(z=>!z.ally&&z.back&&z.turned&&!z.dead&&
   Math.hypot(z.x-p.x,z.y-p.y)<3.44&&s.enemies.some(e=>e.id===z.owner&&e.model==='Lune'));
  if(blade)return {key:'return',power:.39,a:blade.a};
 }else{
  const f=b.inkSet?.bank?.scene;
  if(!f||f.front)return;
  // Follow the first glint from the footprint. Once it is half a step ahead
  // it has passed us. A late cut keeps its old run-up and locking angle.
  const ahead=groundWalkSpeed*(b.timer-f.at)-Math.hypot(p.x-f.foot.x,p.y-f.foot.y);
  const glint=fade((1.441*.5-ahead)/.52);
  if(!glint)return;
  const target=s.enemies.find(e=>e.model==='Prism'&&e.id===f.b&&e.hp&&!e.stun&&!e.stagger);
  if(target&&s.enemies.some(e=>e.model==='Lens'&&e.id===f.a&&e.hp&&!e.stun&&!e.stagger)){
   // Return normal foot control as the first light swing reaches the
   // refractor. The player still has to face and cut the real thread.
   const x=target.x-p.x,y=target.y-p.y;
   const brake=fade((Math.hypot(x,y)-3.18)/1.26);
   if(brake>0)return {key:'intercept',power:.31*brake*glint,a:Math.atan2(y,x)};
  }
 }
}

// Read only the current floor and actual opponents. No timers are copied
// into the save, and no extra attack, movement or invulnerability is issued.
export function inkRun(s){
 const to=s.tide?.arc?.inkOutlet,p=s.p;
 if(!to||s.tide.ledger?.undertowArcade!=='won'||!s.done?.Arcade||!s.seen?.Arcade||
    s.id!=='Arcade'&&s.id!==to||s.panel||s.cut||s.death||s.countdown||!p?.hp)return null;
 const path=course(to),q=path&&closeTo(path,p);
 if(!q)return null;
 const strength=fade((1.213-q.distance)/.694);
 if(!s.fight){
  // On normal landings and the bridge elbow the familiar braking
  // distance is retained. An unlit road is never slower than normal.
  const bank=fade((Math.min(path.end-q.along,q.along)-2.67)/1.93);
  const gain=.156*strength*bank*fade((q.turn-.78)/1.681);
  return gain>0?{...q,to,key:'road',gain}:null;
 }
 if(q.segment<path.bank)return null;
 const response=battle(s,to);
 if(!response)return null;
 return {...q,to,key:response.key,a:response.a,gain:strength*response.power};
}

export function inkStride(s,dir){
 const p=s.p;
 if(!s.tide?.arc?.inkOutlet||p.guard||p.guardTail||p.charge||p.dodge||p.swing||p.stun)return 1;
 const q=inkRun(s);
 if(!q)return 1;
 const forward=fade((q.dx*Math.cos(dir)+q.dy*Math.sin(dir)-.28)/.57);
 if(!forward)return 1;
 const work=q.key==='road'?1:q.key==='intercept'?fade((Math.cos(dir-q.a)-.28)/.56):
  fade((Math.abs(Math.sin(dir-q.a))-.36)/.41);
 return 1+q.gain*forward*work;
}
