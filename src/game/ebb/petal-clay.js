// The old path surfaces are up to .024 m apart at the buried ends.
// Bind their pigments to XY on the map, independent of floor elevation,
// slope normals and paint underneath. Blend out well before the puzzle.
export const sharedLoam=`
 {
  vec2 bank=world.xz-vec2(223.,-127.);
  float east=abs(bank.y+2.088+.171*(bank.x-7.308));
  float reed=abs(bank.x-.839-.2085*(bank.y-7.554));
  float ship=abs(bank.x+2.763+.4352*(bank.y-7.08));
  float fork=min(ship,reed);
  float flank=1.-smoothstep(2.56,3.66,east);
  float forked=1.-smoothstep(2.89,3.76,fork);
  float upper=flank*smoothstep(6.783,9.69,bank.x)*(1.-smoothstep(10.71,14.862,bank.x));
  float lower=forked*smoothstep(6.756,9.28,bank.y)*(1.-smoothstep(10.613,15.74,bank.y));
  float joint=max(upper,lower)*smoothstep(-.326,-.061,world.y);
  if(joint>.001){
   float stain=grit(bank*vec2(.732,.533));
   float vein=grit(bank*vec2(2.157,3.436)+.351*stain);
   float edgeDistance=upper>lower?east:fork;
   float margin=smoothstep(.712,2.868,edgeDistance+.76*(stain-.5)+.438*(vein-.5));
   vec3 soil=mix(vec3(.412,.311,.216),vec3(.113,.141,.121),margin);
   soil*=.715+.316*stain+.247*vein;
   soil=rubbed(soil,bank,false,.682);
   soil=gardenSlates(world.xz,soil,1.-margin,.19+.32*margin,1.,.92);
   c=mix(c,soil*(.653+.347*h)+vec3(.052,.031,.015)*warm,joint);
  }
 }`;
