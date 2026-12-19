// A small carpenter's kit for the night market. All vertices are X / up / Z,
// in metres. Convert the painter's sRGB swatches into the stage's linear colours.
const {cos,sin,PI,hypot}=Math,swatches=new Map();
export function stain(hex){
  if(swatches.has(hex))return swatches.get(hex);
  const rgb=parseInt(hex,16);
  let linear=0;
  for(const k of [16,8,0]){
    const q=((rgb>>k)&255)/255;
    linear|=Math.round(255*(q<.04045?q/12.92:((q+.055)/1.055)**2.4))<<k;
  }
  swatches.set(hex,linear);
  return linear;
}
export const interp=(a,b,t)=>a.map((q,i)=>q+(b[i]-q)*t);
export function frame(x,y,z,heading=0){
  const c=cos(heading),s=sin(heading);
  return (u,h,v)=>[x+c*u-s*v,y+h,z+s*u+c*v];
}
export function carpentry(b){
  const face=(v,c,light=0,value=1)=>b.facet(v,stain(c),true,light,value);
  // A rectangular beam with a true perpendicular cross section. Vertical
  // pillars use a fixed face so they don't spin when a tip is animated.
  function beam(a,z,w,h,c,light=0){
    const [dx,dy,dz]=z.map((v,i)=>v-a[i]),l=hypot(dx,dy,dz);
    if(l<.0001)return;
    const r=hypot(dx,dz),nx=r?-dz/r:1,nz=r?dx/r:0;
    const side=[nx*w*.5,0,nz*w*.5];
    const rise=[-nz*dy/l*h*.5,r/l*h*.5,nx*dy/l*h*.5];
    const square=p=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>p.map((n,i)=>n+side[i]*u+rise[i]*v));
    const lo=square(a),hi=square(z);
    face(lo,c,light,.80);face(hi,c,light,.96);
    for(let k=0;k<4;k++){
      const j=(k+1)%4;
      face([lo[k],lo[j],hi[j],hi[k]],c,light,[.68,.89,1,.84][k]);
    }
  }
  function lathe(at,sections,n=8,phase=PI/n){
    const rings=sections.map(([h,r])=>Array.from({length:n},(_,k)=>{
      const a=phase+2*PI*k/n;
      return at(r*cos(a),h,r*sin(a));
    }));
    for(let i=1;i<rings.length;i++){
      const [,,colour,lit=0]=sections[i],lo=rings[i-1],hi=rings[i];
      for(let k=0;k<n;k++){
        const j=(k+1)%n;
        face([lo[k],lo[j],hi[j],hi[k]],Array.isArray(colour)?colour[k%colour.length]:colour,lit);
      }
    }
    const [,,cap,lit=0]=sections.at(-1);
    face(rings.at(-1),Array.isArray(cap)?cap[0]:cap,lit);
  }
  function cord(a,z,sag,thickness,c,n=9){
    const at=t=>{const p=interp(a,z,t);p[1]-=sag*t*(1-t)*4;return p;};
    let start=a;
    for(let k=1;k<=n;k++){
      const end=at(k/n);
      beam(start,end,thickness,thickness,c);
      start=end;
    }
    return at;
  }
  // Hang from the top cap. Use a dark iron foot and an amber silk
  // waist so a festival lantern never has the silhouette of a fuse.
  function lamp(p,size=1,on=true,blue=false){
    const [x,h,z]=p,at=(u,y,v)=>[x+u*size,h+y*size,z+v*size];
    const waist=on?(blue?['9fc9ba','83a69a']:['ff9041','d54822']):['693b38','4a2b30'];
    const red=on?(blue?'508081':'af321e'):'553036';
    lathe(at,[[-1,.064],[-.89,.141,'813d27'],[-.824,.159,'d89a48',.08],
      [-.69,.304,red,.13],[-.42,.355,waist,on?.6:.02],[-.234,.308,waist,on?.43:0],
      [-.131,.183,red,.1],[-.076,.187,'f3b04d',.14],[0,.124,'493133']],8);
    beam(at(0,-.98,0),at(0,-1.3,0),.064*size,.051*size,'b73924');
  }
  return {face,beam,lathe,cord,lamp};
}
