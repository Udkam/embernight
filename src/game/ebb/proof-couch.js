import {carpentry,frame,interp,stain} from './festival-joinery.js';
const {sin,cos,max,min,hypot}=Math;
// The reel is carried between two triangular timber cheeks under the
// sloping axis. Its left bearing stops short of both northbound walks.
export function roller(b){
 const {face,beam,lathe,cord}=carpentry(b);
 const at=(x,h,v)=>[x-v*.113,h,-15.514+.113*x+v];
 const shaft=(u,h,v)=>at(h,3.788+v,u);
 lathe(shaft,[[-1.521,.269],[-1.37,.301,'5f4633'],[-.531,.327,'805439'],[-.432,.752,'583c2b'],
    [9.303,.763,'796249'],[9.476,.441,'6c4532'],[10.741,.346,'543827'],[11.291,.361,'876142']],18);
 for(const side of [-1,1]){
   const x=side<0?-.964:10.092,d=side<0?-.467:9.421;
   const socket=(u,h,v)=>at(d+h*side,3.788+v,u);
   lathe(socket,[[-.109,.834],[.019,.939,'bd9560'],[.12,.941,'7d5d3b'],[.16,.808,'b58a5b'],[.21,.717,'75573c']],22);
   const p=(u,y,z)=>at(x+side*u,y,z);
   for(const n of [-1,1]){
     beam(p(0,-1.621,n*2.431),p(0,3.786,n*.172),.611,.57,'67422c');
     beam(p(.052,.581,n*1.593),p(.31,.597,n*3.029),.591,.311,'433128');
   }
   beam(p(-.022,.066,-3.273),p(-.022,.066,2.923),.899,.514,'48372c');
   beam(p(0,2.374,-1.071),p(0,2.374,1.084),.663,.332,'8b5438');
   beam(p(.041,3.316,-.896),p(.041,3.316,.892),.81,.34,'b07b45');
   for(const z of [-.636,.676])beam(p(.044,3.337,z),p(.044,4.195,z),.726,.294,'564233');
   cord(p(.379,2.313,-.127),p(.375,3.351,.469),-.142,.094,'ae8253',4);
 }
 // Off-centre hand crank and its linked treadle; the square teeth of
 // the pressure block work on the same bed, never on an extra podium.
 const axle=frame(10.994,3.786,-14.278,.113);
 beam(axle(0,.047,.068),axle(.213,-1.298,1.276),.189,.277,'75503b');
 beam(axle(.187,-1.263,1.262),axle(1.228,-1.263,1.262),.197,.217,'ad7749');
 beam(axle(.243,-1.284,1.277),axle(.371,-3.604,2.325),.086,.162,'483830');
 for(const u of [-1.421,1.671])beam(at(-.933,-.112,u),at(10.21,-.112,u),.612,.589,'49342a');
 // A splice hangs behind the unrolled stock, dark from a second soaking.
 for(let i=0;i<12;i++){
   const x=i*.893-.748,offset=sin(i*5.32)*.148;
   const q=(u,v,h)=>at(x+u,h,-2.38+v);
   face([q(0,0,-.012),q(.88,0,-.012),q(.88,5.036+offset,-.027),q(0,5.034+offset,-.027)],'594339');
   face([q(0,0,-1.764),q(0,0,-.012),q(.88,0,-.016),q(.88,0,-1.734)],'44352b');
 }
 // A perforated pulp cradle dips into the return gutter. The treadle
 // rocks its near edge and the far edge is still under water.
 const screen=frame(12.56,-.484,-12.819,.146);
 const slat=(x,z,h=0)=>screen(x,h-.287*x-.094*z,z);
 for(const x of [-1.714,1.674]){
   beam(slat(x,-1.868),slat(x,1.832),.241,.317,'704730');
   beam(slat(x,-1.727,-1.71),slat(x,-1.727,.21),.241,.219,'4a3931');
 }
 for(const z of [-1.834,1.731])beam(slat(-1.812,z),slat(1.822,z),.193,.19,'80573b');
 for(let i=0;i<14;i++){
   const z=-1.74+i*.244;
   face([slat(-1.613,z,.09),slat(1.597,z,.09),slat(1.597,z+.217,.092),slat(-1.613,z+.217,.092)],i%3?'8b704d':'67563e');
   const low=1.392+.232*sin(i*5.844);
   const rag=(t,u)=>slat(t,z+u*.249,.166+.026*sin(3.2*i+t));
   face([rag(-low,0),rag(-low+.097,1),rag(1.217,1),rag(1.167+.103*sin(i),0)],'b29d71');
 }
 beam(axle(.371,-3.604,2.325),slat(-1.671,1.651,.186),.17,.166,'926443');
 beam(slat(-1.714,-.48,.213),slat(-.537,-.073,.216),.208,.197,'a68152');
 for(let k=0;k<3;k++){
   const s=frame(11.5+k*2.031,0,-10.216-.049*k,.068*k);
   faceStone(b,1.092,.978,-.169-.163*k,1.692,s,'756148','523a2c');
 }
}
// An old beater and a stone on top of a pile of blotting felt share
// the two real collision discs. Their bases do not enlarge the discs.
export function weights(b,o){
 const {face,beam,lathe}=carpentry(b);
 for(const [x,z,r] of o.props){
   const p=frame(x,.036,z,x<0?.314:-.267);
   if(x<0){
     lathe(p,[[0,r*.91],[.18,r*.993,'51443c'],[.32,r*.927,'746459'],[.362,r*.824,'847a68'],[.389,r*.611,'413533']],10);
     for(let i=0;i<5;i++){
       const u=-.314+i*.149;
       beam(p(u-.02,.409,-.191+.044*sin(i)),p(u+.052,.414,.203),.141,.061,'c4a875');
     }
     beam(p(-.366,.597,.149),p(.269,.557,.014),.307,.313,'49392f');
     beam(p(-.04,.58,.078),p(-.149,1.093,-.565),.104,.127,'926442');
     // The stamp slid across the wet sheet. Its ink has not dried yet.
     for(let k=0;k<3;k++){
       const path=(u,v)=>p(-.513+u,.003,.146+v);
       const d=.048+.034*sin(8.581*k);
       face([path(.14,k*.161),path(1.33,k*.159-.058),path(1.226,k*.155+d),path(.147,k*.161+d)],'675037');
     }
   }else{
     for(let k=0;k<6;k++){
       const h=.074+k*.072,r=.527+.031*cos(k*13.97),v=.084*sin(k*4.876);
       beam(p(-r+v,h,0),p(r+v,h,0),.897,.074,k%2?'ae916e':'8b6d50');
     }
     const stone=(u,h,v)=>p(u,.485+h,v);
     lathe(stone,[[0,.509],[.255,.617,'595149'],[.443,.428,'776d5e'],[.451,.253,'635547']],8,.311);
     beam(p(-.381,.937,-.064),p(.344,.947,-.121),.23,.147,'524239');
   }
 }
}
function faceStone(b,w,z,h,depth,at,top,wet){
 const {face}=carpentry(b);
 const corners=[[-w+.117,-z],[-w,-z+.167],[-w,z-.173],[-w+.253,z],[w-.112,z],[w,z-.272],[w,-z+.147],[w-.154,-z]];
 const p=corners.map(([x,y])=>at(x,h,y)),q=corners.map(([x,y])=>at(x*.938,h+.061,y*.938));
 for(let i=0;i<p.length;i++){
   const j=(i+1)%p.length;
   face([p[i],q[i],q[j],p[j]],top,0,.876);
   const bottom=([x,y,z])=>[x,y-depth,z];
   face([p[i],bottom(p[i]),bottom(p[j]),p[j]],wet);
 }
 face(q,top);
}
function apron(b){
 const {beam,face}=carpentry(b);
 // The broad stones straddle the mouth of the southern walk. Leave
 // the surveyed centre open. Each side holds a separate strip of felt.
 for(const s of [-1,1]){
   const p=(x,h,z)=>[x*s+.076*z,h,10.581+z+.026*x*s];
   const m=s<0?8:6;
   for(let i=0;i<m;i++){
     const x=3.326+1.241*i,d=.58+.684*sin(i*2.744+s);
     const reach=.548+.243*sin(i*3.841);
     faceStone(b,.628,.983+reach,-.148-.036*i,1.731,(u,h,v)=>p(x+u,h,.33+d*.26+v),'796551','504239');
   }
   for(const i of [0,1]){
     const x=2.714+i*.43;
     beam(p(x,-.119,-.44),p(x+.172,-.135,2.391),.437,.328,'573b2e');
     beam(p(x-.141,-.761,2.233),p(x+.159,-.173,2.233),.272,.36,'704b36');
   }
   // A scalloped outer lip folded under its own weight. The wettest
   // part turns back at water level instead of pointing to another road.
   const run=(u,t)=>{
     const x=s<0?5.961+4.892*u:4.181+4.611*u;
     const reach=.63*sin(u*4.883)+.196*sin(21.16*u)+.128*cos(u*54.71);
     return p(x-.627*t,-.277-.916*t*t+.074*t*reach,1.092+(.96+reach*.394)*t);
   };
   for(let i=0;i<21;i++){
     const a=i/21,z=(i+1)/21;
     for(let k=0;k<6;k++){
       const t=k/6,r=(k+1)/6;
       face([run(a,t),run(z,t),run(z,r),run(a,r)],s<0?'a68e6c':'887251',0,1-.217*t);
     }
   }
 }
}
export function couchBed(b,o){
 const {face}=carpentry(b);
 b.cap(o.edge,-.016,stain('665146'));
 // Finger-jointed boards flanking the central sheet stop at the real
 // irregular shore. The shaded cut faces descend beyond the tide line.
 let n=0;
 for(const [i,a] of o.edge.entries()){
   const z=o.edge[(i+1)%o.edge.length],m=Math.ceil(hypot(a[0]-z[0],a[1]-z[1])/.749);
   for(let k=0;k<m;k++){
     const r=interp(a,z,k/m),q=interp(a,z,(k+1)/m);
     const edge=([x,z])=>{
       const grain=.611*x+.963*z,chip=.129*sin(grain*5.831)+.081*cos(grain*2.831);
       const pt=(v,h)=>[x*(1.+v),h,z*(1.+v)];
       return [pt(-.016,.001),pt(.009,-.077),pt(.031,-.39+chip*.44),
          pt(.063+chip*.19,-.67+chip*.47),pt(.133+.127*chip,-.98+.068*chip),pt(.192,-1.94)];
     };
     const l=edge(r),h=edge(q);
     for(let j=0;j<l.length-1;j++){
       face([l[j],h[j],h[j+1],l[j+1]],['796349','614739','504137','55433c','473c33'][j],0,.91+.103*sin(n+j));
     }
     n++;
   }
 }
 // Ochre planks are long enough to support the fully wet sheet. Lapped
 // ends disappear beneath it, avoiding a regular grid of tiled squares.
 for(let j=0;j<22;j++){
   const h=-9.741+j*.904;
   const ends=[];
   for(const [i,a] of o.edge.entries()){
     const z=o.edge[(i+1)%o.edge.length];
     if(h>=min(a[1],z[1])&&h<max(a[1],z[1]))ends.push(a[0]+(z[0]-a[0])*(h-a[1])/(z[1]-a[1]));
   }
   const lim=ends.sort((a,z)=>a-z);
   if(lim.length!==2)continue;
   const x1=lim[0]+.239,x2=lim[1]-.236,w=.437;
   const mark=(x,z)=>[x,-.006,z];
   face([mark(x1,h-w),mark(x2,h-w),mark(x2,h+w),mark(x1,h+w)],j%4?'775842':'836046',0,.953+.08*sin(4.361*j));
 }
 apron(b);
}
