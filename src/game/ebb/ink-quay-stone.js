import {carpentry,frame,interp} from './festival-joinery.js';
import {fit,quaySkin,clearSkin} from './ink-quay-paint.js';
import {slateApron} from './ink-quay-banks.js';
const {sin,cos,PI,min,max}=Math;

// The quarry keeps the back of the old inkstone. Its open southern
// shoulder follows the bevel of the real bank down to the slurry bed.
function inkWell(b){
 const {face,beam}=carpentry(b),N=53;
 const row=i=>{
   const a=i*2*PI/N,c=cos(a),s=sin(a);
   const knock=.129*sin(5*a)+.076*cos(12*a)+.067*sin(19*a);
   const gap=min(1,max(0,(s-.076)*1.64))*min(1,max(0,(c+.813)*1.78));
   const broken=min(1,max(0,(c-.419)*4))*max(0,1-1.46*Math.abs(s-.37));
   const h=(3.691-.491*c-1.382*s+2*knock)*(1-.808*gap-.286*broken);
   const point=(scale,y)=>{
     const r=scale*(1+.041*sin(a*3.71)+.27*knock*scale);
     const lift=v=>Math.sign(v)*Math.abs(v)**.611;
     const x=-12.96+r*(7.92*lift(c)-1.64*s),z=-16.53+r*((s<0?4.46:7.86)*lift(s)-.91*c);
     const cut=-13.064+min(6.31,max(0,(-8.41-x)*1.607));
     return [x,y,min(cut,z)];
   };
   return [point(1.19,-2.43),point(1.14,-.713+knock),point(1.09,.143+knock),
     point(1.038,h*.34),point(1.089,h*.47),point(1.067,h*.53),point(1.016,h*.916-.127),
     point(.978,h),point(.819,h+.046),point(.794,h-.092),point(.74,h*.83-.052),
     point(.667,.635-.291*gap),point(.652,.527-.229*gap),point(.598,.496)];
 };
 const tones=['343637','404344','514e4d','605453','76645b','564946','887667',
   '887465','b39778','564542','423736','5a4640','31434a'];
 const center=[-12.96,.496,-16.53];
 for(let i=0;i<N;i++){
   const p=row(i),q=row((i+1)%N);
   for(let k=0;k<p.length-1;k++){
     const shade=.944+.119*sin(i*.74+k*.673)+.061*sin(5.63*i);
     face([p[k],q[k],q[k+1],p[k+1]],tones[k],0,shade);
   }
   face([p.at(-1),q.at(-1),center],'182628',.013);
   if(i<=16||i>46||i%6===1)continue;
   const line=(pt,s,h)=>{const v=interp(center,pt.at(-1),s);v[1]+=h;return v;};
   const rim=.88+.035*cos(i*1.131);
   face([line(p,rim,.009),line(q,rim,.009),line(q,rim+.009,.009),line(p,rim+.019,.009)],'747565',.014);
 }
 // A raw cut across the rim still carries the three interrupted saw rails.
 for(const k of [0,1,2]){
   for(let i=21;i<31;i++){
     const marker=a=>{
       const p=row(a),v=interp(p[7],p[8],.23+k*.21);
       v[1]+=.012;
       return v;
     };
     beam(marker(i),marker(i+1),.047,.036,k===0?'453734':'614f44');
   }
 }
}
function fault(b,at,R,Z,H,seed){
 const {face}=carpentry(b);
 const knot=i=>{
   const a=PI*i/6,c=cos(a),s=sin(a),u=.81+.11*cos(a*4+seed)+.076*sin(a*7+seed);
   const p=(r,h,lean=0)=>at((r*c*u+lean)*R,h*H,r*s*u*Z);
   const y=.946-.269*c+.081*cos(5*a+seed);
   return [p(1.08,-1.93/H),p(1,-.08),p(1.04,.13),p(.92,y-.145,-.12),p(.855,y,-.17)];
 };
 for(let i=0;i<12;i++){
   const p=knot(i),q=knot(i+1);
   for(let j=0;j<4;j++)face([p[j],q[j],q[j+1],p[j+1]],['453e3c','68584d','594a47','927b62'][j],0,1+.116*sin(9*i+j));
   face([p[4],q[4],at(-.17*R,.91*H,0)],'766558');
 }
}
function shoulder(b){
 // Leave the old Moonpool survey footprint untouched. Its toe already
 // meets the silver shore. Split spalls run into the water at its sides.
 fault(b,frame(-15.023,0,-3.69,.16),3.51,5.531,1.03,2.74);
 fault(b,frame(-13.721,0,-6.74,.74),2.723,2.539,1.71,1.17);
 fault(b,frame(-15.826,0,2.134,-.76),2.86,1.99,.26,.3);
 fault(b,frame(-3.733,0,-15.824,-.221),3.76,3.409,.537,1.313);
 fault(b,frame(10.921,0,-15.327,.473),5.61,4.567,.316,.819);
 fault(b,frame(9.381,0,-14.945,-.301),4.636,1.837,.95,3.27);
 fault(b,frame(13.682,0,-10.184,-.369),2.572,4.191,.785,1.316);
 fault(b,frame(12.843,0,-6.248,-.627),1.411,2.566,.281,1.239);
 fault(b,frame(-5.071,0,15.04,-.221),5.621,3.149,.172,1.233);
}
// A worn soot stick rests lengthwise on the bed. Its abraded end sits
// lower than the shoulder and feeds the burnished channel on the floor.
function sootStick(b){
 const {beam,face,cord}=carpentry(b);
 const plane=frame(-7.34,.643,-13.647,.191);
 const p=(u,h,v)=>plane(-u-.387*h,.436*u+h,v);
 const section=(u,width,height)=>{
   const v=width,h=height,d=.182;
   return [[v,-h+d],[v,h-d],[v-d,h],[-v+d,h],[-v,h-d],[-v,-h+d],[-v+d,-h],[v-d,-h]].map(([a,z])=>p(u,z,a));
 };
 const parts=[section(-.201,.794,.413),section(.464,.977,.658),section(7.118,.977,.658),section(7.23,.917,.563)];
 for(let j=0;j<3;j++)for(let i=0;i<8;i++){
   const a=parts[j],z=parts[j+1],k=(i+1)%8;
   face([a[i],z[i],z[k],a[k]],j===0?'443c35':i===1?'5a4940':i===2?'392e2e':'302b2c');
 }
 face(parts[0],'463835');face(parts[3],'262329');
 for(const s of [-1,1]){
   beam(p(.887,.673,.686*s),p(6.881,.673,.686*s),.048,.035,'b48b53');
   beam(p(.631,.333,.996*s),p(6.725,.333,.996*s),.033,.029,'ac7746');
 }
 for(const u of [.921,6.863]){
   beam(p(u,.677,-.684),p(u,.677,.684),.052,.031,'b1894c');
   beam(p(u,-.38,.994),p(u,.363,.994),.049,.03,'a5743f');
 }
 const curl=(u,x)=>.284*sin(2.12*u+x)+.123*sin(4.102*u-x);
 for(let i=0;i<45;i++){
   if(i===7||i===38)continue;
   const u=1.217+i*.112,v=u+.112;
   const stripe=(u,r)=>p(u,.68,curl(u,0)+r);
   face([stripe(u,-.086),stripe(v,-.074),stripe(v,.082),stripe(u,.081)],'b58c54',.033);
   if(i%15>10)continue;
   const lip=(q,r)=>p(q,.45*curl(q,.941)+r,.99);
   face([lip(u,-.073),lip(v,-.071),lip(v,.066),lip(u,.066)],'9f7246');
 }
 // A pair of battered skids carries the weight over the chipped lip.
 for(const s of [-1,1]){
   beam([-16.11,2.318,-15.446+s*.68],[-7.471,.253,-13.524+s*.68],.276,.279,'583825');
   beam([-14.61,.437,-15.124+s*.61],[-14.61,3.117,-15.124+s*.61],.315,.359,'704931');
 }
 for(const u of [1.727,5.397]){
   for(let j=0;j<3;j++){
     const a=u+.097*j;
     beam(p(a,.707,-.982),p(a,.707,.982),.076,.067,'917049');
     beam(p(a,.707,.982),p(a,-.589,.982),.086,.066,'76583c');
   }
 }
 cord(p(5.491,.689,.981),[-14.72,.606,-12.89],.53,.066,'967347',8);
 beam([-14.72,.487,-12.89],[-14.72,.724,-12.89],.168,.198,'735338');
 beam([-15.462,.535,-12.89],[-13.991,.543,-12.89],.159,.133,'845735');
 // The lower guide is mortised into the chipped bed. Neither end hangs
 // out over the stone and the foot has a direct path into the runnel.
 for(const sign of [-1,1]){
   const v=-13.525+sign*.68;
   beam([-8.922,.051,v-.184],[-8.722,1.165,v-.184],.269,.284,'6c462c');
   beam([-9.484,.276,v-.396],[-8.578,1.026,v-.187],.17,.171,'845636');
 }
}
function overflow(b){
 const {face}=carpentry(b);
 const nodes=[[-13.136,.498,-13.719,1.877],[-12.461,.622,-12.8,1.674],
   [-11.541,.694,-12.089,1.307],[-10.472,.506,-11.655,1.227],
   [-9.889,.183,-10.805,.879],[-9.277,.041,-10.246,.728],[-9.074,.021,-9.692,.551]];
 let last;
 for(const [i,[x,y,z,w]] of nodes.entries()){
   const pt=(u,h=0)=>[x+u*w*.687,y+h,z-u*w*.727];
   const bevel=i<4?.117:i===4?.061:.011;
   const row=[pt(-1.177,-1.04),pt(-1.162,bevel),pt(-.673,bevel*.81),pt(-.571),pt(-.46),
     pt(.218),pt(.469),pt(.518,bevel),pt(1.059,bevel*.371),pt(1.111,-.953)];
   const colours=['514746','746050','806d5d','635750','1b2627','273032','625348','7b6253','53443d'];
   if(last)for(let j=1;j<row.length;j++){
     face([last[j-1],last[j],row[j],row[j-1]],colours[j-1],0,.923+.127*cos(i*1.76+j));
   }
   last=row;
 }
}
function tailings(b){
 const {face,beam}=carpentry(b);
 const plane=frame(9.31,.291,-15.116,-.319);
 for(const v of [-1.043,1.061])beam(plane(-3.421,0,v),plane(4.493,.011,v),.323,.352,'61412d');
 for(let i=0;i<8;i++){
   const u=3.926-i*.896,h=.513+.17*sin(i*3.821);
   const p=(x,y,z)=>plane(u+x+.52*y,y,z);
   const length=1.363+.134*sin(i*.821);
   const tone=i%3?'5f5951':'766855';
   beam(p(-.297,h,-length),p(-.27,h,length),.775,.611,tone);
   if(i<3||i>6)continue;
   const mark=z=>p(-.209,h+.317,z);
   beam(mark(-length),mark(length),.055,.046,'48382f');
 }
 for(const u of [1.56,-1.22]){
   for(const v of [-1.28,-1.19,1.19,1.28]){
     const w=plane(u,1.287,v);
     beam(w,plane(u-.533,.018,v),.072,.079,'a18653');
   }
   beam(plane(u,1.297,-1.314),plane(u,1.297,1.314),.159,.092,'94734b');
 }
 for(let i=0;i<28;i++){
   const d=sin(i*16.331),x=-7.12+d*(1.02+.023*i),z=-5.327+cos(i*4.356)*1.154+.015*i;
   const u=.053+.061*cos(3.177*i),h=.018;
   face([[x,h,z],[x+u,h,z+.019],[x+.064,h+.006,z+.062+.072*d]],i%3?'88725d':'bb926d');
 }
}
function stoneTool(b,hand,x,z,left){
 const at=frame(x,.016,z,left?-.398:.623),{beam,cord,lathe}=carpentry(hand);
 if(left){
   fault(b,at,.719,.842,.879,.79);
   // Haft and wedge are two parts of a quarryman's hammer.
   beam(at(-.44,.843,0),at(.393,1.389,-.14),.131,.112,'90552f');
   beam(at(.211,1.245,-.381),at(.231,1.301,.173),.198,.205,'483c34');
   beam(at(.208,1.245,-.387),at(.214,1.249,-.291),.224,.221,'857565');
   return;
 }
 for(const sign of [-1,1])beam(at(sign*.431,.127,-.447),at(sign*.431,.127,.461),.141,.263,'583f31');
 const wheel=(u,h,v)=>at(u,h+.531,v);
 lathe((u,h,v)=>wheel(h,u,v),[[-.519,.36],[-.437,.433,'766256'],[.461,.433,'484243'],[.53,.354,'776457']],14);
 beam(wheel(-.651,0,0),wheel(.661,0,0),.162,.146,'896444');
 for(const d of [-.37,.381]){
   cord(wheel(d,.334,-.212),wheel(d,.334,.214),-.12,.054,'ab8148',4);
   beam(wheel(d,.339,.215),wheel(d,-.286,.447),.047,.041,'ab8148');
 }
}
export function mountStoneBridge(o,group,batch,light){
 const b=batch(),hand=batch();
 inkWell(b);shoulder(b);overflow(b);slateApron(b);sootStick(hand);tailings(hand);
 for(const [x,z] of o.props)stoneTool(b,hand,x,z,x<0);
 fit(group,b,quaySkin(light,true),'SawnInkstone');
 fit(group,hand,clearSkin(light),'QuarryTools');
}
