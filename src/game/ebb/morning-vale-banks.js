// Coordinates in this set are world X / up / Z. The broad folded flanks
// run down through the estuary. Narrow bands follow the same broken edge.
import {fallingWater} from './morning-vale-falls.js';
import {mark} from './morning-vale-relief.js';
import {carpentry,frame,interp} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';
const {cos,sin,PI}=Math;
const jade=['185774','20637e','176579','1b7779','268273','4b936d','6e9a59'];
const mist=['357384','407d87','4b9090','5b9d98','659f90','82b295','94b293'];
const leaves=['165358','206554','367b54','45854e','66974f','88ac48','b3bd58'];

// Ground the bank in long sloping outcrops with shoulders displaced
// from their toes. Use a continuous slope for moss and weathering even
// when only a few segments of the silhouette are visible.
function bluff(b,x,z,rx,rz,high,seed,far=false){
 const {face}=carpentry(b),n=far?8:rx>3?11:8,ink=far?mist:jade;
 const tilt=.312*sin(seed*1.7),rows=[],skew=.124*cos(seed*3.227);
 const top=[x+rx*tilt,high,z+skew*rz];
 const section=far?[[1,0,.06],[.84,.42,.2],[.66,.68,.3],[.371,.932,.63],[.172,.986,.87]]:
   rx>3?[[1,0,.03],[.96,.285,.13],[.79,.552,.227],[.721,.707,.42],[.461,.94,.772],[.202,.99,.94]]:
    [[1,0,.034],[.947,.384,.116],[.808,.636,.42],[.505,.92,.763],[.231,.982,.955]];
 mark(b,top,1,.031,1,.062);
 for(let i=0;i<n;i++){
  const a=2*PI*i/n+.31*seed,fold=.893+.108*sin(3*a+seed)+.073*cos(5*a+1.6);
  const cap=.88+.086*cos(a+seed)+.09*sin(3*a+seed);
  rows.push(section.map(([r,h,slope],j)=>{
   const turn=a+.193*h+.049*sin(seed-j),lean=tilt*h;
   const rib=fold*r+.033*sin(a*3+seed+j*1.942);
   const xw=rib*cos(turn)+lean,zw=rib*sin(turn)+skew*h;
   const crown=h*cap+.038*sin(2.42*seed+3*a+j)*h;
   const p=[x+rx*xw,water-.27+(high-water+.27)*crown,z+rz*zw];
   return mark(b,p,1,(1-.81*slope)*cos(turn),slope,(1-.81*slope)*sin(turn));
  }));
 }
 for(let i=0;i<n;i++){
  const p=rows[i],q=rows[(i+1)%n];
  for(let j=1;j<p.length;j++)face([p[j-1],q[j-1],q[j],p[j]],ink[j-1],0,.946+.075*sin(i+seed*j));
  face([p.at(-1),q.at(-1),top],ink[5+i%2]);
 }
 if(!far&&rx>2.41&&seed%4!==3){
  const front=rows.map(p=>p.at(-2)).reduce((a,p)=>a[2]>p[2]?a:p);
  hangingGarden(b,interp(front,top,.148),Math.min(1.32,rx*.313),seed);
 }
 return top;
}

// Curved blades are independent little surfaces. Varying their span,
// lift and droop creates gaps within a clump. Veins use their own local
// coordinates, so they stay on the turning blade as the view changes.
function blade(b,start,end,height,width,angle,colour,seed){
 const {face}=carpentry(b);
 const point=(u,side)=>{
  const p=interp(start,end,u),arch=4*u*(1-u),w=width*side;
  const off=w*(.813+.143*sin(seed+u*4.17));
  p[0]+=off*sin(angle)+arch*.16*width*cos(seed);
  p[1]+=height*arch+.45*w*sin(seed+.76*u);
  p[2]+=off*cos(angle)+arch*.17*width*sin(seed);
  return mark(b,p,2,side,u,seed);
 };
 const a=point(0,0),l=point(.321,-.881),r=point(.342,.921);
 const q=point(.676,-.772),t=point(.637,.874),tip=point(1,0);
 face([a,l,r],colour,0,.86);
 face([l,q,t,r],colour);
 face([q,tip,t],colour,0,1.121);
}
function fan(b,anchor,size,turn,count=7){
 const phase=turn*1.745;
 for(let i=0;i<count;i++){
  const angle=phase+2.411*i,span=size*(.566+.43*sin(i*1.714+turn)**2);
  const at=frame(...anchor,angle),lift=.287+.219*cos(angle*.63)**2;
  const root=at(.079*span,-.028,.054*span*sin(i));
  const tip=at(span,.41*span*cos(i*2.71+phase)-.127*span,.12*span*sin(phase+i));
  blade(b,root,tip,span*lift,span*(.174+.082*cos(i*1.58)**2),-angle,leaves[(i+turn)%4+1],phase+i);
 }
}

// The outcrops that catch water have a broken band of leaves below
// the crest. A hanging shoot follows the same tilt farther down the face.
function hangingGarden(b,anchor,size,seed){
 const {face}=carpentry(b),[x,y,z]=anchor;
 for(let j=0;j<8;j++){
  const turn=j*2.719+seed,s=Math.cos(turn),r=size*(.742+.252*sin(turn*1.58));
  const p=[x+size*.167*s,y-.052,z+.05*sin(turn)];
  const end=[x+s*r,y-r*(.39+.395*cos(j)**2),z+r*(.821+.249*sin(turn))];
  blade(b,p,end,r*(.389+.16*cos(turn)),r*.213,.38*s,leaves[(j+seed)%4+1],turn);
 }
 const sign=seed%2?1:-1;
 const vine=(t,w=0)=>[x+size*(.43*sign*t+.089*sin(t*6.17+seed)+w),y-size*1.18*t,
  z+size*(t+.158*sin(t*2.76))];
 for(let j=0;j<7;j++){
  const t=j/7,v=(j+1)/7,s=j%2?1:-1;
  face([vine(t),vine(t,.021),vine(v,.019),vine(v)],'849048');
  face([vine(t),vine(t+.072,.143*s),vine(t+.225,.237*s),vine(t+.154,.038*s)],leaves[(j+seed)%4+2]);
 }
}

// Near shoots fan out across the corners. The nodes have small, irregular
// collars. Fewer stems and wider drooping blades on the shaded side.
function bamboo(b,x,z,h,side,width=1,count=3){
 const {face}=carpentry(b);
 const seed=x*.331+z*.117;
 for(let j=0;j<count;j++){
  const lean=side*(.62+.44*j)*width,tall=h*(j?.62+.284*cos(j*2.38+seed)**2:1);
  const stem=(t,v=0)=>[x+side*(.29-j*.423)*width+lean*t*t+v,water-.071+(tall-water+.071)*t,
   z+.43*sin(j*1.73+seed)-t*.336+v*.36];
  for(let k=0;k<4;k++){
   const a=k*.25,t=(k+1)*.25,w=(.073-.042*a)*width;
   face([stem(a,-w),stem(a,w),stem(t,w*.942),stem(t,-w*.942)],j?'315842':'557642');
   face([stem(t-.013,-w*1.37),stem(t-.013,w*1.37),stem(t,w),stem(t,-w)],'998d49');
   if(k<1||(k===1&&j>0))continue;
   const s=(j+k)%2?side:-side,branch=stem(t);
   const arm=(.819+.371*cos(j*3.66+k+seed)**2)*width*s;
   const joint=[branch[0]+arm*.429,branch[1]+.33,branch[2]+.053];
   const end=[branch[0]+arm,branch[1]+.392+.24*sin(k+j+seed),branch[2]+.223];
   const raise=p=>[p[0],p[1]+.053,p[2]+.016];
   face([branch,raise(branch),raise(joint),joint],'658042');
   face([joint,raise(joint),end],'709444');
   const leavesHere=j===0?7:5;
   for(let n=0;n<leavesHere;n++){
    const p=n<2?interp(branch,joint,.34+n*.39):interp(joint,end,(n-2)/(leavesHere-3));
    const dir=seed+j*1.231+n*.531+k,fold=n%2?1:-1;
    const span=(.543+.483*sin(dir)**2)*width;
    const tip=[p[0]+s*span*(.497+.624*cos(dir)**2),p[1]-.45*span+fold*.41*span-.264,p[2]+.36*fold*span];
    blade(b,p,tip,span*(.196+.112*sin(dir)),span*.151,.62*s,leaves[(k+j+n)%4+1],dir);
   }
  }
 }
}

// Low shelves break off the larger masses. Tilt each shelf into the slope
// and leave some almost bare. Clumps grow on one side, not on every peak.
function shelf(b,x,y,z,rx,rz,seed){
 const {face}=carpentry(b);
 const drift=.249*sin(seed*1.74),heel=.107*cos(seed*.731);
 const top=mark(b,[x+rx*drift,y+.036,z+rz*heel],1,.09,.992,.04);
 const corners=Array.from({length:7},(_,i)=>{
  const a=i*2*PI/7+.34*seed,w=.876+.124*cos(seed+2.9*i),h=y+.142*sin(i*2.31+seed);
  const scar=.094*cos(a*3+seed);
  const at=(r,l,d)=>mark(b,[x+rx*(w*cos(a)*r+drift*d),l,z+rz*(w*sin(a)*r+heel*d)],
   1,(1-.72*d)*cos(a),d,(1-.72*d)*sin(a));
  return [at(1.072,water-.143,.032),at(.859+scar,h-.379,.264),at(.633+scar,h-.104,.66),at(.424,h,.891)];
 });
 for(let i=0;i<corners.length;i++){
  const p=corners[i],q=corners[(i+1)%7];
  for(let j=0;j<3;j++)face([p[j],q[j],q[j+1],p[j+1]],['204858','366363','536e57'][j]);
  face([p[3],q[3],top],'849052');
 }
 if(seed%3===2)fan(b,top,.76*Math.min(rx,rz)+.257,seed,6);
}

// Each batch belongs to one bank. Avoid a continuous ring around the
// combat floor, especially on the side between the eye and the player.
export function rocks(b,spec,far=false){
 for(const [x,z,rx,rz,h,k,tuft]of spec){
  const p=bluff(b,x,z,rx,rz,h,k,far);
  if(tuft&&k%3!==2)fan(b,[p[0],p[1]-.104,p[2]],tuft,k,5+k%3);
 }
}


// The small stalks bow together where the upper water crosses stone. Their
// root, midrib and seed head all grow from the same point on the ledge.
function sedge(b,x,y,z,h,turn){
 const {face}=carpentry(b);
 for(let i=0;i<12;i++){
  const a=i*2.4+turn,w=h*(.638+.417*sin(i+turn)**2);
  const root=[x+cos(a)*.194,y,z+sin(a)*.167];
  const at=(t,v=0)=>[root[0]+w*(t*.32+.451*t*t*cos(a))+v,root[1]+w*(1.45*t-.621*t*t),
   root[2]+w*(.127*t+.417*t*t*sin(a))+.812*v];
  const m=at(.47),tip=at(1);
  face([root,at(.48,-.074),tip,m],leaves[(i+turn)%4+1]);
  face([root,m,tip,at(.46,.061)],leaves[(i+turn)%4+2]);
  if(i%4===0){
   face([tip,at(1.206,.138),at(1.34,.069),at(1.1,-.034)],i?'b9a451':'d6bd6b');
  }
 }
}
// Short ferns spill over broken stone in pairs. Keep some of the bare
// ridge between fronds, particularly under the long bough.
function fern(b,x,y,z,scale,seed){
 const {face}=carpentry(b);
 for(let j=0;j<3;j++){
  const turn=(j-1)*.722+.32*sin(seed),spread=scale*(.71+.438*cos(seed+j)**2);
  const p=(u,d=0)=>[x+spread*(u*turn+d),y+spread*(.987*u-1.684*u*u)-.046,
   z+spread*(u*.78-d*.31)];
  for(let i=0;i<6;i++){
   const a=i/6,t=(i+1)/6,r=(.291-.123*a)*sin(t*2.46);
   face([p(a,-.019),p(t,-.018),p(t,.018),p(a,.019)],'92a457');
   for(const s of [-1,1])face([p(a),p(a+.073,r*.821*s),p(a+.227,r*s),p(a+.101)],leaves[(i+j+seed)%4+1]);
  }
 }
}

// Fallen chips vary in size and partly bury one another. A few grass
// blades grow from their joints instead of covering the whole top.
function rubble(b,x,y,z,size,seed){
 const {face}=carpentry(b);
 for(let k=0;k<5;k++){
  const a=k*2.39+seed,u=x+size*(k*.369-.749),v=z+size*.34*sin(a);
  const r=size*(.183+.174*cos(a+seed)**2),h=y+r*(.39+.541*sin(a)**2);
  const top=mark(b,[u+r*.16,h,v+r*.05],1,.051,1,.13);
  const row=Array.from({length:5},(_,i)=>{
   const t=i*PI*.4+a;
   const point=(d,h,s)=>mark(b,[u+r*1.123*d*cos(t),h,v+r*.926*d*sin(t)],1,cos(t),s,sin(t));
   return [point(1,Math.min(y-.148,water-.026),.13),point(.839,h-r*(.217+.184*cos(i*2.67)**2),.72)];
  });
  for(let i=0;i<5;i++){
   const p=row[i],q=row[(i+1)%5];
   face([p[0],q[0],q[1],p[1]],'405552');
   face([p[1],q[1],top],i%2?'798460':'697958');
  }
  if(k%2===0)for(let i=0;i<4;i++){
   const dir=2.18*i+a,hgt=size*(.184+.213*cos(dir)**2),s=u+.026*i;
   const tip=[s+.554*hgt*sin(dir),h+.792*hgt,v+hgt*.314*cos(dir)];
   const bend=[s+.081*sin(dir),h+.536*hgt,v+.063];
   face([[s-.046,h-.09,v],bend,tip,[s+.048,h-.053,v+.07]],leaves[(i+seed)%4+2]);
  }
 }
}

// Larger, darker blades nearest the viewer. Build the entire shoot off
// the actual toe of the shore, including its bent stalk and the lower fan.
function framingLeaves(b,x,z,y,side,reach,seed){
 const {face}=carpentry(b);
 const stalk=(t,w=0)=>[x+side*reach*(.28*t*t+.09*sin(t*3.1))+w,water+(y-water)*t,z-.293*t+w*.16];
 for(let i=0;i<5;i++){
  const a=i/5,c=a+.2,w=.136-.067*a;
  face([stalk(a,-w),stalk(a,w),stalk(c,w-.015),stalk(c,-w+.015)],'254839');
  face([stalk(a,-w),stalk(a,-w+.029),stalk(c,-w+.043),stalk(c,-w+.015)],'a59e54');
 }
 for(let i=0;i<13;i++){
  const a=i*2.409+seed,t=.612+.388*(i%4)/3;
  const base=stalk(t),l=reach*(.593+.43*sin(a*2.94)**2);
  const spread=(i%4===1?-.497:.724+.223*cos(a))*side;
  const end=[base[0]+l*spread,base[1]+l*(.457*sin(a)-.328),base[2]+l*.468*cos(a)];
  blade(b,base,end,l*(.249+.149*sin(a)),l*(.149+.102*sin(i)**2),-.324*side,
   ['195148','2a6852','316f4d','518446','315e41'][i%5],a);
 }
}

export function spitGarden(b){
 rocks(b,[[230.77,-105.73,1.67,2.28,.73,4,1.11],[232.23,-106.78,1.94,1.76,1.08,1,.85],
  [233.64,-107.14,1.31,.89,.32,3,.67],[230.79,-110.41,2.13,2.36,1.53,6,.91],
  [232.63,-114.68,3.43,3.26,1.83,4,1.24],[237.04,-111,3.46,3.36,1.32,8,1.1]]);
 shelf(b,229.93,.97,-103.97,1.11,1.13,6);
 shelf(b,230.94,.47,-103.04,1.08,.65,2);
 shelf(b,232.62,.48,-102.18,.912,.746,5);
 shelf(b,234.35,.316,-101.132,1.142,.862,4);
 shelf(b,239.47,.586,-100.249,1.32,.966,8);
 shelf(b,240.56,.107,-99.453,1.079,.912,3);
 sedge(b,229.75,.94,-103.92,.926,7);
 sedge(b,231.38,.413,-102.886,.814,4);
 sedge(b,234.26,.31,-101.17,.691,2);
 sedge(b,239.43,.58,-100.16,.93,4);
 bamboo(b,232.28,-115.44,4.67,-1,1.041);
 bamboo(b,236.82,-112.72,4.018,1,.927,2);
 fern(b,230.194,1.019,-103.748,.807,2);
 fern(b,232.663,.514,-102.431,.659,6);
 fern(b,239.267,.598,-100.362,.799,1);
 rubble(b,231.575,.011,-102.687,.65,7);
 rubble(b,234.48,.01,-100.963,.801,3);
 rubble(b,238.87,-.089,-99.749,.847,1);
 rubble(b,241.23,-.151,-99.21,.761,7);
 framingLeaves(b,232.681,-115.25,3.572,1,2.742,4);
 framingLeaves(b,235.952,-113.592,3.028,-1,2.36,5);
}
export function terraces(b){
 rocks(b,[[211.4,-142.3,5.39,4.4,4.15,2,1.76],[207.61,-136.8,3.71,3.66,3.61,3,1.53],
  [220.41,-142.6,5.22,3.83,3.12,7,1.411],[231,-141.2,4.72,2.54,2.4,9,1.24]]);
 shelf(b,211,1.27,-135.96,1.624,1.16,7);
 shelf(b,212.34,.46,-134.914,1.24,.86,3);
 shelf(b,214.45,.723,-136.463,1.12,.724,8);
 shelf(b,217.05,1.047,-137.713,1.542,.773,2);
 shelf(b,219.97,.498,-138.343,1.918,.687,4);
 sedge(b,211.087,1.23,-135.83,.917,5);
 bamboo(b,218.56,-139.381,4.13,1,.827,2);
 fern(b,211.161,1.321,-135.711,1.01,6);
 fern(b,216.911,1.08,-137.683,.697,1);
 rubble(b,212.973,.43,-135.064,.808,4);
 // A stepped crib of stone courses follows the wall of the upper loft.
 const {face}=carpentry(b),at=frame(214.37,2.24,-139.47,-.376);
 for(let row=0;row<5;row++){
  const v=1.91+.122*row,top=-.265-.446*row;
  for(let k=0;k<9;k++){
   const x=-3.768+.786*k+.149*sin(1.61*row),r=x+.771;
   const sill=v+.081*cos(1.61*k+row);
   face([at(x,top,sill),at(r,top,sill),at(r,top-.465,sill+.077),at(x,top-.465,sill+.077)],
    ['4c6657','376165','435b54','35575b'][(row+k)%4]);
   face([at(x,top,sill),at(r,top,sill),at(r,top,sill-.28),at(x,top,sill-.28)],
    k%3?'809062':'687b4a');
  }
 }
}

export function ferryWest(b){
 rocks(b,[[218,-78.9,4.2,2.8,1.86,3,1.56],[221.85,-77.36,2.14,1.78,.79,5,.9],
  [214.2,-83.71,2.2,3.6,1.51,7,1.2],[213.72,-88.15,1.36,2.1,.64,8,.94]]);
 bamboo(b,218.04,-79.86,4.58,-1,1.09);
 bamboo(b,214.11,-86.42,5.38,1,.816);
 shelf(b,214.48,1.18,-86.03,1.34,1.46,3);
 sedge(b,214.72,1.21,-85.982,1.222,3);
 shelf(b,221.65,.98,-78.99,1.17,.83,1);
 bamboo(b,222.31,-78.67,3.742,1,.948,2);
 framingLeaves(b,214.034,-85.314,3.41,1,1.988,2);
 framingLeaves(b,217.678,-79.421,4.56,1,2.877,7);
 framingLeaves(b,220.944,-78.834,3.22,-1,2.18,8);
 fern(b,214.601,1.18,-85.687,.882,2);
 rubble(b,214.665,.247,-87.17,.853,3);
}
export function ferryEast(b){
 rocks(b,[[243.3,-84.18,3.48,3.22,1.28,6,1.4],[241.44,-87,2.13,2.3,.54,1,1.16],
   [238.89,-84.65,1.12,1.29,.18,9,.8],[248,-83.16,2.86,2.01,.41,4]]);
 bamboo(b,240.03,-85.13,4.79,-1,.892);
 bamboo(b,243.12,-88.07,3.82,1,.969,2);
 shelf(b,239.48,.71,-85.24,1.291,1.03,4);
 sedge(b,239.76,.684,-85.17,.975,4);
 shelf(b,241.47,1.17,-88.38,1.317,1.41,5);
 framingLeaves(b,240.232,-84.119,3.668,-1,2.352,1);
 framingLeaves(b,243.127,-83.447,4.571,-1,2.874,2);
 fern(b,239.371,.773,-85.081,1.185,2);
 rubble(b,239.075,.103,-86.73,.667,7);
}
export function highSteps(b){
 rocks(b,[[219.97,-104.51,2.61,2.11,1.32,4],[221.48,-106.17,1.83,1.52,1.57,1,.93],
  [221,-109.31,1.28,1.86,2.18,5,1.1],[221.67,-112.47,.77,1.37,1.32,9,.61]]);
 bamboo(b,221.07,-108.54,3.75,-1,.697,2);
 const {face}=carpentry(b);
 // The stone flight turns as it descends; each exposed riser reaches the
 // next tread, with separate worn noses, landings and a tapered cheek.
 const h=i=>.072+1.313*i/7;
 const step=(i,t,y,offset=0)=>[218.194+2.038*i/7+.172*sin(i*.451)+t*(.838+.034*sin(i)),y,
  -100.111-2.534*i/7+.094*sin(i*.711)+.139*t+offset];
 for(let i=0;i<8;i++){
  const j=i+.996,top=h(i),bottom=i?h(i-1):water-.22;
  const tread=(u,y=top)=>step(i,u,y),back=(u,y=top)=>step(j,u,y);
  const split=-.586+.883*sin(i*2.37)**2;
  for(const [l,r]of [[-1,split],[split+.018,1]]){
   face([tread(l),tread(r),back(r),back(l)],i%2?'a89e74':'908c68');
   face([tread(l,top-.043),tread(r,top-.043),tread(r),tread(l)],'b4aa7e');
   face([tread(l,bottom),tread(r,bottom),tread(r,top-.043),tread(l,top-.043)],'505b51');
  }
  for(const s of [-1,1]){
   const y=top+.148,w=1.14*s;
   face([tread(s,y),back(s,y),back(w,y),tread(w,y)],i%3?'788457':'849353');
   face([tread(s,top),tread(s,y),back(s,y),back(s,top)],'496056');
   face([tread(s,bottom),tread(s,y),tread(w,y),tread(w,bottom)],'5d704f');
   face([tread(w,y),back(w,y),back(w,water),tread(w,water)],'3b5c52');
  }
  if(i===2||i===4||i===6)fan(b,tread(i===4?1.113:-1.137,top+.11),.376,i,6);
 }
 shelf(b,217.16,.43,-100.66,.867,.821,7);
 shelf(b,220.9,.68,-101.91,.851,.639,3);
 shelf(b,222.22,.41,-102.47,.814,.62,8);
 rubble(b,216.769,.147,-100.738,.69,1);
 rubble(b,221.147,.219,-101.546,.639,4);
 fern(b,217.214,.556,-100.751,.837,3);
 fern(b,220.789,.762,-101.919,.747,6);
 framingLeaves(b,221.573,-109.374,2.893,-1,1.416,4);
}
export function westSpur(b){
 rocks(b,[[205.8,-122.21,5.62,7.15,4.7,4,1.82],[208,-117,4.42,3.52,2.76,5,1.57],
   [207.6,-112.2,4.12,3.19,1.45,2,1.13],[205.48,-108.8,2.32,3.2,.93,3,.86],
   [203.6,-103.3,3.51,3.9,2.49,7,1.4],[207.8,-129.3,4.27,4.41,2.5,8,1.41]]);
 bamboo(b,207.53,-114.66,4.33,-1);
 shelf(b,211.33,1.12,-118.31,2.18,1.85,4);
 bamboo(b,211.75,-117.91,4.13,1,.828);
 shelf(b,210.94,1.38,-123.49,1.38,1.43,1);
 bamboo(b,210.29,-124.31,4.65,1,.781,2);
 framingLeaves(b,210.687,-123.51,4.349,1,1.41,5);
 framingLeaves(b,211.627,-118.772,3.416,1,2.318,1);
 fern(b,211.627,1.121,-118.434,.96,1);
}
export function wetShore(b){
 rocks(b,[[249.4,-91,3.31,2.1,.67,3,1.1],[252.96,-90.83,2.61,2.24,1.52,7,1.3],
  [255.6,-91.96,1.67,1.87,.68,9,.75],[257.56,-91.94,.91,1.49,.11,2,.74],
  [260.24,-87.3,3.88,2.02,1.42,6,1.47],[264.24,-84.83,2.66,1.53,.66,5,.92]]);
 bamboo(b,259.78,-87.11,3.38,-1,.921,2);
 bamboo(b,250.71,-91.642,3.71,-1,.918);
 shelf(b,249.31,.18,-92.21,1.211,.711,4);
 shelf(b,279.7,.74,-86.114,1.284,1.206,7);
 bamboo(b,279.86,-86.22,4.683,-1,.856,2);
 sedge(b,249.22,.129,-92.25,1.18,4);
 framingLeaves(b,251.103,-91.827,3.331,-1,2.44,4);
 framingLeaves(b,260.205,-88.466,4.376,-1,2.368,6);
 framingLeaves(b,279.39,-85.836,4.622,-1,2.167,5);
 fern(b,249.236,.151,-92.123,.941,4);
}

// A natural opening beside the low passage. The rock curves up from two
// submerged feet. The opening stays over water rather than inviting a turn.
export function moonArch(b){
 const {face}=carpentry(b);
 rocks(b,[[250.8,-105.19,2.24,1.98,1.55,4,.96],[257.35,-102.33,1.64,2.03,.98,3,.94],
  [254.2,-105.8,1.62,1.18,.56,7,.91],[252.1,-101.04,1.34,1.16,.38,5,.68]]);
 let prev;
 for(let i=0;i<=16;i++){
  const t=i/16,a=t*PI,q=sin(a),x=254.08-3.21*cos(a),z=-105.19+2.86*t;
  const r=1.23+.201*cos(2.41*i)+.496*(1-q)+.147*sin(i*1.331),h=water+.14+5.38*q+.31*sin(3*a);
  const row=Array.from({length:9},(_,k)=>{
   const theta=k*2*PI/9,u=r*cos(theta)*(1+.106*sin(i+k));
   return mark(b,[x-u*cos(a),h+u*q,z+.945*r*sin(theta)],1,-cos(a)*cos(theta),q*cos(theta),sin(theta));
  });
  if(prev)for(let j=0;j<9;j++){
   const k=(j+1)%9;
   face([prev[j],row[j],row[k],prev[k]],jade[[5,4,2,1,0,1,2,3,4][j]],0,.92+.114*sin(i*1.69+j));
  }
  if(prev){
   // Wrinkled lips run with the arch, not across the empty opening.
   const seam=(q,k,t)=>{const p=interp(q[k],q[k+1],t);p[2]+=.026;return p;};
   for(let k=0;k<3;k++){
    const a=.42+.33*sin(i*.516+1.615*k),p=.42+.33*sin((i-1)*.516+1.615*k);
    face([seam(prev,k,p),seam(row,k,a),seam(row,k,a+.09),seam(prev,k,p+.072)],
     k===1?'94a54c':k?'347c72':'cad464');
   }
  }
  if(i===3||i===7||i===12)fan(b,row[0],i===3?1.27:.89,i);
  if(i>1&&i<15&&i%3!==0){
   const p=row[1],drop=.85+.477*cos(i*3.113)+.416*sin(.59*i);
   fan(b,p,.71+.281*sin(i),i+2,6);
   const vine=(v,x=0)=>[p[0]+.113*sin(v*5)+x,p[1]-drop*v,p[2]+.318*v];
   for(let j=0;j<6;j++){
    const s=j/6,t=s+.166;
    face([vine(s),vine(t),vine(t,.038),vine(s,.036)],'9b9d46');
    face([vine(s),vine(s+.09,(j%2?1:-1)*.181),vine(s+.229,.056)],leaves[(j+i)%5+1]);
   }
  }
  prev=row;
 }
}
export function eastRidge(b){
 rocks(b,[[275,-116.18,2.81,3.89,3.4,3,1.17],[275.32,-112.44,1.62,2.55,1.88,5,1.04],
  [274.08,-111.5,1.3,1.68,.32,2,.77],[275.04,-122.12,2.81,2.95,1.32,7,1.27],
  [277.28,-116.16,1.44,2.77,.46,9,.82]]);
 bamboo(b,275.66,-116.5,5.27,1);
 shelf(b,275.65,.713,-127.12,1.783,1.892,5);
 bamboo(b,275.5,-127.418,4.918,-1,.97);
 sedge(b,274.61,.652,-127.721,1.16,6);
 framingLeaves(b,275.244,-126.344,4.12,-1,2.73,4);
 framingLeaves(b,273.804,-115.936,4.377,1,2.069,5);
}

export function streamHead(b){
 rocks(b,[[251.2,-153.91,6.28,6.4,3.28,5,1.87],[256.44,-155.2,4.95,3.2,5.3,4,1.35],
  [261.2,-157,5.19,3.1,4.15,1],[265.52,-156.67,4.65,3.21,4.47,2,1.4],
  [267.48,-154.37,2.29,2.57,1.72,8,1.22],[280.72,-150.45,4.33,4.71,4.22,7,1.38],
  [283.31,-146.03,3.6,3.62,1.69,8,1.71]]);
 shelf(b,257.51,1.25,-152.91,1.72,1.18,4);
 shelf(b,260.462,.76,-154.34,.939,.784,4);
 shelf(b,261.45,.098,-153.864,.814,.724,5);
 shelf(b,263.871,.344,-153.783,.893,.703,4);
 shelf(b,266.437,.324,-152.39,1.32,1.216,7);
 bamboo(b,257.14,-153.14,4.01,-1,.765,2);
 fern(b,257.193,1.251,-152.688,.997,4);
 fern(b,266.139,.416,-152.242,.793,3);
 rubble(b,258.239,-.173,-152.081,.983,1);
 rubble(b,265.146,.049,-152.42,.857,7);
}
export function cascade(b){
 fallingWater(b);
}
