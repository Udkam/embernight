import {carpentry,interp} from './festival-joinery.js';
import {bindweed} from './petal-trellis.js';
import {gradeProfile} from './graded-path.js';

const {sin,cos,PI,min,max,floor}=Math;
const dry=['45312d','976444','614034','3a2e29'];
const wet=['313632','6d7746','42574a','2c3637'];

// Split the cork into overlapping scales. Only the loose outer edge curls
// upward. The other side beds into the same surveyed bark as the walk.
function peel(face,rows,s,first,last,reach,lift,moss){
 let prior;
 for(let i=first;i<=last;i++){
  const {at,d}=rows[i],t=(i-first)/(last-first);
  const f=sin(t*PI)**.68,bow=f*(.83+.17*sin(2.6*d+s));
  const width=reach*bow,lip=1.077+width*(.69+.23*cos(1.47*d));
  const point=(u,h)=>at(u*s,h);
  const edge=point(lip,-.174+f*(.18+lift*t*1.42));
  const skin=[point(.915-width,-.052+.079*f),
   point(.965-.86*width,-.028+.069*f),point(1.025-.234*width,-.087+.119*f),
   edge,point(.994+width*.28,-.306-.15*f)];
  if(prior)for(let j=0;j<4;j++){
   const colours=moss&&t>.21&&t<.92?wet:dry;
   face([prior[j],prior[j+1],skin[j+1],skin[j]],colours[j],0,.87+.138*sin(1.41*d+j));
  }
  if(moss&&i===Math.round(first+.59*(last-first)))moss(edge,s,i);
  prior=skin;
 }
}

// The heart of a snapped limb is recessed inside a lifted crescent of
// callus. The rings gradually turn off-centre as they approach the pith.
function burl(face,rows,k,s,size){
 const count=11,centre=1.202,origin=rows[k].at(centre*s,.124*size);
 let outer;
 for(const [r,lift,col]of [[1,-.48],[.87,.151,'4f362d'],[.69,.293,'865435'],
  [.52,.268,'b3814e'],[.37,.193,'543429'],[.192,.156,'97623d']]){
  const ring=Array.from({length:count},(_,i)=>{
   const a=i*PI*2/count,t=size*r*(1+.128*sin(3*a)+.061*cos(5*a));
   const u=centre+s*.031*r+.29*sin(a)*t;
   const h=min(lift*size+.12*sin(a)*t,.022+max(0,u-1.117)*2.43);
   const d=k+(t*cos(a)+.19*r*size)/rows[1].d,j=floor(d);
   return interp(rows[j].at(s*u,h),rows[j+1].at(s*u,h),d-j);
  });
  if(outer)for(let i=0;i<count;i++){
   const j=(i+1)%count;
   face([outer[i],outer[j],ring[j],ring[i]],col,0,.91+.17*cos(i*.61));
  }
  outer=ring;
 }
 for(let i=0;i<count;i++)face([outer[i],outer[(i+1)%count],origin],'302828');
}

// Shallow root forks rise through different joints in the stone. The
// height follows the shared grade, even where the main trunk is buried.
function fingers(face,rows,plan){
 for(const [start,tip,heel]of [[3,-1.13,-.63],[1,.09,-.36],[2,1.087,.56]]){
  let prior;
  for(let i=start;i<=9;i++){
   const t=(i-start)/(9-start),s=sin(PI*t);
   const u=tip+t*(heel-tip)+.127*s*sin(6.1*t+tip);
   const w=.012+.151*s**.7;
   const row=[[-1,0],[-.32,.038],[.15,.043],[1,.008]].map(([a,h])=>{
    const [x,,z]=rows[i].at(u+a*w);
    return [x,gradeProfile(plan,x,z).floor+h+.004*s-.048*t**8,z];
   });
   if(prior)for(let j=0;j<3;j++)
    face([prior[j],prior[j+1],row[j+1],row[j]],dry[j]);
   prior=row;
  }
 }
}

// A few fragments of celadon and drops of sap caught between scales.
// The amber pigment receives the local highlight in ridgeSurface.
function flecks(face,rows){
 for(const [i,u]of [[11,-.59],[18,.44],[29,.62],[37,-.65],[47,.57],[57,-.48]]){
  const at=(t,w,h)=>interp(rows[i].at(u+w,h),rows[i+1].at(u+w,h),t);
  const centre=at(.58,0,.046);
  const rim=[at(.11,-.028,.033),at(.37,.071,.034),at(.91,.013,.032),at(.82,-.056,.034)];
  for(let j=0;j<4;j++)face([centre,rim[j],rim[(j+1)%4]],j%2?'b06031':'eb8732');
  if(i%2===0)continue;
  const a=at(.023,.046,.036),b=at(.62,.151,.038),c=at(.92,.082,.037);
  face([a,b,c],'71918b');
  face([a,b,at(.22,.174,.036)],'a2a58a');
 }
}

export function growRind(batch,rows,plan){
 const {face}=carpentry(batch),{leaf}=bindweed(batch);
 function sprig(p,s,i){
  const a=s*1.49+.48*sin(i);
  leaf(p,.41,a+.71,i,.23);
  leaf(p,.31,a-.72,i+1,.09);
  // Three pointed scales around one unopened bud.
  const [x,y,z]=p;
  for(let j=0;j<3;j++){
   const v=a+2.09*j,u=.097*cos(v),w=.097*sin(v);
   const tip=[x+.71*u+.06,y+.224+.052*cos(v),z+.88*w+.058*s];
   const ridge=[x+u,y+.093,z+w];
   for(const side of [-1,1])face([p,[x+u*.52+side*w*.57,y+.073,z+w*.52-side*u*.57],
    tip,ridge],side<0?'6f7545':'b09554');
  }
 }
 for(const [s,a,b,w,h,moss]of [
  [1,8,17,.47,.19],[1,14,23,.26,.34,1],[1,21,29,.36,.08],
  [1,25,38,.53,.16],[1,34,41,.25,.37,1],[1,39,51,.37,.18],
  [1,49,58,.28,.12,1],[1,54,65,.48,.204],
  [-1,9,21,.37,.28],[-1,17,25,.31,.12,1],[-1,23,33,.22,.18],
  [-1,31,44,.39,.27,1],[-1,39,49,.27,.13],[-1,46,56,.48,.22],
  [-1,54,64,.29,.29,1]])peel(face,rows,s,a,b,w,h,moss&&sprig);
 for(const [i,s,size]of [[16,-1,.64],[32,1,1.06],[58,1,.69]])burl(face,rows,i,s,size);
 fingers(face,rows,plan);
 flecks(face,rows);
}
