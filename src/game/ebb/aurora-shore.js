import {carpentry,frame,interp} from './festival-joinery.js';
import {bindweed} from './petal-trellis.js';
import {ebbEstuarySurface as water} from './depth.js';
import {orchardTrellis} from './aurora-trellis.js';
import {limb} from './aurora-bough.js';
const {PI,sin,cos,abs,max,min,hypot}=Math;
const clip=t=>min(1,max(0,t));
const rise=(x,a,b)=>clip((x-a)/(b-a));

export function coldFrame(o,b,leaf){
 const {face}=carpentry(b),{cluster}=bindweed(leaf);
 orchardTrellis(o,{facet(points,c,_,lit,w){face(points,c,lit,w);}});
 const rows=[];
 for(const [i,p]of o.edge.entries()){
  const z=o.edge[(i+1)%o.edge.length],n=Math.ceil(hypot(z[0]-p[0],z[1]-p[1])/.403);
  for(let j=0;j<n;j++){
   const [x,y]=interp(p,z,j/n),r=hypot(x,y),ix=x/r,iy=y/r;
   // The western nursery, rain channel and the optional eastern step
   // share their full original mouth. The south-east stays under water.
   const north=rise(-y,5.97,10.06),west=rise(-x,6.9,11.3),east=rise(x,6.42,10.04);
   const cut=rise(abs(y-3.24),2.739,5.997)*rise(abs(x-1.396),3.328,5.719);
   const arm=rise(y,6.35,10.36)*rise(abs(x-1.6),3.499,6.13);
   const bank=clip(north+cut*(.446*east+.686*west)+.413*arm);
   const k=rows.length,wave=.51+.335*cos(.24*k)+.159*sin(k*.704);
   const d=.443+bank*(3.248+wave*2.389)+north*2.514;
   const u=(s,h)=>[x+ix*s,h,y+iy*s];
   const h=water+.441*wave;
   const row=[u(-.21,-.062),u(.076,-.103),u(.134+d*.082,-.323+.43*bank),
    u(.156+d*.276,-.61+bank*(.923-.498*north)),u(.398+d*.437,-.721+.508*bank+.047*wave),
    u(.617*d,h+.483*bank),u(.941*d,h-.274+.181*bank),u(1.528*d,water-.421)];
   rows.push(row);
   if((north>.67||cut>.61||arm>.48)&&bank>.162&&k%7!==4){
    const t=.372+.861*wave;
    if(north>.6||t>.762)cluster(row[4],t*(north>.6?.914:.667),k,k%5+5,0);
    if(k%6<3&&bank>.43)cluster(row[5],t*.811,k+211,7,0);
   }
  }
 }
 for(const [i,p]of rows.entries()){
  const q=rows[(i+1)%rows.length];
  for(const [k,c]of ['56473c','423b35','424339','383932','363b32','2c3937','26303c'].entries())
   face([p[k],p[k+1],q[k+1],q[k]],c,0,.859+.161*cos(k*1.84+i*.631));
 }
}

export function seedWindow(b,screen){
 const {beam,face,cord}=carpentry(b),paper=carpentry(screen);
 const at=frame(8.94,0,-14.683,.476);
 // A single-pitch drying rack, pulled down to the left by the split
 // stock. The broken battens only carry patches of the old oiled paper.
 const roof=(u,t,h=0)=>{
  const p=clip((u+6.21)/12.46),low=1.153+2.179*p+.282*sin(p*2.671);
  const high=3.469+2.147*p+.677*sin(p*2.84);
  const tug=1.173*Math.exp(-((u+3.966)**2)*.717);
  const dip=.416*sin(t*PI)+tug*(1-t*.572);
  return at(u-.596*(1-t)*(1-p),high+(low-high)*t-dip+h,-2.349+5.081*t+.317*(1-p));
 };
 const L=-6.141,R=6.57,span=R-L,n=17,step=span/n;
 const rib=i=>L+step*i;
 const base=(x,z,h)=>at(x,h,z);
 for(let j=0;j<n;j++){
  const a=rib(j),c=rib(j+1);
  for(const [z,t]of [[-1.643,.109],[1.642,.783]]){
   const dark=z<0?'372d29':'43392f';
   const u=base(a,z,-1.981),v=base(c,z,-1.981);
   const upper=roof(a,t,-.547),high=roof(c,t,-.547);
   face([u,v,high,upper],dark,0,.815+.122*sin(j*.991));
   face([base(a,z,-.832),base(c,z,-.832),base(c,z,.069),base(a,z,.086)],'393d38');
   beam(upper,high,.223,.217,'312421');
   if(j%3===0||j===n-1)beam(u,upper,.207,.167,'4b3727');
  }
  const long=j<3||j===7||j===13;
  const broken=j===2||j===6;
  const end=broken?.635:1.023+.037*sin(4.172*j);
  for(let k=0;k<6;k++){
   const t=k/6,t1=(k+1)/6;
   const P=roof(a,t*end),Q=roof(a,t1*end);
   beam(P,Q,.092,.143,long?'8a663a':'644526');
   const cover=j<6?j!==2&&j!==4&&k<(j===1?3:5):j!==6||k<2;
   if(!cover)continue;
   const ragged=j===6||j===1||j===5?.44:.119;
   const cloth=(i,u,s)=>roof(a+i*step,u+s*ragged*(1+.73*sin(i*21+j))*.073,
    .097-(j<7?.167:.041)*sin(i*PI)+.103*sin(u*PI*2.47+(j+i)*.597));
   const dye=j<6?'786044':j%4===1?'675342':j%3?'6f5f49':'72563b';
   for(let i=0;i<4;i++){
    const l=i/4,r=l+.25;
    const tip=k===5||j===6&&k===1||j===1&&k===2?1:0;
    face([cloth(l,t,0),cloth(r,t,0),cloth(r,t1,tip),cloth(l,t1,tip)],dye,0,
      .764+.067*cos(3*i+j*1.897)+.103*sin(j*1.047+k*.918));
   }
  }
  if(j===n-1)for(let k=0;k<6;k++)beam(roof(c,k/6),roof(c,(k+1)/6),.179,.187,'513927');
  for(const t of [0,.392,.817])beam(roof(a,t,-.144),roof(c,t,-.144),.129,t?.139:.187,'443124');
  if(j===2||j===5||j===9||j===16){
   beam(at(a,.189,1.722),roof(a,.801,-.09),.139,.146,'4e3927');
   beam(at(a,.669,1.711),roof(a,.994,-.09),.109,.118,'4f3625');
  }
 }
 for(const v of [L+.251,R-.226]){
  const rear=at(v,0,-1.684),front=at(v,0,1.611),ridge=roof(v,.129,-.158),lip=roof(v,.798,-.169);
  face([rear,front,lip,ridge],'322a27');
  face([at(v,-1.914,-1.681),at(v,-1.914,1.616),front,rear],'302d2a');
  beam(front,ridge,.14,.188,'503f31');
 }
 // Bind the split tip to the bent purlin. Torn strips still hang between
 // the two surviving battens. Their lean follows that same pull.
 const hook=[4.674,3.823,-16.875];
 for(const k of [1,3,6]){
  const a=roof(rib(k),.171,.088);
  cord(hook,a,.076+.056*k,.053,'967447');
  const q=(x,t)=>{const p=roof(rib(k)+x,.377,.049);return [p[0]-.188*t,p[1]-1.233*t,p[2]+.235*t];};
  face([q(0,0),q(.475,0),q(.348,1),q(.131,.774),q(-.052,1.089)],'7f6846');
 }
 const panes=(x,y,h)=>at(x,y,1.879+h);
 for(let i=0;i<8;i++){
  const l=-1.637+i*.568,r=l+.548;
  const bottom=.757+.062*cos(i*.942),top=2.147+.236*sin(i*.334);
  const window=(f,h,c,k)=>f([panes(l,bottom,h),panes(r,bottom,h),panes(r,top,h),panes(l,top,h)],c,k);
  window(face,.047,i%3?'635747':'6a533f',0);
  window(paper.face,.061,i%3?'eab569':'d39b52',.296);
  beam(panes(l,.594,.093),panes(l,2.483,.093),.059,.089,'4d3425');
 }
 for(const y of [.63,1.118,1.963,2.37])beam(panes(-1.801,y,.106),panes(2.966,y,.106),.102,.092,'5b3826');
 // Folded oiled paper under a leaking seam. It carries water to the box
 // while a flat tin apron catches the drip on the outer sill.
 const v=at(-.82,.637,2.126),k=at(-.694,.373,3.348);
 for(const s of [-1,1])beam([v[0]+s*.166,v[1],v[2]],[k[0]+s*.166,k[1],k[2]],.066,.091,'807456');
 face([[v[0]-.139,v[1],v[2]],[v[0]+.139,v[1],v[2]],[k[0]+.144,k[1],k[2]],[k[0]-.144,k[1],k[2]]],'7a7d70');
 return at(.32,1.74,2.221);
}

// Four different remnants of a working nursery. Every above-ground piece
// is seated inside its old survey disc, including the three small sockets.
export function rootsAndStone(o,b){
 const {face,beam,cord}=carpentry(b);
 const stone=(at,height,r,seed)=>{
  const top=[];
  for(let i=0;i<11;i++){
   const a=2*PI*i/11,w=.71+.222*sin(seed+i*1.71)**2;
   const rim=(u,h)=>at(r*u*cos(a),h,r*u*sin(a));
   top.push([rim(.963,-.066),rim(w,.381*height),rim(w*.78,height*(.872+.114*sin(a+seed)))]);
  }
  for(let i=0;i<11;i++){
   const p=top[i],q=top[(i+1)%11];
   face([p[0],p[1],q[1],q[0]],'454540',0,.913+.074*cos(i));
   face([p[1],p[2],q[2],q[1]],i%3?'655e51':'5e5548',0,.931+.134*cos(i));
   face([p[2],q[2],at(.024,height,.046)],i%4?'847860':'756c57');
  }
 };
 const bed=(i,a=0)=>{const [x,z]=o.props[i];return frame(x,0,z,a);};
 const trunk=bed(1,.42);
 stone(trunk,.273,1.033,3);
 limb(b,[[-4.774,.028,-6.423,.386],[-4.238,.511,-6.212,.486],[-4.156,.964,-6.408,.348],
  [-3.952,1.413,-6.521,.191]],9);
 limb(b,[[-3.552,.043,-6.417,.112],[-3.869,.36,-6.182,.28],[-4.179,.611,-6.168,.341],
  [-4.51,.238,-5.753,.259],[-4.688,.042,-5.547,.113]],8);
 // A split and nailed tin half-pipe. Its mouth is the visible source of
 // the shallow channel running into the southern trench.
 const drain=bed(3,.293);
 stone(drain,.283,.695,4);
 for(let i=0;i<8;i++){
  const at=(k,z)=>drain(.382*cos(k*PI/8),.538-.259*sin(k*PI/8)-.147*z,z);
  face([at(i,-.443),at(i,.427),at(i+1,.427),at(i+1,-.443)],i%3?'777564':'575044');
  if(i===0||i===7)beam(at(i===0?0:8,-.443),at(i===0?0:8,.427),.061,.081,'ad9458');
 }
 const roller=bed(2,-.382);
 stone(roller,.357,1.03,4);
 for(let i=0;i<17;i++){
  const hoop=(k,v)=>roller(.694*v,.551+.356*cos(k*2*PI/17),.356*sin(k*2*PI/17));
  face([hoop(i,-1),hoop(i+1,-1),hoop(i+1,1),hoop(i,1)],i%2?'806345':'987142');
  for(const s of [-1,1])beam(hoop(i,s*.763),hoop(i+1,s*.763),.055,.053,'5e4936');
 }
 for(let k=0;k<7;k++){
  const p=k*.113;
  cord(roller(.686-p,.76,-.202),roller(.449-p,.197,-.671),.083,.029,'947a4a',4);
 }
 const anvil=bed(0,.374);
 stone(anvil,.724,1.297,8);
 for(const v of [-.384,.137]){
  beam(anvil(-.696,.731,v),anvil(.816,.776,v+.08),.171,.116,'493b2d');
  beam(anvil(-.58,.776,v-.033),anvil(.617,.814,v+.033),.061,.072,'7c6c46');
 }
 for(const s of [-1,1])beam(anvil(.584*s,.75,-.416),anvil(.584*s,.786,.302),.12,.067,'946f41');
}
