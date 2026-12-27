import {makePlume} from './spring-scroll-wake-plume.js';

const {PI,sin,cos,atan2,min,max,hypot}=Math;
const blend=(a,b,t)=>a+(b-a)*t;
const clamp=t=>min(1,max(0,t));
function ease(a,b,t){
 const u=clamp((t-a)/(b-a));
 return u*u*(3-2*u);
}
const dark=[0x142433,0x142737,0x1c3947,0x335364];
const white=[0x285761,0x72a399,0xf1f7e4,0xb3d9cd];
const gold=[0x534633,0xd09d57,0xffedb1,0xb9d7c7];

// Light reaches the lip of the actual roost, not the apparent height of
// a screen-space bird. Bend out around the face before climbing to the toes.
function send(air,f,p,lamp,side,age){
 const lip=p.perch;
 const x=lip.x-p.x+side*p.nx*.52,z=lip.z-p.z+side*p.nz*.52;
 function beam(v,t){
  // Come round the outside of the raised paw before turning to the
  // ledge. A straight climb runs across the ears on the east bank.
  const arc=4*t*(1-t),curl=side*arc*(1.33+.53*t+3.15*(1-t)**2);
  const bend=arc*(side*Math.sign(p.ux*p.nx)*1.08*(1-t)-.38);
  v.x=blend(lamp.x,x,t)+curl*p.nx+bend*p.ux;
  v.z=blend(lamp.z,z,t)+curl*p.nz+bend*p.uz;
  v.y=blend(lamp.y,lip.y+.091,t)+arc*(.85+1.56*t);
  v.follow=1-t;
 }
 const still=f.reduced;
 const fade=ease(.38,.51,age)*(1-ease(.83,1.065,age));
 air.stroke(f,beam,still?0:ease(.688,1.076,age),still?1:ease(.38,.837,age),.189,fade);
}

// The feather changes direction twice, rolls with the crosswind and
// levels out over its mark. Cut the fall at the *accepted* catch time.
// An early catch therefore doesn't snap a wingtip down to the paper.
function fall(p,o,side,age,still){
 const lip=p.perch,t=clamp((age-.85)/.9),out=sin(PI*t);
 const sway=still?0:out*sin(2.37*PI*t+.52),rest=max(0,age-1.75);
 const float=still?0:sin(rest*2.36),wind=still?0:sin(rest*1.43);
 const lift=still?.03:.134*sway;
 const u=(o.tx-lip.x)*p.ux+(o.tz-lip.z)*p.uz;
 const v=(o.tx-lip.x)*p.nx+(o.tz-lip.z)*p.nz;
 const du=-u*(1-ease(0,.91,t))+.827*sway+.076*wind;
 const dv=(.61*side-v)*(1-ease(-.008,.77,t))+side*(.52*out*out+.033*float);
 const y=blend(lip.y+1.63,o.y+.193,ease(.104,.914,t))+lift+.034*float;
 const yaw=atan2(p.uz,p.ux)+(u<0?PI:0)+side*(.29+.113*wind+
   (still?0:2*PI*(ease(-.04,1,t)-1)+.69*sway));
 // The trailing vane dips into the wind as it turns south. Holding a
 // constant nose-up pitch would turn the long feather into a dot.
 const pitch=.156+.075*float+(still?0:out*(.03+.24*cos(PI*2.66*t)-.95*sin(yaw)));
 const roll=side*(.244+.093*wind+(still?0:out*(1.21*sin(PI*3*t)-.47)));
 return {x:o.tx-p.x+du*p.ux+dv*p.nx,y,z:o.tz-p.z+du*p.uz+dv*p.nz,
  yaw,pitch,roll,flex:.082+.41*sway-.069*wind};
}

// The broken reflections and the two outgoing wakes use the same paper
// triangles as walking. A missed feather waits without repeatedly splashing.
function water(brush,p,o,feather,age,caught,still){
 const touch=ease(1.4,1.62,age);
 if(!touch)return;
 const taken=caught>=0;
 const focus=touch*(1-ease(0,.31,caught));
 const contact=1-ease(.19,.81,feather.y-o.y);
 const {pen,pull}=brush;
 if(focus>.005){
  pen(p.x+feather.x,p.z+feather.z,feather.yaw,.043);
  pull(-.63,.034,.674,.097,.24,-.063,dark,focus*(.24+.61*contact));
  pull(-.41,-.022,.56,-.026,.064,-.037,gold,focus*.67*contact);
 }
 pen(o.tx,o.tz,atan2(p.uz,p.ux),.052);
 const impact=still?.8:ease(1.46,2.34,age);
 const ripple=touch*(1-ease(1.89,2.74,age))*(1-ease(0,.27,caught));
 for(const side of [-1,1]){
  const w=.79+.194*impact;
  pull(-w,.091*side,w,.087*side,.069,side*(.41+.152*impact),white,focus*.91);
  if(ripple>.005&&!still)
   pull(-w*1.16,.031*side,w*1.28,.163*side,.063,side*(.48+.442*impact),gold,ripple*.83);
  if(!taken)continue;
  const sweep=still?.72:1-(1-clamp(caught/.91))**2;
  const outer=side*(.55+sweep*2.82);
  const bow=side*(.23+.19*sweep),opacity=ease(0,.143,caught)*(1-ease(.48,1.12,caught));
  pull(outer*.56,-.94,outer,.97,.147,bow,white,opacity,.093);
  pull(outer*.53,-.83,outer*.94,.67,.079,bow*.86,gold,opacity*.85);
 }
}

// The quill comes to rest on the lamp for a beat. Its shaft becomes
// the nib of a single ascending stroke, aimed into the actual crease.
function returnStroke(air,f,p,o,side,lamp,caught){
 const top=max(o.y+3.06,p.perch.y+.61);
 function seam(v,t){
  const swing=sin(t*PI),lift=t*t;
  const u=.34*swing*sin(4.13*t),n=side*(p.r*.59*t+(.82+2.42*(1-t)**2)*swing);
  v.follow=(1-t)**2;
  v.x=v.follow*lamp.x+p.nx*n+p.ux*u;
  v.z=v.follow*lamp.z+p.nz*n+p.uz*u;
  v.y=blend(lamp.y,top,.71*t+.29*lift)+.37*swing;
 }
 const still=f.reduced;
 const alpha=ease(.166,.294,caught)*(1-ease(.612,1.12,caught));
 air.stroke(f,seam,still?0:ease(.489,1.09,caught),still?1:ease(.166,.707,caught),.282,alpha);
}

export function mountPassOffer({group,light}){
 let air;
 function draw(brush,s,f,now){
  const q=f.scroll,p=q.pass,o=p?.offer;
  if(!o||!p.perch||q.signing||p.crossed||s.id!=='Landscape'||!(o.at>=q.entry)||
     hypot(p.x-q.x,p.z-q.z)>15)return false;
  const age=now-o.at,caught=o.caughtAt>=o.at?now-o.caughtAt:-1;
  if(age<0||caught>=1.12)return false;
  if(age<.38)return true;
  air??=makePlume(group,light);
  const side=o.side===1?1:-1;
  const lamp={x:q.x-p.x,y:(s.p.floor||0)+1.37,z:q.z-p.z};
  air.begin(s,q,lamp);
  if(age<1.065)send(air,f,p,lamp,side,age);
  if(age>=.85){
   const feather=fall(p,o,side,caught<0?age:o.caughtAt-o.at,f.reduced);
   water(brush,p,o,feather,age,caught,f.reduced);
   if(caught>.166)returnStroke(air,f,p,o,side,lamp,caught);
   if(caught<.395){
    const w=f.reduced?0:ease(0,.179,caught);
    const fade=ease(.85,.953,age)*(1-ease(.252,.395,caught));
    const scale=(.65+.35*ease(.85,1.022,age))*(1-.76*ease(.17,.395,caught));
    const {x,y,z,yaw,pitch,roll,flex}=feather;
    // Rest the cut end on the wick. The vane remains outside the bowl
    // throughout the handoff, then dissolves into the upward stroke.
    const turn=atan2(side*p.nz,side*p.nx)-yaw;
    const a=yaw+w*atan2(sin(turn),cos(turn)),b=blend(pitch,1.07,w);
    const reach=.69*w*scale;
    air.feather(blend(x,lamp.x,w)+reach*cos(b)*cos(a),
     blend(y,lamp.y,w)+reach*sin(b),blend(z,lamp.z,w)+reach*cos(b)*sin(a),
     a,b,roll,flex,scale,fade,w,y<o.y+1.03&&w<.8?brush.level:null);
   }
  }
  air.flush();
  return true;
 }
 return {draw,hide(){air?.hide();}};
}
