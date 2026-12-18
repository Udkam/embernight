// The audience-facing half keeps the original two lanterns. Working
// hardware replaces the two lower lamps within their old blocking circles.
export function apronHandlingFixture(b, x, y, r) {
  const yaw=x<0?-.19:.24,c=Math.cos(yaw),s=Math.sin(yaw);
  const at=(u,h,v)=>[x+r*(u*c-v*s),h*r,y+r*(u*s+v*c)];
  const box=(u,w,v,z,lo,hi,c)=>{
    const a=[[u,v],[w,v],[w,z],[u,z]];
    b.facet(a.map(([x,y])=>at(x,hi,y)),c,true,0,.94);
    a.forEach(([x,y],i)=>{
      const [u,v]=a[(i+1)%4];
      b.facet([at(x,lo,y),at(u,lo,v),at(u,hi,v),at(x,hi,y)],c,false,0,.81+.031*i);
    });
  };
  // Low, broad skids reveal the obstructing floor footprint, never a hollow
  // box the player could expect to walk through.
  for(const k of [-.65,.49]){
    box(k,k+.16,-.51,.51,.012,.126,'40353b');
  }
  box(-.77,.77,-.49,.49,.112,.222,'665257');
  if(x<0){
    for(const u of [-.66,.56])box(u,u+.10,-.344,.344,.219,.727,'594348');
    // Pin, flanges and uneven wraps of the same rope store.
    const disk=(u,w,tone,rad)=>{
      const ring=x=>Array.from({length:14},(_,i)=>at(x,.52+rad*Math.cos(i*Math.PI/7),rad*Math.sin(i*Math.PI/7)));
      const a=ring(u),z=ring(w);
      b.facet(a,tone,false,0,.87);b.facet(z.toReversed(),tone,false,0,.91);
      for(let i=0;i<a.length;i++){
        const k=(i+1)%a.length;
        b.facet([a[i],z[i],z[k],a[k]],tone,false,0,.84+(i%5)*.033);
      }
    };
    disk(-.62,.65,'533d43',.329);
    disk(-.586,-.519,'ad876b',.35);disk(.491,.577,'ad876b',.343);
    for(let i=0;i<7;i++)disk(-.478+i*.132,-.385+i*.132,i%2?'93857a':'b8a18a',.294+(i%3)*.009);
  }else{
    for(const v of [-.47,.332])box(-.74,.74,v,v+.135,.219,.459,'775959');
    // Nested lead boxes in the existing return pocket; contrasting cap
    // edges keep them distinct from the live attack silhouette above.
    for(let i=0;i<4;i++){
      const z=-.68+i*.36;
      box(z,z+.279,-.315,.258,.219,.497-i*.041,'514952');
      box(z+.035,z+.243,.099,.218,.476-i*.041,.531-i*.041,'7e7674');
    }
    box(-.67,.67,-.36,-.29,.486,.552,'a58b73');
  }
}

// A low wood answering plate at the old knock location. It has no collider
// or reward of its own; the actual stage is open throughout the scene.
export function apronAnswerBoard(b) {
  b.cap([[-1.02,-.42],[.97,-.42],[1.08,.4],[-1.07,.39]],.019,'5a4245',0,.83);
  b.line([-.958,-.35],[.913,-.35],.036,.023,'a58c71',.04);
  b.line([-1,.32],[1.006,.32],.036,.023,'a58c71',.04);
  for(const x of [-.56,-.14,.28,.7])b.line([x,-.29],[x+.047,.29],.031,.022,'8d6d61');
}
