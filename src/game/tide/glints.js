// Light is attached to whole rooms and receives the same dirt, shadowing
// and glaze as the solids beneath it. No billboard follows the camera.
export const lightPlates={
  Glass:1, Kiln:2, Beacon:3, Signs:4, Radio:4, Tram:4, Loom:4,
  Ink:5, Falls:5, Bamboo:5, ReedHall:5, Scribe:5, School:6, Ferry:6,
  Pharmacy:7,Drums:7,Opera:7,Sluices:7,Keel:8,
};
export const wardLight=`
  float district=printLight.x;
  float progress=printLight.y;
  float fired=printLight.z;
  if (district==1.) {
    // Projection of the 18 panes in the round window. The gnomon casts
    // a smaller, counter-rotating rose when the flowers open.
    vec2 q=(deck+vec2(.42,-.35))*vec2(.812,1.);
    float r=length(q);
    float a=atan(q.y,q.x+.0004)+.154+.037*sin(time*.67)+progress*.361;
    float lobes=cos(18.*a), buds=cos(6.*a+.74);
    float edgeR=6.611+.64*buds+1.36*fired;
    float petal=abs(sin(9.*a))+.283*abs(r-4.03-.48*buds)-.86-.231*progress;
    float bloom=1.-smoothstep(.02,.14,petal);
    float lead=smoothstep(.043,.19,abs(r-4.14-.586*lobes))*smoothstep(.062,.221,abs(sin(9.*a)));
    float pane=(1.-smoothstep(edgeR-.53,edgeR,r))*smoothstep(.314,1.344,r);
    vec3 ruby=vec3(.71,.12,.251),citrine=vec3(.667,.362,.039),blueGlass=vec3(.074,.315,.712);
    vec3 caustic=mix(ruby,blueGlass,smoothstep(-.461,.4,sin(6.*a+.4)));
    caustic=mix(caustic,citrine,smoothstep(.07,.91,cos(3.*a-.126*r)));
    vec3 dazzle=mix(vec3(.05,.58,.487),vec3(.662,.27,.51),smoothstep(.01,.86,sin(10.*a+r)));
    float flare=1.-smoothstep(.05,.18,abs(r-2.17-.952*cos(6.*a-.72*progress)));
    c=c*vec3(.711,.754,.938)+pane*(caustic*bloom*lead+dazzle*.285*(1.-bloom))*
       (.331+.361*fired+.51*progress)*(.531+.639*scuff)+dazzle*flare*.74;
    c+=vec3(.677,.477,.15)*(1.-smoothstep(.018,.143,abs(r-edgeR+.381)))*.681;
  } else if (district==2.) {
    // Kintsugi. Two irregular seam systems run at distinct scales, with
    // a hot pulse travelling from the cracked cup to the stacks.
    vec2 q=deck*.419+.153*vec2(coarse,scuff);
    vec2 f=fract(q),tile=floor(q);
    float first=6.3,second=6.3;
    for(int k=-1;k<=1;k++) for(int j=-1;j<=1;j++) {
      vec2 cell=vec2(float(j),float(k));
      vec2 center=cell+.5+.371*sin(vec2(2.482,7.52)+mat2(3.51,8.941,-5.368,2.61)*(tile+cell));
      float dd=length(center-f);
      second=min(second,max(first,dd));first=min(first,dd);
    }
    float joint=(second-first)/.419;
    float r=length(deck*vec2(.83,1.13));
    float heat=max(exp(-abs(r-(progress*12.28))*.933)*fired,
       (.183+.34*fired)*(.69+.32*sin(.77*r-time*2.59)));
    float cover=mix(.174,.76+.233*coarse,1.-smoothstep(11.21*progress-.216,11.21*progress+.677,r));
    float crack=1.-smoothstep(.021,.149,joint);
    float edge=(1.-smoothstep(.073,.414,joint))*.64+.36*crack;
    c*=vec3(1.262,.913,.719);
    c+=vec3(1.,.294,.025)*edge*cover*heat;
    c+=vec3(.996,.793,.272)*crack*cover*(.286+.933*heat);
    c+=vec3(.493,.165,.051)*exp(-abs(deck.y+9.22)*.38)*(.511+.428*cos(deck.x))*(.7+.3*flame);
  } else if (district==3.) {
    vec2 q=deck-vec2(-2.14,-14.452);
    float r=length(q), a=atan(q.x,q.y+.0001);
    float shaft=smoothstep(.977,.998,cos(a-printLight.y));
    float arc=abs(length(deck)-6.771);
    float splay=(1.-smoothstep(.0,.141,arc))*(.683+.317*cos(24.*a));
    c=c*vec3(1.12,.98,.922)+vec3(.411,.258,.067)*shaft*(.427+scuff);
    c+=vec3(.457,.342,.153)*splay+vec3(.073,.154,.256)*shaft;
  } else if (district==4.) {
    // Two light boxes reflected in a rain-slick street. Horizontal
    // discontinuities change with the rain and remain rooted to the signs.
    vec2 q=deck+vec2((drybrush-.5)*1.07,.016*time);
    float edge=abs(q.x+.481*q.y);
    float noise=grit(vec2(q.x*.37,q.y*6.7+time*.39));
    float pools=smoothstep(.17,.61,noise*.45+.55*coarse)+.216;
    float lanes=exp(-.51*abs(edge-5.116))+.37*exp(-1.372*abs(edge-2.623));
    vec3 neon=mix(vec3(.04,.371,.512),vec3(.491,.076,.362),smoothstep(-.24,.87,sin(q.x*1.627+q.y*.28)));
    c=c*vec3(.813,.764,1.224)+neon*lanes*pools*(.314+.24*fired)*printLight.w;
    c+=vec3(.016,.042,.08)*printLight.w*(.861+cos(4.6*q.x+.681*q.y))*pools;
    c+=neon*.188*exp(-abs(deck.y+8.4)*.43);
  } else if (district==5.) {
    // Long fibres, ink pools and flecks of gold leaf.
    float dry=grit(vec2(deck.x*1.76,deck.y*11.01));
    float pigment=grit(deck*.36+vec2(.117*sin(time*.314),.22*dry));
    float fringe=smoothstep(.26,.61,cloud*.61+pigment*.47);
    float ink=1.-smoothstep(.08,.283,abs(.441-pigment));
    float eddy=cos(length(plane)*4.271-time*.747+3.43*coarse);
    c=mix(c,c*vec3(.837,1.052,1.04),.725);
    c=mix(c,vec3(.678,.764,.67),.218*fringe*ink*(.61+.39*dry));
    c+=vec3(.136,.107,.051)*step(.721,dry)*step(.72,eddy);
    c+=vec3(.04,.054,.037)*smoothstep(.878,.98,eddy)*fringe;
  } else if (district==6. || district==7. || district==8.) {
    float grille=smoothstep(.17,.55,cos((deck.x-.328*deck.y)*2.861+.122*scuff));
    float window=exp(-abs(deck.y+5.123)*.351)*(.515+.485*grille);
    c*=district==6.?vec3(1.166,1.012,.992):vec3(1.087,.863,1.023);
    c+=vec3(.352,.163,.052)*window*(.49+.723*coarse)*flame;
    c+=vec3(.181,.031,.019)*exp(-abs(sin(.414*deck.x))*7.)*wet;
  }
`;

// Cut along the camera ray. The room floor stays solid and only intervening
// masonry disappears. The fine stipple softens the edge without sorting glass.
export const sightline=`
    if (kind<.5 && peel>=0. && world.y>.531 && walkers[0].w>.01) {
      for (int i=0;i<4;i++) {
        vec4 q=walkers[i];
        if(q.w<.01) break;
        vec3 offset=(viewMatrix*vec4(world-q.xyz,0.)).xyz;
        if(offset.z>2.519 && world.y>q.y-.56) {
          float k=length(offset.xy*vec2(.821,1.));
          float grain=fract(52.982*(fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))));
          if(k<q.w+grain*.862)discard;
        }
      }
    }
`;
