// These are the actual millrace and bath, sampled ahead of the mirror.
// Reflections from a closed screen and an open channel remain different.
export const reelEstuary=`
   if(shallows.z>.5&&v.x>432.&&v.x<509.&&v.y> -119.&&v.y< -55.){
    float edge=smoothstep(432.,448.,v.x)*(1.-smoothstep(495.,509.,v.x))*
      smoothstep(-119.,-106.,v.y)*(1.-smoothstep(-71.,-55.,v.y));
    vec2 arm=v-vec2(459.84,-80.93);
    vec2 run=vec2(dot(arm,vec2(.857,-.515)),dot(arm,vec2(.515,.857)));
    float wash=1.-smoothstep(.52,1.27,length(run/vec2(4.5,1.39))+.059*grain);
    float bow=sin(.85*run.x+.33*t+1.713*grain);
    float fine=sin(run.y*9.42+1.6*grain+.715*bow+.47*t);
    float lead=sin(1.22*run.y+.7*grain+.6*bow-.15*t);
    float curl=sin(3.27*run.y+2.711*lead+.154*t+.3*rip);
    vec3 water=vec3(.039,.102,.113)*(.95+.135*lead+.161*grain+.068*curl);
    water+=vec3(.037,.062,.068)*smoothstep(1.52,2.83,lead+.78*curl+.64*bow+grain);
    water+=vec3(.148,.064,.018)*wash*(.86+.26*grain+.22*lead+.25*fine);
    warp=mix(warp,vec2(.0022*curl+.002*grain,.0027*lead+.0019*fine),edge);
    c=mix(c,water,edge);
   }
`;
