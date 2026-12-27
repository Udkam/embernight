import {BufferGeometry,BufferAttribute,Mesh} from '../../vendor/three.min.js';
import {carpentry,frame,interp} from './festival-joinery.js';

const {sin,cos,PI}=Math;
const move=([x,y,z],a,d,v)=>[x+a,y+d,z+v];
// The door to the upstream press occupies the other side of this bay.
// Set the paired trace and its unfinished third proof beyond the main
// paving, where the player sees them obliquely over a low slatted raft.
const ends=[[11.643,3.756,-15.469],[17.276,3.213,-12.829],[17.931,2.576,-7.691]];
function stave(which,t){
 const p=interp(ends[which],ends[which+1],t);
 p[1]-=(which?.184:.287)*sin(t*PI);
 return p;
}

function timber(b){
 const {beam,lathe,face}=carpentry(b);
 const support=[[11.892,-15.144],[17.058,-12.767],[17.726,-8.104]];
 for(const [i,[x,z]] of support.entries()){
  const top=ends[i],foot=[x,-1.51,z],head=move(top,.02,.22,-.034);
  const seat=interp(foot,head,.256);
  lathe(frame(x,0,z),[[-1.44,.365],[-.866,.329,'314947'],[-.796,.286,'536358'],
   [-.377,.264,'494b3f'],[-.281,.209,'8e7151']],10);
  beam(seat,head,.202,.217,'654732');
  beam(interp(seat,head,.947),top,.236,.244,'483d32');
  const tie=stave(i===2?1:0,i===2?.774:i===1?.832:.17);
  beam(interp(seat,head,.72),tie,.123,.134,'7f5c3e');
  for(const delta of [-.069,.014]){
   const q=move(top,0,delta,.049);
   beam(q,move(q,0,.049,0),.283,.268,'98794e');
  }
 }
 for(let k=0;k<2;k++){
  for(let i=0;i<11;i++)beam(stave(k,i/11),stave(k,(i+1)/11),.114,.116,'75573f');
 }
 // A narrow drying deck follows the kink in the rails. Its two runs
 // meet under the corner post, with open water between the piles.
 for(const [x,z,yaw,w,l,count] of [[14.436,-14.049,.457,1.997,6.338,10],
  [17.52,-10.687,1.446,1.932,5.789,9]]){
  const at=frame(x,-.155,z,yaw);
  for(const s of [-1,1])beam(at(-l*.529,-.194,.41*w*s),at(l*.524,-.189,.41*w*s),.196,.249,'403630');
  for(let i=0;i<count;i++){
   const p=l*((i+.5)/count-.5),h=.024*sin(i*1.43);
   beam(at(p,h,-w*.5),at(p,h+.021*cos(i),w*(.5+.05*sin(2.36*i))),
    l/count-.024,.16,['725441','886548','8f7051','6f5541'][i%4]);
  }
 }
 // Short test blocks lean against the last pile, alternating the
 // exposed dry side and the bevel cut into the blackened plate.
 const shelf=frame(16.825,-.057,-9.449,1.356);
 for(let j=0;j<3;j++){
  const x=(j-1)*.49,h=.965+.318*cos(3.43*j);
  const point=(u,y,v)=>shelf(x+u-.067*y,y,.34-.471*y+v);
  beam(point(0,0,0),point(0,h,0),.435,.103,'634b3b');
  face([point(-.17,.079,.068),point(.152,.079,.068),point(.152,h-.081,.068),
   point(-.17,h-.081,.068)],j?'343b38':'cdba8d');
 }
}

// The letter is cut into each sheet's coordinates, not billboarded in
// front of the rack. A broad dry edge and irregular gap distinguish the
// first and second impressions of the same hand-carved 回.
const print=`
 {
  vec2 im=inkProof.xy;
  float which=inkProof.z;
  float fibre=grit(vec2(im.x*17.,im.y*87.)+which);
  vec2 p=(im-.5)*vec2(1.,1.127);
  p+=vec2(.021*p.y,-.031*p.x)+.016*(fine-.5)+.009*(fibre-.5);
  float bite=.021*sin(10.1*p.y+which)+.016*(coarse-.5);
  float outside=max(abs(p.x+.012*p.y)-.34+bite*.36,abs(p.y-.036*p.x)-.346);
  float inside=max(abs(p.x-.026)-.138,abs(p.y+.013+p.x*.109)-.117);
  float aa=clamp(fwidth(outside),.002,.037);
  float dry=1.-smoothstep(.019,.032+aa,min(abs(outside),abs(inside)));
  float stamp=1.-smoothstep(.018,.034+aa,length(im-vec2(.869,.883)));
  float strength=(.699+.237*fibre+.067*coarse)*(1.-step(1.5,which));
  c=mix(c,c*vec3(.17,.254,.289),strength*dry);
  c=mix(c,vec3(.641,.193,.124),strength*stamp);
  c*=.958+.052*fibre+.061*(1.-im.y);
 }
`;

export function dryingRack(border,mat){
 timber(border);
 const {beam}=carpentry(border);
 const positions=[],colour=[],uv=[],proof=[],index=[],wind=[];
 function panel(which,run,start,end,fall){
  const nx=17,ny=19,offset=positions.length/3;
  for(const u of [.071,.916]){
   const q=stave(run,start+(end-start)*u);
   beam(move(q,-.042,.103,.04),move(q,.019,-.139,.102),.082,.092,'bc9964');
  }
  for(let i=0;i<=nx;i++){
   const u=i/nx,top=stave(run,start+(end-start)*u);
   for(let j=0;j<=ny;j++){
    const v=j/ny,y=top[1]-.047-fall*v+.049*sin(PI*u+which)*v;
    const swing=.082+.27*sin(v*PI*.77)+.079*sin(u*6.+which)*v+.149*v*v*v;
    const bow=.037*v*sin(u*16.+v+.94*which);
    const x=top[0]-(run?swing:.407*swing)+bow,z=top[2]+(run?.25:1)*swing+bow;
    positions.push(x,y,z);
    const stain=1-.21*v*v;
    colour.push(.77*stain,.72*stain,.54*stain,1);
    uv.push(.78,1);proof.push(u,v,which);
    const lift=v*v*(1+.21*sin(5.47*u+which));
    wind.push(-.051*lift,.032*lift,.133*lift);
    if(i<nx&&j<ny){
     const a=offset+i*(ny+1)+j,d=a+ny+1;
     index.push(a,a+1,d,d,a+1,d+1);
    }
   }
  }
 }
 panel(0,0,.051,.411,2.269);
 panel(1,0,.497,.89,2.478);
 panel(2,1,.162,.744,1.721);
 const geometry=new BufferGeometry();
 const field=(array,size)=>new BufferAttribute(new Float32Array(array),size);
 geometry.setAttribute('position',field(positions,3));
 geometry.setAttribute('color',field(colour,4));
 geometry.setAttribute('uv',field(uv,2));
 geometry.setAttribute('proofCorner',field(proof,3));
 geometry.setIndex(index);
 geometry.computeVertexNormals();
 geometry.morphTargetsRelative=true;
 geometry.morphAttributes.position=[field(wind,3)];
 mat.vertexShader='attribute vec3 proofCorner; varying vec3 inkProof;\n'+
  mat.vertexShader.replace('paint = color.rgb;','inkProof=proofCorner;paint = color.rgb;');
 mat.fragmentShader='varying vec3 inkProof;\n'+
  mat.fragmentShader.replace('if(wick.w>.001)',print+'if(wick.w>.001)');
 const sheets=new Mesh(geometry,mat);
 sheets.name='RegistryTracingLeaves';
 return sheets;
}
