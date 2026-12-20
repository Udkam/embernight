import {willowBend} from './willow-bend.js';
// Applied only to the Hound's work floor. Its world-space water stain
// follows the bank even while the room palette changes on the threshold.
const ground=neck=>`
  if(world.y<${neck?'1.04':'.034'} && world.y>-.057 && n.y>.68){
    vec2 bank=world.xz+vec2(43.,16.);
    vec2 run=vec2(dot(bank,vec2(.749,.663)),dot(bank,vec2(-.663,.749)));
    float r=length(vec2(run.x*.073,run.y*.089));
    float silt=grit(world.xz*.288)*.56+grit(world.xz*.684)*.32+.12*coarse;
    float water=r+.222*(silt-.42)+.063*sin(run.x*.72-.158*run.y);
    float lip=1.-smoothstep(.012,.047,abs(water-.922));
    float pitch=smoothstep(.861,1.132,water);
    float sand=grit(vec2(run.x*.981,run.y*5.61));
    float pool=1.-smoothstep(.029,.178,abs(.57-silt)-.12*pitch);
    float shaft=1.-smoothstep(2.16,8.17,abs(bank.x+2.12-.716*bank.y+1.56*silt));
    float dryZone=1.-smoothstep(.55,.992,water);
    vec3 mud=mix(vec3(.169,.181,.192),vec3(.069,.116,.126),pitch);
    vec3 land=mix(mud,vec3(.351,.279,.202),dryZone)*(.719+.31*silt+.094*sand);
    float inlet=smoothstep(-2.34,6.49,world.z+.77*silt);
    land=mix(land,vec3(.145,.189,.179)*(.61+.47*silt+.12*sand),inlet);
    // Coarse ripples break against both stove plinths. The dry centre
    // remains free of concentric rings that could read as an attack.
    float dune=grit(vec2(run.x*.597,run.y*1.42)+silt*.782);
    float loose=grit(vec2(run.x*5.2,run.y*16.51)+sand*.786);
    float ripple=smoothstep(.591,.69,loose)*smoothstep(.54,.63,dune);
    land+=vec3(.058,.04,.027)*ripple;
    land*=.909+.17*dune+.051*(loose-.54);
    float channel=abs(world.x+47.571-world.z*.193+.284*(dune-.43));
    float cover=smoothstep(-20.23,-17.36,world.z)*(1.-smoothstep(-3.75,-1.86,world.z));
    land*=1.-.31*cover*(1.-smoothstep(.123,.629,channel))*(1.-smoothstep(.36,.67,silt));
    land*=.48+.52*h;
    land+=vec3(.177,.109,.041)*shaft*(.52+.69*silt)*(.49+.51*h);
    land+=pitch*vec3(.025,.061,.055)*pool+lip*vec3(.033,.032,.025);
    land=mix(land,land*vec3(.49,.719,1.13)+vec3(.012,.011,.023),nightfall);
    land+=vec3(.739,.318,.047)*warm+vec3(.039,.281,.334)*cold;
    // The original material still owns dynamic light, attacks and shadows.
    float face=${neck?'0.':'smoothstep(-.006,.002,world.y)'};
    c=mix(c,land,.886*(1.-face));
    c*=mix(vec3(1.),vec3(1.11,1.018,.85)*(.86+.28*silt),face);
  }
  ${neck?`
   if(world.z>.16&&world.y<1.01){
    if(world.y<-.056||n.y<=.68){
     float joint=grit(vec2(.831*world.x+.527*world.z,world.y*3.951+.328*world.x));
     c=mix(vec3(.027,.054,.058),vec3(.113,.131,.093),smoothstep(-2.41,.282,world.y+.219*joint));
     c*=.731+.413*joint;
    }
    if(world.y>-.317)${willowBend}
   }`:''}
`;

function localPigment(m,layer){
 // Do not project the neighbouring leaf canopy or the old circular
 // arena stripe onto the mill. The shared material is left untouched.
 m.uniforms.atelier={value:0};
 m.uniforms.printGain={value:0};
 const key='if(wick.w>.001)';
 if(m.fragmentShader?.includes(key))m.fragmentShader=m.fragmentShader.replace(key,layer+key);
 return m;
}

export function oilFloorMaterial(light,neck=false){
 return localPigment(light.material(),ground(neck));
}

export function oilTimber(m){
 return localPigment(m,`
  if(glow<.012){
    float seam=grit(vec2(.621*world.x+world.z,world.y*6.3+world.z*3.1));
    vec3 sidelight=vec3(.24,.311,.392)+vec3(.845,.629,.412)*(k*.77+.227)*(.19+.81*h);
    vec3 oil=base*(sidelight+vec3(.791,.367,.133)*warm);
    oil+=base*vec3(.196,.09,.042)*u+.018*(seam-.35);
    c=mix(c,oil,.77);
  }
 `);
}
