// The four middle summits share their crest and altitude with the wet
// page. Metres measured from the notch, before mirroring along X.
export const peaks=[[-17.6,-29.3,29.4],[-13.7,-18.4,17.3],[14.9,-16.7,22.4],[13.7,-28.4,34.7]];

// Reflect only the large shapes. The paper already has a water mask,
// the view axis, broken fibres and a dry border round each footstep.
const reflected=peaks.map(([x,z,h],i)=>`
   {
    float dz=delta.y- (${z});
    float across=delta.x*mirror-lean*dz- (${x})+.77*wavelet;
    float side=${x<0?'-':''}across;
    // Lower, longer outer landings turn towards the back of each spur.
    float run=max(0.,abs(across)-.28-.17*tooth);
    float ridge=${h.toFixed(1)}-run*mix(${[3.6,2.64,3.32,4.45][i]},1.61,smoothstep(-.2,2.4,side))
      +1.32*tooth+1.4*sin(1.26*across+tooth);
    float dip=dz*slope+1.31*wavelet;
    silhouette=max(silhouette,smoothstep(.1,1.7,dz)*(1.-smoothstep(ridge-.53,ridge+.43,dip)));
   }`).join('');

export const rangePool=`
 if(quillBank.x>0.&&tide>.04){
  vec2 delta=world.xz-quillAxis.xy;
  float away=length(scrollCast.xy-quillAxis.xy);
  float inked=1.-smoothstep(5.9,quillBank.z>0.?18.:8.89,away);
  if(inked>0.&&delta.y<3.&&rangeInk>4.){
   float mirror=quillAxis.z*quillAxis.w<=0.?1.:-1.;
   float slope=v.y/max(.22,v.z);
   float lean=mirror*v.x/max(.22,v.z);
   float wavelet=.71*(current-.5)+.32*(furrow-.5)+.34*(line-.5);
   float silhouette=0.;
   ${reflected}
   float wet=inked*smoothstep(4.,7.,rangeInk)*(1.-smoothstep(-3.,3.,delta.y));
   float foam=smoothstep(.49,.87,current+.28*wavelet);
   vec3 below=mix(vec3(.025,.092,.135),vec3(.078,.18,.203),foam);
   pool=mix(pool,below,silhouette*wet*(.59-.22*shine));
   pool+=vec3(.09,.11,.091)*wet*foam*(1.-.75*silhouette);
   // On the existing stream only, carry a narrow reflection of the
   // break in the clouds round the gravel toe. It leaves dry paper
   // and the two plays of the paw print untouched.
   float north=-delta.y;
   float bend=delta.x*mirror+1.36+1.65*sin(.54*(north-5.7))+.56*wavelet;
   float curl=1.-smoothstep(.09,1.47+.49*current,abs(bend));
   float lane=wet*smoothstep(5.9,9.,north)*(1.-smoothstep(14.6,22.,north));
   pool=mix(pool,vec3(.457,.677,.581),lane*curl*(.26+.53*foam));
  }
 }
`;
