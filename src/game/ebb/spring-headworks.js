import {buildCrag,buildPass} from './spring-headworks-cliff.js';
import {buildWheel,buildSouthBank,feedSluice} from './spring-headworks-water.js';

function headrace(batch){
 buildCrag(batch);
 feedSluice(batch);
}

// X/Z extents include submerged foundations. Morning Vale tightens these
// to the measured mesh once the spring tile has been prepared.
const works=new Map([
 ['FerrySpit',[headrace,235.53,-107.46,6.38,8.1,3.54,-1.42]],
 ['HighSteps',[buildPass,220.11,-106.55,2.98,6.72,4.32,-1.39]],
 ['JadeWindow',[buildWheel,250.42,-102.96,9.06,4.53,4.72,-1.56]],
 ['SouthBluff',[buildSouthBank,256.62,-87.91,10.76,5.29,4.38,-1.49]]
]);

export function workBounds(id){
 const entry=works.get(id);
 if(!entry)return null;
 const [,x,z,rx,rz,top,bottom]=entry;
 return {x,z,rx,rz,top,bottom};
}

export function buildSpringWorks({id,batch}){
 const entry=works.get(id);
 if(!entry)return false;
 entry[0](batch);
 return true;
}
