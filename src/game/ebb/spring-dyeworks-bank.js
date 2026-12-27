import {interp} from './festival-joinery.js';

const {cos,sin,PI}=Math;
const move=([x,y,z],u,h,v)=>[x+u,y+h,z+v];

// The former back of the mill escarpment faces this new shore. Start
// embedded in its crest; erode the lower ledges towards the open beds.
// The short, inset shelves leave the tidal gap under the old wooden quay.
const folds=[
 [253.06,-88.93,-.12,-85.95],[254.22,-88.64,.75,-85.04],
 [255.71,-87.82,.99,-85.43],[256.04,-87.13,.87,-84.78],
 [257.56,-86.92,1.26,-84.26],[258.34,-86.35,1.76,-83.81],
 [258.95,-86.13,1.61,-83.98],[259.68,-86.11,1.82,-83.59],
 [260.19,-85.74,1.24,-83.92],[260.93,-84.89,1.11,-83.32],
 [261.55,-84.81,1.22,-82.85],[262.32,-84.58,.91,-82.97],
 [262.66,-84.44,1.17,-82.81],[263.34,-84.33,1.02,-82.66],
 [263.91,-83.92,.61,-82.89],[264.39,-83.62,.87,-82.59],
 [264.91,-83.93,.776,-82.61],[265.47,-84.05,.28,-83.09],
 [265.83,-84.17,.14,-82.98],[266.42,-84.61,-.06,-83.57],
 [266.96,-84.73,-.26,-83.98]
];

function escarpment({face,surface}){
 const layers=['4b6355','586f4f','50654f','405b4a','486354','526557','405957',
  '3e514f','4d5b50','555849','604e3e','47524e','3f554d','344d49'];
 const rows=folds.map(([x,z,h,toe],i)=>{
  const d=toe-z,step=.18*sin(3.89*i),rise=.11*cos(i*1.95+.15);
  const point=(t,y,u=0)=>[x+u,y,z+d*t];
  const wet=h*.71-.061+rise,lower=wet*.73-.25+step*.61;
  return [point(-.21,h-.34),point(.03,h+.05),point(.18,h+.009+rise*.56),
   point(.26,h-.084+step*.53,.07),point(.25,wet,.034),point(.39,wet+.025,-.066),
   point(.52,wet-.019+rise*.56,-.051),point(.55,lower,-.087),
   point(.533,lower-.031,-.12),point(.72,lower+.027+rise,.016),
   point(.81,lower-.073+rise*.89,.075),point(.79,-.46+rise,.019),
   point(.88,-.58+rise),point(.937,-.71+rise*.61),point(1,-1.42)];
 });
 for(let i=1;i<rows.length;i++){
  const p=rows[i-1],q=rows[i];
  for(let k=0;k<layers.length;k++){
   const light=.94+.088*cos(3.126*i*.75+.69*k)+.089*sin(.94*i);
   surface([p[k],p[k+1],q[k+1],q[k]],layers[k],light,4);
   if(k===6&&(i===4||i===8||i===9||i===14)){
    // A seam of pale stone runs down the fault, separated from its own
    // thin cast shade by a narrow rusty edge.
    const a=interp(p[k],p[k+1],.39),b=interp(q[k],q[k+1],.58);
    face([move(a,0,0,.024),move(a,0,.036,.025),move(b,0,.016,.023)],'817e66');
   }
  }
 }
 for(const row of [rows[0],rows.at(-1)]){
  const foot=move(row[0],0,-1.42-row[0][1],0);
  for(let i=1;i<row.length;i++)face([foot,row[i],row[i-1]],'34484a');
 }
 return rows;
}

// A few large, folded leaves at the damp seams. The thinner sedge leans
// out over the ledges and breaks their silhouette in three separate clumps.
export function growth({face},root,scale,turn,count,grass){
 const colours=grass?['688453','999756','8b9154','597357']:['47795e','416b52','3c6557','688257'];
 for(let i=0;i<count;i++){
  const angle=turn+i*2.395,tall=.67+sin(i*2.17)*.21+cos(i*1.61)*.19;
  const span=scale*tall;
  const reach=grass?.29+.25*cos(i*4.36):.73+.17*sin(angle);
  const point=(t,v)=>{
   const s=(.022+(t*.48+t*t*.52)*reach)*span;
   const w=(grass?.043:.126)*sin(PI*t)**.7*span*v;
   const lift=span*(t*(grass?1.08:.084+.089*sin(angle))+t*(1-t)*1.36)-.29*Math.abs(w);
   const a=angle+.277*t*cos(turn+i);
   return move(root,s*cos(a)-w*sin(a),lift+w*.41*sin(a+2*t),s*sin(a)+w*cos(a));
  };
  const tip=point(1,0),c=colours[i%4],base=point(0,0);
  const row=t=>[point(t,-1),point(t,0),point(t,.87)];
  const a=row(.32),b=row(.656);
  for(let j=0;j<2;j++){
   face([base,a[j],a[j+1]],c,0,.63+j*.15);
   face([a[j],b[j],b[j+1],a[j+1]],c,0,.79+j*.19);
   face([b[j],tip,b[j+1]],c,0,.87+j*.16);
  }
 }
}

function sluice({face,beam}){
 // A hollow split culm follows the bluff into the verdigris pan. Its
 // underside, open cut and green stain all share the same sloping axis.
 const start=[261.45,1.283,-85.022],end=[259.917,.376,-83.136];
 const at=(u,h,w)=>move(interp(start,end,u),.774*w,h,.631*w);
 const wood=['755032','95683a','b69a55','866534','947a43','765738','503928','67452a'];
 const section=(u,t,r)=>at(u,-sin(t*PI)*r,cos(t*PI)*r);
 let last;
 for(const u of [0,.14,.296,.312,.63,.646,.914,.934,1]){
  const joint=[.312,.646,.934].includes(u),row=[];
  for(let i=0;i<=8;i++){
   const t=i/8,cut=u===1?.043*cos(i*4.21):0;
   const p=section(u+cut,t,joint?.236:.211),q=section(u+cut,t,.158);
   row.push([p,q]);
   if(i&&last){
    const [a,b]=last[i-1],[c,d]=last[i],[e,f]=row[i-1];
    face([a,c,p,e],joint?'c2935b':wood[i-1]);
    face([b,d,q,f],i>=3&&i<=6?'327070':'887045');
    if(u===1)face([p,e,f,q],'b5925c');
   }
   if(last&&(i===0||i===8))face([last[i][0],p,q,last[i][1]],'a98654');
  }
  last=row;
 }
 for(const t of [.34,.849]){
  const p=at(t,-.178,0);
  beam(move(p,.078,-1.51,-.104),p,.142,.152,'684633');
  beam(at(t,-.165,-.32),at(t,-.165,.32),.109,.114,'845a36');
 }
 const lip=at(.992,-.094,0);
 face([at(.095,-.082,-.139),at(.095,-.082,.139),at(1,-.097,.134),at(1,-.097,-.129)],'509482');
 const stream=(t,v)=>move(lip,-.19*t+.054*v,-.08*t-.441*t*t,.33*t+.031*v);
 for(let i=0;i<5;i++){
  const t=i/5,k=t+.2;
  for(const u of [-1,0]){
   face([stream(t,u),stream(k,u),stream(k,u+1),stream(t,u+1)],u?'77b199':'a6c8ab');
  }
 }
}

export function northBank(kit){
 const ledge=escarpment(kit);
 for(const [i,k,size,turn,count,grass] of [
  [1,4,1.26,.28,10,true],[1,6,1.16,1.23,7],
  [4,6,.77,1.29,7],[5,1,.91,2.08,11,true],
  [9,8,.66,-.61,6],[11,2,.9,-.144,10,true],
  [14,5,1.03,1.87,8],[14,9,.63,1.41,6,true],[15,2,.56,3.46,5]
 ])growth(kit,ledge[i][k],size,turn,count,grass);
 sluice(kit);
}
