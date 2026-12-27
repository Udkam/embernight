// Motion of the heron's support point, in metres and seconds from the
// second fold. Integrate the changing velocities so position and tangent
// agree at toe-off, through the bank and as the glide begins.
const {min,max,cos,sin,atan2}=Math;
const phase=(t,a,b)=>min(1,max(0,(t-a)/(b-a)));
function ease(t,a,b){
  const s=phase(t,a,b);
  return s*s*(3-2*s);
}
function travel(t,a,b){
  const s=phase(t,a,b);
  return max(0,t-b)+(b-a)*s*s*s*(1-.5*s);
}

export function launchAt(heading,age){
  // The back foot releases first. During the final push the toe bends
  // against the stone, while the breast is already travelling forward.
  if(age<=.46)return {x:0,z:0,lift:0,dir:heading,pitch:0,bank:0};
  const t=age,c=cos(heading),s=sin(heading);
  const drive=travel(t,.46,.611);
  const east=heading-.36*c;
  const tx=cos(east),tz=sin(east);
  const straight=3.06*(drive-travel(t,.60,1.105));
  const run=3.06*travel(t,.60,1.105)+3.016*travel(t,.66,2.10)+4.03*travel(t,1.63,3.70);
  const drift=1.84*travel(t,.66,1.307);
  const x=c*straight+tx*run,z=s*straight+tz*run-drift;
  // Face into the actual turn, including its cross-valley component.
  const turn=ease(t,.60,1.105),push=3.06*(ease(t,.46,.611)-turn);
  const along=3.06*turn+3.016*ease(t,.66,2.10)+4.03*ease(t,1.63,3.70);
  const vx=push*c+along*tx;
  const vz=push*s+along*tz-1.84*ease(t,.66,1.307);
  const dir=heading+atan2(vz*c-vx*s,vx*c+vz*s);

  // Build airspeed over the first two power strokes. As the legs trail
  // and the third stroke flattens out, exchange ascent for forward speed.
  const thrust=4.22*drive+1.61*travel(t,.7,1.18);
  const glide=1.10*travel(t,1.63,2.15)+3.44*travel(t,1.91,3.40);
  const stroke=ease(t,.55,.83)*(1-ease(t,2.5,3.08));
  const recoil=stroke*cos((t-1.05)*7.58);
  const lift=thrust-glide+.048*recoil;
  const pitch=.106*ease(t,.55,.87)-.138*ease(t,1.37,3.16)-.014*recoil;
  const bank=c*(-.175*ease(t,.53,.94)*(1-ease(t,1.08,1.72))+
    .052*ease(t,1.27,1.89)*(1-ease(t,2.21,3.23)));
  return {x,z,lift,dir,pitch,bank};
}
