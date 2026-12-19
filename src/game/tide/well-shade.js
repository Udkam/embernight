// Local cutaway for the upper leaves. In the underpass the service road
// must be visible through the old skiff, not only the new moving bridge.
export function revealGallery(mat,ghost=false){
 mat.transparent=true;
 if(!mat.fragmentShader)return mat;
 const edge='if(cutaway<.022) discard;';
 const radius='float dist=max(diag.x,diag.y)';
 mat.fragmentShader=mat.fragmentShader
  .replace(radius,'radius+=.666*smoothstep(1.87,3.48,-peel); '+radius)
  .replace(edge,ghost?'cutaway=max(cutaway,.078*smoothstep(.916,2.42,dist)); '+edge:edge);
 return mat;
}

// Preserve the patina of the submerged wall, but retire the sawn-off
// capstan on FreightCut. These tests are in the merged NightWall's world
// coordinates only, never on a crossing, an actor or a lamp the player uses.
export function canalFinish(mat,wall=false){
 if(!mat.fragmentShader)return mat;
 const mask=wall?`
  if(world.x> -16.42 && world.x< -12.79 && world.z>31.98 && world.z<35.54)discard;
  if(world.x>12.87 && world.x<16.39 && world.z>31.98 && world.z<35.54)discard;
 `:'';
 const needle='if(wick.w>.001)';
 mat.fragmentShader=mat.fragmentShader.replace(needle,mask+`
  {
   float teal=smoothstep(.022,.135,c.b-c.r*.77);
   float value=dot(c,vec3(.323,.491,.186));
   float cool=smoothstep(.1,.92,n.y);
   vec3 aged=mix(vec3(.75,.854,.758),vec3(.88,.83,.688),cool)*value;
   vec3 smoked=vec3(1.11,.778,.423)*min(.612,value);
   vec3 shade=mix(aged,smoked,smoothstep(.072,.457,glow));
   float dye=max(teal,smoothstep(.034,.33,glow));
   c=mix(c,shade,.837*dye);
  }
 `+needle);
 return mat;
}

export function wellShade(parts,light){
 const boat=revealGallery(light.material());
 if(boat.fragmentShader){
  // From the tube the children can be seen turning to answer. Keep the
  // complete skiff together as the player's line of sight moves past it.
  const edge='if(cutaway<.022) discard;';
  boat.fragmentShader=boat.fragmentShader.replace(edge,
   'cutaway=max(cutaway,smoothstep(2.31,3.786,abs(lantern.x+4.155))); '+edge);
 }
 const shore=revealGallery(canalFinish(light.material()));
 const old=[];
 for(const node of [parts.Barge,parts.Ointment,parts.Elbow,parts.Belfry]){
  const local=node===parts.Barge||node===parts.Ointment?boat:shore;
  node?.traverse(mesh=>{if(mesh.isMesh)old.push({mesh,fresh:local,prior:mesh.material});});
 }
 let last=false;
 return (s,modern)=>{
  if(modern!==last){
   last=modern;
   for(const item of old)item.mesh.material=modern?item.fresh:item.prior;
  }
  if(modern){
   boat.uniforms.peel.value=shore.uniforms.peel.value=s.p.floor<-.35?s.p.floor:0;
  }
 };
}
