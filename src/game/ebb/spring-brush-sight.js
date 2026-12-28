import {touched} from './paint.js';
import {strokePadding} from './strokes.js';
import {paperExit,paperPlane,sparePaper} from './spring-paper-ink.js';
import {writtenOnFloor} from './spring-writing-state.js';

const {sin,cos,min,max,PI}=Math;
const clamp=x=>min(1,max(0,x));
const sides=[-1,1];

// Two uneven pulls of the brush leave a white split down the advancing
// nib. Only the painter's planted position and facing steer this mark.
function inkwell({shape},at,a,reduced){
 const u=clamp(a.winded/(a.wind-a.lock));
 const press=reduced?.58:u*u*(3-2*u);
 for(const side of sides){
  const out=[],inset=[],dry=[];
  for(let i=0;i<=20;i++){
   const k=i/20,w=sin(PI*k),angle=.32+k*(side>0?3.12:2.65);
   const r=.93+.17*w+.086*cos(11*k+side)+.067*sin(17*k+4*press);
   const width=w**.76*(.5+.086*side);
   const point=(radius,pull=0)=>at(cos(angle)*radius+pull,
    side*sin(angle)*radius*(1-.092*press));
   out.push(point(r+width*.59,-.59*k*k));
   inset.push(point(r-width,-.28*k*k));
   if(i>2&&i<16)dry.push(point(r+width*.26,-.48*k*k));
  }
  shape([...out,...inset.reverse()],'#102c33ee','#14212a',1.42);
  shape(inset.slice(3,17),null,'#dfd8b3',1.68,false);
  shape(dry,null,'#82ae9cba',1.37,false);
  if(reduced)continue;
  for(let j=0;j<2;j++){
   const x=-1.62+.71*j+.36*press,y=side*(.73+.47*j+.13*side);
   shape([at(x-.42,y*.84),at(x,y-.09),at(x+.13,y),at(x+.04,y+.069)],'#172d30c9');
  }
 }
 const end=1.62+.61*press;
 const nib=[at(.21,-.33),at(.74,-.303),at(end,0),at(.74,.303),at(.21,.33),at(.57,0)];
 shape(nib,'#fff4ce','#25191d',2.86);
 shape([at(.57,-.192),at(end-.23,0),at(.57,.192),at(.89,0)],'#bb2b1c');
 shape([at(-.49,0),at(.13,-.073),at(.96,0),at(.13,.081)],'#ffeccd');
}

// The charge is clipped by the stone screens at lock. Show the swept
// player-centre capsule only then. In flight its rear follows the actual
// feet, including on a shortened lunge or a frozen enemy-clock frame.
function needle(d,s,e,a,project,reduced){
 const {shape}=d,at=paperPlane(project,a.origin,a.a);
 const r=a.width+.891*s.p.r,end=a.reach,live=a.stage==='live';
 const front=live?max(0,min(end,(e.x-a.origin.x)*cos(a.a)+(e.y-a.origin.y)*sin(a.a))):0;
 const length=end-front,hot=live||a.left<.17;
 const cap=(x,angle)=>Array.from({length:21},(_,i)=>{
  const t=angle+PI*(i/20-.5);
  return at(x+r*cos(t),r*sin(t));
 });
 const rim=[...cap(end,0),...cap(front,PI)];
 // Keep a translucent lane over older ink and seal strokes. A dark key
 // and a pale lip remain readable over both the wash and bare paper.
 shape(rim,hot?'#c0242448':'#a1202633','#41151c',4.97);
 shape(rim,null,hot?'#ffd0a2':'#ff7751',2.46);
 const load=reduced?.76:live?1:clamp(1-a.left/a.lock);
 for(const side of sides){
  const q=(u,v)=>at(front+u*length,side*r*v);
  const tail=.23+.54*load;
  const blade=[q(.02,.94),q(tail,.94),q(1,.98),q(tail-.041,.81),q(.18,.87)];
  shape(blade,hot?'#e64526d9':'#ab231fe8');
  shape([q(.09,.9),q(tail,.86),q(.96,.964)],null,'#fff2bfde',1.35,false);
 }
 if(length<1.25)return;
 // One broken streak of flying white. Its two tines converge along
 // the real axis, without pointing at the player's current position.
 const tip=front+length*(.57+.35*load);
 const span=min(2.29,length*.49);
 shape([at(tip-span,.23),at(tip-span*.62,.065),at(tip-span*.81,-.19),
  at(tip,0),at(tip-span*.51,.16)],'#fff3cf','#8f221a',1.71);
 if(live||length<2.76)return;
 const dry=(base,exit)=>!(s.fight.strokes||[]).some(z=>!z.cut&&!z.hit&&z.t<z.life&&
  (touched(z,base,strokePadding(s.p))||touched(z,exit,strokePadding(s.p))));
 for(const side of sides)paperExit(shape,s,at,end*.87,r+.24,side,1.32,dry);
}

export function brushSight(d,s,e,project,reduced,veil){
 const a=e.attack;
 if(!s.spring||s.id!=='Landscape'||e.model!=='Shanshui'||!s.fight||s.fight.waiting||
  !e.hp||s.cut||s.death||e.stagger||e.phaseTime||e.transform||
  a?.id!=='brushDive'||a.contact||a.stage==='recover'||writtenOnFloor(s,a))return;
 const fixed=a.locked&&a.red&&a.reach>.08&&a.origin;
 if(!fixed&&!(veil>0))return;
 const {c}=d;
 c.save();
 sparePaper(c,project,s.p,.19,.34,.252);
 if(fixed){
  if(veil<.72)sparePaper(c,project,e,1.61,1.09,1.14);
  needle(d,s,e,a,project,reduced);
 }
 if(veil>0){
  c.globalAlpha*=veil;
  inkwell(d,paperPlane(project,e,a.a),a,reduced);
 }
 c.restore();
}
