import {carpentry} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';
import {lip} from './petal-trellis.js';
const {cos,sin,min,max,PI}=Math;
const turn=2*PI;
const swell=(t,a,b)=>t>a&&t<b?sin(PI*(t-a)/(b-a))**.68:0;
const inks=['3d5450','50715b','496466','6d7852','5c7070','485d59'];
const inkRose=['aa6069','db8c70','c6a5a8','e7be92','8e6e8c'];
// A second, lower growing habit. The plants on the sunken cold frames
// spread along the water instead of climbing the central training frame.
function rosette(b){
 const {face}=carpentry(b);
 return (p,r,k,n=7,bloom=false)=>{
  const [x,h,z]=p;
  for(let j=0;j<n;j++){
   const a=2.39996*(k+j),d=r*(.647+.342*sin(k*3.17+j*2.77)**2);
   const at=(t,y,w)=>[x+d*(t*cos(a)-w*sin(a)),h+d*y,z+d*(t*sin(a)+w*cos(a))];
   const u=.14+.31*sin(a*2.57)**2;
   const point=at(1,u-.079,0),fold=at(.48,u+.062,0);
   for(const sign of [-1,1]){
    const side=at(.442,u,.248*sign),rim=at(.732,.969*u,.194*sign);
    const c=inks[(j+k+(sign>0?1:0))%inks.length];
    face([p,at(.146,u*.38,.181*sign),side,fold],c,0,.81);
    face([fold,side,rim,point],c);
   }
  }
  if(!bloom)return;
  const cup=[x,h+.32*r,z];
  for(let j=0;j<5;j++){
   const a=j*turn/5+.363*k,c=inkRose[k%inkRose.length];
   const end=(u,v)=>[x+cos(a+u)*r*v,h+r*(.622+.091*sin(a+2.1*k)),z+sin(a+u)*r*v];
   face([p,end(-.482,.239),end(0,.362),end(.475,.253)],c,.022,.859);
   face([cup,end(-.441,.224),end(.296,.285)],c,.12,1.18);
  }
 };
}

// A continuous radial profile replaces separate strips along the old
// polygon. Two spits run out between the west ramp and the east causeway.
export function coldBanks(o,b,leaf){
 const {face}=carpentry(b),plant=rosette(leaf);
 const rows=[];
 for(let i=0;i<132;i++){
  const a=turn*i/132,r=lip(o,a);
  const left=swell(a,2.236,3.708),right=swell(a,.738,1.159),
   outer=swell(a,5.122,5.689),rear=swell(a,3.149,5.209);
  const high=left+.74*right+.91*outer,slip=.069*sin(15*a)+.065*sin(19*a);
  const w=.639+slip+left*(4.78+1.167*sin(13*a))+right*3.426+outer*3.214+rear*6.378;
  const cut=(q,h,v=0)=>[(r+q)*cos(a)-v*sin(a),h,(r+q)*sin(a)+v*cos(a)];
   const crest=high*(.795+.226*sin(15*a)),lift=rear*.21;
  const row=[cut(-.108,-.026),cut(.079,-.102),cut(.242*w,-.211+.198*crest+lift),
    cut(.348*w,-.334+.69*crest+lift),cut(.594*w,-.562+.788*crest+.9*lift),
    cut(.715*w,-.719+.573*crest+.613*lift),cut(.87*w,-.867+slip),cut(w*1.16,water-.281)];
  rows.push(row);
  if(high>.137){
   const width=.334+.728*high;
   if(high>.42)plant(row[3],width,i,9,i%3===0);
   plant(row[5],width*(.647+.4*sin(i)**2),133+i,7,i%3===1);
   if(i%2)plant(row[6],.617,265+i,6,false);
  }
 }
 for(const [i,p]of rows.entries()){
  const q=rows[(i+1)%rows.length];
  for(const [j,c]of ['624936','755b42','594936','6e6448','47433f','403c43','2a2d42'].entries())
   face([p[j],p[j+1],q[j+1],q[j]],c,0,.852+.167*cos(i*2.09+j*4.237));
 }
}

// Slanted, shuttered cultivation beds recede behind the trellis. The
// near edge of the eastern one has fallen into the same river plane.
function rushBeds(b,leaf){
 const {beam,face}=carpentry(b),plant=rosette(leaf);
 const tier=(anchor,reach,depth,curve,peak,slope,m)=>{
  const n=36,rows=[];
  for(let j=0;j<=n;j++){
   const t=j/n,west=anchor[0]+reach*t,bank=anchor[1]+slope*t+curve*sin(t*PI*1.17);
   const f=sin(PI*t)**.661;
   const span=depth*f*(.844+.161*cos(12.12*t)+.158*sin(26.3*t));
   const crown=(peak+.459*sin(j*.447)+.29*sin(j*1.471))*f;
   const pt=(v,y)=>[west+v*span*.31,water+y*crown,bank-v*span];
   const row=[pt(0,-.304),pt(.14,.249),pt(.235,.293),pt(.297,.624),pt(.513,.733),
    pt(.596,.991),pt(.893,1.06),pt(1.03,-.363)];
   rows.push(row);
   if(j){
    const prev=rows[j-1];
    for(const [k,c]of ['34374d','594c48','473a42','5c5a46','393546','43534a','2d3445'].entries())
      face([prev[k],row[k],row[k+1],prev[k+1]],c,0,.931+.094*sin(j*1.924+k));
    if(f>.334){
     beam(prev[3],row[3],.141,.192,'6c5442');
     beam(prev[5],row[5],.127,.206,'574440');
     if(j%5===0)beam(prev[1],row[6],.15,.123,'4c3940');
    }
   }
   if(f>.141){
    const u=(.941+.364*sin(j*3.74))*min(.86,f*1.8);
    plant(row[1],u,j+m,6,j%3===1);
    plant(row[4],1.288*u,m+j+73,8,j%5<2);
    if(j%2===0)plant(row[6],1.744*u,m+j+111,9,j%7<3);
   }
  }
 };
 tier([-26,-20.92],46.23,7.97,2.746,4.786,-3.786,83);
 tier([-13,-19.86],34.12,5.828,4.15,3.414,.435,137);
 tier([4.572,-12.898],13.124,4.876,2.591,1.36,-1.56,53);

 // Old hinged shade. Hand-tied split bamboo floats lower at the east
 // end where the outer corner has slipped from its stone ledge.
 const mat=(u,v)=>[6.69+u*9.597+v*1.417,
   2.064-3.543*u-.796*v+.294*cos(v*PI)-.266*sin(PI*u),-11.814+2.943*u-3.182*v];
 for(const v of [0,.163,.328,.562,.771,1]){
  for(let i=0;i<8;i++){
   if(i>5&&v>.46&&v<.9)continue;
   beam(mat(i/8,v),mat((i+1)/8,v),v===0?.192:.115,v===0?.157:.112,v===0?'ab784a':'806145');
  }
 }
 for(let i=0;i<=11;i++){
  const t=i/11;
  beam(mat(t,0),mat(t,i>8?.494:1),.107,.118,'634836');
  if(i<7||i===9){
   const edge=mat(t,0);
   if(i===0||i===3)beam([edge[0],water-.24,edge[2]],edge,.198,.185,'5a443a');
   plant(edge,.736+.211*cos(i*4.773),i+51,7,i%3===0);
  }
 }
 for(let i=1;i<9;i++){
  for(const j of [1,2,3]){
   if(i+j>9||i===4&&j===2)continue;
   const a=(i-1)/11,z=i/11,m=[0,.163,.328,.562,.771][j],n=[0,.163,.328,.562,.771][j+1];
   face([mat(a,m),mat(a,n),mat(z,n),mat(z,m)],j%2?'b4936a':'8f7154',0,.764+.177*cos(i*3.1+j));
  }
 }
}

// Floating runners trace a broken current around the foot of the beds.
export function waterFlowers(b,leaf){
 rushBeds(b,leaf);
 const plant=rosette(leaf),{face}=carpentry(leaf);
 const drift=(x,z,rise,R,S,count,off=0)=>{
  for(let j=0;j<count;j++){
   const a=j*2.39996,t=Math.sqrt((j+1)/count);
   const u=R*t*cos(a),v=t*S*sin(a)-u*rise-.044*u*u;
   const X=x+u,Z=z+v,i=off+j;
   const r=.283+.346*cos(4.317*i)**2;
   if(j%4===1)plant([X,water+.073,Z],r*1.151,53+i,5,j%8>3);
   const p=(k,y)=>[X+r*cos(k+a),water+y,Z+r*.783*sin(k+a)];
   for(let f=0;f<5;f++){
    const k=f*1.19;
    face([[X,water+.041,Z],p(k,.082),p(k+1.19,.072)],f%2?'3b5250':'404957',0,.76+.22*sin(j*1.582+f));
   }
  }
 };
 drift(13.921,-8.362,.317,3.07,1.094,43,17);
 drift(18.23,-17.06,.327,3.08,1.284,33,54);
 drift(-18.94,-10.567,.217,3.03,3.761,53,121);
 drift(-13.643,6.31,-.611,2.03,1.681,39,176);
 drift(10.45,8.822,-.613,2.084,1.207,27,230);
}
