import * as T from '../../vendor/three.min.js';
import {finished} from './delta.js';
import {floeGlaze,fissure,clearSlab} from './floe-paint.js';
import {floeLight,underLake,foldedNote} from './floe-street.js';
import {pressedIce,strandedRoof,roofStops} from './floe-shore.js';
import {pressureRidges,upperGable} from './floe-rift.js';

export function mountFloe(o,batch,light,note){
 const {glass,roof,draw}=floeGlaze(o,note,light);
 const group=new T.Group(),mat=light.material(),lamps=[];
 group.name='FloatingLake';group.position.set(o.x,0,o.y);
 mat.uniforms.printGain={value:0};
 const make=(name,fn,coat=mat)=>{
  const b=batch();fn(b);
  const m=b.bake(coat);
  m.name=name;group.add(m);
  return m;
 };
 make('FloeDrownedStreet',b=>{
  clearSlab(b,o,-1.064,'08151c');
  for(let k=0;k<o.edge.length;k++)b.side(o.edge[k],o.edge[(k+1)%o.edge.length],-1.531,-.018,'091927');
  underLake(b);
 },roof);
 const lid=make('FloeGlass',b=>clearSlab(b,o),glass);
 lid.renderOrder=-3;
 make('FloeWindwardBank',b=>pressedIce(b,o));
 make('FloePressureRidges',b=>pressureRidges(b,o));
 make('FloeUpperGable',upperGable);
 make('FloeHouse',strandedRoof);
 make('FloeObstacles',b=>roofStops(b,o));
 make('FloePressure',b=>fissure(b,note,o,false));
 const lit=make('FloeLitPressure',b=>fissure(b,note,o,true),light.material());
 lit.material.uniforms.printGain={value:0};
 lit.material.uniforms.fade={value:0};
 lit.material.transparent=true;lit.material.depthWrite=false;lit.material.side=T.FrontSide;
 const paper=make('FloeFoldedLetter',b=>foldedNote(b,note,o));
 return {group,lamps,draw(s,t,f){
  const q=floeLight(s,note),battle=!!s.fight;
  draw(q,battle);
  lit.visible=!battle&&q.pressure>0;
  lit.material.uniforms.fade.value=q.pressure;
  const canRead=finished(s,o.id)&&!q.read&&!battle;
  paper.visible=canRead;
  lamps.length=0;
  if(canRead)lamps.push({...note,z:.669,w:.456});
 }};
}
