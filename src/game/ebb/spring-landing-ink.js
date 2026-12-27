// The marten's landing leaves a thin tide mark, distinct from a broken
// brazier. Damage and collision still belong to the existing ember field.
// The centre is deliberately transparent so the hook, paws and hazard
// warnings remain readable even if another technique begins inside it.
const {sin,cos,min,max,PI}=Math;
const root=[.925,.481,.119],gold=[1,.793,.291],tip=[.866,1,.79],tea=[.187,.107,.045];
const steps=72;
const points=Array.from({length:steps+1},(_,i)=>[sin(i*2*PI/steps),cos(i*2*PI/steps)]);
const unit=x=>max(0,min(1,x));
export function landingInk(h,trace,dye,glow,still){
  const fade=unit((h.life-h.t)*5.6);
  if(!fade)return;
  const t=still?0:h.t,dir=h.landing;
  // Echo the actual applied strike. Pausing or repainting never changes
  // the ripple. The only line that closes all the way around is the reach.
  const beat=still?0:unit((h.pass-h.t)/.297);
  const crest=beat*beat,opening=still?0:unit(1-t/.41);
  const ca=cos(dir),sa=sin(dir);
  trace.base(h.floor);dye.base(h.floor);
  let prev;
  for(let i=0;i<=steps;i++){
    const [u,v]=points[i],dx=v*ca-u*sa,dz=u*ca+v*sa;
    const wave=sin(i*PI/6+.74*t+.56*dx+.47*dz);
    const wash=.5+.5*sin(i*PI/9-.51*t+wave*.78);
    const light=.31+.41*wash+.12*crest;
    const w=.059+.05*wash+.031*wave+.084*opening;
    const at=(r,c,a)=>[h.x+r*dx,h.y+r*dz,.084,c,a*fade];
    const row=[at(h.r-w*2.44,root,0),at(h.r-w*.71,root,light*.4),
      at(h.r-.026,gold,light*.86),at(h.r,tip,.52+.24*crest),at(h.r+.018,gold,0),
      at(h.r-.203,tea,0),at(h.r-.062,tea,.31),at(h.r+.037,tea,.0)];
    if(prev){
      for(let j=0;j<4;j++)trace.ribbon(prev[j],prev[j+1],row[j],row[j+1]);
      for(let j=5;j<7;j++)dye.ribbon(prev[j],prev[j+1],row[j],row[j+1]);
    }
    prev=row;
  }
  // A handful of small pointed leaves replace the old wall of light.
  for(let j=0;j<5;j++){
    const a=dir+j*PI*.4+.17*sin(11.4*j)+.21*t;
    const dx=cos(a),dz=sin(a),rad=h.r-.17-.093*cos(5*j+t*1.613);
    const x=h.x+rad*dx,y=h.y+rad*dz;
    const lift=.117+.053*sin(j*8+t*2.7)+crest*.07;
    const pt=(w,l,z,c,a)=>[x+w*dx-l*dz,y+w*dz+l*dx,lift+z,c,a*fade];
    const len=.185+.071*cos(j*1.64);
    const a0=pt(.034,-len,.01,root,.16),a1=pt(-.047,-.03,.014,root,.46);
    const a2=pt(.061,.053,.06,tip,.71),a3=pt(-.026,len,.092,gold,.34);
    trace.ribbon(a0,a1,a2,a3);
    if(!still)glow({x,y},lift,.143,gold,fade*(.124+.172*crest));
  }
  trace.base(0);dye.base(0);
}
