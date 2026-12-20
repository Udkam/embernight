// World-space water, seen through the openings in the Sculta lock.
export const reflection = `
  float wake(vec2 v,float age) {
    float d=length(v)-age*(2.18-.136*age);
    return (1.-smoothstep(.018,.093+.028*age,abs(d))) *
      smoothstep(0.,.108,age)*(1.-smoothstep(.61,3.51,age));
  }
  vec3 tideWater(vec3 c,vec2 p,float s,float w,float f) {
    // The two mills cast long banks of shadow over the working harbour.
    // Farther south the blades of moonlight are broken up by the waves.
    // House, quay and real lantern reflections are added independently.
    vec2 yard=p-vec2(-22.61,42.38);
    float quay=(1.-smoothstep(19.,42.,abs(yard.x)))*
               (1.-smoothstep(14.,32.,abs(yard.y)));
    if(quay>.001){
      vec2 dir=vec2(.714,.7)*yard.x+vec2(.7,-.714)*yard.y;
      float curl=sin(dot(yard,vec2(.277,.436))-.18*moment)+
         .673*sin(.667*yard.y-.177*yard.x+.234*moment);
      float band=.38+.181*curl+.127*cos(.391*yard.y-.311*yard.x-.13*moment);
      float current=dir.x+1.327*curl+.317*sin(dir.y*.87+.327*s);
      float chop=sin(current*2.37+.594*curl+.366*w-.813*moment);
      float light=smoothstep(.573,1.,sin(1.8*current+.456*s-.621*moment));
      float scud=smoothstep(.384,.979,chop+.162*curl);
      vec3 harbor=mix(vec3(.038,.083,.108),vec3(.113,.212,.222),band);
      float moon=smoothstep(.017,.654,s*.519+band-.41);
      harbor+=vec3(.043,.073,.071)*(.257*w+.262*s+.494*(f-.5));
      harbor+=vec3(.143,.163,.137)*light*scud*moon*band;
      c=mix(c,harbor,quay);
    }
    vec2 delta=p-vec2(4.858,69.278);
    float age=rings-.461;
    float ring=wake(delta,age)+wake(delta,age-.698)+wake(delta,age-1.633);
    float ripples=sin(p.y*4.77+p.x*1.221+moment*.712);
    float shimmer=.052*s+(.029+.038*ripples)*w+.066*(f-.59)+.061*ripples;
    float shaft=p.x+shimmer+ring*.37;
    // Quayside reflections. The dark spaces between mullions break up as
    // each knock reaches them. The real shutter closes the same light.
    vec2 house=vec2(shaft-4.974,p.y-69.81);
    float pane=abs(fract(house.x*1.023+.5)-.5);
    float gap=abs(pane-.221);
    float windows=(1.-smoothstep(3.19,3.86,abs(house.x)))*
      (1.-smoothstep(.081,.172,gap))*(1.-smoothstep(.939,3.73,abs(house.y+w*.28)));
    float bright=1.-smoothstep(4.846,6.619,rings);
    c+=vec3(.97,.46,.11)*windows*bright*(.38+.148*w+.341*f+.071*ripples);
    c+=vec3(.974,.722,.453)*ring*(.36+.482*f);
    vec2 lock=p-vec2(.618,28.796);
    // Shop windows belong to Signs and the eastern tram, not every
    // stretch of water that happens to be at the same latitude.
    float source=min(length((p-vec2(77.1,44.6))*vec2(.947,1.06)),
                     length((p-vec2(107.2,24.1))*vec2(1.13,.94)));
    float neon=1.-smoothstep(12.8,22.7,source);
    float signpost=abs(fract(shaft*.467+.193)-.5);
    float glint=(.326+.269*w+.293*f)*neon;
    c+=mix(vec3(.018,.32,.341),vec3(.449,.097,.24),step(.39,s))*
       (.157+.97*(1.-smoothstep(.015,.152,signpost)))*glint;
    c+=vec3(.243,.09,.017)*(.69+.464*w)*smoothstep(.17,.921,f)*
       (1.-smoothstep(0.,.758,abs(abs(shaft+4.22)-1.59)))*
       (1.-smoothstep(.749,4.,abs(lock.y-5.04)));
    return c;
  }
`;

export const groveInk = `
  // Long bristle runs and a broken ink pool, swept toward the north gate.
  vec2 fibre=vec2(p.x*.69+p.y*.354,p.y*.657-p.x*.342);
  float trail=grit(fibre*vec2(1.814,.112)+canopy*.367);
  float rim=smoothstep(.448,.478,trail+coarse*.071)-smoothstep(.49,.624,trail+coarse*.071);
  float paper=smoothstep(.376,.738,leaf+.13*oxidation);
  vec3 dye=mix(vec3(.069,.158,.182),vec3(.446,.636,.548),paper);
  c=mix(c,dye,.277+.228*foliage);
  c*=1.-.27*rim;
  c+=vec3(.123,.099,.065)*smoothstep(.369,.584,grit(fibre*vec2(13.127,.204)))*
     smoothstep(.46,.811,trail)*foliage;
`;

export const cityGlass = `
  // Wet links between the real cyan threads and magenta shop signs.
  vec2 pair=vec2(world.x+.041*wet,world.z+world.x*.223);
  float tint=sin(pair.x*.734+pair.y*.128+wet*.386);
  vec3 glass=mix(vec3(.317,.018,.226),vec3(.0,.318,.411),smoothstep(-.53,.87,tint));
  float scattering=grit(vec2(pair.x*1.271,pair.y*.137));
  c=c*vec3(.917,.985,1.024)+glass*(.092+.547*scattering*scattering)*(.14+.882*wet);
  c+=vec3(.191,.152,.168)*.517*smoothstep(.692,.842,scattering);
`;

export const kiln = `
  float r=length(deck);
  float arc=atan(deck.y,deck.x+.00003);
  float spoke=sin(arc*12.+.713*oxidation);
  float firelight=(.33+.327*spoke+.191*oxidation)*smoothstep(7.5,16.6,r);
  c=mix(c*vec3(1.211,.822,.879)+vec3(.346,.127,.05)*firelight,
        c*vec3(.586,.711,.839)+vec3(.066,.048,.104)*worn,nightfall);
  float border=length(deck*vec2(.73,1.));
  float vein=1.-smoothstep(.016,.088,abs(border-11.166+.032*fine));
  c+=vec3(.543,.261,.091)*vein*smoothstep(-.51,.81,spoke)*(.701-.457*nightfall);
`;

// Brief brush wedges follow the contact point and spare the centre of play.
export const strike = `
  if(puncture.z>0.) {
    vec2 ray=(v-puncture.xy)*vec2(texel.y/texel.x,1.);
    float theta=atan(ray.y,ray.x+.00001);
    float hair=theta*31.514;
    float segment=hash(vec2(floor(hair),1.473));
    float edge=abs(fract(hair)-.49);
    float r=length(ray);
    float streak=smoothstep(.331+.263*segment,.75,r)*
       (1.-smoothstep(.008,.047+.117*segment,edge));
    c=mix(c,vec3(.984,.891,.693),puncture.z*streak*.556*smoothstep(.039,.436,segment));
    c+=vec3(.157,.111,.038)*puncture.z*exp(-r*r*33.);
  }
`;
