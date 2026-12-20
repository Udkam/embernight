import {laneFrame} from './sounding-lane.js';
import {carpentry} from './festival-joinery.js';
import {wickGround} from './wick-ground.js';

// The ferryman checks two real lines at radii 14.376 and 21.02. The
// second line lies across this change of grain, very close to the bank.
// Keep the entire width clear. The folded hem lies below the outer sill.
export function layWickMouth(link,b){
 const {len,tail,r,point:at}=laneFrame(link);
 const {face,beam}=carpentry(b);
 const end=len+tail;
 face([at(len,-r,-.023),at(len,r,-.023),at(end,r,-.023),at(end,-r,-.023)],'795b4a');
 for(const i of [-1,1]){
  const apron=(s,w,h)=>at(len+s,i*(r+w),h);
  const span=i===1?1.55:4.3;
  const lip=[[0,-.044,-.028],[0,0,-.143],[0,.055,-.326],[0,-.102,-.47],[0,-.1,-1.86]];
  for(let k=1;k<lip.length;k++){
   const p=lip[k-1],q=lip[k];
   face([apron(...p),apron(...q),apron(tail,q[1],q[2]),apron(tail,p[1],p[2])],
    ['','745342','482e25','574635','293d39'][k]);
  }
  beam(apron(.066,-.107,-.073),apron(span,-.107,-.073),.184,.132,'826142');
  // A wet, folded piece of lamp skin hanging from the low wooden shoe.
  // Its loose tongue emerges on the north side, outside the second thread.
  if(i<0){
   const p=(t,h)=>apron(.35+2.85*t,.078+.054*Math.cos(t*19.71)*h,
     -.084-h*(.659+.232*Math.sin(t*4.27)+.078*Math.sin(t*18.83)));
   for(let k=0;k<14;k++){
    const a=k/14,z=(k+1)/14;
    face([p(a,0),p(z,0),p(z,.897),p(a,.897)],k<3?'995641':'b48364');
    face([p(a,.897),p(z,.897),p(z,1),p(a,1)],'673827');
   }
  }
 }
}
export function mountWickStage(link,batch,light){
 const b=batch();
 layWickMouth(link,b);
 const mesh=b.bake(wickGround(light));
 mesh.name='Wick · 褪灯皮';
 return mesh;
}
