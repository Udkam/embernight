import {Group} from '../../vendor/three.min.js';
import {marks} from './star-exchange.js';
import {carpentry,frame,interp,stain} from './festival-joinery.js';
import {shaleSurface} from './shale-glaze.js';
import {mountFault} from './fault-line.js';

const {sin,cos,PI,abs}=Math;
const twopi=2*PI;
const salt=n=>{const x=78231.374*sin(n*10.617+.713);return x-Math.floor(x);};

// Cleaved strata. A cut splits the near face and climbs obliquely to the
// crest. The pyrite seam never projects a free-standing vertical shape.
function cliff(b,x,y,z,w,d,h,a,seed,iron=false){
 const at=frame(x,y,z,a),{face}=carpentry(b);
 const lean=(iron?.231:.56)*w;
 const ring=(angle,t,k)=>{
   const r=.947+.081*sin(angle*3+seed)-.032*t;
   const incline=(1+.144*cos(angle+.35)+.066*sin(angle*2.31));
   const crest=t*h*incline;
   return at((w*r*cos(angle)+lean*t)*(1-t*.249),crest,d*(r*sin(angle)*(1-.41*t)+.134*t)+.08*sin(k*2.31));
 };
 const n=iron?8:9;
 const point=(i,t)=>ring(twopi*(i%n)/n,t,i%n);
 const band=(q,k,col,l=0)=>{
   for(let i=0;i<n;i++){
     const c=Array.isArray(col)?col[i%col.length]:col;
     face([point(i,q),point(i+1,q),point(i+1,k),point(i,k)],c,l,.83+.28*salt(i*17+seed));
   }
 };
 band(-.07,.33,['272838','2a2939','363342']);
 band(.33,.365,iron?'86674a':'54475b');
 band(.365,.776,['3f3b4c','494559','353345']);
 band(.776,.796,iron?'c58d4e':'786273',iron?.138:0);
 band(.796,1,['515066','676478','48475b']);
 const mid=at(lean*.63,h*1.044,-d*.061);
 for(let i=0;i<n;i++){
   const p=point(i,1),q=point(i+1,1);
   face([p,q,mid],iron?(i%3?'695763':'9b826e'):(i%3?'706780':'575771'),.021);
   if(i%3===2){
     const line=interp(p,q,.41),cut=interp(mid,q,.27);
     face([p,line,cut,interp(cut,p,.25)],'252032');
     face([p,line,interp(line,mid,.091)],iron?'f1c078':'c1ad9d',iron?.19:.019);
   }
 }
}
function meteors(b,o){
 for(const [i,[x,z,r]] of o.props.entries()){
   const a=i?-.826:-.405;
   const at=frame(x,.0,z,a);
   // Low deposited fragments flank the cut, inside the collision rock.
   cliff(b,x-r*.188,-.19,z+.07,r*.88,r*.94,1.27+.14*i,a,974+i,true);
   cliff(b,...at(r*.597,-.21,r*.18),r*.491,r*.53,.825,a+.106,988+i,true);
   cliff(b,...at(-r*.379,-.189,r*.536),r*.48,r*.412,.584,a-.137,991+i);
 }
}

export function starCourt(batch,mat){
 const b=batch(),{face}=carpentry(b);
 for(const [x,z] of marks){
   const at=frame(x,0,z);
   const point=(i,r,h)=>at(cos(i*PI/2)*r,h,sin(i*PI/2)*r);
   for(let i=0;i<4;i++){
    const wall=(r,h,q,v,colour,lit)=>face([point(i,r,h),point(i+1,r,h),point(i+1,q,v),point(i,q,v)],colour,lit);
    wall(1.31,.013,1.194,.065,i%2===0?'756779':'464056');
    wall(1.194,.065,1.146,.068,'b09b81',.031);
    wall(1.146,.068,.94,.006,i===2||i===3?'31263b':'645466');
    wall(.946,.006,.389,.011,'261d32');
    wall(.39,.011,.342,.029,'af7652');
    const a=point(i,.342,.03),p=point(i,.97,.019),u=point(i+1,.124,.016);
    face([a,p,u],'b69768',.105);
    face([point(i,1.276,.073),point(i+1,1.003,.071),point(i,1.057,.076)],'7f6e72');
   }
 }
 return b.bake(mat);
}

function paperVeil(batch,mat){
 const b=batch(),{face}=carpentry(b);
 const at=frame(0,.092,0,.674);
 for(let k=0;k<11;k++){
   const p=(i,u)=>at(-1.217+.216*i,.019+.047*sin(i*4.093)+.041*abs(u),u*(.336+.131*salt(i+53)));
   face([p(k,-1),p(k+1,-1),p(k+1,1),p(k,1)],k%3?'bcb0ac':'887985',.088);
   if(k%2===0)face([p(k,.54),p(k+1,.51),p(k+1,.69)],'e3d5c2',.16);
 }
 return b.bake(mat);
}
export function mountSummit(o,batch,light){
 const group=new Group(),bed=batch(),stone=batch(),skin=shaleSurface(o,light),mat=light.material();
 group.name='iron-night';group.position.set(o.x,0,o.y);
 bed.cap(o.edge,-.021,stain('393444'));meteors(stone,o);
 if(mat.uniforms)mat.uniforms.printGain={value:0};
 const paper=paperVeil(batch,mat);
 group.add(mountFault(o,batch,light,skin.crown),bed.bake(skin.mat),stone.bake(mat),starCourt(batch,mat),paper);
 return {group,lamps:[],draw(s,t,f){
   const phase=skin.update(s,t,f.reduced);
   paper.visible=phase?.decoy>=0;
   if(paper.visible){const [x,z]=marks[phase.decoy];paper.position.set(x,0,z);}
 }};
}
