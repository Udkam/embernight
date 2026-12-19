import * as T from '../../vendor/three.min.js';
import {frame} from './festival-joinery.js';
import {islands} from './delta.js';

const {sin,cos,abs,PI}=Math;
const proof={value:null};
let pending=false;
function unfold(){
 if(pending||typeof Image==='undefined')return;
 pending=true;
 const art=new Image();
 art.decoding='async';
 art.onload=()=>{
  const paper=new T.CanvasTexture(art);paper.anisotropy=3;proof.value=paper;
 };
 art.src=new URL('./egret-screen.png',import.meta.url).href;
}

// The elevation is a stack of real bowed bamboo laths. Every leaf shares
// one set of print coordinates, but a narrow gap opens where they meet.
export function sheetGeometry(halves){
 const vertices=[],dye=[],uv=[],printing=[],normals=[];
 function paper(at,w,height,base,start,end,n,rough){
  const shape=(u,v,leaf,t)=>{
   const bowed=sin(PI*t),drop=.042*bowed+(rough?.126*cos(leaf*3.524):0);
   const x=(u-.5)*w,h=base+v*height-(1-v)*drop;
   const z=rough?.295*bowed+.24*(1-v)*(1-v)+.049*sin(leaf*1.672+v*3.2):.013*bowed;
   return {p:at(x,h,z),ink:[start+u*(end-start),v],shade:.792+bowed*.194};
  };
  function facet(a,b,c){
   const [ax,ay,az]=b.p.map((x,i)=>x-a.p[i]),[bx,by,bz]=c.p.map((x,i)=>x-a.p[i]);
   const n=[ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx],length=Math.hypot(...n);
   for(const q of [a,b,c]){
    vertices.push(...q.p);dye.push(.36*q.shade,.22*q.shade,.111*q.shade,1);
    normals.push(...n.map(x=>x/length));uv.push(.62,1);printing.push(...q.ink);
   }
  }
  for(let i=0;i<n;i++)for(let j=0;j<5;j++)for(let k=0;k<5;k++){
   const point=(s,v)=>shape((i+.011+s*.978)/n,v,i,s);
   const a=point(j*.2,k*.2),b=point((j+1)*.2,k*.2);
   const c=point((j+1)*.2,(k+1)*.2),d=point(j*.2,(k+1)*.2);
   facet(a,b,c);facet(a,c,d);
  }
 }
 if(halves){
  paper(frame(-9.07,0,-14.36,-.108),11.62,4.486,.836,.001,.468,4,true);
  paper(frame(11.833,0,-14.13,.139),10.55,3.612,.416,.468,.999,5,true);
 }else paper(frame(-2.245,0,-13.289),7.167,3.068,.362,.001,.999,8,false);
 const g=new T.BufferGeometry();
 for(const [key,data,n] of [['position',vertices,3],['color',dye,4],['normal',normals,3],['uv',uv,2],['inkPoint',printing,2]])
  g.setAttribute(key,new T.BufferAttribute(new Float32Array(data),n));
 return g;
}
const backprint=`
 vec3 sheet=texture2D(egretArt,printPoint).rgb;
 float thread=grit(printPoint*vec2(479.,241.));
 float roll=.25+.75*clamp(.91*N.z+.15*N.y,.06,1.);
 vec3 fibre=sheet*vec3(.926,.879,.79)+vec3(.037,.046,.061);
 vec3 windowTint=vec3(.389,.441,.499)*(.94+.06*roll);
 float leak=1.-smoothstep(.03,.47,length(printPoint-vec2(.91,.53)));
 windowTint+=vec3(.414,.295,.163)*(.21+.643*leak)+.126*warm;
 windowTint+=vec3(.171,.158,.142)*mounted;
 c=fibre*windowTint*(.813+.187*thread)*(.66+.34*h);
 c+=vec3(.019,.014,.007)*thread;
`;

export function mountEgret(root,light){
 const cloth=light.material();
 cloth.uniforms.printGain={value:0};
 cloth.uniforms.egretArt=proof;
 cloth.uniforms.mounted={value:0};
 cloth.vertexShader='attribute vec2 inkPoint; varying vec2 printPoint;\n'+
  cloth.vertexShader.replace('paint = color.rgb;','paint = color.rgb;printPoint=inkPoint;');
 cloth.fragmentShader='uniform sampler2D egretArt;uniform float mounted;varying vec2 printPoint;\n'+
  cloth.fragmentShader.replace('if(wick.w>.001)',backprint+'if(wick.w>.001)');
 const stages=[{id:'Judges',x:0,z:-14.51,r:19},{id:'Apron',x:-2.24,z:-13.31,r:4.508}];
 return f=>{
  for(const q of stages){
   const place=islands[q.id],c=f.center;
   const near=abs(c.x-place.x-q.x)<c.w*.5+q.r&&abs(c.z-place.y-q.z)<c.depth+8.71;
   if(!near){if(q.mesh)q.mesh.visible=false;continue;}
   unfold();
   if(!proof.value||!root.visible)continue;
   if(!q.mesh){
    const mounted=q.id==='Apron';
    const mat=mounted?light.material():cloth;
    if(mounted){
     mat.vertexShader=cloth.vertexShader;mat.fragmentShader=cloth.fragmentShader;
     mat.uniforms.printGain={value:0};mat.uniforms.egretArt=proof;mat.uniforms.mounted={value:1};
    }
    const mesh=new T.Mesh(sheetGeometry(!mounted),mat);
    mesh.name=mounted?'Egret · proscenium':'Egret · drying leaves';
    mesh.position.set(place.x,0,place.y);root.add(mesh);
    q.mesh=mesh;
   }
   q.mesh.visible=true;
  }
 };
}
