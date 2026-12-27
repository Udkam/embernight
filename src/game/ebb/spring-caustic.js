// Additive light in world metres. The ground pass supplies the wet grain
// and owns the exposure, so neither the camera nor the HUD moves the silk.
export const springCaustic=`
vec3 springCaustic(vec3 world,vec2 foot,float age,float power,float fray){
  if(power<=0.||age<=0.||age>=5.8)return vec3(0.);
  float x=world.x-foot.x;
  float z=world.z-foot.y;
  float rr=x*x+z*z;
  if(rr>=100.||rr<=.0324)return vec3(0.);

  // A small intake at the paws opens into the actual advancing tide.
  // The radius only gates the light. No radial stripe is ever painted.
  float r=sqrt(rr);
  float run=max(0.,age-.55);
  float front=run*(14.+4.09*run);
  float lead=1.92-.56*smoothstep(.06,.47,age);
  float reach=min(10.,front+lead);
  if(r>=reach)return vec3(0.);
  float edge=1.-smoothstep(.62*reach,reach,r);
  float film=power*edge*smoothstep(.18,.47,r)*(1.-smoothstep(4.75,5.8,age));
  float surge=1.-smoothstep(.22,1.73,abs(front-r));

  // Shear the light along the paving. Long folds carry a second, finer
  // stream which intermittently joins the first and slips out again.
  float along=.866*x-.5*z;
  float across=.5*x+.866*z;
  float t=age-.074*r;
  float roll=sin(.84*along+.52*across-1.17*t);
  float drift=sin(1.46*along-.66*across+.8*roll+.92*t);
  float bend=across+.91*roll+.374*drift;
  float eddy=sin(2.47*bend+.67*along-2.08*t);
  float streak=sin(1.37*bend+.39*eddy+.42*t);
  float pull=sin(1.09*along-.56*across+.89*t);
  float fold=streak-.48*pull-.21*drift;
  float gap=abs(fold);
  float plume=1.-smoothstep(.04,.53,gap);
  float silk=1.-smoothstep(.016,.136,gap);
  float split=abs(fold+.204+.171*eddy);
  float hair=1.-smoothstep(.008,.083,split);

  // Gaps in the reflected streaks keep the dark, worn stone readable.
  // A travelling highlight catches the damp cuts before the dry face.
  float wet=clamp(fray,0.,1.);
  float sweep=sin(2.12*along+.93*bend+1.71*eddy-3.83*t);
  float openLight=smoothstep(-.72,.61,.66*pull+.43*eddy+.37*sweep);
  float glint=smoothstep(.18,.94,sweep);
  float fine=silk*(.58+.42*glint)+.49*hair*openLight;
  float seam=smoothstep(.52,.89,wet)*plume*(.31+.69*glint);
  float light=(.29+.71*openLight)*(.63+.37*wet);
  float gold=film*(light*(.15*plume+.63*fine)+.17*seam);
  float bright=film*light*(.19*glint+.22*surge)*fine;
  return vec3(gold+bright,.492*gold+.844*bright,.098*gold+.417*bright);
}`;
