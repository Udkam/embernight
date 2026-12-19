import {ahead,clamp,dist,direction,lerp,PI} from '../land.js';
import {onScreenLine} from '../contact.js';
import {patterns} from '../catalog.js';
import {atSluice,cordAtSluice,fishAtSluice,palmAtSluice} from './sluice-cues.js';

const ink=[.045,.034,.038],silt=[.265,.187,.128],umber=[.411,.122,.061];
const pearl=[.981,.856,.683],silver=[.584,.861,.828],torch=[1,.416,.114];
const vertex=(q,h,tint,opacity)=>[q.x,q.y,h,tint,opacity];
function strip(mesh,p,q,w,h,tint,alpha,end=w,z=h){
 const across=direction(p,q)+PI/2;
 const at=(v,d,y)=>vertex(ahead(v,across,d),y,tint,alpha);
 mesh.ribbon(at(p,w,h),at(p,-w,h),at(q,end,z),at(q,-end,z));
}
function rail(tools,p,q,tint,light,w=.031){
 strip(tools.dye,p,q,w+.029,.073,ink,.79);
 strip(tools.trace,p,q,w,.092,tint,light);
}
function field(tools,o,outline,tint,strength,face,alpha){
 let prev=outline.at(-1);
 const point=p=>vertex(p,.059,face,alpha);
 for(const end of outline){
  if(dist(prev,end)>.0001){
   tools.dye.ribbon(point(o),point(o),point(prev),point(end));
   rail(tools,prev,end,tint,strength);
  }
  prev=end;
 }
}

// The umbrella hangs a doubled cord with actual loose loops. The
// charging knot cinches shut into a continuous, unbreakable bar.
function layCord(a,lane,tools){
 const {l,clear,radius,cut}=lane,{start,end}=l;
 const {trace,dye,reduced}=tools,angle=direction(start,end),cross=angle+PI/2;
 const tension=clear?clamp((a.winded-l.at)*6):1;
 const live=a.stage==='live',width=clear?.031:.051;
 const tint=clear?silver:live?pearl:torch;
 strip(dye,start,end,radius,.062,clear?ink:umber,live?.54:clear?.265:.441);
 for(const k of [-1,1]){
  rail(tools,ahead(start,cross,k*radius),ahead(end,cross,k*radius),tint,clear?.53:.85,width);
  const edge=k<0?start:end;
  let last=ahead(edge,cross,radius);
  for(let i=1;i<=12;i++){
   const p=ahead(edge,cross-k*PI*i/12,radius);
   const base=v=>vertex(v,.062,clear?ink:umber,clear?.265:.441);
   dye.ribbon(base(edge),base(edge),base(last),base(p));
   rail(tools,last,p,tint,clear?.53:.85,width);last=p;
  }
 }
 if(!clear){
  strip(dye,start,end,.112,.099,ink,.88);
  strip(trace,start,end,.067,.109,tint,.91);
  return;
 }
 const n=Math.max(2,Math.ceil(dist(start,end)/2.83));
 const pull=reduced?.5:clamp(1-a.left/.922);
 const point=(u,k)=>{
  const h=Math.sin(PI*u),loop=Math.sin(PI*u*n);
  const spread=.041+(.308-.113*pull)*loop*loop;
  const p=ahead(lerp(start,end,u),cross,k*spread);
  return {...p,z:.278+tension*(1.038*(1-u)-.417*h+.215*pull*h)+k*.08*loop};
 };
 // Loose double strands spring together at the little brass ferrules.
 // The two short catches at a ferrule give the real dash width.
 for(const k of [-1,1]){
  let prev=point(0,k);
  for(let i=1;i<=n*12;i++){
   const p=point(i/(n*12),k);
   strip(dye,prev,p,.061,prev.z,ink,.93,.061,p.z);
   strip(trace,prev,p,.031,prev.z+.026,k<0?silver:pearl,.938,.031,p.z+.026);
   prev=p;
   if(i%12||i===n*12)continue;
   const tie=ahead(p,cross,k*.079);
   strip(dye,ahead(tie,angle,-.121),ahead(tie,angle,.106),.114,p.z,ink,.95,.076);
   strip(trace,ahead(tie,angle,-.094),ahead(tie,angle,.073),.079,p.z+.019,pearl,.88,.051);
   const notch=ahead(lerp(start,end,i/(n*12)),cross,k*cut);
   strip(trace,notch,ahead(notch,cross,-k*.164),.054,.088,silver,.821,.016);
  }
 }
}

export function recoilSluice(s,tools){
 if(!atSluice(s)||tools.reduced)return;
 for(const f of s.fx){
  if(!f.sluiceCord||f.t>=.358)continue;
  const {start,end}=f.sluiceCord,u=clamp(f.t/.358),tail=1-(1-u)**2;
  for(const [k,eye]of [[1,start],[-1,end]]){
   const angle=direction(eye,f),cross=angle+PI/2,d=dist(eye,f);
   if(d<.371)continue;
   for(const side of [-1,1]){
    const point=v=>{
     const p=ahead(eye,angle,d*v*(1-tail)*.948);
     const q=ahead(p,cross,(side*.11+k*.437*Math.sin(v*PI*2+u*PI))*v);
     return {...q,z:.306+(k>0?1-v:0)+v*(.463*4*u*(1-u)+side*.17)};
    };
    let prev=point(0);
    for(let i=1;i<=12;i++){
     const p=point(i/12);
     strip(tools.trace,prev,p,.037,prev.z,side<0?silver:pearl,.9*(1-u),.033,p.z);
     prev=p;
    }
   }
  }
 }
}

// The fish points one rigid needle. There are no loops to sever.
// Its shaft, head and outline all stop at the real occluding post.
function setNeedle(a,tip,lane,tools){
 const {o,outline,tip:end}=lane,{trace,dye}=tools;
 const live=a.stage==='live',ready=a.cue||live,tint=ready?pearl:torch;
 const len=dist(o,end);
 if(len<.094)return;
 const near=lerp(o,end,Math.min(.64,.543/len));
 const base=lerp(o,end,Math.max(.71,1-.971/len));
 const rise=live?.144:.344;
 field(tools,o,outline,tint,a.locked?.815:.389,umber,a.locked?.286:.135);
 strip(dye,near,base,.093,rise,ink,.94);
 strip(trace,near,base,.039,rise+.024,tint,ready?.962:.692);
 strip(dye,base,end,.321,rise,ink,.96,.006);
 strip(trace,base,end,.239,rise+.022,tint,.85,.002);
 const count=Math.max(1,Math.floor(len/2.683));
 for(let i=0;i<count;i++)for(const k of [-1,1]){
  const spine=lerp(near,base,(i+.694)/count);
  const barb=ahead(spine,a.a+PI-k*.794,Math.min(.733,len*.23));
  strip(dye,spine,barb,.132,rise,ink,.93,.031);
  strip(trace,spine,barb,.099,rise+.025,tint,ready?.937:.778,.009);
 }
 if(tip&&dist(tip,near)<2.6){
  strip(trace,tip,near,.041,tip.z,tint,.73,.026,rise);
 }
}

export function weaveSluice(s,h,tools){
 if(!atSluice(s))return false;
 const {a,e,tip}=h;
 if(e.model==='Brolly'&&a.id==='crossing'){
  const q=cordAtSluice(s,a);
  if(q)layCord(a,q,tools);
  return true;
 }
 if(e.model==='Koi'&&a.id==='spindle'){
  const q=fishAtSluice(s,a);
  if(q)setNeedle(a,tip,q,tools);
  return true;
 }
 return false;
}

// Locked reach is one solid wash, never five isolated rays. One or
// two broad ribs identify the return hand even without colour or audio.
export function palmsAtGate(s,e,a,accents,tools){
 if(!atSluice(s)||e.model!=='Twins')return false;
 const dark=a.id==='floodgate',live=a.stage==='live',q=palmAtSluice(s,a);
 const {trace,dye,glow,reduced}=tools;
 if(!a.contact){
  for(const p of accents){
   if(dark||a.cue)glow(p,p.z,.256,dark?torch:pearl,.724);
  }
 }
 if(q){
  const {o,outline}=q,tint=dark?torch:pearl;
  field(tools,o,outline,tint,live||a.cue?.936:.637,dark?umber:ink,live?.513:dark?.341:.189);
  const side=a.id==='twinLeft'?1:-1;
  const hands=dark?[-1,1]:[side];
  for(const k of hands){
   // The two pressure ridges build inside the real shape. Each uses
   // an already clipped vertex rather than a presumed full reach.
   const ray=a.a+k*(dark?.432:.74);
   const angle=p=>Math.cos(direction(o,p)-ray);
   const target=outline.reduce((x,y)=>angle(x)>angle(y)?x:y);
   if(dist(o,target)<1.6)continue;
   const begin=lerp(o,target,.179),end=lerp(o,target,.961);
   if(dark){
    const close=live||reduced?1:clamp(1-a.left/a.lock);
    strip(dye,begin,end,.141,.077,ink,.448,.009);
    for(let i=0;i<6;i++){
     const p=lerp(begin,end,i/6),q=lerp(begin,end,(i+.812)/6);
     const u=.217+.115*Math.sin(i*2.43);
     const b=ahead(q,ray+k*.941,u);
     strip(dye,p,b,.117,.078,ink,.571,.028);
     strip(trace,q,b,.043,.095,tint,.168+.611*close,.018);
    }
    strip(trace,begin,lerp(begin,end,.25+.75*close),.049,.092,tint,.69,.014);
   }else{
    const count=a.id==='twinRight'?2:1;
    for(let i=0;i<count;i++){
     const p=lerp(begin,end,.72+i*.154),axis=ray+PI/2;
     rail(tools,ahead(p,axis,-.418),ahead(p,axis,.418),tint,a.cue?1:.663,.071);
    }
   }
  }
 }
 if(dark&&live){
  // The two knuckles skid along their own separate bearings. After
  // contact the warm rim disappears, the short dents stay unlit.
  const grip=clamp(a.live/.137);
  for(const p of accents){
   const heel=ahead(p,a.a,-.217-.74*grip);
   strip(dye,heel,p,.183,.087,ink,.729,.379);
   if(!reduced)for(const k of [-1,1]){
    const a0=a.a+k*.893,h=.081+.291*4*grip*(1-grip);
    const i=ahead(p,a0,.17+.413*grip);
    strip(dye,i,ahead(i,a0,.208),.089,h,silt,.868,.038,h+.067);
   }
  }
 }
 return true;
}

const sentryMoves=['twinLeft','twinRight','floodgate'];
// Old saved effects do not carry an enemy id. A one-actor wave and the
// exact paired dimensions identify each of the three hand strikes.
export function sentryStrike(s,f){
 if(!atSluice(s)||!f.enemy||f.kind!=='cut')return null;
 const wave=s.fight.waves?.[s.fight.index];
 if(wave?.length!==1||wave[0]!=='Twins'||!s.enemies.some(e=>e.model==='Twins'))return null;
 return sentryMoves.find(key=>patterns[key].spread===f.spread&&patterns[key].reach===f.r)||null;
}

// No sword at the far rim of a falling palm. Knock two short furrows
// into the slip, with a low fan of clay from each planted knuckle.
export function palmImpact(s,f,id,{trace,dye,reduced}){
 const u=clamp(f.t/f.time),fade=1-u;
 if(!fade)return;
 if(id!=='floodgate'){
  const k=id==='twinLeft'?1:-1;
  const drag=reduced?.241:.144+.136*fade;
  const t=reduced?.817:1-.684*fade**3;
  const at=(v,i)=>ahead(f,f.a+k*(1.12-v*2.077),2.092+.446*v-.201*i);
  // A short wake trails the actual active hand. The second stroke
  // has two ridges and returns along the other shoulder.
  for(let i=0;i<(k<0?2:1);i++){
   for(let j=0;j<11;j++){
    const p=at(t-drag*(1-j/11),i),q=at(t-drag*(1-(j+1)/11),i);
    if(!onScreenLine(s,f,p)||!onScreenLine(s,f,q))continue;
    const z=.94+.286*t-.086*i;
    strip(trace,p,q,.016+.004*j,z,i?pearl:torch,(j+1)/12*.784*fade);
   }
  }
  return;
 }
 for(const k of [-1,1]){
  const wrist=ahead(ahead(f,f.a,1.05),f.a+k*PI/2,.611);
  const t=reduced?1:1-(1-u)**3;
  for(let j=0;j<5;j++){
   const theta=f.a+k*(.036+.134*j);
   const heel=ahead(wrist,theta,.029*j);
   const length=.55+(2.18-.711*Math.abs(j-2))*t;
   const end=ahead(wrist,theta,length);
   if(!onScreenLine(s,f,end))continue;
   strip(dye,heel,end,.181,.078,ink,.78*fade,.016);
   strip(trace,heel,end,.057,.088,torch,.85*fade,.008);
   if(reduced)continue;
   const chip=ahead(wrist,theta,length*(.223+.657*u));
   const h=.086+.5*(18+j*4)*f.time*f.time*u*fade;
   const tail=ahead(chip,theta+.172*k,.114+.076*(j%2));
   strip(dye,chip,tail,.096,h,silt,fade,.013,h+.083*fade);
   strip(trace,chip,tail,.031,h+.011,pearl,.72*fade,.003,h+.098*fade);
  }
 }
}
