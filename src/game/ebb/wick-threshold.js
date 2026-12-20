import {islands} from './delta.js';
import {gradeProfile} from './graded-path.js';
import {carpentry,interp} from './festival-joinery.js';

// The carrying rail is fixed into a drain across the bank, not drawn
// perpendicular to the bridge. Clip it to the actual abutment, including
// the two different wall angles at the southern edge of the dye court.
export function shoulderDrain(b,way,id){
 const room=islands[id],{face,beam}=carpentry(b);
 const bed=way.silk||{points:way.points.map(([x,z])=>[x,z,0,way.width*.5])};
 const line=room.edge.map(([x,z])=>[x+room.x,z+room.y]);
 for(const [i,a] of line.entries()){
  const d=line[(i+1)%line.length],u=d[0]-a[0],v=d[1]-a[1];
  const len=Math.hypot(u,v),steps=Math.ceil(len/.216);
  let start=-1;
  for(let j=0;j<=steps;j++){
   const at=(j+.5)/steps,point=interp(a,d,at);
   const q=gradeProfile(bed,...point);
   if(j<steps&&q.edge>.05&&Math.abs(q.floor)<.118){
    if(start<0)start=j;
    continue;
   }
   if(start<0)continue;
   const where=(s,w,h)=>[a[0]+s*u/steps+w*v/len,h,a[1]+s*v/steps-w*u/len];
   if(id!=='Judges'){
    const wet=way.silk?.kind==='cloth';
    beam(where(start,0,.004),where(j,0,.004),wet?.272:.234,.068,wet?'523a2c':'69452f');
    beam(where(start,.079,.042),where(j,.079,.042),.043,.016,wet?'886540':'957242');
    for(const k of [start+.63,j-.63])if(k>=start&&k<=j){
     beam(where(k,-.093,.046),where(k,.104,.046),.061,.021,'95633c');
    }
    start=-1;
    continue;
   }
   const back=(s,f)=>where(s,f,-.013);
   beam(back(start,0),back(j,0),.415,.074,'52372b');
   for(const margin of [-.147,.147])beam(where(start,margin,.027),where(j,margin,.027),.075,.046,'77644a');
   for(let k=start;k<j;k++){
    const shade=(s,w)=>where(s,w,.032);
    face([shade(k+.12,-.121),shade(k+.76,-.121),shade(k+.78,.135),shade(k+.1,.135)],'272822');
   }
   start=-1;
  }
 }
}
