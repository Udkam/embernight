import {ahead,clamp,direction,dist,mix,PI,sin} from '../land.js';
import {lampPosts} from './foes.js';
import {arrivalMotion,arrivalPlace} from './hound-arrival.js';
import {challenge} from './script.js';
import {houndMotion} from './hound-motion.js';

const shadow=[.031,.024,.061],slate=[.144,.157,.219],lead=[.394,.379,.365];
const bronze=[.713,.391,.161],clay=[.538,.232,.144];
const edge=(o,a,d,k)=>ahead(ahead(o,a,d),a+PI*.5,k);
const vertex=(p,z,c,u)=>[p.x,p.y,z,c,u];

// A directional chip or groove, with independent width and height at the
// two ends. Dye darkens the paving. Only a hot lip uses additive light.
function chip(mesh,p,a,length,w,end,z,h,tint,alpha,tail=alpha,cross=a){
 const axis=cross+PI*.5,q=ahead(p,a,length);
 mesh.ribbon(vertex(ahead(p,axis,-w),z,tint,alpha),vertex(ahead(p,axis,w),z,tint,alpha),
   vertex(ahead(q,axis,-end),h,tint,tail),vertex(ahead(q,axis,end),h,tint,tail));
}

export function clawPrint(f,{trace,dye,hot,white,reduced}){
 const second=f.pawStamp===2,z=f.floor+.078,a=f.a;
 const press=reduced?1:clamp(f.t/.079);
 const heel=ahead(f,a,-.221);
 chip(dye,heel,a,.64,.23,.331,z,z,shadow,.8);
 for(const k of [-1,0,1]){
  const p=edge(f,a,.28,k*.218),yaw=a+k*.139;
  const length=(k===0?1.18:k<0?.816:.925)*(.69+.31*press);
  chip(dye,p,yaw,length+.187,.126,.033,z,z,shadow,.88,.51);
  chip(dye,edge(p,a,.114,.086),yaw,length,.066,.006,z+.005,z+.005,bronze,.71,.39);
  chip(trace,p,yaw,length,.059,.006,z+.019,z+.019,hot,.98,.45);
  chip(trace,p,yaw,length*.69,.024,.004,z+.027,z+.027,white,.93,.29);
 }
 if(second)chip(trace,edge(f,a,.46,-.363),a+PI*.5,.726,.044,.056,z+.025,z+.025,white,.91);
}

// Dust is launched from the two planted feet, not the middle of the body.
// Heavy airborne fragments have an upward and a dark, unlit face. Once
// they settle, only the short-lived depressions remain.
function impact(o,a,u,tools,weight=1){
 if(u<0||u>=1)return;
 const {dye,reduced}=tools,fade=(1-u)**1.3;
 for(const side of [-1,1]){
  const heel=edge(o,a,1.33,side*.921);
  chip(dye,ahead(heel,a+PI,1.37),a,1.82,.033,.32,.071,.075,shadow,.09*fade,.92*fade);
  for(let j=0;j<6;j++){
   const yaw=a+side*(.35+.351*j),reach=weight*(j%2?1.67:1.13);
   const start=ahead(heel,yaw,.17);
   chip(dye,start,yaw,reach,.19,.008,.08,.074,shadow,.67*fade,.11*fade);
   if(reduced)continue;
   const t=clamp(u*(j%2?1.31:1.58)),roll=sin(PI*t);
   const p=ahead(start,yaw,reach*t*(2-t)),h=.09+weight*(.49+.39*(j%2))*4*t*(1-t);
   const q=ahead(p,yaw,.084),r=.094+.039*(j%2);
   chip(dye,p,yaw,.273,r,.026,h,h+.11*roll,j%2?lead:slate,.92*fade);
   chip(dye,q,yaw,.195,r,.026,h-.088,h+.11*roll,shadow,.91*fade);
  }
 }
}

function huntFilm(s,tools){
 const t=s.cut.elapsed,m=arrivalMotion(t),body=arrivalPlace(m);
 if(s.cut.index===0&&t>=.68&&t<1.46){
  const n=(t-.68)/.78,a=direction(challenge,body),r=tools.reduced?1:1+6*n;
  for(const side of [-1,1]){
   const p=edge(challenge,a,r,side*(.32+n*.44));
   chip(tools.trace,p,a,.937,.102,.009,.085,.106,tools.hot,.92*(1-n),.07);
  }
 }
 if(s.cut.index===1){
  const a=mix(.91,direction(body,s.p),m.push*.56);
  impact(body,a,(t-3.69)/.597,tools,1.35);
 }
}

export function houndGround(s,tools){
 if(s.cut?.name==='teeth'&&s.tide?.chronicle?.modern){huntFilm(s,tools);return;}
 if(s.fight?.key!=='hunt')return;
 const e=s.enemies.find(q=>q.hp&&q.model==='Hound');
 if(!e)return;
 const a=e.attack,q=houndMotion(e),{dye,trace,hot,fire,reduced}=tools;
 if(q.phase){
  impact(e,e.a,(q.phase-.514)/.123,tools);
  return;
 }
 if(q.spring&&a.stage==='live'){
  // Keep both pressure wakes behind the real travelling hitbox. Neither
  // may extend past the take-off point, even on a clipped rush.
  const span=Math.min(4.58,q.swing*a.reach),strength=clamp(span/2)*(1-q.swing**7);
  for(const k of [-1,1]){
   const p=edge(e,a.a,0,.99*k),back=a.a+PI,yaw=back-k*.128;
   chip(dye,p,yaw,span,.322,.079,.105,.069,shadow,.78*strength,0,back);
   chip(trace,p,yaw,span,.091,.013,.152,.084,a.red?fire:hot,.67*strength,0,back);
   if(!reduced)chip(dye,p,yaw-k*.042,span*.68,.113,.04,.089,.17+.55*q.flight,
     a.red?clay:lead,.59*strength,0,back);
  }
 }
 if(a?.stage==='recover'&&q.spring)impact(e,e.a,q.rest/.498,tools);
 if(q.fall&&!a.ventOpen){
  const u=a.stage==='live'?q.swing*.356:a.stage==='recover'?.356+q.rest*2:-1;
  impact(e,e.a,u,tools,1.25);
 }
 // Only the real hard collision showers a lamp pedestal with broken brass.
 // A later stagger at the same lamp is not a second break.
 const post=lampPosts[s.fight.brokenLamp];
 if(e.stagger&&post){
  const smash=s.fx.find(f=>f.kind==='smash'&&Math.abs(f.r-e.r-1.894)<.001&&dist(f,post)<2.81);
  if(!smash)return;
  const u=clamp(smash.t/smash.time),angle=direction(post,smash);
  for(const side of [-1,1])for(let i=0;i<4;i++){
   const yaw=angle+side*(.267+.383*i),r=1.01+(reduced?.51:1-(1-u)**2)*(1.14+i*.219);
   const p=ahead(post,yaw,r),z=.13+(reduced?0:(1.84+i*.3)*4*u*(1-u));
   chip(dye,p,yaw,.493,.151,.043,z,z+.24,bronze,.89*(1-u));
   chip(dye,p,yaw,.403,.116,.078,z,z-.09,shadow,.96*(1-u));
   chip(trace,p,yaw,.364,.05,.003,z+.05,z+.238,hot,.836*(1-u)**3);
  }
 }
}
