import {Group} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {pigments,soak} from '../shore-pigment.js';
import {stain} from './festival-joinery.js';
import {openEaves} from './harbour-house.js';
import {mountPetalWorkshop} from './petal-workbench-set.js';
import {petalLanding,petalDewTime,petalState} from './petal-workbench.js';
import {insetBasin,splitLeaves} from './petal-basin.js';
import {gardenTerrace} from './petal-trellis.js';
import {coldBanks,waterFlowers} from './petal-waterbed.js';
import {sharedLoam} from './petal-clay.js';
import {gardenSurface} from './garden-slate.js';

// The lighter scraped earth belongs to the seven working faces and the
// four actual approaches. The quiet outer band continues into the slopes.
const kiln=`
 {
  vec2 soil=world.xz-vec2(223.,-127.);
  float rad=length(soil),theta=atan(soil.y,soil.x+.0001);
  float lichen=grit(soil*.542+coarse*.186),dab=grit(soil*vec2(1.34,3.66)+.345*coarse);
  float curb=sin(theta*7.+10.99557)*.093+.404*lichen;
  float trough=smoothstep(5.91,6.68,rad+curb)*(1.-smoothstep(6.79,7.91,rad-.156*lichen));
  float edgeWet=smoothstep(6.29,10.37,rad+1.76*lichen-.41*dab+.51*sin(theta*5.));
  float track=min(abs(soil.x-.131*soil.y),abs(soil.x+.376*soil.y));
  float fork=min(abs(soil.y+.197*soil.x),abs(soil.y-.578*soil.x));
  float entry=1.-smoothstep(.88,2.63,min(soil.y>0.?track:20.,soil.x>0.?fork:20.)+.532*dab);
  vec3 clay=vec3(.42,.321,.224)*(.51+.38*lichen+.168*dab);
  clay=mix(clay,vec3(.208,.224,.211),trough*.76+edgeWet*.17);
  clay=mix(clay,vec3(.152,.176,.151),edgeWet*.716);
  clay=mix(clay,vec3(.502,.405,.296)*(.774+.342*dab),entry*smoothstep(5.16,9.47,rad));
  float cut=sin(3.5*(theta+1.5707963)+.064*(rad-5.1)+sin(rad*1.52+theta*4.)*.131+.274*lichen+.09*dab);
  float bed=smoothstep(5.21,6.28,rad)*(1.-.87*entry);
  float run=1.-smoothstep(.059,.216,abs(cut));
  float streak=1.-smoothstep(.014,.096,abs(cut+.124));
  clay*=1.-.286*bed*(1.-smoothstep(.16,.47,abs(cut)));
  clay=mix(clay,vec3(.053,.108,.145)*(.793+.347*lichen),run*bed);
  clay+=vec3(.147,.167,.135)*streak*bed*(.28+.82*dab);
  clay=mix(clay,vec3(.115,.184,.154),edgeWet*bed*(.564+.409*lichen));
  clay*=1.-.47*edgeWet*(1.-entry);
  float hollow=1.-smoothstep(1.65,4.53,rad+.27*lichen);
  clay=mix(clay,vec3(.182,.276,.284)+.061*lichen,hollow);
  float rippled=sin(1.641*rad+.418*sin(soil.x*.94)+.402*dab);
  clay+=vec3(.023,.036,.047)*hollow*rippled;
  float ring=1.-smoothstep(.152,.57,abs(rad-6.65+.146*(lichen-.5)));
  float path=max(entry,1.-smoothstep(4.84,9.71,rad+.821*dab));
  float grout=1.-smoothstep(.014,.068,abs(sin(7.*theta+1.32)));
  clay=gardenSlates(world.xz,clay,path,edgeWet*.48+.39*hollow,1.,
    (.922-.323*hollow)*(1.-.82*run*bed));
  clay=mix(clay,mix(vec3(.139,.29,.241),vec3(.549,.537,.343),dab)*(1.-.47*grout),.66*ring);
  c=rubbed(c*.11+.89*clay*(.472+.528*h),soil,false,.658);
  c+=vec3(.067,.063,.041)*warm+vec3(.012,.026,.029)*cold;
  c+=vec3(.119,.24,.173)*blossomWater*hollow*(.695+.305*rippled);
 }`;
function bedding(light){
 const m=light.material();m.uniforms.printGain={value:0};m.uniforms.blossomWater={value:0};
 pigments(m);soak();
 if(m.fragmentShader)m.fragmentShader='uniform float blossomWater;\n'+gardenSurface(m.fragmentShader).replace('if(wick.w>.001)',kiln+sharedLoam+'if(wick.w>.001)');
 return m;
}


function placeParts(parts,group,m){
 return (name,x,z,size,yaw,h)=>{
  const part=parts[name].clone(true);part.visible=true;
  part.position.set(x,h,z);part.scale.setScalar(size);part.rotation.y=yaw;
  part.traverse(q=>{if(q.isMesh)q.material=m;});
  group.add(part);return part;
 };
}
export function mountPetalGarden(o,batch,light,parts){
 const group=new Group(),shade=openEaves(light),floor=bedding(light);
 group.position.set(o.x,0,o.y);
 const mat=light.material();mat.uniforms.printGain={value:0};
 const bed=batch(),stone=batch(),bank=batch(),vines=batch();
 bed.cap(o.edge,.006,stain('826e56'));insetBasin(stone);
 coldBanks(o,bank,vines);gardenTerrace(o,bank,vines);
 waterFlowers(bank,vines);
 for(const m of [shade.material,mat]){
  if(m.fragmentShader)m.fragmentShader=m.fragmentShader.replace('if(wick.w>.001)',`
   float beyond=smoothstep(14.4,28.,length(world.xz-vec2(223.,-127.)));
   float edgeWet=1.-smoothstep(-1.11,-.27,world.y);
   c=mix(c,vec3(.017,.019,.064)+.27*c,.876*beyond);
   c=mix(c,vec3(.022,.028,.081)+.13*c,.688*edgeWet);
   if(wick.w>.001)`);
 }
 const make=(b,m,name,low=false)=>{
  const mesh=b.bake(m);mesh.name=name;
  if(low)mesh.layers.set(paintOnlyLayer);
  group.add(mesh);
 };
 make(bed,floor,'WetClayFloor',true);make(stone,mat,'DewSpouts',true);
 make(bank,mat,'MorningTerraces');make(vines,shade.material,'GloryVines');
 const pose=mountPetalWorkshop(o,placeParts(parts,group,mat),group,batch,mat,splitLeaves(batch,mat));
 const bowl={x:o.x,y:o.y,z:.338,w:.59},lamps=[{x:o.x-5.436,y:o.y-11.47,z:2.83,w:.71}];
 return {group,lamps,draw(s,t,f){
  pose(s,f);shade.update(s,f);
  const landing=petalLanding(s),done=petalState(s)?.done;
  const glow=landing&&!f.reduced?Math.min(1,(s.now-landing.at)/petalDewTime):+!!done;
  floor.uniforms.blossomWater.value=glow;
  if(done){bowl.w=.27+.49*glow;lamps[1]=bowl;}else lamps.length=1;
 }};
}
