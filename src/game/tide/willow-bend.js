// A washed sill under the leaning tree. Grove and the north gate use
// different meshes and lighting; the flood scarp itself has one pigment.
// Use world X/Z for the shallow bed, height only for the raised east toe.
export const willowBend=`
 {
  vec2 shore=world.xz-vec2(-37.1,7.);
  float shelf=smoothstep(-6.87,-3.76,shore.y)*(1.-smoothstep(.31,3.19,shore.y));
  shelf*=smoothstep(-7.683,-2.736,shore.x)*(1.-smoothstep(6.9,9.8,shore.x));
  float crest=shore.y-.555556*(shore.x-4.1);
  float join=smoothstep(3.1,4.4,shore.x)*(1.-smoothstep(11.8,13.28,shore.x));
  shelf=max(shelf,join*(1.-smoothstep(.18,1.623,abs(crest)))*(1.-smoothstep(.147,.284,world.y)));
  if(shelf>.002){
   vec2 cut=vec2(.947*shore.x-.318*shore.y,.318*shore.x+.947*shore.y);
   float peat=grit(cut*.509+.283*scuff);
   float streak=grit(vec2(1.28*cut.x,4.294*cut.y+2.418*peat));
   float stratum=grit(vec2(4.571*cut.x+streak,1.23*cut.y+.953*peat));
   float bed=shore.x+.914*sin(.873*shore.y+1.69*peat)+.732*(streak-.478);
   float wet=1.-smoothstep(.132,2.907,abs(bed+.617)+world.y*.87);
   float erode=smoothstep(.187,.613,world.y+.29*(streak-.63)+.194*peat);
   float scum=1.-smoothstep(.028,.32,abs(bed+.738-.48*peat)-.173*stratum);
   vec3 silt=mix(vec3(.103,.118,.087),vec3(.078,.139,.123),wet);
   silt=mix(silt,vec3(.189,.147,.093),erode*.74);
   silt*=.587+.384*peat+.27*streak+.157*stratum;
   silt+=vec3(.064,.079,.048)*smoothstep(.598,.856,streak+.291*(stratum-.419))*(.31+.59*erode);
   silt+=vec3(.027,.069,.066)*scum*wet;
   silt*=.481+.519*h;
   silt+=vec3(.431,.198,.07)*warm+vec3(.042,.176,.183)*cold;
   c=mix(c,silt,shelf);
  }
 }
`;
