import {CanvasTexture,Vector4} from '../../vendor/three.min.js';

// Only the earthen courts share this wash. Other rooms and the fired
// cobalt of the last chamber keep their own ink and texture budget.
const slip={value:null},laid={value:0};
let pending=false;
function kaolin(){
 if(pending||typeof Image==='undefined')return;
 pending=true;
 const file=new Image();
 file.decoding='async';
 file.onload=()=>{
  const ink=new CanvasTexture(file);
  ink.anisotropy=4;ink.name='WashedKaolin';
  slip.value=ink;laid.value=1;
 };
 file.onerror=()=>{pending=false;};
 file.src=new URL('./potters-slip.png',import.meta.url).href;
}

// The two raised beds do not meet in the centre. A pale stream leaves
// the headrace, feeds the coarse pan and sinks down the existing tread.
// Follow the axis of the plank doors where the slip enters the shed.
const surface=`
 if(n.y>.71&&abs(rough-.761)<.004&&world.x<412.&&world.z<43.){
  vec2 a=world.xz-vec2(353.043,18.5);
  float t=slipwork.x;
  float ed=.629*grit(a*.48)+.271*grit(a*1.771)+.1*grit(a*5.72)-.5;
  float coarseYard=1.-smoothstep(8.41,20.91,a.x+.623*ed);
  float extent=(1.-smoothstep(46.51,56.94,a.x+1.045*ed))*(1.-smoothstep(15.48,24.33,a.y+2.51*ed));
  vec2 sweep=mat2(.936,-.352,.352,.936)*a;
  vec2 st=(vec2(sweep.x+.72*sin(.53*sweep.y),sweep.y+1.38*sin(.27*sweep.x))+.34*ed)/16.948;
  vec3 body=texture2D(kaolin,1.-abs(mod(st+vec2(.653,.47),2.)-1.)).rgb;
  vec2 grain=mat2(.504,-.864,.864,.504)*st;
  vec3 paste=texture2D(kaolin,1.-abs(mod(grain*1.633+.316,2.)-1.)).rgb;
  vec3 peel=mix(vec3(.41,.416,.412),mix(body,paste,.152+.25*grit(a*.34)),laid);
  float stepWet=1.-smoothstep(.036,.798,world.y+.694);
  float fall=a.y+2.146-.157*a.x-.91*sin(a.x*.37)+.393*ed;
  float branch=(a.x-2.991)*.441-a.y*.52+2.34+.849*sin(.328*a.y)+.267*ed;
  float swale=min(abs(fall)*.781,abs(branch));
  float rivulet=min(abs(fall-.283+.113*sin(3.18*a.x)),abs(branch+1.21));
  float wet=1.-smoothstep(.41,3.761,swale+.94*ed);
  float powder=1.-smoothstep(.28,1.45,abs(swale-1.766-1.236*ed));
  float crust=1.-smoothstep(.018,.127,abs(swale-1.766-1.236*ed));
  float flume=1.-smoothstep(.83,4.11,abs(a.x-19.74-.641*sin(.411*a.y)+.64*ed));
  wet=max(wet*coarseYard,max(.783*flume,stepWet));
  vec2 vessel=a-vec2(39.945,-1.187);
  float floorboard=abs(vessel.x+.059*vessel.y);
  float shed=smoothstep(21.11,29.66,a.x)*(1.-smoothstep(5.73,10.736,vessel.y+.97*ed));
  float dark=1.-smoothstep(-.192,1.761,a.y+10.7+.113*a.x+.75*ed);
  vec3 baseMud=peel*mix(vec3(.781,.733,.636),vec3(.577,.727,.838),coarseYard);
  float glisten=grit(a*vec2(1.541,6.17)+vec2(.52*t,.0));
  float shallow=1.-smoothstep(.24,1.74,swale+.23*ed);
  float daub=smoothstep(.43,.78,grit(sweep*vec2(.733,2.436)+.562*ed));
  vec3 wetMud=vec3(.105,.132,.137)+peel*vec3(.298,.306,.317);
  wetMud+=vec3(.079,.053,.038)*daub*(1.-shallow*.91);
  wetMud+=vec3(.049,.063,.057)*smoothstep(.48,.83,glisten)*(.513+ed);
  wetMud+=vec3(.076,.099,.113)*(1.-smoothstep(.004,.113,rivulet+ed*.18))*glisten;
  vec3 deposit=mix(baseMud,wetMud,wet*.88);
  deposit+=vec3(.132,.133,.112)*(powder*.61+crust*.44)*(.64+.51*ed)*coarseYard;
  // Grading, hand-smears, worn timber and light spilling from the
  // clerestory each have a different scale. All stay fixed in world space.
  float timber=1.-smoothstep(.118,.244,abs(floorboard-7.341));
  vec2 plank=vec2(vessel.x-.139*vessel.y,vessel.y+.139*vessel.x);
  float row=plank.y/.691+.039*ed;
  float board=smoothstep(.13,.86,grit(vec2(.126,floor(row)*8.81)));
  float seam=abs(fract(row)-.5);
  float join=abs(fract(plank.x/5.877+.293*floor(row+.5)+ed*.009)-.5);
  float groove=max(1.-smoothstep(.008,.044,seam),.935*(1.-smoothstep(.001,.006,join)));
  float stain=grit(plank*vec2(.316,2.529));
  float wax=grit(plank*vec2(.619,7.985)+.124*stain);
  float polish=grit(vec2(.827*plank.x,plank.y*18.2+.46*stain));
  vec3 bench=mix(vec3(.201,.119,.087),vec3(.277,.17,.128),.346*board+.624*stain);
  bench=bench*(.541+.373*stain+.371*wax+.182*polish)+.106*peel;
  float countersunk=1.-smoothstep(.019,.088,length(vec2(join*5.87-.127,abs(fract(row)-.5)*.69-.12)));
  bench*=1.-.52*groove-.298*timber-.331*countersunk;
  float wheelRadius=length(vessel+ed*.367);
  float dusting=(1.-smoothstep(3.527,7.124,wheelRadius+.68*ed))*smoothstep(.491,.759,stain*.614+.541*wax);
  bench=mix(bench,peel*vec3(.632,.597,.491),dusting*.392);
  deposit=mix(deposit,bench,shed);
  float washLight=1.-smoothstep(2.11,9.482,abs(sweep.y+.871*sin(a.x*.472)));
  // The sill projects away from the north windows. Keep the shadow
  // broader at the bottom step, where the shaft dies in cold dust.
  vec2 sill=vec2(vessel.x+.385*vessel.y,vessel.y-.485*vessel.x);
  float shaft=abs(sill.x-3.819+ed*.43);
  float openShed=(1.-smoothstep(2.737,4.613,shaft))
                 *(1.-smoothstep(4.58,13.28,abs(sill.y+4.17)));
  float penumbra=.044+.069*smoothstep(-11.,3.,sill.y);
  float splint=smoothstep(.039,penumbra+.049,abs(fract(.879*sill.x+.017*ed)-.5));
  float post=smoothstep(.211,.392+penumbra,abs(sill.x-3.581));
  float lintel=smoothstep(.104,.263+penumbra,abs(abs(sill.y+4.617)-2.229));
  float bars=post*lintel*(.41+.59*splint);
  float east=1.-smoothstep(3.1,8.187,abs(vessel.x+3.723-.719*vessel.y));
  vec3 sunbeam=(vec3(1.17,.805,.392)*openShed*bars+vec3(.34,.207,.087)*east)*shed;
  vec3 cool=vec3(.312,.417,.463)*washLight*coarseYard;
  float ao=1.-smoothstep(2.11,6.65,length((a-vec2(19.247,-8.637))*vec2(.64,.873)));
  float shade=(.693+.307*h)*(1.-.438*dark-.469*ao);
  vec3 matte=deposit*(vec3(.717,.764,.839)+sunbeam*1.493+cool*.816)*shade;
  matte+=vec3(.044,.019,.008)*shed*openShed*bars;
  // A cold threshold under the tinted exit and foot-darkening below the
  // measuring board keep the open shop attached to the water behind it.
  float upright=length((vessel+vec2(5.076,4.981))*vec2(.924,1.079));
  float mould=1.-smoothstep(.593,1.83,upright);
  float lip=1.-smoothstep(.21,4.437,abs(vessel.y+10.1-.463*vessel.x));
  matte*=1.-.58*mould-.36*shed*lip;
  matte+=vec3(.041,.046,.052)*shed*lip;
  matte+=vec3(.039,.026,.009)*(1.-coarseYard)+vec3(.149,.071,.023)*warm+vec3(.018,.061,.073)*cold;
  c=mix(c,matte,extent*.983);
 }
`;
export function slurryCoat(material){
 const marker='if(wick.w>.001)';
 const work=new Vector4();
 if(material.fragmentShader?.includes(marker)){
  kaolin();
  material.uniforms.kaolin=slip;
  material.uniforms.laid=laid;
  material.uniforms.slipwork={value:work};
  material.fragmentShader='uniform sampler2D kaolin; uniform float laid;uniform vec4 slipwork;\n'+
   material.fragmentShader.replace(marker,surface+marker);
 }
 return {material,draw(s,f){
  work.x=f.reduced?0:s.played??s.now;
 }};
}
