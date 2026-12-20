// The dye shed and the seats share an estuary. Paint the pool *before*
// the real mirror image and lamp reflections, and derive the current
// from water coordinates alone. Changing the active room cannot move it.
export const wickEstuary=`
  if(shallows.z>.5&&v.x>321.&&v.x<447.&&v.y> -92.&&v.y<14.){
    float edge=321.+.479*max(0.,-v.y-18.);
    float bank=smoothstep(edge,edge+9.91,v.x)*(1.-smoothstep(396.,414.,v.x))*
               smoothstep(-92.,-78.,v.y)*(1.-smoothstep(5.3,14.,v.y));
    float sill=mix(-8.,3.,smoothstep(405.,411.,v.x));
    float steam=smoothstep(394.,406.,v.x)*(1.-smoothstep(438.,447.,v.x))*
                smoothstep(-36.,-23.,v.y)*(1.-smoothstep(sill,sill+6.,v.y));
    bank=max(bank,steam);
    vec2 delta=v-vec2(377.14,-33.59);
    float current=delta.x-.62*delta.y+.6*sin(.73*delta.y+.171*t)+.493*grain;
    float dye=(1.-smoothstep(.316,5.17,abs(current)))*(1.-smoothstep(5.,14.,abs(delta.y)));
    float head=sin(.491*delta.x-.739*delta.y+.18*t+.592*grain);
    float rill=sin(2.733*current+.893*delta.y+.337*grain-.233*t);
    float eddy=sin(7.62*head+2.63*grain+.516*delta.x-.18*t);
    float curl=sin(6.32*grain-1.531*delta.y+.981*delta.x+.357*t);
    vec3 canal=vec3(.044,.124,.132)*(.877+.194*head+.158*grain+.083*eddy);
    canal+=vec3(.048,.082,.074)*smoothstep(1.11,2.127,head+.769*curl+.519*eddy);
    canal=mix(canal,vec3(.201,.099,.092)*(.817+.124*eddy+.163*rill+.113*grain),dye*.694);
    vec2 seat=(v-vec2(368.26,-9.71))/vec2(3.7,5.21);
    float wash=1.-smoothstep(.14,1.047,length(seat)+.071*grain);
    canal+=vec3(.085,.046,.035)*wash*smoothstep(-1.24,1.17,curl+.415*grain);
    vec2 trough=(v-vec2(373.137,-11.721))/vec2(1.6,7.841);
    float stream=1.-smoothstep(.23,1.11,length(trough)+.071*grain);
    canal+=vec3(.069,.069,.047)*stream*(.873+.311*eddy);
    warp=mix(warp,vec2(.0027*eddy+.0018*grain,.0037*curl+.0022*head),bank);
    c=mix(c,canal,bank);
  }
`;
