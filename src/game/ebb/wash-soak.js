import {schist,quarried,prepareCrag} from './river-crag.js';

// One retreating waterline for the paper, bindings and stone. The dark
// channel splits under the press. A dry fan leads to the two north paths.
const paper=`
 {
   vec2 fiber=vec2(world.x+.24*world.z,world.z-world.y*.65);
   float rag=grit(fiber*vec2(1.81,16.6))*.62+fine*.38;
   float washLine=world.y+.27+coarse*.24+rag*.086;
   float soak=1.-smoothstep(-.18,.12,washLine);
   c*=.858+.26*rag;
   c=mix(c,c*vec3(.39,.51,.59)+vec3(.005,.015,.018),soak);
   c*=1.-.18*(1.-smoothstep(.016,.073,abs(washLine-.02)));
   float pressed=smoothstep(.311,.612,paint.r);
   float northQuire=1.-smoothstep(-50.3,-49.68,world.z);
   float oldTide=mix(.64,1.51,northQuire);
   float loss=world.y-oldTide+.291*sin(1.23*world.x)+grit(fiber*2.04)*.59;
   float drained=(1.-smoothstep(-.21,.74,loss))*smoothstep(.038,.251,world.y);
   float fleck=grit(vec2(fiber.x*3.41,fiber.y*.741))+.271*grit(fiber*5.71);
   vec3 oldPaper=c*vec3(1.214,.943,.935)*(.912+.108*fine);
   oldPaper=mix(oldPaper,oldPaper*.746+vec3(.019,.016,.011),northQuire);
   oldPaper*=mix(vec3(1.),vec3(.49,.45,.52),drained);
   oldPaper*=1.-.24*(1.-smoothstep(.026,.092,abs(loss-.131)));
   oldPaper*=1.-.354*smoothstep(.838,1.161,fleck);
   c=mix(c,oldPaper,pressed);
   float drier=1.-smoothstep(.03,.221,abs(world.y));
   c*=1.+.103*pressed*drier;
 }`;
const shelf=`
 {
   vec2 loc=world.xz-vec2(321.,-36.);
   vec2 grain=vec2(loc.x-.27*loc.y,loc.y+.27*loc.x);
   vec2 strike=grain+vec2(0.,world.y*3.);
   vec2 uvWash=1.-abs(mod(strike*vec2(.051,.073)+.39,2.)-1.);
   vec3 slab=texture2D(schist,uvWash).rgb;
   float pools=grit(.284*grain)+.19*coarse+.076*fine;
   float washEdge=world.y+.45+.13*coarse;
   float soak=1.-smoothstep(-.25,.36,washEdge);
   float press=length((loc-vec2(-15.,3.3))/vec2(5.74,6.33));
   float branch=abs(loc.x+.52*loc.y+2.07+sin(.43*loc.y)*.73+pools*.73);
   float broad=smoothstep(3.,9.,-loc.y);
   float channel=min(branch,abs(loc.x-.54*loc.y-4.61+pools*.52)+1.6*(1.-broad));
   float run=1.-smoothstep(.048,.78+(.391*pools),channel);
   float footway=1.-smoothstep(3.,10.,length(loc*vec2(1.,.65)));
   float damp=smoothstep(.61,.97,pools+.39*run+.67*(1.-smoothstep(.43,1.19,press)));
   vec3 mineral=c*clamp(.726+dot(slab,vec3(.21,.32,.29)),.706,1.37);
   vec3 dryWash=mix(c,mineral,quarried)*(.85+.218*pools);
   dryWash*=vec3(1.13,1.067,1.)*(.78+.273*footway);
   float skim=max(damp*(.78-.22*footway),soak);
   c=mix(dryWash,dryWash*vec3(.32,.52,.63)+vec3(.008,.024,.032),skim);
   c+=vec3(.049,.067,.063)*smoothstep(.45,.91,grit(grain*vec2(3.,15.)))*skim;
   c*=1.-.22*(1.-smoothstep(.015,.093,channel-.21));
   c+=vec3(.077,.111,.109)*(1.-smoothstep(.014,.115,abs(world.y+1.04-.142*coarse)));
   float sunk=smoothstep(-.31,.008,world.y);
   float chalk=smoothstep(51.61,56.69,-world.z+.462*coarse)*sunk;
   float paste=smoothstep(46.,53.,-world.z)*sunk;
   c*=vec3(1.)+vec3(.27,.157,.106)*paste;
   vec3 nextBed=northLip*(.81+.323*scuff+.244*coarse);
   c=mix(c,nextBed,clamp(chalk*(.68+.205*coarse),0.,.854));
 }`;

export function washPaint(light,ground=false,landing=''){
 const m=light.material(),mark='if(wick.w>.001)';
 m.uniforms.printGain={value:0};
 if(m.fragmentShader?.includes(mark)){
   if(ground){
     prepareCrag();
     Object.assign(m.uniforms,{schist,quarried});
     const stone=landing==='Blotter'?'.181,.216,.194':landing==='Album'?'.279,.184,.116':'.166,.309,.339';
     m.fragmentShader='uniform sampler2D schist; uniform float quarried; const vec3 northLip=vec3('+stone+');\n'+m.fragmentShader;
   }
   m.fragmentShader=m.fragmentShader.replace(mark,(ground?shelf:paper)+mark);
 }
 return m;
}
export function setPiece(group,b,mat,name){
 const part=b.bake(mat);part.name=name;group.add(part);return part;
}
