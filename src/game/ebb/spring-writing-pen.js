import {paper,pigment,strip,lip,bead,ripple,ease,sides,
 ink,wash,clay,vermilion,cream,gold,jade,scarlet} from './spring-writing-paper.js';

const {sin,cos,PI,max,min,hypot}=Math;
const trails=new WeakMap(),touches=new WeakMap();

// Laying a borrowed sheet and stepping across dry paper both happen at
// ground level. Keep the two crests low, away from the player's hands.
export function bridgeLight(b,fight,f){
 if(f.tone!=='mint')return false;
 const lay=fight.brushFerry&&f.kind==='smash'&&f.time===.396&&f.r===2.037;
 const step=f.kind==='ring'&&f.time===.399&&f.r===1.733;
 if(!lay&&!step)return false;
 const z=fight.strokes?.find(q=>q.kind==='ink'&&(lay?q.bridgeAt!=null:q.bridged));
 const at=paper(f,z?z.a+PI*.5:fight.inkArt?.lastQuake||0,b.floor);
 const k=f.t/f.time,u=b.reduced?.61:ease(k),o=1-ease(k);
 for(const side of sides){
  const edge=(v,w)=>at((v-.5)*(lay?2.54:1.41),
   side*((lay?.48:.31)+u*(lay?.65:.48)+.19*sin(PI*v)-w),.091);
  lip(b,11,edge,jade,wash,o,.196,v=>sin(PI*v));
  if(!b.reduced&&lay)for(let j=0;j<3;j++){
   const p=edge(.24+.26*j,-.073);
   p[2]+=(.094+.013*j)*sin(k*PI);
   bead(b,p,.036,.058,jade,o*.83);
  }
 }
 return true;
}

// Only the wetted nib can deposit a trail. An attack can be repainted
// (reflection, pause) without growing a second stroke. Never join two
// distant samples across a seek, a retreat into ink, or a new camera.
function drag(b,a,p,t){
 let list=trails.get(a);
 const prev=list?.at(-1),stamp=prev&&t-prev.t;
 if(!prev||stamp<0||stamp>.084||hypot(prev.x-p.x,prev.y-p.y,prev.z-p.z)>1.45){
  list=[];trails.set(a,list);
 }
 if(!list.length||stamp>0)list.push({t,x:p.x,y:p.y,z:p.z});
 while(list.length>1&&list[0].t<t-.147)list.shift();
 for(let i=1;i<list.length;i++){
  const q=list[i-1],r=list[i],dx=r.x-q.x,dy=r.y-q.y,d=hypot(dx,dy);
  if(d<.001)continue;
  const point=(v,w,c,o)=>[v.x-w*dy/d,v.y+w*dx/d,max(b.floor+.063,v.z),c,o];
  const left=(v,w)=>point(v,w*(.049+.11*ease(1-(t-v.t)/.147)),ink,.79*ease(1-(t-v.t)/.161));
  const edge=(v,w)=>point(v,w,jade,.49*ease(1-(t-v.t)/.154));
  b.dye.ribbon(left(q,-1),left(q,1),left(r,-1),left(r,1));
  b.trace.ribbon(edge(q,.047),edge(q,.071),edge(r,.047),edge(r,.071));
 }
}

// Only one splash per contact. During the quick thrust the nib travels
// several metres, but the well it first opened stays in the paper.
function dot(b,a,p,t){
 let q=touches.get(a);
 if(q&&t<q.t){touches.delete(a);q=null;}
 if(!q&&t>=0&&t<.1&&p.z-b.floor<=.21){
  q={x:p.x,y:p.y,t};touches.set(a,q);
 }
 if(!q)return;
 const age=t-q.t;
 if(age>=.51)return;
 const at=paper(q,a.a,b.floor),u=age/.51;
 ripple(b,at,.27+.64*(1-(1-u)**2),.91*(1-ease(u)));
 if(age<.24)for(let j=0;j<6;j++){
  const v=age/.24,k=j*2.39,d=.15+(.21+.049*j)*ease(v);
  bead(b,at(d*cos(k),d*sin(k),.104+(.124+.018*j)*4*v*(1-v)),.031,.073,ink,1-v);
 }
}

// The actual world socket is sampled after the actor poses, including
// the return stroke after the generic wind-up has stopped emitting.
export function dip(b,a,tip,scribe){
 if(!tip||!Number.isFinite(tip.z))return;
 const wind=a.stage==='wind',cool=a.stage==='recover';
 const t=wind?-a.left:a.live+(cool?a.recovery-a.left:0);
 const height=tip.z-b.floor,fade=cool?ease(a.left/.262):1;
 const at=paper(tip,a.a,b.floor),cue=a.cue&&!a.red;
 const light=cue?cream:a.red?scarlet:scribe?jade:gold;
 const load=b.reduced?.62:wind?ease(a.winded/a.wind):1;
 if(!scribe){
  // The engraved face is already printed by bindSealPrint. The edge
  // carries pigment while aloft, then hands it over at the sole.
  if(!wind&&a.id!=='stampRush'||height<.112||cool)return;
  for(const side of sides)strip(b.trace,6,u=>{
   const d=u-.5,w=.04+.051*load;
   const o=(cue?.95:.32+.36*load)*sin(u*PI);
   return [pigment(at(d,side*.32,height+.025),light,o),
    pigment(at(d,side*(.32+w),height+.096),light,0)];
  });
  if(b.reduced)return;
  for(let j=0;j<4;j++){
   const u=((wind?a.winded:t)*2.71+j*.258)%1;
   const h=max(.1,height-(.02+.46*load)*u*u);
   bead(b,at(.235*cos(j*5),.24*sin(j*5),h),.048,.079,vermilion,load*sin(u*PI));
  }
  return;
 }
 const r=.109+.061*load;
 const y=max(.072,height);
 bead(b,at(0,0,y),r,r*1.24,ink,fade);
 // A narrow illuminated wet edge, instead of a glow sprite over the hand.
 for(const side of sides){
  strip(b.trace,6,u=>{
   const p=u*PI,w=r*sin(p),z=y+r*cos(p);
   return [pigment(at(w,side*.39*w,max(.06,z)),light,(cue?1:.66)*fade),
    pigment(at(1.39*w,side*.56*w,max(.06,z)),light,0)];
  });
 }
 if(b.reduced)return;
 if(!wind||a.left<.193)drag(b,a,tip,t);
 dot(b,a,tip,t);
 if(wind&&height>.33){
  const drop=(a.winded*2.36)%1;
  const h=max(.097,y-.081-drop*drop*min(y-.18,.52));
  bead(b,at(0,0,h),.059,.084,ink,.78*sin(PI*drop));
 }
}

// The usual seven trajectories start at the physical launch radius.
// A recorded three-footprint verb replaces the entire fan.
export function fan(b,e,a,spec){
 if(a.verbBeat||a.stage!=='wind')return;
 const load=b.reduced?.64:ease(a.winded/a.wind),r=e.r*.591;
 for(let i=0;i<spec.shots;i++){
  const at=paper(e,a.a+spec.angle*(i-(spec.shots-1)*.5),b.floor);
  const distance=.58+load*1.62;
  const edge=(t,w)=>at(r+t*distance,(.086-w)*sin(PI*t),.891+.071*sin(t*PI));
  lip(b,5,edge,scarlet,ink,.82,.21);
  bead(b,at(r+distance,.016,.891),.059,.09,ink,.89);
 }
}

export function flyingDrop(b,q){
 const at=paper(q,q.a,b.floor),r=q.r*(q.cue?1.116:1);
 const twist=b.reduced?.38:q.id+q.t*5;
 const light=q.cue?cream:scarlet;
 // Three bristles follow the shot axis. Keep its centre and parry light
 // at the same height as the shared shots and combat feedback.
 for(let j=0;j<3;j++){
  const u=twist+2.094*j,dx=cos(u),dy=sin(u);
  const row=(t,side)=>{
   const v=r*sin(t*PI)*(.31+.51*side);
   return at(r*(1-2.44*t),dx*v,.891+dy*v);
  };
  strip(b.dye,5,t=>[pigment(row(t,-1),ink,1-.68*t),pigment(row(t,1),wash,1-.45*t)]);
  strip(b.trace,5,t=>[pigment(row(t,.81),light,.88*(1-t)),pigment(row(t,1.17),gold,0)]);
 }
 bead(b,at(0,0,.891),.117,.155,q.cue?gold:clay,1);
 if(b.reduced)return;
 for(const side of sides)strip(b.dye,6,t=>{
  const x=-r*(.81+3.76*t),y=side*r*(.34+.17*sin(twist+t*4));
  const z=.891-.133*t*t;
  return [pigment(at(x,y,z),ink,.77*(1-t)),pigment(at(x,y+side*.071,z+.063),wash,0)];
 });
}
