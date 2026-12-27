import {Vector4} from '../../vendor/three.min.js';
import {springCaustic} from './spring-caustic.js';
import {springCurrent} from './spring-current.js';

// One advancing world-space front for the stone, carpentry and estuary.
// Daylight and the transient crest travel separately on a second viewing.
export function morningFields(){
  return {springWeather:{value:new Vector4()},springPulse:{value:new Vector4()},
    springCrown:{value:new Vector4()},springSurveyLight:{value:0}};
}
export function morningLight(fields,f){
  const q=f.sunrise;
  fields.springSurveyLight.value=f.atlas?1:0;
  // Ground, water and edge attenuation share the same air along a low path.
  // Driving only from the special camera turned distant eaves chalk white.
  fields.springWeather.value.set(f.air??f.survey??0,f.bloom||0,q?.radius||0,q?.reveal||0);
  fields.springPulse.value.set(q?.x||0,q?.z||0,q?.pulseRadius||0,q?.strength||0);
  fields.springCrown.value.set(q?.age||0,q?.cover||0,f.quality||0,q?.ground||0);
}

export const fieldCode=springCaustic+`
  uniform vec4 springPulse,springWeather,springCrown;
  uniform float springSurveyLight;
  vec2 dayEdge(vec2 pt,float grit){
    float r=distance(pt,springPulse.xy)+grit;
    float wet=springWeather.w*smoothstep(-.49,2.62,springWeather.z-r);
    float foam=1.-smoothstep(.06,2.04,abs(springPulse.z-r-.13));
    return vec2(wet,foam*springPulse.w*smoothstep(.04,1.61,springPulse.z));
  }
`;

// Sun pools across the path at grazing incidence. Reflected light follows
// the front even inside a shaded hall. The actor has a separate palette.
export const leafLight=`
  if(gardenSun>.001&&kind<.5){
    float viewSpring=springWeather.x;
    float rangeSpring=length(world.xz-cameraPosition.xz);
    float airSpring=viewSpring*smoothstep(19.,72.,rangeSpring);
    if(springWeather.w>.001){
      vec2 response=dayEdge(world.xz,.61*scuff-.31);
      vec2 pines=world.xz+world.y*vec2(1.18,1.54);
      float gap=grit(vec2(dot(pines,vec2(.317,-.194)),dot(pines,vec2(.083,.15))));
      float castLight=smoothstep(.246,.677,gap*.83+.15*coarse+.12*fine);
      float ridge=max(0.,dot(n,vec3(-.561,.616,-.551)));
      float sunlit=(.32+.68*h)*(.14+.86*ridge)*(.32+.89*castLight);
      float wetDay=response.x*(.648+.352*springWeather.y);
      vec3 amber=(vec3(.82,.71,.59)*c+vec3(.243,.144,.018))*sunlit;
      float absorb=1.-.83*smoothstep(.432,.855,max(c.r,max(c.g,c.b)));
      vec3 leaf=c*vec3(1.005,.979,.898)+vec3(.012,.013,.009)+amber*(.76*absorb);
      leaf+=vec3(.124,.064,.014)*absorb*max(0.,.93-abs(n.y))*(.24+.76*castLight);
      c=mix(c,leaf,wetDay*gardenSun);
      float penumbra=springCrown.y*(1.-smoothstep(12.,39.,rangeSpring-10.));
      c*=mix(vec3(1.),vec3(.416,.563,.697),penumbra*(1.-.35*castLight));
      c+=penumbra*vec3(.014,.021,.024);
      c+=vec3(.126,.493,.523)*response.y*(.25+.75*scuff)*gardenSun;
      if(springPulse.w>.0&&springCrown.z>.5&&n.y>.51&&abs(world.y-springCrown.w)<1.17){
        float seam=smoothstep(.283,.73,.65*scuff+.35*(1.-c.g));
        c+=springCaustic(world,springPulse.xy,springCrown.x,springPulse.w,seam)*.834;
      }
    }
    vec3 fogSpring=mix(vec3(.338,.472,.537),vec3(.594,.56,.448),springWeather.y);
    c=mix(c,fogSpring,airSpring*.648);
    if(springSurveyLight>.5){
      // The orthographic view compresses the relief. Rake daylight over
      // roof and ridge surfaces, keeping the valley floor in cool shade.
      float height=smoothstep(-.6,4.8,world.y);
      float sun=max(0.,dot(n,vec3(-.53,.62,-.57)));
      float lightPool=.36+.34*height+.30*sun;
      float shade=grit(world.xz*.071+world.y*vec2(.053,.081));
      vec3 fill=vec3(.058,.068,.062)+height*vec3(.072,.04,.015);
      c=c*vec3(.986,1.058,1.044)+fill*lightPool*(.27+shade);
      c+=vec3(.073,.043,.023)*sun*(.79+.46*height);
    }
  }
`;

// Rock and water meet on a real waterline. Use the same view distance,
// light and warm glint on both sides, including during a partial reveal.
export const estuaryAir=`
  vec4 shoreMist(vec2 world,float light,float air){
    vec2 look=world-cameraPosition.xz;
    float range=length(look);
    float glow=exp(-5.42*abs(look.x/max(.01,range)+.146));
    vec3 veil=mix(vec3(.269,.415,.502),vec3(.383,.508,.502),light);
    veil+=vec3(.256,.217,.144)*glow;
    return vec4(veil,air*smoothstep(19.,74.,range));
  }
`;

export const waterLight=springCurrent+fieldCode+estuaryAir+`
  // A distant view needs only the currents. Leave out local basin
  // cut-outs from the other wards and the short glittering wavelets.
  vec3 surveyRiver(vec2 p){
    vec2 u=p-vec2(233.,-114.);
    float monsoon=springWash(u*.042);
    float swirl=springWash(u*vec2(.071,.124)+monsoon*1.81);
    float wet=springWash(u*vec2(.215,.626)+2.5*swirl);
    float bank=1.-smoothstep(.38,1.33,length(u/vec2(67.,59.))+.19*swirl-.1);
    float clear=clamp(.47*bank+.28*swirl+.21*monsoon+.05*wet-.08,0.,1.);
      vec3 colour=mix(vec3(.025,.081,.105),vec3(.056,.324,.318),clear*(.81+.19*clear));
    vec2 uv=gl_FragCoord.xy*bankSize;
    if(bankOpen>.75){
      float shore=texture2D(bankInk,uv+vec2(.001*wet,-.002)).a;
      float stain=texture2D(bankInk,uv+vec2(.002,.007)).a;
      colour*=1.-.31*shore-.16*stain;
      colour+=vec3(.05,.105,.078)*smoothstep(.2,.75,abs(stain-shore));
    }
    return colour+vec3(.051,.037,.011)*springWeather.y*bank;
  }
  vec3 springSea(vec3 ink,vec3 at,float ripple){
    vec2 day=dayEdge(at.xz,.51*ripple-.296);
    vec3 dawn=ink*vec3(1.23,1.12,.949)+vec3(.037,.039,.018);
    vec3 ray=normalize(at-cameraPosition);
    float sparkle=smoothstep(.637,.9,ripple)*exp(-18.*abs(ray.x+.146));
    dawn+=vec3(.71,.464,.138)*sparkle;
    ink=mix(ink,dawn,day.x)+day.y*vec3(.183,.55,.56);
    ink*=mix(vec3(1.),vec3(.511,.65,.83),springCrown.y);
    vec4 air=shoreMist(at.xz,springWeather.y,springWeather.x);
    // The local chop is already below one pixel here. Let longer broken
    // strokes survive the mist, then filter them at a grazing angle too.
    vec2 span=fwidth(at.xz);
    if(air.a>.001){
      vec2 p=at.xz;
      float reach=max(span.x,span.y);
      float shoal=springWash(vec2(.089*p.x-.024*p.y,.137*p.y+.013*p.x));
      float wake=springWash(vec2(.153*p.x-.038*p.y,.071*p.x+.48*p.y)
        +vec2(.06*moment,1.87*shoal-.19*moment));
      float crest=smoothstep(.68,.91,wake)*smoothstep(.39,.73,shoal);
      air.rgb+=vec3(.049,.063,.057)*(shoal-.5)*(1.-smoothstep(2.,6.,reach));
      air.rgb+=(vec3(.041,.049,.046)*(wake-.48)+vec3(.054,.049,.026)*crest)
        *(1.-smoothstep(.69,2.38,reach));
    }
    return mix(ink,air.rgb,air.a);
  }
`;
