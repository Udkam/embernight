import {Vector4} from '../../vendor/three.min.js';
import {rootReady} from './nursery-way.js';

const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};

// One shared anchor for the shallow garden pool and the deeper estuary.
// It belongs to this view only. Replays and checkpoints carry no effect state.
export function springWater(bank){
  const homeBloom={value:new Vector4(0,0,0,0)};
  const {bankOpen,bankSize,bankInk}=bank;
  let since=null,last=0,owner=null;
  function update(s,view,ear){
    const {p,now}=s,value=homeBloom.value;
    // The inspection preview substitutes a temporary actor and a local clock.
    if(view.wardrobe||view.home){value.z=0;return;}
    const won=rootReady(s);
    const active=won&&!s.death&&!s.ending&&!s.cut&&!s.fight&&s.run;
    if(!won||s!==owner||now<last)since=null;
    owner=s;last=now;
    if(won)since??=now;
    if(!active||!ear||p.x<202||p.x>292||p.y< -162||p.y> -68){
      value.z=0;return;
    }
    // Project from the chipped rim. Behind a solid bridge the mark slips
    // sideways onto open water. No colour is painted on timber or dry rock.
    const slow=view.reduced,age=now-since;
    let gain=slow?1:ease(age/.35);
    const pond=ease((-p.y-125)/5)*ease((p.x-247)/5);
    const offset=slow?0:.079*Math.sin(age*2.36);
    const depth=Math.min(3.34,(ear.y+.13)/Math.max(.51,Math.tan(view.phi)));
    const u=ear.x+.22+depth*Math.sin(view.theta),v=ear.z+depth*Math.cos(view.theta);
    const dx=u-264,dz=v+141.2;
    const radius=Math.hypot((dx-.35*dz)/6.7,dz/7.05);
    const shrink=1/Math.max(1,radius);
    const x=264+dx*shrink,z=-141.2+dz*shrink;
    gain*=1-pond*ease((Math.hypot(x-u,z-v)-5.8)/3);
    value.set((1-pond)*(p.x-1.56+.46*(ear.x-p.x))+pond*x+offset,
      (1-pond)*(p.y+2.45+.32*(ear.z-p.y))+pond*z,gain,slow?0:age);
  }
  return {homeBloom,pondUniforms:{homeBloom,bankOpen,bankSize,bankInk},update};
}

// Five overlapping petals inked directly into the existing water passes.
// Keep the flower and broken ripple even when the reflection FBO is off.
export const petalInk=`
 uniform vec4 homeBloom;
 vec3 homeFlower(vec3 c,vec2 point,float wet){
   vec2 d=point-homeBloom.xy;
   float strength=homeBloom.z*wet;
   if(strength<.001||dot(d,d)>1.79)return c;
   float t=homeBloom.w;
   d.x+=.028*sin(17.*d.y+1.91*t)+.011*sin(37.*d.y-2.3*t);
   d.y*=.85;
   float r=length(d);
   float a=atan(d.y,d.x+.00001)+.1*sin(t*.873);
   float seam=abs(fract(a*.7957747+.5)-.5)*1.256637;
   vec2 leaf=vec2(cos(seam),sin(seam))*r;
   float edge=length((leaf-vec2(.251,0.))*vec2(.882,1.14))-.218;
   edge+=.037*(1.-smoothstep(0.,.079,seam))*smoothstep(.34,.5,r);
   float swell=.761+.204*fract(.326*t);
   float ring=(1.-smoothstep(.008,.039,abs(r-swell)))*(.53+.47*sin(3.*a+1.11*t));
   float stroke=(1.-smoothstep(.005,.03,abs(r-.612)))*smoothstep(.19,.9,cos(2.*a+t));
   float halo=exp(-3.82*r*r);
   vec3 wash=c*(1.-.63*halo)+vec3(.152,.064,.11)*halo;
   wash+=vec3(.423,.622,.588)*(.78*stroke+ring*(1.-fract(.326*t)));
   wash=mix(wash,vec3(.184,.102,.143),1.-smoothstep(.008,.062,edge));
   vec3 ivory=mix(vec3(1.,.462,.367),vec3(1.12,1.04,.903),smoothstep(.088,.374,r));
   ivory+=.053*cos(25.*a)*smoothstep(.134,.361,r);
   wash=mix(wash,ivory,1.-smoothstep(-.022,.017,edge));
   float veins=pow(max(0.,cos(10.*a)),6.)*(1.-smoothstep(.125,.217,r));
   wash=mix(wash,vec3(.724,.248,.058),max(veins,1.-smoothstep(.074,.108,r)));
   wash=mix(wash,vec3(1.28,.952,.267),1.-smoothstep(.032,.084,r));
   return mix(c,wash,strength);
 }`;

export const pondInk=petalInk+`
 uniform sampler2D bankInk;
 uniform vec2 bankSize;
 uniform float bankOpen;
 vec3 pondReflection(vec3 c,vec2 pt,float wet,vec2 foot,float t){
   if(wet<.001)return c;
   vec2 diff=pt-foot;
   if(bankOpen>.75&&dot(diff,diff)<25.){
     vec2 warp=vec2(sin(18.8*pt.y+1.56*t)+.34*sin(34.*pt.y-1.39*t),.54*cos(26.*pt.y+t));
     vec4 ink=texture2D(bankInk,gl_FragCoord.xy*bankSize+warp*vec2(.003,.004));
     float amount=(1.-smoothstep(3.16,4.93,length(diff)))*wet*ink.a;
     c=mix(c,ink.rgb*vec3(.68,.72,.88)+.14*c,.68*amount);
   }
   return homeFlower(c,pt,wet);
 }`;
