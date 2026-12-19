// The existing east shelf climbs above the old track. Expand the level
// mill side to the west only, with a solid press inside the two-way yard.
export const press=[[-49.27,.78],[-46.16,.46],[-45.79,4.54],[-46.42,5.53],[-48.89,5.95]];
// Both the smoke pass and the solid sill must choose the same boundary.
export const millShut=(s,f)=>!!(s.run&&s.tide?.voyage&&s.id==='Hunt'&&s.fight?.id==='Hunt'&&
 !s.cut&&!f.wardrobe&&!f.home&&!f.river&&f.mode==='play');
export const upperYard={
 id:'upper',rooms:['Grove','Hunt'],lanes:[],retired:[],cuts:[],
 lots:[{name:'OilPressYard',home:'Hunt',floor:0,finish:'brick',requires:'groveRoot',
  outline:[[-54.27,8.11],[-53.87,2.22],[-52.38,.54],[-52.46,-2.96],[-48.75,-4.03],
   [-43.07,-3.79],[-41.24,-1.71],[-40.38,6.86],[-42.11,10.41],[-48.63,12.54],
   [-51.37,11.68],[-51.42,8.34]],
  blocks:[press],holes:[]}],
};
