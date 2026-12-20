// The heel scuffs are part of the same pine that carries a foot. One
// quarter turn around the drum and an S-bend up to the old race. Keep
// the timber joints and frayed fibres from the yard's shared wood pass.
export const rookFooting=`
 if(towpath){
  vec2 turn=p-vec2(213.37,86.12);
  float elbow=turn.y<0.?-turn.x-3.49:length(turn)-3.49;
  float t=clamp((p.x-221.42)/8.05,0.,1.);
  float centre=89.61+5.54*t*t*(3.-2.*t);
  float grade=4.129*t*(1.-t);
  float side=turn.x<0.?elbow:(p.y-centre)*inversesqrt(1.+grade*grade);
  float rub=abs(side+.26*(off-.5)+.14*(split-.5));
  float walk=(1.-smoothstep(.47,1.97,rub+.26*grain))*
             smoothstep(81.51,84.21,p.y)*(1.-smoothstep(228.64,231.42,p.x));
  float heel=1.-smoothstep(.023,.31,abs(rub-.52)+.162*split);
  float drag=smoothstep(.29,.79,.32*split+.46*grain+.22*flow);
  float stain=walk*(.41+.47*drag+.34*heel*drag)*(1.-.84*join);
  float soak=smoothstep(.183,.861,-world.y+.211*(off-.53));
  board*=mix(vec3(1.),vec3(.66,.88,.92),soak);
  board+=vec3(.149,.076,.024)*stain;
  board+=vec3(.006,.023,.028)*soak*(1.-.42*walk);
  damp=max(damp,.73*soak);
  pool=max(pool,.53*stain+.098*walk);
 }`;
