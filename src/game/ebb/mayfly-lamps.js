import {Group} from '../../vendor/three.min.js';
import {carpentry} from './festival-joinery.js';
import {readLanterns,washLine,flightOnWater} from './mayfly-light.js';
import {lampFoot} from './mayfly-plan.js';
const {cos,sin,PI}=Math;
const wickSize=1.696;
const lampPoints=[[-.577,2.316,-.197],[-.024,2.186,-.157],[.531,2.374,-.094],
 [-.482,1.378,.181],[.043,1.266,.238],[.562,1.401,.219]];

function yoke(b){
 const {beam,face}=carpentry(b);
 // Splayed feet close on the original stone. Two bows hold the lamps
 // apart so all six paper shades can be counted from either approach.
 const ends=[[-.682,2.808,-.219],[.666,2.906,-.126]];
 for(const [i,s]of [-1,1].entries()){
  const p=[.486*s,.13,.119],q=[s*.612,1.812,.215];
  beam(p,ends[i],.108,.112,'694431');
  beam([.44*s,.18,-.318],q,.086,.093,'856241');
  beam(q,ends[i],.079,.068,'9f7643');
  beam([s*.618,.491,.253],[s*.212,.184,.391],.136,.144,'835536');
 }
 const bow=(a,z,c)=>{
  const row=[a,...lampPoints.slice(c,c+3).map(([x,y,w])=>[x,y+.469,w]),z];
  for(let i=1;i<row.length;i++)beam(row[i-1],row[i],.073,.082,'be8a50');
  for(let i=1;i<4;i++){
   const p=row[i];
   beam(p,[p[0],p[1]-.208,p[2]],.043,.046,'c7ac7a');
   face([p,[p[0]-.108,p[1]-.154,p[2]],[p[0]+.123,p[1]-.154,p[2]]],'715130');
  }
 };
 bow(...ends,0);
 bow([-.612,1.812,.215],[.612,1.812,.215],3);
}
function shadow(b,i){
 const {face}=carpentry(b);
 // A broken glint stretches down the wet grain, not a floating dot.
 for(let k=0;k<6;k++){
  const x=.068*sin(i*2.274+k),z=.107*(k-2);
  const w=.084+.167*cos(i*2.46+k*3.76)**2;
  face([[x-w,.031,z],[x+.049,.031,z-.039],[x+w,.03,z+.016],[x-.021,.031,z+.049]],
   k===2?'f8c279':'c38449',k===2?.276:.123,1-.086*k);
 }
}

export function wetGlints(b){
 const {face}=carpentry(b);
 // Short, broken reflections of the mended net just above the shallows.
 // The silt shader owns the water, including the five moving marks.
 for(let j=0;j<36;j++){
  const t=(j+.5)/36,[x,z]=washLine(t);
  const y=z+.531*cos(j*2.3),w=.033+.213*sin(j*3.79)**2;
  face([[x-w,.013,y],[x-.057,.013,y-.024],[x+w,.013,y-.012],[x,.013,y+.017]],
   j%3===1?'595341':'454e4c',0,.946+.11*sin(j));
 }
}

export function inlaidMarks(stamp,b,paper){
 const {face}=carpentry(b);
 // The original direction dies sit in the centre of worn split ends.
 // Ends run towards the inlet. The same dies still face their old roads.
 const tile=stamp.children[0];
 tile.scale.set(.596,.451,.621);tile.position.y=-.006;
 for(let j=0;j<7;j++){
  const a=.094*(j-3),l=.546+.15*sin(j*.94),r=1.272+.377*cos(j*1.493);
  const h=-.011+.0013*sin(j*1.75);
  face([[a-.026,h,-l],[a+.047,h,-l-.193],[a+.076,h,r-.16],[a-.024,h,r]],
   j%3?'644933':'846441',0,.86+.185*sin(j));
 }
 for(const s of [-1,1]){
  const w=s*(paper?.406:.342);
  face([[-.328,-.008,w-.019],[-.316,-.008,w+.027],[.351,-.008,w+.063],[.367,-.008,w+.021]],'ad8951');
 }

}

export function lampResponse(group,rack,slip,batch,wood,glow){
 const b=batch();yoke(b);rack.add(b.bake(wood));
 const base=rack.getObjectByName('MayflyStoneLampStand91');
 base.scale.y=.524;
 const reflections=[],wicks=lampPoints.map((p,i)=>{
  const node=rack.getObjectByName('MayflyWick91_'+i);
  node.position.fromArray(p);node.scale.setScalar(wickSize);
  const layer=batch();shadow(layer,i);
  const item=layer.bake(glow);item.name='WaterLamp_'+i;group.add(item);reflections.push(item);
  return node;
 });
 const ticket=slip.getObjectByName('MayflyLampSlipStone91'),hinge=new Group();
 slip.add(hinge);hinge.add(ticket);ticket.position.y-=.058;
 // Pivot at the spine so the whole ticket swings above ground.
 const spine=-1.154;
 ticket.position.x=.398;
 hinge.position.set(spine,.106,-.206);
 const tag=batch(),{face}=carpentry(tag);
 // The boatman's drawing is on the back. A short and a long reed mark
 // converge, bent like the actual choice of ways back to Arcade.
 for(let i=0;i<3;i++){
  const t=.398+.133*i;
  face([[-.214+t,-.071,.107],[-.165+t,-.071,-.112],[-.114+t,-.071,-.087],[-.16+t,-.071,.121]],'f6cd72',.143);
 }
 hinge.add(tag.bake(glow));
 const weft=batch(),rope=carpentry(weft);
 // Knot the slip to the retrieval net. These rods are flat on the shore,
 // either side of the hinge, clear of the centre of the readable spot.
 const sheet=(u,v)=>[spine+.972-4.06*u+.107*sin(.4+3.77*v),.016+.013*sin(v*6.27+u*8.19),
   -.206+(v-.5)*(1.051+1.68*u)+.15*sin(u*5.28)];
 for(let i=0;i<22;i++){
  const u=i/22,q=(i+1)/22;
  for(let j=0;j<7;j++){
   if(i>13&&i<19&&j<2)continue;
   const v=j/7,t=(j+1)/7;
   rope.face([sheet(u,v),sheet(q,t),sheet(q+.009,t),sheet(u+.009,v)],'825c3c');
   rope.face([sheet(u,t),sheet(q,v),sheet(q+.007,v),sheet(u+.007,t)],'976f43');
  }
  for(const v of [0,1])rope.beam(sheet(u,v),sheet(q,v),.044,.061,'976d42');
 }
 for(const s of [-1,1]){
  rope.beam([spine,.036,s*.565-.206],[spine,.102,s*.291-.206],.081,.086,'977049');
  rope.beam([spine-.921,.028,s*.365-.206],[spine+.862,.022,s*.316-.206],.093,.071,'68432b');
 }
 rope.beam([spine,.106,-.621],[spine,.106,.229],.055,.042,'b08956');
 slip.add(weft.bake(glow));
 const state=readLanterns(),lamp={x:0,y:0,z:1,w:0},far={x:0,y:0,z:.236,w:0};
 return (o,s,f,lamps)=>{
  const now=state(s,f.reduced),battle=!!s.fight;
  rack.scale.y=battle?.572:1;
  hinge.rotation.z=now.flip*PI;
  for(const [i,line]of now.lights.entries()){
   const [x,z]=flightOnWater(i,line,now.open),foot=reflections[i];
   foot.position.set(x,0,z);foot.scale.set(.677+.37*line.pulse,1,.445+.509*line.flow+.296*line.pulse);
   foot.visible=!battle&&(i===5||now.read);
   const node=wicks[i];
   node.scale.setScalar(wickSize*(1+.137*line.pulse));
   node.rotation.z+=.109*line.pulse*(i%2?-1:1);
  }
  lamp.x=o.x+lampFoot[0];lamp.y=o.y+lampFoot[1];
  lamp.z=1.64*rack.scale.y;lamp.w=battle?.246:.864+.216*now.lights[5].pulse;
  lamps.length=1;lamps[0]=lamp;
  if(now.open&&!battle){
   const [x,y]=washLine(.976);
   far.x=o.x+x;far.y=o.y+y;far.w=.58*now.awake;lamps[1]=far;
  }
  return now;
 };
}
