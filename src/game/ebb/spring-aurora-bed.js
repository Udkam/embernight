// Inside pondPaint, before actor reflections, branch images and combat
// marks. Reuse the surveyed lip, the pool clock and the four seat hollows
// on the landings too. No drifting noise field or screen-space rings.
export const springPondMargin=`
  {
   float shore=1.-smoothstep(11.8,15.,length(q*vec2(.83,1.)));
   float wetStone=1.-smoothstep(.09,1.36,line+.38*(loam-.5));
   float shallows=smoothstep(-2.65,-.08,line+.23*curl);
   float bankFoot=1.-smoothstep(.01,1.37,edge+.41*(loam-.5));
   float toe=hollow+.119*(curl-.5)+.071*(loam-.5);
   float contact=1.-smoothstep(-.16,.53,toe);
   float skirt=max(contact,bankFoot);
   float outerPool=smoothstep(1.96,5.88,length(q+vec2(.4,1.)));
   float edgeInk=.79*loam+.21*ripple;
   // A shallow shelf can still be seen beneath the water. Let the darker
   // blue centre stay quiet under the gardener's feet and the red tells.
   vec3 china=vec3(.041,.169,.221)+vec3(.062,.087,.064)*(tide-.39);
   china+=vec3(.014,.044,.049)*curl;
   vec3 clayBed=mix(soil,china,water*(1.-shallows)*(.17+.24*battle));
   clayBed*=1.-.146*wetStone*(1.-water)-.21*skirt;
   clayBed+=vec3(.009,.035,.022)*shallows*water*edgeInk;
   float rim=abs(line+.081+.095*(loam-.5)+.053*(ripple-.5));
   float under=1.-smoothstep(.035,.532,rim);
   clayBed*=1.-.18*under;
   float shoal=max(skirt,max(under,shallows*wetStone));
   if(shoal>.011&&shore>.001){
    float dapple=grit(q*vec2(2.89,3.67)+.53*curl);
    float sediment=smoothstep(.49,.81,.53*dapple+.47*loam);
    float stoneLine=abs(line-.43-.36*(tide-.5)+.31*(dapple-.5));
    float moss=(1.-smoothstep(.051,.47,stoneLine))*sediment;
    clayBed=mix(clayBed,vec3(.071,.123,.085),.52*moss);
    float stroke=1.-smoothstep(.008,.068,rim+.036*(dapple-.5));
    float light=smoothstep(.37,.84,.47*dapple+.53*curl);
    float glint=(1.-.63*battle)*(.34+.66*outerPool);
    clayBed+=vec3(.193,.255,.227)*glint*stroke*light;
    // A few short, broken curls touch the low stone feet. Keep the
    // seams quiet on dry slabs and avoid anything like a warning circle.
    float bend=toe-.068+.074*sin(q.y*6.12+.47*s)+.076*(dapple-.5);
    float wake=1.-smoothstep(.008,.084,abs(bend));
    clayBed+=vec3(.203,.307,.276)*wake*water*light*glint;
    clayBed+=vec3(.043,.067,.062)*shoal*light*wetStone*(.49+.51*ripple);
    clayBed*=1.+.149*(dapple-.5)*shoal;
   }
   float gap=1.-smoothstep(-.081,.134,toe);
   clayBed*=1.-.23*gap-.115*bankFoot;
   soil=mix(soil,clayBed,shore);
  }
`;

// Narrow, canted mineral seams, moss on the upper planes, a darker
// submerged face and a thin wet glint. The drying loft shares the wall
// batch but retains its original treatment above the bank.
export function wetGardenStone(m){
 if(!m.fragmentShader)return m;
 const marker='if(wick.w>.001)';
 m.fragmentShader=m.fragmentShader.replace(marker,`
  if(world.y<1.06){
    vec3 stonePoint=world-vec3(265.,0.,-139.);
    float worn=smoothstep(.16,.78,n.y);
    float wet=1.-smoothstep(.023,.47,world.y+.136*(coarse-.5));
    vec2 vein=vec2(stonePoint.x-.31*stonePoint.z,world.y+.101*stonePoint.x+.182*stonePoint.z);
    float cut=grit(vein*vec2(1.44,9.82)+.31*coarse);
    float seam=1.-smoothstep(.011,.071,abs(cut-.62));
    float broken=smoothstep(.37,.73,scuff);
    float chalk=seam*broken;
    float moss=worn*smoothstep(.51,.736,.48*cut+.52*coarse);
    vec3 rock=mix(c,c*vec3(.483,.733,.874)+vec3(.013,.036,.038),.83*wet);
    rock*=.811+.26*cut+.099*scuff;
    rock=mix(rock,vec3(.128,.182,.11)*(.71+.37*h),.48*moss);
    rock+=vec3(.064,.076,.061)*chalk*(.46+.54*h);
    float brim=1.-smoothstep(.011,.108,abs(world.y-.091+.06*(cut-.47)));
    rock+=vec3(.084,.173,.162)*brim*broken;
    c=mix(c,rock,1.-smoothstep(.61,1.06,world.y));
  }
  `+marker);
 return m;
}
