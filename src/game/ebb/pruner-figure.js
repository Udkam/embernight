import {BufferGeometry,BufferAttribute,Vector3} from '../../vendor/three.min.js';
import {carving,curve,gold,pathAlong,tau} from './pruner-carving.js';

const {sin,cos,PI,min,max,abs}=Math;
const silk=[0x86674f,0xcdb89a,0xeedcc4,0xfff9ed,0xd6bf9e,0xfffbed,0xf7ebd2,0xd6b78d];
const hair=[0xab8968,0xcfbaa0,0xe8d9c1,0xffedd0,0xdac2a3,0xe9dbc2];
const ash=[0x78676a,0x9e8d88,0xb4a49a,0xd6cab5,0xc6b8a9,0xcab9a5,0xa69389,0x9c8780];
const dusk=[0x494857,0x635c64,0x827578,0x988582,0x766c77,0x625b67];
const brass=[0x59382e,0xb47848,0xe8bc74,0xd6b173,0x845233,0x684230];
const lacquer=[0x0b2626,0x12423a,0x153932,0x0b3029,0x1e4f44];
const indigo=[0x12202b,0x243744,0x203748,0x1a2a38,0x132539];
const leather=[0x0c191c,0x17262a,0x192f2f,0x18282a,0x0e2122,0x1c312e];
const rootBark=[0x482019,0x7e4321,0x99532f,0x4c311f,0xa25b32];
const clamp=n=>min(1,max(0,n));

// Broad, flattened locks. The last two coordinates are the width and
// depth of a lock. A slight turn exposes its shaded underside at the tip.
function tress(b,path,guide,twist,dark=false,columns=12,spring=false){
 const line=curve(path,3),axis=new Vector3(),edge=new Vector3(...guide),normal=new Vector3();
 const pigment=spring?(dark?dusk:ash):(dark?hair:silk);
 b.fabric(line.length-1,columns,(t,u,i,j)=>{
  const [x,y,z,w,d]=line[i];
  if(!j){
   const prev=line[max(0,i-1)],next=line[min(line.length-1,i+1)];
   axis.set(next[0]-prev[0],next[1]-prev[1],next[2]-prev[2]).normalize();
   normal.crossVectors(axis,edge).normalize();
   edge.crossVectors(normal,axis).normalize();
  }
  const a=tau*u+twist*(t-.26)+.137*sin(5*t);
  const wave=.074*sin(5*tau*u+.433*sin(4*t));
  const l=max(.0006,w)*cos(a),h=max(.0005,d)*(1+wave)*sin(a);
  const light=.64+.29*sin(PI*t)+.22*t+wave;
  return [x+l*edge.x+h*normal.x,y+l*edge.y+h*normal.y,z+l*edge.z+h*normal.z,
   pigment[j%pigment.length],light,.5,dark?.026:.065];
 },true);
}

function coiffure(b,spring){
 const lock=(path,guide,twist,dark,columns)=>tress(b,path,guide,twist,dark,columns,spring);
 // The part starts over the left brow. Locks cross the crown at
 // different heights, converging on the copper pin behind the right ear.
 for(let i=0;i<10;i++){
  const k=i/4.5-1,w=.031-.006*k*k+.006*sin(3.79*i);
  const h=.182+.012*sin(i*1.91)-.084*k*k;
  lock([[.117*k,.012+.042*k*k,.119-.061*k*k,.012,.009],
   [.112*k-.01,.06+.029*k,.141-.062*k*k,w*.721,.013],
   [.122*k+.012,.135-.029*k*k+.016*k,.104-.05*k*k,w,.019],
   [.116*k+.054,h,.027-.034*k,w*1.19,.021],
   [.096*k+.068,h-.015,-.061-.02*k,w*1.05,.019],
   [.053*k+.071,.115-.05*k*k,-.136-.016*k,w*.932,.017],
   [.027*k+.078,.114+.011*k,-.18,.009,.01]],
  [1,0,0],k*.37-.55,i===1||i===5||i===8,10);
 }
 // Loose, slender wisps cross the part, breaking up its scalloped edge.
 lock([[-.103,.053,.079,.003,.002],[-.116,.101,.091,.013,.008],[-.062,.158,.069,.019,.009],
  [.026,.206,.014,.015,.008],[.099,.189,-.054,.008,.003],[.145,.172,-.082,.001,.001]],
 [0,1,0],-.41);
 lock([[-.043,.036,.137,.003,.003],[-.026,.091,.148,.008,.004],[.034,.149,.112,.011,.004],
  [.09,.185,.052,.009,.006],[.153,.163,-.044,.004,.003],[.188,.14,-.105,.001,.001]],
 [0,1,0],.51);
 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   const z=.019-i*.031,x=s*(.135+.009*sin(4*i));
   lock([[s*.104,.112-.031*i,z,.023,.009],[x,.082-.012*i,z+.014,.037,.018],
    [s*.141,.03-.029*i,z-.041,.04,.018],[s*.131,.005-.029*i,z-.101,.036,.022],
    [s*.096,.027-.034*i,-.135+.012*i,.032,.018],[s*.039,.065-.048*i,-.146,.004,.002]],
   [0,0,1],.44*s,i===2,10);
  }
 }
 // Gather the hair at the nape into the pin under the loose ends.
 for(let i=-3;i<=3;i++){
  const s=i/3;
  lock([[s*.064,-.119,-.036,.012,.008],[s*.11,-.066,-.116+.047*s*s,.028,.019],
   [s*.116,-.002,-.166+.052*s*s,.036,.021],[s*.09+.018,.053,-.18+.029*s*s,.034,.024],
   [.061+s*.052,.088,-.177+.019*s,.017,.013],[.088+s*.017,.111,-.166,.006,.003]],
  [1,0,0],.53*s-.47,i%3===0,10);
 }
 // A second set of wind-blown ends opens into negative space, so the
 // curl can be read both from the side and down the camera axis.
 const root=[.066,.102,-.152,.019,.021];
 const locks=[
  [root,[.123,.154,-.212,.027,.026],[.201,.17,-.262,.033,.027],[.294,.131,-.279,.025,.018],
   [.359,.163,-.247,.012,.011],[.376,.211,-.231,.001,.001]],
  [root,[.128,.13,-.204,.036,.031],[.183,.078,-.247,.033,.027],[.252,.061,-.29,.029,.019],
   [.322,.088,-.304,.019,.013],[.357,.141,-.317,.001,.001]],
  [root,[.131,.094,-.236,.025,.026],[.193,.062,-.314,.029,.021],[.248,.072,-.377,.021,.018],
   [.294,.123,-.397,.009,.007],[.283,.173,-.389,.001,.001]],
  [root,[.123,.066,-.188,.023,.023],[.186,.023,-.205,.023,.018],[.26,.009,-.222,.019,.011],
   [.293,.022,-.218,.009,.007],[.321,.039,-.187,.001,.001]],
  [root,[.156,.15,-.207,.012,.011],[.246,.187,-.226,.011,.008],
   [.31,.201,-.209,.006,.005],[.337,.241,-.162,.001,.001]],
 ];
 locks.forEach((path,i)=>lock(path,[0,1,0],.61-.37*i,i===2,12));
 b.stem([[.071,.118,-.165,.041],[.09,.119,-.179,.051],[.108,.12,-.191,.045]],gold,11,.33);
}

// The bridge and the lower cheek stand proud of the fringe. Carve
// the socket and its narrow pupil into the same curved mask surface
// so both remain legible when the camera looks past the forehead.
function springMask(b,s){
 function enamel(t,v,raise=0){
  const low=-.165+.107*t**1.41+.09*t**6;
  const high=.092+.014*t+.093*t**3;
  const z=.235-.125*t*t-.058*v+.022*sin(PI*v)*sin(PI*t);
  return [s*(.193*t-.006*t**5),low+(high-low)*v,z+raise];
 }
 b.fabric(14,9,(t,u,i,j)=>{
  const colour=j===9?0xb38c5f:i===14||j<2?0x779187:i===0?0xccad73:0xd4e2ce;
  const tint=.666+.286*u+.078*sin(PI*t)-.078*t**3;
  return [...enamel(t,u),colour,tint,.37];
 });
 b.stem(pathAlong(13,t=>[...enamel(t,1),.008-.003*t]),brass,5,.35);
 b.stem(pathAlong(12,t=>[...enamel(t,0),.006]),lacquer,5);
 const orbit=t=>.466-.069*sin(PI*t)+.104*t;
 for(let eye=0;eye<2;eye++){
  b.fabric(10,6,(t,u)=>{
   const x=eye?.224+.399*t:.115+.685*t;
   const v=orbit(x)+(u-.5)*(.008+(eye?.11:.321)*sin(t*PI)**.71);
   const pigment=eye?(t<.61?0xd7bc77:0x867044):0x0d2227;
   return [...enamel(x,v,eye?.018:.009),pigment,.95,.33,eye?.426:0];
  });
 }
 b.stem(pathAlong(6,t=>{
  const x=.057+.834*t,v=orbit(x)+.093+.139*sin(t*PI);
  return [...enamel(x,v,.009),.003+.008*sin(t*PI)];
 }),lacquer,6,.45);
}

export function visage(spring=false){
 const b=carving();
 b.form([[0,-.163,.058,.039,.033],[0,-.142,.026,.088,.082],
  [0,-.079,.01,.129,.123],[0,.022,-.008,.153,.151],
  [0,.087,-.014,.139,.123],[0,.122,-.026,.104,.087],
  [0,.134,-.035,.039,.041]],spring?dusk:hair,24,.007);
 for(const s of [-1,1]){
  b.stem(curve([[s*.127,-.076,-.024,.022],[s*.156,-.042,-.01,.024],
   [s*.152,.017,-.019,.017],[s*.134,.021,-.026,.008]]),spring?dusk:hair,7);
  if(spring){springMask(b,s);continue;}
  // The butterfly mask follows the cheek and turns up into two sharp
  // temple points. Carve the eyes into the slope below the brow.
  function cheek(t,v){
   const low=-.151+.045*t+.205*t**3;
   const high=.026+.026*t+.071*t*t;
   const y=low+(high-low)*v;
   const z=.185-.118*t*t-.048*(v-.611)**2-.022*t**6+.013*sin(v*PI)*sin(t*3.5);
   return [s*(.167*t-.011*t**5),y,z];
  }
  b.fabric(14,9,(t,u,i,j)=>[...cheek(t,u),j===9?0xaf8745:0x113c33,.52+.49*u+.174*sin(7*t+5*u),.45]);
  b.stem(pathAlong(13,t=>[...cheek(t,1),.0038]),gold,5,.29);
  b.stem(pathAlong(12,t=>[...cheek(t,0),.004]),lacquer,5);
  for(let ring=0;ring<2;ring++){
   b.fabric(10,6,(t,u)=>{
    const x=.033+t*.084,dy=(u-.5)*(.002+sin(PI*t)**.81*(ring?.028:.051));
    const y=-.071+.049*t+dy;
    const z=.188-.118*(x/.167)**2+.019*ring+.003*cos(u*PI);
    const hue=abs(u-.5)<.19?0xffd392:0xff4639;
    return [s*x,y,z,ring?hue:0x031813,.83+.17*t,.34,ring?.83:0];
   });
  }
  b.stem(curve([[s*.027,-.067,.188,.003],[s*.056,-.044,.186,.006],
   [s*.108,-.018,.15,.004],[s*.137,.036,.107,.001]],2),lacquer,6,.473);
 }
 if(spring)b.stem([[0,.081,.182,.004],[0,-.016,.207,.014],[0,-.139,.233,.003]],brass,7,.32);
 else b.stem([[0,-.012,.179,.003],[0,-.049,.188,.013],[0,-.108,.178,.003]],gold,7,.32);
 coiffure(b,spring);
 const head=b.finish();
 if(spring)head.scale(1.17,1.13,1.13);
 return head;
}

function boot(b,sign,z0){
 // Splayed, turned-up shoes. Each shoe has a raised toe, arch,
 // two sole bands, a heel, a sewn vamp and a small exposed root.
 const angle=sign>0?.43:-.244,c=cos(angle),s=sin(angle);
 const x0=sign*.316;
 const shoe=(u,h,v)=>[x0+c*u+s*v,h,z0-s*u+c*v];
 const last=curve([[-.109,.024,.022,-.151],[-.082,.071,.067,-.117],
  [-.034,.091,.093,-.091],[.022,.086,.101,-.098],[.089,.083,.061,-.12],
  [.181,.098,.041,-.132],[.235,.071,.032,-.127],[.267,.007,.007,-.114]],3);
 b.fabric(last.length-1,24,(t,u,i,j)=>{
  const [v,w,d,h]=last[i],mirror=j>12?24-j:j;
  const line=.718+.412*cos(7.96*t-.682);
  const offsets=[0,line*.42,line-.12,line-.035,line+.035,line+.12,.5*(line+1.68),
   PI*.5,1.89,2.21,2.52,2.83,PI];
  const a=.5*PI+(j>12?-1:1)*offsets[mirror];
  const trim=i>=7&&(mirror===3||mirror===4);
  return [...shoe(cos(a)*w,h+d*sin(a)-.835,v),trim?0xf7bc65:leather[j%leather.length],
   .77+.198*sin(a),trim?.32:.54];
 },true);
 b.fabric(4,28,(t,u,i,j)=>{
  const a=tau*u,v=.068+.177*sin(a);
  const lift=.024*max(0,sin(a))**5,scale=i===0?.006:i===4?.78:1;
  return [...shoe(cos(a)*(.089+.009*sin(2*a))*scale,-1.043+.068*t+lift,.068+(v-.068)*scale),
   leather[j%leather.length],.63+.31*t];
 },true);
 for(const [y,r,tones] of [[-1.023,.016,leather],[-1.005,.006,gold],[-1.042,.006,rootBark]]){
  const boundary=pathAlong(27,t=>{
   const a=tau*t,v=.068+.177*sin(a);
   return [...shoe(cos(a)*(.089+.009*sin(2*a)),y+.024*max(0,sin(a))**5,v),r];
  });
  b.stem(boundary,tones,6,.35);
 }
 // Root tips spread low and support the heel instead of a centre plinth.
 for(let j=0;j<3;j++){
  const d=(j-1)*.057;
  b.stem(curve([[...shoe(d,-.906,-.035),.021],[...shoe(d*1.32,-1.012,-.08),.016],
   [...shoe(d*1.68,-1.034,-.156),.012],[...shoe(d*1.72+sign*.012,-1.04,-.224),.006],
   [...shoe(d*1.83+sign*.037,-1.044,-.249),.002]],2),rootBark,6,.72,0,.84);
 }
}

export function legs(){
 const b=carving();
 for(const s of [-1,1]){
  const f=s>0?.134:-.115;
  // The thigh falls in deep folds, narrow at the tied knee. There is
  // daylight between the calves even when the long rear train swings.
  b.form([[s*.239,-.526,f+.014,.089,.076],[s*.237,-.437,f+.031,.113,.109],
   [s*.221,-.352,f*.857+.034,.139,.134],[s*.185,-.227,f*.721+.029,.147,.12],
   [s*.144,-.066,f*.46,.128,.121],[s*.101,.121,f*.256,.117,.126],
   [s*.069,.283,.014,.095,.093],[s*.058,.355,.01,.067,.069]],indigo,24,.081,3);
  const calf=[[s*.316,-.941,f,.068,.081],[s*.308,-.866,f,.065,.064],
   [s*.294,-.789,f-.009,.055,.062],[s*.269,-.671,f-.02,.078,.088],
   [s*.253,-.554,f+.011,.089,.085],[s*.237,-.464,f+.032,.098,.089]];
  b.form(calf,leather,19,.031,3);
  const outline=curve(calf,7);
  for(const [x,y,z,r,h]of [[.241,-.494,f+.024,.113,.041],[.307,-.842,f-.003,.072,.024]]){
   b.form([[s*x,y-h*.63,z,r*.89,r*.85],[s*x,y-h*.48,z,r,r*.97],[s*x,y+h*.47,z,r*1.02,r],
    [s*x,y+h*.62,z,r*.91,r*.91]],gold,21,.008);
  }
  for(const side of [-1,1]){
   const track=pathAlong(39,t=>{
    const a=.5*PI+side*(t*PI*3.36+.24),y=-.508-t*.331;
    const j=outline.findIndex(p=>p[1]>y),lo=outline[j-1],hi=outline[j],p=(y-lo[1])/(hi[1]-lo[1]);
    const at=k=>lo[k]+p*(hi[k]-lo[k]);
    return [at(0)+cos(a)*(at(3)+.003),y,at(2)+sin(a)*(at(4)+.003),.0057];
   });
   b.stem(track,[0x884723,0xdd9c50,0xffcf7a,0xb4792a],5,.34);
  }
  boot(b,s,f);
 }
 return b.finish();
}

// One small skinned surface for the two boots and trousers. Weights fade
// out at the hips. Keep all UV, pigment and index buffers shared across
// instances, but each actor owns its moving position and normal buffers.
export function legBuffers(source){
 const geo=new BufferGeometry();
 const pos=source.attributes.position.array,normal=source.attributes.normal.array;
 for(const k of ['color','uv'])geo.setAttribute(k,source.attributes[k]);
 geo.setIndex(source.index);
 geo.setAttribute('position',new BufferAttribute(pos.slice(),3));
 geo.setAttribute('normal',new BufferAttribute(normal.slice(),3));
 geo.boundingSphere=source.boundingSphere.clone();
 geo.boundingSphere.radius+=.52;
 return geo;
}
export function stepRig(source){
 const geo=legBuffers(source),weights=[];
 const pos=source.attributes.position.array,normal=source.attributes.normal.array;
 for(let i=0;i<pos.length;i+=3){
  const y=pos[i+1],t=clamp((.217-y)/.999);
  weights.push([pos[i]<0?-1:1,t*t*(3-2*t),-6*t*(1-t)/.999,sin(t*PI),t>0&&t<1?-PI*cos(t*PI)/.999:0]);
 }
 let last;
 function step(stride,lift,open,bend){
  if(last&&last[0]===stride&&last[1]===lift&&last[2]===open&&last[3]===bend)return;
  last=[stride,lift,open,bend];
  const p=geo.attributes.position,n=geo.attributes.normal;
  for(let j=0;j<weights.length;j++){
   const [s,w,d,k,dk]=weights[j],i=3*j;
   const rise=max(0,s*lift),reach=s*stride,wide=s*open;
   p.setXYZ(j,pos[i]+w*wide,pos[i+1]+w*rise,pos[i+2]+w*reach+k*bend);
   const x=normal[i],z=normal[i+2],y=(normal[i+1]-x*d*wide-z*(d*reach+dk*bend))/(1+d*rise);
   const scale=1/(Math.sqrt(x*x+y*y+z*z)||1);
   n.setXYZ(j,x*scale,y*scale,z*scale);
  }
  p.needsUpdate=n.needsUpdate=true;
 }
 return {geo,step};
}
