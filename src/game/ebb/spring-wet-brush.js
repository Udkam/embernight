import {BufferAttribute,BufferGeometry,DoubleSide,DynamicDrawUsage,Mesh,NormalBlending,ShaderMaterial,Vector3} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';

// One pool of actual curved surfaces. A row contains both hems and the
// folded ridge. No camera-facing plane and no emitters with their own clock.
const vertex=`
 attribute vec4 wet;
 uniform vec3 cat,gardener;
 varying vec4 coat;
 varying vec3 pos;
 varying vec2 gap;
 void main(){
   vec4 p=modelViewMatrix*vec4(position,1.);
   vec2 a=p.xy-(viewMatrix*vec4(cat,1.)).xy;
   vec2 b=p.xy-(viewMatrix*vec4(gardener,1.)).xy;
   gap=vec2(length(a),length(b));
   pos=p.xyz;
   coat=wet;
   gl_Position=projectionMatrix*p;
 }`;
// Pink cambium, straw, foam and the blue underside of the reflected bank.
// The normal follows the folded triangle in view space, even in an orbit.
const fragment=`
 varying vec4 coat;
 varying vec3 pos;
 varying vec2 gap;
 void main(){
   vec3 facet=cross(dFdx(pos),dFdy(pos));
   facet*=inversesqrt(max(.000000001,dot(facet,facet)));
   float u=coat.x,v=coat.y,w=abs(v),id=coat.z;
   float vein=v+.081*sin(4.72*u+id);
   float light=abs(dot(facet,vec3(.34,.836,.43)));
   float edge=smoothstep(.49,.98,w);
   float fold=max(0.,1.-abs(vein)*2.65);
   float sap=.5+.5*cos(31.*vein+.9*sin(11.*u+2.*v)+id);
   float threads=.5+.5*cos(63.*vein+2.5*u+1.27*sap);
   float lit=.19+.33*light+.23*fold+.09*sap+.16*u;
   vec3 shade,mid,hi;
   if(id<.5){
     shade=vec3(.225,.011,.093);mid=vec3(1.,.134,.092);hi=vec3(1.,.778,.384);
   }else if(id<1.5){
     shade=vec3(.466,.064,.061);mid=vec3(1.,.54,.165);hi=vec3(1.,.975,.716);
   }else if(id<2.5){
     shade=vec3(.013,.073,.143);mid=vec3(.092,.661,.713);hi=vec3(.956,1.,.827);
   }else if(id<3.5){
     shade=vec3(.207,.062,.168);mid=vec3(.97,.436,.34);hi=vec3(1.,.947,.81);
   }else{
     shade=vec3(.015,.05,.08);mid=vec3(.062,.255,.337);hi=vec3(.287,.843,.798);
   }
   vec3 color=mix(shade,mid,smoothstep(.22,.76,lit));
   float glint=pow(light,7.)*.57+pow(fold,3.)*.61+.15*threads+edge*(.11+.24*u);
   color=mix(color,hi,clamp(glint+u*u*.27,0.,1.));
   float rim=1.-smoothstep(.77,1.04,w);
   float mask=smoothstep(.36,.795,gap.x)*smoothstep(.24,.71,gap.y);
   float opacity=coat.w*(.6+.22*fold+.24*threads)*(.46+.54*rim);
   gl_FragColor=vec4(color,min(1.,opacity)*(.098+.902*mask));
 }`;

export function wetBrush(root,light,name='SpringWaterPetals'){
 const size=13920,geo=new BufferGeometry();
 const pos=new BufferAttribute(new Float32Array(size*3),3).setUsage(DynamicDrawUsage);
 const wet=new BufferAttribute(new Float32Array(size*4),4).setUsage(DynamicDrawUsage);
 const index=new BufferAttribute(new Uint16Array(size*6),1).setUsage(DynamicDrawUsage);
 geo.setAttribute('position',pos);geo.setAttribute('wet',wet);
 geo.setIndex(index);geo.setDrawRange(0,0);
 const cat=new Vector3(),gardener=new Vector3();
 const mat=light?.material()??new ShaderMaterial();
 Object.assign(mat,{side:DoubleSide,transparent:true,forceSinglePass:true,depthTest:true,depthWrite:false,
   uniforms:{cat:{value:cat},gardener:{value:gardener}},blending:NormalBlending,vertexColors:false,
   vertexShader:vertex,fragmentShader:fragment});
 const mesh=new Mesh(geo,mat);
 mesh.name=name;mesh.layers.set(paintOnlyLayer);mesh.renderOrder=4;
 mesh.visible=false;mesh.frustumCulled=false;root.add(mesh);
 let n=0,count=0,limit=0;
 function hide(){
   mesh.visible=false;geo.setDrawRange(0,0);n=0;count=0;
 }
 function begin(p,e,quality,still){
   hide();
   limit=still?1700:quality===0?4140:quality===1?8830:size;
   cat.set(p.x,(p.floor||0)+(p.z||0)+1.32,p.y);
   gardener.set(e.x,(e.floor||0)+(e.z||0)+2.79,e.y);
 }
 // evaluate(u,row) writes the centre in game axes, the tangent across
 // the blade, then a second vector lifting the ridge off that tangent.
 const row={};
 function stroke(steps,color,opacity,evaluate,folds=2){
   if(opacity<.007||n+(folds+1)*(steps+1)>limit)return;
   for(let j=0;j<=steps;j++){
     const u=j/steps;
     row.a=1;row.bx=0;row.by=0;row.bz=0;
     evaluate(u,row);
     for(let i=0;i<=folds;i++){
       const v=2*i/folds-1,r=1-Math.abs(v);
       pos.setXYZ(n,row.x+v*row.dx+r*row.bx,row.z+v*row.dz+r*row.bz,row.y+v*row.dy+r*row.by);
       wet.setXYZW(n,u,v,color,opacity*row.a);
       if(i&&j){
         const a=n-folds-2,b=n-folds-1;
         const ar=index.array;
         ar[count++]=a;ar[count++]=b;ar[count++]=n-1;
         ar[count++]=b;ar[count++]=n;ar[count++]=n-1;
       }
       n++;
     }
   }
 }
 function flush(){
   if(!count)return;
   geo.setDrawRange(0,count);mesh.visible=true;
   for(const b of [pos,wet,index]){
     b.clearUpdateRanges();b.addUpdateRange(0,b===index?count:n*b.itemSize);b.needsUpdate=true;
   }
 }
 return {hide,begin,stroke,flush};
}
