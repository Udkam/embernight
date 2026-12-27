export const atmosphere=`
  uniform float moment,detail,valleyVeil;
  uniform vec4 sceneBeat,forward;
  uniform vec3 morning;
  uniform vec2 distanceInk;
  vec3 waterAir(){
    return mix(vec3(.46,.62,.60),vec3(.65,.682,.585),sceneBeat.z);
  }
  float dotInk(vec2 id){
    vec3 p=fract(id.xyx*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
  }
  float granule(vec2 p){
    vec2 i=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(dotInk(i),dotInk(i+vec2(1.,0.)),f.x),
               mix(dotInk(i+vec2(0.,1.)),dotInk(i+1.),f.x),f.y);
  }
  // Diffuse light reaches the white river first, then catches the rim.
  vec3 haze(float h){
    return mix(waterAir(),morning,(.084+.41*sceneBeat.z)*smoothstep(.0,.23,h));
  }
  float spurWash(float u,float width){
    float d=abs(mod(u+1.,2.)-1.)/width;
    return 1.-smoothstep(.04,1.,d);
  }
  // Beyond the last three stone shelves, two much thinner layers of
  // pigment are suspended in the air. Keep the negative space over
  // the channel. The back layer can be seen through the split front.
  vec3 mountainAir(vec3 paper,vec3 ray,float bank,float hair){
    float h=ray.y;
    if(h<-.119||h>.142)return paper;
    float u=ray.x/max(.32,-ray.z);
    vec2 cut=vec2(u+.21*h,h);
    float thread=granule(cut*vec2(117.,17.)+bank);
    float split=detail>.5?granule(cut*vec2(399.,46.)+thread):thread;
    float dry=.62*thread+.38*split;
    float fine=1.-.76*smoothstep(.01,.31,valleyVeil);
    float a=u+distanceInk.x+.018*(dry-.5)*fine;
    float b=u+distanceInk.y+.014*(split-.5)*fine;
    float farTop=.074*spurWash(a+.115,.139)+.031*spurWash(a+.163,.037)
      +.025*spurWash(a+.093,.026)+.079*spurWash(a-.197,.163)
      +.023*spurWash(a-.118,.054)+.069*spurWash(a+.504,.22);
    float toe=.052*spurWash(b+.253,.174)+.038*spurWash(b+.214,.042)
      +.073*spurWash(b-.126,.082)+.039*spurWash(b-.068,.034)
      +.074*spurWash(b-.343,.165)+.032*spurWash(b+.042,.047);
    float rough=(.023*(thread-.5)+.009*(split-.5))*fine;
    float high=1.-smoothstep(-.004,.005,h-farTop+.014+rough);
    float low=1.-smoothstep(-.002,.003,h-toe+.041+.67*rough);
    float diagonal=h-.113*u+.018*(bank-.5)+.009*(hair-.5);
    float ribbon=1.-smoothstep(.002,.023,abs(diagonal+.012));
    float fork=1.-smoothstep(.0,.009,abs(diagonal+.032+.007*dry));
    vec3 cool=mix(vec3(.158,.307,.338),vec3(.373,.411,.377),sceneBeat.z);
    vec3 stone=mix(cool,vec3(.481,.527,.524),.68*dry);
    float back=high*smoothstep(-.036,.051,h)*(.39+.17*dry);
    float front=low*smoothstep(-.066,.004,h)*(.64+.19*dry);
    vec3 c=mix(paper,stone,back*(1.-.62*ribbon));
    c=mix(c,cool,front*(1.-.38*fork));
    float mist=(.43*ribbon+.31*fork)*smoothstep(-.088,-.032,h);
    c=mix(c,paper,mist*(.52+.48*hair));
    // A meandering stroke of reserved paper leads from the reflected
    // peaks back into the lit gap, even as the player crosses a seam.
    float bend=h+.053;
    float river=abs(u-.031-.031*sin(78.*bend+.83*bank));
    float pool=1.-smoothstep(.003,.023-.24*min(0.,h),river);
    float wash=pool*smoothstep(-.114,-.058,h)*(1.-smoothstep(-.036,.006,h));
    return mix(c,vec3(.942,.87,.712),.39*wash*(.48+.52*hair));
  }
  // Water and sky use one angular wash. At the far clip they sample
  // exactly the same colour, including the horizontal gaps in the mist.
  vec3 daylight(vec3 ray){
    float high=smoothstep(.011,.24,ray.y);
    vec2 p=vec2(ray.x-.21*ray.z,ray.y);
    float shift=moment*.003;
    float bank=granule(p*vec2(5.4,13.6)+vec2(shift,0.));
    float hair=granule(p*vec2(11.6,96.)+vec2(shift*3.2,bank*2.4));
    float cloud=smoothstep(.39,.78,.64*bank+.36*hair);
    vec3 blue=mix(vec3(.332,.543,.606),vec3(.569,.646,.649),sceneBeat.z);
    vec3 sheet=mix(vec3(.814,.792,.698),vec3(.96,.842,.692),sceneBeat.z);
    float band=smoothstep(-.086,-.024,ray.y+.013*(bank-.5));
    // On a lifted wide shot the open water extends past the shoulders.
    // Continue the same cloud wash below the horizon in both shaders,
    // leaving the letter, heron and central channel in their own light.
    float flank=abs(dot(ray.xz,vec2(-forward.z,forward.x)));
    float outer=valleyVeil*smoothstep(.22,.46,flank)*(1.-smoothstep(-.27,-.086,ray.y));
    float pool=smoothstep(.34,.76,.61*hair+.39*bank);
    vec3 lake=waterAir()+outer*(vec3(.129,.097,.064)*pool-vec3(.16,.184,.146)*(.21+.69*bank));
    vec3 c=mix(lake,sheet,band);
    c=mix(c,blue,high);
    c=mix(c,vec3(.527,.621,.609),.43*cloud*band);
    float light=1.-smoothstep(.021,.39,abs(ray.x-.034));
    c+=vec3(.091,.08,.056)*light*band*(1.-high);
    c=mountainAir(c,ray,bank,hair);
    // The white of the unpainted sheet becomes a pearl sun after the seal.
    float dist=length(ray-normalize(vec3(.10,.042,-1.)));
    float disc=1.-smoothstep(.017,.019,dist);
    float glow=1.-smoothstep(.022,.16,dist);
    c=mix(c,morning,(glow*.61+disc*.39)*sceneBeat.z);
    c+=vec3(.06,.076,.112)*disc*sceneBeat.z;
    return c;
  }
`;
