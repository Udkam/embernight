import {pigments} from '../shore-pigment.js';

// The planks run from the fly elbow to the east winding room. Fallen
// light repeats broad clerestory openings, not the hull of the old room.
// The lower ramps and their crossing use the same world-space timber.
const floorWash=`
 {
  vec2 pos=world.xz;
  vec2 door=pos-vec2(475.942,-91.62);
  float brine=smoothstep(.054,.712,-world.y+.11*(coarse-.5));
  if(n.y>.536){
    vec2 grainDir=vec2(.858,-.514);
    bool channel=pos.y< -94.162&&pos.x>468.&&pos.x<479.;
    if(channel)grainDir=vec2(.955,-.297);
    vec2 rail=vec2(dot(door,grainDir),dot(door,vec2(-grainDir.y,grainDir.x)));
    float knots=grit(rail*vec2(.79,1.54)+.5*coarse);
    float lines=grit(rail*vec2(.25,12.67)+.312*knots);
    float douse=grit(rail*vec2(.66,32.82)+.3*lines);
    vec2 size=channel?vec2(3.026,.644):vec2(6.883,.921);
    vec2 stamp=(rail+.026*vec2(knots,lines)+.021*coarse)/size;
    stamp.x+=hash(vec2(floor(stamp.y),1.334));
    vec2 phase=fract(stamp),seam=min(phase,1.-phase)*size;
    float joint=min(seam.x,seam.y);
    float feather=clamp(.55*fwidth(joint),.006,.029);
    float crack=1.-smoothstep(.009-feather,.011+feather,joint-.006*knots);
    float rise=smoothstep(.009,.026,joint)*(1.-smoothstep(.036,.083,joint));
    float gap=hash(floor(stamp));
    vec3 dry=vec3(.195,.107,.061)*(.714+.252*gap+.217*lines+.143*douse);
    float bleached=smoothstep(3.421,8.314,-rail.x-.236*rail.y+knots);
    dry=mix(dry,vec3(.196,.152,.098)*(.66+.19*gap+.27*knots+.21*douse),bleached);
    dry=rubbed(dry,rail,true,.932);
    vec3 wet=rubbed(vec3(.098,.129,.116)*(.742+.263*gap+.137*lines+.297*coarse),rail,false,.961);
    vec3 plank=mix(dry,wet,brine);
    plank*=1.-.494*crack;
    plank+=vec3(.047,.03,.02)*rise*(.47+.41*lines);

    // The light well and two half-open leaves cut one diagonal wash.
    float sill=pos.y+.515*pos.x-151.02;
    float jamb=pos.x-.36*pos.y-508.3;
    float split=1.-smoothstep(1.81,3.62,abs(jamb-.36)+.137*knots);
    float dawn=smoothstep(-.37,1.55,sill+.193*knots);
    float deep=smoothstep(-5.619,-2.2,sill+.27*lines);
    float shade=.41+.221*deep+.41*dawn;
    float eave=abs(jamb-6.143+.13*knots);
    float sun=smoothstep(.477,1.035,eave)*(1.-smoothstep(2.038,4.86,eave));
    float beams=(.174+.826*split)*smoothstep(-6.9,-1.26,sill)*(1.-smoothstep(2.,6.4,sill));
    shade*=1.-.291*smoothstep(7.48,12.33,jamb);
    float east=1.-smoothstep(.97,3.184,length((pos-vec2(481.011,-89.09))*vec2(.836,1.03)));
    vec2 basin=pos-vec2(460.3,-81.2);
    float south=basin.y+.597*basin.x;
    float gallery=1.-smoothstep(-3.93,-.54,south+.15*knots);
    float shed=abs(basin.x-.61*basin.y+1.3);
    float slit=(1.-smoothstep(.823,1.51,shed))+.293*(1.-smoothstep(.54,1.547,abs(shed-5.512)));
    shade*=1.-.314*gallery;
    float reel=0.;
    if(channel){
     float bend=door.x-.306*door.y-.31;
     float lip=1.-smoothstep(.994,2.676,abs(bend)+.31*knots);
     float salt=grit(rail*vec2(2.04,1.11)+.477*coarse);
     shade=.799+.412*lip;
     reel=(.26+.744*lip)*(.771+.14*knots+.15*salt);
     beams=0.;sun=0.;
    }
    // Light escaping under the large strip in the eastern bay. Let the
    // wide patch break across board ends and one load-bearing brace.
    vec2 bay=pos-vec2(484.81,-86.29);
    float streak=bay.x+.736*bay.y;
    float flank=bay.y-.736*bay.x;
    float shaft=(1.-smoothstep(1.021,3.04,abs(streak)+.27*knots))*
      (1.-smoothstep(2.66,7.23,abs(flank)+.44*coarse));
    shaft*=.459+.541*smoothstep(.14,.693,abs(flank-1.76+.056*knots));
    float grainShade=.611+.271*knots+.22*lines+.121*coarse;
    float pit=1.-smoothstep(.52,2.07,abs(south+.061*knots));
    pit*=1.-smoothstep(3.17,5.54,abs(basin.x-.55*basin.y));
    c=plank*(.537+.264*h+.211*max(k,u))*shade;
    c+=vec3(.15,.071,.029)*(.156*sun+.644*beams+.763*east+.506*slit*gallery)*(.49+.41*lines+.187*douse);
    c+=vec3(.093,.059,.026)*(.79*shaft+1.07*reel+.57*pit)*grainShade;
    c+=vec3(.036,.047,.049)*brine*(.24+.76*smoothstep(.493,.788,.44*coarse+.42*scuff+.147*douse));
    c+=vec3(.047,.028,.013)*warm+vec3(.013,.037,.041)*cold;
    if(abs(glow-.012)<.0007)c=mix(c,base*(.777+.331*lines),.762);
  }else{
    vec2 cut=vec2(world.x+.732*world.z,world.y);
    float fall=grit(cut*vec2(2.91,.7)+.27*coarse);
    float soaked=smoothstep(-1.17,-.37,world.y+.341*fall);
    vec3 side=rubbed(vec3(.138,.086,.053)*(.593+.316*fall+.279*coarse),cut,true,.82);
    c=mix(side*vec3(.26,.44,.52)+vec3(.006,.02,.028),side,soaked);
  }
  if(abs(glow-.019)<.0007){
   vec2 ring=vec2(world.z+world.x*.611,world.y);
   float oil=grit(ring*vec2(1.833,3.426)+.17*coarse);
   c=base*vec3(1.083,.882,.61)*(.833+.3*oil)*(.719+.217*h+.11*k);
  }
 }
`;
export function storeGround(light){
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 const key='if(wick.w>.001)';
 if(mat.fragmentShader?.includes(key)){
  pigments(mat);
  mat.fragmentShader=mat.fragmentShader.replace(key,floorWash+key);
 }
 return mat;
}
