// The deep river only. The theatre still paints the bank reflection,
// the returned blossom and the advancing daylight over this colour.
export const springCurrent=`
  // Four neighbouring dabs of ink, blended before the current bends them.
  float springWash(vec2 p){
    vec2 cell=floor(p),q=fract(p);
    vec4 k=vec4(cell,cell+1.);
    vec4 dye=fract(k.xzxz*.1031+k.yyww*.11369);
    dye*=dye+33.33;
    dye=fract(dye*(dye+1.));
    q=q*q*(3.-2.*q);
    vec2 pair=mix(dye.xy,dye.zw,q.y);
    return mix(pair.x,pair.y,q.x);
  }

  vec3 springCurrent(vec2 pt,float t,float quality,out float fleck){
    // A low camera sees metres of water in the last few pixels. Fade the
    // narrow strokes there before the broad blue pools disappear into mist.
    vec2 span=fwidth(pt);
    float pixel=max(span.x,span.y);
    float eddies=1.-smoothstep(.157,.61,pixel);
    float detail=1.-smoothstep(.052,.229,pixel);
    vec2 p=pt-vec2(249.,-114.);
    vec2 drift=sin(vec2(.713*p.x+.21*p.y,.336*p.x-.583*p.y)+vec2(.316,-.272)*t);
    float bed=springWash(p*.203+.171*drift);

    // Shoals around the ferry, petal court, rain house and flowering pool.
    // The old flume also leaves a shallow shelf under the low crossing.
    vec2 a=p+vec2(22.,-23.),b=p+vec2(26.,13.);
    vec2 c=p-vec2(22.,16.),d=p-vec2(16.,-25.);
    float bank=min(min(dot(a,a),dot(b,b)),min(dot(c,c),dot(d,d)));
    vec2 mill=(p-vec2(.1,13.8))*vec2(.84,1.71);
    bank=min(bank,dot(mill,mill)+65.);
    float shoal=1.-smoothstep(61.,283.,bank+79.*(bed-.5));
    vec3 pool=mix(vec3(.074,.231,.277),vec3(.124,.354,.334),shoal);
    pool+=vec3(.068,.139,.112)*(bed-.47);

    // The outgoing water and the reflected chop cross at different angles.
    // The first carries broad strokes. The second tears their crests apart.
    vec2 q=p+drift*vec2(.43,.51)+vec2(.69,-.81)*(bed-.5);
    float run=springWash(vec2(.77*q.x+.29*q.y,2.23*q.y-.93*q.x)-t*vec2(.13,.62));
    float crossFlow=springWash(vec2(.91*q.x-.57*q.y,1.83*q.x+3.85*q.y)-t*vec2(-.21,1.07));
    float wave=(run-.5)*eddies;
    float chop=(crossFlow-.5)*detail;
    pool+=vec3(.057,.106,.117)*wave+vec3(.056,.081,.082)*chop;
    float crest=smoothstep(.026,.297,wave)*smoothstep(.089,.296,chop);
    float foam=0.;
    if(quality>.5&&detail>0.){
      float grain=springWash(vec2(1.87*q.x+.49*q.y,8.21*q.y-2.16*q.x)+vec2(.57,-1.83)*t);
      float rim=1.-smoothstep(.019,.137,abs(wave+.23*chop-.177));
      foam=rim*smoothstep(.482,.82,grain)*detail*(.61+.39*shoal);
    }
    fleck=min(1.,.47+.23*wave+.18*chop+.34*crest+.37*foam);
    return pool+vec3(.173,.22,.194)*crest+vec3(.206,.217,.169)*foam;
  }`;
