// Slate, a worn sill and an apron of old setts under the drying eaves.
// Work in court-local metres. The same rim is used by navigation and art.
import {stain,interp,carpentry,frame} from './festival-joinery.js';
import {paperCourtyard} from './paper-home-layout.js';

const {hypot,min,max,sin,cos,abs,PI}=Math;
const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const noise=n=>{const t=sin(147.456+n*77.031)*8124.616;return t-Math.floor(t);};
const plane=([x,z],y)=>[x,y,z];
const pick=(colors,n)=>stain(colors[Math.floor(noise(n)*colors.length)]);
const limestone=['888371','8b816e','837e72','938875','857c6b','827b6d','8f8777'];
const slate=['536163','636869','5d6967','4e5b5c','696e68','726d5e','506060'];
const planks=['553f32','664d38','795840','674931','644b38'];
const blocks=['595648','606356','464d49','514e43','686756','54615b'];

// Half-plane clipping retains the exact outline at all three bridge mouths.
function trim(poly,dist){
 const out=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length];
  const u=dist(a),v=dist(b);
  if(u<=0)out.push(a);
  if((u<0&&v>0)||(u>0&&v<0))out.push(interp(a,b,u/(u-v)));
 }
 return out;
}

function cutStone(b,outline,index,path,wet){
 if(outline.length<3)return;
 const center=[0,0];
 for(const p of outline){
  center[0]+=p[0]/outline.length;
  center[1]+=p[1]/outline.length;
 }
 const tone=pick(path?limestone:slate,index);
 const height=(path?.009:.002)+.019*noise(index+46);
 const strength=(path?1:.91+.11*noise(index*7.6))*(wet?.76:1);
 const chips=[];
 // A pair of unequal, short cuts at a few corners breaks the paving
 // silhouettes. Do not add a second polygon of decals on the faces.
 for(let j=0;j<outline.length;j++){
  const a=outline[j],p=outline[(j+outline.length-1)%outline.length],q=outline[(j+1)%outline.length];
  const d=noise(index*13+j);
  if(distance(a,q)<.038)continue;
  if(d>.62&&distance(a,q)>.35&&distance(a,p)>.35){
   chips.push(interp(a,p,.04+(d-.62)*.35),interp(a,q,.095+(d-.62)*.26));
  }else chips.push(a);
 }
 if(chips.length<3)return;
 const lip=chips.map(a=>interp(a,center,min(.12,.019/max(.01,distance(a,center)))));
 const bed=lip.map(a=>plane(a,-.029));
 const top=lip.map((a,i)=>plane(interp(a,center,min(.26,(.032+.068*noise(index*83+i))/max(.1,distance(a,center)))),height));
 b.facet(top,tone,true,0,strength);
 for(let i=0;i<lip.length;i++){
  const j=(i+1)%lip.length,dx=lip[j][0]-lip[i][0],dz=lip[j][1]-lip[i][1];
  const key=(dz-dx)/(hypot(dx,dz)+.001);
  const slope=max(.43,.76+.277*key);
  b.facet([bed[i],bed[j],top[j],top[i]],tone,true,0,strength*slope);
  // Open-ended vein running in from a broken corner.
  if(i===1&&noise(31*index)>.58&&distance(lip[i],center)>.42){
   const q=interp(top[i],plane(center,height),.29);
   q[0]+=.058;
   const t=interp(top[i],plane(center,height),.48+.32*noise(index*3));
   const point=p=>[p[0],p[2]];
   b.line(point(top[i]),point(q),.022,height+.003,stain('44463b'));
   b.line(point(q),point(t),.011,height+.003,stain('51544b'));
  }
 }
}

function flags(b,edge){
 const rocks=[];
 // Two different coursings meet at the well-worn way into the hall.
 // Larger, warmer slabs walk up from the eastern bridge to the rack.
 for(let row=0;row<13;row++){
  const z=-3.81+row*1.257;
  for(let j=-5;j<=5;j++){
   const n=(j+6)+row*12;
   const x=(j+.43*(row%2))*2.44+.73*(noise(n)-.5);
   rocks.push([x,z-.158*x+.49*(noise(n+.345)-.5),n]);
  }
 }
 const apron=trim(edge,([x,z])=>-3.71-z+.019*x);
 for(const [x,z,i] of rocks){
  let outline=apron;
  for(const [u,v,id] of rocks){
   if(id===i||abs(u-x)>6.2||abs(v-z)>4.8)continue;
   const a=(x+u)/2,b=(z+v)/2;
   outline=trim(outline,([px,pz])=>(px-a)*(u-x)+(pz-b)*2.48*(v-z));
   if(outline.length<3)break;
  }
  const flow=abs(x-1.3-z*.69+.59*cos(z*.84));
  const path=flow<2.82+.61*noise(i)||z<.1&&abs(x)<3.31||abs(z-.167*x)<1.5&&x<0;
  cutStone(b,outline,i,path,abs(x)>8.2||z>8.13||z< -2.89);
 }
}

function underRoof(b,edge){
 const {beam}=carpentry(b);
 for(let j=0;j<16;j++){
  const y=-3.736-j*.465;
  const row=trim(trim(edge,([x,z])=>z-y-.019*x),([x,z])=>y-.442+.019*x-z);
  for(let x=-13+1.3*sin(8*j),i=0;x<11;i++){
   const end=x+3.68+noise(j*79+i)*2.91;
   const poly=trim(trim(row,([u])=>x+.017-u),([u])=>u-end);
   if(poly.length>2)b.cap(poly,-.003,pick(planks,j*11+i));
   x=end;
  }
 }
 // Stones along the low threshold are broad enough to read across the
 // grain of the planks. Keep wear below the existing collision surface.
 for(let i=-3;i<=3;i++){
  const x=.22+2.28*i,z=-3.7+.019*x;
  beam([x-1.127,-.026,z-.022],[x+1.12,-.026,z+.022],.341,.133,i%2?'665541':'80694d');
  beam([x-1.127,.033,z+.161],[x+1.12,.033,z+.202],.053,.027,'b29363');
 }
}

function approach(o,creeks,p){
 return creeks.some(({path})=>{
   const [[x,z],[r,s]]=path.points,dx=r-x,dz=s-z,u=p[0]+o.x-x,v=p[1]+o.y-z;
   return abs(u*dz-v*dx)<(path.width*.5+.79)*hypot(dx,dz)&&u*dx+v*dz>0;
 });
}

// A real inlet outside the path: descending stone treads disappear into
// the estuary between piers. No new step inside the walkable court.
function washStairs(b){
 const {beam,face}=carpentry(b);
 const edge=frame(-10.47,0,.54,-.008);
 const joints=[-.46,.31,.68,-.18,-.57,.24];
 const treads=['81816e','797968','707664','647064','536864','435c5c'];
 for(let i=0;i<6;i++){
  const x=-.062-i*.459,split=joints[i],stone=treads[i];
  for(const half of [0,1]){
   const k=i*13+half,a=half?split+.021:-1.86+.095*noise(k),z=half?1.84-.11*noise(k+7):split;
   const h=-.064-i*.203-.031*noise(k+23),shade=.89+.15*noise(k+9);
   // A hollow worn into the nosing catches a little light. The last
   // tread lists across the waterline rather than ending in a bright bar.
   const rows=[a,a+(z-a)*(.27+.43*noise(k+5)),z].map((v,j)=>{
    const n=3*k+j,y=h-.023*noise(n+11)-(i===5?.035*v:0);
    const lip=x-.295+.079*noise(n)+(j===1?.058:0),wear=.04+.082*noise(n+17);
    return [edge(x+.29,y+.006,v),edge(lip+wear,y,v),
     edge(lip,y-wear*.68,v),edge(lip-.012,h-.304,v)];
   });
   for(let j=0;j<2;j++){
    const l=rows[j],r=rows[j+1];
    face([l[0],r[0],r[1],l[1]],stone,0,shade);
    face([l[1],r[1],r[2],l[2]],stone,0,shade*(j?.94:1.07));
    face([l[2],r[2],r[3],l[3]],i>3?'344e50':'455651',0,shade);
   }
   for(const j of [0,2]){
    const side=rows[j];
    face([...side,edge(x+.29,h-.304,j===0?a:z)],'334747');
   }
   face([rows[0][0],rows[2][0],edge(x+.29,h-.304,z),edge(x+.29,h-.304,a)],'344646');
  }
 }
 for(const sign of [-1,1]){
  const z=sign*2.15;
  beam(edge(-.07,-.29,z),edge(-2.83,-1.48,z),.618,.533,'3e4e4b');
  beam(edge(-.07,-.066,z),edge(-2.83,-1.23,z),.711,.212,'616955');
 }
}

function walls(b,o,creeks){
 const edge=o.edge;
 for(let i=0;i<edge.length;i++){
  const a=edge[i],q=edge[(i+1)%edge.length];
  b.side(a,q,-2.36,-.04,stain('253635'));
  const cuts=Math.ceil(distance(a,q)/1.75);
  for(let j=0;j<cuts;j++){
   const lo=interp(a,q,j/cuts),hi=interp(a,q,(j+.982)/cuts);
   const mid=interp(lo,hi,.5);
   if(approach(o,creeks,mid)||mid[0]<-9.6&&abs(mid[1]-.54)<2.19)continue;
   const k=j+31*i;
   for(let n=0;n<3;n++){
    const out=1.006+n*.012+.007*noise(k+13*n);
    const off=u=>u.map(t=>t*out);
    const upper=-.018-.431*n;
    const tone=pick(blocks,k+19*n);
    const r=off(lo),s=off(hi);
    b.side(r,s,upper-.434,upper,tone,1-n*.19);
    b.cap([lo,hi,s,r],upper,tone);
   }
   const p=lo.map(t=>1.014*t),v=hi.map(t=>1.014*t);
   const u=lo.map(t=>(.952+.014*noise(k+7))*t),w=hi.map(t=>(.95+.018*noise(k+17))*t);
   const tone=pick(blocks,k),top=.033+.022*noise(k);
   b.cap([p,v,w,u],top,tone);
   b.side(p,v,-.179,top,tone);
   b.side(w,u,-.03,top,tone);
   if(noise(k+12)>.51)b.line(interp(u,w,.11),interp(u,w,.36+.39*noise(k)),.031,top+.003,stain('706f5e'));
  }
 }
 washStairs(b);
}

// The two solid moorings are the heads of shallow, walkable drains.
// Both the edging and the water use the same cut, including at each turn.
function rill(b,x,z,side){
 const {face}=carpentry(b);
 const left=side<0,len=left?4.91:4.04;
 const pos=(u,w,h)=>{
  const a=u/len,t=sin(PI*a);
  const v=.15*u+(left?.37:-.25)*sin(2*PI*a)*t;
  const k=.204+.096*t+.116*t*t*sin(2*PI*a+1.35)+.086*a;
  return [x+side*u,h,z+v+k*w];
 };
 let prev,lo;
 for(let i=0;i<=20;i++){
  const t=i/20,u=.15+(len-.15)*t;
  const here=(w,h)=>pos(u,w,h),crown=.06+.009*sin(7.23*i);
  const a=1.67+.31*sin(6.714*i),d=1.62+.22*cos(5.843*i);
  const row=[here(-a,.021),here(-a+.11,crown),here(-1.041,crown),here(-.936,.045),
    here(.952,.045),here(1.026,crown),here(d-.107,crown),here(d,.02)];
  if(prev){
   const stone=(i>>1)%3,light=['707466','787765','5a675b'][stone];
   const dark=['535f51','42534e','4b5851'][stone];
   for(const j of [0,1,2,3,4,5,6]){
    const tone=j===3?'23585c':j===1?light:j===5?'626d5e':dark;
    face([prev[j],prev[j+1],row[j+1],row[j]],tone,j===3?.087:0,j===3?.845:.904+.077*sin(j+i));
   }
   if(i%3===1||i===6){
    const first=i%2?1:5;
    const last=first+1;
    const p=interp(prev[first],row[first],.14),q=interp(prev[last],row[last],.14);
    p[1]+=.003;q[1]+=.003;
    face([prev[first],prev[last],q,p],'2e3937');
   }
   // Two broad crossing blocks break the glint at different intervals.
   if(i===(left?9:12)||i===16){
    const y=.072-.008*(i===16);
    const f=lo+.019,r=u+.097;
    const stone=(n,w,offset=0)=>pos(n,w,y+offset);
    const a=stone(f,-1.45),h=stone(r,-1.62),q=stone(r-.056,1.58),d=stone(f+.038,1.32);
    face([a,h,q,d],left?'737363':'595d56');
    face([a,d,stone(f+.039,1.33,-.017),stone(f,-1.46,-.016)],'404b47');
    face([q,d,stone(f+.025,1.48,-.01),stone(r-.08,1.69,-.016)],'858271');
   }
  }
  prev=row;lo=u;
 }
}

// One worn stone has a funnel cut directly through its lip. The outer
// shoulder remains inside the old pillar, so it can be read as a solid.
function wellhead(b,x,z,r){
 const {face}=carpentry(b);
 const tone=['4d5753','374543','616c5e','7b7a64','525f52','2e4745'];
 const rings=[];
 for(let i=0;i<=16;i++){
  const a=2*PI*i/16,tip=Math.max(0,cos(a));
  const t=.382-.099*cos(a)-.207*tip**6+.026*sin(a*3.0);
  const scale=.96-.034*cos(3*a+.66)-.019*sin(5*a);
  const c=(q,y)=>[x+r*scale*q*cos(a),y,z+r*scale*q*sin(a)];
  const row=[c(.994,-.031),c(.997,.062),c(.932,.091),c(.87,t-.038),
    c(.825,t),c(.661,t-.008),c(.583,.046)];
  if(i){
   const p=rings[i-1];
   for(let j=0;j<row.length-1;j++)
    face([p[j],p[j+1],row[j+1],row[j]],tone[[0,2,1,3,4,5][j]],0,.91+.083*sin(a*3+j));
   face([[x,.046,z],p.at(-1),row.at(-1)],'25595d',.09);
  }
  rings.push(row);
 }
}

function piers(b){
 const {lathe}=carpentry(b);
 for(const [x,z,r] of paperCourtyard){
  const at=frame(x,0,z),high=z<0;
  if(high){
   lathe(at,[[-.045,r],[.12,r,'384744'],[.24,r*.81,'797568'],[.29,r*.78,'575648'],
    [.35,r*.63,'34403e'],[.61,r*.56,'53473a'],[.678,r*.53,'9e7a4b'],[.73,r*.45,'283434']],10);
  }else{
   const side=x<0?-1:1;
   // Old stone covers over the two drains, one with the folded desk
   // fixed to it. Only the footing rises inside the solid radius.
   if(side<0){
    lathe(at,[[-.08,.603],[.084,.603,'414b49'],[.128,.502,'596358'],[.152,.211,'4c4b43']],9);
   }else{
    wellhead(b,x,z,r);
   }
   rill(b,x,z,side);
  }
 }
}

export function landing(b,o,creeks){
 b.cap(o.edge,-.034,stain('393e37'));
 flags(b,o.edge);
 underRoof(b,o.edge);
 walls(b,o,creeks);
 piers(b);
}
