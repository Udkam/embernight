import {pigments,soak} from '../shore-pigment.js';
import {channel} from './mayfly-light.js';
import {gardenSurface} from './garden-slate.js';

// One tidal stain for the ground, all four mouths and the low mud shelf.
// Its pools follow the same bow as the moving reflections. Do not draw a
// lane towards the lifted net until that route actually has a surface.
const shoal=`
 {
  vec2 feet=world.xz-vec2(227.,-91.);
  float r=length(feet);
  float stain=grit(feet*vec2(.486,.787));
  float churn=grit(feet*vec2(1.741,3.168)+stain*.697);
  float silt=grit(feet*vec2(.244,.34)+.37*stain);
  float roughness=(stain-.5)*.756+(churn-.5)*.393;
  float ox=feet.x,oz=feet.y;
  float stepX=ox-.268*oz+.986*cos(.412*oz)+.811;
  float stepY=oz+.246*ox-.756*cos(.42*ox+.31);
  float press=min(abs(stepX)+.11*max(0.,-oz-4.),abs(stepY)+.37*max(0.,-ox-4.));
  float dryLane=1.-smoothstep(1.38,3.837,press+roughness*1.47);
  float sand=1.-smoothstep(.31,1.847,abs(stepY+1.43)+.46*abs(ox-5.97)+roughness);
  float side=oz-1.88-.412*(ox+7.)-.736*sin(.616*ox)-roughness;
  float west=length((feet-vec2(-7.8,1.2))*vec2(.43,.83));
  float reach=clamp((ox-(${channel.left.toFixed(3)}))/${channel.length},0.,1.);
  float run=oz-${channel.z}-${channel.lift}*sin(${channel.angle}*reach)-${channel.grade}*reach;
  float lip=.273+.716*silt+.837*exp(-.137*(ox+5.)*(ox+5.));
  float pool=length(vec2(run,ox-(${channel.left}+reach*${channel.length})))-lip;
  pool=min(pool,west-.78-.17*side);
  pool=min(pool,abs(ox+.482*oz+1.33+sin(oz*.91))+.406*abs(oz+7.33)-.703);
  pool+=roughness*.926;
  float toe=length((feet-vec2(4.672,5.593))*vec2(1.217,.757));
  pool=min(pool,toe-.526+.481*roughness);
  float water=1.-smoothstep(-.057,.035,pool);
  float rim=exp(-16.27*abs(pool-.026))*(.15+.85*churn);
  float wet=(1.-smoothstep(.212,1.913,pool))*.89;
  float tidal=1.-smoothstep(6.261,10.896,r+roughness*1.452-3.34*dryLane);
  float mass=.73+.27*h;
  vec3 mud=mix(vec3(.104,.119,.132),vec3(.304,.231,.173),min(1.,.58*tidal+.44*silt));
  mud+=dryLane*vec3(.098,.102,.069)+sand*vec3(.061,.051,.032);
  mud*=.719+.237*churn+.268*stain;
  mud=rubbed(mud,feet+vec2(.16*oz,.106*ox),false,.733);
  mud*=1.-.247*wet;
  // A Y of worn stone leads to the actual two nursery exits. The old
  // waterline, reflections and lamp inscriptions stay above the paving.
  float rise=abs(ox+1.04-.017*oz+.43*sin(.61*oz));
  float turn=abs(oz+.276*ox+.37*sin(.58*ox));
  float route=min(rise+.69*max(0.,oz-1.89),turn+.91*max(0.,-ox-4.));
  float way=1.-smoothstep(1.03,4.95,route+.84*roughness);
  float yard=1.-smoothstep(1.26,7.64,r+.73*roughness);
  mud=gardenSlates(world.xz,mud,.123+.887*max(way,yard),wet,1.,.983-.297*liveFight);
  vec3 ink=vec3(.043,.092,.126)+vec3(.089,.074,.067)*silt;
  ink+=vec3(.012,.109,.116)*gardenSun;
  float shine=smoothstep(.621,.931,grit(feet*vec2(2.373,14.43)+silt*.78));
  ink+=vec3(.092,.104,.101)*shine*(.213+.787*churn);
  vec3 bed=mix(mud,ink,water)+rim*vec3(.106,.112,.093);
  float pressmark=length((feet-vec2(5.,5.))*vec2(1.12,.96))+.31*roughness;
  bed*=.47+.53*smoothstep(.576,1.041,pressmark);
  bed+=vec3(.077,.061,.023)*exp(-7.79*abs(pressmark-.841))*churn;
  float wash=1.-smoothstep(.6,5.733,length(feet-vec2(-5.,5.)));
  bed+=vec3(.172,.067,.013)*wash*(1.-.773*liveFight);
  bed+=warm*vec3(.393,.189,.035);
  bed=mix(vec3(.029,.061,.078)*(.788+.427*churn),bed,smoothstep(-.877,-.014,world.y));
  vec3 bankColour=mix(vec3(.062,.083,.116),vec3(.124,.143,.123),smoothstep(-.919,-.166,world.y));
  float smear=grit(feet*vec2(3.827,1.126)+.681*stain);
  bankColour*=.618+.749*smear;
  bankColour+=vec3(.038,.058,.058)*exp(-10.77*abs(world.y+1.01+.26*roughness));
  c=mix(c,bankColour,.827*(1.-smoothstep(-.438,-.113,world.y)));
  c=mix(c,bed*mass,1.-smoothstep(11.953,17.691,r+roughness*.938));
 }
`;

export function siltyFloor(m,loaded=false){
 m.uniforms.printGain={value:0};
 m.uniforms.liveFight={value:0};
 if(!loaded){pigments(m);soak();}
 if(m.fragmentShader)m.fragmentShader='uniform float liveFight;\n'+
  gardenSurface(m.fragmentShader).replace('if(wick.w>.001)',shoal+'if(wick.w>.001)');
 return m;
}

export function reedRise(m){
 if(m.fragmentShader)m.fragmentShader=m.fragmentShader.replace('if(wick.w>.001)',`
  {
   vec2 fen=world.xz-vec2(227.,-91.);
   float damp=grit(fen*vec2(.761,2.34)+coarse*.671);
   float tide=smoothstep(-.813,.031,world.y);
   vec3 face=mix(vec3(.071,.107,.127),vec3(.172,.207,.193),tide);
   float sweep=dot(fen,vec2(.835,-.55));
   float stripe=grit(vec2(6.131*sweep,dot(fen,vec2(.66,.68))*1.842));
   float plait=.631+.239*damp+.314*stripe;
   vec3 path=vec3(.303,.248,.173)*plait+warm*vec3(.267,.103,.027);
   float k=smoothstep(16.731,21.442,length(fen));
   vec3 line=mix(face,mix(path,vec3(.187,.226,.268)*plait,k),.883*smoothstep(.43,.687,abs(n.y)));
   float close=1.-smoothstep(19.84,24.191,length(fen));
   float weave=abs(fract(dot(fen,vec2(.581,.874))*1.219+stripe*.043)-.5);
   line*=.826+.269*smoothstep(.006,.053,weave);
   c=mix(c,line*(.637+.363*h),close);
  }
  if(wick.w>.001)`);
 return siltyFloor(m);
}
