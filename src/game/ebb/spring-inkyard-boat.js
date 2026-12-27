import {carpentry,interp} from './festival-joinery.js';

const {sin,cos,PI}=Math;
const centre=-13.7,water=-1.103;
const point=(x,y,d)=>[x,y,centre+d];
const ring=(n,curve)=>Array.from({length:n},(_,i)=>curve(2*PI*i/n,i));

// X at the gunwale, sheer height, half-beam, rake of the stem, keel.
// All transverse measurements are relative to the channel centre.
const stations=[
 [-18.268,-.047,.076,.375,water+.167],[-18.076,-.16,.197,.314,water+.012],
 [-17.812,-.275,.343,.243,water-.123],[-17.46,-.354,.453,.168,water-.239],
 [-16.929,-.423,.515,.098,water-.31],[-16.04,-.47,.546,.056,water-.366],
 [-15.185,-.487,.552,.005,water-.389],[-14.344,-.503,.548,0,water-.397],
 [-13.409,-.476,.538,-.023,water-.372],[-12.628,-.441,.493,-.072,water-.308],
 [-12.153,-.388,.427,-.132,water-.243],[-11.729,-.294,.338,-.181,water-.138],
 [-11.363,-.129,.223,-.283,water-.047],[-11.128,.056,.104,-.349,water+.096],
 [-10.989,.24,.037,-.391,water+.318]
];

function hull({face,beam}){
 // The outer strakes flare above the wet bilge. Fold the last two
 // courses back over the rail to meet the recessed floorboards.
 const strakes=[
  [1,.162],[.964,.458,'292c2a'],[.801,.71,'303533'],[.59,.839,'3c3b31'],
  [.491,.884,'523e31'],[.333,.941,'6a4733'],[.316,.948,'483226'],
  [.214,.974,'785039'],[.186,1,'81563a'],[.144,1,'67452f'],[.115,.962,'4a3429'],
  [.056,.986,'73503b'],[.021,1,'9b6941'],[0,.96,'b38551'],
  [.012,.823,'9c7048'],[.052,.789,'563927'],[.195,.769,'493127']
 ];
 const sides=[-1,1].map(sign=>stations.map(([x,h,w,rake,k])=>strakes.map(([t,q])=>
  point(x+rake*t,h+(k-h)*t,sign*w*q))));
 const [back,front]=sides;
 for(let i=1;i<stations.length;i++){
  for(const side of sides){
   const a=side[i-1],b=side[i];
   for(let j=1;j<strakes.length;j++){
    face([a[j-1],b[j-1],b[j],a[j]],strakes[j][2],0,.947+.053*cos(i*1.67+j*.59));
   }
   if(side===front&&i>2&&i<13){
    // A worn upper edge runs out on alternate planks.
    const p=(t,u)=>interp(interp(a[4],b[4],t),interp(a[5],b[5],t),u);
    const mark=(t,u)=>{const v=p(t,u);v[2]+=.004;return v;};
    const q=.32+.169*sin(2.34*i);
    face([mark(.08,q),mark(.83,q+.25),mark(.61,q+.255),mark(.28,q+.156)],'916143');
   }
  }
  face([front[i-1][0],back[i-1][0],back[i][0],front[i][0]],'342d26');
  const plank=(j,u)=>interp(back[j].at(-1),front[j].at(-1),u);
  for(let j=0;j<5;j++){
   const u=j/5,v=(j+1)/5;
   face([plank(i-1,u),plank(i-1,v),plank(i,v),plank(i,u)],
    ['68432e','80593d','916444','785137','68452e'][j],0,.93+.07*sin(i*1.26+j));
  }
 }
 for(const i of [0,stations.length-1]){
  const a=back[i],b=front[i];
  for(let j=1;j<strakes.length;j++)face([a[j-1],b[j-1],b[j],a[j]],j<8?'4c3528':'775035');
 }
 // The ends of the seats key into the inner edges of the rails.
 for(const i of [2,4,6,8,10,11]){
  const [x,h,w]=stations[i],r=w*.889;
  beam(point(x,h-.118,-r),point(x,h-.118,r),i===6?.234:.169,.093,'896145');
 }
 // A pair of level skids carry the cargo above the curved bilge.
 for(const d of [-.234,.234])beam(point(-15.166,-.549,d),point(-12.257,-.489,d),.106,.108,'654329');
}

// A low arched cover of overlapping tarred matting, pulled down onto
// two short sleepers. The end bows show the thickness at both openings.
function canopy({face,beam}){
 const n=16;
 const bow=(u,k,out=0)=>{
  const a=PI*(k/n-.5),w=.442+.057*sin(u*2.31);
  const spring=-.375-.086*u;
  const arch=1.091+.09*sin(PI*u)+.051*u;
  return point(-17.474+2.264*u+(.16*u-.061)*cos(a),
   spring+(arch+out)*cos(a),(.012*sin(PI*u)+(w+out)*sin(a)));
 };
 const fabric=[0,.049,.178,.324,.465,.651,.808,.962,1];
 for(let j=1;j<fabric.length;j++){
  const l=fabric[j-1],r=fabric[j];
  for(let i=0;i<n;i++){
   const tone=['1a303a','213743','233e4b','203744','1e3541','253e49','203541','192f3c'][j-1];
   face([bow(l,i),bow(l,i+1),bow(r,i+1),bow(r,i)],tone,0,.937+.061*cos(i*2.47+j*.71));
  }
 }
 for(const u of [.012,.321,.646,.986]){
  const end=u<.1||u>.9,d=end?.017:.011;
  for(let i=0;i<n;i++){
   const arc=(sign,k,h)=>bow(u+d*sign,k,h);
   face([arc(-1,i,.023),arc(-1,i+1,.023),arc(1,i+1,.023),arc(1,i,.023)],
    end?'947550':'556265');
   for(const sign of [-1,1]){
    const h=end?-.027:-.004;
    face([arc(sign,i,h),arc(sign,i+1,h),arc(sign,i+1,.023),arc(sign,i,.023)],
     end?'584331':'1b2d34');
   }
   if(end)face([arc(-1,i,-.027),arc(1,i,-.027),arc(1,i+1,-.027),arc(-1,i+1,-.027)],'63472f');
  }
 }
 for(const sign of [-1,1]){
  beam(point(-17.504,-.39,sign*.422),point(-15.157,-.445,sign*.474),.097,.116,'574030');
  for(const u of [.036,.352,.673,.965]){
   const p=bow(u,sign<0?1:15,.009);
   beam(p,point(p[0]-.021,-.492,sign*(.417+.049*u)),.057,.05,'9b8052');
  }
 }
}

// Compressed strips of mulberry bast. The ends spring apart beyond
// the two ties. Their bark and pale split fibres share the same folds.
function sheaf({face},x,y,z,length,width,height,seed,ink){
 const n=12,first=.183+.035*cos(seed),last=.765+.045*sin(seed);
 const shape=(u,a,i,out=0)=>{
  const loose=(2*u-1)**4;
  const waist=.184*(Math.exp(-410*(u-first)**2)+Math.exp(-410*(u-last)**2));
  const fibre=.93+.077*cos(i*1.8+seed)+.051*sin(2*a+u*4.8+seed);
  const f=(1+.121*loose-waist)*fibre;
  const cut=loose*(.068*sin(2.31*i+seed)+.036*sin(i*4.4));
  return point(x+u*length+cut,y+.057*u+.023*loose+(height*f+out)*sin(a),
   z+.034*sin(u*3.31+seed)+(width*f+out)*cos(a));
 };
 const coating=['c7b592','a89576','dac8a6','bfac88','d9c5a3','b29876',
  'ac9576','9e886c','9f8a6f','b79e7a','a28563','b39a78'];
 const stations=[0,.084,first,.36,.599,last,.907,1];
 let prev;
 for(const u of stations){
  const row=ring(n,(a,i)=>shape(u,a,i));
  for(let i=0;i<n;i++){
   const j=(i+1)%n;
   if(prev)face([prev[i],row[i],row[j],prev[j]],coating[(i+seed)%n],0,.977+.066*cos(i+2*u));
   if(u===0||u===1){
    const core=point(x+length*u,y+.057*u+.023,z+.034*sin(u*3.31+seed));
    face([row[i],core,row[j]],i%3?'bbab89':'927351');
   }
  }
  prev=row;
 }
 for(const u of [first,last]){
  const strap=[[-.026,-.016],[-.026,.013],[-.018,.024],[.017,.024],[.025,.013],[.025,-.016]];
  let prev;
  for(const [k,[s,h]] of strap.entries()){
   const row=ring(n,(a,i)=>shape(u+s,a,i,h));
   if(prev)for(let i=0;i<n;i++){
    const j=(i+1)%n;
    face([prev[i],row[i],row[j],prev[j]],k===3?ink:k===2?'8e744a':k===4?'93764f':'584730');
   }
   prev=row;
  }
 }
 // Peel a few broad curls away from the cut ends. Their roots tuck
 // under the bands, and their free tips turn back towards the deck.
 for(const [i,dir] of [[0,1],[1,-1],[2,1],[3,-1],[4,1]]){
  const from=dir>0?last:first,tip=dir>0?1:0;
  const edge=(u,t,h)=>interp(shape(u,i*2*PI/n,i,h),shape(u,(i+1)*2*PI/n,i+1,h),t);
  const curl=.07+.032*sin(3.6*i+seed);
  const strip=[[from,0,.004,.72],[dir>0?.907:.084,0,.013,.62],
   [tip,0,.021,.55],[tip,.66*curl,.036,.46],[tip,curl,.03,.19]];
  let ends;
  for(const [k,[u,dx,h,w]] of strip.entries()){
   const row=[-1,1].map(s=>{
    const p=edge(u,.5+.143*sin(1.35*k+seed)+s*.5*w,h);
    p[0]+=dir*dx;
    p[1]-=dx*dx*6;
    return p;
   });
   if(ends)face([ends[0],ends[1],row[1],row[0]],(seed+i)%3?'dfcfac':'a28a65');
   ends=row;
  }
 }
}

// A pole leans into a crutch just behind the rising stem. The grip lies
// inboard, leaving the narrow strip of water on either side unobstructed.
function pole({face,beam}){
 const at=(u,w=0,h=0)=>point(-12.573+2.442*u+.116*w-.434*h,
  -.294+1.166*u+.901*h,.271-.287*u+.993*w+.051*h);
 const n=9;
 const joints=[[0,.043],[.042,.043],[.053,.056],[.078,.056],
  [.088,.039],[.319,.038],[.328,.046],[.348,.045],[.356,.037],
  [.655,.034],[.669,.042],[.682,.041],[.694,.033],[.945,.031],[.964,.037],[1,.036]];
 let prev;
 for(const [i,[u,r]] of joints.entries()){
  const row=ring(n,a=>at(u,r*cos(a),r*sin(a)));
  if(prev)for(let k=0;k<n;k++){
   const j=(k+1)%n;
   const c=i===5||i===9||i===13?'ba8c4c':i>13?'514334':i<=3?'604732':'936936';
   face([prev[k],prev[j],row[j],row[k]],c);
  }
  if(!i||i===joints.length-1)face(row,'b4995f');
  prev=row;
 }
 for(const [u,h,d] of [[.172,-.523,.222],[.587,-.067,.042]]){
  const p=at(u),q=point(p[0],h,d);
  beam(q,[p[0],p[1]-.042,p[2]],.102,.11,'6c4930');
  for(const s of [-1,1])beam(at(u,-s*.062,-.096),at(u,s*.097,.064),.039,.047,'96693d');
 }
}

export function paperBoat(b){
 const kit=carpentry(b);
 hull(kit);
 canopy(kit);
 sheaf(kit,-15.067,-.335,-.184,2.567,.186,.196,2,'524634');
 sheaf(kit,-14.762,-.347,.168,2.13,.214,.191,5,'605435');
 sheaf(kit,-14.541,-.021,-.013,2.198,.235,.195,7,'53625a');
 pole(kit);
}
