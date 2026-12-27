import {carpentry,frame,interp} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';

const {sin,cos,hypot,min,max,PI}=Math;
const clip=x=>max(0,min(1,x));

// Worn cuts flank the drain. The broad upper shoulder blends down to
// the wet edge over a few centimetres, keeping the whole floor playable.
export function washLips(b){
 const {face}=carpentry(b);
 const worn=(from,to,cross)=>{
  const steps=Math.ceil((to-from)*2.914);
  let last;
  for(let j=0;j<=steps;j++){
   const t=from+(to-from)*j/steps;
   const k=clip(min(t-from,to-t)*1.79);
   const tooth=.56+.217*sin(t*3.671)+.224*cos(t*6.117);
   const at=(d,h)=>{
    const [x,y]=cross(t,d+.056*cos(t*2.38));
    return [x,.001+h*k,y];
   };
   const row=[at(-.039,-.015),at(.053,.019),at(.124+.09*tooth,.037+.028*tooth),
    at(.298+.173*tooth,.024),at(.533+.247*tooth,-.013)];
   if(j)for(let k=0;k<4;k++)face([last[k],row[k],row[k+1],last[k+1]],'684d3a');
   last=row;
  }
 };
 for(const side of [-1,1]){
  worn(-10.438,side>0?-1.731:-.826,(y,k)=>[
   1.012+.297*y-.677*sin(y*.527)+side*(1.32-.627*sin(.713*y)+k),y]);
  worn(side>0?-3.415:2.772,side>0?5.763:5.739,(x,k)=>[
   x,-.372*x-.379-.189*sin(.947*x)+side*(.406+.229*cos(.681*x)+.512*Math.exp(-.74*Math.abs(x-3.55))+k)]);
 }
}

// A crib of bent lengths of timber retains the collapsed southern shoulder.
// The smooth north cut is continuous with the real, lowered nursery path.
export function riverWall(o,b,openSouth=false){
 const {face,beam}=carpentry(b),rows=[];
 for(const [i,p]of o.edge.entries()){
  const q=o.edge[(i+1)%o.edge.length],n=Math.ceil(hypot(p[0]-q[0],p[1]-q[1])/.378);
  for(let j=0;j<n;j++){
   const [x,y]=interp(p,q,j/n),m=hypot(x,y),dx=x/m,dy=y/m,u=rows.length;
   const ripple=.43+.263*cos(u*.416)+.228*sin(u*.164)+.165*cos(u*1.37);
   const low=clip((y-3.28)*.325),upper=clip((-y-7)*.31);
   const width=.53+1.203*ripple+low*(3.163+1.927*sin(x*.493))+upper*.794;
   const toe=(d,h)=>[x+dx*d,h,y+dy*d];
   const row=[toe(-.222,-.056),toe(.081,-.039),toe(.296,-.263+.446*low*ripple),
    toe(.385+width*.246,-.446+low*.337),toe(.62*width+.223,-.723+.53*low*ripple),
    toe(.82*width+.358,water+.286*ripple+.165*low),toe(width*1.237+.447,water-.047),
    toe(width*1.491+.493,water-.396)];
   // Only the spring outlet has a second, eroded channel. Tuck the old
   // toe beneath that cut while retaining the exact island edge.
   if(openSouth&&y>9.7)for(let k=2;k<=5;k++){
    const p=row[k],weight=clip(min(p[0]+3.99,1.88-p[0])*1.32);
    p[1]-=weight*(k===2?.29:.8);
   }
   rows.push(row);
   if(low>.68&&u%6!==2&&!(openSouth&&x> -5.33)){
    const k=row[4],t=ripple+.623;
    for(let c=0;c<7;c++){
     const base=[k[0]+.031*c,k[1]-.045,k[2]+c*.057];
     const h=t*(.262+.245*sin(c*4.14+u));
     const mid=[base[0]+.036*c,k[1]+h*.682,base[2]+.094*c];
     const tip=[mid[0]+.147*cos(u+c),k[1]+h,mid[2]+.197];
     face([base,mid,tip,[mid[0]-.137,mid[1]-.074,mid[2]-.046]],c%3?'576544':'837440');
    }
   }
  }
 }
 rows.forEach((p,i)=>{
  const q=rows[(i+1)%rows.length];
  for(const [j,c]of ['4c4136','463e34','524230','40372d','444131','2c3833','25313a'].entries())
   face([p[j],q[j],q[j+1],p[j+1]],c,0,.85+.145*sin(i*.707+1.41*j));
  if(p[0][2]<5.74||sin(i*.221)>.62||openSouth&&p[0][0]> -5.33)return;
  const w=interp(p[2],p[3],.46),z=interp(q[2],q[3],.46);
  beam(w,z,.239,.171,'423329');
 });
}

function washboard(b,at,w,h,d,tone,n){
 const {face,beam}=carpentry(b);
 const slot=(s,z,k=0)=>at(s,h+k,z);
 face([slot(-w,-d,-.098),slot(w,-d,-.098),slot(w,d,-.098),slot(-w,d,-.098)],'221d1d');
 for(let i=0;i<n;i++){
  const a=2*w*((i+.5)/n-.5);
  beam(slot(a,-d),slot(a,d),1.345*w/n,.069,tone);
 }
 for(const s of [-1,1])beam(slot(-w,d*s,.038),slot(w,d*s,.038),.114,.134,'604025');
}

export function bankSeats(o,b){
 const {face,beam,lathe}=carpentry(b);
 for(const [x,y,r]of o.props){
  const west=x<0,at=frame(x,0,y,west?.42:-.137);
  lathe(at,[[-.193,r],[.066,.994*r,['4f483b','6b5f49','72634b']],
   [.216,r*.829,'75684e']],9);
  if(west){
   // A splintered tongue brings the rain run down to the submerged hatch.
   const end=frame(x,.26,y,.416);
   for(const a of [-1,1])beam(end(.389*a,.03,-.495),end(.389*a,.129,.487),.157,.227,'463723');
   washboard(b,end,.446,.19,.487,'837043',9);
   const barrel=(s,t,h=0)=>end(s,.469-.18*t+h,t);
   for(let i=0;i<7;i++){
    const row=(a,t)=>barrel(.268*sin(a),t,.274*(1.-cos(a)));
    const low=-1.591+i*.445,high=low+.445;
    face([row(low,-.564),row(high,-.564),row(high,.613),row(low,.613)],i<2||i>4?'956c33':'506464');
   }
   for(const t of [-.36,.363])beam(barrel(-.285,t,.114),barrel(.284,t,.114),.047,.043,'ceb474');
   // The throat pinches in as it falls, then fans over the stone shoe.
   const water=(a,t)=>end(a*(.151-.068*sin(PI*t)),.394-.173*t-.454*t*t,.608+.278*t);
   for(let j=0;j<5;j++){
    const t=j/5,q=(j+1)/5;
    for(const [l,r,c]of [[-1,-.67,'597773'],[-.67,.421,'497275'],[.421,.78,'85a893'],[.78,1,'608b85']])
     face([water(l,t),water(r,t),water(r,q),water(l,q)],c,.041,.849+.171*t);
   }
   continue;
  }
  // A spreading shoe carries a single outward-canted bamboo mast. Only
  // the space of the actual old contact is occupied at player height.
  for(const s of [-1,1]){
   beam(at(-.426,.313,.297*s),at(.439,.313,.297*s),.268,.241,'715132');
   beam(at(.379,.34,.216*s),at(.122,1.182,.047*s),.143,.152,'9a743c');
  }
  beam(at(.056,.216,0),[7.338,3.563,-5.391],.228,.247,'634125');
  for(const h of [.672,.781,1.834,2.112]){
   const t=h/3.563;
   lathe(frame(x+.338*t,h,y-.391*t),[[0,.213],[.073,.213,'af874c']],8);
  }
 }
}

// Low drying mat partly washed over. No cover or new barrier on the return.
export function drownedMat(b){
 const {face,beam}=carpentry(b);
 const slope=frame(-2.764,-.164,13.469,-.106);
 const at=(x,h,z)=>slope(x,h-.323*z-.058*sin(x*.472),z);
 washboard(b,at,3.16,-.048,1.309,'755032',24);
 for(const s of [-1,1])beam(at(3.09*s,.044,-1.18),at(3.09*s,.044,1.21),.156,.138,'402c23');
 for(const [x,y,w,a]of [[-1.803,.217,.792,-.247],[.261,.35,1.026,.214],[1.416,.782,.872,-.184]]){
  const f=(u,v,h=0)=>at(x+w*(cos(a)*u-sin(a)*v),.063+h,y+w*(sin(a)*u+cos(a)*v));
  const strips=6;
  for(let i=0;i<strips;i++){
   const l=i/strips-.5,r=(i+1)/strips-.5;
   const side=(u,v)=>f(u,v,.064*cos(u*4.731)+.024*sin(u*16));
   face([side(l,-.551),side(r,-.551),side(r,.551),side(l,.551)],i%3===0?'988264':'ac9f7d');
   const k=-.051+.043*cos(8*l);
   face([side(l,k),side(r,k),side(r,k+.076),side(l,k+.076)].map(([x,h,y])=>[x,h+.008,y]),'52473c');
  }
 }
}
