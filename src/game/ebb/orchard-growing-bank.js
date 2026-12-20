import {carpentry} from './festival-joinery.js';
import {finished} from './delta.js';
const {sin,cos,PI}=Math;

export const orchardBed=q=>q.type==='DawnBower'||q.i===1&&q.type===0;

export function orchardSeedState(s){
  return finished(s,'Aurora')?'opened':'folded';
}

// One skewed collecting trough under the spout, a shallow woven seed sieve
// under the west elbow. The seedlings are part of the old victory signal.
export function mountOrchardBeds(o,q,batch,mat,group){
 const shell=batch(),lush=batch(),east=q.type==='DawnBower';
 const {face,beam}=carpentry(shell),sprout=carpentry(lush).face;
 const at=(x,z,h)=>[q.cx+q.ny*x+q.nx*z,h,q.cy-q.nx*x+q.ny*z];
 const plot=(a,r,h)=>{
  const w=1+.088*sin(3*a-.58),x=r*(east?2.278:1.521)*w*cos(a);
  return at(x+(east?.367:-.071),1.748+r*(east?.678:.83)*w*sin(a)+x*(east?.18:-.065),
   h+.036*sin(2*a)+x*.044);
 };
 const n=21,turn=2*PI/n;
 for(let j=0;j<n;j++){
  const a=j*turn,b=a+turn;
  const height=.419+.047*cos(j*1.397),next=.419+.047*cos((j+1)%n*1.397);
  face([plot(a,1,-.233),plot(b,1,-.233),plot(b,.967,next),plot(a,.967,height)],east?'56402d':'775535');
  face([plot(a,.967,height),plot(b,.967,next),plot(b,.841,.331),plot(a,.841,.331)],east?'785633':'897344');
  face([plot(a,.841,.331),plot(b,.841,.331),plot(0,0,.311)],j%3?'362820':'453324');
  if(!east)beam(plot(a,.966,height),plot(b,.966,next),.043,.042,'97764a');
  const seed=j*2.39998,r=.281+.422*sin(seed*.49)**2;
  const base=plot(seed,r,.341);
  const scale=east?.599:.443;
  for(let k=0;k<3;k++){
   const angle=seed+k*2.1,h=scale*(.641+.437*sin(j*.645+k)**2);
   const blade=(t,side)=>[base[0]+t*.362*cos(angle)+side*.129*sin(angle),
    base[1]+t*h-.075*side,base[2]+t*.361*sin(angle)-side*.129*cos(angle)];
   face([base,blade(.493,1),blade(1,0),blade(.42,-1)],k%2?'566137':'476131');
   sprout([blade(.89,0),blade(1.4,.6),blade(1.16,-.38)],k?'ac965e':'c9b787',.036);
  }
 }
 // Loose papers hang over the low western rim to dry, far below the
 // paper window. Their uneven corners follow the little bow in the lip.
 if(!east)for(let i=0;i<3;i++){
  const a=-2.138+i*.249,c=a+.327;
  face([plot(a,.794,.378),plot(c,.852,.395),plot(c,1.183,.214+.042*i),
   plot(a,1.228,.147+.066*i)],i%2?'a48759':'957145');
 }
 const body=shell.bake(mat),bloom=lush.bake(mat);
 group.add(body,bloom);
 return s=>{bloom.visible=orchardSeedState(s)==='opened'&&!(s.id===o.id&&s.fight);};
}

