// The reel is just over 3.57 m across. At its old mooring the freight
// slope and the broad quay were less than a metre apart. Here the same
// two banks leave five metres of open water, north of the bow.
export const winchHub=Object.freeze([-8.695,1.383,43.428]);

export function winchClearance(p,frame){
 const [x,h,z]=winchHub;
 const reach=(h+1.91-p.floor)/Math.tan(frame.phi||.75);
 // The high wheel can mask the quay above it. Clear the spokes and the
 // backing together, without erasing the bell, its mast or the east lamp.
 const margin=Math.max(Math.abs(p.x-x)-2.05,p.y-z-.2,z-1.46-reach-p.y);
 return .085+.915*Math.min(1,Math.max(0,margin/1.012));
}

export function mountDockWinch(node,light){
 if(!node)return ()=>{};
 const original=node.position.clone(),screen=light.material();
 screen.transparent=true;
 const rim=[];
 node.traverse(m=>{if(m.isMesh)rim.push([m,m.material]);});
 let active=false;
 return (s,frame,refit,modern)=>{
  if(active!==modern){
   for(const [m,old] of rim)m.material=modern?screen:old;
   active=modern;
  }
  if(modern){
   const [x,h,z]=winchHub;
   node.position.set(x,h,z-55);
   screen.uniforms.fade.value=winchClearance(s.p,frame);
   screen.depthWrite=screen.uniforms.fade.value>.99;
  }else if(refit&&s.tide?.voyage)node.position.set(-9.41,1.955,-8.61);
  else node.position.copy(original);
 };
}
