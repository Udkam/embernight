import {ahead,TAU} from '../land.js';

export function watchStroke(id,z){
  return id==='Clappers'&&z.kind==='watch'&&z.shape==='ring';
}

// A gap is negative space in the original collider. Mark its two jambs
// rather than painting a new safe zone or a pointer into the other ring.
export function paintWatchStroke(d,z,a,project,circular,ready){
  const {shape,segment}=d;
  const start=a+z.gap,span=TAU-2*z.gap;
  const narrow=z.r-z.reach,wide=z.r+z.reach;
  const outer=circular(wide,start,span),inner=circular(narrow,start,span);
  const queued=!ready&&z.wind-z.t>.46;
  if(queued){
    for(const rail of [inner,outer]){
      for(let i=0;i<rail.length-1;i+=3){
        segment(...rail[i],...rail[i+1],'#10121ed8',4);
        segment(...rail[i],...rail[i+1],'#d5ddf3',1.35);
      }
    }
  }else{
    const strip=outer.concat(inner.slice().reverse());
    shape(strip,ready?'#bc5b3b91':'#38253869','#181520ee',ready?6.01:4.6);
    shape(strip,null,ready?'#fff1c1':'#ffe4bc',ready?2.2:1.65);
    // A punched second notch distinguishes the outer return stroke;
    // both bodies still use their timed, closed original contact widths.
    for(const sign of [-1,1]){
      for(let i=0;i<(z.r>5?2:1);i++){
        const u=a+sign*(z.gap+.098+.122*i);
        segment(...project(ahead(z,u,narrow+.09)),...project(ahead(z,u,wide-.09)),'#fff1c1b8',1.65);
      }
    }
  }
  for(const sign of [-1,1]){
    const q=a+sign*z.gap;
    const p=project(ahead(z,q,narrow)),v=project(ahead(z,q,wide));
    segment(...p,...v,'#141827e8',queued?4.2:5.8);
    segment(...p,...v,queued?'#b5c2ec':'#fff2d6',queued?1.35:2.75);
  }
}

