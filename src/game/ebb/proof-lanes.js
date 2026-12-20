import {haulingSpan} from './ink-quay-lanes.js';
import {carpentry} from './festival-joinery.js';
import {stockSkin} from './proof-stock.js';
const {sin,cos}=Math;
// A wet pressing board is broader than its carrier. Worn inset tracks
// on the west connect the registration stones; the right-hand way to
// the eaves has a split bamboo tread over the returning water.
export function proofLanes(link,batch,light){
 const west=link.slug==='RegistryToProof',north=link.slug==='ProofToLandscape';
 if(!west&&!north&&link.slug!=='ProofToEaves')return;
 const b=batch(),{face,beam}=carpentry(b);
 const {at,lip,from,to,span:w}=haulingSpan(link);
 for(const dir of [-1,1]){
   const length=dir<0?from:to,steps=Math.ceil(length/(west?1.069:north?1.51:.623));
   // The receiving banks are not square to the tread. End every plank
   // and edge on its own surveyed intersection, then bury the last lap.
   const section=(t,u,h)=>{
     const end=lip(dir,Math.max(-w,Math.min(w,u)))-.053;
     const lap=Math.max(0,t-steps);
     const v=end*Math.min(1,t/steps)+.237*lap;
     const pt=at(dir*v,u,h);
     pt[1]=h-.087*lap;
     return pt;
   };
   for(let i=0;i<=steps;i++){
     const p=(u,f,h)=>section(i+f,u,h);
     face([p(-w,0,.008),p(w,0,.008),p(w,1,.008),p(-w,1,.008)],'41372e');
     for(let j=0;j<(north?3:west?2:1);j++){
       const seam=.48*cos(i*5.13+dir),a=north?-w+j*w*2/3+.008:j?seam+.011:-w;
       const x=north?a+w*2/3-.016:west&&!j?seam-.011:w;
       const fill=west?'836c58':north?(j===1?'947c5d':'7d6449'):i%3?'785133':'815c3b';
       face([p(a,.017,.016),p(x,.017,.016),p(x,.997,.016),p(a,.997,.016)],fill,0,.94+.087*sin(5*dir+4.691*i));
     }
     for(const s of [-1,1]){
       const edge=(f,d,h)=>p(s*(w+d),f,h);
       const pier=t=>{
         const width=.724+1.19*(t/steps)**2+.092*cos(t);
         const q=(d,h)=>section(t,(w+d)*s,h);
         return [q(0,.011),q(.013,-.18),q(-.077,-.354),q(.074,-.476),
            q(.347*width,-.82+.138*cos(t)),q(width,-1.112),q(1.26*width,-1.73)];
       };
       const l=pier(i),r=pier(i+1);
       for(let n=0;n<l.length-1;n++){
         face([l[n],r[n],r[n+1],l[n+1]],['826043','674833','412e24','584439','5d4f45','383b34'][n]);
       }
       if(i===steps)continue;
       if(north){
         const v=.373+.104*cos(i);
         face([edge(.027,-v,.023),edge(.027,-v-.106,.024),edge(.972,-v-.139,.025),edge(.972,-v,.024)],'604531');
         if(i%3===2)beam(edge(.19,.098,-.067),edge(.167,-.647,-1.233),.237,.221,'614231');
       }else if(west){
         const q=(t,d,h)=>edge(t,-.883+d+.041*cos(t),h);
         face([q(.001,-.131,.021),q(.001,.121,.021),q(.996,.097,.021),q(.996,-.103,.021)],'655144');
         face([q(.009,.106,.023),q(.009,.144,.023),q(.973,.132,.023),q(.973,.101,.023)],'a48c72');
       }else{
         beam(edge(.021,-.166,.022),edge(i===steps-1?.441:.975,-.166,.022),.148,.028,'5f412f');
         if(i%4===1&&i<steps-1){
           beam(edge(.396,.043,-.091),edge(.391,-.409,-1.41),.243,.212,'4a3629');
           face([edge(.021,-.394,.067),edge(.313,-.394,.067),edge(.32,-.061,.067),edge(.021,-.061,.067)],'ac8656');
         }
       }
     }
   }
 }
 const mesh=b.bake(stockSkin(light));mesh.name=west?'PressedStoneWalk':north?'RettingRoad':'BackwaterTread';return mesh;
}
