import {gradeProfile} from './graded-path.js';

// The moon gate spans 3.07 m at the inside cheek and 5.39 m on the
// outside. Place a cross-sill against each surveyed cut, then fit the
// runners to the remaining span. Nothing here is a collision surface.
const {cos,sin,PI}=Math;
const pale=['938978','877e6d','918c79','827969'];
const grey=['7b7b72','868073','757772','807d70'];
const wood=['866243','906943','89623f','976f4b','805940','856044','956e4f','78523c'];

function aprons({face},at,far){
 const cuts=far?[-1.029,-.42,.23,.69,1.024]:[-1.021,-.604,-.15,.466,1.029];
 const stone=far?pale:grey;
 for(let j=0;j<4;j++){
  const l=cuts[j],r=cuts[j+1],g=.085+.013*cos(2.3*j);
  const pt=(x,z,y)=>{
   const u=l+(r-l)*z;
   const t=x*.116-(1-x)*(g-.014*u);
   return at(far?1-t:t,u,y);
  };
  const ring=[[0,.168],[.055,.876],[.21,.99],[.891,.995],
    [.994,.84],[1,.123],[.876,.015],[.152,.012]];
  const y=far?.037:.028;
  const top=ring.map(([x,z],i)=>pt(.036+.93*x,.018+.964*z,y+.002*cos(i*1.605+j)));
  const lip=ring.map(([x,z])=>pt(x,z,-.038));
  const centre=pt(.556,.469,y+.005);
  for(let i=0;i<8;i++){
   const n=(i+1)%8;
   face([lip[i],lip[n],top[n],top[i]],i===4?'a19a83':'544e42');
   face([top[i],top[n],centre],stone[j],0,.99+.057*cos(i+.56*j));
  }
  if(j===1||j===3)continue;
  const p=(t,u)=>pt(t,u,y+.008);
  face([p(.11,.572),p(.487,.449),p(.697,.466),p(.483,.402)],'615c50');
 }
}

// Three long split lengths and a set of scarf repairs. The small iron
// butterflies bite across a crack, away from the middle of the tread.
function runners({face},at){
 const cuts=[-.986,-.778,-.49,-.279,.015,.286,.534,.787,.987];
 function plank(i,a,b,start,end,j){
  const pt=(t,u,h=0)=>{
   const d=start+(end-start)*t+.01*(u-.49);
   const side=a+(b-a)*u+.003*sin(7*d+i);
   return at(d,side,.019+.005*cos(j*2.27)+.005*sin(PI*t)+h);
  };
  const shoulder=.019+.026*cos(i*3.62)**2;
  const outline=[[.002,.113],[.009,.904],[shoulder,.976],[.387,.985],
   [.761,.972],[.962,.982],[.999,.833],[.996,.16],[.973,.021],[.33,.013],[.052,.018]];
  const hi=outline.map(([t,u])=>pt(t,u)),low=outline.map(([t,u])=>pt(t,u,-.108));
  const mid=pt(.437,.521,.001);
  for(let k=0;k<hi.length;k++){
   const n=(k+1)%hi.length;
   face([low[k],low[n],hi[n],hi[k]],k===0||k===6?'573b2c':'483226');
   face([hi[k],hi[n],mid],wood[j%8],0,.945+.086*sin(.745*k+1.764*j));
  }
  const top=(t,u)=>pt(t,u,.009);
  const z=.264+.49*sin(1.731*j)**2;
  face([top(.023,z),top(.119,z-.08),top(.408,z-.19),top(.112,z-.019),top(.032,z+.063)],'513426');
  face([top(.958,.661),top(.868,.52),top(.537,.433),top(.791,.545)],'b28a61');
  if(i===3||i===6){
   for(const s of [-1,1]){
    const key=(x,y)=>top(.165+x*.037,z-.077+s*.178*y);
    face([key(-.51,0),key(-1,1),key(1,1),key(.51,0)],'49382f');
   }
  }
  if(i%2)for(const x of [.072,.931]){
   const w=.009/(end-start),y=.59+.172*cos(1.73*j);
   face([top(x-w,y),top(x,y-.064),top(x+w,y),top(x,y+.073)],'453932');
  }
 }
 for(let i=0;i<cuts.length-1;i++){
  const l=cuts[i],r=cuts[i+1],seam=.418+.133*cos(3.176*i);
  if(i===1||i===5||i===7){
   plank(i,l,r,.118,seam,i);plank(i,l,r,seam+.006,.884,i+3);
  }else plank(i,l,r,.117,.884,i);
 }
}

// The longer cheek carries a narrow sluice. Its water is below both
// rims. Keep the boat side low and leave the mooring rope visible.
function cheeks({face,beam},at){
 for(const s of [-1,1]){
  const run=s>0,tip=run?1.29:1.118;
  const point=(t,u,y)=>at(t,s*u,y);
  const stops=run?[.018,.175,.399,.581,.837,.993]:[.012,.342,.713,.99];
  for(let j=1;j<stops.length;j++){
   const a=stops[j-1],b=stops[j],k=.008*cos(2.57*j);
   const rail=(u,v,y,foot,tone)=>{
    const p=(t,x,h)=>point(a+t*(b-a),x,h);
    const line=[[u,foot],[u,y-.033],[u+.013,y],[v-.012,y],[v,y-.03],[v,foot]];
    const head=line.map(([x,h])=>p(.006,x,h)),tail=line.map(([x,h])=>p(.992,x,h+k));
    face(head,'574536');face(tail,'574536');
    for(let i=0;i<5;i++)face([head[i],tail[i],tail[i+1],head[i+1]],tone,0,[.66,.93,1,.85,.64][i]);
   };
   rail(.974,1.061,.038,-.262,'755036');
   if(run){
    rail(1.21,tip,.067,-.278,j%2?'805d40':'735136');
    const p=(t,x,h)=>point(a+t*(b-a),x,h);
    face([p(0,1.046,-.07),p(1,1.046,-.07),p(1,1.225,-.07),p(0,1.225,-.07)],'477878');
    face([p(.146,1.097,-.059),p(.846,1.116,-.059),p(.594,1.131,-.059)],'adb49a');
   }
   if(j===stops.length-1)continue;
   const rise=run?.083:.047;
   beam(point(b,1.033,rise-.037),point(b,tip+.024,rise-.037),.127,.057,'574232');
   for(const x of [-.009,.001,.011])
    beam(point(b+x,1.054,rise),point(b+x,tip+.029,rise),.028,.022,'a87c49');
   beam(point(b,tip+.006,rise-.039),point(b,tip+.017,-.346),.114,.107,'5c4233');
   beam(point(b,tip-.022,-.265),point(b,.949,-.547),.104,.086,'48382d');
  }
 }
}

export function moonSluice(kit,at){
 aprons(kit,at,false);aprons(kit,at,true);
 runners(kit,at);
 cheeks(kit,at);
}

// The southern exit is a descending ford. Its first 3.2 to 3.7 metres
// overlap the yard obliquely, then the walk widens while losing 74 cm.
// Follow the lateral grade too: at a bend it differs from the centre.
export function homeSteps({face},grade,axis){
 const {x,y:z,z:dx,w:dz}=axis;
 const stops=[2.946,3.746,4.461,5.114,5.843,6.486,7.18,7.855];
 const stone=['556062','636b6a','5b6766','777060','636563','555c58','747262'];
 function at(t,u,h){
  const d=t+.216*u+.064*sin(2.78*u+t*.69);
  const a=x+d*dx,b=z+d*dz,w=u*gradeProfile(grade,a,b).edge;
  const X=a-dz*w,Z=b+dx*w;
  return [X,gradeProfile(grade,X,Z).floor+h,Z];
 }
 for(let j=1;j<stops.length;j++){
  const a=stops[j-1],b=stops[j],cuts=[-1.007,-.398+.18*cos(3*j),.28+.16*sin(2.81*j),1.007];
  for(let k=0;k<3;k++){
   const l=cuts[k],r=cuts[k+1],seed=3*j+k;
   const point=(v,f,h)=>at(a+(b-a)*v,l+(r-l)*f,h);
   const chip=.15+.104*cos(seed*2.3);
   const ring=[[0,chip],[.018,.883],[.132,1],[.649,.99],[.968,.91],
    [.992,.527],[.98,.103],[.829,.008],[.186,.017]];
   const foot=ring.map(([v,f])=>point(v,f,-.052));
   const top=ring.map(([v,f],i)=>point(.058+.874*v,.037+.929*f,
    .021+.007*cos(i*2.36+seed)+.009*v));
   const centre=point(.481,.55,.03);
   for(let i=0;i<ring.length;i++){
    const n=(i+1)%ring.length;
    face([foot[i],foot[n],top[n],top[i]],i===0?'79745f':'384747');
    face([top[i],top[n],centre],stone[seed%stone.length],0,.963+.039*cos(i+seed));
   }
  }
 }
 // Split, submerged foundations tuck behind the ferry and taper into
 // the existing wet ledge. Keep their highest point outside the walk.
 for(const s of [-1,1]){
  const knots=s>0?[3.38,4.66,5.81,7.34,8.42]:[3.22,4.18,5.51,6.64,7.19];
  for(let j=1;j<knots.length;j++){
   const a=knots[j-1],b=knots[j],reach=(s>0?.34:.203)*sin(PI*(j-.38)/knots.length);
   const rib=(v,spread)=>{
    const pt=(u,h)=>at(a+(b-a)*v,s*u,h);
    const r=reach*spread,m=.085*cos(j*2.48+v);
    return [pt(.952,-.068),pt(1.024,-.007),pt(1+r,-.04+m),
     pt(1.068+r,-.261+m),pt(1.128+r,-.92),pt(1.11+r,-1.31)];
   };
   let prev;
   for(const [v,w]of [[0,.54],[.181,.98],[.779,1],[.998,.68]]){
    const line=rib(v,w);
    if(prev)for(const [i,c]of ['555859','717363','515b55','3a4544','283639'].entries())
     face([prev[i],prev[i+1],line[i+1],line[i]],c);
    if(v===0||v===.998)face([...line,at(a+(b-a)*v,s*.962,-1.31)],'313f3d');
    prev=line;
   }
  }
 }
}
