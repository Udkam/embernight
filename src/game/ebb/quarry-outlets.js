import {carpentry,interp} from './festival-joinery.js';
import {sightBend,mountSightInlet,culvertStone} from './sight-inlet.js';
import {reedPatch} from './mayfly-rushes.js';
import {ebbEstuarySurface} from './depth.js';
import {Vector4} from '../../vendor/three.min.js';

const {sin,cos,hypot,min,max,ceil}=Math;
const tide=ebbEstuarySurface;
const smooth=x=>{const t=max(0,min(1,x));return t*t*(3-2*t);};

// The surveyor wrote the two courses in different orders. March in the
// direction of water. At the culvert inherit the miller's actual mitre.
export function outletFrame(link){
 const marsh=link.slug==='ArcadeToMayfly';
 const start=marsh?link.points[0]:link.points[2],end=link.points[1];
 const len=hypot(end[0]-start[0],end[1]-start[1]);
 const u=(end[0]-start[0])/len,v=(end[1]-start[1])/len;
 const corner=marsh?null:sightBend(link);
 const at=(t,s,h)=>{
  const a=[start[0]+u*t-v*s,h,start[1]+v*t+u*s];
  if(marsh||t<len-2.17)return a;
  const k=smooth((t-len+2.17)/2.17);
  const seam=corner.at(0,s,h);
  a[0]+=k*(seam[0]-(end[0]-v*s));
  a[2]+=k*(seam[2]-(end[1]+u*s));
  return a;
 };
 return {marsh,at,w:link.width*.5,len};
}

export function cutOutlet(link,b,grass){
 const {marsh,w,at,len}=outletFrame(link),{face}=carpentry(b);
 const plant=reedPatch(grass);
 // The reservoir floor is higher than the first two courses. The old
 // sharp cap disappears under the table. The other end meets silty mud
 // to the north and the stone half drain to the south, down to its bed.
 const shape=(d,side)=>{
  const carry=smooth((d-2.12)/4.507),meet=smooth((d-len+2.972)/2.972);
  const f=marsh?-.041-.035*meet:-.044+.062*carry;
  const mark=s=>at(d,s*side,f);
  const after=marsh?carry*(1-meet):carry;
  const cut=marsh?.454+.068*sin(d*1.611)*after:.509+.081*carry;
  const heel=marsh?cut+.171:cut+.19;
  const raw=marsh?1-meet:1-carry;
  const lip=k=>k+raw*.042*sin(1.971*d+side);
  const spread=smooth((d-2.09)*.5)*(1-meet);
  const seep=marsh?(.83+.57*sin(.726*d+side)+1.23*sin(.556*d)**2):.524+.42*cos(side+d*.931);
  const bank=max(.16,seep)*spread;
  const bottom=marsh?f-.057*(1-meet):f-.054;
  const bed=s=>at(d,side*s,bottom);
  const toe=(s,h)=>at(d,side*(w+s),h);
  const swell=.029*spread*sin(d*.947+side);
  const flared=.092+bank*.114;
  return [bed(0),bed(lip(cut)),mark(lip(heel)),mark(w-.19-.35*bank),
    mark(w),toe(flared,-.34+swell),toe(.33+bank*.56,-.738+bank*.088),
    toe(.616+bank,tide-.032),toe(.729+bank*1.347,tide-.619)];
 };
 const nx=ceil(len/.404);
 const clay=['33393a','726451','67563b','705c40','5f4c39','494134','435048','343b38'];
 const culvert=['364447','786550','635b4e','62513f','554b42','4c4a40','403b33','343b38'];
 for(const side of [-1,1]){
  let prev=shape(0,side);
  for(let i=1;i<=nx;i++){
   const d=i*len/nx,row=shape(d,side);
   for(const [k,colour] of (marsh?clay:culvert).entries()){
    const stain=.82+.06*sin(k*1.742+i*.867)+.118*cos(.39*i+1.437*side);
    const t=marsh?stain+.097*smooth((d-4.415)/4):.92+.147*cos(1.146*Math.floor(i/(side>0?3:4))+k);
    face([prev[k],prev[k+1],row[k+1],row[k]],colour,0,t);
   }
   if(marsh&&d>4.77&&i<nx-1&&(side===1||i%4===0)){
    const seed=interp(row[5],row[6],.271+.19*sin(i*.875));
    const sz=side===1?.829+.373*cos(.846*i):.673;
    if(i%6!==0)plant(seed,sz,side+2*i,i%5===0?3:1,false,8);
    if(i%4===2)plant(interp(row[6],row[7],.816),.991,i,2,false,11);
   }else if(!marsh&&d>2.268&&i<nx-1&&i%(side>0?3:4)===0){
    const q=(a,t,h)=>{
      const coord=interp(interp(prev[2],row[2],a),interp(prev[4],row[4],a),t);
      coord[1]+=h;
      return coord;
    };
    const l=.29+.236*sin(d*.964);
    face([q(.017,0,.003),q(l,1,.003),q(l+.082,1,.003),q(.103,0,.003)],'3f372c');
    face([q(.103,0,.002),q(l+.082,1,.002),q(l+.169,1,.002),q(.188,0,.002)],'958568');
   }
   prev=row;
  }
  if(!marsh){
   // Pitched spillway cheeks below the two hauling tracks.
   const point=(t,s,h)=>at(t,(w+s)*side,h);
   for(const t of [7.117+(side>0?.611:0),9.492,11.721]){
    const p=point(t,.014,-.161),q=point(t+1.347,.017,-.165);
    const k=point(t,.569,tide-.294),e=point(t+1.574,.584,tide-.346);
    const f=point(t,.368,-.481),g=point(t+1.173,.384,-.521);
    face([p,q,g,f],'817259');face([f,g,e,k],'423831');face([f,k,p],'534536');
   }
  }
 }
}
// Both sides of the cut sample the same mud pattern. At the ferry the
// bed splits out into a fan of silt and vanishes underneath the reeds.
function slipway(mat,way,marsh){
 if(!mat.fragmentShader)return;
 const [a,b,c]=marsh?way.points:[...way.points].reverse();
 const frame=(p,q)=>{
  const dx=q[0]-p[0],dy=q[1]-p[1],n=hypot(dx,dy);
  return new Vector4(p[0],p[1],dx/n,dy/n);
 };
 mat.uniforms.entryLine={value:frame(b,a)};
 mat.uniforms.exitLine={value:frame(b,c)};
 mat.uniforms.rillLength={value:hypot(b[0]-a[0],b[1]-a[1])};
 const threshold=`
 {
  vec2 r=world.xz-entryLine.xy;
  float s=dot(r,entryLine.zw),q=dot(r,exitLine.zw);
  float k=smoothstep(-.536,.536,q-s);
  vec2 tangent=normalize(mix(-entryLine.zw,exitLine.zw,k));
  float along=mix(-s,q,k),side=dot(r,vec2(-tangent.y,tangent.x));
  float y=along+rillLength;
  float raw=grit(world.xz*vec2(.312,.581));
  float flakes=grit(vec2(1.25*side,4.719*along)+raw);
  float gnaw=grit(world.xz*vec2(2.619,4.46));
  float twist=(.29*raw+.31*flakes+.4*gnaw-.5);
  float dash=abs(side+.331*twist);
  float water=1.-smoothstep(.344,.548,dash+.217*twist);
  float lip=exp(-26.*abs(dash+.169*twist-.489));
  float edge=smoothstep(1.694,2.382,dash+.64*twist);
  float top=smoothstep(-.697,-.162,world.y)*(.68+.32*smoothstep(.392,.885,abs(n.y)));
  vec3 earth=mix(vec3(.162,.148,.133),vec3(.332,.308,.226),raw*.73+gnaw*.27);
  earth*=.863+.277*flakes+.142*twist;
  earth=mix(earth,vec3(.125,.139,.112),edge*.786);
  vec3 wetMud=earth*vec3(.49,.624,.669)+vec3(.016,.023,.039);
  vec3 exposed=mix(earth,wetMud,water)+vec3(.096,.081,.052)*lip*(.235+.71*flakes);
  float opening=1.-smoothstep(3.83,7.82,y+twist*2.422);
  float sluice=${marsh?'1.-smoothstep(1.139,5.623,along+twist*2.971)':'opening*.868'};
  vec3 lipStone=vec3(.19,.174,.182)*(.716+.421*raw+.189*gnaw);
  lipStone*=1.-.327*water-.14*edge;
  exposed=mix(exposed,lipStone,opening);
  float spume=exp(-12.71*abs(world.y+1.031+.173*twist));
  vec3 foot=vec3(.066,.087,.098)*(.861+.289*flakes)+vec3(.089,.107,.079)*spume;
  c=mix(c,mix(foot,exposed*(.61+.39*h),top),sluice);
 }
`;
 mat.fragmentShader='uniform vec4 entryLine,exitLine; uniform float rillLength;\n'+
   mat.fragmentShader.replace('if(wick.w>.001)',threshold+'if(wick.w>.001)');
}

export function quarryOutlet(link,batch,light,beach){
 const marsh=link.slug==='ArcadeToMayfly';
 if(!marsh&&link.slug!=='SightToArcade')return;
 const bank=batch(),growth=batch();
 cutOutlet(link,bank,growth);
 const skin=culvertStone(light);
 slipway(skin,link,marsh);
 const mesh=bank.bake(skin);
 mesh.name=marsh?'FerryRill':'ChiselCut';
 if(marsh){
  slipway(beach.mesh.material,link,true);
  mesh.add(growth.bake(light.material()));
  mesh.add(beach.mesh);
 }else mesh.add(mountSightInlet(link,batch,light));
 return mesh;
}
