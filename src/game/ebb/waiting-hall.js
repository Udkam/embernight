// Nobody in this street trusts the clock. At midnight they come to the
// windows to see if tomorrow arrives. Stand in the court and the shutters
// make one long, lit paper screen. From the ridge, see the retaining wall.
import {BufferAttribute,BufferGeometry,CanvasTexture,Mesh} from '../../vendor/three.min.js';
import {carpentry,frame} from './festival-joinery.js';
import {paintOnlyLayer} from '../lacquer.js';
import {islands} from './delta.js';
import {lionCourt,yearStringRadius} from './lion-watch.js';

const {sin,cos,PI}=Math;
const centre=islands[lionCourt];
const high=frame(189.38,0,-36.94);
const start=-6.74,end=6.68,height=4.64;
const bow=x=>.378+.473*(1-cos(x*.186))*.741;
const arc=(x,h,d=0)=>high(x,h,bow(x)+d);
const lip=x=>5.466+.0085*x*x+.168*sin(x*.95);
export function foldingWindow(){
 const v=[],n=[],uv=[],colour=[],fibre=[];
 const point=(u,g)=>{
  const x=start+(end-start)*u;
  const h=.673+g*height;
  const warp=.11*sin(g*PI)-.059*cos(22*u*PI)+.039*cos(u*48+g*3.46);
  return arc(x,h,.088+warp);
 };
 const strip=([u,g])=>{
  const [x,h,z]=point(u,g),[a,,b]=point(u+.0002,g);
  const f=Math.hypot(z-b,a-x);
  v.push(x,h,z);n.push((z-b)/f,0,(a-x)/f);uv.push(.516,.89);
  fibre.push(u,g);colour.push(.416,.201,.067,1);
 };
 const m=88;
 for(let i=0;i<m;i++)for(let j=0;j<6;j++){
  const a=i/m,d=(i+1)/m,k=j/6,h=(j+1)/6;
  [[a,k],[d,k],[d,h],[a,k],[d,h],[a,h]].forEach(strip);
 }
 const sheet=new BufferGeometry();
 for(const [id,points,size] of [['position',v,3],['normal',n,3],['uv',uv,2],['color',colour,4],['paperUV',fibre,2]])
  sheet.setAttribute(id,new BufferAttribute(new Float32Array(points),size));
 return sheet;
}

const art={value:null};
let requested=false;
function print(){
 if(requested||typeof Image==='undefined')return;
 requested=true;
 const paper=new Image();
 paper.decoding='async';
 paper.onload=()=>{
   const texture=new CanvasTexture(paper);
   texture.anisotropy=3;
   art.value=texture;
 };
 paper.src=new URL('./last-night.png',import.meta.url).href;
}
const litPaper=`
 {
  vec3 neighbours=texture2D(lastNight,aperture).rgb;
  float rib=pow(abs(cos(aperture.x*34.55752)),4.);
  vec2 gap=abs(aperture-.5);
  float margin=1.-smoothstep(.382,.509,max(gap.y,gap.x));
  float sun=1.-smoothstep(.0,.497,length((aperture-vec2(.481,.306))*vec2(1.68,.87)));
  float glow=.36+sun*.29+.214*call;
  float wickLight=1.-smoothstep(.13,.421,length((aperture-vec2(.205,.31))*vec2(2.,1.)));
  glow+=.201*wickLight;
  vec3 amber=neighbours*vec3(1.108,.918,.744)*glow+vec3(.069,.055,.045);
  float side=smoothstep(.11,.852,N.z);
  c=amber*(.71+.111*side+.187*margin)*(.91+.074*grit(aperture*559.)-.086*rib);
 }
`;
function neighbourScreen(material){
 const screen=material.clone();
 for(const key of Object.keys(material.uniforms))screen.uniforms[key]=material.uniforms[key];
 screen.uniforms.lastNight=art;screen.uniforms.call={value:0};
 screen.vertexShader='attribute vec2 paperUV; varying vec2 aperture;\n'+
    material.vertexShader.replace('paint = color.rgb;','paint = color.rgb;aperture=paperUV;');
 screen.fragmentShader='uniform sampler2D lastNight; uniform float call; varying vec2 aperture;\n'+
    material.fragmentShader.replace('if(wick.w>.001)',litPaper+'if(wick.w>.001)');
 const row=new Mesh(foldingWindow(),screen);
 row.name='等明天的人';
 return row;
}

function gallery(b){
 const {beam,face,cord}=carpentry(b);
 const n=44;
 const cornice=(x,t,h=0)=>arc(x,lip(x)+.82*(1-t)*(1-.26*t)+h,-.692+1.048*t);
 for(let i=0;i<n;i++){
   const x=-12.29+21.74*i/n,y=x+21.74/n;
   // Retaining stone, a dark sill and the paper window recede together.
   const point=(u,h)=>arc(u,h,-.26);
   const wall=(a,z,k)=>face([point(x,a),point(y,a),point(y,z),point(x,z)],k);
   wall(-1.94,.678,i%4?'383734':'413933');
   wall(.671,5.453,'221d20');
   beam(arc(x,.583,.092),arc(y,.583,.092),.506,.221,'674133');
   beam(arc(x,.686,.129),arc(y,.686,.129),.513,.072,'ae7841');
   face([arc(x,5.173),arc(y,5.173),arc(y,lip(y)+.128),arc(x,lip(x)+.128)],'392524');
   for(let j=0;j<3;j++){
    const u=j/3,f=(j+1)/3;
    face([cornice(x,u),cornice(y,u),cornice(y,f),cornice(x,f)],i%3?'282e32':'343638');
   }
   beam(cornice(x,1),cornice(y,1),.186,.25,'41271e');
   beam(cornice(x,1,-.139),cornice(y,1,-.139),.155,.066,'a36639');
   if(i%5===0)beam(cornice(x,.224,-.364),cornice(x,1,-.248),.113,.191,'613b2b');
 }
 for(const [i,u] of [-6.78,-3.317,-.051,3.32,6.73].entries()){
   const w=i===0||i===4?.218:.1;
   beam(arc(u,.398,.298),arc(u,5.426,.312),w,.142,'4b281f');
   if(i!==0&&i!==4)continue;
   beam(arc(u,4.146,.161),arc(u+Math.sign(u)*.96,5.296,.317),.217,.241,'633324');
 }
 for(const [l,r] of [[-12.02,-6.863],[6.801,9.393]]){
   const count=l<0?9:6;
   for(let i=0;i<count;i++){
    const a=l+(r-l)*i/count,z=a+.954*(r-l)/count;
    face([arc(a,.52),arc(z,.52),arc(z,5.316),arc(a,5.316)],i%4?'5a3928':'633f2c');
   }
   for(const h of [.961,3.472,4.814])beam(arc(l,h,.095),arc(r,h,.121),.178,.206,'34201b');
   beam(arc(l,1.17,.146),arc(r,3.398,.189),.243,.221,'35241d');
 }
 // A braided handline carries the unused firecrackers above the sill.
 const loop=cord(arc(-6.683,1.058,.469),arc(6.67,1.284,.402),.504,.057,'795035',24);
 for(const q of [.022,.288,.714,.979]){
  const [x,h,z]=loop(q);
  beam([x,h-.09,z],[x,h+.081,z],.147,.095,'bc7940');
 }
}
const place=i=>arc(-5.754+i*1.917,.893+.039*(i-2.73)**2,.358);
// The watch gallery stands between two courts, on a gap in the cliffs.
// The house has no spectators on its back. Seen from the sky deck,
// cut it down to the corbelled sill and reveal the back of its stage.
export function galleryCut(s){
 if(s.id===lionCourt)return 0;
 const d=Math.min(1,Math.max(0,(-s.p.y-32.86)/4.72));
 return d*d*(3-2*d);
}
// Keep the corbels in one place. Planing away the roof first and sills
// last avoids popping an entire tenement on the turn from the moon pool.
function galleryWall(material,cut){
 const m=material.clone();
 m.uniforms={...material.uniforms,galleryCut:cut};
 const crop=`
    float galleryHeight=smoothstep(-.37,7.26,world.y);
    float slice=galleryCut*1.53+.68*galleryHeight;
    cutaway*=1.-smoothstep(.687,1.479,slice);
    if(cutaway<.036)discard;
 `;
 m.fragmentShader='uniform float galleryCut;\n'+m.fragmentShader.replace('float cutaway=1.;','float cutaway=1.;'+crop);
 return m;
}
function stageSection(b){
 const {face,beam,cord}=carpentry(b);
 for(let i=0;i<21;i++){
  const x=-12.24+i*1.031,z=x+1.031;
  face([arc(x,-1.966,-.46),arc(z,-1.966,-.46),arc(z,.142,-.46),arc(x,.142,-.46)],
   i%3?'33393e':'44403c');
  face([arc(x,-.27,-.446),arc(z,-.27,-.446),arc(z,-.273,.992),arc(x,-.273,.992)],'4a3430');
  beam(arc(x,.123,-.492),arc(z,.123,-.492),.312,.221,'564238');
  beam(arc(x,.271,.855),arc(z,.271,.855),.247,.275,'624536');
  beam(arc(x,.198,-.621),arc(x,.321,1.057),.119,.143,i%5?'764932':'985c37');
  if(i%3===0){
   beam(arc(x,.12,-.462),arc(z,.227,.844),.089,.081,'805637');
   cord(arc(x,.173,-.418),arc(z,.262,.846),.135,.043,'b8874c',4);
  }else if(i>=5&&i<18){
   const q=i%4===1?'a66036':'744525';
   face([arc(x,-.222,-.39),arc(z,-.222,-.39),arc(z,-.24,.743),arc(x,-.24,.743)],q,.14);
  }
 }
}
function cartridge(b){
 const {beam,lathe}=carpentry(b);
 beam([-.193,.188,0],[0,.069,.081],.059,.047,'865c37');
 lathe(frame(0,0,0),[[-.427,.069],[-.393,.138,'cca357'],[-.339,.146,'7c3626'],
   [.053,.142,['9e482a','be6232']], [.097,.146,'c49048'],[.109,.141,'61432c']],8);
}
function spent(b){
 const {beam}=carpentry(b);
 for(let i=0;i<7;i++){
   const [x,h,z]=place(i);
   beam([x,h-.04,z],[x-.129,h-.221,z+.042],.069,.041,'393535');
   beam([x-.129,h-.221,z+.042],[x+.11,h-.322,z+.106],.047,.045,'47342d');
 }
}

export function standPose(s,press){
 const inside=s.id===lionCourt;
 const out=!!(s.done?.LongWatch||s.tide?.ledger?.[centre.key]);
 const b=inside&&s.fight;
 const lion=b&&s.enemies?.find(e=>e.model==='YearLion'&&e.hp>0);
 const curtain=!!b?.waiting||(!b&&out);
 // During a volley use the actual fuses, including on a mid-volley load.
 // A bow or a runner carries a separate strand with no missing third fuse.
 const fuses=b?.strokes?.filter(z=>z.kind==='fuse'&&(!lion||z.owner==null||z.owner===lion.id))||[];
 const count=fuses.length?Math.max(...fuses.map(z=>z.beat)):lion?.phase>1?7:5;
 const string=fuses.some(z=>z.r===yearStringRadius);
 const unlit=i=>fuses.some(z=>z.beat===i+1&&!z.cut&&!z.hit&&z.t<z.wind);
 const preview=i=>i<count&&(!press.done||i!==2);
 return {curtain,count,call:curtain?1:press.done?.653:0,
  string,hang:Array.from({length:7},(_,i)=>!curtain&&(fuses.length?unlit(i):preview(i)))};
}
export function fitGallery(bake,holder,material){
 const front=bake('里弄·望更楼',gallery);
 const section=bake('望更楼·台底',stageSection);
 const cut={value:0},wall=galleryWall(material,cut);
 front.material=wall;
 const paper=neighbourScreen(wall);
 holder.add(paper);
 const shells=Array.from({length:7},(_,i)=>{
   const q=bake('换更引子·'+i,cartridge,i>0);
   q.position.set(...place(i));q.rotation.z=.071*cos(i*2.114);
   return q;
 });
 const hanging=bake('守岁后·熄绳',spent);
 for(const q of [...shells,hanging])q.material=wall;
 // The sun uses an opaque override material. The house would still cast
 // a full-height rectangle over the silver fish after its top was cut.
 // Let the low retaining section supply the contact shadow from behind.
 for(const q of [front,paper,hanging,...shells])q.layers.set(paintOnlyLayer);
 return (press,reduced,lamps,s)=>{
  cut.value=galleryCut(s);
  section.visible=cut.value>.057;
  front.visible=cut.value<1;
  if(!front.visible){
   paper.visible=hanging.visible=false;
   for(const q of shells)q.visible=false;
   return;
  }
  print();
  const view=standPose(s,press);
  paper.visible=!!art.value;
  paper.material.uniforms.call.value=view.call;
  hanging.visible=view.curtain;
  shells.forEach((q,i)=>q.visible=view.hang[i]);
  for(const [x,z,w] of [[183,-35.39,1.26],[190.58,-35.15,1.72],[197.58,-35.44,.84]])
    lamps.push({x,y:z,z:1.886,w:w*(.743+.361*view.call)*(1-cut.value)});
 };
}
