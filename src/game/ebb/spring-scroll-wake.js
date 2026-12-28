import {scrollAt,scrollBed} from './spring-scroll-terrain.js';
import {scrollBrush} from './spring-scroll-wake-brush.js';
import {scrollSupports} from './spring-scroll-wake-step.js';
import {sealTime} from './spring-scroll-space.js';
import {springDistance} from './spring-lens.js';
import {scrollInk} from './spring-scroll-wake-ink.js';
import {passWake} from './spring-scroll-wake-pass.js';
import {mountPassSwifts} from './spring-scroll-wake-swifts.js';
import {mountPassOffer} from './spring-scroll-wake-offer.js';

const {PI,cos,sin,atan2,hypot,min,max,abs}=Math;
const sat=x=>max(0,min(1,x));
function ease(a,b,x){
 const k=sat((x-a)/(b-a));
 return k*k*(3-2*k);
}
const fold=[0x293d3b,0x32544e,0xf5d693,0xfff0cd];
const silk=[0x284945,0x53857a,0xfff4d3,0xd5f0d5];
const pool=[0x1c4444,0x509086,0xbce5d3,0xe6e1b4];
const shade=[0x2a4c45,0x1a4948,0x477970,0x97bead];
const sides=[-1,1];
// The old water stain remains on the saddle. Query the actual opening
// for both steps and bearings after the two banks have been pressed.
const ground=(q,x,z)=>q.state?.pass?.sides===3?scrollAt(q.state,x,z):scrollBed(q.seed,x,z);

// Find where the projected bearing clears the ears and the movement
// arrow. The ordinary camera is orthographic. With the lowered lens the
// clip divisor changes along the ray and the visitor sits below centre.
function margin(level,q,p,f,dx,dz){
 const h=f.h||13.88,phi=f.phi??.579,a=f.theta||0,up=cos(phi),down=sin(phi);
 const k=f.vista&&f.h?f.vista/springDistance(f):0;
 const x=p.x-(f.x??p.x),z=p.y-(f.z??p.y),floor=p.floor||0,y=floor-(f.y??floor);
 const lateral=x*cos(a)-z*sin(a),depth=x*sin(a)+z*cos(a);
 const across=dx*cos(a)-dz*sin(a),along=dx*sin(a)+dz*cos(a);
 const w=1-k*(up*depth+down*y),slope=k*up*along,vertical=up*y-down*depth;
 const side=lateral/w,toward=across+side*slope;
 const edge=side+Math.sign(toward)*max(1.7/w,h*.107);
 const xExit=abs(toward)<.001?Infinity:(edge*w-lateral)/(across+edge*slope);
 const head=(vertical+2.16*up)/(w-2.16*k*down);
 const rising=vertical*slope/w-down*along>0;
 const limit=rising?head+.041*h:vertical/w-max(1.41/w,h*.101);
 const step=limit*slope-down*along;
 let yExit=(limit*w-vertical)/step;
 if(yExit>0&&yExit<xExit&&yExit<16){
  const delta=level(q.x+dx*yExit,q.z+dz*yExit)-floor;
  yExit-=min(0,delta*(up+k*down*limit)/step);
 }
 const start=max(1.55,min(16,xExit>0?xExit:Infinity,yExit>0?yExit:Infinity));
 // On the way home the lens can look almost directly away from the
 // cue. Keep the tip above the caption, or use the split near mark.
 const bottom=-.331*h;
 const stop=rising?Infinity:(bottom*w-vertical)/(bottom*slope-down*along);
 return {start,stop:max(.01,stop)};
}

// V. The fold leads, then two threads return towards the visitor with
// the answer 0.24 seconds later. They part without crossing the crease.
function guide({pen,pull,level},q,age,quiet,p,f){
 const {cue}=q;
 if(!cue||age<0||age>=2.67)return;
 const dx=cue.x-q.x,dz=cue.z-q.z,d=hypot(dx,dz);
 const fade=1-ease(1.82,2.67,age);
 const dry=cue.kind==='reverse'||cue.kind==='shelter'||cue.kind==='bough'||cue.kind==='echo';
 const a=atan2(dz,dx);
 const low=1-ease(.22,.58,f.phi??.579);
 const scale=min(1.6,max(1,(f.h||13.88)/13.88));
 const {start:gap,stop}=margin(level,q,p,f,cos(a),sin(a));
 let reach=min(d,stop,gap+min(5.4,(2.95+1.45*low)*scale));
 // This is a bearing. Stop before a solid bank instead of implying that
 // the visitor can walk right through a crag to reach the cue.
 for(let r=.92;r<reach+.22;r+=.41){
  if(ground(q,q.x+cos(a)*r,q.z+sin(a)*r).clearance<.29){
   reach=max(.8,r-.27);break;
  }
 }
 if(reach<gap+.53){
  // A close answer folds up on either side of the feet. Never point
  // east merely because both components of the bearing have become zero.
  const here=d<.94&&!cue.detour;
  pen(q.x,q.z,here?-PI/2:a);
  for(const side of sides){
   pull(-.56,1.25*side,.71,(here?1.22:.9)*side,.123,.21*side,fold,.92*fade);
   if(!here)pull(.37,1.29*side,.71,.89*side,.084,0,silk,.97*fade);
  }
  return;
 }
 const length=reach-gap,wide=min(scale+.16*low,length*.67);
 const head=reach-(quiet?0:.14*length*(1-ease(0,.24,age)));
 const crease=min(length*.57,(1.44+.66*low)*scale);
 pen(q.x,q.z,a);
 pull(head-crease,-.68*wide,head,0,.214*wide,dry?0:-.087,fold,fade,.094);
 pull(head-.78*crease,.47*wide,head,0,.177*wide,dry?0:.058,silk,fade,.064);
 pull(head-.82*crease,-.14*wide,head-.06*crease,0,.104*wide,.021,shade,.89*fade);
 if(age<.24||length<1.48)return;
 const alpha=fade*(quiet?1:.36+.64*ease(.24,.46,age));
 const tail=gap+(quiet?0:.37*length*(1-ease(.24,.82,age)));
 if(dry){
  pull(head-.66*crease,-.25*wide,tail,-.42*wide,.118*wide,0,fold,.97*alpha,.06);
  pull(head-.78*crease,.28*wide,tail+.16,.17*wide,.079*wide,0,silk,.86*alpha);
 }else{
  pull(head-.71*crease,-.28*wide,tail,-.54*wide,.116*wide,.163*wide,silk,.94*alpha);
  pull(head-.58*crease,.19*wide,tail+.28,.34*wide,.094*wide,-.111*wide,pool,.9*alpha);
 }
}

// The path retained on the paper samples distance. Only a planted paw
// parts the water, independently of the audio mixer or the display rate.
function step({pen,pull},q,x,z,a,t,detail,tracked){
 const bed=ground(q,x,z);
 if(bed.clearance<0||tracked&&bed.water>.22)return;
 const wet=ease(.22,.47,bed.water),u=1-(1-t)**2;
 const opacity=(1-ease(.34,1,t))*(.41+.56*wet);
 const width=.19+.28*wet+u*(.23+.16*wet);
 pen(x,z,a);
 for(const side of sides){
  const w=width*(side<0?1:.86);
  pull(.13,.201*side,-.16-.34*u,side*w,.064+.061*wet,-side*.137*wet,
   wet>.49?silk:fold,opacity,.071*wet);
  if(detail&&wet>.2)pull(-.177,.37*side,-.47-.51*u,side*w*.78,.063,
   -side*.141,pool,.87*opacity*wet);
 }
}
function footsteps(brush,s,q,detail,blocked,tracked){
 const effects=s.fx;
 if(!effects)return;
 for(let i=effects.length-1,n=0;i>=0&&n<2;i--){
  const fx=effects[i];
  if(fx.kind!=='dust'||fx.tone!=='ash'||fx.paw||!(fx.t>=0&&fx.t<fx.time))continue;
  const dx=fx.x-s.p.x,dz=fx.y-s.p.y;
  if(hypot(dx,dz)>3||s.now-fx.t<q.entry||s.now-fx.t<=blocked)continue;
  step(brush,q,q.x+dx,q.z+dz,fx.a,fx.t/fx.time,detail&&n===0,tracked);
  n++;
 }
}

// A completed clue answers only once. In particular, meeting the same
// motif on another page must not replay it. Bit 4 is set by the director
// only after reaching dry paper from water in the crossing.
const storyBits={reverse:1,shelter:2,ford:4,bough:8};
function contact(q,bits,now){
 if(bits&16){
  const from=q.trail.at(-2);
  const a=from?atan2(from.z-q.z,from.x-q.x):0;
  return {x:q.x,z:q.z,a,wet:true,t:now};
 }
 for(const p of q.nodes){
  const bit=p.kind==='echo'?1<<(5+p.motif):storyBits[p.kind];
  if(!p.done||!(bits&bit))continue;
  const distance=hypot(p.x-q.x,p.z-q.z);
  if(distance>4)continue;
  const wet=p.kind==='ford'&&!!(q.marks&16);
  const next=wet&&q.nodes.find(n=>n.kind==='bough');
  // Under a centred paw the round trip through the engine origin can
  // leave a signed fraction of a millimetre. Keep the crease steady.
  const a=next?atan2(next.z-p.z,next.x-p.x):distance<.12?0:atan2(p.z-q.z,p.x-q.x);
  return {x:p.x,z:p.z,a,wet,t:now};
 }
}
function answer({pen,pull},event,now,quiet){
 const age=now-event.t,off=quiet?.32:.39*ease(0,.77,age);
 const k=1-ease(.45,1.21,age);
 pen(event.x,event.z,event.a);
 if(event.wet){
  for(const side of sides){
   const v=(.32+off)*side;
   pull(-.73,v,.86,v*.79,.104,side*.37,silk,k*.87);
   pull(-.57,v*1.25,.44,v*1.37,.058,side*.36,shade,k*.79);
  }
 }else{
  pull(-.63,-.29-off,.39,-.51-off,.124,.051,fold,k*.91,.059);
  pull(.36,-.5-off,.62,-.18-off,.077,.013,silk,k*.84);
 }
}

// The little boat can wait on a dry page. Only the invitation and the
// departing letter leave a wake. The latter begins as two short slivers
// beside the ink pad, then opens into the river underneath the hull.
function seal({pen,pull},u,quiet){
 if(u<.48||u>=1.24)return;
 if(u<.75){
  const a=1-ease(.57,.75,u),w=quiet?.056:.082*ease(.48,.67,u);
  pen(.43,-48.53,0,.308);
  pull(-.21,-.096-w,.15,-.134-w,.058,-.049,fold,a,.036);
  pull(-.166,.17+w,.114,.117+w,.049,.038,silk,a*.93,.018);
 }
 if(u<.64)return;
 const k=1-ease(.82,1.24,u),away=quiet?.56:ease(.64,1.08,u);
 pen(0,-48,-PI/2);
 for(const side of sides){
  const near=side<0?.62:.53,wide=side*(near+.44*away),reach=1.27+1.16*away;
  pull(.28,side*near,reach,wide,.127,.18*side,silk,k*.93,.037);
  pull(.23,side*near,-.87-.66*away,wide*.91,.081,-.135*side,pool,k*.84);
 }
}

function wake({pen,pull},motion,q,now,dt,glide,quiet,detail){
 const b=q.boat;
 if(!b?.visible){motion.seen=false;return;}
 const sending=glide>=0;
 if(!motion.seen||dt>.38)motion.speed=0;
 else if(dt>0){
  const step=hypot(b.x-motion.x,b.z-motion.z);
  const speed=sat(step/(dt*6.3));
  motion.speed=step>5?0:motion.speed+(speed-motion.speed)*(1-Math.exp(-dt*9));
 }
 motion.seen=true;motion.x=b.x;motion.z=b.z;
 if(q.won&&!sending)return;
 const d=hypot(q.x-b.x,q.z-b.z);
 const alpha=(1-ease(17,28,d))*(sending?1-ease(2.64,3.55,glide):1);
 if(alpha<.01)return;
 const run=sending?ease(0,1.34,glide):motion.speed;
 const power=quiet?(sending?.53:.11):run;
 const length=.83+power*2.43,span=.41+.51*power;
 const bend=quiet?0:power*.09*sin(now*2.07);
 const opacity=alpha*(.47+.32*power);
 // Match LetterKeel's stern. Its local bow is -Z and heading is atan2(dz,dx).
 pen(b.x-1.275*cos(b.a),b.z-1.275*sin(b.a),b.a);
 for(const side of sides){
  const l=length*(side<0?.77:1.04);
  pull(0,side*.079,-l,side*span,.094+.019*power,-.072*side+bend,
   side<0?pool:silk,opacity);
  if(detail&&power>.12)pull(-.47*l,side*span*.43,-1.14*l,side*span*.78,
   .073,-.066*side+bend,side<0?shade:pool,alpha*.56*power);
 }
}

export function mountScrollWake({group,light}){
 const brush=scrollBrush(group,light),motion={seen:false},supports=scrollSupports();
 const swifts=mountPassSwifts({group,light});
 const offer=mountPassOffer({group,light});
 let entry,seed,last=-Infinity,x,z,marks,event,blocked=-Infinity,ink;
 return function draw(s,t,f){
  swifts(s,t,f);
  offer.hide();
  const q=f.scroll,now=s.now??t;
  if(s.spring&&q?.combat&&s.id==='Landscape'&&!s.death&&!s.cut&&!f.atlas&&!f.wardrobe){
   ink??=scrollInk(group,light);
   ink.draw(s,f);
  }else ink?.hide();
  if(!s.spring||!q||q.combat||s.fight||s.death||s.cut||f.atlas||f.wardrobe){
   if(q&&(s.fight||q.combat||s.death||s.cut))blocked=now;
   last=-Infinity;supports.clear(q?now:-Infinity);brush.hide();return;
  }
  const quiet=!!f.reduced,detail=!quiet&&f.quality!==0,dt=now-last;
  const fresh=q.entry!==entry||q.seed!==seed||dt<0;
  if(fresh)blocked=-Infinity;
  if(fresh||dt>.65||hypot(q.x-x,q.z-z)>9){
   motion.seen=false;event=null;
  }else if(q.marks&~marks)event=contact(q,q.marks&~marks,now);
  entry=q.entry;seed=q.seed;marks=q.marks;x=q.x;z=q.z;last=now;
  brush.begin(q);
  const age=q.sign>=0?now-q.sign:-1,u=age/sealTime+1e-9;
  if(u>=0&&u<1.24)seal(brush,u,quiet);
  // A letter collected later can sail at once. Its sender can already
  // walk and ask for the way home while the wake is still on the page.
  if(u>=0&&u<1&&!q.cue||offer.draw(brush,s,f,now)){
   event=null;blocked=now;supports.clear(now);
  }else{
   const dodge=s.p.dodge;
   // Once a fold answers, its old bearing would point at the next bank.
   // A deliberate second call still takes priority over the short wake.
   const asking=!dodge&&q.cue&&q.ask>=0&&q.ask>=entry&&q.ask>blocked&&now-q.ask<2.67&&
    !(q.pass?.halfAt>q.ask||q.pass?.openAt>q.ask||q.pass?.crossAt>q.ask);
   if(asking)guide(brush,q,now-q.ask,quiet,s.p,f);
   // The offered quill has already opened the ripples to both walls.
   // Keep the ordinary two-print response and the far-side paw intact.
   const folding=!asking&&(!q.pass?.offer||q.pass.crossed)&&passWake(brush,q,now,quiet);
   if(event&&now-event.t<1.21)answer(brush,event,now,quiet);
   if(!quiet&&!dodge&&!folding){
    const tracked=supports.draw(brush,s,q,detail,blocked);
    footsteps(brush,s,q,detail,blocked,tracked);
   }else supports.clear(now);
  }
  wake(brush,motion,q,now,dt,(u-.82)*sealTime,quiet,detail);
  brush.flush();
 };
}
