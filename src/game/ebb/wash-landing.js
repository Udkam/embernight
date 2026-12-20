import {Group} from '../../vendor/three.min.js';
import {carpentry,frame,stain} from './festival-joinery.js';
import {islands} from './delta.js';
import {brief,whiteMargin} from './ferry.js';
import {washPaint,setPiece} from './wash-soak.js';
const {abs,sin,cos}=Math;

// The loaded edges of each stroke end exactly at the two crossing tests.
// A broken, tapering capillary stroke trails along the direction of writing.
export function whiteLeaves(b,half){
 const {face}=carpentry(b);
 for(const [index,[center,z]] of brief[0].entries()){
   const h=[.027,-.002,.038][index];
   const width=half-.056;
   for(let j=0;j<18;j++){
     const paper=(i,s)=>{
       const x=(i/9-1)*width;
       const fray=.074*sin(.8*i+index)+.047*sin(9*i+1.4*s);
       return [x,h,-z+s*(.781+fray)+x*(.014-index*.013)];
     };
     face([paper(j,-1),paper(j+1,-1),paper(j+1,1),paper(j,1)],'d7c28b',0,.95+.047*cos(j*.51));
   }
   for(const side of [-1,1]){
     const edge=center+whiteMargin*side;
     const point=(u,d,lift)=>{
       const p=abs(width-side*edge)*u;
       const wet=.146*sin(p*1.83+.68*index)+.062*sin(p*3.45);
       const sw=.341+.122*sin(index+p*2.1)+.046*sin(p*8.71);
       return [edge+side*p,h+lift,-z+wet+sw*d];
     };
     const n=side*edge>0?6:19;
     for(let i=0;i<n;i++){
       const a=i/n,c=(i+1)/n;
       const wash=(d,e,l,tint)=>face([point(a,d,l),point(c,d,l),point(c,e,l),point(a,e,l)],tint);
       wash(-1.27,1.17,.004,'8d7853');
       wash(-.95,.86,.008,'27322e');
       wash(-.77,-.33,.011,'1a2222');
       if(i%6!==2)wash(-.19,-.094,.014,'646144');
       if(i%5>1)wash(.94,1.109,.008,'333128');
     }
     // A tiny nick at the transverse test line also works with no overlay.
     face([[edge,h+.016,-z],[edge+.136*side,h+.016,-z-.124],[edge+.176*side,h+.016,-z+.118]],'ffe7a7');
   }
 }
}
// The first pages were caught by their top stitches when the rack fell.
// The rail pitches east; the heavy lower half has already parted in water.
function tornRegister(b){
 const {beam,cord,face}=carpentry(b);
 const peg=u=>[-6.69+3.48*u,3.671-.96*u,-19.907+.72*u];
 beam([-6.96,-1.87,-18.45],peg(.079),.216,.23,'4d3825');
 beam([-4.23,-1.49,-18.64],peg(.847),.23,.17,'5b4129');
 beam(peg(-.06),peg(1.043),.23,.21,'7e5d38');
 beam([-6.58,-.71,-18.42],[-4.25,1.89,-19.68],.153,.21,'483825');
 cord(peg(.967),[-2.911,-.07,-16.31],.278,.051,'9d754b');
 cord(peg(.12),[-7.4,-1.23,-18.77],.45,.06,'392821');
 for(const [i,[a,d,extent]] of [[.048,.458,1.032],[.495,.629,.472],[.681,.954,.964]].entries()){
   const at=(u,v,decal=0)=>{
     const top=peg(a+u*(d-a));
     const span=v*extent;
     const tear=v**4*(.221*sin(21.4*u)+.111*cos(12*u));
     return [top[0]-.171*span-.13*sin(span*7.7),top[1]-.249-span*4.32+tear,
       top[2]+.049+.336*span+.162*sin(span*7.32)+.098*sin(u*7.61+v*3.67)+decal];
   };
   for(const u of [.136,.874])cord(peg(a+u*(d-a)),at(u,.019),.051,.038,'50372a',3);
   for(let k=0;k<9;k++){
     const t=k/9,v=(k+1)/9;
     for(let j=0;j<9;j++){
       if((j>6||i===1&&j>4)&&((k+5*i)%6===3))continue;
       const x=j/9,y=(j+1)/9;
       face([at(t,x),at(v,x),at(v,y),at(t,y)],j<5||i===1?'f0cf8d':j===5?'b68b51':'917454',0,.926+.066*sin(j+k));
     }
   }
   for(let j=0;j<(i===1?1:3);j++){
     const center=.822-.306*j;
     for(let k=0;k<7;k++){
       const t=.09+.073*k;
       if((i+13*j+2*k)%5===1)continue;
       const u=center+.012*sin(6.2*k);
       beam(at(u,t,.033),at(u-.023,t+.053,.033),.067,.021,'51432d');
       if(i!==1)beam(at(u-.078,t+.023,.037),at(u+.063,t+.011,.037),.033,.019,'46341f');
     }
   }
 }
}
export function mountWhiteTrace(link,batch,light){
 const group=new Group(),b=batch(),{beam,cord,face}=carpentry(b),w=link.width/2;
 group.name='FallenDrier';group.position.x=islands.Sounding.x;
 // The pointed stone threshold of the tidal quay overlaps the drowned frame.
 // Its low edge is exactly one 4 cm step down to timber.
 for(const side of [-1,1]){
   const start=(x,y,z)=>[x,y,-14+.4108495*abs(x)+z];
   face([start(0,.006,.22),start(w*side,.006,.22),start(w*side,-.023,-.32),start(0,-.023,-.32)],'837e6c');
   beam([side*(w-.154),-.314,-12.66],[side*(w-.154),-.314,-21.04],.334,.526,'544030');
   beam([side*(w-.28),-.851,-12.87],[side*(w-.25),-.411,-20.66],.173,.269,'382c21');
   for(let j=0;j<3;j++){
     const z=-13.44-j*3.18;
     cord([side*(w-.13),-.396,z],[side*(w-.16),-.196,z-2.77],.447,.067,'9c8358',5);
   }
 }
 for(let i=0;i<12;i++){
   const plank=(j,d)=>{
     const z=12.59+j*.712+d*(.013*sin(16*j)+.026*cos(j*.829));
     return [d*w,-.023,-z];
   };
   const a=plank(i,-1),p=plank(i,1),q=plank(i+1,1),r=plank(i+1,-1);
   q[2]+=.014;r[2]+=.014;
   face([a,p,q,r],['8c6948','7b5b43','725945','796048','886648'][i%5]);
   for(const [l,k] of [[a,p],[p,q],[r,a]]){
     const drop=([x,y,z])=>[x,y-.149,z];
     face([l,k,drop(k),drop(l)],'4d3929');
   }
   if(i%3===1)beam([-3.13,-.326,-12.77-i*.712],[3.12,-.326,-12.77-i*.712],.174,.23,'64503a');
 }
 b.cap([[-w,-12.36],[w,-12.36],[w,-21.24],[-w,-21.24]],-.182,stain('282722'));
 // A ledger washed up on the fallen south end, just outside the old footing.
 for(const x of [-6.8,-4.34])beam([x,-1.86,-18.52],[x+.08,-.198,-20.7],.24,.314,'433426');
 beam([-7.34,-.746,-18.67],[-2.8,-.437,-18.81],.297,.247,'5e4932');
 beam([-7.2,-.387,-20.11],[-2.5,-.521,-19.97],.268,.219,'453626');
 tornRegister(b);
 const weave=frame(4.64,-.74,-19.161,.19);
 for(const z of [-.71,.694])beam(weave(-1.97,-.012,z),weave(2.03,-.247,z),.157,.172,'6a5033');
 for(let i=0;i<6;i++){
   const x=-1.41+i*.5;
   beam(weave(x,-.026*x+.052,-.84),weave(x-.116,-.063*x-.118,.831),.28,.134,'806848');
 }
 cord(weave(.11,.03,-.68),[2.917,-.13,-18.87],.31,.043,'968363',7);
 for(const x of [-1.42,-.471,.315,1.061]){
   const tilt=.087*cos(4*x);
   const turn=(u,v,h=0)=>weave(u+x,.25+u*.294-v*.563+h,v-u*tilt);
   beam(turn(-.017,-.819),turn(-.047,.987),.063,.065,'463124');
   face([turn(0,-.612,.037),turn(.576,-.652,.037),turn(.54,.334),turn(-.019,.31)],'b7935e');
   face([turn(-.019,.31),turn(.54,.334),turn(.409,.911,-.14),turn(-.03,.791,.03)],'836448');
 }
 whiteLeaves(b,w);
 setPiece(group,b,washPaint(light),'WhitePassages');
 return group;
}
