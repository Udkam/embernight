import {carpentry,frame,interp} from './festival-joinery.js';

const {abs,min,max,ceil,sin,cos,PI}=Math;
const tiles={
 rain:['263941','30454b','3e5150','25393b','324049','3d5251'],
 copper:['273c38','334538','4d5d4f','425246','4d5144','32463e'],
 fire:['4c3634','583d37','5d4235','4e3a36','613d31','4d3830']
};

// Carpentry is set out from the street-facing eave. The upper roof is
// supported by the walls, not an unrelated square sunk into the water.
function roof(b,at,length,span,h,fall,material,decay=0){
 const {beam,face}=carpentry(b);
 const n=ceil(length/.346),m=6,palette=tiles[material];
 const point=(u,t)=>{
  const x=u*length*.5;
  const corner=Math.pow(abs(u),5);
  const sleeve=abs(t);
  const bend=span*(.5+.077*corner);
  const rise=fall*(1.-sleeve*(1.617-.617*sleeve));
  const dip=decay*max(0,1-abs(u-.352)*1.739)*sleeve;
  return at(x,h+rise+corner*(.097+.345*sleeve)-dip,t*bend);
 };
 for(const side of [-1,1]){
  let prev;
  for(let i=0;i<=n;i++){
   const u=2*i/n-1;
   const next=Array.from({length:m+1},(_,j)=>point(u,side*j/m));
   if(prev){
    for(let j=0;j<m;j++){
     const d=.884+.123*sin(i*7.593+j*1.386+side)+.081*sin(i*.81);
     const bitten=decay>.5&&side===1&&j>=m-1&&u>.231&&u<.496;
     if(bitten)continue;
     face([prev[j],prev[j+1],next[j+1],next[j]],palette[(i*17+(j>>1))%6],0,d);
     const edge=interp(prev[j],prev[j+1],.945),tip=interp(next[j],next[j+1],.945);
     if((j+i)%3===0||j===m-1)face([edge,prev[j+1],next[j+1],tip],'222d2c');
     if(i%2===0){
      const a=next[j],c=next[j+1];
      face([a,c,interp(c,prev[j+1],.184),interp(a,prev[j],.184)].map(([x,y,z],k)=>[x,y+(k<2?.046:.006),z]),'637367',0,.791+.17*d);
     }
    }
    beam(prev[m],next[m],.183,.162,'382b27');
    if(material!=='fire'&&i%2){
     const end=next[m],hue=material==='rain'?'547065':'938561';
     beam(next[m-1],end,.074,.092,hue);
    }
   }
   if(i===0||i===n){
    for(let j=1;j<=m;j++){
     const a=next[j-1],c=next[j];
     beam(a,c,.162,.194,'6d5842');
     beam(a.map((v,k)=>k===1?v+.132:v),c.map((v,k)=>k===1?v+.132:v),.093,.086,'90836a');
    }
   }
   prev=next;
  }
 }
 const ridge=Array.from({length:9},(_,i)=>point(i*.25-1,0));
 ridge.slice(1).forEach((p,i)=>beam(ridge[i],p,.298,.308,'48514a'));
 for(const sign of [-1,1]){
  const edge=point(sign,0);
  const back=at(sign*(length*.5-.274),h+fall+.462,.0);
  beam(edge,back,.141,.18,'77644f');
 }
}

function litBay(b,at,u0,u1,lower,upper,lit,shutters=false){
 const {face,beam}=carpentry(b);
 const n=ceil((u1-u0)/.542),w=(u1-u0)/n;
 const a=(u,y,d=0)=>at(u,y,.032+d);
 face([a(u0,lower),a(u1,lower),a(u1,upper),a(u0,upper)],lit?'a46239':'191e22',lit?.117:0);
 for(let i=0;i<n;i++){
  const u=u0+i*w,v=u+w-.039;
  const glow=lit===2&&i>=n-2;
  if(shutters&&i<2){
   const panel=.142-.21*i;
   const near=[[u,lower],[v,lower],[v,upper],[u,upper]].map(([x,y],j)=>a(x,y,.201+panel*(j===1||j===2)));
   face(near,i?'503629':'6b4938');
   for(const k of [.213,.832])beam(interp(near[0],near[3],k),interp(near[1],near[2],k),.063,.087,'382722');
  }else{
   const h=(upper-lower)*(.254+.192*cos(i*.151));
   const p=[a(u,lower,.01),a(v,lower,.01),a(v,upper,.01),a(u,upper,.01)];
   face(p,lit?(glow?'ffce7c':'ee9f59'):i%3?'284144':'354548',lit?(glow?.486:.246):.017,.886+.103*cos(i*.724));
   beam(a((u+v)*.5,lower,.051),a((u+v)*.5,upper,.051),.046,.061,'503527');
   if(i%3!==0){
    beam(a(u,upper-h,.061),a(v,upper-h,.061),.061,.042,'492a21');
    beam(a(u,upper-.139,.063),a(v,upper-.139,.063),.055,.049,'573827');
   }
   beam(a(v,lower,.041),a(v,upper,.041),.079,.076,'402923');
  }
 }
 beam(a(u0,lower,.037),a(u1,lower,.037),.249,.172,'6f432b');
 beam(a(u0,upper,.051),a(u1,upper,.051),.193,.142,'533728');
}

// The old rivermarket now trades through its upstairs windows. The ground
// floor is submerged. Long windows bend with the wall as the rock gives.
function house(b,at,w,d,eave,fall,material,warm,collapse){
 const {face,beam}=carpentry(b);
 const half=w/2,top=eave+.271;
 const front=(x,y,z=0)=>at(x,y,z);
 for(const z of [-d,0]){
  face([front(-half,-2,z),front(half,-2,z),front(half,top,z),front(-half,top,z)],z?'433532':'604634');
  for(const y of [-.646,-.166,.272,top-.223]){
   beam(at(-half,y,z),at(half,y,z),.218,.194,y<0?'352928':'4e3024');
  }
 }
 for(const s of [-1,1]){
  const x=half*s;
  face([at(x,-2,-d),at(x,-2,0),at(x,top,0),at(x,eave+fall,-d/2),at(x,top,-d)],'785d41');
  beam(at(x,top,-d),at(x,top,0),.219,.209,'503229');
  beam(at(x,.13,-d),at(x,.13,0),.182,.174,'302522');
  if(eave>1.14){
   const side=(u,v,h)=>at(x+s*h,v,-d/2+s*u);
   litBay(b,side,-d*.364,d*.356,.39,eave-.16,false,true);
  }
 }
 // Salt coats the lower doors. Stripes vary with the waterline.
 for(let j=0,n=ceil(w/.489);j<n;j++){
  const x=w*j/n-half,u=x+w/n-.028;
  const h=-.363+.046*cos(j*.81);
  face([at(x,-1.897,.093),at(u,-1.897,.093),at(u,h,.093),at(x,h,.093)],j%3?'273430':'34403b');
  face([at(x,h,.095),at(u,h,.095),at(u,.242,.095),at(x,.242,.095)],j%3?'53352b':'674735');
  if(j%4!==3)face([at(x,h-.063,.104),at(u,h-.076,.104),at(u,h,.104),at(x,h+.024,.104)],'8e9279');
 }
 const span=w/3;
 for(let i=0;i<3;i++){
  const x=i*span-half;
  if(eave>1.01)litBay(b,front,x+.126,x+span-.097,.417,eave-.123,warm&&i!==2?(i?2:1):0,i!==1);
  beam(at(x,-1.91,.082),at(x,eave+.095,.082),.193,.194,'482521');
  if(eave>1.14)beam(at(x,eave-.76,.091),at(x,eave-.183,.689),.164,.153,'825037');
 }
 beam(front(half,-1.9,.089),front(half,eave+.071,.089),.185,.193,'482521');
 const axis=(u,y,v)=>at(u,y,v-d/2);
 roof(b,axis,w+.916,d+1.044,eave,fall,material,collapse);
}

// West of the fish stall, the kiln chimney has folded the ridge down.
// It has a flared lip and a black flue. It is part of the roof, never a
// lantern or an obstacle on the walking surface.
function hearth(b,at){
 const {face,beam}=carpentry(b);
 const corners=[[1,1],[-1,1],[-1,-1],[1,-1]];
 let prev;
 for(const [h,r,c] of [[.31,.543],[2.741,.451,'6f4638'],[3.679,.402,'825045'],[3.739,.477,'b48162'],[3.908,.475,'654938'],[3.973,.277,'a59071'],[3.758,.266,'291e21']]){
  const next=corners.map(([u,v])=>at(u*r-.093*h,h,v*r));
  if(prev)for(let i=0;i<4;i++){
   const j=(i+1)%4;
   face([prev[i],prev[j],next[j],next[i]],c,0,i===0?.961:.784);
  }
  prev=next;
 }
 face(prev,'1a2020');
 for(let i=0;i<4;i++){
  const h=2.84+i*.19;
  beam(at(-.39-h*.096,h,.419),at(.37-h*.096,h,.419),.029,.024,'4c3d3a');
 }
}

// A draped curtain is stitched between two wooden pivots. The washline
// sags toward the cold shutter, never across a through-passage.
function dryingStrip(b,at){
 const {beam,face,cord}=carpentry(b);
 const l=at(-2.289,1.58,.271),r=at(2.132,1.682,.288);
 const line=cord(l,r,.173,.049,'986747');
 const colours=['9b4b34','c48856','b56737','ede2bd','63777a','607677','d8bd82'];
 for(let i=0;i<7;i++){
  const q=i/7;
  const a=line(q+.021),d=line(q+.138);
  const drop=.474+.22*cos(.738*i);
  const foot=(p,k)=>p.map((x,j)=>j===0?x-.096:j===1?x-drop+.071*sin(k*2.841):x+.098);
  const u=foot(a,i),v=foot(d,i+1);
  face([a,d,v,u],colours[i],.021);
  if(i!==4){
   beam(interp(a,u,.849),interp(d,v,.851),.027,.043,i<3?'693b2c':'bfb28b');
  }
 }
}
function steamKitchen(b,at){
 const {face,beam,lathe,cord}=carpentry(b);
 const left=-3.039,right=2.714,rear=-2.971;
 const desk=(x,y,z=0)=>at(x,y,z);
 const plane=(u,v,w,h,z,c)=>face([at(u,v,z),at(w,v,z),at(w,h,z),at(u,h,z)],c);
 // Top of the submerged house. Its tables and oven sit above the old
 // rafters rather than behind a sealed front wall.
 plane(left,-2,right,.264,.017,'373639');
 plane(left,-.52,right,.06,.043,'74513b');
 for(let i=0;i<7;i++){
  const z=.461-.502*i;
  beam(at(left,.169,z),at(right,.169,z),.513,.183,i%3?'825438':'714332');
 }
 beam(at(left,.163,.726),at(right,.163,.726),.214,.298,'492c21');
 plane(left,.16,right,2.49,rear,'5c3627');
 const shut=(x,y,z=0)=>desk(x,y,z+rear+.049);
 litBay(b,shut,-2.833,1.198,.661,2.389,2,false);
 litBay(b,shut,1.33,2.577,.69,2.49,false,true);
 for(const [x,h] of [[left,2.93],[right,2.197]]){
  face([at(x,-2,.316),at(x,h,.316),at(x,3.054,rear),at(x,-2,rear)],'825338');
  beam(at(x,-1.61,.368),at(x,h,.368),.239,.183,'532d22');
  beam(at(x,h,.368),at(x,3.11,rear),.282,.313,'523525');
  beam(at(x,1.427,.368),at(x,2.49,-.941),.182,.214,'b88a5a');
 }
 // Three stretches of the near roof remain open above the stove.
 for(let i=0;i<9;i++){
  const x=left-.216+i*.789,h=2.382-(x+.291)*.116;
  const start=at(x,3.138,rear-.41),end=at(x,h,i>1&&i<7?-.943:.749);
  beam(start,end,.133,.146,i%2?'89643b':'6d472f');
  for(let j=0;j<3;j++){
   const d0=interp(start,end,j/3),d1=interp(start,end,(j+1)/3);
   if((i>=2&&i<=6)&&(j===2||j===1&&i<5))continue;
   const shift=p=>[p[0]+.748,p[1]-.034,p[2]-.307];
   face([d0,shift(d0),shift(d1),d1],tiles.copper[(i+j)%6],0,.781+.112*sin(5*i+3*j));
   beam(d0,d1,.089,.197,'63543b');
  }
 }
 beam(at(left-.376,3.196,rear-.41),at(right+.577,3.196,rear-.41),.208,.237,'956c45');
 const hearth=(x,h,z)=>at(-1.66+x,.262+h,-1.124+z);
 lathe(hearth,[[.02,1.086],[.36,.977,'633126'],[.551,1.116,'a55734'],[.726,.987,'bc8257'],[.739,.738,'4d3022'],[.547,.677,'e58942',.3]],13);
 lathe(hearth,[[.727,.528],[.849,.733,'342c2b'],[1.047,.776,'645347'],[1.081,.701,'dfa965'],[.992,.687,'2f302e'],[.961,.651,'eba245',.311]],16);
 beam(hearth(.11,.96,0),hearth(.771,1.669,-.236),.076,.103,'ae7d4c');
 for(let i=0;i<6;i++){
   const u=-.437+i*.187,h=.285+.037*sin(i);
   beam(hearth(u,.168,.931),hearth(u+.073,h,.957),.071,.096,i%2?'ffcd6a':'ff601d',.51);
 }
 for(let tier=0;tier<2;tier++){
  const h=.727+tier*.684;
  const p=(u,y=0,z=.048)=>at(u,h+y,z);
  beam(p(-.387),p(2.513),.95,.156,'91472b');
  for(const x of [-.281,2.411])beam(p(x,-.566),p(x,.172),.107,.132,'522f24');
  for(let j=0;j<4-tier;j++){
   const x=.163+j*.599+.178*tier;
   const place=(u,y,v)=>p(x+u,y+.078,v+.146);
   const blue=(j&tier||j===2);
   const cup=blue?'679797':'cab990';
   lathe(place,[[0,.296],[.048,.307,blue?'619199':'d2bf95'],[.196,.185,cup],[.246,.102,blue?'95dcbb':'ffe4a7'],
     [.28,.091,'948b6d'],[.259,.041,'826045']],11);
  }
 }
 const wire=cord(at(-.476,2.693,-2.181),at(2.407,2.151,-1.234),.276,.041,'c68e48');
 for(const [d,z,c] of [[.217,.643,'ad533b'],[.327,.594,'f9e1a5'],[.71,.622,'dcaf75']]){
  const q=wire(d),r=wire(d+.081);
  face([q,r,[r[0],r[1]-z,r[2]],[q[0],q[1]-z-.06,q[2]]],c);
 }
}
export function drownedRow(b){
 // On the heavily settled west side the occupied kitchen is the only
 // room holding fire. The gable of its neighbour leans down toward it.
 const kitchen=frame(-7.462,0,-12.452,-.3898);
 steamKitchen(b,kitchen);
 hearth(b,frame(-9.13,.005,-13.095,-.326));
 const back=frame(-12.913,-1.114,-15.289,-.19);
 house(b,back,6.195,3.426,1.753,1.416,'copper',false,.389);
 const loft=frame(-8.302,-.026,-16.054,.163);
 house(b,loft,6.28,2.66,3.746,1.546,'rain',false,.183);
 const paper=frame(7.434,-.421,-12.389,.397);
 house(b,paper,5.657,2.471,1.73,1.663,'fire',false,.769);
 dryingStrip(b,paper);
 const old=frame(10.696,-1.361,-15.093,.232);
 house(b,old,5.713,2.975,1.671,1.726,'rain',false,.776);
}
