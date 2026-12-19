// Both materials cross the same seam on the vaulted landing. Let the
// graphite of the old flue diffuse into the cool, rose-tinted incline
// before it reaches the last edge of the separately latched floor.
const ashBoundary=`
 if(world.y<-.55&&n.y>.72&&world.z>44.13&&world.z<52.7){
   float contact=(1.-smoothstep(.913,2.81,abs(world.x-395.285)))*
    smoothstep(44.13,46.84,world.z)*(1.-smoothstep(49.52,52.7,world.z));
   vec3 coke=vec3(.156,.16,.145)*(.903+.168*scuff+.071*drybrush);
   coke+=vec3(.17,.074,.026)*warm+vec3(.013,.064,.054)*cold;
   c=mix(c,coke,contact);
 }
`;

// Embedded at the end of the terrain material's upward-facing pass.
// World-space deposits stay put when a neighbouring encounter takes over.
// The painting under the final kiln is the original court's cobalt dish.
export const porcelainGround=`
   if(abs(rough-.761)<.004){
     vec2 mud=p-vec2(372.81,27.41);
     vec2 ox=p-vec2(419.567,37.278);
     vec2 plateBed=p-vec2(439.878,72.098);
     vec2 pot=p-vec2(392.988,17.313);
     vec2 salt=p-vec2(398.11,58.62);
     float potRadius=length(pot);
     vec2 spinMud=mat2(.873,.488,-.488,.873)*mud;
     float shoulder=grit(spinMud*.347+vec2(off*.416,0.));
     vec2 drag=spinMud+vec2(.241*sin(spinMud.y*.83),.224*cos(spinMud.x*.62))+.319*shoulder;
     float scrape=grit(drag*vec2(1.71,1.893)+vec2(.9,1.94)*shoulder);
     // Curving sweeps catch tiny patches of light. Neither the wet
     // edge nor the pale foot of the bank forms a painted straight rail.
     float newClay=grit(mat2(1.26,-.96,.72,.91)*drag+scrape*.463+shoulder);
     float trough=length(mud/vec2(10.71,12.43));
     float rinse=1.-smoothstep(.37,1.22,trough+.21*(shoulder-.51));
     float well=1.-smoothstep(.39,1.13,length(salt/vec2(7.82,4.23))+.194*off);
     float riverBed=smoothstep(.17,.69,-world.y);
     float soaking=max(.83*well,max(.78*rinse,riverBed));
     float bankMark=1.-smoothstep(.106,.466,abs(trough-.916)+.133*(scrape-.47));
     vec3 clay=base*vec3(1.04,.934,.891)*(.82+.217*shoulder+.133*scrape);
     clay+=vec3(.087,.059,.028)*(newClay-.514)+vec3(.022,.03,.037)*bankMark;
     vec3 wetClay=vec3(.217,.237,.248)+vec3(.102,.081,.052)*(newClay-.46);
     clay=mix(clay,wetClay,.87*soaking);
     float mirror=grit(drag*vec2(2.52,4.03)+newClay*.61+scrape*.37);
     float rimMud=1.-smoothstep(.14,.96,abs(abs(mud.x+.192*mud.y)-1.99)+.317*shoulder);
     clay+=vec3(.044,.087,.108)*soaking*smoothstep(.44,.73,mirror)*(.36+.64*rimMud);
     // A pale, shrinking tongue of dry clay marks the walkable crest.
     float ribX=mud.x-.887*sin(.486*(mud.y+4.21))+.72*(shoulder-.48);
     float spine=1.-smoothstep(.28,2.06,abs(ribX)+.945*(newClay-.51));
     float toe=spine*(1.-smoothstep(5.1,10.7,abs(mud.y)));
     clay=mix(clay,vec3(.61,.436,.279)*(.641+.417*newClay+.222*scrape),.37*toe);
     float wipe=1.-smoothstep(.11,.69,abs(potRadius-5.74)+.32*shoulder);
     float bands=sin(potRadius*9.56+.43*newClay+.18*scrape);
     float wheel=1.-smoothstep(5.66,8.12,potRadius+.41*off);
     clay+=wheel*(vec3(.012,.013,.007)*bands+vec3(.054,.034,.029)*wipe);
     // Oxide staining on the stepped firing floor. Keep its centre
     // quiet for moving footprints, the three vents and the charge.
     float kilnYard=1.-smoothstep(.68,1.36,length(ox/vec2(15.11,11.8))+.09*off);
     float charcoal=smoothstep(8.73,17.28,abs(ox.x+.619*off)+.36*abs(ox.y));
     vec3 firingBed=mix(vec3(.275,.248,.228),vec3(.154,.162,.169),charcoal);
     clay=mix(clay,firingBed*(.88+.172*shoulder+.074*scrape),kilnYard);
     float kilnGlow=1.-smoothstep(.14,1.21,length((p-vec2(421.11,21.94))/vec2(6.31,8.87)));
     float slipSky=1.-smoothstep(.16,1.24,length(mud/vec2(12.17,19.27))+.21*off);
     float clayShade=.43+.57*sun;
     vec3 wash=mix(vec3(.732,.734,.84),vec3(1.13,.964,.843),.53*slipSky+.28*torch);
     c=clay*wash*clayShade;
     c+=vec3(.163,.078,.022)*warm+vec3(.026,.093,.122)*cold;
     c+=vec3(.21,.093,.017)*kilnGlow*(.658+.34*sun);
     c+=vec3(.023,.041,.052)*soaking*(.51+.54*mirror);
     ${ashBoundary}
     if(abs(drowned.x-3.)<.5&&dot(plateBed,plateBed)<211.7){
       float distDish=length(plateBed);
       vec3 underglaze=texture2D(panelArt,plateBed*vec2(.03125,-.03125)+.5).rgb;
       float bodyDish=1.-smoothstep(12.49,14.51,distDish+.26*(off-.5));
       float flowers=smoothstep(6.21,8.02,distDish);
       vec3 porcelain=mix(underglaze*vec3(.57,.617,.64),underglaze*.832,flowers);
       c=mix(c,porcelain*clayShade,bodyDish*.883);
     }
   }
`;

// Fired ware, slips and exposed rock share the floor's iron oxides.
// Retain the camera-dependent shadow and the dynamic local lamps.
const kilnWash=`
 if(kind<.5){
   float sunClay=.296+.704*(.46+.54*h)*(.48+.52*k);
   float brokenClay=.922+.159*scuff+.067*(drybrush-.5);
   float weathered=smoothstep(.05,1.16,-world.y);
   vec3 saltWash=mix(vec3(1.04,.941,.853),vec3(.661,.782,.881),weathered);
   vec3 brick=base*saltWash*brokenClay*sunClay;
   brick+=vec3(.012,.028,.044)*(.376+.624*u)+vec3(.22,.097,.033)*warm;
   brick+=vec3(.017,.082,.119)*cold;
   brick+=vec3(.07,.089,.084)*glint*(.33+weathered*.627);
   brick=mix(brick,base*vec3(1.26,1.053,.84)+vec3(.193,.077,.017),clamp(glow*1.18,0.,1.));
   c=mix(c,brick,.863);
   ${ashBoundary}
 }
`;
export function fireCoat(mat){
 const needle='if(wick.w>.001)';
 if(!mat?.fragmentShader?.includes(needle)||mat.fragmentShader.includes(kilnWash))return;
 mat.fragmentShader=mat.fragmentShader.replace(needle,kilnWash+needle);
}
