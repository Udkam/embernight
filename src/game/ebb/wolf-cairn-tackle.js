import {carpentry,frame} from './festival-joinery.js';
const {sin,cos,PI}=Math;
const bronze=['614a3c','6e5540','7a6047','55453b'];

// Each black ice skirt follows a runtime obstruction. No sign, flame,
// switch or new collider sits between the three surviving castings.
export function socket(b,x,z,r,side){
 const {lathe,beam}=carpentry(b);
 const at=frame(x,0,z,side);
 lathe(at,[[-.163,r*.93],[.026,r,'263941'],[.134,r*.916,['354e54','425b5d','344751']],
  [.208,r*.766,'344344']],16);
 for(const sign of [-1,1]){
  const heel=at(-.621*r,.114,sign*.557*r),stop=at(.593*r,.17,sign*.557*r);
  beam(heel,stop,.217*r,.182*r,'564239');
 }
}

export function tackle(b,r,id){
 const {lathe,beam,face}=carpentry(b);
 const at=(x,h,z)=>[r*x,r*h,r*z];
 if(id===1){
  // The large torn throat was cast with the same lips as the beacon.
  // Preserve the missing wedge, exposing the dark bearing underneath.
  const ring=(a,d,h)=>at(cos(a)*d,h+.188*d*sin(a),sin(a)*d);
  for(let i=1;i<18;i++){
   const a=(i-9)*PI/10+.456,h=.55+.075*cos(i*1.193);
   const delta=.075*(cos((i+1)*1.193)-cos(i*1.193));
   const p=(d,y)=>ring(a,d,y),q=(d,y)=>ring(a+PI/10,d,y+(y>.3?delta:0));
   face([p(.782,.129),q(.782,.129),q(.807,h),p(.807,h)],bronze[i%4]);
   face([p(.807,h),q(.807,h),q(.903,h+.087),p(.903,h+.087)],'493a31');
   face([p(.903,h+.087),q(.903,h+.087),q(.618,h+.085),p(.618,h+.085)],'916e4c');
   face([p(.618,h+.085),q(.618,h+.085),q(.511,.198),p(.511,.198)],'332f2e');
   if(i%4===0)beam(p(.853,.162),p(.862,h),.152,.085,'715341');
  }
  beam(at(-.433,.263,.612),at(.434,.408,-.614),.327,.119,'302923');
  beam(at(.057,.363,-.103),at(.813,.683,-.452),.242,.202,'70553d');
  beam(at(.576,.542,-.485),at(.641,.672,-.182),.336,.157,'574437');
 }else if(id===0){
  // The west drum lies on its side, with its tow rope wound over the axle.
  const spindle=(u,h,w)=>at(h,.521+u,w);
  lathe(spindle,[[-.763,.148],[-.621,.177,'4f3a2e'],[-.581,.481,'856648'],
    [-.473,.49,'70533e'],[-.448,.322,'544439'],[.448,.315,'584437'],
    [.473,.473,'584232'],[.581,.489,bronze],[.621,.182,'987350'],[.768,.165,'523c31']],16);
  for(let i=-3;i<=3;i++){
   const u=i*.115;
   lathe(spindle,[[u-.058,.313],[u-.031,.351,'6c5941'],[u+.052,.356,'7c6950'],[u+.059,.318,'4e4235']],12);
  }
  for(const k of [-1,1]){
   beam(at(.687*k,.331,-.346),at(.685*k,.619,.031),.224,.153,'785640');
   beam(at(.683*k,.579,.03),at(.663*k,.164,.421),.252,.188,'604432');
  }
 }else{
  const disk=(x,h,z)=>at(x,h-.258*z,z);
  lathe(disk,[[.166,.741],[.309,.89,'51453c'],[.374,.881,bronze],
   [.432,.635,'3a3531'],[.558,.661,'5c4435'],[.704,.794,'795b43'],[.743,.651,'594437']],14);
  lathe(disk,[[.727,.291],[.87,.23,'8b6642'],[.912,.202,'534034']],7);
  for(const a of [-.125,1.96,4.054]){
   beam(disk(.237*cos(a),.818,.237*sin(a)),disk(.731*cos(a),.712,.731*sin(a)),.163,.11,'866744');
  }
 }
}

export function letterFold(b,at){
 const {face,beam}=carpentry(b);
 const a=at(-.464,.106,-.296),p=at(.464,.116,-.274),q=at(.479,.26,.208),r=at(-.43,.25,.226);
 face([a,p,q,r],'daba80',.12);
 face([a,p,at(.084,.344,.053)],'f1d9a2',.18);
 face([a,r,at(.084,.344,.053)],'bb9159');
 face([p,q,at(.084,.344,.053)],'cc9e62');
 beam(at(-.123,.244,-.103),at(.049,.325,.187),.069,.061,'833e28');
 beam(at(-.126,.281,.081),at(.131,.339,-.018),.075,.082,'804729');
}

export function trailingRope(b,from,to){
 const {beam}=carpentry(b);
 const [x,y]=from;
 const reach=to.y-y;
 let start=[x,.403,y];
 for(let i=1;i<=18;i++){
  const u=i/18;
  const next=[x+(to.x-x)*u+.416*sin(PI*u*2),.057+.342*(1-u)**6+.11*u**9,
    y+reach*u+.173*(1-cos(PI*2*u))];
  beam(start,next,.087,.073,'85664a');start=next;
 }
}
