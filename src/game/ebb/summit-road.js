import {carpentry} from './festival-joinery.js';
import {floeSpans} from './floe-road.js';
import {snowCover,shale} from './summit-snow.js';

// Both links share the lake's mitre. It projects every cut sideways all
// the way to the actual polygon, including the turn in the biscuit bank.
export function mountSummitRoad(link,batch,light){
 const b=batch(),clay=link.slug==='BiscuitToMoraine',r=link.width*.5;
 const {beam,face}=carpentry(b),spans=floeSpans(link);
 for(const [i,at] of spans.entries()){
  const point=(t,v)=>at(t,v,-.023);
  for(let j=0;j<16;j++){
   const a=r*(j/8-1),d=r*((j+1)/8-1);
   face([point(0,a),point(0,d),point(1,d),point(1,a)],clay?'715441':'6b8186');
  }
  for(const side of [-1,1]){
   const rim=(t,u,h)=>at(t,side*(r+u),h);
   const rows=[0,.271,.439,.732,1].map(t=>{
    const scour=Math.sin(4.66*t+side*.81+i);
    return [rim(t,0,-.023),rim(t,.064,-.178-.041*scour),rim(t,.39+.152*scour,-.546),
     rim(t,1.39+.537*scour,-1.316+scour*.163),rim(t,2.4,-2.724)];
   });
   shale(b,rows,clay?['926953','675244','4f4037','2d3136']:['93a39e','747e81','46515b','283542']);
   if(clay&&side<0){
    // The broken hauling rail is embedded below the open walking shoulder.
    beam(rim(.016,.154,-.334),rim(1,.164,-.34),.231,.188,'664832');
    beam(rim(.67,.612,-.896),rim(.89,.18,-.378),.141,.176,'49382a');
   }
   if(!clay&&side>0){
    // The southern bank has split into thin slabs under the hanging cable.
    face([rim(.11,.15,-.314),rim(.39,1.071,-.61),rim(.687,.308,-.679)],'738889');
    face([rim(.39,1.071,-.61),rim(.623,1.625,-1.33),rim(.687,.308,-.679)],'415f6b');
   }
  }
 }
 const mesh=b.bake(snowCover(light));
 mesh.name=clay?'ClayRunnerCut':'SnowTrough';
 return mesh;
}
