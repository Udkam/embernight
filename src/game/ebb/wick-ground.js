import {pigments} from '../shore-pigment.js';

// One weathered floor for the stage, the public passage and the two
// working ends. All marks are in world space, including the old room rims.
// No bank outside the playhouse is passed this material.
const laidBoards=`
 // The inside of the wash bend reaches n.y=.693. It is still a tread.
 if(n.y>.615){
   vec2 hall=world.xz-vec2(352.177,-18.);
   vec2 press=world.xz-vec2(386.292,-16.912);
   vec2 loft=world.xz-vec2(372.622,-50.588);
   float wing=1.-smoothstep(-40.,-27.,world.z);
   float vat=smoothstep(369.,384.,world.x)*(1.-wing);
   vec2 door=vec2(dot(hall,vec2(.866,-.5)),dot(hall,vec2(.5,.866)));
   float gate=(1.-smoothstep(-14.1,-7.3,door.x))*(1.-smoothstep(2.7,4.1,abs(door.y)));
   vec2 axis=vec2(.99,.141);
   vec2 wood=vec2(dot(hall,axis),dot(hall,vec2(-axis.y,axis.x)));
   if(door.x< -10.74&&abs(door.y)<3.19)wood=door;
   if(wing>.5)wood=vec2(loft.y+.071*loft.x,loft.x-.071*loft.y);
   if(vat>.56)wood=vec2(press.y-.14*press.x,press.x+.14*press.y);
   bool aisleWash=world.x>367.4&&world.x<385.&&world.y<-.031&&world.z< -25.;
   if(aisleWash)wood=vec2(dot(loft,vec2(.83,.557)),dot(loft,vec2(-.557,.83)));
   bool incline=world.y>.004&&world.z< -27.;
   if(incline)wood=vec2(dot(hall,vec2(.662,-.749)),dot(hall,vec2(.749,.662)));
   bool publicRise=world.x>392.&&world.z< -27.&&world.y<-.016;
   bool sideTrack=world.x>398.&&world.z> -24.&&world.y<-.016;
   if(publicRise){
    vec2 corner=world.xz-vec2(401.716,-33.906);
    vec2 normal=corner.y<.72*corner.x?vec2(.481,-.877):vec2(.706,-.708);
    wood=vec2(dot(corner,normal),dot(corner,vec2(-normal.y,normal.x)));
   }
   if(sideTrack)wood=vec2(press.x+.19*press.y,press.y-.19*press.x);
   float chip=grit(wood*vec2(.83,3.91)+.33*coarse);
   float hand=grit(wood*vec2(.274,16.69)+vec2(.14*chip,.37*coarse));
   float grain=grit(wood*vec2(.674,34.72)+.31*hand);
   vec2 cut=wood+vec2(.031*chip,.026*chip+.021*hand);
   vec2 span=vec2(6.21,.58);
   if(wing>.5)span=vec2(4.12,.795);
   if(vat>.56)span=vec2(2.04,1.17);
   if(aisleWash||publicRise||sideTrack)span=vec2(3.672,.632);
   vec2 piece=cut/span;
   piece.x+=hash(vec2(floor(piece.y),.552));
   vec2 st=fract(piece);
   vec2 edge=min(st,1.-st)*span;
   float joint=min(edge.x,edge.y);
   float blade=clamp(fwidth(joint)*.62,.004,.036);
   float crack=1.-smoothstep(.006-blade,.006+blade,joint-.006*chip);
   float lip=(1.-smoothstep(.004,.052,joint))*(1.-crack);
   float wet=smoothstep(.36,1.47,.75*coarse+.41*chip-1.33*world.y);
   vec3 teak=vec3(.195,.109,.067)*(.75+.28*hash(floor(piece))+.147*hand+.116*grain);
   teak=mix(teak,vec3(.145,.107,.084)*(.826+.247*hand),wing);
   teak=mix(teak,vec3(.165,.184,.171)*(.68+.263*coarse+.122*hand+.113*hash(floor(piece))),vat);
   teak=rubbed(teak,wood*.847,vat<.56,.78);
   vec3 soak=teak*vec3(.487,.677,.738)+vec3(.005,.021,.03);
   teak=mix(teak,soak,wet);
   // The dry strip is the long passage from the last seat to the stage.
   // The boards at either side have kept the old shadow of the seat legs.
   float aisle=hall.x-.137*hall.y-.82;
   float rear=smoothstep(5.92,11.84,hall.y+.76*coarse);
   float centre=1.-smoothstep(.88,3.32,abs(aisle)+.631*chip);
   float band=(1.-smoothstep(.04,.28,abs(fract((hall.y-.148*hall.x)*.689)-.56)))*rear;
   float print=band*(1.-centre)*(1.-smoothstep(9.83,13.99,abs(aisle)));
   float channel=1.-smoothstep(1.73,5.27,abs(press.x+2.1+1.73*sin(press.y*.173))+.87*coarse);
   float stain=vat*smoothstep(.31,.77,chip*.36+coarse*.43+channel*.53);
   teak=mix(teak,vec3(.198,.067,.055)*(.81+.21*grain+.25*coarse),.69*stain);
   float slant=hall.x+.32*hall.y;
   float room=1.-smoothstep(.31,1.17,length(vec2(slant,wood.y+1.11)/vec2(13.2,12.03))+.161*chip);
   float stage=1.-smoothstep(.15,1.19,length(vec2(slant-.49,hall.y+9.5)/vec2(7.02,5.43))+.114*hand);
   float shutters=1.-smoothstep(.78,1.91,abs(fract(.14*(slant+6.57)+.013*hand)-.5)*4.38);
   float canvas=1.-smoothstep(.35,1.19,length(loft/vec2(12.21,17.36))+.13*coarse);
   teak*=1.-.317*print;
   teak+=vec3(.087,.055,.028)*centre*rear;
   teak+=vec3(.074,.042,.021)*room+vec3(.143,.058,.014)*stage*(.72+.28*shutters);
   teak+=vec3(.022,.038,.037)*canvas;
   if(aisleWash){
    vec3 damp=vec3(.124,.127,.104)*(.59+.25*hand+.143*grain+.17*hash(floor(piece)));
    vec2 along=world.xz-vec2(369.6,-32.44);
    vec2 turn=along-vec2(4.1,2.43);
    float bend=length(along-vec2(4.1,2.43)*clamp(dot(along,vec2(.18,.107)),0.,1.));
    float trough=min(bend,min(length(vec2(along.x,max(0.,along.y))),length(vec2(turn.x,min(0.,turn.y)))));
    float stepWash=1.-smoothstep(.25,1.85,trough+.55*coarse);
    float bleach=smoothstep(.52,.91,.48*chip+.52*grain);
    teak=mix(teak,damp+vec3(.117,.066,.041)*stepWash*(.81+.61*bleach),.848);
    teak+=vec3(.016,.041,.039)*bleach*(1.-stepWash);
   }
   if(publicRise||sideTrack){
    vec3 ochre=vec3(.162,.109,.061)*(.731+.259*hand+.146*grain+.177*hash(floor(piece)));
    float load=1.-smoothstep(.66,2.74,abs(wood.y)+.19*coarse);
    teak=mix(teak,ochre+vec3(.058,.052,.041)*load,.812);
   }
   if(incline)teak+=vec3(.074,.039,.021)*(.49+.434*grain);
   teak=mix(teak,vec3(.189,.168,.128)*(.71+.371*coarse+.23*hand),gate);
   teak*=1.-.437*crack;
   teak+=vec3(.047,.032,.017)*lip*(.48+.52*hand);
   c=teak*(.603+.327*h+.127*max(k,u));
   c+=vec3(.113,.043,.016)*warm+vec3(.009,.044,.067)*cold;
   c+=vec3(.038,.059,.059)*wet*smoothstep(.637,.838,mix(grain,chip,.312))*(.32+.565*h);
 }else{
   float wet=smoothstep(-1.04,-.147,world.y+.214*coarse);
   c=mix(vec3(.018,.044,.046),base*(.69+.269*coarse),wet);
 }
`;
export function wickGround(light){
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 const anchor='if(wick.w>.001)';
 if(mat.fragmentShader?.includes(anchor)){
  pigments(mat);
  mat.fragmentShader=mat.fragmentShader.replace(anchor,laidBoards+anchor);
 }
 return mat;
}
