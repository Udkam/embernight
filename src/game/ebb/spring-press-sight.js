import {pressGrip} from './spring-press-trial.js';
import {paperExit,paperPlane,sparePaper} from './spring-paper-ink.js';
import {writtenOnFloor} from './spring-writing-state.js';

const {cos,sin,min,max,hypot,PI}=Math;
const ramp=t=>{t=min(1,max(0,t));return t*t*(3-2*t);};
const sides=[-1,1];

// The two red prints close inside the fixed sector. No player-radius
// padding here: the grab tests the hero's centre, including the inner gap.
function closePress({shape},s,g,project,reduced){
 const {near,reach,half}=g,at=paperPlane(project,g,g.a);
 const polar=(r,a)=>at(r*cos(a),r*sin(a));
 const arc=(r,a,b,n)=>Array.from({length:n+1},(_,i)=>polar(r,a+(b-a)*i/n));
 const edge=[...arc(reach,-half,half,24),...arc(near,half,-half,16)];
 const left=g.wind-g.age,late=left<=.175;
 const load=ramp(g.age/g.wind),pressure=ramp(1-left/.175);
 const bite=reduced?.55:.18+.39*load+.43*pressure;
 shape(edge,late?'#bb241d68':'#b12b234b','#54151e',5.25);
 shape(edge,null,late?'#ffb083':'#ff7351',2.6);
 for(const side of sides){
  const q=(r,a)=>polar(reach-r,side*(half-a));
  const end=side*half*(1-.94*bite);
  // Broad ink wells at the outer corners, with an inset carved return.
  const lip=arc(reach-.064,side*(half-.018),end,10);
  const inner=arc(reach-.248,end,side*(half-.089),9);
  shape([...lip,...inner,q(1.17,.087),q(1.41,.023)],late?'#b9161aee':'#a51c20cd');
  const notch=[q(.98,.045),q(.137,.045),...lip.slice(1)];
  shape(notch,null,'#62181a',4.6,false);
  shape(notch,null,late?'#fff6d7':'#ffdbac',2.35,false);
  shape([q(.73,.094),q(.38,.094),q(.38,.16),q(.61,.16)],null,'#ffd3a6de',1.75,false);
  // The jaws move. The open side exits remain planted on the paper.
  paperExit(shape,s,paperPlane(project,g,g.a+side*half),reach-.82,.19,side);
 }
}

// Two rubbed edges on the *actual* landing paper. A dry scuff comes
// off each in the throw direction, all the way through the last tick.
function throwPrint({shape,c},g,project,reduced){
 const hit=g.stage==='recover',after=hit?g.stageTime:0;
 if(after>=.19)return;
 const travel=hit?1:g.stage==='throw'?ramp(g.stageTime/g.throwTime):0;
 const from=-hypot(g.land.x-g.from.x,g.land.y-g.from.y)*(1-travel);
 const k=after/.19,peel=1-(1-k)**3,at=paperPlane(project,g.land,g.a);
 const r=reduced?.65:.74-.15*travel+.17*peel;
 c.globalAlpha*=1-ramp(k);
 for(const side of sides){
  const edge=[],inside=[],gold=[];
  for(let j=0;j<=12;j++){
   const u=j/12,a=-.74+1.91*u+.08*side;
   const thick=sin(PI*u)*(.114+.053*cos(j*2.6+side));
   const point=w=>at(sin(a)*w,side*cos(a)*w);
   edge.push(point(r+thick));inside.push(point(r-.045));
   if(j>2&&j<11)gold.push(point(r+.018));
  }
  shape([...edge,...inside.reverse()],'#542929db','#39252a',1.28);
  shape(gold,null,hit?'#fff1c7':'#ffcd83',2.14,false);
  if(reduced)continue;
  if(from<-.48){
   const w=(-from-.48)*.124;
   shape([at(from,side*.43),at(from*.69,side*(.55+w)),
    at(-.37,side*.63),at(from*.71,side*.51)],'#5f30277e');
  }
  // A small spray of dry pigment, never a second contact flash.
  for(let i=0;i<(hit?7:3);i++){
   const seed=sin(i*3.71+side),a=i*.35-.75+seed*.18;
   const jump=hit?.09+peel*(.21+.19*seed):0;
   const radius=r+.146+.06*seed+jump;
   const x=sin(a)*radius+.22*jump,y=side*cos(a)*radius;
   const w=(hit?.063:.036)*(.87+.36*seed);
   shape([at(x-w,y),at(x,y-w*.67),at(x+w*1.45,y),at(x+w*.16,y+w)],
    i%3?'#552d24ce':'#ffe4aedb');
  }
 }
}

// The two halves part on a miss. Cool, broken cuts lead back to the
// judge until the actual recovery ends. A successful throw never borrows it.
function openPress({shape,c},g,project,reduced){
 const at=paperPlane(project,g,g.a),u=g.stageTime/g.recover;
 const split=reduced?1:ramp(g.stageTime/.18),fade=ramp((u-.73)/.27);
 c.globalAlpha*=1-fade;
 const back=reduced?0:.18*ramp(u);
 for(const side of sides){
  const q=(x,y)=>at(x-back,side*(y+.21*split));
  const hook=[q(3.31,1.22),q(2.92,.91),q(2.22,.7),q(2.53,1.16),q(2.61,.97)];
  shape(hook,'#94ecd5','#183338',2.53);
  shape([q(3.06,1.1),q(2.85,.98),q(2.41,.8)],null,'#fcf5d2',1.76,false);
  if(!reduced&&g.stageTime<.24){
   const kick=ramp(g.stageTime/.24);
   shape([q(2.77,1.23),q(3.26,1.48+.26*kick),q(3.06,1.26)],
    '#caefdc','#1a4144',1.47);
  }
 }
}

export function drawPressGrip(d,s,project,reduced){
 const g=pressGrip(s);
 if(!g||s.death||s.cut||s.fight.waiting||writtenOnFloor(s,g))return;
 const e=s.enemies.find(q=>q.id===g.owner);
 if(!e?.hp||e.stagger||e.phaseTime||e.transform||e.attack||!s.p.hp)return;
 const {c}=d;
 c.save();
 sparePaper(c,project,s.p,.19,.34,.252);
 if(g.stage==='wind')closePress(d,s,g,project,reduced);
 else if(g.land)throwPrint(d,g,project,reduced);
 else if(g.stage==='recover')openPress(d,g,project,reduced);
 c.restore();
}
