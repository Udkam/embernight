// A single travelling edge followed by separated slips of foam. The three
// contact records keep their clocks, while the centre stays open for the cut.
const gold=[1,.65,.21],jade=[.18,.79,.72],pearl=[.71,1,.87];
const {sin,cos,PI,max,min}=Math;
export function paintSpringPeal(f,trace,reduced,tell){
  const rim=f.springPeal==='rim',wake=f.springPeal==='wake';
  if(reduced&&!rim)return;
  const k=min(1,max(0,f.t/f.time));
  if(k>=1)return;
  const radius=f.r*(reduced?.93:1-.88*(1-k)**3);
  const ink=rim?gold:wake?pearl:jade;
  const alpha=(rim?.61:wake?.35:.46)*(1-k)**1.44*(tell?.48:1)*(reduced?.55:1);
  const n=7,step=2*PI/n;
  for(let j=0;j<n;j++){
    const seed=sin(j*2.399);
    const length=step*(rim?.78+.09*seed:wake?.17+.04*seed:.41+.12*seed);
    const start=step*j+(rim?.07:wake?.61:.29)+seed*.056;
    const segments=rim?10:wake?4:7;
    let previous;
    for(let i=0;i<=segments;i++){
      const u=i/segments, taper=sin(PI*u);
      const a=start+u*length+(reduced?0:k*(wake?.47:.126));
      const r=radius*(wake?.66+.15*seed+.08*u:rim?1:.9+.04*seed+.11*u);
      const width=(rim?.091:wake?.056:.143)*(.086+taper*(1-.5*k));
      const z=.075+(wake?.175*sin(PI*k)*taper:0);
      const point=(d,opacity)=>[f.x+cos(a)*d,f.y+sin(a)*d,z,ink,opacity*alpha*taper];
      const row=[point(r-width,0),point(r,1),point(r+width*.32,.11)];
      if(previous){
        trace.ribbon(previous[0],previous[1],row[0],row[1]);
        trace.ribbon(previous[1],previous[2],row[1],row[2]);
      }
      previous=row;
    }
  }
}
