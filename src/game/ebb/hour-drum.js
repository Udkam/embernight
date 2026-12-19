// This is a walkable hide set into the boards. Its four sound holes face
// the real lamp positions. It never becomes a freestanding prop on return.
export const drumRoom='HourDrum', lampReach=4.5, drumRadius=1.481;
const at=(r,a)=>[r*Math.cos(a),r*Math.sin(a)];
export const lampAt=k=>at(lampReach,Math.PI*(k-1)/2);

export function layHourDrum(b){
  const centre=[0,0],tau=Math.PI*2;
  const disc=(r,n,y,c)=>b.cap(Array.from({length:n},(_,k)=>at(r,tau*k/n)),y,c);
  // Dark rabbet, individually pegged elm blocks, and a copper tension ring.
  disc(1.94,48,.016,'39262c');
  for(let k=0;k<12;k++){
    const a=k*tau/12;
    b.ring(centre,1.88,.37,.021,k%2?'815038':'734032',5,.018,a+.012,a+tau/12-.012);
    b.ring(centre,1.83,.038,.025,'c98b55',4,.095,a+.055,a+.37);
  }
  disc(drumRadius,48,.026,'985037');
  b.ring(centre,drumRadius,.095,.029,'d59b58',48,.13);
  disc(1.26,48,.031,'af7951');
  b.ring(centre,1.215,.044,.033,'63372e',48);
  b.ring(centre,1.08,.032,.035,'dfaa66',48,.08);
  for(let k=0;k<4;k++){
    const a=k*Math.PI/2;
    b.ring(centre,1.77,.16,.028,'321e26',6,0,a-.214,a+.214);
    for(const side of [-1,1]){
      const rivet=at(1.436,a+side*.27);
      b.ring(rivet,.078,.077,.039,'f0b064',8,.17);
      b.line(at(.86,a+side*.28),at(.62,a+side*.53),.061,.038,'834335');
    }
  }
}
