import {bankPreview} from './bank-cues.js';
import {penAngle,strokePadding} from './strokes.js';
import {petals} from './contours.js';
import {fibreLine as strand,petalFold,wetSeal} from './spring-dew-fiber.js';
import {wet,sea,jade,glass,clay,coral,straw,unit,arc,point,drop,splash,waterContext} from './spring-dew-water.js';

const {cos,sin,PI,max,min,hypot,atan2}=Math,tau=PI*2;
// Only these records have a depth-tested replacement. Old rooms, combat
// logic, the gold parry cue and the actual projectiles retain their owners.
export const dewRainScene=s=>s.spring===true&&s.id==='Dewfall'&&s.run!==false&&
 !s.cut&&!s.death&&!s.ending&&s.fight?.key==='undertowDewfall';
export const dewRainStroke=z=>z.kind==='flower'&&(z.bankPetal||z.shape==='petal'&&z.lobes===4)||
 z.kind==='syllable'&&z.shape==='box'||(z.kind==='wire'||z.kind==='fold')&&z.shape==='lane';
export const dewRainCast=a=>a.id==='dropSeed'||a.id==='sortType'||a.id==='reedFall';
export const dewRainFx=f=>f.kind==='ring'&&(f.tone==='red'||f.tone==='fire')||
 f.kind==='smash'&&f.tone==='red'||f.kind==='spawn'||f.kind==='death'&&f.tone==='fire';

// The true outer limit is the lip, not the expanding inner caustic. The
// second bud has two veins and a broken highlight until it becomes live.
function wash(ctx,o,pad,left,span,future=false){
 const {dye,trace,still}=ctx;
 const petal=o.shape==='petal',lobes=petal?o.lobes:1;
 const second=o.step===2||o.bankPetal&&o.wind>.8;
 const inner=petal?max(0,o.hole-pad):0;
 const n=petal?lobes*24:36;
 const a=petal?penAngle(o):o.a;
 const live=left<=0,advance=unit(1-left/span),heat=unit(1-left/.336);
 const base=future?sea:clay,edge=future?jade:live?straw:coral;
 const alpha=future?.23:live?.53:.34+.074*heat;
 let previous;
 for(let i=0;i<=n;i++){
  const b=i*tau/n,angle=a+b,r=petal?petals(o,b)+pad:o.r+pad;
  const lobe=cos(b*(petal?lobes:5));
  const vein=.56+.19*sin(11*b+.81)+.23*lobe;
  const width=min((r-inner)*.37,.09+.109*vein+.041*heat);
  const at=(v,k,c,h=wet)=>point(o,angle,v,h,c,k);
  const row=[
   at(inner,alpha*.43,base),at(r-width*.73,alpha*(.68+.3*vein),base),
   at(r,alpha*1.27,edge),
  ];
   const glint=(!live&&second&&i%6<3?.097:petal?.32:.58)+.22*vein;
  const lip=at(r,glint,live?straw:future?glass:coral,wet+.006);
  const curl=at(r-width*(.18+vein*.55),.04,edge,wet+.006);
  if(previous){
   for(let j=0;j<2;j++)dye.ribbon(previous.row[j],previous.row[j+1],row[j],row[j+1]);
   trace.ribbon(previous.curl,previous.lip,curl,lip);
  }
  previous={row,lip,curl};
 }
 // Advancing tapered veins stay inside the four real lobes. An open
 // flower's inner hole never fills, including the player-radius padding.
 const count=petal?lobes:5;
 for(let j=0;j<count;j++){
  const b=a+j*tau/count;
  const end=o.r+pad,run=unit(advance+.04);
  const base=inner+(end-inner)*(petal?.065:.12);
  const length=(end-base)*(.16+.73*run);
  let prev;
  for(let k=0;k<=7;k++){
   const u=k/7,v=sin(PI*u),h=wet+.008;
   const tilt=(j%2?1:-1)*v*(petal?.034:.118);
   const w=.094*v,at=(side,k)=>point(o,b+tilt+w*side,base+u*length,h,
     live?straw:future?glass:coral,k*v);
   const row=[at(-1,0),at(0,future?.44:live?.56:.38),at(.5,0)];
   if(prev){
    trace.ribbon(prev[0],prev[1],row[0],row[1]);
    trace.ribbon(prev[1],prev[2],row[1],row[2]);
   }
   prev=row;
  }
  if(petal){
   arc(trace,o,b-.57,1.14,inner+.076,.055,glass,.91,10);
   petalFold(ctx,o,b,j,inner,end,left);
  }
 }
 if(future||second){
  for(let i=0;i<(second?2:1);i++){
   const b=a+PI*.5+(i?PI:0);
   arc(trace,o,b-.77,1.54,.21,.112,glass,.83);
  }
 }
 if(future)return;
 if(petal){
  // Four beads run outwards from the clear eye rather than landing there.
  for(let i=0;i<lobes;i++){
   const angle=a+i*tau/lobes,d=inner+(o.r-inner)*.57;
   const at={x:o.x+cos(angle)*d,y:o.y+sin(angle)*d};
   if(live)splash(ctx,at,-left,.66,angle,.62);
   else if(!still&&left<.47)drop(ctx,at,left,.47,.079);
  }
 }else if(live)splash(ctx,o,-left,o.r,a);
 else drop(ctx,o,left,span,second?.119:.15);
}

function plane(o,a){
 const c=cos(a),s=sin(a);
 return (x,y,h,col,k)=>[o.x+x*c-y*s,o.y+x*s+y*c,h,col,k];
}
// The seal and its connecting seam are separate threats. Cutting one
// erases the physical seam immediately, leaving both stamps at their sites.
function seal(ctx,z,pad){
 const {dye,trace}=ctx,at=plane(z,penAngle(z));
 const r=z.r+pad,u=unit(z.t/z.wind),live=z.t>=z.wind;
 const ink=live?straw:coral;
 const corner=(x,y)=>at(x*r,y*r,wet,clay,live?.43:.245);
 dye.ribbon(corner(-1,-1),corner(-1,1),corner(1,-1),corner(1,1));
 // Vary the inboard bleed of the ink, leaving the outermost contact edge
 // at the actual corner. Avoid a uniform illuminated frame.
 for(let side=0;side<4;side++){
  const c=cos(PI*.5*side),s=sin(PI*.5*side);
  let prev;
  for(let j=0;j<=9;j++){
   const x=r*(j/4.5-1),bleed=.51+.26*sin(j+side)+.23*cos(4*j+side);
   const w=.063+.17*bleed+.073*u;
   const edge=(v,k,col)=>at(c*x-s*v,c*v+s*x,wet+.01,col,k);
   const row=[edge(r,.71,clay),edge(r-1.81*w,.04,clay)];
   const lip=edge(r,.29+.48*bleed,ink),tip=edge(r-.98*w,.02,ink);
   if(prev){
    dye.ribbon(prev[0],prev[1],row[0],row[1]);
    trace.ribbon(prev[2],prev[3],lip,tip);
   }
   prev=[...row,lip,tip];
  }
 }
 wetSeal(ctx,z,r,at);
 if(live)splash(ctx,z,z.t-z.wind,r,z.a,.79);
}

function cast(ctx,e,a,spec){
 if(a.contact||a.stage==='recover')return;
 const wind=a.stage==='wind';
 if(a.id==='reedFall'){
  if(!wind)return;
  // Match shotFan's actual origin, count and spacing, with a short taper
  // before release rather than a full-screen ray across the court.
  const u=unit(a.winded/a.wind);
  for(let j=0;j<spec.shots;j++){
   const at=plane(e,a.a+(j-(spec.shots-1)*.5)*spec.angle);
   const x=e.r*.591,w=.092+.043*u,tip=x+.23+.98*u;
   ctx.trace.ribbon(at(x,-w,.88,coral,.04),at(x,w,.88,coral,.26),
    at(tip-.18,-.044,.88,straw,.93),at(tip,.012,.88,straw,.62));
  }
  return;
 }
 const r=spec.reach+ctx.hero.r*.891*.67;
 const {origin:o}=a;
 const u=wind?unit(a.winded/a.wind):1;
 const alpha=a.locked?.85:.49;
 let prev;
 for(let j=0;j<=48;j++){
  const b=tau*j/48,veer=.5+.5*cos(3*b-a.a+.17);
  const limit=point(o,b,r,wet+.004,clay,alpha);
  const hem=point(o,b,r-(.21+.13*veer)*u,wet+.004,coral,.026);
  const mid=point(o,b,.19*r,wet+.004,clay,.16);
  if(prev){
   ctx.dye.ribbon(prev.mid,prev.hem,mid,hem);
   ctx.dye.ribbon(prev.hem,prev.limit,hem,limit);
  }
  prev={mid,hem,limit};
 }
 for(let j=0;j<6;j++){
  const b=a.a+tau*j/6;
  arc(ctx.trace,o,b,a.locked?1.04:.82,r,.134+.106*u,wind?coral:straw,alpha);
 }
 if(wind)drop(ctx,o,a.left,a.wind,.169,e);
}

// Everything is reconstructed from the authoritative combat clock. Waiting
// for a frame, pausing or drawing the same frame twice emits no extra drops.
export function paintDewRain(s,frame,env,dye,trace){
 if(!dewRainScene(s))return false;
 const ctx=waterContext(s.p,frame,dye,trace),pad=strokePadding(s.p);
 ctx.hero=s.p;
 if(!s.fight.waiting){
  const q=bankPreview(s);
  if(q?.kind==='bloom'){
   const [from,to]=q.trace,dx=to.x-from.x,dy=to.y-from.y;
   if(hypot(dx,dy)>.01)strand(ctx,plane(from,atan2(dy,dx)),0,hypot(dx,dy),0,q.progress,true,true,false);
   for(const p of q.petals)wash(ctx,p,pad,1-.53*q.progress,1,true);
  }
  for(const z of s.fight.strokes||[]){
   if(!dewRainStroke(z)||z.cut||z.hit||z.veiled>z.t||z.t>=z.life)continue;
   if(z.kind==='flower')wash(ctx,z,pad,z.wind-z.t,z.wind);
   else if(z.kind==='syllable')seal(ctx,z,pad);
   else strand(ctx,plane(z,penAngle(z)),-pad,z.reach+pad,z.r+pad,unit(z.t/z.wind),!!z.cuttable,false,z.t>=z.wind);
  }
  for(const h of env.windups)if(dewRainCast(h.a))cast(ctx,h.e,h.a,h.spec);
 }
 for(const f of s.fx){
  if(!dewRainFx(f)||f.t>=f.time)continue;
  if(f.kind==='smash')splash(ctx,f,f.t,f.r,.63);
  // A burst emits both smash and ring. Draw just one splash.
  else if(f.kind!=='ring'||f.tone!=='red'){
   const t=f.t/f.time,k=1-t,at=(f.serial||0)*2.41;
   for(let j=0;j<3;j++)arc(trace,f,at+j*tau/3,1.614,f.r*(.41+.57*t),.136,
    f.kind==='spawn'?jade:glass,.61*k);
   if(f.kind==='death')splash(ctx,f,f.t,f.r*.69,at,.47);
  }
 }
 return true;
}
