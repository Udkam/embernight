import * as T from '../../vendor/three.min.js';
import {gradeProfile} from './graded-path.js';
import {contourSkin} from '../terrain-skin.js';
import {sedgeApron} from './slough-water.js';
import {reedFan} from './reed-margin.js';
import {carpentry,stain} from './festival-joinery.js';
const {sin,cos,abs,ceil,min,max,hypot}=Math;
export function headgateBank(ground,edge,way){
 const q=way.reed,[x0,x1,y0,y1]=q.bounds;
 const sample=(x,y)=>gradeProfile(q,x,y);
 // Render the foot surface from the exact carrier. Outside it the steep wet
 // bank is lower, rising from the river instead of a suspended floating cap.
 contourSkin(ground,{bounds:[x0-.21,x1+.21,y0-.21,y1+.21],pitch:.172,drop:.22,footer:stain('504435'),
  sample(x,y){
   const p=sample(x,y);
   const ford=min(1,max(0,(y-174.94+.141*sin(x*4.39)+.096*sin(10.4*x))*.86));
   return {...p,floor:p.floor+.032-.064*ford};
  },
  paint(face){
   const p=face[0];
   const succession=sin(p.x*.63+p.y*.82)+.29*sin(p.x*2.13-p.y*.62);
   const grain=sin(p.x*3.81)*sin(p.y*5.93);
   return {colour:stain(succession>.54?'736746':succession<-.50?'685835':'6f5e42'),
     shade:(.86+.031*grain+.058*sin(p.y*.72-p.x*.49))*(.72+.28*min(1,max(0,p.edge*.61)))};
  }
 });
 contourSkin(edge,{bounds:[x0-3.4,x1+3.4,y0-3.4,y1+3.4],pitch:.225,drop:1.13,footer:stain('353a34'),
  sample(x,y){
   const p=sample(x,y),dist=max(0,-p.edge),skin=p.floor-.074-dist*.362-.114*dist**2;
   // Leave both genuine old flats free of authored mud and plants.
   const fade=min(1,max(0,(p.floor+.16)*2.4)),reed=.51+.27*sin(.79*x+1.13*y)+.21*cos(1.32*x-.42*y);
   return {x,y,edge:p.edge+(.997+2.18*reed)*fade,floor:skin-.019+min(dist,.86)*(.357*reed-.19)};
  },paint(face){
   const p=face[0];
   return {colour:stain(p.floor<-.48?'383c30':p.floor<-.13?'494933':'58603b'),shade:.86+.17*cos(p.x*.69+p.y*.51)};
  }
 });
 const rows=[],{face}=carpentry(edge);
 let run=0;
 for(let j=1;j<q.points.length;j++){
  const p=q.points[j-1],r=q.points[j],l=hypot(r[0]-p[0],r[1]-p[1]);
  if(l<.035)continue;
  const u=(r[0]-p[0])/l,v=(r[1]-p[1])/l,n=max(1,ceil(l/.462));
  for(let k=1;k<=n;k++){
   const f=k/n,s=run+l*f;if(s<7.7||s>33.67)continue;
   const x=p[0]+(r[0]-p[0])*f,y=p[1]+(r[1]-p[1])*f,h=sample(x,y).floor;
   const taper=max(0,min(1,(s-7.7)*.312,(32.43-s)*.412)),w=p[3]+(r[3]-p[3])*f;
   const point=(t,z,along=0)=>[x+v*t+u*along,h+z,y-u*t+v*along];
   const sides=[-1,1].map(d=>{
    let t=w+.062;
    for(let a=0;a<38&&sample(x+v*d*t,y-u*d*t).edge>-.42;a++)t+=.075;
    return (r,h,a=0)=>{
     const [xx,,yy]=point(d*(r+t),0,a);
     return [xx,sample(xx,yy).floor+h,yy];
    };
   });
   rows.push({s,taper,sides,x,y});
  }
  run+=l;
 }
 for(let j=1;j<rows.length;j++){
  const a=rows[j-1],b=rows[j];
  if(hypot(a.x-b.x,a.y-b.y)>.75)continue;
  const sweep=(z,r,h)=>z.sides[0](r,(h+.277)*z.taper-.383);
  const cap=z=>.487+.314*sin(z.s*.39)+.079*cos(z.s*1.32);
  // Two retaining courses bite back into the old headgate. The upper
  // stones dip out of sight at the far end rather than hanging in air.
  for(let k=0;k<2;k++){
   const A=z=>sweep(z,.093+k*.319,k?cap(z)+.19:cap(z));
   const B=z=>sweep(z,.451+k*.319,k?cap(z)+.223:cap(z)+.031);
   const C=z=>z.sides[0](.022+k*.319,-1.11);
   const D=z=>z.sides[0](.491+k*.319,-1.46);
   const dye=(Math.floor((j+k)*.37)+k)%3;
   face([C(a),C(b),A(b),A(a)],k?'3b4135':'343831');
   face([A(a),A(b),B(b),B(a)],['665940','857752','676044'][dye],0,.854+.119*cos(b.s*1.435));
   face([B(a),B(b),D(b),D(a)],'434634');
   if((j+2*k)%4===2&&a.taper>.74){
    const E=(r,z)=>a.sides[0](r+.319*k,(cap(a)+(k?.493:.318))*a.taper-.374,z);
    face([E(.114,0),E(.414,0),E(.41,.067),E(.129,.067)],'2d2e28');
   }
   for(const z of [a,b])face([C(z),A(z),B(z),D(z)],'534e38');
  }
  const skirt=cos(1.05*b.y-.36*b.x);
  for(const d of skirt>.46?[-1,1]:[1]){
   const at=(u,h,v)=>b.sides[d>0?1:0](d>0?.02+.53*u+.192*h:1.09+.58*u+.23*h,
      h-(d>0?.363:.872),v*.806);
   const tall=(d>0?.46:1.013)+.19*sin(j*.471)+.55*skirt;
   if(b.taper>.18&&(j%4===1||tall>.46))reedFan(edge,at,(.752+max(.17,tall))*b.taper,729+j+d,j%5<3);
  }
 }
}
export function mountHeadgate(way,batch,light){
 const g=new T.Group(),ground=batch(),edge=batch();
 g.name=way.slug;headgateBank(ground,edge,way);
 const mat=light.material();
 if(mat.fragmentShader){
  mat.uniforms.printGain={value:0};
  const wet=`
    {
     vec2 cut=world.xz-vec2(253.77,174.55);
     float soil=grit(vec2(cut.x-.26*cut.y,cut.y)*vec2(.79,2.41));
     float wash=1.-smoothstep(.136,.904,world.y+.263*(soil-.45));
     float shoulders=grit(cut*vec2(.414,.341)+.11*soil);
     vec3 clay=vec3(.169,.211,.157)*(.716+.24*soil+.421*shoulders);
     vec2 pace=world.xz-vec2(257.91,161.76);
     // Two bands where the barrows turn from the sluice to the reed bed.
     float p=pace.y-1.749;
     float hook=.5*(p+sqrt(p*p+4.));
     float path=pace.x-.36+.982*pace.y-.47*hook-.024*hook*hook+.18*sin(.612*pace.y);
     float groove=abs(abs(path+.286*(soil-.5))-.762);
     float leaf=grit(vec2(cut.x-.62*cut.y,cut.y)*vec2(.55,.11)+soil*.26);
     float dry=exp(-.103*path*path);
     vec3 silt=mix(c*vec3(.74,.816,.616),vec3(.361,.282,.174),dry*.92);
     silt*=.678+.437*soil+.178*leaf+.16*shoulders;
     float grass=grit(vec2(path*1.313,pace.y*.88)+leaf*2.24);
     float bruise=smoothstep(.21,.679,grass-.28*soil+.18*leaf);
     silt*=1.-.36*exp(-6.25*groove)*bruise;
     silt*=.818+.263*smoothstep(.21,.68,leaf+.19*grass);
     float rain=smoothstep(.512,.77,shoulders+.209*grass)*exp(-2.41*groove);
     rain*=smoothstep(.694,1.144,world.y)+1.-smoothstep(.07,.31,world.y);
     silt=mix(silt,vec3(.141,.202,.153)+vec3(.174,.196,.071)*smoothstep(.51,.78,soil),rain*.89);
     c=mix(silt*(.76+.24*h),clay*(.66+.34*h),wash*(.6+.28*leaf));
    }
  `;
  mat.fragmentShader=mat.fragmentShader.replace('if(wick.w>.001)',wet+sedgeApron+'if(wick.w>.001)');
 }
 g.add(ground.bake(mat),edge.bake(light.material()));
 g.userData.drawReedBank=()=>[];
 return g;
}
