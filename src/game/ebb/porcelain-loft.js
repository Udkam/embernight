import {carpentry,frame} from './festival-joinery.js';
import {gradeProfile} from './graded-path.js';
import {crossings} from './delta.js';
import {mountPocket} from './porcelain-pocket.js';
const {sin,cos,PI,abs,sqrt}=Math;

// The north side is a working building cut away on its long axis.
// Two wings frame a door on the actual dye press, with a lower ceiling
// on the west for wedging and a rake of open windows above the kick wheel.
function shopFront(b,at,len,h,east){
 const {face,beam}=carpentry(b);
 const along=(u,v,y,z,w,d,c,l=0)=>beam(at(u,y,z),at(v,y,z),w,d,c,l);
 const cross=(u,v,y,z,w,d,c)=>beam(at(u,y,z),at(u,y,v),w,d,c);
 const post=(x,y,z,t,w,d,c)=>beam(at(x,y,z),at(x,t,z),w,d,c);
 along(0,len,-.551,-1.601,3.184,2.466,'332c28');
 along(-.082,len+.031,-.518,.028,.197,.178,'51473e');
 along(-.064,len+.059,.476,.002,.348,.421,'654735');
 along(-.074,len+.053,.756,-.025,.488,.162,'947050');
 along(0,len,h*.5,-2.911,1.09,h,'3c332e');
 for(const side of [0,len]){
   cross(side,-2.963,.367,.089,.387,.873,'4f4236');
   cross(side,-2.936,1.214,-.382,.271,2.702,'563e2e');
   cross(side,-2.988,h-.722,.208,.317,1.733,'674b38');
 }
 const n=east?4:2;
 const widths=east?[0,2.37,5.981,9.12,len]:[0,len*.496,len];
 for(let i=0;i<n;i++){
   const u=widths[i],v=widths[i+1],mid=(u+v)*.5;
   const top=h-(i%2===0?.629:.566);
   // Bricked-in storage at the kiln end. The opposite bay was left
   // open and a single ochre cloth covers the kneading frame.
   if(!east||i===0||i===3){
    const count=east?8:6;
    for(let j=0;j<count;j++){
      const w=(v-u)/count,d=u+w*j;
      along(d,d+w-.017,.5*(h+.136),-.317,.182+sin(j*4)*.029,h-.777,
       j===0||j===7?'5b4032':j%3?'785440':'82583d');
    }
    along(u,v,1.293,-.134,.214,.168,'523627');
    beam(at(u+.05,1.357,-.097),at(v-.031,top-.456,-.146),.184,.211,'755134');
   }else{
    // Splints of sky are caught by the second rank of window bars.
    const sill=1.425;
    along(u,v,1.02,-.231,.612,.642,'604231');
    along(u-.074,v+.093,sill,-.216,.884,.136,'a87845');
    along(u,v,(sill+top)*.5,-1.863,.149,top-sill+.482,'342d29');
    for(let j=0;j<8;j++){
     const a=u+.053+(j+.062)*(v-u)/8;
     const c=j%3?'ce955c':'b57d4a';
     const light=(i===2?.316:.217)+.056*cos(j*2.442+i);
     along(a,a+.269,(sill+top)*.5,-1.653,.057,(top-sill)*.921,c,light);
     post(a,sill,-.421,top,.074,.089,'5b4132');
    }
    along(u,v,sill+.61,-.367,.126,.068,'543824');
    along(u,v,top-.416,-.386,.14,.094,'644329');
    along(u,v,top-.233,-.37,.25,.181,'603721');
    // Transom silhouette, doubled diagonals meet a narrow muntin.
    for(let j=0;j<4;j++){
     const a=u+(j+.063)*(v-u)/4;
     beam(at(a,top-.553,-.299),at(a+.321,top-.128,-.299),.07,.082,'ad7240');
     beam(at(a+.321,top-.128,-.299),at(a+.644,top-.553,-.299),.07,.082,'ad7240');
    }
   }
   along(u,v,top+.23,-.303,.582,.69,'70472e');
   along(u,v,h-.162,.067,.423,.19,'97714d');
   for(const x of i===n-1?[u,v]:[u]){
    post(x,.148,-.073,h+.077,.311,.434,'482f24');
    post(x,.776,.138,h-.349,.189,.089,'80502d');
    along(x-.204,x+.193,.396,.019,.571,.273,'423c32');
    along(x-.219,x+.219,h-.451,-.033,.628,.208,'402e22');
    cross(x,.913,h-.197,-2.996,.263,.277,'714a2c');
    beam(at(x,h-1.203,.064),at(x,h-.197,.947),.164,.2,'52382b');
   }
   // The short ledge and its corbel grow from the wall, staying
   // outside the player's footprint. A long wedge holds the raw pug.
   if(i===0||!east){
     along(u+.07,v-.073,1.046,.064,.558,.134,'a77448');
     const y=1.121;
     const clay=(x,h,z)=>at(mid+x,y+h,z+.053);
     const sections=[[-.356,.299],[-.227,.442],[.153,.478],[.447,.303]];
     for(let j=1;j<sections.length;j++){
      const [a,t]=sections[j-1],[c,r]=sections[j];
      const block=(a,t)=>[clay(a,0,.214),clay(a,t*.77,.189),clay(a,t,.013),clay(a,t*.837,-.17),clay(a,.001,-.194)];
      const start=block(a,t),end=block(c,r);
      if(j===1)face(start,'887e69');
      for(let k=1;k<5;k++)face([start[k-1],start[k],end[k],end[k-1]],k===1?'96816b':'bcac8c');
      if(j===3)face(end,'8c7b61');
     }
   }
 }
 // A swept eave in staggered courses, with a chipped cap at the right.
 const span=east?29:14,shades=['454743','343c3e','414644','434341','4d4e48'];
 const roof=(u,t,rise=0)=>{
  const e=2*u-1,x=u*(len+1.383)-.696;
  const upsweep=e*e*e*e*(east?.661:.303);
  return at(x,h+.048+1.56*t*t+upsweep*(1-t*.52)+rise,1.22-4.872*t);
 };
 for(let j=0;j<span;j++){
  const a=j/span,d=(j+1)/span;
  const y=.05*sin(j*9.341);
  for(let k=0;k<5;k++){
   const t=k/5,p=t+.2;
   face([roof(a,t,y),roof(d,t,y),roof(d,p,.045+y),roof(a,p,.045+y)],shades[(j*3+k)%5]);
   beam(roof(a,t,.085),roof(a,p,.085),.097,.098,'515249');
   if(k===0){
    face([roof(a,0,y),roof(d,0,y),roof(d,0,-.187),roof(a,0,-.187)],'362d2a');
    beam(roof(a,.037,.013),roof(d,.037,.013),.073,.069,'80745a');
   }
  }
  face([roof(a,1,.036),roof(d,1,.036),roof(d,1,-.764),roof(a,1,-.764)],'362c28');
 }
}

function front(b){
 shopFront(b,frame(393.634,0,3.542,.447),12.146,4.347,true);
 // The west reveal meets a cambered landing. Splay its rear wall
 // away from the raised inside shoulder, not just the path centre.
 const bay=frame(380.204,0,4.234,.334);
 const west=(u,h,v)=>bay(u+Math.min(0,v)*.162*u,h,v);
 shopFront(b,west,5.024,3.246,false);
 const {beam,face}=carpentry(b);
 // Raked overhead lintel. The open right leaf shows the uphill floor.
 const gate=frame(389.492,0,5.639,-.184);
 const bar=(x,u,y,z,w,h,c)=>beam(gate(x,y,z),gate(u,y,z),w,h,c);
 bar(-5.049,4.995,3.959,.026,.492,.58,'523524');
 bar(-5.125,5.079,4.315,.134,.674,.152,'987045');
 for(let i=0;i<14;i++){
   const a=(i-7)*.611,lo=2.941-.187*cos(i*2.61);
   if(i===5||i===6||i===7)continue;
   const t=a+.581,skin=i%4===0?'5e5145':'3d514e';
   const peel=(x,y,z)=>gate(x,y,z);
   face([peel(a,3.86,.215),peel(t,3.86,.215),peel(t,lo+.19,.413),
    peel(a+.306,lo,.456),peel(a,lo-.054,.363)],skin);
   bar(a+.034,t-.053,lo+.253,.411,.041,.062,'ab8658');
 }
}

// A shallow tenon sits at the exact transition to the flat boards.
// Following the uphill camber with each slat removes the aqua strip and
// keeps the orientation readable when approached from either district.
function foot(b){
 const {face}=carpentry(b);
 const way=crossings.TintToSpin.silk;
 for(const side of [-1,1]){
  const ridge=[];
  for(let j=0;j<=55;j++){
    const y=-4.27+j*.198;
    let a=y<.656?387.314+.043*(.656-y):387.314+.458*(y-.656);
    let hi=4.72;
    for(let i=0;i<10;i++){
     const q=a+hi*.5*side;
     if(gradeProfile(way,q,y).edge>0)a=q;
     hi*=.5;
    }
    const t=(u,h)=>[a+side*u,gradeProfile(way,a-side*.062,y).floor+h,y];
    ridge.push([t(-.213,.027),t(-.097,.085),t(.061,.093),t(.086,-.091),t(.211,-.846),
      t(.452,-1.71)]);
  }
  for(let j=1;j<ridge.length;j++){
   const m=ridge[j-1],q=ridge[j];
   for(let i=1;i<m.length;i++){
    face([m[i-1],q[i-1],q[i],m[i]],['','775a43',j%5?'b99466':'73543c','453934','3e3737','1d2931'][i]);
   }
  }
 }
 for(let i=0;i<9;i++){
  const x=387.424+i*.646-.184;
  const end=6.596;
  face([[x,.025,end],[x+.632,.025,end],[x+.921,.03,end+.544],[x+.231,.03,end+.544]],
    i%4?'59402e':'7e5434');
 }
}

// No annular marker. Alternating plank lengths, a retaining heel and
// clay scraped by hand describe an inlaid wheel just below the boards.
function kickBed(b){
 const {face}=carpentry(b),place=frame(392.988,0,17.313,.176);
 const radius=3.776;
 for(let i=-7;i<=7;i++){
   const v=t=>Math.max(-.988,Math.min(.988,(i+t)/7.438));
   const row=t=>radius*v(t);
   const reach=t=>radius*sqrt(1-v(t)*v(t));
   const at=(u,v)=>place(u,.029,row(v));
   face([at(-reach(-.49),-.49),at(reach(-.49),-.49),at(reach(.485),.485),at(-reach(.485),.485)],
     ['76523c','7a5a40','75523d','674d3e','634834'][(i+11)%5]);
 }
 const rim=(a,d,h)=>place(d*cos(a),h,d*sin(a));
 for(let i=0;i<54;i++){
   const a=i*PI/27,z=a+PI/27;
   const edge=(r,t,h,c)=>face([rim(a,r,h),rim(z,r,h),rim(z,t,h+.006),rim(a,t,h+.006)],c);
   edge(3.614,3.794,.042,'402f29');
   edge(3.772,4.021,.053,i%9===0?'856440':i%4?'563a2c':'664337');
   if(i%9!==0)edge(3.842,3.929,.068,'714e33');
 }
 for(let j=0;j<11;j++){
  const a=2.37*j,d=.817+.238*j,u=a+.812+.416*sin(11.253*j);
  const p=(i,k)=>{
   const t=i/18,h=t*PI,turn=a+(u-a)*t;
   return rim(turn,d+.218*t+k*.186*sin(h)+.023*cos(13*turn),.041+.001*j);
  };
  for(let k=0;k<18;k++){
   face([p(k,0),p(k,1),p(k+1,1),p(k+1,0)],j%3?'755338':'957250',0,.834+.125*cos(k*.473));
  }
 }
}

function thrownCloth(b){
 const {face}=carpentry(b);
 // Small arcs of slip pass across the floor, in phase with the kick.
 for(let j=0;j<3;j++){
  const a=j*2.711+.831,r=1.193+j*.82;
  const at=(i,k)=>{
   const u=i/18,t=a+u*(.932+j*.613);
   const v=r+.264*u+.088*k*sin(u*PI);
   return [v*cos(t),.065,v*sin(t)];
  };
  for(let i=0;i<18;i++)
   face([at(i,0),at(i,1),at(i+1,1),at(i+1,0)],j?'78513a':'916946');
 }
}

export function mountThrowingLoft(make){
 const pocket=mountPocket(make);
 make('ThrowingLights',front);
 make('DyeSill',foot,false);
 make('WheelSocket',kickBed,false);
 const slip=make('WheelWash',thrownCloth,false);
 slip.position.set(392.988,0,17.313);
 return (s,t,still,f)=>{
  const open=pocket(s,f?.reduced);
  const level=s.id==='Spin'&&s.fight;
  slip.rotation.y=still?0:.219*t+.067*sin(1.861*t);
  slip.visible=!level;
  if(abs(s.p.x-394)>21||abs(s.p.y-10)>21)return [];
  const windows=[{x:400.79,y:7.513,z:2.567,w:1.66},{x:395.733,y:5.91,z:1.358,w:1.14}];
  if(open)windows.push({x:400.208,y:13.973,z:.439,w:.87});
  return windows;
 };
}
