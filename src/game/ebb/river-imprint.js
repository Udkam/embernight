import {CanvasTexture,Vector4} from '../../vendor/three.min.js';
import {creeks,finished,roadAllowed} from './delta.js';
import {schist,quarried,prepareCrag} from './river-crag.js';

const {hypot,PI}=Math;
// Each incision is one straight tool pass. They meet the actual road
// centre before the seal so the wet strip can continue over the saddle.
const banks={
 MoonpoolToArcade:[[1.716,-.539],[4.641,.617],.556],
 ArcadeToEpicycle:[[-2.124,-.104],[-3.34,.938],.438],
 ArcadeToMayfly:[[-.871,-1.581],[-1.431,-4.817],.58],
 UmbraToArcade:[[-1.648,1.425],[-1.974,5.866],.421],
 SightToArcade:[[1.513,1.207],[2.415,3.065],[2.302,6.218],.534],
 UnlitConstellation:[[1.513,1.207],[2.415,3.065],[2.302,6.218],.349],
 ThreadedLanterns:[[1.476,-1.27],[2.697,-3.341],[2.784,-7.437],.392],
};
export const tally=[-.218,.209];
export function riverCourses(o){
 return creeks[o.id].map(({path,to})=>{
  const {points,slug}=path,line=banks[slug];
  const near=([x,y])=>hypot(x-o.x,y-o.y);
  const [first,second]=near(points[0])<near(points.at(-1))?points:points.toReversed();
  const here=([x,y])=>[x-o.x,y-o.y];
  const sample=[tally,...line.slice(0,-1),here(first),here(second)];
  return {path,slug,to,sample,r:line.at(-1),channel:slug==='ThreadedLanterns'?1:slug==='UnlitConstellation'?2:0};
 });
}

// Separate height fields for the five permanent outlets and the two
// optional high roads. Merge once per additional layer, never loop over
// the whole render target for each bevel.
export function flowPlate(courses){
 const n=768;
 const target=()=>{
  const image=document.createElement('canvas');
  image.width=image.height=n;
  return image.getContext('2d',{alpha:false});
 };
 const ground=target(),side=target();
 for(let ch=0;ch<3;ch++){
  const ctx=ch?side:ground,route=courses.filter(q=>q.channel===ch);
  ctx.setTransform(n/32,0,0,n/32,n/2,n/2);
  ctx.fillStyle='#000';ctx.fillRect(-16,-16,32,32);
  ctx.lineJoin='bevel';ctx.lineCap='round';
  for(const [v,depth] of [[24,1.17],[62,1.046],[107,.946],[154,.84],[203,.78],[231,.67],[255,.544]]){
   ctx.fillStyle=ctx.strokeStyle=['rgb('+v+',0,0)','rgb(0,'+v+',0)','rgb(0,0,'+v+')'][ch];
   for(const {sample,r} of route){
    ctx.beginPath();ctx.moveTo(...sample[0]);
    for(let i=1;i<sample.length;i++)ctx.lineTo(...sample[i]);
    ctx.lineWidth=r*2*depth;ctx.stroke();
   }
   if(!ch){
    // Two worn bowls scooped with the rim of the grinding stone.
    ctx.beginPath();ctx.ellipse(-.348,.134,1.937+.867*depth,1.182+.643*depth,-.267,0,PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(-1.648,.023,1.068+.637*depth,.727+.443*depth,-.497,0,PI*2);ctx.fill();
   }
  }
  if(ch){
   ground.setTransform(1,0,0,1,0,0);
   ground.globalCompositeOperation='lighten';
   ground.drawImage(side.canvas,0,0);
  }
 }
 const plate=new CanvasTexture(ground.canvas);
 plate.name='EngravedCatchments';plate.flipY=false;
 return plate;
}

const field=`
 {
   vec2 p=world.xz-inkstone.xy;
   vec2 d=p-vec2(-.218,.209);
   float r=length(d);
   vec2 grain=vec2(p.x-.17*p.y,.17*p.x+p.y);
   float slab=grit(grain*vec2(.37,.611)+12.);
   float brush=grit(grain*vec2(1.04,5.77)+1.39*slab);
   float sand=grit(p*vec2(4.24,6.04));
   vec2 at=p+vec2(.076*(slab-.5),.059*(brush-.5));
   vec3 bed=texture2D(courses,at/32.+.5).rgb*vec3(1.,gates.xy);
   float z=max(bed.r,max(bed.g,bed.b))+.062*(brush-.5)+.081*(sand-.5);
   float bottom=smoothstep(.481,.798,z);
   float cut=smoothstep(.104,.268,z);
   float rim=smoothstep(.11,.247,z)*(1.-smoothstep(.213,.409,z));
   float lip=smoothstep(.087,.144,z)*(1.-smoothstep(.144,.265,z));
   float scar=smoothstep(.329,.702,slab+.29*(sand-.5));
   vec2 rock=vec2(.841,.187)+vec2(grain.x,-grain.y)/vec2(33.,21.);
   vec3 pressed=texture2D(schist,1.-abs(mod(rock,2.)-1.)).rgb;
   vec3 natural=mix(vec3(.181,.166,.209),pressed,quarried);
   // The same mineral colour as the fracture behind it, more burnished
   // underfoot. Warm north-west slant of light opposes the dark seam.
   float amber=1.-smoothstep(1.72,8.94,abs(p.x+.73*p.y+2.27));
   float beam=amber*(.497+.504*slab);
   vec3 back=vec3(.102,.119,.123)+natural*vec3(.491,.542,.454);
   back*=.704+.294*slab+.164*brush+.049*sand;
   back+=vec3(.167,.121,.057)*beam;
   vec2 lightSpace=vec2(d.x-.67*d.y,d.y+.67*d.x);
   float window=1.-smoothstep(.806,6.118,length(lightSpace*vec2(.994,.569)+vec2(2.45,2.74)));
   back+=vec3(.144,.116,.059)*window*(.49+.56*slab);
   vec2 canopy=(p-vec2(-8.921,-6.87))*vec2(.912,1.262);
   float pine=(1.-smoothstep(.41,6.537,length(canopy)))*smoothstep(.11,.737,brush*.57+slab*.821);
   back*=1.-.316*pine;
   float shadeAtEdge=smoothstep(7.14,14.2,length(p*vec2(.919,1.131)));
   back*=1.-.377*shadeAtEdge;
   // Broken tool scoring at the stone shoulders. No moving markings
   // along a channel that has not been opened.
   vec2 gouge=vec2(p.x-.369*p.y,p.y+.369*p.x);
   float strokes=grit(gouge*vec2(.813,12.131));
   float scoring=smoothstep(.652,.938,strokes)*shadeAtEdge*scar;
   back+=vec3(.144,.123,.081)*scoring;
   float battle=gates.z;
   float beat=inkstone.w;
   vec3 bank=back*(1.-.364*cut-.213*rim);
   bank+=vec3(.141,.145,.131)*lip*(.248+.917*scar);
   vec3 charcoal=back*.631+vec3(.021,.024,.019);
   float wet=smoothstep(.13,.406,dot(d/max(r,.001),inkOutlet.xy)-.52)*inkOutlet.z;
   wet*=1.-smoothstep(.029,.184,bed.g);
   float pool=1.-smoothstep(1.961,2.681,length(vec2(d.x+.209,d.y*1.319+.32*d.x)));
   float level=max(wet,pool)*(1.-smoothstep(gates.w-.746,gates.w+.921,r));
   vec2 glint=vec2(at.x+.249*at.y,at.y-.116*at.x);
   float grainWater=grit(vec2(.831*glint.x,9.752*glint.y-.511*beat)+slab*.723);
   float slick=.143*grainWater+.74*grit(p*vec2(.57,1.16));
   float reel=smoothstep(.512,.886,grainWater+.083*sin(r*5.1-1.277*beat));
   float reflection=1.-smoothstep(.017,1.517,abs(glint.x+glint.y*.74+1.252+.74*(slick-.5)));
   vec3 pond=mix(vec3(.032,.049,.061),vec3(.119,.171,.199),slick);
   pond+=vec3(.138,.199,.227)*reflection*(.44+.62*grainWater);
   pond+=vec3(.426,.491,.526)*reel*reel*(.071+.711*reflection+.279*wet);
   pond+=vec3(.244,.277,.253)*wet*reel*(1.-smoothstep(.893,.988,z));
   vec3 field=mix(bank,mix(charcoal,pond,level),bottom);
   field*=.476+.524*smoothstep(.626,1.291,r);
   float axis=min(length(p-vec2(-6.,-4.)),length(p-vec2(6.812,-1.609)));
   field*=.36+.64*smoothstep(.717,1.972,axis);
   field=mix(field,mix(back,field,.58),battle);
   c=field*(.571+.429*h);
 }
`;
const branch={Mayfly:[-.228,-.974],Moonpool:[.997,.071],Sight:[.467,.884]};
export function grindstone(o,light,courses){
 const mat=light.material(),inkstone=new Vector4(o.x,o.y,0,0),gates=new Vector4(),inkOutlet=new Vector4();
 mat.uniforms.printGain={value:0};
 const mark='if(wick.w>.001)';
 if(typeof document!=='undefined'&&mat.fragmentShader?.includes(mark)){
  prepareCrag();
  Object.assign(mat.uniforms,{schist,quarried,courses:{value:flowPlate(courses)},gates:{value:gates},inkstone:{value:inkstone},inkOutlet:{value:inkOutlet}});
  mat.fragmentShader='uniform sampler2D courses,schist; uniform float quarried; uniform vec4 inkstone,gates,inkOutlet;\n'
    +mat.fragmentShader.replace(mark,field+mark);
 }
 const sides=courses.filter(q=>q.channel);
 let start=-1,wasFighting=false;
 return {mat,draw(s,t,reduced){
  const here=s.id===o.id,fighting=here&&!!s.fight,clear=finished(s,o.id);
  const live=clear&&!fighting,dir=live&&branch[s.tide?.arc?.inkOutlet];
  if(live&&wasFighting)start=t;
  if(!here||!live||reduced)start=-1;
  wasFighting=fighting;
  inkOutlet.set(dir?.[0]||0,dir?.[1]||0,dir?1:0,0);
  inkstone.w=reduced?0:t;
  for(const {channel,path} of sides){
   const open=+roadAllowed(s,path);
   if(channel===1)gates.x=open;else gates.y=open;
  }
  gates.z=+fighting;gates.w=start<0?26:(t-start)*7.96;
 }};
}
