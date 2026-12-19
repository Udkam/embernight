import {carpentry,frame} from './festival-joinery.js';
import {islands,creeks} from './delta.js';
import {juryLights} from './jury-director.js';
import {gradePlan} from './graded-path.js';
import {westCut,eastCut} from './pulp-ground.js';

const {abs,min,max,cos,sin,hypot,PI}=Math;
const pine='33252c',ebony='211d29',cedar='634137',ash='92715a';
const setts=['566064','4e5a5d','556263','606568','555758'];
const bronze='a5733f',ink='263842',paper='ccb485';
const o=islands.Judges;

// The retaining wall lives outside the walking polygon. A landing cuts
// the channel wherever the measured width of a real approach crosses it.
function clearMouth(x,y,margin){
 for(const {path} of creeks.Judges){
  const line=gradePlan(path)?.points||path.points;
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],dx=b[0]-a[0],dy=b[1]-a[1];
   const t=max(0,min(1,((x+o.x-a[0])*dx+(y+o.y-a[1])*dy)/(dx*dx+dy*dy)));
   const r=max(a[3]||path.width*.5,b[3]||path.width*.5);
   if(hypot(x+o.x-a[0]-dx*t,y+o.y-a[1]-dy*t)<r+margin)return false;
  }
 }
 return true;
}
export function pulpDrain(b){
 const {face,beam}=carpentry(b);
 // A covered drain terminates each bridge. The exposed tread ends under
 // this strip, so the eye follows the grain into the yard.
 for(const [x,z,a,w] of [[-18.61,-.544,.096,5.648],[.846,13.94,-1.557,4.785]]){
  const p=frame(x,0,z,a);
  beam(p(0,-.019,-w/2),p(0,-.019,w/2),.46,.155,'66574a');
  for(const k of [-1,1])beam(p(.173*k,.051,-w/2),p(.173*k,.051,w/2),.045,.024,ash);
  for(let u=-w*.49;u<w*.473;u+=.232)
   face([p(-.143,.061,u),p(.14,.061,u),p(.14,.061,u+.111),p(-.139,.061,u+.111)],ink);
 }
 for(const [i,a] of o.edge.entries()){
  const p=o.edge[(i+1)%o.edge.length],dx=p[0]-a[0],dy=p[1]-a[1],len=hypot(dx,dy);
  const n=Math.ceil(len/1.37);
  for(let j=0;j<n;j++){
   const u=(j+.5)/n,x=a[0]+dx*u,y=a[1]+dy*u;
   if(!clearMouth(x,y,1.55)||x>12.35&&y>0.)continue;
   const pos=(q,v,h)=>[a[0]+dx*q/n+v*dy/len,h,a[1]+dy*q/n-v*dx/len];
   const slab=(lo,hi,h,k,c,t=1)=>{
    const v=[pos(j,lo,h),pos(j+.99,lo,h),pos(j+.99,hi,h),pos(j,hi,h)];
    face(v,c,0,t);
    for(let n=0;n<4;n++){
     const a=v[n],p=v[(n+1)%4];
     face([p,a,[a[0],k,a[2]],[p[0],k,p[2]]],c,0,n===1?.64:.817);
    }
   };
   const rise=y< -6?.519:y<2?.376:.106;
   slab(.02,.495,rise,-1.458,setts[(j+i*3)%5]);
   slab(.45,1.837,-.48,-1.511,'253038');
   slab(1.531,2.09,-.179,-1.421,setts[(j+i+2)%5],.77);
   slab(.508,1.477,-.259,-.429,'39626a',.73);
   const skim=.86+.17*sin(j*1.34+i);
   face([pos(j,.526,-.247),pos(j+.88,.558,-.247),pos(j+.56,skim,-.247),pos(j+.11,.723,-.247)],'aaad92',0,.82);
   if(y<4)continue;
   if((i+j)%3===0){
    const lip=[pos(j+.21,.36,.111),pos(j+.58,.37,.112),pos(j+.58,.357,.576),pos(j+.21,.331,.523)];
    face(lip,'8a816c');
    for(const m of [.31,.44,.52])face([pos(j+m,.325,.17),pos(j+m+.022,.325,.16),
     pos(j+m+.021,.308,.427),pos(j+m,.307,.463)],ink);
   }
  }
 }
}

// Two halves of a mill above the cut to the north sluice. The centre
// remains open to the sky, so the old upland lane is never behind an eave.
function headrace(b,side){
 const {face,beam,lathe}=carpentry(b);
 const west=side<0,front=west?-15.23:-14.73;
 const axis=frame(west?-9.07:11.833,-.04,front,west?-.108:.139);
 const e=west?6.03:5.61,up=west?6.26:4.14;
 const straight=(v,h,w,d,c)=>beam(axis(-e,h,v),axis(e,h,v),w,d,c);
 const pane=(a,d,lo,hi,z,t,c,gain=0)=>face([axis(a,lo,z),axis(d,lo,z),axis(d,hi,t),axis(a,hi,t)],c,gain);
 pane(-e,e,-2,up,-2.26,-2.26,'263540');
 straight(-1.58,.27,2.75,1.04,ebony);
 straight(-.79,.896,1.36,.22,cedar);
 const fall=west?.844:1.21;
 for(const k of [-1,1]){
  const x=k*(e-.331);
  beam(axis(x,-1.51,-1.14),axis(x,up+.095,-1.421),.678,.821,'392c2b');
  beam(axis(x,.42,.311),axis(x,up*.667,-1.43),.294,.312,cedar);
  beam(axis(x,up*.677,-1.332),axis(x,up-.116,.583),.293,.413,ash);
 }
 for(let i=0;i<13;i++){
  const z=-e+(i+.48)*2*e/13;
  pane(z-.359,z+.359,up-1.42,up-.339,-1.81,-1.81,west?(i===8||i===3?'edb260':'b5884d'):'6a7373',west?.21:.04);
  if(i%2)beam(axis(z-.39,up-1.55,-1.74),axis(z-.39,up-.312,-1.74),.13,.119,cedar);
 }
 straight(-1.82,up-1.54,.433,.241,cedar);
 straight(-1.78,up-.282,.736,.402,ebony);
 // Bundled split bamboo sits on curved rafters. A low upturn at the
 // outside of the gable exposes the turned-down corners of the paper.
 const roof=(x,t,h=0)=>axis(x,up+1.733-t*1.848+.411*t*t+.399*Math.pow(abs(x/e),5)+h,-5.3+5.988*t);
 const steps=30;
 for(let i=0;i<steps;i++){
  const x=(i/steps-.5)*2*(e+.261),xx=((i+1)/steps-.5)*2*(e+.261);
  const dye=['283542','2b3e48','35454d','374850'][i%4];
  for(let j=1;j<=4;j++){
   const a=(j-1)/4,d=j/4;
   face([roof(x,a),roof(xx,a),roof(xx,d),roof(x,d)],dye);
   if(!(i%2))beam(roof(x,a,.036),roof(x,d,.036),.081,.092,'41565d');
  }
  face([roof(x,1),roof(xx,1),roof(xx,1,-.281),roof(x,1,-.281)],ebony);
 }
 // A roll of wet paper emerging from a dark press. A torn sheet is
 // still pinned at the axle, not stretched over the walking space.
 const spindle=(a,h,v)=>axis(h,2.146+a,-.829+v);
 lathe(spindle,[[-e,.217],[.39-e,.251,bronze],[.42-e,.739,ebony],
  [1.011-e,.739,pine],[1.07-e,.791,'a48758'],[e-1.21,.791,west?'bcb08c':'848880'],
  [e-1.12,.744,'705139'],[e-.418,.722,pine],[e-.37,.227,bronze],[e,.216,bronze]],18);
 const sheet=(x,q)=>axis(x,2.188-q*fall*(1+.147*cos(4.227*x)),-.129+.513*q+.075*sin(x*4.18));
 for(let i=0;i<21;i++){
  const x=-e+1.22+(2*e-2.632)*i/21,xx=x+(2*e-2.632)/21;
  if(!west&&i>=3&&i<=11)continue;
  face([sheet(x,0),sheet(xx,0),sheet(xx,1),sheet(x,1)],west?paper:'797974',0,.846+.064*sin(i*2));
 }
}

// Sloping racks and sheets hang on both returns of the yard. Low enough
// for the first visible planes to be the wet paper, not a row of posts.
function rack(b,x,y,a,w,n){
 const {face,beam}=carpentry(b),p=frame(x,0,y,a);
 const at=(u,q,v)=>p(u,.063+q*2.847,1.124-q*2.2+v);
 for(const k of [-1,1]){
  beam(at(k*w*.48,0,0),at(k*w*.48,1.151,0),.235,.187,cedar);
  beam(at(k*w*.48,1.113,0),p(k*w*.48,-1.35,-2.5),.19,.224,ebony);
 }
 for(let i=0;i<6;i++)beam(at(-w/2,i*.21,0),at(w/2,i*.21,0),.111,.148,ash);
 const dyes=['ab9e81','76674f','c1ad85','9c9079','9b9c88'];
 for(let j=0;j<n;j++){
  const left=-w*.5+.17+j*(w-.173)/n;
  const span=(w-.22)/n-.091;
  const d=.861+.119*cos(j*3.561);
  for(let i=0;i<4;i++){
   const f=(t,q)=>at(left+span*t,.055+q*d+.032*q*t,.183+.057*sin(j*2.614+t*PI));
   face([f(i/4,0),f((i+1)/4,0),f((i+1)/4,1),f(i/4,1)],dyes[(j+n-1)%5],0,.62+.11*sin(i));
  }
 }
}

export function pressShop(b){
 headrace(b,-1);headrace(b,1);
 rack(b,-19.796,-8.43,.962,7.617,4);
 rack(b,19.663,-9.92,-1.18,5.236,3);
 rack(b,-20.842,6.825,1.97,5.754,3);
}

// One shallow launder inset in the stone. The grating sits inside the
// two-centimetre tread allowance, crossing all five approaches flush.
// Both masks and the east roller sit on elbows, never halfway along a line.
export function washRace(b){
 const {face}=carpentry(b);
 for(const cut of [westCut,eastCut]){
  for(let i=1;i<cut.length;i++){
   const [x,y]=cut[i-1],dx=cut[i][0]-x,dy=cut[i][1]-y,len=hypot(dx,dy);
   const a=i===1?.07:.628,z=i===cut.length-1?len-.026:len-.635;
   const axis=frame(x,0,y,Math.atan2(dy,dx));
   const band=(s,e,n,v,h,c,u=1)=>face([axis(s,h,n),axis(e,h,n),axis(e,h,v),axis(s,h,v)],c,0,u);
   band(a,z,-.185,.185,-.002,'14212a');
   band(a,z,-.107,.098,.002,'27444a');
   for(const k of [-1,1]){
    band(a,z,k*.139,k*.215,.008,'534638');
    band(a,z,k*.139,k*.153,.011,k>0?'98754d':'795239');
   }
   for(let j=0;j<Math.floor((z-a)/.244);j++){
    const at=a+.044+j*.244;
    const n=sin(j*1.193+3.74*i);
    if(n<.127)band(at-.009,at+.169,.077*n-.032,.113*n,.006,'7d9b93',.87);
    if(j%9===0){
     band(at-.005,at+.128,-.211,.212,.016,'9b744a');
     band(at+.029,at+.098,-.166,.166,.018,'594e42');
    }else band(at,at+.057,-.176,.176,.014,'62635a',.86+.115*n);
   }
  }
 }
}

// Each shutter draws on the back of its own pivoting light. A taut
// suspension stays behind the movable hood and never spans their beams.
function bindLines(b){
 const {cord,beam}=carpentry(b);
 for(const [x,z] of juryLights){
  const q=x<0?-1:1;
  const start=[x+q*.057,2.254,z-.17];
  for(const k of q<0?[-1]:[1]){
   const end=[x+(3.39*k+1.284*q),q<0?5.788:4.083,-15.15];
   cord(start,end,.247,.056,ebony,11);
   beam([end[0],end[1],end[2]-1.23],end,.108,.113,bronze);
   if(q<0){
    cord([x-.042,2.228,z-.31],[end[0]-.24,end[1],end[2]],.513,.028,'583f32',11);
   }
  }
  beam([x,1.828,z],start,.096,.11,bronze);
 }
}

export function mountPulpYard(root,batch,light){
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 let shop,lines;
 const lights=[{x:o.x-10.36,y:o.y-15.06,z:3.521,w:.666}];
 return (s,f)=>{
  const c=f.center;
  if(abs(c.x-o.x)>c.w*.5+27||abs(c.z-o.y)>c.depth+25){
   if(shop)shop.visible=lines.visible=false;
   return [];
  }
  const prepare=(name,build)=>{
   const b=batch();build(b);
   const mesh=b.bake(mat);mesh.name=name;mesh.position.set(o.x,0,o.y);
   root.add(mesh);return mesh;
  };
  shop??=prepare('Press · pulp yard',b=>{pressShop(b);pulpDrain(b);washRace(b);});
  lines??=prepare('Press · halyards',bindLines);
  shop.visible=true;
  lines.visible=!f.juryTheatre;
  return lights;
 };
}
