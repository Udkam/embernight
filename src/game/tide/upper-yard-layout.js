import {keelApron} from './keel-yard-way.js';
import {ropeLane} from './ropewalk-way.js';
// The existing east shelf climbs above the old track. Expand the level
// mill side to the west only, with a solid press inside the two-way yard.
export const press=[[-49.27,.78],[-46.16,.46],[-45.79,4.54],[-46.42,5.53],[-48.89,5.95]];
// Both the smoke pass and the solid sill must choose the same boundary.
export const millShut=(s,f)=>!!(s.run&&s.tide?.voyage&&s.id==='Hunt'&&s.fight?.id==='Hunt'&&
 !s.cut&&!f.wardrobe&&!f.home&&!f.river&&f.mode==='play');
// Freight is unloaded on a timber quay once the grove is safe. Its outer
// nose stops south of the inspection path. The weigh house stays between
// the old bridge and market, with a continuous walk around both ends.
export const pannierLane={
 name:'挑篓巷',home:'Haven',floor:0,finish:'wood',requires:'groveRoot',
 outline:[[-18.21,6.78],[-18.04,3.05],[-16.61,1.73],[-13.55,1.83],
  [-10.31,2.46],[-10.14,5.87],[-12.77,7.43],[-16.86,9.12],[-18.19,8.42]],
 blocks:[[[-15.91,3.59],[-14.31,3.43],[-14.11,4.39],[-15.64,4.81],[-16.04,4.31]]],
};
export const upperYard={
 id:'upper',rooms:['Grove','Hunt','Haven','Keel'],lanes:[],retired:[],cuts:[],
 lots:[{name:'OilPressYard',home:'Hunt',floor:0,finish:'brick',requires:'groveRoot',
  outline:[[-54.27,8.11],[-53.87,2.22],[-52.38,.54],[-52.46,-2.96],[-48.75,-4.03],
   [-43.07,-3.79],[-41.24,-1.71],[-40.38,6.86],[-42.11,10.41],[-48.63,12.54],
   [-51.37,11.68],[-51.42,8.34]],
  blocks:[press],holes:[]},pannierLane,keelApron,ropeLane],
};
