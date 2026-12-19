import {carpentry,frame,interp} from './festival-joinery.js';
import {huntFloor} from './reed-hunt.js';

const {cos,sin,PI,pow,hypot}=Math;
const unit=i=>{const v=sin(i*541.38+12.25)*43758.76;return v-Math.floor(v);};

// Reed leaves fold along a spine and turn back under their weight. Group
// the seed heads into broad flags of light instead of fencing the field.
export function reedFan(b,at,s,k,pale=true){
 const {face}=carpentry(b);
 for(let j=0;j<13;j++){
  const a=2.4*j+2*k,q=k*24+j,u=cos(a),v=sin(a);
  const h=s*(.46+.61*unit(q+13)),reach=(.19+.69*unit(q+47))*s;
  const stem=j%5===1&&pale;
  const width=s*(stem?.014:.033+.043*unit(q));
  const pos=(t,d=0)=>at(.083*u*s+.39*s*t*t+u*reach*t*(stem?.33:1)+v*width*d,
     h*(t*(stem?1.28:1.62)-(stem?0:.98)*pow(t,3)),.085*v*s+v*reach*t*(stem?.47:1)-u*width*d);
  const colour=stem?'bc9352':j%4===1?'6e7642':j%4===0?'435638':'31472e';
  face([pos(0,-.29),pos(0,.29),pos(.46,.95),pos(.46,-.95)],colour,0,.84);
  face([pos(.46,-.95),pos(.46,.95),pos(.78,.69),pos(.78,-.69)],colour,0,1.12);
  face([pos(.78,-.69),pos(.78,.69),pos(1)],j%3===0?'c59452':colour,.03,1.24);
  if(!stem)continue;
  const head=j===6?'fcdea2':'d5b474';
  for(let n=0;n<6;n++){
   const r=.088*unit(n+q),lo=pos(.83+n*.031),hi=pos(1.01+n*.033);
   const plume=(t,f)=>{const p=interp(lo,hi,t);p[0]+=(n%2?-r:r)*s*t+f*.031*s;p[2]+=s*.055*sin(n*57.2)*t;return p;};
   face([lo,plume(.47,1),plume(1,0),plume(.52,-1)],head,.114+.027*(n%3));
  }
 }
}

const mouth=(x,z)=>(z<-10&&x>-11.3&&x<3.6)||(x>17&&z>-11.8&&z<-1.92);
// A flat, rain-dark strip is the end of the walkable silt. At the far
// shoreline the bog rises into beds of grass. Both mouths interrupt it.
export function mountReedBed(batch,mat,edge=huntFloor){
 const b=batch(),{face}=carpentry(b);
 let m=0;
 const rows=[];
 for(let i=0;i<edge.length;i++){
  const a=edge[i],z=edge[(i+1)%edge.length],len=hypot(a[0]-z[0],a[1]-z[1]);
  for(let j=0;j<Math.ceil(len/.63);j++){
   const [x,y]=interp(a,z,j/Math.ceil(len/.63)),gate=mouth(x,y);
   const f=.51+.33*cos(x*.51+y*.49)+.16*sin(x*.79-y*.65),s=(y<0?.96:.45);
   const p=(d,h)=>[x*(1+d*.053),gate?Math.min(-.226,h):h,y*(1+d*.081)];
   rows.push([p(-.19,-.052),p(.11,.093+f*.14),p(1.16+f,.04+f*s),p(3.43+f*3,-.262+f*.52),p(5.61+f*6,-1.2)]);
   if(gate)continue;
   // Grouping and scale follow the crescent of the mud bank.
   const clump=(r,t,lit)=>{
    const outer=1.16+f,wash=3.43+f*3,crest=.04+f*s,bend=-.262+f*.52;
    const bottom=r<=outer?crest*r/outer:crest+(bend-crest)*Math.min(1,(r-outer)/(wash-outer));
    const [xx,h,yy]=p(r,Math.min(0,bottom)-.043);
    if(!mouth(xx,yy))reedFan(b,frame(xx,h,yy,unit(m)*.34),t,m++,lit);
   };
   if(f>.10||j%4===0)clump(.34+unit(m)*.65,(.82+unit(m)*.61+f*.77)*s,j%4!==2);
   if(f>.23&&j%2===0)clump(2.14+unit(m)*1.66,(1.41+unit(m)+f*1.52)*s,j%5<2);
   if(f>.62&&j%4===0)clump(4.8+f,(3.44+unit(m)*2.11)*s,true);
  }
 }
 rows.forEach((p,i)=>{
  const q=rows[(i+1)%rows.length];
  for(let j=0;j<4;j++)face([p[j],q[j],q[j+1],p[j+1]],['76805b','555437','354632','25372e'][j],0,.76+unit(i)*.32);
 });
 return b.bake(mat);
}

// The disused outlet stays shut until the player has learnt both ends.
export function blindEarth(batch,mat){
 const b=batch(),{face,beam}=carpentry(b);
 for(let j=0;j<17;j++){
  const x=-11.7+j*.99,z=-12.5-.104*unit(j);
  const top=.18+unit(j)*.24;
  face([[x,-.08,z+.42],[x+1,-.08,z+.42],[x+1.18,top,z-.42],[x+.14,top,z-.38]],'595a44');
  face([[x+.14,top,z-.38],[x+1.18,top,z-.42],[x+1.1,-1.22,z-5.4],[x+.05,-1.21,z-5.21]],'484634');
  reedFan(b,frame(x,.02,z-.6),.92+unit(j)*1.38,124+j,j%3===0);
  if(j%3===2)reedFan(b,frame(x,-.19,z-2.52),1.42+unit(j+4)*2.31,153+j,true);
 }
 for(let j=0;j<4;j++)beam([-7.73,.24+j*.14,-12.58],[-1.2,.17+j*.17,-12.72],.19,.14,j===3?'876035':'563c2d');
 for(const x of [-7.14,-1.92])beam([x,.09,-12.49],[x+.144,.89,-12.37],.14,.112,'b19161');
 return b.bake(mat);
}
