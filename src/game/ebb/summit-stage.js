import * as T from '../../vendor/three.min.js';
import {crossings,finished,roadAllowed} from './delta.js';
import {mountWinterControl} from './winter-set.js';
import {winterLineOpen} from './winter-cable.js';
import {snowCover} from './summit-snow.js';
import {cleftBanks,hollow} from './summit-banks.js';
import {boulderHoles,lostLeaf,slipSocket,pulledGroove} from './summit-marks.js';

// The old flat plate and the red line shared the colour of the ice under
// moonlight. Retain the exact coil, release and hanging-line geometry.
function tarredLine(light){
 const m=light.material(),tag='if(wick.w>.001)';
 m.uniforms.printGain={value:0};
 if(m.fragmentShader)m.fragmentShader=m.fragmentShader.replace(tag,`
   if(paint.r>paint.g*1.34){
    c=mix(vec3(.48,.059,.032),vec3(.917,.216,.081),.26+.38*scuff+.235*abs(n.y));
   }else{
    c=mix(c,vec3(.175,.117,.078)*(.72+.52*scuff),.819);
   }
  `+tag);
 return m;
}

export function mountMoraine(o,batch,light,note){
 const group=new T.Group(),stone=light.material(),lamps=[];
 const path=crossings.BehindIceWeir;
 group.name='SummitHollow';group.position.set(o.x,0,o.y);
 stone.uniforms.printGain={value:0};
 const part=(name,fn,material=stone)=>{
  const b=batch();fn(b,o);
  const mesh=b.bake(material);
  mesh.name=name;group.add(mesh);
  return mesh;
 };
 part('SummitSnow',hollow,snowCover(light));
 part('CleftWall',cleftBanks);
 part('BoulderHoles',boulderHoles);
 part('CableShoe',slipSocket);
 const groove=part('HaulScour',b=>pulledGroove(b,o,path.winter));
 const page=part('BirchLeaf',b=>lostLeaf(b,o,note));
 const control=mountWinterControl(o,group,batch,tarredLine(light));
 return {group,lamps,draw(s){
  control(s);
  groove.visible=winterLineOpen(s)&&roadAllowed(s,path);
  page.visible=finished(s,o.id)&&!s.fight&&!s.tide.arc.readings.includes(o.id);
  lamps.length=0;
  if(page.visible)lamps.push({...note,z:.579,w:.411});
 }};
}
