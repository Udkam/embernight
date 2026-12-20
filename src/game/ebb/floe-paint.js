import * as T from '../../vendor/three.min.js';
import {floePlate,windows} from './floe-street.js';

// Carry the light of each shutter out onto the sunken sill. These are
// small patches in the submerged geometry, not lamps on the walking plane.
const panes=windows.map(([x,z],i)=>`
   delta=q-vec2(${x},${z});
   ember=max(ember,${i?'':'floeState.x*'}(1.-smoothstep(.2,3.29,dot(delta,delta))));
`).join('');

// The submerged facades are opaque and have real depth. A single thin
// skin is drawn over the street before particles. It takes the hero's
// shadow and writes the same flat depth as the playable lake.
const frozen=`
 {
  vec2 q=world.xz-floeBasin.xy;
  vec2 toe=world.xz-floeBasin.zw;
  float calm=1.-floeState.z;
  vec2 ice=vec2(.936*q.x-.351*q.y,.351*q.x+.936*q.y);
  float plum=grit(.34*ice),salt=grit(ice*vec2(.543,1.307)+.63*plum);
  float wind=grit(ice*vec2(.236,.527)+.278*plum);
  float air=grit(ice*vec2(1.61,1.893)+.21*salt);
  float silt=grit(.163*ice+.14*wind);
  float drift=plum*.65+salt*.26+.09*wind;
  float farBank=smoothstep(6.6,10.83,length(q*vec2(.877,1.109))+(drift-.39)*3.13);
  float streak=1.-smoothstep(.06,.41,abs(ice.y+2.151+.271*plum+ice.x*.168));
  float breath=smoothstep(.523,.889,drift+.136*farBank+.047*wind);
  float rim=farBank*(.51+.29*wind+.26*plum);
  float crystal=smoothstep(.59,.882,air+.11*wind)*breath;
  float shade=smoothstep(.23,.81,silt+.13*drift-.08*salt);
  // The timber at the end of the winding-house walk and the runners
  // from the south are caught in deeper, aerated ice. Their immersed
  // square ends disappear before the much clearer line of paper windows.
  vec2 splice=q+vec2(6.772,3.449);
  float seam=dot(splice,vec2(-.8,-.6));
  float lip=abs(dot(splice,vec2(-.6,.8))-.21);
  float west=(1.-smoothstep(-6.21,-5.49,q.x+.26*(salt-.5)))*
     (1.-smoothstep(1.37,3.39,seam+.56*plum))*(1.-smoothstep(2.217,3.57,lip+.39*wind));
  float south=smoothstep(5.46,7.21,q.y+.73*(salt-.5))*
     (1.-smoothstep(2.46,4.36,abs(q.x-.122*q.y)+.26*wind));
  float packed=max(west,south);
  float frost=breath*.279+.224*rim+.09*crystal+.049*streak;
  vec3 wash=mix(vec3(.091,.236,.266),vec3(.217,.371,.382),shade);
  wash+=vec3(.061,.055,.034)*wind+.021*salt;
  wash=mix(wash,vec3(.531,.673,.697),frost);
  wash+=vec3(.061,.067,.063)*crystal;
  wash*=.814+.16*scuff+.225*h;
  float clearIce=.308+.188*breath+.211*rim;
  // A pale cap lies over the colder cracks under the surface. The
  // pressure line is irregular, unclosed, and never echoes a targeting ring.
  vec2 rule=vec2(ice.x-.802,ice.y-.62);
  float fault=abs(rule.y-.472*abs(rule.x+1.16)+.134*abs(rule.x-4.)+.098*(salt-.34));
  float split=(1.-smoothstep(.011,.043+fwidth(fault),fault))*smoothstep(.28,.694,plum+.093*wind);
  float branch=abs(rule.y+.72*(rule.x-4.03)+.161*plum);
  split+=.74*(1.-smoothstep(.016,.086,branch))*smoothstep(2.28,3.993,rule.x)*(1.-smoothstep(4.43,6.094,rule.x));
  wash+=vec3(.202,.241,.248)*split;
  float nearSlip=1.-smoothstep(.22,2.91,length(toe));
  float plate=floeState.y;
  wash+=nearSlip*plate*vec3(.33,.177,.058)*(.722+.278*wind);
  clearIce+=.228*floeState.z+.347*split;
  clearIce-=nearSlip*plate*.158;
  clearIce=mix(clearIce,.988,packed);
  c=wash*(.82+.18*calm);
  cutaway=clamp(clearIce,.222,.988);
 }
`;
const drowned=`
 {
  vec2 q=world.xz-floeBasin.xy;
  float silt=grit(.41*q+.12*scuff);
  float depth=clamp(-world.y*.893,0.,1.);
  vec3 grain=mix(c,paint,.056);
  float jade=dot(grain,vec3(.27,.56,.17));
  c=mix(grain,vec3(.035,.109,.126)+jade*.618,.219+.46*depth);
  c*=1.044+.323*silt;
  float ember=0.;
  vec2 delta;
  ${panes}
  c+=vec3(.216,.104,.036)*ember*(.818+.261*scuff)*(1.-.56*floeState.z);
  if(glow>.45){
   float on=glow>.863?floeState.x:1.;
   float warmth=(1.-.491*floeState.z)*on;
   c=mix(vec3(.039,.097,.113),vec3(.951,.631,.291)*(.817+.187*silt+.147*scuff),warmth);
   c+=warmth*vec3(.078,.088,.059)*scuff;
  }
 }
`;
function coat(mat,code,basin,state){
 mat.uniforms.printGain={value:0};
 mat.uniforms.floeBasin=basin;
 mat.uniforms.floeState=state;
 const tag='if(wick.w>.001)';
 if(mat.fragmentShader?.includes(tag))mat.fragmentShader=
  'uniform vec4 floeBasin; uniform vec3 floeState;\n'+mat.fragmentShader.replace(tag,code+tag);
}
export function floeGlaze(o,note,light){
 const basin={value:new T.Vector4(o.x,o.y,note.x,note.y)},state={value:new T.Vector3()};
 const roof=light.material(),glass=light.material();
 coat(roof,drowned,basin,state);coat(glass,frozen,basin,state);
 glass.side=T.FrontSide;glass.transparent=true;glass.depthWrite=true;
 return {glass,roof,draw(q,combat){state.value.set(q.light,q.pressure,Number(!!combat));}};
}

export function clearSlab(b,o,h=.002,c='273638'){
 // Each edge faces the room centre. A fan from an outline corner would
 // cut across the concave bite at either end of the surveyed ice.
 for(let i=0;i<o.edge.length;i++)b.cap([[0,0],o.edge[i],o.edge[(i+1)%o.edge.length]],h,c);
}
export function fissure(b,note,o,lit){
 const x=note.x-o.x,z=note.y-o.y;
 const at=([u,v])=>[x+u,z+v];
 for(let j=0;j<floePlate.length;j++){
  const a=at(floePlate[j]),d=at(floePlate[(j+1)%floePlate.length]);
  if(lit){
   if(j===1||j===6)continue;
   b.line(a,d,.037,.011,'bf9656',.378);
  }else{
   b.line(a,d,.088,.006,'172529');
   b.line(a,d,.029,.008,'467282');
  }
 }
 const split=[[.044,.09],[.647,.03],[.974,-.317],[1.322,-.417],[1.536,-.818]];
 for(let j=1;j<split.length;j++)b.line(at(split[j-1]),at(split[j]),lit?.066:.102,lit?.012:.007,lit?'e2b667':'233c40',lit?.519:0);
}
