// The two hand-built figures face local -Z. Only the parent turns in
// combat. This keeps their planted feet independent of a coat turning
// at the waist, and the weapon independent of a shoulder flinching.
export function figure(T,name,coatName){
 const root=new T.Group(),front=new T.Group(),coat=new T.Group();
 root.name=name;root.add(front);front.rotation.y=Math.PI;
 coat.name=coatName;coat.position.y=.74;front.add(coat);
 return {root,front,coat};
}

export function sleevePair(T,batch,mat,front,prefix,dye,binding,glove){
 const ring=(r,h)=>Array.from({length:8},(_,i)=>[r*Math.cos(i*Math.PI/4),h,r*Math.sin(i*Math.PI/4)]);
 const band=(b,hi,lo,start,end,color)=>{
  const a=ring(start,hi),z=ring(end,lo);
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   b.facet([a[i],a[j],z[j],z[i]],color,false,0,.84+.08*(i%3));
  }
  b.facet(a,color,true);
  b.facet(z,color,false);
 };
 for(const side of ['L','R']){
  const b=batch(),c=batch();
  band(b,.13,-1.12,.178,.165,dye);
  band(b,-.18,-.33,.187,.191,binding);
  band(c,.13,-.67,.193,.147,dye);
  band(c,-.6,-.79,.159,.137,binding);
  band(c,-.77,-1.17,.108,.118,glove);
  const arm=b.bake(mat),hand=c.bake(mat);
  arm.name=prefix+'Arm'+side;hand.name=prefix+'Hand'+side;
  front.add(arm,hand);
 }
}

// Each sleeve runs down local Y. Fit it from shoulder to bent elbow
// to grip so that both hands still land on a moving pole in hit-stop.
function link(mesh,x,y,z,dx,dy,dz){
 mesh.position.set(x,y,z);
 mesh.scale.y=Math.hypot(dx,dy,dz);
 mesh.rotation.set(-Math.atan2(Math.hypot(dx,dz),-dy),Math.atan2(dx,dz),0,'YXZ');
}
export function sleeve(arm,hand,coat,side,x,y,z){
 const v=arm.position.set(.399*side,.773,-.075).applyQuaternion(coat.quaternion).add(coat.position);
 const ax=v.x,ay=v.y,az=v.z;
 const ex=(ax+x)*.5+side*.207,ey=(ay+y)*.5-.185,ez=(az+z)*.5+.132;
 link(arm,ax,ay,az,ex-ax,ey-ay,ez-az);
 link(hand,ex,ey,ez,x-ex,y-ey,z-ez);
}

export function brace(m,prefix,step,walk,crouch){
 for(let k=0;k<2;k++){
  const pivot=m[prefix+k],beat=Math.sin(step+k*Math.PI)*walk;
  pivot.position.z=.012+(k?.18:-.21)*crouch+.151*beat;
  pivot.position.y=.674+.059*Math.abs(beat)+.092*Math.max(0,beat);
  pivot.rotation.x=.233*beat;
  pivot.rotation.y=(k?-.143:.174)*crouch;
 }
}
