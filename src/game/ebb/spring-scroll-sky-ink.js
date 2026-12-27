// In continuous scroll metres. The low bank, the wet print on the page
// and its reflection take their contour from the same brush movement.
export function scrollRidge(x){
  const q=(x%192)*Math.PI/96;
  return 8+3.1*Math.sin(q+.35)+1.9*Math.sin(3*q-1.2)+.75*Math.sin(7*q+.6);
}

export const scrollRidgeGLSL=`
  float scrollRidge(float x){
    float q=x*.03272492347;
    return 8.+3.1*sin(q+.35)+1.9*sin(3.*q-1.2)+.75*sin(7.*q+.6);
  }
`;

function ease(x){
  const k=Math.max(0,Math.min(1,x));
  return k*k*(3-2*k);
}

// The first view at (0,8) is a reflection with no mountain above it.
// Waiting there must not play the reveal. Only walking opens the pass.
export function scrollSkyPhases(q,now,reduced,out={}){
  const distance=Math.hypot(q.x,q.z-8),known=q.won||q.signed||q.combat;
  out.echo=known?1:.82+.18*ease(distance/12);
  out.rise=known?1:ease((distance-8)/29);
  const press=q.sign>=0?(now-q.sign)/2.4:-1;
  out.dawn=q.signed&&press<0?1:reduced?Number(press>=.48):ease((press-.48)/.52);
  out.combat=q.combat?1:0;
  return out;
}
