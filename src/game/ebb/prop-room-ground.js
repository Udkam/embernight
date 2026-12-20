import {pigments} from '../shore-pigment.js';

// The heaviest traffic runs from the low steam chest to the dry carrier.
// The unfinished halves by the river keep the stain of old cutting forms.
const pressFloor=`
 if(n.y>.641){
  vec2 room=world.xz-vec2(419.442,-9.493);
  vec2 grain=vec2(room.x-.265*room.y,.265*room.x+room.y);
  float cut=grit(grain*vec2(.714,2.38)+.42*coarse);
  float chips=grit(grain*vec2(.243,13.23)+cut*.48);
  float fibre=grit(grain*vec2(.964,31.27)+vec2(.217*coarse,.346*chips));
  vec2 panel=grain/vec2(5.31,.674);
  panel.x+=hash(vec2(floor(panel.y),.864));
  vec2 st=fract(panel);
  vec2 joint=min(st,1.-st)*vec2(5.31,.674);
  float edge=min(joint.x,joint.y);
  float wear=clamp(.53*fwidth(edge),.007,.036);
  float seam=1.-smoothstep(.009-wear,.009+wear,edge-.003*cut);
  float lip=(1.-smoothstep(.015,.069,edge))*(1.-seam);
  float rub=.652+.235*hash(floor(panel))+.224*chips+.153*fibre;
  vec3 board=rubbed(vec3(.216,.117,.078)*rub,grain*.712,true,.853);
  // Rolled-in shadows sit under the two old stops, away from the
  // enemies' signals. Keep the contact patch once the light changes.
  float foot=length(vec2(abs(room.x)-7.,room.y+5.));
  float stop=1.-smoothstep(.68,1.447,foot+.139*coarse);
  vec2 pull=room-vec2(2.743,-12.86);
  float radius=length(pull);
  float belt=abs(radius-16.86)+.73*coarse+.412*cut;
  float hollow=1.-smoothstep(.76,4.08,belt);
  float blade=1.-smoothstep(.083,.42,abs(radius-18.17)+.298*cut);
  float reach=1.-smoothstep(.49,3.148,abs(room.x+.482*room.y-1.34)+.621*coarse);
  float side=length((room+vec2(.871,.61))/vec2(15.583,12.98));
  float soak=smoothstep(.514,1.23,side+.179*cut+.117*coarse-.88*world.y);
  float salt=1.-smoothstep(.478,2.168,abs(grain.y+5.82)+.318*cut);
  float pier=1.-smoothstep(-14.82,-8.75,room.x);
  float drive=pier*(1.-smoothstep(1.17,3.46,abs(room.y+5.34)+.538*cut));
  float wetCourt=(1.-smoothstep(410.5,413.7,world.x))*smoothstep(-34.,-27.,world.z);
  float roll=1.-smoothstep(.838,2.233,abs(world.z+28.596)+.181*cut);
  float upright=1.-smoothstep(.45,2.24,abs(world.x-404.12)+.224*chips);
  float wetWalk=1.-smoothstep(.84,2.45,abs(world.z+8.317)+.214*fibre);
  float steep=max(max(roll,upright),wetWalk)*wetCourt;
  board=mix(board,vec3(.176,.142,.095)*rub,pier);
  board=mix(board,board*vec3(.427,.622,.764)+vec3(.016,.021,.024),
   soak*(1.-.667*drive)*(1.-.351*steep));
  board+=vec3(.042,.035,.022)*steep*(.589+.532*chips);
  float worn=smoothstep(.12,.563,cut)*wetWalk*wetCourt;
  board+=vec3(.052,.036,.016)*worn*smoothstep(.518,.835,.502*chips+.498*fibre);
  float dye=(1.-smoothstep(398.89,402.45,world.x+.36*chips))*smoothstep(-26.,-22.,world.z);
  float leak=smoothstep(.644,.93,grit(world.xz*2.33)+.154*cut);
  board=mix(board,mix(vec3(.127,.126,.107),vec3(.143,.063,.035),leak)*rub,dye*.619);
  board+=vec3(.047,.037,.022)*(reach+.68*salt+.772*hollow+drive)*(.48+cut*.42);
  board*=1.-.19*blade*(1.-soak);
  board*=1.-.41*seam;
  board+=vec3(.038,.028,.018)*lip*(.46+.54*fibre);
  c=board*(.63+.39*h+.17*max(k,u));
  c+=vec3(.098,.044,.011)*warm+vec3(.007,.039,.053)*cold;
  c+=vec3(.021,.034,.037)*soak*smoothstep(.452,.813,fibre*.52+.48*cut);
  c*=1.-.643*stop;
 }else{
  vec2 wood=vec2(world.x+.637*world.z,world.y);
  float wash=smoothstep(-1.03,-.232,world.y+.183*grit(wood*vec2(3.9,.173)));
  c=mix(vec3(.016,.043,.045),rubbed(base,wood,true,.62)*(.651+.343*coarse),wash);
 }
`;
export function propFloor(light){
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 const anchor='if(wick.w>.001)';
 if(mat.fragmentShader?.includes(anchor)){
  pigments(mat);
  mat.fragmentShader=mat.fragmentShader.replace(anchor,pressFloor+anchor);
 }
 return mat;
}
