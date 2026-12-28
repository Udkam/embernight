import {clamp,cos,sin,PI,TAU} from '../land.js';
import {orchardBloom,orchardSap} from './aurora-bloom.js';
import {penAngle} from './strokes.js';
import {wetBrush} from './spring-wet-brush.js';

const {max,min,hypot,atan2}=Math;
const ease=n=>{const u=clamp(n);return u*u*(3-2*u);};
const pool=.083;
const rose=0,amber=1,foam=2,peach=3,jade=4;

// Curved lamina with a turning normal and a raised midrib. The tip curls
// back just before it releases, leaving the root pinned to the actual bud.
function leaf(draw,x,y,h,a,length,rise,width,bend,lift,twist,hue,alpha,steps=9){
 const c=cos(a),s=sin(a);
 draw(steps,hue,alpha,(u,r)=>{
   const bow=4*u*(1-u),span=length*u+lift*.126*bow;
   const w=width*Math.pow(bow,.69)*(.55+.89*u);
   const offset=bow*bend,roll=twist*(.22+.91*u);
   const flank=cos(roll)*w;
   r.x=x+c*span-s*offset;r.y=y+s*span+c*offset;r.z=h+rise*u+lift*bow;
   r.dx=-s*flank;r.dy=c*flank;r.dz=sin(roll)*w;
   r.bx=.41*s*w*sin(roll);r.by=-.41*c*w*sin(roll);r.bz=.48*w*cos(roll);
   r.a=.41+.59*bow;
 },steps>6?4:2);
}
// A sheet of shallow water has thickness. Trailing foam is dimmer and
// turns with the wave rather than always facing the viewer.
function crest(draw,x,y,h,a,radius,span,width,rise,hue,level,seed=0,steps=13){
 draw(steps,hue,level,(u,r)=>{
   const v=4*u*(1-u),ang=a+span*(u-.5),c=cos(ang),s=sin(ang);
   const ridge=.75+.14*cos(u*17.3+seed)+.11*sin(9.*u-seed);
   const d=radius+width*(.57*sin(6.9*u-seed)+.31*cos(14.71*u+seed)),w=width*v*ridge;
   r.x=x+d*c;r.y=y+d*s;r.z=h+.019*v;
   r.dx=c*w;r.dy=s*w;r.dz=.07*w;
   r.bx=.38*w*c;r.by=.38*w*s;r.bz=rise*v*ridge;
   r.a=v*(.66+.34*ridge);
 },4);
}
// Each strand takes off, slows at its apex, then touches the same
// surface it left. No lifetime counters survive a retry or render pause.
function spray(draw,x,y,h,seed,age,count,reach,life,scale,hue,a=0,fan=TAU){
 for(let j=0;j<count;j++){
   const k=seed+2.39996*j,delay=.035*(1+sin(k*1.2));
   const duration=life*(.83+.16*sin(k)),u=(age-delay)/duration;
   if(u<=0||u>=1)continue;
   const angle=a+fan*.5*sin(k*1.8),c=cos(angle),s=sin(angle);
   const width=scale*(.77+.27*cos(k*1.64)),d=reach*(.62+.34*sin(k*1.34));
   const flare=4*u*(1-u),len=min(u,.075+.055*(1-u));
   draw(4,j%4?hue:amber,flare*(.96+.12*cos(k)),(v,r)=>{
     const t=u-len*(1-v),b=4*v*(1-v),w=width*b;
     const range=d*t,arc=4.905*duration*duration*t*(1-t);
     r.x=x+c*range;r.y=y+s*range;r.z=h+arc;
     r.dx=-s*w;r.dy=c*w;r.dz=w*sin(k)*.39;
     r.bz=w*.8;r.a=.38+.62*v;
   });
 }
}

function sealBud(draw,z,q,still){
 const u=clamp(z.t/z.wind),elapsed=z.t-z.wind;
 const rise=still?.7:ease(u*1.6),open=still?Number(elapsed>=0):ease((elapsed+.18)/.35);
 const wilt=still?0:ease(elapsed/.88),life=1-ease((z.t-z.life+.2)/.2);
 const flash=still?0:open*(1-ease(elapsed/.39));
 const theta=(z.id||0)*2.4, radius=z.r;
 const n=still?3:4+q;
 // The tight inner group opens with the throw. Its shadow and the first
 // wake precede the raised leaves while the dangerous area stays fixed.
 for(let j=0;j<n;j++){
   const a=theta+j*TAU/n+.29*open;
   const w=.83+.17*sin(3.4*j);
   const length=radius*(.12+.11*rise+.45*open)*w;
   const height=.14+(.61*rise+.65*flash-.49*wilt)*w;
   const h=pool+.025;
   leaf(draw,z.x,z.y,h,a,length,height,.15+.085*rise,.19*sin(j*4),.21*open,
     (j%2?.89:-.77)+.31*open,j%3?rose:peach,life*(.53+.52*rise),q?9:6);
   if(!still&&q&&j%2===0){
     leaf(draw,z.x,z.y,h,a+.22,length*.94,height*1.28,.046,.04,.19*open,.62,amber,life*.93,6);
   }
 }
 if(still)return;
 const wave=clamp(elapsed/.47);
 for(let i=0;i<2;i++){
   const a=theta+i*PI+u*2.91;
   crest(draw,z.x,z.y,pool,a,(.32+.49*(1-u)+.47*wave)*radius,2.03,
     .076+.087*flash,.08+.22*flash,flash>.4?amber:peach,(.41+.57*flash)*life,i);
 }
 if(q&&flash>0)spray(draw,z.x,z.y,.17,theta,elapsed+.046,6+q*4,radius,.54,.032,peach);
}

function openPool(draw,z,q,still,phi){
 const beat=clamp(z.t/z.wind),age=z.t-z.wind,angle=penAngle(z);
 const late=z.lobes>5,light=still?0:ease((age+.18)/.26)*(1-ease((age-.07)/.48));
 const relief=clamp(.25+sin(phi||.53)*1.25);
 const front=orchardSap(z,beat),span=front-z.hole;
 const length=min(span*.74,.79+1.16*beat);
 // The stem follows the advancing front. A second, much lower return
 // runs inwards after release. Nothing grows across the clear centre.
 for(let j=0;j<z.lobes;j++){
   const a=angle+TAU*j/z.lobes,c=cos(a),s=sin(a),side=j%2?1:-1;
   const x=z.x+c*(front-length),y=z.y+s*(front-length);
   const width=.091+.18*beat+.093*light;
   const crestH=relief*(.067+.155*beat+.91*light);
   leaf(draw,x,y,pool,a,length,crestH*.56,width,side*.11,crestH*.67,side*.65,
     late?rose:peach,.97,still||!q?6:10);
   if(still||!q)continue;
   const h=z.hole+.32,rx=z.x+h*c,ry=z.y+h*s;
   const tendril=max(.1,span-.36);
   leaf(draw,rx,ry,pool+.012,a,tendril,.072,.043+.056*light,.119*side,crestH*.43,side*.24,amber,.94,9);
   const u=clamp((beat-.22)/.78);
   if(u>.05)for(const sign of [-1,1]){
     const turn=a+sign*(.24+.13*light);
     leaf(draw,x,y,pool+.02,turn,length*(.63+.18*sign*side),crestH*.61,width*.56,
       sign*.096,crestH*(.74+.12*sign),sign*1.07,sign===side?rose:amber,.96*u,7);
   }
   if(light>0){
     const tx=z.x+c*(front-.76),ty=z.y+s*(front-.76);
     crest(draw,tx,ty,pool,a,.64+.71*light,1.88,.27,crestH*.56,foam,.91*light,j,9);
     spray(draw,tx,ty,pool,j*1.71,age+.032,4+q*2,1.22,.59,.031,peach,a,2.61);
   }
 }
}

// Open the cut on the real tip. Four sap threads curl around the staff,
// unroll after the buds, and separate into individual falling stamens.
function graft(draw,e,tip,q,still){
 const move=e.attack;
 if(!tip||move?.id!=='sow'||move.verbBeat||move.contact||
    move.stage!=='wind'&&move.stage!=='live')return;
 const release=move.stage==='live';
 const u=still?.6:release?1:ease(1-move.left/move.wind);
 const fire=still||!release?0:1-clamp(move.left/(move.active||.35));
 const tilt=atan2(tip.y-e.y,tip.x-e.x);
 const phase=still?.75:u*3.44+fire*1.68;
 const size=.41+.48*u+.23*fire;
 for(let i=0;i<(still?3:4+q);i++){
   const a=tilt+i*TAU/(4+q)+phase;
   const height=.45+.77*size+.157*sin(a*1.87);
   const h=tip.h;
   const w=(.057+.035*sin(i*2.))*size;
   draw(still?7:18,i%2?rose:amber,.9,(v,r)=>{
     const turn=a+1.9*v+.8*sin(4.14*v-.21+phase);
     const breadth=size*(.52+.31*fire)*v,blade=w*4*v*(1-v);
     r.x=tip.x+breadth*cos(turn);r.y=tip.y+breadth*sin(turn);
     r.z=h+v*height*(1.67-.87*v);
     r.dx=blade*cos(turn);r.dy=blade*sin(turn);r.dz=blade*.7;
     r.bx=-.45*r.dy;r.by=.45*r.dx;r.a=.67+.33*v;
   },4);
 }
 if(!still)for(let i=0;i<4+q*3;i++){
   const j=i*2.4,drift=(phase*.37+i*.653)%1;
   const d=size*(1-drift)*.91;
   leaf(draw,tip.x+cos(j+phase)*d,tip.y+sin(j+phase)*d,tip.h+.17+drift*1.45,
     j+phase,.12,.17,.059,0,.058,.84,i%2?amber:peach,3.62*drift*(1-drift),4);
 }
}

// Energy travels down the actual line of the vault. The split wake rolls
// through the pool before the lifted ends fall back into the second wave.
function vault(draw,e,weapon,q,still){
 if(e.phase!==2||!e.depart||!e.land||!(e.leap>0))return;
 const from=e.depart,to=e.land,age=e.phaseTime>0?-e.phaseTime:e.age-e.petalfall;
 if(!(age<.86))return;
 const u=clamp(1+age/e.leap),crescendo=sin(PI*u),touch=age+.18;
 const dx=to.x-from.x,dy=to.y-from.y,a=atan2(dy,dx);
 const flight=hypot(dx,dy),cx=cos(a),cy=sin(a);
 if(still){
   if(age>=0)return;
   for(let i=0;i<5;i++)leaf(draw,to.x,to.y,pool,i*TAU/5,.98,.43,.17,.10,.24,.55,amber,.78,6);
   return;
 }
 const travel=ease((u-.011)/.96);
 const fade=1-ease((age+.07)/.52);
 const air=ease(u*6.1)*fade;
 if(air>.001){
   const tile=q?26:17;
   for(const side of [-1,1]){
     for(let i=0;i<3+q*2;i++){
       const seed=i*2.47+side*.46,heavy=i===0||i===2;
       const width=heavy?.27+.11*cos(seed):.038+.039*(.5+.5*cos(seed));
       const edge=i===0?jade:i===2?foam:i%3?amber:peach;
       const length=.39+(.18+.24*cos(seed))*.5;
       const head=travel+.051*cos(seed)+.02;
       const delay=clamp(age/.42)*.49;
       const start=max(head-length+delay,0),end=min(1,head);
       if(end-start<.023)continue;
       draw(tile,edge,air*(i===0?.74:.99),(v,r)=>{
         const t=start+(end-start)*v;
         const radius=sin(PI*v);
         const arc=sin(PI*t);
         const coil=1.35*t+u*4.75+i*.29;
         const s=side*(.21+arc*(1.16+.71*cos(coil)+.67*i/(3+q*2))+.32*sin(seed+4*t));
         const h=arc*(2.09+.43*cos(seed)+.88*sin(coil));
         const w=width*radius*(.38+.79*v);
         const f=heavy?.7:1;
         r.x=from.x+dx*t-cy*s;r.y=from.y+dy*t+cx*s;
         r.z=pool+.13+f*h+(.43+.16*sin(seed))*radius;
         r.dx=-cy*w;r.dy=cx*w;r.dz=side*w*(.44+.77*sin(8*t+seed));
         r.bx=-.6*w*cx;r.by=-.6*w*cy;r.bz=.61*w;
         r.a=.19+.8*radius;
       },heavy?6:2);
     }
     for(let i=0;i<2+q;i++){
       const d=flight*travel*(1-i*.07);
       const h=(.72+.19*side)*crescendo;
       crest(draw,from.x+d*cx,from.y+d*cy,pool,a+side*(1.17+i*.47),
         1.12+.49*i+.73*crescendo,1.62,.37-i*.061,.16+h*.66,i===0?foam:jade,.91*air,side*i,20);
     }
   }
   if(weapon?.tip){
     const {x,y,h}=weapon.tip;
     for(let i=0;i<4;i++){
       const j=i*1.57+u*4.6;
       leaf(draw,x,y,h,j,.33+.41*crescendo,.72*sin(j),.105,.19,.32,.47,i%2?amber:peach,air);
     }
   }
 }
 // First contact opens at the pole. Second contact spills along the bank.
 for(const hit of [false,true]){
   const t=hit?touch:u*e.leap,anchor=hit?to:from,lifetime=hit?1.01:.9;
   const beat=clamp(t/lifetime),life=ease(t/.056)*(1-ease((beat-.38)/.62));
   if(life<.005)continue;
   const bands=4+q;
   for(let i=0;i<bands;i++){
     const turn=i*TAU/bands+.41*beat+.136*sin(i*3.4),roll=.88+.22*sin(i*5.5);
     const distance=.13+beat*(hit?9.62:7.04)*(.99+.031*sin(i*2.1));
     const height=roll*life*(hit?1.03:.82);
     crest(draw,anchor.x,anchor.y,pool,turn,distance,TAU/bands+.37,.66,height,jade,.91*life,i,19);
     crest(draw,anchor.x,anchor.y,pool+.077,turn+.074,distance+.18,TAU/bands+.23,.32,height*.92,foam,life,i+1,21);
     crest(draw,anchor.x,anchor.y,pool+.13,turn,distance+.22,TAU/bands-.026,.071,height*.93,amber,life,i+1,18);
     const tip=turn+.36,x=anchor.x+distance*cos(tip),y=anchor.y+distance*sin(tip);
     for(let k=0;k<=q;k++){
       const a=tip+.28*sin(i+k*2.33);
       const point=height*(.76+.53*cos(i*2.1+k));
       leaf(draw,x,y,pool+.16,a,.69+.13*k,point,.17-.031*k,-.22+.15*k,.48*point,.89,k?foam:amber,.94*life,8);
     }
   }
   if(q)spray(draw,anchor.x,anchor.y,pool,hit?5:1,t,14+q*8,5.8,.89,.045,foam);
 }
 // Detached bracts lag behind the moving filament. Roll each one through
 // the light, with the same two launch points on fast and slow machines.
 for(let j=0;j<14+q*15;j++){
   const k=2.39996*j,delay=(j%11)/13;
   const dt=(age+(1-delay)*e.leap)/(.66+.21*sin(k));
   if(dt<=0||dt>=1)continue;
   const flare=4*dt*(1-dt),dir=cos(k)>.02?1:-1;
   const v=clamp(delay+.26*dt),d=dir*dt*(3.71+1.87*cos(k*1.77));
   const x=from.x+v*dx-cy*d,y=from.y+v*dy+cx*d;
   const z=pool+(2.22*sin(v*PI)+.54)*(1-dt)+flare*(1.41+.85*cos(k));
   const angle=a+k+dt*6.3;
   const sc=.73+.41*sin(k*2.12);
   leaf(draw,x,y,z,angle,.48*sc,.21*sin(angle),.108*sc,.086,.059,k+dt*6.,j%3?peach:amber,flare,6);
 }
}

export function orchardTide(root,light){
 const bank=wetBrush(root,light),draw=bank.stroke;
 function render(s,e,weapon,f,q,still){
   bank.begin(s.p,e,q,still);
   if(!e.phaseTime){
     graft(draw,e,weapon?.tip,q,still);
     for(const z of s.fight.strokes||[]){
       if(z.owner!==e.id||z.cut||z.hit||z.t>=z.life||z.veiled>z.t)continue;
       if(z.kind==='bud')sealBud(draw,z,q,still);
       if(orchardBloom(z))openPool(draw,z,q,still,f.phi);
     }
   }
   vault(draw,e,weapon,q,still);
   bank.flush();
 }
 return {render,hide:bank.hide};
}
