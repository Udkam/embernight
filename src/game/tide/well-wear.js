// The wheelhouse and the rope walk own different batches. The loaded
// cart followed the same two rounded corners on both sets of flagstones.
// Measure from the centre of the cart axle in world metres on each face.
const cart=`
 if(n.y>.74&&world.y>-.057&&world.y<.038&&world.x< -4.3&&world.x> -23.5&&world.z<40.63){
   vec2 bank=world.xz;
   vec2 tip=bank-vec2(-16.143,26.9);
   float lane=bank.y-29.;
   if(bank.y>34.1){
     lane=bank.x> -9.47 ? bank.y-39.16 :
       bank.y>37.5 ? length(bank-vec2(-9.47,37.5))-1.66 : -bank.x-11.13;
   }else if(bank.x> -13.16){
     lane=bank.y>31.03 ? -bank.x-11.13 : 2.03-length(bank-vec2(-13.16,31.03));
   }else if(tip.x<0.){
     lane=dot(tip,vec2(-.63078,-.77596))>0. ?
       dot(tip,vec2(-.77596,.63078))-2.1 : length(tip)-2.1;
   }
   float ends=smoothstep(-23.38,-20.73,bank.x+.62*(coarse-.5))*
              (1.-smoothstep(-7.31,-4.34,bank.x+.38*(fine-.5)));
   // The foot of the steps and the raised sill are separate roads.
   // Do not trace a second pair of tracks through the open stairwell.
   if(bank.y>34.1&&bank.x< -12.67)ends*=smoothstep(-14.89,-12.61,bank.x);
   if(ends>.0&&abs(lane)<2.05){
     float wet=grit(.589*bank+.91*coarse);
     float sweep=grit(vec2(1.74*lane,.535*(bank.x+bank.y)));
     float scoured=lane+.055*(fine-.5)+.114*(sweep-.5);
     float slot=abs(scoured)-.595+.093*(wet-.5);
     float mud=1.-smoothstep(.34,1.93,abs(scoured)+.34*(wet-.5));
     float worn=1.-smoothstep(.09,.391,abs(slot)+.059*coarse);
     float crack=1.-smoothstep(.022,.094,abs(slot)+.047*(fine-.5));
     float bevel=1.-smoothstep(.018,.069,abs(slot-.113)+.023*(coarse-.5));
     float chip=grit(bank*vec2(2.381,2.657)+wet);
     float caught=smoothstep(.326,.692,.58*chip+.49*sweep);
     float scar=ends*(.334+.541*caught+.20*(fine-.5));
     vec3 clay=vec3(.266,.214,.146)*(.55+.38*wet+.363*sweep);
     vec3 tread=mix(c,clay,mud*(.331+.162*sweep));
     tread+=vec3(.076,.058,.024)*(worn*.673+bevel*(.411+.42*wet));
     tread*=1.-crack*(.281+.24*caught+.083*coarse);
     c=mix(c,tread,scar);
   }
 }
`;

// A shallow copper drain curves away from the fixed tube, past the
// valve and back to the opposite stair. Leave the upper traffic dry.
const channel=`
 if(n.y>.75&&abs(world.y+3.6)<.039&&abs(world.z-29.)<1.81){
   vec2 hall=world.xz;
   float across=abs(hall.x);
   float bend=1.-smoothstep(.84,3.04,across);
   float tread=hall.y-28.831-.423*bend;
   float runoff=grit(vec2(hall.x*.79,tread*4.73)+.348*coarse);
   float soak=1.-smoothstep(.039,.947,abs(tread)+.238*(runoff-.5));
   float edgeWet=1.-smoothstep(.123,1.31,abs(tread));
   float side=1.-smoothstep(7.46,8.201,across);
   c*=.79+.119*fine+.14*coarse+.11*edgeWet;
   c+=vec3(.021,.071,.066)*side*soak*(.356+.72*runoff);
   c*=1.-.366*(1.-smoothstep(.22,1.028,length(hall-vec2(0.,27.62))));
 }
`;

export function wellWear(material,below=false){
 const key='if(wick.w>.001)';
 if(material.fragmentShader?.includes(key))
  material.fragmentShader=material.fragmentShader.replace(key,(below?channel:cart)+key);
 return material;
}
