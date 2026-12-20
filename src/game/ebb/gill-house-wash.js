import {Vector2,Vector4} from '../../vendor/three.min.js';
import {slipMaterial} from './whale-slip-metal.js';
import {ebbEstuarySurface} from './depth.js';
import {gillraceWork} from './gillrace-print.js';

// The pump and shipyard share the same damp fibres. Here the timber is
// scarfed across the current. The dried pilot's print survives only where
// the caulkers worked, at the actual centre of their old paddle impression.
const grate=`
 {
  vec2 pos=world.xz-slipOrigin;
  vec2 along=vec2(pos.x-.424*pos.y,pos.y+.424*pos.x);
  float soft=grit(.226*along+coarse*.27);
  float salt=grit(along*vec2(.528,.773)+soft*.5);
  float swale=along.y-.073*along.x+.031*along.x*along.x;
  float lip=swale+1.63*soft+.672*salt;
  float wet=smoothstep(5.,11.5,lip);
  float seam=(along.y+.017*along.x*along.x+.003*salt)*.758;
  float board=floor(seam);
  float joint=1.-smoothstep(.002,.026+fwidth(seam),abs(fract(seam+.5)-.5));
  float splice=(along.x+8.37*sin(board*6.783))*.092;
  float butt=1.-smoothstep(.0,.005+fwidth(splice),abs(fract(splice+.5)-.5));
  float bevel=smoothstep(.0,.081,fract(seam));
  float brush=grit(along*vec2(.754,5.92)+salt*.35);
  vec3 timber=rubbed(c,along+vec2(sin(board*2.)*2.16,0.),true,.858);
  timber*=vec3(1.07,.941,.852)*(.781+.116*brush+.144*soft+.062*sin(4.314*board));
  timber*=1.-.162*(1.-bevel)-.253*max(joint,butt);
  // Two broad diagonal bands of daylight share the work of the central
  // mark. Neither is a ring, a false lip or a line under the shark.
  float opening=1.-smoothstep(1.,8.,abs(pos.x+.74*pos.y-1.74+soft));
  timber+=vec3(.079,.049,.022)*opening*(.417+.56*salt);
  float west=1.-smoothstep(-11.,-4.,pos.x-.211*pos.y+.52*soft);
  float oak=abs(pos.x-.22*pos.y-.071*pos.y*pos.y-6.);
  float chafe=1.-smoothstep(.47,2.71,oak+salt*.43);
  timber*=mix(vec3(1.),vec3(.62,.937,1.12),max(west,.64*chafe));
  float rim=(1.-smoothstep(.03,.302,abs(lip-8.169-.21*salt)))*brush;
  float newTide=1.-smoothstep(.041,.171,abs(lip-9.821-slipAir.y*.237));
  c=timber*mix(vec3(1.),vec3(.389,.678,.821),wet);
  c+=vec3(.076,.11,.098)*(rim*.68+newTide*.49)*(1.-.51*slipAir.z);
  if(abs(drowned.x-21.)<.1){
   vec2 ink=world.xz-vec2(${gillraceWork.x},${gillraceWork.y});
   vec2 paper=vec2(.95233*ink.x-.30506*ink.y,.30506*ink.x+.95233*ink.y);
   float mask=1.-smoothstep(.71,1.32,length((paper-vec2(-1.17,1.11))*vec2(.321,.476))+.14*soft);
   vec3 old=texture2D(panelArt,vec2(pos.x,-pos.y)/32.+.5).rgb;
   float gleam=smoothstep(.307,.632,old.g);
   float dark=1.-smoothstep(.25,.436,old.g);
   c*=1.-mask*dark*.161;
   c+=vec3(.133,.187,.149)*mask*gleam*(.44+.56*salt)*(1.-.64*slipAir.z);
  }
 }`;

const greenwood=`
 {
  vec2 pos=world.xz-slipOrigin;
  vec2 w=vec2(pos.x+.572*pos.y,.216*pos.y+.254*pos.x+world.y*1.05);
  float husk=grit(w*vec2(.587,1.96)+coarse*.187);
  float swash=world.y-slipSea-.391*coarse-.494*husk;
  float damp=1.-smoothstep(-.31,1.97,swash);
  float line=1.-smoothstep(.018,.116,abs(swash-.283));
  float contacts=1.-smoothstep(.009,.274,abs(world.y-slipSea-.067));
  float green=grit(w*vec2(.87,3.26)+.311*coarse);
  c=rubbed(c,w,true,.752)*mix(vec3(1.05,.942,.864),vec3(.431,.773,.84),damp);
  c+=vec3(.078,.138,.111)*line*husk;
  c+=vec3(.118,.178,.192)*contacts*green;
  c+=vec3(.033,.017,.006)*green*smoothstep(1.37,3.45,world.y);
 }`;

const cistern=`
 {
  vec2 pos=world.xz-slipOrigin;
  vec2 run=vec2(pos.x+.62*pos.y,pos.y-.62*pos.x);
  float curl=grit(.87*run+coarse*.177);
  float mill=slipAir.x;
  float crossWind=grit(run*vec2(.33,3.4)+curl*.413);
  float deep=smoothstep(11.12,13.68,pos.y-.576*pos.x+curl);
  float refraction=sin(run.y*5.91+.47*run.x+mill*3.+crossWind*2.);
  float bright=smoothstep(.69,.921,refraction)*smoothstep(.37,.82,crossWind);
  vec3 pool=mix(vec3(.022,.068,.071),vec3(.063,.161,.157),deep);
  pool*=.674+.312*curl+.247*crossWind;
  float shine=1.-smoothstep(.0,2.97,abs(pos.x+5.829+.51*refraction));
  pool+=vec3(.098,.121,.113)*bright*(.24+.67*shine)*(1.-.77*slipAir.z);
  float sash=1.-smoothstep(.187,1.167,abs(pos.x+7.673+.44*crossWind));
  pool+=vec3(.177,.098,.026)*sash*(.11+.31*bright)*slipAir.w;
  // Reflections stay underneath their own fish and off the carrier.
  if(slipAir.z<.5){
   for(int i=0;i<3;i++){
    vec4 fin=gillBodies[i];
    vec2 side=vec2(cos(fin.z),-sin(fin.z));
    vec2 d=world.xz-fin.xy;
    vec2 current=vec2(dot(d,side),dot(d,vec2(-side.y,side.x)));
    float scales=length(current*vec2(1.14,2.57));
    float glint=.44+.54*smoothstep(.34,.78,curl+.32*crossWind);
    float flashback=(1.-smoothstep(.017,.122,abs(scales-.829)))*fin.w;
    pool+=vec3(.26,.207,.088)*(1.-smoothstep(.046,.841,scales))*(.51+.37*slipAir.w)*glint;
    pool+=vec3(.204,.337,.312)*flashback*glint*curl;
   }
  }
  c=pool*(.71+.333*h);
 }`;

const arm=`
 {
  vec2 q=world.xz-vec2(252.831,104.777);
  float curve=q.y+max(q.x*.058,q.x*.32);
  float knee=abs(curve);
  float edge=grit(q*vec2(.51,1.02)+.384*coarse);
  float wear=1.-smoothstep(.27,1.24,knee+.32*edge);
  float tide=world.y-slipSea-.26*edge;
  float wet=1.-smoothstep(.03,1.137,tide);
  vec2 g=vec2(q.x,curve+1.21*world.y);
  c=rubbed(c,g,true,.862);
  c*=mix(vec3(.62,.846,.934),vec3(1.051,.928,.859),wear);
  c+=vec3(.068,.041,.019)*wear*edge*smoothstep(.32,.83,n.y);
  c*=mix(vec3(1.),vec3(.546,.761,.812),wet);
  c+=vec3(.127,.166,.137)*(1.-smoothstep(.03,.124,abs(tide-.086)))*coarse;
 }`;

export function gillBankWash(light){
 return slipMaterial(light,arm,{slipSea:{value:ebbEstuarySurface}});
}

export function houseWash(o,light){
 const state=new Vector4();
 const shared={slipOrigin:{value:new Vector2(o.x,o.y)},slipSea:{value:ebbEstuarySurface},slipAir:{value:state}};
 const gleams=[new Vector4(),new Vector4(),new Vector4()];
 const pool=slipMaterial(light,cistern,{...shared,gillBodies:{value:gleams}});
 pool.fragmentShader='uniform vec4 gillBodies[3];\n'+pool.fragmentShader;
 return {
  deck:slipMaterial(light,grate,shared),
  shell:slipMaterial(light,greenwood,shared),
  pool,gleams,
  draw(rotor,hidden){
   state.set(rotor.angle,.5+.5*Math.cos(rotor.angle),hidden?1:0,rotor.live?1:0);
  }
 };
}
