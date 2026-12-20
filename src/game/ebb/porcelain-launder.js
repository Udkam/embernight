// A wet crushing yard. The headrace lives on the high bank, breaks
// through the breast wall and spills into the sieve at the western foot.
import {carpentry,frame,interp} from './festival-joinery.js';

const {PI,sin,cos,hypot,ceil}=Math;

// A working trench is deeper on the water side. Overlapping earthen
// courses swell and creep downhill. Only the old sill at the end is cut.
export function packedBank(b,path,skin){
 const {face}=carpentry(b);
 let prev;
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[u,v]=path[i],n=ceil(hypot(x-u,z-v)/.643);
  for(let j=prev?1:0;j<=n;j++){
   const [a,d,top,depth]=interp(path[i-1],path[i],j/n);
   const vein=.14*sin(a*1.368)+.1*cos(2.336*a+.663*d);
   const fold=.045*sin(a*.64+1.8)+.064*sin(.814*a+1.639*d)+.039*cos(1.43*a);
   const slip=.11*sin(a*.592+2.817)+.057*cos(1.349*a);
   const at=(h,y,s=.32)=>[a+s*.219*cos(1.713*d+a),h,d+y*depth+s*vein];
   const points=[at(-2.417,.4),at(-.819,.236),at(-.682,.187),at(-.077,.089),
    at(.016,-.051),at(.082,-.226),at(.069,-.438),at(.28*top,-.562,.831),
    at((.41+fold)*top,-.641+fold,1),at((.548+slip)*top+vein*.243,-.786+fold,1),
    at((.655+slip)*top+vein*.457,-.72,1),at((.809+fold*.67)*top+vein*.7,-.855,1),
    at(top+vein,-1.04),at(top-.13+vein,-1.47),at(-2.531,-1.62)];
   if(prev)for(let k=1;k<points.length;k++){
    const shade=.934+.166*cos(a*.766)+.129*sin(d*3.938+a*4.145+k*.704);
    face([prev[k-1],prev[k],points[k],points[k-1]],skin[k-1],k===2?.074:0,shade);
    if((k===9||k===11)&&sin(a*.731+k*.59)>.51){
     const moss=(q,u)=>{const v=interp(q[k-1],q[k],u);v[2]+=.023;return v;};
     face([moss(prev,.68),moss(prev,.982),moss(points,.957),moss(points,.512+.206*sin(a*2.03))],
       k===11?'555638':'525546',0,shade);
    }
   }
   if(!prev||i===path.length-1&&j===n){
    const middle=interp(points[4],points[13],.486);
    for(let k=1;k<points.length;k++)
     face([middle,points[k-1],points[k]],k>6?'50473c':'3e3931');
   }
   prev=points;
  }
 }
}

// Channels are set between real bearing faces. Intermediate timber
// hoops pin the sides to the bottom. The open end has no cap.
export function launder(b,A,B,r,muted=false){
 const {beam,face}=carpentry(b),[x,,z]=A,dx=B[0]-x,dz=B[2]-z,len=hypot(dx,dz);
 const at=(t,w,d=0)=>{const p=interp(A,B,t);return [p[0]-dz*w/len,p[1]+d,p[2]+dx*w/len];};
 beam(at(0,0,-.14),at(1,0,-.14),r*2+.046,.257,'553c31');
 for(const side of [-r,r]){
  beam(at(0,side,.081),at(1,side,.081),.181,.624,'795338');
  beam(at(0,side,.394),at(1,side,.394),.208,.065,'9b764e');
 }
 const n=ceil(len/1.845);
 for(let i=0;i<n;i++){
  const a=i/n,z=(i+1)/n;
  face([at(a,.89*r,.201),at(z,.89*r,.201),at(z,-.89*r,.201),at(a,-.89*r,.201)],muted?'787268':'668580');
  for(let j=0;j<3;j++){
   const t=(i+.103+.179*j+.049*sin(i*5.116))/n;
   const w=r*(-.51+j*.458+.164*sin(i*7.494+j));
   face([at(t,w,.213),at(t+.212/n,w+.087,.213),at(t+.46/n,w+.012,.213)],
    muted?'aba68e':'a0b5aa',.086);
  }
  if(i||n===1){
   beam(at(a,-r-.209,-.232),at(a,r+.209,-.232),.206,.18,'3b3a32');
   for(const w of [-r-.113,r+.113])beam(at(a,w,-.232),at(a,w,.438),.142,.093,'46473b');
  }
 }
}

// Relieve the corner where the north ridge turns into the wedging room.
// Both faces turn in towards the gate. No vertical cliff ends on the floor.
function heel(b){
 const {face}=carpentry(b);
 const stones=[[380.475,4.331,1.223],[381.361,5.186,1.008],[382.028,6.035,.776],
  [382.561,6.948,.51],[383.26,7.786,.233],[383.647,7.903,.186],
  [384.199,6.986,.474],[384.979,6.141,.727],[384.747,4.986,.967],[383.141,3.77,1.204]];
 const rim=(i,t,off=0)=>{
  const [x,z,h]=stones[i];
  return [x+(382.991-x)*off,-1.531+(h+1.531)*t,z+(5.813-z)*off];
 };
 const caps=[];
 for(let i=1;i<stones.length;i++){
   const a=i-1;
   face([rim(a,0),rim(i,0),rim(i,.641),rim(a,.641)],'45413b');
   face([rim(a,.641),rim(i,.641),rim(i,.928,.031),rim(a,.928,.031)],i%3?'676453':'635849');
   face([rim(a,.928,.031),rim(i,.928,.031),rim(i,1,.097),rim(a,1,.097)],i%2?'89816b':'787462');
   if(i===1)caps.push(rim(a,1,.097));
   caps.push(rim(i,1,.097));
 }
 for(let k=1;k<caps.length;k++)face([[383.105,.809,5.211],caps[k-1],caps[k]],k%3?'615441':'56473a');
}

function bank(b){
 const {beam,face}=carpentry(b);
 heel(b);
 packedBank(b,[[338.609,5.784,.079,.967],[339.12,6.99,.41,1.887],[340.68,8.276,1.043,2.731],[342.6,8.458,1.69,2.493],
  [345.618,7.66,2.76,2.169],[348.46,6.91,2.29,2.331],[352.14,6.637,1.46,2.39],
  [357.305,6.269,1.93,2.39],[363.73,5.23,2.819,2.791],[368.98,3.977,3.236,2.529],
  [376.8,3.694,2.462,2.471],[380.806,4.694,1.787,2.861],[382.722,6.544,.531,1.364]],
 ['213137','485d5b','364a4b','3e443e','515447','5d624c','797466','645e55','716955','514737','6e604c','585545','464635','313535']);
 // A riveted apron supports the turn above the sieve. Chamfered blocks
 // advance on alternating courses, the much darker heel stays wet.
 const at=frame(348.917,0,4.683,-.097);
 for(let row=0;row<5;row++){
   const y=.47*row+.202;
   beam(at(-3.216,y,.283),at(2.722,y,.283),1.48-.084*row,.47,'453b36');
   const n=row%2?3:4;
   for(let j=0;j<n;j++){
     const d=-3.317+j*6.293/n,c=d+6.293/n-.037;
     const f=.4-.042*row+.07*sin(8.811*row+7.1*j);
     beam(at(d,y+.025,f),at(c,y+.025,f),1.747,.445,['74675b','4f5250','5d594d','666352'][(row*3+j)%4]);
   }
 }
 const rail=(a,z,w,h,c)=>beam(at(...a),at(...z),w,h,c);
 for(const u of [-2.014,1.207]){
   rail([u,1.528,.17],[u,4.57,.17],.289,.363,'6f4a31');
   rail([u,2.16,.981],[u,3.21,2.271],.209,.21,'533929');
   rail([u,3.195,-1.066],[u,3.195,2.367],.257,.248,'71472f');
 }
 rail([-2.508,4.524,.163],[1.68,4.524,.163],.387,.294,'57372b');
 rail([-2.79,4.678,.163],[1.948,4.678,.163],.467,.073,'91684a');
 for(let i=0;i<7;i++){
   const p=-1.833+i*.396,top=4.431-.157*sin(.512*i);
   face([at(p,top,.291),at(p+.382,top,.291),at(p+.382,3.119,.541),at(p,3.149,.551)],i===5?'6c4530':'5d4131');
 }
 rail([-2.087,3.769,.627],[1.175,3.917,.627],.094,.188,'a77947');
 // Low masonry along the east side carries the main channel to the
 // wider cap of the grinding mill. No isolated posts in the court.
 rail([2.735,2.27,.069],[17.769,2.956,-.693],1.628,1.71,'4f463a');
 rail([2.396,3.118,.059],[17.706,3.839,-.708],1.937,.221,'876853');
 for(let i=0;i<5;i++){
   const u=3.11+3.18*i,y=3.21+u*.044;
   rail([u,y-.51,-.91-.061*u],[u,y-.51,1.513-.061*u],.431,.382,'563a2a');
   rail([u,y-1.65,.799-.061*u],[u,y-.55,1.442-.061*u],.302,.279,'735039');
 }
 launder(b,at(18.08,4.039,-.712),at(-.44,3.486,.166),.734);
 launder(b,at(-.455,3.517,.624),[347.412,2.618,11.533],.581);
}

function splash(b){
 const {face}=carpentry(b);
 for(let k=0;k<9;k++){
  const a=(k-4)*.096,r=.04+.053*cos(k*2.617);
  const at=(v,w)=>[a*(1-v*.653)+r*w,2.806-1.862*v*v,11.498+.504*v-.015*k];
  for(let j=0;j<7;j++){
    const t=j/7,q=t+1/7;
    face([at(t,-1),at(t,1),at(q,1),at(q,-1)],['78908a','a4b8aa','819d99','617b79'][k%4],k%2?.041:0,.934+.119*sin(j*3.151));
  }
 }
}

// A mound of aged clay, its cut face showing the stroke of the wire.
// A straight-sided sieve for the west inlet replaces the second dish.
export function siltTool(b,place,r,filter){
 const {beam,face}=carpentry(b);
 if(filter){
   for(const a of [-.615,.615]){
    beam(place(-.631,.194,a),place(.631,.194,a),.13*r,.495*r,'56473b');
    beam(place(a,.587,-.621),place(a,.587,.621),.139*r,.763*r,'765137');
    beam(place(-.737,.852,a),place(.737,.852,a),.147*r,.431*r,'836045');
    beam(place(-.745,1.102,a),place(.745,1.102,a),.179*r,.082*r,'b38c60');
   }
   face([place(-.54,.946,-.61),place(.54,.946,-.61),place(.54,.946,.61),place(-.54,.946,.61)],'819285');
   for(let j=0;j<5;j++){
    const x=-.446+j*.191;
    beam(place(x,.639,-.652),place(x,.594,.704),.072*r,.063*r,'493e36');
   }
 }else{
   const p=(t,u,h)=>place(t*.616-u*.333,h,u*.617+t*.33);
   for(const v of [-.681,-.216,.238,.68])
    beam(p(-1,v,.119),p(1,v,.119),.271,.285,'544639');
   const plan=[[-.9,-.49],[-.56,-.86],[.804,-.883],[1,-.35],[.86,.698],[.243,.923],[-.781,.752],[-1,.273]];
   let prev;
   for(const [h,f,c] of [[.267,1], [.56,1.04,'787064'],[.59,.959,'817565'],[.68,.918,'aa9c80'],[1.036,.825,'877b69'],[1.133,.66,'afa48a']]){
    const row=plan.map(([a,u],i)=>p(a*f+.046*h,u*f,h+.039*sin(i*4.871+.3*h)));
    if(prev)for(let i=0;i<8;i++){
     const k=(i+1)%8;
     face([prev[i],prev[k],row[k],row[i]],c,0,i===4?1.23:1);
    }
    prev=row;
   }
   face(prev,'bdb599');
   beam(p(-.69,.348,1.14),p(.442,.32,1.169),.031,.023,'554936');
   beam(p(.38,.393,1.17),p(.655,.423,1.176),.089,.065,'72432c');
 }
}

// Stone from the old landing runs out at different depths under a film
// of slip. Keep the rim of the brass bowl clear on the inside turn.
function apron(b){
 const {face}=carpentry(b);
 const edge=z=>340.34+.39*(z-9.10)/13.69;
 const stone=(z,h,l,r,cut,tone)=>{
  const at=(u,v,y=0)=>[edge(z+v)+u,.017+y,z+v];
  const notch=.091+.06*sin(2.89*z);
  const top=[at(l,.03),at(r-cut,.019,.018),at(r,.231,.011),at(r-.024,h*.71,.013),
   at(r-notch,h-.037,.003),at(l+.047,h-.028),at(l-.017,h*.359)];
  face(top,tone,0,.839+.044*cos(z*1.673));
  for(let i=1;i<top.length;i++){
    const a=top[i-1],d=top[i],under=([x,,y])=>[x,-.081,y];
    face([a,d,under(d),under(a)],'41423b');
  }
 };
 const rows=[.771,.924,.512,.637,.859,.719,.593,.769,.692];
 const tips=[1.537,2.621,2.487,1.785,2.997,2.885,2.45,1.389,.98];
 let z=9.146;
 for(let j=0;j<rows.length;j++){
  const h=rows[j],t=tips[j];
  const start=z<9.78?.079:z>14.1?.019:-.376;
  const joint=j%2?.697:1.267;
  if(t>joint+.426){
   stone(z,h,start,joint,.13,j%3?'777568':'625f4e');
   stone(z,h,joint+.043,t,.198,j%3?'626453':'6c695a');
  }else stone(z,h,start,t,.181,'615f50');
  z+=h;
 }
 // Two pale fans of fines settle on the apron under the sieve. Silt
 // follows the flow at the foot of the bank, not the edge of the room.
 for(let j=0;j<10;j++){
  const a=.836+.136*j,span=1.906+.951*sin(j*4.494)+.617*Math.cos(j*.904);
  const at=(i,k)=>{
   const t=i/15,r=.364+t*span,kink=.044*sin(7*t+j)*t;
   const w=a+kink+.131*k*(.357+.6*sin(PI*t))+.21*t*t;
   return [347.363+r*cos(w),.05+.0011*j,12.014+r*sin(w)];
  };
  for(let i=0;i<15;i++){
   if(i>9&&i%4===j%3)continue;
   face([at(i,0),at(i+1,0),at(i+1,1),at(i,1)],j%3?'69786e':'999781',
     0,.811+.097*sin(i*.862+j*.873)-.175*i/15);
  }
 }
}

// The splash stays over the stool, even when the drift camera turns.
// The interruption in the rim deliberately lines up with the runnel.
export function mountWashHouse(make){
 make('ClayHeadrace',bank);
 make('ApronPaving',apron,false);
 const water=make('SieveFeed',splash);water.position.x=347.383;
 const flow=make('WetStrands',b=>{
  const {face}=carpentry(b);
  for(let k=0;k<4;k++){
   const x=347.352+.132*sin(k*2.37),z=12.051+.22*cos(k*4.328);
   face([[x-.133,.91,z],[x,.91,z+.054],[x+.103,1.06+.057*k,z-.142]],'e1dfbc',.09);
  }
 });
 return (s,t,still)=>{
  const pulse=still?0:sin(t*3.113)+.333*sin(t*8.922);
  water.scale.x=.82+.112*pulse;
  flow.position.y=.063*pulse;
  return [];
 };
}
