const {sin,cos,PI}=Math;

// A tapered beam between two points in Three world coordinates.
export function beam(b,a,z,r,c,to=r,n=5,lit=0){
 const [x,y,w]=z.map((q,i)=>q-a[i]),d=Math.hypot(x,w),l=Math.hypot(x,y,w);
 const u=d?[-w/d,0,x/d]:[1,0,0],v=d?[x*y/d/l,-d/l,w*y/d/l]:[0,0,-Math.sign(y)];
 const rim=(p,r)=>Array.from({length:n},(_,i)=>p.map((q,k)=>
   q+r*(cos(i*2*PI/n)*u[k]+sin(i*2*PI/n)*v[k])));
 const start=rim(a,r),end=rim(z,to);
 b.facet(start.slice().reverse(),c,false,lit,.83);b.facet(end,c,false,lit);
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  b.facet([start[i],start[j],end[j],end[i]],c,false,lit,.93+.05*(i%3));
 }
}

export function upperPieces(scene,batch,mat){
 return function piece(name,build,material=mat,linear=false){
  let mesh;
  return (shown)=>{
   if(shown&&!mesh){
    const b=batch();build(b);mesh=b.bake(material);mesh.name=name;
    // This batch stores bytes as floats. The environment shader expects
    // linear pigments, so decode the authored colours exactly once.
    if(!linear){
     const paint=mesh.geometry.attributes.color.array;
     for(let i=0;i<paint.length;i++)if(i%4!==3)paint[i]=paint[i]**2.2;
    }
    scene.add(mesh);
   }
   if(mesh)mesh.visible=shown;
   return mesh;
  };
 }
}
