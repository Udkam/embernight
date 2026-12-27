import {passHalfWidth,scrollSize} from './spring-scroll-terrain.js';

const {abs,min,max,sin,cos,sqrt,exp}=Math;
const sat=x=>min(1,max(0,x));
function smooth(x){const t=sat(x);return t*t*(3-2*t);}

// Longitudinal cuts through a schist wall. The north and south toes
// split at different intervals. Close pairs make the lip of a fault,
// the longer spans carry the broad planes between them.
const cut=[
 // station, back and front bedding, top profile
 [0,-.23,.19,.64],[.036,-.42,.45,.67],[.083,-.53,.79,.798],
 [.196,-.77,.94,.831],[.23,-.867,.914,.768],[.258,-.623,.68,.692],
 [.31,-.616,.587,.78],[.344,-.72,.651,.842],[.488,-.788,.873,.92],
 [.529,-.857,.97,.891],[.639,-.96,.996,.917],[.664,-.872,.63,.906],
 [.742,-.586,.68,.976],[.836,-.78,.792,.995],[.934,-.68,.655,1],
 [.978,-.54,.477,.941],[1,-.28,.16,.86]
];
// Height, longitudinal shear, undercut, fracture. Narrow off-axis
// terraces cast their own shadows on the cleaved faces below.
const beds=[
 [0,0,1,0],[.083,.006,.998,-.018],[.17,.021,.941,.017],
 [.294,.067,.776,-.034],[.329,.073,.732,-.024],[.342,.054,.83,.026],
 [.376,.052,.852,.021],[.481,.096,.768,.003],[.59,.128,.705,-.021],
 [.646,.152,.624,-.029],[.651,.136,.711,.048],[.67,.133,.737,.035],
 [.813,.179,.645,.008],[.909,.216,.492,-.018],[.924,.194,.572,.033],
 [.975,.201,.54,.009],[1,.216,.486,0]
];
const n=cut.length,last=beds.length-1,top=(last+1)*2*n;
const ribs=9,steps=5;
const toeProfile=[[-.26,-.53,0],[-.17,-.32,.83],[0,-.138,1],[.084,.016,.51],[.32,.15,0]];
const farToe=[.09,1.13,.67,.25,-.08];
const courses=43,levels=31;
// The first and last rows are sunk below the actual paper. The middle
// two span the chipped nose of the outcrop and its smaller lower ledge.
const scree=[[1.06,-.32],[.76,.96],[.48,.72],[.405,.34],[.114,.253],[0,-.22]];
const stations=10;
export const cragVertices=2*(top+2*n)+courses*levels+4*ribs*steps+8*stations*scree.length;

function lateral(a,u,v){
 const d=max(0,abs(u)-a.length*.5);
 return max(-.994,min(.994,v))*sqrt(max(0,a.r*a.r-d*d));
}
function layout(data,a,perch){
 const near=perch.sign,far=-near,over=near*a.ux>0;
 const end=a.length*.5+.988*a.r,run=a.length*.5+a.r-passHalfWidth;
 const x=a.x-scrollSize*data.i,z=a.z-scrollSize*data.j;
 const salt=sin((data.seed&1023)*.29+.171*x-.373*z);
 return {near,far,over,end,run,x,z,salt,perch};
}
function slab(q,lo,hi,offset,width,height,lean,phase,ceiling,shelf=false){
 return {sign:q.near,lo,span:hi-lo,offset,width,height,lean,phase,ceiling,shelf,seed:phase+q.salt};
}
function prow(q){
 // At 3.37 scale the tail extends 2.06 m behind the feet during the
 // crouch. On an east-facing lip, keep the takeoff side low instead.
 const toe=abs(q.perch.u)+2.17;
 if(q.end-toe<=1.61)return null;
 const ceiling=q.over?q.perch.y-.65:Infinity;
 const height=min(10.38-.22*q.salt,max(q.perch.y-.55,(q.end-toe)*2.603));
 return slab(q,toe,q.end,-.048,.984,height,0,5.14,ceiling);
}
function station(w,line,side,k,emit){
 const {sign,lo,span,offset,width,height,lean,phase,ceiling,shelf,seed}=w;
 const [h,slip,swell,lip]=beds[line];
 const [p,back,front,valley]=cut[k];
 const split=side?front:back,vary=sin(seed+3.713*p+side*.91);
 const grit=sin(k*3.61+h*5+phase);
 const gully=exp(-((p-.61+.068*h+.043*sin(phase+3*h))**2)*103);
 const twin=exp(-((p-.207+.119*h)**2)*79);
 const breakage=.13*twin+.077*gully;
 const rise=valley+.036*vary+.019*cos(.71*k+phase)-.038*side-breakage;
 // Each shoulder dips into the saddle. The high end of the ledge
 // nests in the larger mountain while the stream end goes under the
 // supporting spine. Leave a sloping fan in front of the main divide.
 const wind=!shelf;
 const across=side?1:-1;
 const foot=1-smooth((h-.018)/.36);
 const rake=wind?.296:.2;
 const leanOut=smooth(.08+.92*h);
 const shear=rake*leanOut+.44*(slip-.216*h)*sin(Math.PI*p);
 const long=p+shear*(.793-p)+.003*grit-.029*sin(Math.PI*p)*h+
  .022*sin(h*2.819+seed+side)*sin(p*2.61);
 const retreat=wind?.109*foot+.052*leanOut:.064*foot;
 const along=lo+span*sat(long)*(1-retreat);
 const score=(p-.63)*.68+(wind?.47:.67);
 const facet=smooth((h-score+.1)/.121)*smooth((score+.216-h)/.147);
 const fissure=(.196*gully+.131*twin+.132*facet)*(1-.61*h);
 const arch=.101*sin(p*4+seed)+.04*sin(p*9.17+phase);
 const exposure=smooth(1.36*sin(5*p+phase+3*h));
 const dip=1-(wind?.717:.683)*h**.81;
 const spread=dip-fissure+exposure*(swell-1+.50*h)*.23;
 const shift=shelf?lean:sign*(.196+.467*smooth((p-.33)/.51));
 const v=(offset+shift*h+width*(split*spread+arch*h+.021*grit+
  .45*lip*exposure-.044*p))*(1-.134*foot);
 const seam=.093*(p-.42)+.041*vary+.014*grit+.031*split;
 const tier=h+sin(Math.PI*h)*seam;
 // The first shoulder reaches the ledge in two lower steps. Its crest
 // returns to the old plateau behind the feet.
 const grade=.315+.39*smooth((p+.021)/.322)+.049*p+
  .069*sin(6*p+.42)+.21*smooth((p-.531)/.266);
 const toeDip=.15*across*smooth(1-abs(p-.52)/.49);
 const slope=shelf?.92:(grade-.21*toeDip)*(1-.344*smooth((p-.842)/.168));
 const exposedToe=shelf?.76+.153*sin(6.1*p+seed)-.33*twin-.21*gully-.116*side:1;
 const y=.17+tier*(min(height*rise*slope,ceiling)*exposedToe-.17);
 emit(sign*along,v,y,h);
}

// The crooked pine starts on an actual fault of the high rear wall.
// Sampling the same station avoids rebuilding the page or raycasting
// hundreds of triangles to find its anchor on a distant leaf.
export function cragPine(data,a,perch){
 const q=layout(data,a,perch),wall=prow(q);
 if(!wall||q.over)return null;
 let root=null;
 const side=a.nx>0?0:1;
 station(wall,8,side,10,(u,v,y)=>{
  const d=lateral(a,u,v);
  const x=a.x+a.ux*u+a.nx*d,z=a.z+a.uz*u+a.nz*d;
  const cross=side?1:-1;
  const dx=.8*q.near*a.ux+.6*cross*a.nx,dz=.8*q.near*a.uz+.6*cross*a.nz;
  if(y>4.1)root={x,y,z,dx,dz};
 });
 return root;
}

// A long divide facing two tilted beds beneath the roost. Every slope
// follows the solid footprint and stops before the open pass.
export function crags(data,a,perch,xyz,paint,cliff,indices,start,first,paper){
 const {ux,uz,nx,nz,r,length}=a,half=length*.5;
 const q=layout(data,a,perch),{x,z,salt,near,far,run,end}=q;
 let next=start,face=first;
 function vertex(u,v,y,h){
  const across=lateral(a,u,v);
  const q=next++,k=3*q;
  xyz[k]=x+ux*u+nx*across;xyz[k+1]=y;xyz[k+2]=z+uz*u+nz*across;
  cliff[k]=u;cliff[k+1]=across;cliff[k+2]=h;
  paint[4*q]=.044+.116*h;paint[4*q+1]=.083+.159*h;paint[4*q+2]=.106+.154*h;
 }
 function wall(w){
  if(!w||w.span<.66)return;
  const {height,seed,sign}=w,start=next;
  for(let line=0;line<=last;line++)for(let side=0;side<2;side++)
   for(let k=0;k<n;k++)station(w,line,side,k,vertex);
  // Two lengthwise break lines slope into the saddle. A single centre
  // vertex here would gather all the normals into a conspicuous rosette.
  for(const t of [.24,.715])for(let k=0;k<n;k++){
   const b=start+top-2*n+k,c=b+n;
   const u=cliff[3*b]*(1-t)+cliff[3*c]*t;
   const v=cliff[3*b+1]*(1-t)+cliff[3*c+1]*t;
   const y=xyz[3*b+1]*(1-t)+xyz[3*c+1]*t;
   const q=next++,j=3*q;
   xyz[j]=x+ux*u+nx*v;xyz[j+2]=z+uz*u+nz*v;
   xyz[j+1]=y+min(.043*height,.42)*(t<.5?.49:1)*(.74+.23*sin(8*cut[k][0]+seed));
   cliff[j]=u;cliff[j+1]=v;cliff[j+2]=1;
   paint[4*q]=.218;paint[4*q+1]=.319;paint[4*q+2]=.288;
  }
  function tri(i,j,k){
   indices[face++]=start+i;
   indices[face++]=start+(sign>0?j:k);
   indices[face++]=start+(sign>0?k:j);
  }
  function band(b,c){
   for(let i=1;i<n;i++){tri(b+i-1,c+i-1,b+i);tri(b+i,c+i-1,c+i);}
  }
  for(let line=0;line<last;line++){
   const b=2*n*line,c=b+2*n;
   band(b,c);band(c+n,b+n);
   tri(b,b+n,c);tri(b+n,c+n,c);
   tri(b+n-1,c+n-1,b+2*n-1);tri(b+2*n-1,c+n-1,c+2*n-1);
  }
  band(top-2*n,top);band(top,top+n);band(top+n,top-n);
  for(const end of [0,n-1]){
   const a=top-2*n+end,b=a+n,c=b+n,d=c+n;
   // Continue the side wall's directed lower edge. Flipping only the
   // last two triangles casts an isolated black wedge on the sunny cap.
   if(end){tri(a,c,d);tri(a,d,b);}
   else{tri(a,d,c);tri(a,b,d);}
  }
 }
 // Broken beds descend into the actual waterline on both banks.
 // These are parts of the same folded mass, with their outer edges
 // tucked below the printed floor and their roots inside the big slab.
 function fan(sign,startU,endU,bank,pitch,height,phase){
  const base=next;
  for(let k=0;k<ribs;k++){
   const p=k/(ribs-1),wave=sin(p*4.17+phase+salt);
   const slash=.13*cos(3.15*k+phase)+.096*sin(1.76*k-phase);
   // The talus below the rising shoulder lies in one direction,
   // stepping down to the exposed water. Keep the crest of the rubble
   // inside the rock; only the raked outer bed breaks the waterline.
   const runout=.22+.61*p+.19*wave+.31*slash;
   const h=height*(sign===far?runout:.15+.674*sin(Math.PI*p)**.65+.19*wave+.54*slash);
   const center=startU+(endU-startU)*p;
   const lip=.8+.094*wave+.119*cos(2.27*k);
   for(let step=0;step<steps;step++){
    const [offset,across,level]=toeProfile[step];
    const along=max(edge,min(end,center+pitch*offset*(.42+p)+.053*wave));
    const cross=bank*max(.09,min(.901,lip+across+.026*sin(1.42*k+step)));
    const j=3*next;
    vertex(sign*along,cross,.29+h*level+.055*wave,level*.52);
    if(sign===far){
     // Several of the toes run uphill. Keep the outwash below the
     // paper at the rim and let the same seam climb the inner slope.
     const bed=paper(xyz[j],xyz[j+2]);
     xyz[j+1]=min(perch.y-.54,bed+farToe[step]*(.57+.47*h)+.074*wave-.026);
    }
    if(!k||!step)continue;
    const a=base+(k-1)*steps+step-1,b=a+steps;
    if(bank*sign<0){
     indices[face++]=a;indices[face++]=b;indices[face++]=a+1;
     indices[face++]=b;indices[face++]=b+1;indices[face++]=a+1;
    }else{
     indices[face++]=a;indices[face++]=a+1;indices[face++]=b;
     indices[face++]=b;indices[face++]=a+1;indices[face++]=b+1;
    }
   }
  }
 }
 // One continuous divide across the far shoulder. Its winding ridge
 // carries two benches, with a low saddle between them. The outwash
 // reaches the actual sheet on all four sides of the surface.
 function divide(){
  const base=next,span=end-edge;
  const crown=min(9.66+.164*salt,3.16+1.84*span,3.78+2.12*r);
  for(let k=0;k<courses;k++){
   const t=k/(courses-1);
   const along=edge+span*t,phase=2.33*salt+.17*along;
   const sweep=.36*sin(4.73*t-1.25)+.066*cos(13.7*t+salt);
   const cleft=.136*cos(8.83*t+salt)-.049*sin(15.06*t);
   // Hold a low ridge under the second downstroke on short spines.
   const flightRun=along+abs(perch.u);
   const ceiling=q.over?Infinity:perch.y+4.71+2.39*smooth((flightRun-8.23)/1.41);
   for(let j=0;j<levels;j++){
    const bank=2*j/(levels-1)-1,across=bank+.07*(1-bank*bank)*sin(6*t+phase);
    const n=3*next,d=across-sweep;
    const fault=.064*sin(4.1*across+phase)+.014*sin(12*across-9*t);
    const root=smooth(t/(.187+.098*smooth(across+.14)))*smooth((1-t)/.17);
    const width=smooth((1-abs(across))/.35);
    const fade=root*width;
    const first=smooth((t-.1+fault)/.252),last=smooth((t-.528+fault)/.276);
    const split=smooth(1-abs(d+.37-cleft)/.183);
    const baseRise=.103+.29*first+.588*last-.053*split;
    const shoulder=smooth((.85-abs(d))/.561);
    const cheek=smooth((.233-d-.05*cos(phase+13*t))/.176);
    const ledge=.132*smooth((t+.21*across-.223)/.136)*(1-last);
    const seam=.018*sin(17*t+9*across)+.011*cos(26*t-5*across+.27*salt);
    const strata=baseRise*(.477+.493*shoulder+.047*cheek)+ledge*shoulder+seam;
    vertex(far*along,far*across,0,sat(strata*fade));
    const land=paper(xyz[n],xyz[n+2]);
    const roof=min(ceiling,land+max(.24,crown-land)*strata);
    xyz[n+1]=land-.215+(roof-land+.215)*fade;
    if(!k||!j)continue;
    const a=base+(k-1)*levels+j-1,b=a+levels;
    indices[face++]=a;indices[face++]=a+1;indices[face++]=b;
    indices[face++]=b;indices[face++]=a+1;indices[face++]=b+1;
   }
  }
 }
 // Follow the semicircular end of the collision shape and continue
 // down its two flanks. Arc length, rather than a stack of horizontal
 // rings, makes the exposed seams run diagonally into the shallows.
 function shoal(sign,from,to,depth,rise,pitch){
  if(half<edge+.6)return;
  const base=next,turn=r*Math.PI*.5,reach=turn+half-edge;
  const phase=8.71*from+salt+.78*sign;
  for(let k=0;k<stations;k++){
   const t=k/(stations-1),split=.5+.5*sin(phase+4.51*k);
   const stone=sin(Math.PI*t)**.49*(.93+.31*cos(7.1*t+phase)-.27*split);
   const run=reach*(from+t*(to-from))+.11*sin(phase+2*k);
   for(let l=0;l<scree.length;l++){
    const [c,h]=scree[l],inset=.026+depth*c*(.84+.16*split);
    const arc=run+pitch*(c-.29)+.049*sin(phase+2.1*k+.72*l);
    const angle=min(turn,max(-turn,arc))/r;
    const u=sign*max(edge,half+(r-inset)*cos(angle)-max(0,abs(arc)-turn));
    const width=sqrt(max(0,r*r-max(0,abs(u)-half)**2));
    const v=(r-inset)*sin(angle)/width;
    const p=3*next,dip=.061+.086*split+.091*(1-stone);
    const creek=sign===near?smooth(1-abs(arc/reach-.341+.066*c)/.141):0;
    const taper=sign===far?.47+.26*smooth((abs(arc)-turn*.7)/2):1;
    const y=h<0?h:rise*h*stone*taper*(1-.924*creek)-dip;
    vertex(u,v,0,max(0,y)*.22);
    const ground=paper(xyz[p],xyz[p+2]);
    xyz[p+1]=min(sign===near?perch.y-.52:Infinity,ground+y);
    if(!k||!l)continue;
    const a=base+(k-1)*scree.length+l-1,b=a+scree.length;
    indices[face++]=a;indices[face++]=sign>0?b:a+1;indices[face++]=sign>0?a+1:b;
    indices[face++]=b;indices[face++]=sign>0?b+1:a+1;indices[face++]=sign>0?a+1:b+1;
   }
  }
 }
 const edge=passHalfWidth+.048;
 divide();
 wall(prow(q));
 // The long diagonal foot ties the beak to the outer slope. It drops
 // below the foot contact patch and never projects into the pass.
 wall(slab(q,edge,end-.13,.184,.786,perch.y*1.31,.032,1.3,perch.y-.51,true));
 const t=min(3.23,(perch.y-.83)*.721);
 fan(near,edge,end,1,.72,t,3.24);
 fan(near,edge+.26*run,end,-1,-.36,t*.82,1.21);
 fan(near,edge+.19*run,end-.08*run,1,-.54,t*.74,.21);
 fan(far,edge+.16*run,end,-far,.44,2.24,-1.51);
 shoal(near,-.957,-.406,.93,.89,.62);
 shoal(near,-.49,.094,1.11,1.24,.36);
 shoal(near,-.022,.557,1.26,1.31,-.81);
 shoal(near,.491,.982,1.04,.71,-.53);
 shoal(far,-.93,-.248,1.13,1.08,-.24);
 shoal(far,-.524,.041,.87,.79,-.47);
 shoal(far,-.094,.397,1.16,.92,.62);
 shoal(far,.341,.876,1.07,1.25,.42);
 return {next,face};
}
