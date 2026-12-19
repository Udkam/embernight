import {beam} from './upper-craft.js';
import {patterns} from '../catalog.js';
import {courses,plat} from '../terrain.js';

const {abs,min,max,sin,cos,hypot,PI}=Math;
const unit=x=>min(1,max(0,x)),mix=(a,b,u)=>a+(b-a)*u;
const black='161d24',ink='252934',tar='282422',iron='364048',brick='784436',ash='595057',
 verdigris='40605f',coal='352e31',clay='ae5b34',oak='6b432f',brass='ad753e',red='883328';
const glow='ffa43c',heat='d5451b',bone='ffdb84';
const fireHeight=[1.63,1.09];

// Take the light from the same booleans that award collar plates. A cold
// furnace remains a valid hard stop even after its flame has left the pot.
export function oilState(s,p,i,t,reduced){
 const b=s.fight?.key==='hunt'?s.fight:null;
 const e=b&&s.enemies.find(q=>q.model==='Hound'&&q.hp>0);
 const a=e?.attack,lit=b?!!b.lamps?.[i]:!s.tide.ledger?.hunt;
 const phase=e?.phaseTime>0?1-e.phaseTime/e.leap:0;
 const bite=b?.bitten===i ? .633 : .817;
 const draw=lit&&phase?unit((phase-bite+.166)/.166):0;
 let target=false;
 if(a?.id==='nightSpring'&&a.locked&&a.stage==='wind'&&e.phase===2&&a.reach<patterns[a.id].reach-.01){
  // lock() has already swept the full body against every obstruction in
  // 8 cm steps. Inspect the same contact point as collision() in foes.js.
  const d=a.reach+.109,x=a.origin.x+d*cos(a.a),y=a.origin.y+d*sin(a.a);
  target=hypot(x-p.x,y-p.y)<e.r+p.r+.02;
 }
 const near=q=>q&&q.y>p.y-3.12&&q.y<p.y+.23&&abs(q.x-p.x)<1.39+(q.r||0);
 const damaged=b?.brokenLamp===i;
 const fade=(near(s.p)||near(e)) ? .35 : 1;
 const rise=reduced?1:1+.49*draw+.071*sin(t*5+i*2)+.039*sin(t*11.24+i);
 const fracture=damaged&&!reduced&&e&&s.fx?.find(f=>f.kind==='smash'&&
  abs(f.r-e.r-1.894)<.001&&hypot(f.x-p.x,f.y-p.y)<2.81);
 const kick=fracture?sin(fracture.t*28)*(1-unit(fracture.t/.41))**2:0;
 return {lit,target,damaged,fade,rise,kick,strength:lit?(1.39+.79*draw)*fade:0};
}

// Two working bays set into the sand. The receiving tank and the
// discharge channel were built at different times and on different axes.
function hearth(p,i){
 const edge=[];
 for(let k=0;k<24;k++){
  const t=2*PI*k/24;
  const norm=1/Math.pow(Math.abs(cos(t))**5+Math.abs(sin(t))**5,.2);
  const c=cos(t)*norm,s=sin(t)*norm;
  const x=i?3.174*c+.649:3.539*c-1.298;
  edge.push([p.x+x,p.y+(i?1.49*s-.31*x+.016:2.188*s+.41*x-.29)]);
 }
 return edge;
}
function shell(b,ring,h,low,tint){
 ring.forEach((p,i)=>b.side(ring[(i+1)%ring.length],p,low,h,tint,1-(i%4)*.035));
}
function gutter(b,ring,i){
 const point=(ring,k)=>ring[(k+ring.length)%ring.length];
 const inset=ring.map((p,j)=>p.map((x,k)=>mix(x,point(ring,j+12)[k],.052)));
 shell(b,ring,.003,-.31,ink);
 shell(b,inset,.003,-.31,i?coal:brick);
 b.cap(inset,-.037,'231f1d');
 for(let j=0;j<ring.length;j++){
  const rim=[ring[j],point(ring,j+1),point(inset,j+1),inset[j]];
  b.cap(rim,.003,j%5?ash:coal,0,.854);
  b.line(rim[2],rim[3],.071,.009,tar);
  b.side(rim[3],rim[2],-.223,.009,iron);
 }
 // Full decking under the two cargo jars. A continuous tar backing
 // closes the seams even at the shallowest arrival camera angle.
 const x0=inset[12][0],x1=inset[0][0];
 const columns=Math.ceil((x1-x0)/(i?.554:.688)),gap=(x1-x0)/columns;
 function crossing(x){
  const pts=[];
  for(let j=0;j<inset.length;j++){
   const [a,y]=inset[j],[d,z]=point(inset,j+1);
   if((x<a)!==(x<d))pts.push(mix(y,z,(x-a)/(d-a)));
  }
  if(pts.length!==2)return null;
  return pts.sort((a,b)=>a-b);
 }
 for(let j=0;j<columns;j++){
  const x=x0+(.5+j)*gap;
  const w=gap*.472,u=x-w,v=x+w;
  const a=crossing(u),d=crossing(v);
  if(!a||!d)continue;
  const tile=[[u,a[0]],[v,d[0]],[v,d[1]],[u,a[1]]];
  b.cap(tile,.004,i?(j%2?'73503a':oak):'48423a',0,.89+.052*(j%3));
  for(const k of [1,3])b.side(tile[k],tile[(k+1)%4],-.179,.004,coal);
  b.line(tile[0],tile[3],.043,.009,i?'a3784f':'685846');
  if(j%3===0)b.line([u,a[1]-.238],[v,d[1]-.238],.095,.012,brass);
 }
}

// The bed of an old slipway. Dark frames curl out of the bank on two
// sides. Never continue them across a crossing or into the playable sand.
function slip(b,a,d,count,heights){
 const dx=d[0]-a[0],dy=d[1]-a[1],l=hypot(dx,dy);
 const at=(t,h,r)=>[a[0]+dx*t+dy*r/l,h,a[1]+dy*t-dx*r/l];
 const ends=[];
 for(let i=0;i<count;i++){
  const t=(i+.63)/count,h=heights[i];
  const foot=at(t,-3.17,.238),toe=at(t,-.46,.329),heel=at(t,h*.48,.745);
  const end=at(t+.052,h,1.35+h*.27);
  beam(b,foot,toe,.487,'182326',.427,5);
  beam(b,toe,heel,.427,'232a29',.349,5);
  beam(b,heel,end,.349,'302e2c',.198,5);
  beam(b,at(t,-.22,.484),at(t,.039,.574),.456,'524638',.419,5);
  ends.push({toe,heel});
 }
 for(let i=1;i<count;i++){
  beam(b,ends[i-1].toe,ends[i].toe,.294,'1b2020',.287,5);
  if(i!==2)beam(b,ends[i-1].heel,ends[i].heel,.184,'3e372c',.197,5);
 }
}

function paving(b,room,holes){
 const outline=room.edge.map(p=>[p.x,p.y]);
 for(const shape of courses(plat({outline,holes})))b.cap(shape,-.011,'865d3c');
 for(let i=0;i<outline.length;i++){
  const p=outline[i],q=outline[(i+1)%outline.length];
  b.side(p,q,-5.41,-.82,'1f292c');
  b.side(p,q,-.82,-.37,'273435');
  b.side(p,q,-.37,-.31,'65594a');
  b.side(p,q,-.31,-.011,'393631');
 }
 slip(b,outline[1],outline[2],4,[1.23,2.93,3.71,3.01]);
 slip(b,outline[4],outline[5],5,[1.41,2.68,2.43,1.34,.41]);
 slip(b,outline[7],outline[8],4,[.86,1.71,1.43,.57]);
 slip(b,outline[11],outline[12],4,[.42,1.5,1.94,1.36]);
}
function counterweight(b,p,k){
 const {x,y}=p;
 const q=(a,h,d)=>[x+d*cos(a),h,y+d*sin(a)];
 for(let j=0;j<8;j++){
  const a=PI*j/4,z=a+PI/4,r=k?.916:1.022;
  const points=[q(a,.61,r),q(z,.61,r),q(z,.784,.638),q(a,.784,.638)];
  b.facet(points,j%2?iron:'454343',true);
  b.facet([q(a,-.024,r),q(z,-.024,r),points[1],points[0]],coal,false);
 }
 beam(b,[x,-.04,y],[x,.93,y],.483,oak,.374,7);
 beam(b,[x,.873,y],[x,.975,y],.43,brass,.412,7);
}
export function buildOilCourt(b,room){
 const holes=room.walls.slice(0,2).map(hearth);
 paving(b,room,holes);
 holes.forEach((q,i)=>gutter(b,q,i));
 room.walls.slice(2).forEach((p,i)=>counterweight(b,p,i));
}

function cake(b,x,y,h,r,colour){
 beam(b,[x,h,y],[x,h+.139,y],r,colour,r-.011,17);
 for(let j=0;j<17;j++){
  const t=j*2*PI/17;
  const p=(a,w)=>[x+r*cos(a),w,y+r*sin(a)];
  beam(b,p(t,h+.037),p(t+.36,h+.109),.031,'966237',.026,4);
 }
}
export function buildPress(b,foot){
 b.cap(foot,.256,'503d2f');
 foot.forEach((a,i)=>b.side(a,foot[(i+1)%foot.length],-.39,.256,ash));
 // A solid timber bed, retaining hoops and paired knees carry the
 // screw load down either side of a stack of woven press cakes.
 const x=-47.53,y=3.31;
 for(const k of [-1,1]){
  const u=x+k*1.184;
  beam(b,[u,.288,1.14],[u,.294,k>0?5.03:5.33],.304,'563620',.289,6);
  beam(b,[u,.256,y],[u,3.732,y],.34,oak,.29,6);
  for(const h of [.62,2.92,3.695])
   beam(b,[u,h-.093,y],[u,h+.098,y],.359,'895d32',.371,6);
  for(const j of [-1,1]){
   beam(b,[u,1.816,y],[u,.493,y+j*1.674],.163,'875637',.169,5);
   beam(b,[u-.092*k,1.62,y+j*.27],[u-.097*k,.743,y+j*1.381],.04,'b18755',.044,4);
  }
 }
 beam(b,[x-1.698,3.371,y],[x+1.732,3.377,y],.448,'7d492f',.41,6);
 beam(b,[x-1.723,3.651,y+.216],[x+1.719,3.658,y+.216],.08,'c2824b',.073,5);
 beam(b,[x,.284,y],[x,.633,y],1.354,'4d4036',1.182,18);
 beam(b,[x,.636,y],[x,.856,y],1.147,'976640',1.211,18);
 beam(b,[x,.857,y],[x,.89,y],1.116,'e29631',1.128,18,.149);
 for(let j=0;j<4;j++)cake(b,x+.023*sin(j*2.41),y,.87+.144*j,.918+j*.023,j%2?'cc9b56':'d2a868');
 beam(b,[x,1.44,y],[x,1.817,y],1.049,'875139',1.016,16);
 beam(b,[x,1.766,y],[x,1.849,y],1.065,brass,1.045,16);
 beam(b,[x,1.82,y],[x,2.002,y],.649,coal,.518,10);
 beam(b,[x,1.962,y],[x,4.296,y],.28,iron,.29,9);
 const thread=i=>[x+.292*cos(i*PI/4),1.962+i*.028,y+.292*sin(i*PI/4)];
 for(let i=0;i<46;i++)beam(b,thread(i),thread(i+1),.073,'c09563',.074,5);
 beam(b,[x,3.831,y],[x,4.29,y],.436,'9c643b',.416,9);
 beam(b,[x-1.257,4.071,1.47],[x+1.391,4.078,5.338],.126,'a46d48',.118,6);
 // The outlet and the catch bowl share a visible liquid surface.
 for(const k of [-1,1]){
  const a=[x+k*.23,.912,2.31],z=[x-.169+k*.235,.718,1.413];
  beam(b,a,z,.122,brass,.095,4);
 }
 beam(b,[x,.762,2.346],[x-.16,.567,1.379],.253,tar,.239,5);
 beam(b,[x,.834,2.315],[x-.16,.661,1.387],.119,'eba22c',.112,6,.26);
 const v=x-.189;
 beam(b,[v,.261,1.257],[v,.558,1.257],.471,ash,.686,16);
 beam(b,[v,.56,1.257],[v,.585,1.257],.613,'efa831',.598,16,.23);
 beam(b,[v,.545,1.257],[v,.68,1.413],.047,'e89935',.071,6,.239);
}
export function buildMillBank(b,outline){
 slip(b,outline[0],outline[1],4,[.37,1.36,1.26,.83]);
 // Half buried by sand. The catch bowl and the furnace inlet are the
 // only places where the amber oil can be seen above the slip.
 const v=-47.719;
 for(const [x,y,u,w] of [[v,1.11,-48.03,-2.61],[-50.974,-17.84,-51.84,-20.71]]){
  const pipe=(k,d)=>[mix(x,u,d)+.16*k,-.063,mix(y,w,d)];
  beam(b,pipe(0,0),pipe(0,1),.159,'634026',.146,11);
  for(const t of [.21,.78])beam(b,pipe(0,t),pipe(0,t+.033),.173,brass,.169,11);
  b.line([x,y],[u,w],.057,.099,'c67b2d',.067);
 }
}

export function buildBoom(b){
 // Before the haulers clear the west apron the bank ends here. Follow
 // the original shoreline rather than cutting across the open old lane.
 const line=[[-52.58,10.86],[-48.29,8.97],[-44.03,7.06],[-43.51,5.2],[-44.49,2.41],[-44.82,.07]];
 for(let i=0;i<line.length;i++){
  const [x,y]=line[i];
  beam(b,[x,-.81,y],[x,.962,y],.16,oak,.126,6);
  if(i===0)continue;
  const [a,c]=line[i-1];
  beam(b,[a,.262,c],[x,.31,y],.176,oak,.189);
  const rope=u=>[mix(a,x,u),.83-.139*sin(PI*u),mix(c,y,u)];
  for(let j=0;j<6;j++)beam(b,rope(j/6),rope((j+1)/6),.051,brass);
 }
}

// The burner's ceramic lip and concave bowl. A scale on the lip's long
// axis keeps the canted boiler elliptical without scaling the actor.
function pot(b,i){
 const point=(a,r,y)=>{
  const x=r*cos(a),z=r*sin(a),tilt=i?.36:-.089;
  return [x+.14*y*i,y+tilt*x,z*(i?.83:1)];
 };
 const h=fireHeight[i];
 const rings=[[.16,.32,coal],[.3,.64,i?oak:iron],[.63,.896,i?red:ink],[h-.216,.91,i?clay:verdigris],
  [h-.108,.974,brass],[h,.925,brass],[h-.029,.783,tar],[h-.28,.585,coal]];
 for(let j=0;j<15;j++){
  const a=j*2*PI/15,z=a+2*PI/15;
  for(let n=1;n<rings.length;n++){
   const [y,r]=rings[n-1],[t,w,c]=rings[n];
   b.facet([point(a,r,y),point(a,w,t),point(z,w,t),point(z,r,y)],c,false,0,.92+.04*(j%3));
  }
  b.facet([point(a,.585,h-.28),point(z,.585,h-.28),point(0,0,h-.32)],black,true);
 }
}
export function buildBurner(b,i){
 beam(b,[0,-.093,0],[0,.191,0],1.013,coal,.949,11);
 beam(b,[0,.184,0],[.039,.321,0],.944,'594937',.793,11);
 beam(b,[.039,.302,0],[.089,.479,0],.693,iron,.659,10);
 if(!i){
  // The fork of a broken furnace crane still catches the pouring pan.
  for(const k of [-1,1]){
   beam(b,[k*.84,.018,.41],[k*.86,1.91,-.26],.197,iron,.113,5);
   beam(b,[k*.81,1.81,-.23],[-.28,2.54,-.39],.083,brass,.074,5);
   beam(b,[k*.91,1.24,.09],[k*.62,1.34,.15],.154,brass);
  }
  beam(b,[-.28,2.54,-.39],[-.848,2.6,-.63],.128,iron,.061,5);
 }else{
  // The cracked discharge mouth rests in a timber cradle.
  beam(b,[-.88,.07,-.31],[-.69,.86,.65],.186,oak,.11,5);
  beam(b,[.85,.07,.29],[.69,.69,-.72],.164,oak,.086,5);
 }
 pot(b,i);
}
export function buildFire(b,i){
 const z=fireHeight[i]-.069;
 const at=(x,y,h)=>[x+.14*z*i,z+x*(i?.36:-.089)+h,y*(i?.83:1)];
 for(let j=0;j<15;j++){
  const p=a=>at(.738*cos(a),.738*sin(a),-.044);
  b.facet([p(j*2*PI/15),p((j+1)*2*PI/15),at(0,0,.15)],glow,true,.85);
 }
 // Curled sheets rise together from the pool. A hot centre and a
 // dark, broad outer fold read from the arrival and the close camera.
 function flame(x,y,w,h,lean,shade){
  const rows=[[0,0,1],[.314,-.181,.904],[.625,.567,.538],[.861,1.18,.261],[1,.769,0]];
  const pt=(row,k)=>{
   const [lift,bend,r]=rows[row],a=k*PI/3;
   return at(x+bend*lean+w*r*cos(a),y+.16*lift+.489*w*r*sin(a),h*lift);
  };
  for(let j=0;j<4;j++)for(let k=0;k<6;k++){
   const q=[pt(j,k),pt(j,k+1),pt(j+1,k+1)];
   if(j<3)q.push(pt(j+1,k));
   b.facet(q,j===0?glow:shade,false,shade===bone?.86:.56,.99);
  }
 }
 flame(.29,-.206,.295,i?.93:.679,-.21,heat);
 flame(-.216,-.191,.388,i?.78:1.178,.24,'ed6822');
 flame(.149,.096,.288,i?.571:.893,-.37,glow);
 flame(-.189,.283,.298,i?.432:.609,.146,bone);
}
export function buildLens(b,i,fracture){
 const side=i?-1:1;
 if(!fracture){
  // The two brass jaws are the only part of the vessel that catches
  // the wind-up. No projected arrows outside the actual hard collision.
  for(const k of [-1,1]){
   beam(b,[.72*k,.3,.58],[.91*k,.99,.41],.093,glow,.062,5,.83);
   beam(b,[.72*k,.3,.58],[.23*k,.19,.84],.072,bone,.019,5,.83);
  }
  return;
 }
 for(const k of [-1,0,1]){
  const x=k*.49,y=k<0?1.31:k>0?.81:1.14;
  b.line([x,.46],[side*y+x,1.36+k*.414],.179,.048,black);
  beam(b,[x,.08,.55],[x+side*.433,.057,.798],.106,clay,.064);
 }
}
