import {Group} from '../../vendor/three.min.js';
import {carpentry} from './festival-joinery.js';
import {gradeProfile} from './graded-path.js';
import {pigments,soak} from '../shore-pigment.js';
import {ebbEstuarySurface as water} from './depth.js';
import {reedPatch} from './mayfly-rushes.js';
import {siltyFloor} from './mayfly-silt.js';
import {sharedLoam} from './petal-clay.js';

const {PI,cos,sin,min,max}=Math;
const clip=t=>max(0,min(1,t));

// Cut the wet mat, lashings and soil from the same section of the
// two old swept segments. No straight overlapping rectangles at the elbow.
export function strandRows(link){
 const w=link.width*.5,points=link.points.map(([x,y])=>[x,y,0,w]);
 const [p,q,r]=points;
 return Array.from({length:68},(_,i)=>{
  const z=p[1]+(r[1]-p[1])*i/67;
  const [a,b]=z>=q[1]?[p,q]:[q,r];
  const mid=a[0]+(z-a[1])*(b[0]-a[0])/(b[1]-a[1]);
  const sides=[-1,1].map(sign=>{
   let l=0,h=w+.18;
   for(let k=0;k<13;k++){
    const m=(l+h)/2;
    if(gradeProfile({points},mid+sign*m,z).edge>=0)l=m;else h=m;
   }
   return mid+sign*l;
  });
  // A fixed fraction across the section follows the inside mitre and
  // the smaller outside arc. The two landings overlap the original rooms.
  const at=(u,h=0)=>[sides[0]+(sides[1]-sides[0])*(u*.5+.5),h,z];
  return {sides,at,z};
 });
}

export function reedCauseway(link,bank,straw){
 const rows=strandRows(link),{face,beam}=carpentry(bank),sprout=reedPatch(straw);
 const mat=['806444','806247','916e48','826443','765b41'];
 for(let i=1;i<rows.length;i++){
  const {at}=rows[i],last=rows[i-1].at;
  const bound=(u,t,a,b,h,c)=>face([last(u,h),last(t,h),at(b,h),at(a,h)],c,0,.92+.086*sin(3.416*i));
  bound(-1,1,-1,1,-.018,'4a4237');
  // Cut rushes are flattened into an old walking mat. Its torn borders
  // fray into the shoulder, while the sunken weft stays below the feet.
  const weave=(n,s)=>s*(.809+.046*sin(n*.674+s)+.084*cos(n*1.878+s));
  bound(weave(i-1,-1),weave(i-1,1),weave(i,-1),weave(i,1),-.011,mat[(i+Math.floor(i*.23))%5]);
  if(i%9===0||i%13===0){
   const edge=.79+.11*sin(i);
   for(const s of [-1,1]){
    const p=at(s*edge,-.007),q=last(s*.219,-.007);
    face([p,q,[q[0],-.007,q[2]-.051],[p[0],-.007,p[2]-.092]],'56412d');
   }
  }
  for(const s of [-1,1]){
   const b=.618*s-.047;
   bound(b-.021,b,b-.021,b,-.007,'a3845d');
   bound(s*.911,s*.962,s*.911,s*.962,-.012,'4d3930');
   if(rows[i].z< -103.16&&rows[i].z> -116.55&&i%9===3)
    beam(at(s*.841,-.016),at(s*.996,-.016),.081,.055,'896343');
  }
 }
 for(const s of [-1,1]){
  let prev;
  for(const [i,{at,z}]of rows.entries()){
   const t=-z,west=s<0;
   const shoulder=clip((t-101.478)*1.67)*clip((117.531-t)*1.74);
   const wave=clip((t-102.36)*.456)*clip((116.87-t)*.412);
   const w=west?min(2.223+.474*cos(i*.369),max(.244,(116.616-t)*.356)):
    2.742+.613*cos(.283*i)+1.212*sin(i*.174);
   const root=at(s),pt=(u,h)=>[root[0]+s*u,h,z];
   const earth=shoulder*w;
   const shelf=[pt(-.046,-.053),pt(.053,-.119),pt(.267*earth,-.178-.082*cos(i*.832)),
    pt(.565*earth,-.419+.193*sin(i*.622)),pt(.893*earth,-.861+.081*cos(i*1.072)),
    pt(1.152*earth,water-.076),pt(earth*1.247+.18,water-.532)];
   if(prev){
    for(const [k,c]of ['624c32','564836','474630','3f3f31','2e3b3b','252c3d'].entries())
     face([prev[k],shelf[k],shelf[k+1],prev[k+1]],c,0,.947+.132*sin(i*1.439));
    if(wave>.29)beam(shelf[1],prev[1],.091,.187,'59412b');
   }
   if(wave>.22&&w>.84){
    const h=(west?.793:1.301)*wave;
    if(i%11<7)sprout(shelf[3],h*(.88+.231*cos(i*.815)),i+63,i%4===1?2:0,i%8===5);
    sprout(shelf[4],h*(1.117+.473*sin(i*.442)),i+31,i%7<3?1:0,false);
   }
   prev=shelf;
  }
 }
 // The east bank sweeps out into marsh. Beyond the clumps, broken
 // islands of rushes end in the river, never above the terrace walk.
 for(let i=0;i<77;i++){
  const t=i/76,x=229.53+12.478*t,z=-104.388-5.242*sin(PI*t)+1.818*t;
  const width=sin(t*PI)**.491;
  for(let j=0;j<3;j++){
   const k=i+j*77,lift=width*(1.472+.678*sin(k*2.478))+.418;
   const p=[x+.417*cos(k*2.34),water-.056,z+width*(1.516*(j-1)+.54*sin(k*1.631))];
   if(j===1||k%5<3)sprout(p,lift,k,j===2?0:k%2===1?2:1,k%19===7,6);
  }
 }
}

export function mountReedCauseway(link,batch,light){
 const root=new Group(),bank=batch(),beds=batch(),mat=light.material(),field=light.material();
 root.name=link.slug;
 mat.uniforms.printGain={value:0};field.uniforms.printGain={value:0};
 pigments(mat);soak();
 if(mat.fragmentShader)mat.fragmentShader=mat.fragmentShader.replace('if(wick.w>.001)',`
  {
   vec2 row=world.xz-vec2(225.994,-109.11);
   float lateral=row.x-row.y*(row.y>.0?.0158:.2085);
   float bank=smoothstep(1.13,2.53,abs(lateral)+.393*coarse);
   float damp=smoothstep(.08,.816,grit(world.xz*vec2(.611,.324))+.3*bank);
   float grain=grit(world.xz*vec2(1.85,24.9)+.631*fine);
   c=rubbed(c,vec2(row.y,lateral),true,.826);
   c*=.833+.332*grain;
   c=mix(c,vec3(.037,.065,.069)+.421*c,damp*.61);
   c*=1.-.49*bank;
   float join=smoothstep(11.93,16.47,length(world.xz-vec2(227.,-91.)));
   c=gardenSlates(world.xz,c,1.-bank,.14+.56*bank,h,.857*join*smoothstep(-.371,-.084,world.y));
   c=mix(c,vec3(.026,.031,.065)+.27*c,.735*(1.-smoothstep(-1.112,-.146,world.y)));
  }
  ${sharedLoam}
  if(wick.w>.001)`);
 siltyFloor(mat,true);
 reedCauseway(link,bank,beds);
 const soil=bank.bake(mat),rush=beds.bake(field);
 soil.name='RushMat';rush.name='WindBentReeds';
 root.add(soil,rush);return root;
}
