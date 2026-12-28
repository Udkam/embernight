// Contact is measured in the plane used by the step microphone. Keep
// the falling water in that plane even after the actor changes heading.
const {sin,cos,min,max}=Math;
const unit=x=>max(0,min(1,x));

export function pawWash(m,key){
 const side=key==='L'?-1:1,a=m.travel;
 const u=m['x'+key]+.102*sin(m['toe'+key]);
 const v=m['z'+key]+.102*cos(m['toe'+key]);
 const x=m.x+u*sin(m.yaw)+v*cos(m.yaw),z=m.y-u*cos(m.yaw)+v*sin(m.yaw);
 // A running turn sheds water to the outside. A short-lived weight
 // transfer persists into the new support, including a full reversal.
 const pivot=m.weightEvent;
 const slide=pivot?.bend?-pivot.bend*pivot.power*unit(1-(m.t-pivot.at)/.28):
  -.54*sin(a-m.drive)-.28*m.turn;
 const drive=unit(m.speed/9.06)*(.74+.26*m.run);
 return {x,z,a,side,drive,slip:slide*drive};
}

// Short crown, two trailing beads and a lower spray from the inner lip.
// Distance, flight and the shape of a drop depend on the loaded side.
const jets=[[-.32,.46,.224],[-.74,.24,.273],[.17,.33,.171],[-.29,-.39,.187]];
export function pawJet(press,i){
 const {x,z,a,drive,slip,side}=press;
 const [back,out,span]=jets[i];
 const thrust=(.31+.69*drive)*(.96+.094*sin(x*4.21-z*1.44+i));
 const forward=back*thrust;
 const across=out*side*(.58+.42*drive)+slip*(i===3?.173:.481);
 return {dx:forward*cos(a)-across*sin(a),dz:forward*sin(a)+across*cos(a),
  flight:span*(.47+.53*thrust+.21*slip*side)};
}
