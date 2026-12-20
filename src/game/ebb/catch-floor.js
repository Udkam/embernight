// The street, the mill lot and the two encounter floors overlap by
// centimetres. Cut the polish in their shared world-space timber pass.
export const catchFooting=`
 if(mill&&p.x>251.5&&p.x<305.25&&p.y>-.5&&p.y<71.){
  float yard=smoothstep(251.5,258.2,p.x)*(1.-smoothstep(62.,71.,p.y));
  float scoring=.35+.44*split+.32*grain;
  float dry=1.-.79*join;
  float oil=0.,heel=0.,fall=0.,shaft=0.;
  if(p.y<44.){
   // Worn dovetails under the tow chain bend around the open forebay,
   // not the centre of the retired court.
   vec2 q=p-vec2(289.7,18.1);
   float side=dot(q,vec2(.5,.866));
   float run=dot(q,vec2(-.866,.5));
   float turn=max(0.,run-.86),dog=side-.021*turn*turn;
   float rake=smoothstep(-18.1,-12.32,run)*(1.-smoothstep(9.,15.2,run));
   float bite=abs(dog+.19*(off-.54)+.086*split);
   heel+=(1.-smoothstep(.16,3.11,bite))*rake*dry;
   oil+=(1.-smoothstep(1.37,3.62,bite))*rake;
   shaft=(1.-smoothstep(1.22,3.56,abs(p.x-295.81)))*(1.-smoothstep(5.6,15.96,p.y));
   float pane=clamp((p.x-285.41-.216*(p.y-4.25))*.081,0.,1.);
   float sunshaft=smoothstep(.01,.24,pane)*(1.-smoothstep(.77,1.,pane));
   float beam=1.-smoothstep(5.1,14.55,p.y+.43*off);
   fall=beam*sunshaft;
  }
  // The well's draw band has dragged two long returning sweeps into
  // the same floor. Its east lip is still a way to the frost road.
  vec2 pit=p-vec2(258.14,70.97);
  float bend=clamp((p.y-14.)/44.,0.,1.);
  float route=mix(291.7,261.8,bend)+.61*sin(bend*6.);
  float lane=(p.x-route)*.83+.28*(split-.52);
  float w=smoothstep(14.,24.,p.y);
  float rub=(1.-smoothstep(.04,2.28,abs(lane+.71)))*dry;
  float edge=abs(lane)-1.46;
  heel+=w*(rub*.71+.36*(1.-smoothstep(.013,.23,abs(edge)))*
        smoothstep(.41,.74,scoring));
  oil+=w*.74*(1.-smoothstep(1.62,4.76,abs(lane)));
  float coil=p.x-268.7+.043*(p.y-51.)*(p.y-51.)+.18*off;
  float slip=smoothstep(38.,45.,p.y)*(1.-smoothstep(62.,69.,p.y));
  float patina=slip*(1.-smoothstep(3.,10.6,abs(coil)));
  float tooth=1.-smoothstep(.03,1.132,abs(abs(coil)-3.8)+.26*split);
  float basin=(1.-smoothstep(2.6,8.18,length(pit)))*smoothstep(252.,257.,p.x);
  float stain=clamp(oil+.48*patina+.26*shaft,0.,1.);
  float lightwood=yard*dry*(.83*heel+.35*tooth*slip+.31*patina+.23*shaft)*scoring;
  board=mix(board,board*vec3(.79,.74,.68),yard*stain);
  board+=vec3(.132,.064,.018)*lightwood+vec3(.014,.036,.038)*basin;
  board+=vec3(.059,.029,.009)*(fall+.17*patina)*dry;
  pool=max(pool,clamp(.38*lightwood+.41*fall+.19*shaft+.31*patina+.23*basin,0.,.81));
  damp=max(damp,clamp(.83*basin+.36*stain,0.,.96));
 }`;
