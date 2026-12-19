import * as T from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {carpentry,stain} from './festival-joinery.js';
import {teaCoat} from './tea-atlas.js';
import {seam} from './tea-hill.js';
import {ebbEstuarySurface} from './depth.js';

const {sin,cos,min,max}=Math;
const blend=(a,z,t)=>a+(z-a)*t;
const cap=t=>max(0,min(1,t));
const ripple=u=>.033*sin(2.211*u)+.021*cos(u*1.468);

// This is the actual rim of the swept trough. The warm channel is
// still locked unless BOTH original workshop and combat facts hold.
function rim(plan,u,side){
 let low=0,high=6;
 for(let i=0;i<13;i++){
  const d=(low+high)/2,[x,,y]=seam(u,side*d);
  if(gradeProfile(plan,x,y).edge>0)low=d;
  else high=d;
 }
 const [x,,y]=seam(u,side*high);
 return {u,d:side*high,h:gradeProfile(plan,x,y).floor};
}

export function coldWall(b,plan){
 const {face,beam}=carpentry(b);
 // On the shady side of the pass an old ice pocket has been opened to
 // sell the last of the winter. Keep a mud skin under the straw cover.
 const lip=u=>blend(-.174,.176+.36*sin(.223*u-.61)+.142*sin(.7*u-.334)+ripple(u),cap((36.31-u)*.214));
 const frost=u=>cap((u-5.47)/4)*cap((30.14-u)/4.76)*(.84+.13*sin(u*.636)+.04*cos(u*1.631));
 const edge=(p,off,h)=>seam(p.u,p.d+off,h);
 const seamAt=(p,f)=>edge(p,-.016+.208*f,blend(p.h-.16,lip(p.u),f));
 let back,front;
 for(let i=0;i<=74;i++){
  const u=blend(1.73,35.84,i/74),a=rim(plan,u,1),z=rim(plan,u,-1);
  if(back){
   const line=(a,b,colour,k=1)=>face([a(back),a(b),a(b,true),a(back,true)],colour,0,k);
   for(const [f,g,c] of [[-.75,.158,'2d3027'],[.158,.25,'46402f'],[.25,.841,'51412b'],[.841,1,'6b5335']])
    line((p,top)=>seamAt(p,top?g:f),a,c,.86+.125*cos(i*1.91));
   const capAt=(p,n)=>edge(p,.215+n,lip(p.u)-.276*n+.116*n*sin(.56*p.u));
   face([capAt(back,0),capAt(a,0),capAt(a,1.45),capAt(back,1.45)],'625238');
   face([capAt(back,1.45),capAt(a,1.45),edge(a,1.665,-1.67),edge(back,1.665,-1.67)],'4a3827');
   if(frost(u)>.08){
    const pad=(p,f,inset=0)=>{
     const y=blend(.56,.17+.743*f,frost(p.u));
     return edge(p,-.078+inset+.053*f+.014*cos(p.u*2.63),blend(p.h,lip(p.u),y));
    };
    const ice=(f,g,c,k)=>line((p,t)=>pad(p,t?g:f),a,c,k);
    ice(0,.16,'59615a',.87);ice(.16,.82,'8a917d',.938+.088*cos(i*1.64));ice(.82,1,'b3b49a',.88);
    // The saw cuts are oblique and uneven. They stay under the thatch.
    if(i%7===2||i%7===4)face([pad(back,.79,-.018),pad(back,.68,-.023),
     pad(a,.25,-.023),pad(a,.32,-.018)],'c5c5ad',0,.86);
   }
   // A break in the hanging mat leaves the exposed strata readable.
   const drop=p=>.211+.428*cap((15.72-p.u)*.59)+.34*cap((p.u-23.42)*.63)+.083*cos(p.u*.97)+.142*sin(p.u*2.742);
   if((u>4.18&&u<15.27)||(u>20.41&&u<28.76)){
    const rug=(p,f)=>edge(p,-.112-(.124+.071*cos(p.u*1.62))*f,lip(p.u)+.078-f*drop(p));
    const shade=.847+.093*cos(1.76*i)+.087*sin(.73*i);
    const straw=i===23||i===48?'5b4628':'946c3b';
    const laid=(p,n)=>{const v=capAt(p,n);v[1]+=.089;return v;};
    face([laid(back,1.04),laid(a,1.04),rug(a,0),rug(back,0)],straw,0,shade);
    face([rug(back,0),rug(a,0),rug(a,1),rug(back,1)],straw,0,shade*.854);
    if(i%3!==1)beam(rug(a,.04),rug(a,1.267),.039,.036,'bca06a');
    if(i%4===1){
     beam(laid(a,1.22),rug(a,-.03),.04,.034,'bf9967');
     beam(rug(a,.03),rug(a,1.19),.037,.034,'ac8c51');
    }
   }
   // The old winter bed lies below the sea. A continuous crest above
   // water closes the apron, while the inside follows the measured edge.
   const near=(p,d=0,h=0)=>edge(p,.067-d,p.h+h);
   const crest=(p,d)=>edge(p,.067-d,max(p.h-.077,ebbEstuarySurface+.113)+ripple(p.u)*.7+.082*d);
   const high=p=>near(p,2.31,min(-.18-p.h,1.13));
   face([near(front,0,-.93),crest(front,0),crest(z,0),near(z,0,-.93)],'3e372b');
   face([crest(front,0),crest(z,0),crest(z,.621),crest(front,.621)],'776244');
   face([crest(front,.621),crest(z,.621),high(z),high(front)],'4b4732');
   face([high(front),high(z),near(z,2.31,-1.33),near(front,2.31,-1.33)],'393327');
  }
  back=a;front=z;
 }
}

export function mountTeaCut(way,batch,light){
 const plan=way.winter,[x,X,z,Z]=plan.bounds,mat=light.material(),b=batch();
 teaCoat(mat,'iceBed');
 // The same scalar is sampled by the original low-channel save repair and
 // walking code. This mesh only replaces the bare concrete cross-section.
 contourSkin(b,{bounds:[x-.15,X+.15,z-.15,Z+.15],pitch:.235,drop:1.31,footer:stain('3e3629'),
  sample(x,y){const q=gradeProfile(plan,x,y);return {...q,floor:q.floor+.031};},
  paint(){return {colour:stain('76694d'),shade:1};}});
 const root=new T.Group();root.name='TeaWarmRace';
 root.add(b.bake(mat));root.userData.drawWinter=()=>[];
 return root;
}
