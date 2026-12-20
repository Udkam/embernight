import {Group,Vector4} from '../../vendor/three.min.js';
import {finished} from './delta.js';
import {openEaves} from './harbour-house.js';
import {mountSkySight} from './sky-sight-set.js';
import {glowStep,oldMirror} from './sky-survey.js';
import {culvertStone} from './sight-inlet.js';
import {sightFloor,grindShore,sinkSlots} from './sight-mill-floor.js';
import {grindBlank,glassCradle,markedMirror,lapHeading} from './sight-mill-metal.js';

// Use the same frame as the carriage so the contact sheen follows its
// leading edge. UV0 remains the lacquer material channel.
const bedSpace=`
  vec2 rel=world.xz-vec2(257.444,-30.950);
  vec2 pan=vec2(.9594*rel.x-.2821*rel.y,.2821*rel.x+.9594*rel.y);
`;
const wiped=`
 {
  ${bedSpace}
  float brushed=grit(pan*vec2(.521,37.11)+.219*coarse);
  float brush=grit(pan*vec2(.289,4.539)+.118*brushed);
  float oxide=smoothstep(.811,1.71,abs(pan.y)+.34*brush+.22*scuff-.37);
  float tread=abs(pan.x-(washLight.w-1.633));
  float contact=1.-smoothstep(.591,1.388,tread+.177*brushed);
  vec3 bronze=mix(vec3(.279,.169,.124),vec3(.607,.447,.302),.651*brushed+.361*brush);
  vec3 flux=mix(vec3(.126,.211,.196),vec3(.266,.339,.312),brush);
  float dab=grit(pan*3.33+.176*scuff);
  float ring=length((pan-vec2(3.043,-.392))*vec2(.746,1.083));
  float cool=1.-smoothstep(.26,1.721,ring+.216*brush);
  float ripple=sin(ring*23.+.951*dab-5.16*washLight.x);
  vec3 film=mix(vec3(.167,.297,.301),vec3(.307,.464,.426),.68*brush+.26*brushed);
  film+=vec3(.21,.224,.233)*smoothstep(.69,.98,ripple)*(.561+.373*dab);
  film+=vec3(.341,.393,.364)*smoothstep(.74,.98,dab+cool*.286)*cool;
  float satin=grit(pan*vec2(.341,.841)+.32*brushed+.32*brush);
  float worn=smoothstep(.46,.796,satin+.289*oxide);
  vec3 stock=mix(mix(bronze,flux,worn),film,cool);
  stock+=vec3(.132,.162,.134)*exp(-3.944*abs(pan.x+.561*pan.y-.22))*(.462+.73*brush);
  stock+=vec3(.261,.214,.167)*exp(-6.13*abs(tread-.91))*(.353+.662*brush);
  c=stock*(.984-.623*contact)*(.617+.383*h)*(1.-washLight.z*.53);
 }
`;
const stream=`
 {
  ${bedSpace}
  float travel=pan.y*.764-world.y*.854;
  float slide=travel-washLight.x*1.924;
  float rill=pan.x-3.029;
  float wave=grit(vec2(4.462*rill,slide*1.243));
  float lane=rill+.079*(wave-.5);
  float rope=grit(vec2(18.736*lane,slide*.846));
  float spin=grit(vec2(9.312*lane,slide*4.189)+.191*wave);
  float flecks=grit(vec2(23.84*lane,slide*8.621)+.464*rope);
  float crest=smoothstep(.488,.891,.38*rope+.171*wave+.453*spin);
  float dashes=smoothstep(.593,.836,.47*spin+.374*flecks+.21*wave);
  float rainShadow=smoothstep(-5.422,-2.899,pan.y);
  float low=1.-smoothstep(-1.019,-.427,world.y);
  vec3 pool=mix(vec3(.054,.094,.118),vec3(.196,.317,.306),.41*wave+.54*rope);
  pool+=vec3(.198,.244,.199)*crest*(.216+.674*spin);
  pool+=vec3(.331,.389,.397)*dashes*(.44+.645*rope);
  pool+=vec3(.283,.348,.378)*low*smoothstep(.318,.78,spin);
  pool*=.27+.73*rainShadow;
  rivulet=(.668+.264*spin)*(.773+.227*rope);
  if(abs(world.y+1.074)<.015&&abs(n.y)>.8){
   float drift=pan.y-3.111;
   float turn=abs(rill-.079*drift);
   float nose=smoothstep(-.271,-.018,drift);
   float arc=length(vec2(turn*.87,drift*.706));
   float range=1.-smoothstep(.379,1.143,arc+.173*(.526-flecks));
   float wake=sin(24.319*arc+1.62*wave-4.74*washLight.x);
   float film=smoothstep(.371,.873,.331*wave+.228*wake+.341*spin+.237*rope);
   float spray=1.-smoothstep(.128,.594,abs(drift)+.491*turn*turn);
   rivulet=nose*range*(.156+.618*film+.547*spray);
   pool=mix(vec3(.083,.217,.234),vec3(.523,.619,.579),.594*film+.231*spray+.174*flecks);
   if(rivulet<.008)discard;
  }
  c=pool*(.794+.206*h)*(.954-.437*washLight.z);
 }
`;
const haze=`
 {
  ${bedSpace}
  float tick=washLight.x*.341;
  float rise=(world.y-.558)/2.285;
  float drift=(pan.x-3.029+.456*rise*rise)/(1.164+.659*rise);
  vec2 p=vec2(drift,rise);
  float wand=grit(p*vec2(3.283,2.741)-vec2(-.16,.697)*tick);
  float steam=grit(p*vec2(7.158,5.389)+.671*wand-vec2(.062,tick));
  float thin=grit(p*vec2(13.561,13.584)+.338*steam-vec2(.134,tick*1.211));
  float cloud=.554*wand+.317*steam+.128*thin;
  float plume=(1.-smoothstep(.413,.955,abs(drift)))*(1.-smoothstep(.113,.991,rise));
  plume*=smoothstep(.004,.144,rise);
  lapse=.437*plume*smoothstep(.272,.794,cloud)*(1.-.83*washLight.z);
  if(lapse<.009)discard;
  c=mix(vec3(.513,.556,.512),vec3(.73,.789,.733),.223+.621*cloud);
 }
`;
const sleeve=`
 {
  float turned=clamp(dot(c,vec3(.29,.51,.2)),0.,1.);
  float film=smoothstep(.055,.341,base.g-base.r);
  vec3 iron=mix(vec3(.123,.096,.077),vec3(.776,.498,.222),turned);
  vec3 grime=mix(vec3(.078,.107,.108),vec3(.187,.37,.351),turned+.073*coarse);
  c=mix(iron,grime,film*(.358+.66*scuff));
  c+=vec3(.274,.191,.092)*glint;
  c+=vec3(.209,.142,.056)*warm;
 }
`;
function enamel(m,shader,clock){
 m.uniforms.printGain={value:0};
 m.uniforms.washLight={value:clock};
 if(m.fragmentShader)m.fragmentShader='uniform vec4 washLight;\n'+
  m.fragmentShader.replace('if(wick.w>.001)',shader+'if(wick.w>.001)');
 return m;
}

export function mountSightMill(o,batch,light,parts,note){
 const group=new Group();
 group.position.set(o.x,0,o.y);
 const {floor,mill}=sightFloor(o,batch,light);
 group.add(floor);
 const extra=(owner,b,m,name)=>{
  const item=b.bake(m);item.name=name;owner.add(item);return item;
 };
 const clock=new Vector4(),patina=enamel(light.material(),wiped,clock);
 const shade=openEaves(light),iron=enamel(shade.material,sleeve,clock);
 const plain=light.material(),stone=culvertStone(light);
 plain.uniforms.printGain={value:0};
 const put=(key,x,y,scale,yaw,h=0)=>{
  const item=parts[key].clone(true);
  item.visible=true;item.position.set(x,h,y);item.rotation.y=yaw;item.scale.setScalar(scale);
  item.traverse(q=>{if(q.isMesh)q.material=q.name==='SpyglassLamp'||q.name==='SightSillEmber'?plain:iron;});
  group.add(item);return item;
 };
 const shore=batch(),stand=batch(),mould=batch(),dish=batch(),seat=batch(),sheet=batch(),drain=batch();
 sinkSlots(drain);
 extra(group,drain,plain,'InkSieve');
 grindShore(shore,o);
 extra(group,shore,stone,'LensFoundation');
 const press=batch(),race=batch(),spray=batch();
 grindBlank(mould,dish,press,race,spray);
 extra(group,mould,stone,'CopperBedding');
 extra(group,dish,patina,'MirrorBlank');
 const shoe=extra(group,press,stone,'LapCarriage');
 const flow=enamel(light.material(),stream,clock);
 flow.transparent=true;flow.depthWrite=false;flow.forceSinglePass=true;
 if(flow.fragmentShader)flow.fragmentShader='float rivulet;\n'+flow.fragmentShader
  .replace('cutaway*fade*','rivulet*cutaway*fade*');
 extra(group,race,flow,'LapRace');
 const mist=enamel(light.material(),haze,clock);
 mist.transparent=true;mist.depthWrite=false;mist.forceSinglePass=true;
 if(mist.fragmentShader)mist.fragmentShader='float lapse;\n'+mist.fragmentShader
  .replace('cutaway*fade*','lapse*cutaway*fade*');
 extra(group,spray,mist,'LapVapour');
 const [x,y]=o.props.find(([x])=>x>0);
 const crown=put('SpyglassCrown',x,y,1.04,-.387);
 crown.getObjectByName('SpyglassWallBracket').visible=false;
 glassCradle(stand);extra(crown,stand,plain,'CrankedYoke');
 const cast=mountSkySight(o,put,crown);
 // The player walks across the collector. Sink only the physical lid
 // and its socket; keep the glint at the calibrated optical height.
 const sill=group.getObjectByName('SightMirrorSill');
 const inset=new Group();
 inset.name='InsetSill';inset.scale.y=.051;inset.position.y=.011;
 inset.add(sill.getObjectByName('SightMirrorInlay'),sill.getObjectByName('SightSillCover'));
 sill.add(inset);
 const lightSpot=light.material();
 lightSpot.transparent=true;lightSpot.depthWrite=false;lightSpot.forceSinglePass=true;
 lightSpot.uniforms.printGain={value:0};
 if(lightSpot.fragmentShader)lightSpot.fragmentShader=lightSpot.fragmentShader
  .replace('cutaway*fade*','.286*cutaway*fade*');
 sill.getObjectByName('SightSillEmber').material=lightSpot;
 markedMirror(seat,sheet);
 extra(group,seat,plain,'ThirtySevenCuts');
 const paper=extra(group,sheet,plain,'CopperMemo');
 const target=oldMirror();
 const far={x:o.x+4.969,y:o.y-15.862,z:3.083,w:.37};
 const glimmer={x:o.x+x,y:o.y+y,z:2.736,w:0};
 const pan={x:target.x,y:target.y,z:.491,w:0};
 const desk={x:note.x-.811,y:note.y-.68,z:1.023,w:.623};
 const lamps=[far];
 return {group,lamps,draw(s,t,f){
  shade.update(s,f);cast(s);
  const live=s.id===o.id&&!!s.fight;
  const step=live?0:glowStep(s);
  const time=f.reduced?0:s.now,lift=.638*Math.sin(.818*time);
  clock.set(time,step,Number(live),lift);
  shoe.position.set(lift*Math.cos(lapHeading),0,lift*Math.sin(lapHeading));
  mill.z=Number(live);mill.w=step?.61:0;
  paper.visible=finished(s,o.id)&&!live&&!s.tide.arc.readings.includes(o.id);
  far.w=live?.194:.604;
  lamps.length=1;
  if(step){
   glimmer.w=step===1?.891:1.151;
   pan.w=s.tide.arc.bankFinds?.includes(o.id)?.339:.831;
   lamps.push(glimmer,pan);
  }
  if(paper.visible)lamps.push(desk);
 }};
}
