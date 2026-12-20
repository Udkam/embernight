import * as T from '../../vendor/three.min.js';
import {sightline} from '../tide/glints.js';
import {porcelainYard} from './porcelain-yard.js';
import {fittingProp} from './kiln-trace.js';
import {clayBench} from './porcelain-forms.js';
import {mountSlip} from './porcelain-wash.js';
import {fireCoat} from './porcelain-ground.js';
import {mountOxKiln} from './porcelain-fire.js';
import {mountUnloading} from './porcelain-cooling.js';
import {mountWarmBowls} from './porcelain-crossing.js';
import {mountWashHouse} from './porcelain-launder.js';
import {mountCrushHouse} from './porcelain-headworks.js';
import {mountThrowingLoft} from './porcelain-loft.js';

const {abs}=Math;
export function putClayFixture(o,prop,batch,group,mat){
 if(!porcelainYard.rooms.includes(o.id))return false;
 if(o.id==='Shardgate'&&prop[0]===fittingProp[0]&&prop[1]===fittingProp[1])return false;
 if(mat.uniforms?.printGain?.value===0)fireCoat(mat);
 const b=batch();clayBench(b,o.id,prop);
 const piece=b.bake(mat);piece.name='KilnWork_'+o.id;
 group.add(piece);return true;
}

// The kiln is roofed. At the open mill keep the bed and rollers in view,
// with the camera clearing the pan as the player enters the service walk.
const opening=`
 if(potter.w>.5){
   vec3 ray=world-potter.xyz;
   if(world.z<24.&&world.y>.121&&world.x>405.){
     float end=1.-smoothstep(12.65,14.13,abs(potter.x-418.72));
     float section=end*(1.-smoothstep(15.77,17.88,potter.z));
     if(world.y>mix(10.76,.121,section))discard;
   }
   if(ray.y>.083&&dot(ray.xz,v.xz)>.025){
     vec3 pixel=(viewMatrix*vec4(ray-vec3(0.,1.047,0.),0.)).xyz;
     float shell=length(vec2(pixel.x,max(0.,abs(pixel.y)-.61)));
     float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     // The wheel shutter and the plate shelter the feet only. Carving
     // a full-height hole there would suggest a passage through them.
     bool low=world.z>45.;
     bool arch=world.z>19.4&&world.z<23.3&&abs(potter.x-421.13)<1.71;
     if(world.x<380.&&world.x>365.3&&world.z<13.2){
       // At the high angle a rim below boot level is still visible.
       // Keep its shape intact. Soften only actual overlap with the body.
       float foot=-1.075*abs(viewMatrix[1].y);
       if(pixel.y>foot-.135+grain*.109&&shell<.61+grain*.216)discard;
     }else if(low){
       if(pixel.y>.042&&shell<.727+grain*.04)discard;
     }else if(arch){
       if(pixel.y<.716&&shell<.728+grain*.031)discard;
     }else if(shell<1.09+grain*.094)discard;
   }
 }else{${sightline}}
`;
export function mountPorcelainYard(root,batch,light){
 const plots=[[336,9,6,6,mountWarmBowls],[361,9,25,14,mountWashHouse],[372,21,15,21,mountSlip],
  [371,9,13,16,mountCrushHouse],[393,10,16,19,mountThrowingLoft],
  [419,17,18,17,mountOxKiln],[408,59,18,12,mountUnloading]]
  .map(([x,z,w,h,build])=>({x,z,w,h,build}));
 const foot=new T.Vector4();
 function start(q){
  const group=new T.Group(),low=light.material(),body=light.material();
  low.uniforms.printGain={value:0};
  body.uniforms.printGain={value:0};body.uniforms.potter={value:foot};
  fireCoat(low);fireCoat(body);
  if(body.fragmentShader?.includes(sightline))
   body.fragmentShader='uniform vec4 potter;\n'+body.fragmentShader.replace(sightline,opening);
  const make=(name,paint,solid=true)=>{
   const b=batch();paint(b);
   const piece=b.bake(solid?body:low);piece.name=name;group.add(piece);
   return piece;
  };
  q.group=group;group.name='Pottery_'+q.build.name;
  q.draw=q.build(make);root.add(group);
 }
 return (s,t,f)=>{
  const lamps=[],p=s.p,{x,z,w,depth}=f.center;
  const quiet=!!(s.fight||s.cut||s.death);
  foot.set(p.x,p.floor||0,p.y,quiet?0:1);
  for(const q of plots){
   const show=abs(x-q.x)<w*.5+q.w&&abs(z-q.z)<depth+q.h;
   if(!show){if(q.group)q.group.visible=false;continue;}
   if(!q.group)start(q);
   q.group.visible=true;
   const glow=q.draw(s,s.played??t??0,quiet||f.reduced,f);
   if(!quiet)lamps.push(...glow);
  }
  return lamps;
 };
}
