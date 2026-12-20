import {runnel} from './simmer-course.js';

// A spill under the vault, the turning pool under the boiling kettle,
// then a shallow settling reach and a narrow runnel to the bowls. Water
// always runs NE to SW, even on the short stretch across the arrival.
export const simmerFloor=`
   vec2 courtP=p-vec2(380.,143.);
   float yard=(1.-smoothstep(15.78,20.27,length(courtP*vec2(.869,.936))))*smoothstep(125.13,130.29,p.y);
   if(yard>.001){
    vec2 base=p-vec2(390.12,130.17);
    float edgeNoise=.59*(silt-.46)+.264*(peat-.54)+.183*(chaff-.5)+.58*fold;
    float course=base.x+.32*base.y-.536*sin(.492*base.y);
    float race=max(abs(course)-2.76-.167*base.y,max(-base.y-3.67,base.y-12.06));
    float elbow=length((p-vec2(386.45,142.03))*vec2(.887,1.073))-4.816;
    float oz=max(0.,3.75-abs(elbow-race));
    float feed=min(elbow,race)-oz*oz*.06667;
    vec2 lastRun=vec2(${runnel.x},${runnel.y})-p;
    float u=clamp(lastRun.x/${runnel.reach},0.,1.);
    float bow=${runnel.gutterBend}*sin(u*3.14159);
    float sill=lastRun.y-bow-.041*min(0.,lastRun.x)*min(0.,lastRun.x);
    float sillD=abs(sill)-.48-1.02*smoothstep(0.,1.,u);
    float spout=max(sillD,max(-lastRun.x-7.432,lastRun.x-6.67));
    float apronD=length(vec2(courtP.x+.84,(courtP.y+.63+.271*courtP.x)*1.72))-6.748;
    float seam=max(0.,4.4-abs(feed-apronD));
    float bed=min(feed,apronD)-seam*seam*.05682;
    float cork=max(0.,3.65-abs(spout-bed));
    float channel=min(spout,bed)-cork*cork*.0685;
    float edge=channel+.913*edgeNoise;
    float wet=1.-smoothstep(-.342,.315,edge);
    float lime=1.-smoothstep(.036,.72,abs(edge-.32)+.244*edgeNoise);
    float glaze=1.-smoothstep(.092,1.81,abs(edge+.45)+.266*mass);
    float drop=1.-smoothstep(.21,1.613,abs(base.y-.874-.481*base.x+.31*edgeNoise)+.089*base.x*base.x);
    float below=smoothstep(9.94,15.271,base.y);
    float flow=teaTime*.536;
    vec2 across=mix(vec2(course,base.y),vec2(sill,lastRun.x+17.),below);
    vec2 brash=vec2(across.x*2.714,across.y*.749-flow)+vec2(1.212*edgeNoise,.252*peat);
    float ripple=grit(brash+.224*silt);
    float skim=grit(vec2(.672*p.x,5.384*p.y-.741*flow)+.34*split+.39*ripple);
    vec3 floorWash=mix(vec3(.159,.142,.127),vec3(.358,.302,.224),.17+.486*mass+.31*peat);
    floorWash*=.626+.81*umber+.094*silt;
    // An old sweep mark by the grey bin, and a shared dark worktop wet
    // with splash. Leave the field between these tools free of seams.
    vec2 ashRun=p-vec2(376.75,136.08);
    float ashMark=length(vec2(ashRun.x-.692*ashRun.y,.46*ashRun.y))+.794*edgeNoise;
    float ash=1.-smoothstep(.11,3.584,ashMark);
    floorWash=mix(floorWash,vec3(.128,.139,.139)*(.71+.67*peat),.71*ash);
    vec2 landing=p-vec2(373.88,155.52);
    // Fetching water has worn a traverse across the bank. Long slabs
    // take its load, with shorter courses through the actual axle throat.
    // A broken band of salt sticks to the far side of the worn traverse.
    float sweepY=landing.y+4.43+.237*landing.x-.67*sin(.42*landing.x+.37);
    float alongWalk=landing.x-.19*landing.y;
    float throat=abs(landing.x+.192*landing.y+.436);
    float landingD=min(abs(sweepY)-1.984+.43*sin(.704*landing.x),
      max(throat-2.14,-landing.y-4.382));
    float wharf=1.-smoothstep(-.48,3.01,landingD+1.903*edgeNoise);
    float wear=1.-smoothstep(.09,1.862,min(abs(sweepY),max(-landing.y-4.24,throat))+.434*edgeNoise);
    float tide=smoothstep(-4.786,-.176,landing.y+.244*landing.x+1.748*edgeNoise);
    float dried=abs(sweepY-2.928+1.716*edgeNoise)-.387;
    float salt=(1.-smoothstep(-.365,.828,dried))*smoothstep(1.7,4.936,throat)*smoothstep(.32,.69,peat);
    vec2 mason=vec2(alongWalk,landing.y*.961+.262*landing.x)+vec2(.061*peat,.094*edgeNoise);
    float courseNo=floor(mason.y/1.392);
    vec2 size=vec2(2.541+hash(vec2(courseNo,.711))*1.379,1.392);
    vec2 slab=mason/size+vec2(hash(vec2(courseNo,1.41))*.793,0.);
    vec2 corners=(.5-abs(fract(slab)-.5))*size;
    float crack=min(min(corners.x,corners.y),.717*(corners.x+corners.y)-.065-.145*silt);
    float grout=1.-smoothstep(-.012,.065,crack+.026*edgeNoise);
    float nick=1.-smoothstep(.008,.083,abs(crack-.091+.076*edgeNoise));
    float grain=grit(vec2(1.317*alongWalk,7.226*sweepY+1.317*edgeNoise)+.394*peat);
    float blocks=hash(floor(slab));
    float soot=smoothstep(.37,.726,.29*grain+.37*mass+.47*silt);
    vec3 oldTile=mix(vec3(.178,.188,.196),vec3(.487,.387,.264),.137+.328*blocks+.284*wear+.261*soot);
    oldTile*=.517+.671*umber+.351*silt+.19*grain;
    oldTile*=1.-.479*grout;
    oldTile+=vec3(.095,.088,.077)*nick*(.384+.616*peat);
    oldTile*=mix(vec3(1.),vec3(.46,.621,.676),tide*(1.-.85*wear));
    vec3 tideBed=vec3(.137,.167,.18)*(.711+.617*mass+.223*grain);
    floorWash=mix(floorWash,tideBed,tide*.66);
    floorWash=mix(floorWash,oldTile,wharf);
    floorWash+=vec3(.126,.143,.131)*salt+vec3(.068,.054,.031)*wear*smoothstep(.42,.82,grain);
    // The same setts are glimpsed through the charcoal by the ash basket.
    float kilnDust=1.-smoothstep(.439,3.392,abs(ashRun.y-.749*ashRun.x)+.915*edgeNoise);
    floorWash=mix(floorWash,oldTile*vec3(.774,.817,.831),kilnDust*.614*(1.-tide));
    floorWash*=1.-.244*ash;

    floorWash*=1.-.293*glaze;
    floorWash+=vec3(.125,.115,.079)*lime*(.213+.731*peat);
    vec3 water=mix(vec3(.063,.121,.138),vec3(.187,.254,.243),.197+.429*silt+.306*ripple);
    water+=vec3(.062,.045,.012)*(.54+.48*mass)*smoothstep(139.,148.1,p.y);
    water*=.79+.194*skim+.23*umber;
    water+=vec3(.077,.083,.066)*glaze*(.33+.51*skim);
    water+=vec3(.237,.262,.245)*drop*smoothstep(.157,.886,.54*ripple+.346*skim+.21*coarse);
    vec3 soaked=mix(floorWash,water,wet);
    float lining=1.-smoothstep(.016,.172,abs(sillD-.02+.173*edgeNoise));
    soaked+=vec3(.054,.067,.065)*lining*smoothstep(-5.86,-.913,lastRun.x)*
      (1.-smoothstep(4.93,6.126,lastRun.x))*smoothstep(.18,.81,peat);
    float shade=1.-smoothstep(-.117,4.716,base.y-.528*base.x+.71*edgeNoise);
    soaked*=1.-.572*shade;
    // A narrow ribbon from the lit serving window breaks up in the run.
    vec2 lamp=p-vec2(395.69,132.74);
    float reflection=length(vec2(.993*lamp.x+.584*lamp.y+.34*(skim-.51),.242*lamp.y));
    float veil=(1.-smoothstep(.39,2.387,reflection))*(.124+.753*smoothstep(.27,.81,skim));
    soaked+=vec3(.463,.249,.071)*veil*(.16+.84*wet);
    float feet=min(length(ashRun)-.928,min(length(p-vec2(387.724,146.099))-1.43,length(p-vec2(372.67,146.88))-1.276));
    soaked*=.56+.44*smoothstep(-.146,.924,feet+.087*edgeNoise);
    c=mix(c,soaked*(.786+.234*sun+.126*torch),yard);
   }
`;
