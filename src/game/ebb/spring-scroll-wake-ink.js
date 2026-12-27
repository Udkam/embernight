import {DoubleSide,Mesh,ShaderMaterial,Vector4} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {penAngle,strokePadding} from './strokes.js';

// Reuse the very sheet deformed by scrollRelief. Its creases, the dam,
// the hat and the paws all occlude the wash in the normal depth pass.
// The HUD only switches to the thin rim when this frame owns the fill.
const slots=6;
const displayed=new WeakMap();
export const wetOnPaper=(s,z)=>displayed.get(s.fight)?.has(z)===true;
const vertex=`
 varying vec2 paper;
 void main(){
   vec4 world=modelMatrix*vec4(position,1.);
   paper=world.xz;
   gl_Position=projectionMatrix*viewMatrix*world;
 }
`;
const fragment=`
 varying vec2 paper;
 uniform int used;
 uniform float pad,stepInset;
 uniform vec4 base[${slots}],form[${slots}],gate[${slots}],beat[${slots}];
 float tooth(vec2 p){
   vec3 a=fract(p.xyx*vec3(.1031,.103,.0973));
   a+=dot(a,a.yzx+33.33);
   return fract((a.x+a.y)*a.z);
 }
 float fibre(vec2 p){
   vec2 i=floor(p),f=fract(p);
   f=f*f*(3.-2.*f);
   return mix(mix(tooth(i),tooth(i+vec2(1.,0.)),f.x),
    mix(tooth(i+vec2(0.,1.)),tooth(i+vec2(1.,1.)),f.x),f.y);
 }
 float stroke(vec2 p,vec2 a,vec2 b){
   vec2 d=b-a;
   return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
 }
 // Carve the old-footprint seal into the paper, including the returning
 // hook. The border carries the timer even if the painter covers the die.
 vec4 seal(vec2 p,vec4 b,float grain,float px){
   float edge=max(abs(p.x),abs(p.y));
   float d=stroke(p,vec2(-.49,-.32),vec2(-.09,-.48));
   d=min(d,stroke(p,vec2(-.46,-.32),vec2(-.47,.38)));
   d=min(d,stroke(p,vec2(-.45,-.025),vec2(-.113,-.048)));
   d=min(d,stroke(p,vec2(-.47,.38),vec2(-.087,.213)));
   d=min(d,stroke(p,vec2(.079,-.37),vec2(.49,-.37)));
   d=min(d,stroke(p,vec2(.09,-.38),vec2(.09,.52)));
   d=min(d,stroke(p,vec2(.49,-.37),vec2(.484,.235)));
   d=min(d,stroke(p,vec2(.484,.235),vec2(.307,.17)));
   float cut=1.-smoothstep(.037,.063+px,d+.025*grain);
   float rim=1.-smoothstep(.024,.04+px,abs(edge-.914)+.027*grain);
   float ring=1.-smoothstep(.011,.024+px,abs(edge-(.6+.32*b.x)));
   vec3 red=mix(vec3(.536,.078,.039),vec3(.819,.168,.073),b.z)+.085*grain;
   vec3 dye=mix(red,vec3(1.,.807,.542),max(ring*.83,cut*b.z));
   float cover=max(.19+.29*b.z+.06*grain,max(cut*.86,max(rim*.85,ring*.78)));
   return vec4(dye,cover*b.w);
 }
 // The same four pressures and final hooked stroke as quill.profile.
 vec2 nib(float x,vec4 f){
   float t=clamp(x/f.x,0.,1.),n=f.z;
   float lift=n==1.?.554:n==2.?-.474:n==3.?.436:-.267;
   float hook=n==1.?pow(max(0.,(t-.707)/.293),2.)*1.286:0.;
   float c=f.y*(lift*sin(t*6.2831853)+.147*sin(t*3.14159265*(n+3.))+.097*cos(9.*t)-hook);
   float r=f.y*(.266+.716*pow(max(0.,sin(t*3.14159265)),.566)+.133*cos(6.276*t+n));
   return vec2(c,r+pad);
 }
 // Pressure rolls towards one shoulder. Groups of hairs dry at different
 // lengths as they leave a gap. A light wash still reaches the exact rim.
 vec4 wash(float x,float y,float run,vec4 b,float grain,float px){
   float axis=y+.123*sin(.91*x+1.7*y)+.057*sin(1.62*x-3.86*y);
   float hair=axis*(1.+.14*cos(x*.88))+.023*sin(x*2.3);
   float bundle=fibre(vec2(.58*x,5.34*hair));
   float whisker=fibre(vec2(.81*x,17.7*hair-.58*bundle));
   float fine=(fibre(vec2(1.4*x,47.*hair+.25*whisker))-.5)*(1.-smoothstep(.024,.07,px));
   float drag=.17+.65*bundle+.58*whisker+.21*fine;
   float edge=abs(axis)+.109*grain;
   float spread=smoothstep(.04,1.7,run);
   float rag=.51+.38*spread+.33*(drag-.81);
   float mass=1.-smoothstep(rag-.22,rag+.045,edge);
   float pool=1.-smoothstep(.04,.77,edge+.27*(.46-bundle));
   float end=min(run,b.y-x+.11)-(.91-drag+.58*edge*edge);
   float wet=mix(smoothstep(-.24,.18,end),1.,b.z);
   float split=smoothstep(.59,.87,whisker+.43*fine+.09*grain)*(.98-.45*pool);
   float broken=smoothstep(.48,.94,1.-bundle+.28*fine)*(.91-.53*spread);
   float sheen=1.-smoothstep(.014,.062,abs(axis+.54-.087*whisker));
   vec3 tint=mix(vec3(.092,.251,.247),vec3(.024,.076,.102),pool);
   tint+=vec3(.12,.227,.192)*(sheen*whisker+.23*split+.43*broken)+.045*grain;
   float alpha=.144+wet*(.126+.536*mass+.156*pool+.107*b.z-.61*split-.42*broken+.16*fine);
   return vec4(tint,clamp(alpha,.138,.966)*b.w);
 }
 // Two independent lips before the crossing opens. On the signed beat
 // the sheet unrolls continuously between them. The edges stay within
 // observeBridge's narrower body-centre interval.
 vec4 bridge(float x,float y,vec4 b,float grain){
   float edge=abs(x),v=abs(y);
   if(edge>=1.||v>2.52)return vec4(0.);
   float lean=x+.054*sin(2.12*y+.61*x);
   float grainLine=fibre(vec2(31.7*lean,1.3*y))-.5;
   float pulp=fibre(vec2(8.3*lean,.71*y))-.5;
   float lip=mix(1.25,.57,b.x)+.19*edge+.122*x*sign(y)+.066*pulp;
   float torn=2.15-.44*edge+.168*sin(4.94*x+y)+.45*pulp+.21*grainLine;
   if(v>torn||b.z<.5&&v<lip)return vec4(0.);
   float fringe=smoothstep(.0,.46,torn-v);
   float turn=v-(b.z>.5?1.07-.39*edge+.092*x:lip+.093)+.038*pulp;
   float ridge=1.-smoothstep(.026,.099,abs(turn));
   float shade=1.-smoothstep(.014,.25,abs(turn+.15));
   float stem=1.-smoothstep(.012,.068,abs(lean-.24-.061*y));
   vec3 rice=mix(vec3(.954,.789,.514),vec3(.735,.894,.743),b.z);
   vec3 dye=mix(rice,vec3(.047,.243,.249),smoothstep(.63,.99,edge+.22*pulp+.127*grainLine));
   dye+=vec3(.25,.202,.128)*ridge-.14*shade+.078*stem+.22*pulp+.185*grainLine+.066*grain;
   return vec4(dye,(.71+.19*b.z)*fringe*b.w);
 }
 void main(){
   float px=max(length(dFdx(paper)),length(dFdy(paper)));
   vec4 ink=vec4(0.),deck=vec4(0.),red=vec4(0.);
   for(int i=0;i<${slots};i++){
    if(i>=used)break;
    vec4 a=base[i],f=form[i],b=beat[i],g=gate[i];
    vec2 o=paper-a.xy;
    vec2 p=vec2(dot(o,a.zw),o.y*a.z-o.x*a.w);
    if(f.x==0.){
     if(max(abs(p.x),abs(p.y))<=f.y+pad)
       red=seal(p/(f.y+pad),b,tooth(p*53.)-.5,px);
     continue;
    }
    if(p.x< -pad||p.x>f.x+pad||abs(p.x-g.x)<g.y)continue;
    bool crossing=abs(p.x-g.z)<g.w;
    // Reject the empty sheet before sampling pressure or paper fibres.
    // Only the second stroke can curl back as far as 2.084 radii.
    if(abs(p.y)>f.w+(crossing?2.52:f.y*1.115+pad))continue;
    vec2 n=nib(p.x,f);
    float v=p.y-n.x;
    if(crossing){
     vec4 sheet=bridge((p.x-g.z)/(g.w-stepInset),v,b,tooth(p*43.)-.5);
     if(sheet.a>deck.a)deck=sheet;
    }else if(abs(v)<=n.y){
     float run=min(p.x,f.x-p.x);
     if(g.y>0.)run=min(run,abs(p.x-g.x)-g.y);
     if(g.w>0.)run=min(run,abs(p.x-g.z)-g.w);
     vec4 mark=wash(p.x,v/n.y,run,b,tooth(p*47.)-.5,px);
     if(mark.a>ink.a)ink=mark;
    }
   }
   // A different live stroke or a seal can still hit inside the crossing.
   // Never advertise a safe tread through that other hazard.
   vec4 outInk=ink.a>0.?ink:deck;
   if(red.a>0.){
    if(ink.a>0.)red.rgb=mix(ink.rgb,red.rgb,min(1.,red.a+.27));
    red.a=max(red.a,ink.a);
    outInk=red;
   }
   if(outInk.a==0.)discard;
   gl_FragColor=outInk;
 }
`;

const rows=()=>({value:Array.from({length:slots},()=>new Vector4())});
export function scrollInk(group,light){
 const u={used:{value:0},pad:{value:0},stepInset:{value:0},
  base:rows(),form:rows(),gate:rows(),beat:rows()};
 const shown=new Set();
 let copy,writing;
 function hide(){
  shown.clear();u.used.value=0;
  if(copy)copy.visible=false;
 }
 function draw(s,f){
  hide();
  const b=s.fight;
  if(!b?.strokes?.length||b.waiting||b.key!=='undertowLandscape')return;
  const master=s.enemies.find(e=>e.hp&&e.model==='Shanshui');
  if(!master)return;
  if(!writing?.parent)writing=group.getObjectByName('ScrollWriting');
  if(!writing?.visible)return;
  const pad=strokePadding(s.p);
  u.pad.value=pad;u.stepInset.value=s.p.r*.32-pad;
  for(const z of b.strokes){
   const i=u.used.value;
   if(i>=slots)break;
   const lane=z.kind==='ink'&&z.shape==='lane'&&z.reach>0;
   if(!lane&&!(z.kind==='seal'&&z.shape==='box'))continue;
   if(z.owner!==master.id||z.cut||z.t<(z.veiled||0)||z.t>=z.life)continue;
   shown.add(z);
   if(z.hit||z.paperSafe)continue;
   const a=penAngle(z),t=Math.min(1,z.t/z.wind),live=Number(z.t>=z.wind);
   u.base.value[i].set(z.x,z.y,Math.cos(a),Math.sin(a));
   const kind=(z.brush??0)%4;
   u.form.value[i].set(lane?z.reach:0,z.r,kind,(kind===1?2.09:.8)*z.r);
   u.gate.value[i].set(z.margin??0,(z.aperture||0)-pad,z.bridgeAt??0,
    z.bridgeAt==null?-1:z.bridgeW-pad);
   u.beat.value[i].set(f.reduced&&!live?.44:t,
    f.reduced?z.reach+1:z.reach*Math.min(1,t*1.483),live,live?1:.86);
   u.used.value++;
  }
  displayed.set(b,shown);
  if(!u.used.value)return;
  if(!copy){
   const mat=light?.material()??new ShaderMaterial();
   Object.assign(mat,{uniforms:u,vertexShader:vertex,fragmentShader:fragment,
    vertexColors:false,side:DoubleSide,transparent:true,forceSinglePass:true,
    depthTest:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,
    polygonOffsetUnits:-1,toneMapped:false});
   copy=new Mesh(writing.geometry,mat);
   copy.name='ScrollWetInk';copy.layers.set(paintOnlyLayer);copy.renderOrder=2;
   copy.frustumCulled=false;group.add(copy);
  }
  copy.geometry=writing.geometry;
  copy.position.copy(writing.parent.position);
  copy.visible=true;
 }
 return {draw,hide};
}
