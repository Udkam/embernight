import {areas,tideLand,combatClear,dist,lineDist,clamp} from '../land.js';
import {grovePresent} from './grove-read.js';

const {min,ceil,cos,sin}=Math;
const stock={
 Grove:{outer:[.306,.222,.138],under:[.123,.102,.072],face:[.446,.347,.206],rim:[.667,.561,.342]},
 Ink:{outer:[.219,.291,.273],under:[.116,.159,.171],face:[.492,.553,.463],rim:[.742,.746,.623]},
};
const drawings=new WeakMap();

// The room clips the actor in combat. Outside combat the upper walk, not
// the original gallery graph, decides where a foot can cross its edge.
// p.groveRoot is non-enumerable. Carry it when walking a sample up the
// east shoulder instead of copying a flat set of properties from a save.
function survey(room,p){
 const {groveRoot,freight,bridge,sluice,openRoutes,r:radius}=p;
 const foot={groveRoot,freight,bridge,sluice,openRoutes,floor:0};
 function sample(edge,d,out=0){
  const {nx,ny,x,y}=edge;
  return {x:x+d*ny-out*nx,y:y-d*nx-out*ny};
 }
 function passage(edge,d,r){
  const pad=r+.052;
  if(!combatClear(room.id,p,sample(edge,d,-pad),r))return false;
  foot.floor=0;
  // A point-width survey has at most one step beyond the combat clip.
  // Check the real radius separately before accepting the whole inlet.
  if(r<.02){
   const q=sample(edge,d,.035);
   if(!tideLand.support(q,r,foot))return false;
   foot.floor=q.floor;
   return tideLand.support(sample(edge,d,.17),r,foot);
  }
  const count=ceil((pad+.17)/.131);
  for(let k=0;k<=count;k++){
   const pos=sample(edge,d,-pad+(pad+.17)*k/count);
   if(!tideLand.support(pos,r,foot))return false;
   foot.floor=pos.floor;
  }
  return true;
 }
 function mouth(edge,start,end){
  return {edge,start,end,a:sample(edge,start),b:sample(edge,end),length:end-start};
 }
 const pieces=[];
 for(const [i,edge]of room.bounds.entries()){
  const length=dist(edge,room.edge[(i+1)%room.edge.length]);
  const n=ceil(length/.397);
  let lower=0,opened=passage(edge,0,.011);
  for(let j=1;j<=n;j++){
   const hi=length*j/n,ok=passage(edge,hi,.011);
   if(ok===opened)continue;
   let lo=length*(j-1)/n,up=hi;
   for(let i=0;i<7;i++){
    const mid=(lo+up)*.5;
    if(passage(edge,mid,.011)===opened)lo=mid;else up=mid;
   }
   if(opened)pieces.push(mouth(edge,lower,lo));
   else lower=up;
   opened=ok;
  }
  if(opened)pieces.push(mouth(edge,lower,length));
 }
 // Do not stretch a chord across a corner. Nor should two exits separated
 // by a tongue of solid inkstone turn into one long bar across the bank.
 const gates=[];
 for(const piece of pieces){
  const last=gates.at(-1);
  if(!last||dist(last.at(-1).b,piece.a)>.008)gates.push([piece]);
  else last.push(piece);
 }
 if(gates.length>1&&dist(gates.at(-1).at(-1).b,gates[0][0].a)<.008)
  gates[0].unshift(...gates.pop());
 return gates.filter(parts=>parts.some(({edge,start,length})=>
  length>radius&&[.5,.25,.75].some(t=>passage(edge,start+t*length,radius))));
}

// One off-centre binding, facing into the court. The paper strip creases
// and splits at its dipped end. The straw knot sheds three short fibres.
function binding(x,y,nx,ny,h,paper,paint){
 const point=(t,u,z,c)=>[x+t*ny+u*nx,y-t*nx+u*ny,h+z,c,.918];
 const knots=[];
 function wrap(path){
  let prev;
  for(const [t,u,z,w,top,side]of path){
   const strip=[point(t-w,u,z,top),point(t+w,u,z-.021,side)];
   if(prev)knots.push([...prev,...strip]);
   prev=strip;
  }
 }
 const {under,outer,face,rim}=paint;
 wrap([[-.113,-.092,-.073,.072,under,outer],[-.04,-.034,.037,.077,face,rim],
  [.04,.071,.01,.076,face,outer],[.149,.135,-.136,.068,under,outer]]);
 wrap([[.147,-.102,-.119,.063,outer,under],[.112,-.026,.056,.061,rim,face],
  [-.053,.106,.006,.073,outer,face],[-.115,.121,-.149,.042,under,outer]]);
 if(paper){
  wrap([[-.041,.084,-.01,.112,face,rim],[-.09,.16,-.119,.153,rim,face],
   [-.147,.291,-.207,.126,outer,face],[-.261,.406,-.266,.045,face,outer]]);
  wrap([[-.052,.258,-.19,.051,outer,face],[-.073,.482,-.268,.031,outer,under]]);
 }else for(const i of [-1,0,1]){
  wrap([[-.08,.079,-.013,.042,face,rim],[-.123+i*.063,.161,-.101,.039,outer,face],
   [-.112+i*.131,.33+i*.042,-.228+i*.044,.013,rim,outer]]);
 }
 return knots;
}

function tie(parts,room,p){
 const paper=room.id==='Ink',paint=stock[room.id];
 const length=parts.reduce((n,q)=>n+q.length,0);
 const rows=[];
 let walked=0,knots;
 for(const [i,part]of parts.entries()){
  const {edge,start}=part,count=ceil(part.length/.184);
  for(let j=+!!i;j<=count;j++){
   const step=part.length*j/count,d=start+step,along=walked+step;
   const x=edge.x+edge.ny*d,y=edge.y-edge.nx*d;
   const next=j===count&&parts[i+1]?.edge;
   const nx=next?(next.nx+edge.nx)*.5:edge.nx,ny=next?(next.ny+edge.ny)*.5:edge.ny;
   const q={x,y},clear=tideLand.support(q,.011,p);
   const floor=clear?q.floor:0;
   const run=along/length,swell=clamp(min(along,length-along)/.47);
   const taper=swell*swell*(3-2*swell);
   // Wet paper rests lower than dry straw, especially around the knot.
   const lift=taper*((paper?.218:.267)+.098*cos(6.283*run)+.029*sin(7.71*run+.66));
   const twist=paper?cos(along*5.42+.84):sin(along*12.42);
   const reach=min(along,length-along);
   const bundle=Math.abs(along-.437*length)<.183||reach>.318&&reach<.564;
   const w=(paper?.188:.154)*(.18+.82*taper)*(1+.138*twist)*(bundle?1.18:1);
   const braid=paint.rim.map((v,k)=>paint.outer[k]+(v-paint.outer[k])*(.586+.411*twist));
   const layer=(u,h,c,a)=>[x+nx*u,y+ny*u,floor+h,c,a*taper];
   // A shallow shadow is on the inside of the gate. Only the cord rises.
   // Twists are drawn in material colour, never in the additive attack
   // batch. The paper brightens along a fold, the grass along its twist.
   const base=layer(-.081,.031,paint.under,0);
   const shade=layer(.057,.032,paint.under,.638);
   const end=layer(.248,.031,paint.under,0);
   const lower=layer(-.024,.027+lift-.32*w,paint.under,.917);
   const front=layer(.603*w,.031+lift+.07*w,bundle?paint.under:paint.outer,.972);
   const crest=layer(.336*w*twist,.042+lift+w,bundle?paint.outer:braid,.941);
   const back=layer(-.593*w,.038+lift+.17*w,bundle?paint.under:paint.face,.847);
   rows.push([base,shade,end,lower,front,crest,back]);
   if(!knots&&run>=.437)knots=binding(x,y,nx,ny,crest[2],paper,paint);
  }
  walked+=part.length;
 }
 return {parts,rows,knots};
}

export function inkThresholds(s){
 const room=areas[s.id];
 if(!s.fight||s.fight.id!==s.id||!stock[s.id])return [];
 const hit=drawings.get(s.fight);
 if(hit&&hit.id===s.id&&hit.root===s.p.groveRoot&&hit.bridge===s.p.bridge&&hit.radius===s.p.r)return hit.gates;
 const gates=survey(room,s.p).map(parts=>tie(parts,room,s.p));
 drawings.set(s.fight,{id:s.id,root:s.p.groveRoot,bridge:s.p.bridge,radius:s.p.r,gates});
 return gates;
}

export function paintInkThresholds(s,frame,room,dye){
 if((room.id!=='Grove'&&room.id!=='Ink')||room.id!==s.id||!grovePresent(s,frame))return false;
 if(!s.fight||s.fight.id!==s.id||frame.room!==room.id)return true;
 const alpha=frame.reduced?1:clamp(s.fight.timer*3.182);
 if(alpha<=0)return true;
 for(const {parts,rows,knots}of inkThresholds(s)){
  const distance=min(...parts.map(q=>lineDist(s.p,q.a,q.b)));
  const strength=alpha*clamp((20.23-distance)/2.84);
  if(strength<=0)continue;
  const lit=row=>strength===1?row:row.map(([x,y,z,c,a])=>[x,y,z,c,a*strength]);
  // No depth writes in the transparent dye batch. Lay down each face
  // from end to end before the next. Drawing short sections in turn
  // otherwise exposes a sawtooth of the dark back along the south lip.
  const strips=strength===1?rows:rows.map(lit);
  for(const k of [0,1,3,4,5])for(let i=1;i<strips.length;i++){
   const previous=strips[i-1],here=strips[i];
   dye.ribbon(previous[k],previous[k+1],here[k],here[k+1]);
  }
  for(const knot of knots)dye.ribbon(...lit(knot));
 }
 return true;
}
