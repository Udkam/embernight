import {carpentry,frame} from './festival-joinery.js';
import {springPaperStations as paperStations} from './paper-home-layout.js';

const {PI,cos,sin}=Math,oak='714a32',wood='533729',edge='b28b54',ink='2a4544';

// Folded lights use an inner amber wick and a cooler outer collar.
// Moving the wick into place lights only the chosen desk.
function lotus(kit,at,size,on){
 const {face,lathe}=kit;
 const foot=(x,y,z)=>at(x*size,y*size,z*size);
 if(on)lathe(foot,[[.18,.087],[.34,.128,'ef9934',.76],[.47,.044,'ffe2a1',.93],[.538,.008,'ffffe6',1]],7);
 for(let j=0;j<8;j++){
  const a=j*PI/4,point=(d,r,y)=>foot(r*cos(a+d),y,r*sin(a+d));
  const tip=point(0,.497,.427+.071*sin(j*4)),crease=point(0,.332,.19);
  for(const sign of [-1,1]){
   const lip=point(sign*.439,.399,.21);
   face([point(0,.126,.017),lip,crease],on?'e8a747':'566b69',on?.42:.02);
   face([crease,tip,lip],on?(sign<0?'ffdfa0':'efbb6a'):(sign<0?'97a193':'7c8b7d'),on?.59:.017);
  }
 }
}

export function desk(b,key){
 const kit=carpentry(b),{beam,lathe,face}=kit;
 const high=key==='archive',p=paperStations[key],at=frame(p.desk[0],0,p.desk[1],-p.yaw);
 if(high){
  // The open lattice corners leave room for the actual stamped sheet.
  for(const d of [-1,1]){
   const x=.727*d;
   lathe(frame(...at(x,0,0)),[[0,.175],[.19,.202,ink],[.24,.145,edge]]);
   beam(at(x,.171,0),at(x,2.13,0),.115,.121,oak);
   beam(at(x,1.537,0),at(.276*d,2.03,0),.079,.068,edge);
   beam(at(x,.832,0),at(.356*d,.428,0),.066,.064,edge);
  }
  for(const [h,w] of [[.396,.19],[.66,.044],[2.021,.126],[2.14,.069]])
   beam(at(-.879,h,0),at(.88,h,0),.176,w,h<2?wood:oak);
 }else{
  // A folded ridge of stone bridges the open end of the culvert.
  // The dark shelf is rebated into that ridge, with the original incline
  // and clearance for the sheet. One raised end carries the lamp.
  const top=(x,z,dh=0)=>at(x,.51-.304*z+dh,z);
  const profile=[[-.567,.219,.028],[-.481,.374,.029],[-.17,.542,.023],
    [.105,.571,.026],[.351,.472,.031],[.529,.295,.034],[.619,.074,.017]];
  for(const d of [-1,1]){
   const edge=([z,r,h])=>[
    at(.94*r*d,.024,z),at(r*d,.097,z),top(r*d,z,h-.105),
    top(.898*r*d,z,h),top(.757*r*d,z,h+.021),top(.674*r*d,z,-.021)];
   let last;
   const tones=['354b49','40504c','5f6659','808370','4e574e'];
   for(const row of profile){
    const next=edge(row);
    if(last)for(let k=0;k<tones.length;k++)
     face([last[k],last[k+1],next[k+1],next[k]],tones[k],0,d===1?.77:1.04);
    last=next;
   }
   // A pair of old hardwood cheeks and short metal staples, not a
   // regular rectangular outline. The sheet overhangs the rounded toe.
   beam(top(d*.456,-.482,-.067),top(d*.518,.406,-.073),.15,.133,'3e362a');
   for(const [z,r] of [[-.394,.48],[.28,.514]])
    beam(top((r-.09)*d,z,.021),top((r+.069)*d,z,.024),.088,.043,'a78752');
  }
  const rail=[[-.616,.35],[-.467,.479],[-.182,.55],[.327,.527],[.566,.373],[.628,.19]];
  for(let j=1;j<rail.length;j++){
   const [z0,a]=rail[j-1],[z1,c]=rail[j];
   face([top(-a,z0,.041),top(a,z0,.041),top(c,z1,.041),top(-c,z1,.041)],j%2?'393933':'373831');
   face([top(-a,z0,-.029),top(-a,z0,.041),top(-c,z1,.041),top(-c,z1,-.029)],'473c31');
   face([top(a,z0,-.029),top(a,z0,.041),top(c,z1,.041),top(c,z1,-.029)],'393125');
  }
  beam(top(-.386,-.596,-.026),top(.386,-.596,-.026),.066,.137,'574434');
  beam(top(-.257,.612,.011),top(.257,.612,.011),.061,.068,'99724c');
  // The stem and dock are one piece, slightly inclined into the stream.
  beam(at(-.202,.063,-.406),at(-.208,.527,-.664),.215,.131,'35433f');
  beam(at(-.208,.521,-.664),at(-.19,1.269,-.686),.161,.103,'35433f');
  beam(at(-.213,.739,-.677),at(-.444,1.21,-.684),.101,.119,'584939');
  beam(at(-.481,1.211,-.678),at(.201,1.212,-.683),.178,.127,'49534b');
  beam(at(-.469,1.278,-.676),at(.209,1.281,-.684),.165,.038,'886c45');
  // Two fine canals wrap the inset and fade into the original gutter.
  for(let i=0;i<2;i++){
   // Leave four segments open to the west. Compensate for the desk yaw
   // so the water does not double over the surface of the inlet.
   const turn=t=>PI+p.yaw+2*PI*(t+2)/21;
   const point=(u,r,h)=>at(cos(turn(u))*r,h,sin(turn(u))*r*1.026);
   const width=t=>.152+.086*cos(turn(t)*1.6);
   const lip=t=>.061+.006*sin(3.98*t);
   for(let j=1;j<=17;j++){
    const r=.687+i*.285+.068*sin(turn(j)*3.22);
    const q=.687+i*.285+.068*sin(turn(j-1)*3.22);
    if(!i){
     face([point(j-1,q,.045),point(j-1,q+width(j-1),.045),point(j,r+width(j),.045),point(j,r,.045)],'23585c',.087);
    }else{
     face([point(j-1,q-.087,.05),point(j-1,q+.087,.042),point(j,r+.087,.042),point(j,r-.087,.05)],'586052');
     face([point(j-1,q-.109,.053),point(j-1,q-.073,lip(j-1)),point(j,r-.073,lip(j)),point(j,r-.109,.053)],j%4===0?'69725e':'747562');
    }
   }
  }
 }
 const lamp=high?at(-.12,2.197,0):at(-.259,1.287,-.683);
 if(!high){
  lathe(frame(...lamp),[[-.039,.111],[.024,.148,ink],[.058,.203,edge]],8);
  lamp[1]+=.059;
 }
 lotus(kit,frame(...lamp),high?.62:.49,false);
 return lamp;
}

export function lightDesk(b,high){
 lotus(carpentry(b),frame(0,.022,0),high?.64:.524,true);
}

export function ferryLights(b){
 const kit=carpentry(b),{face,beam}=kit;
 // Slip down the actual waterway between the Eaves and Landscape.
 // The steep eastern retaining wall leaves little clearance at the bend.
 for(const [x,z,yaw,s] of [[12.67,1.648,.045,.516],[13.349,3.287,-.226,.673]]){
  const at=frame(x,0,z,yaw),span=s*.63;
  const p=(u,v,y)=>at(u*span,y*s,v*span);
  face([p(-.47,-.704,.01),p(.47,-.704,.01),p(.47,.704,.01),p(-.47,.704,.01)],'845736');
  for(const sign of [-1,1]){
   const a=p(-.63,sign*.741,.103),c=p(.63,sign*.741,.103),tip=p(0,sign*1.07,.341);
   face([a,c,tip],'aa8451');
   beam(a,tip,.045,.051,edge);beam(c,tip,.045,.05,edge);
   face([p(.47*sign,-.704,.01),p(.47*sign,.704,.01),p(.63*sign,.741,.103),p(.63*sign,-.741,.103)],wood);
  }
  lotus(kit,frame(...at(0,.058,0)),s*.67,true);
 }
}
