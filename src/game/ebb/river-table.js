import {Group} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {bankCarving,knot,grindingWheel} from './carved-bank.js';
import {riverCourses,grindstone} from './river-imprint.js';
import {mountStarRoad} from './star-road-set.js';
import {riverCrag} from './river-crag.js';
import {stain} from './festival-joinery.js';

export function mountRiverTable(o,batch,light){
 const group=new Group();
 group.position.set(o.x,0,o.y);
 const courses=riverCourses(o),m=grindstone(o,light,courses),carving=batch(),slab=batch();
 const plain=light.material();plain.uniforms.printGain={value:0};
 bankCarving(o,carving);
 knot(carving);
 o.props.forEach((post,i)=>grindingWheel(carving,post,i===1));
 slab.cap(o.edge,.013,stain('5a5351'));
 const stone=slab.bake(m.mat);stone.layers.set(paintOnlyLayer);stone.name='RiverStone';
 group.add(stone,carving.bake(plain),riverCrag(o,batch,light));
 const relief=mountStarRoad(o,batch,plain,group);
 return {group,lamps:[],draw(s,t,f={}){
  relief(s);
  m.draw(s,t,f.reduced);
 }};
}
