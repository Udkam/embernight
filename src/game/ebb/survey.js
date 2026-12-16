// Shore additions never carve away a point occupied by a save from the
// first six-bridges build. Hulls remain convex, so the collision planes,
// room map, approach paths and waterline all inherit the same footprint.
export function mergeEdges(old,extensions){
  const points=old.concat(extensions).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  function lip(seq){
    const edges=[];
    for(const p of seq){
      while(edges.length>1&&turn(edges.at(-2),edges.at(-1),p)<.001)edges.pop();
      edges.push(p);
    }
    edges.pop();return edges;
  }
  return lip(points).concat(lip(points.slice().reverse()));
}
const broad=(r,h,t)=>[[-r+t,-h],[r-t,-h],[r,-h+t],[r,h-t],[r-t,h],[-r+t,h],[-r,h-t],[-r,-h+t]];
const cases={
  Washbank:[[-12.6,-9.3],[3.4,-12.8],[10.4,8.9],[-6.2,12.7]],
  Blotter:[[-8.3,-12.6],[8.3,-12.6],[11.8,12.2],[-11.8,12.2]],
  Album:[[-14.1,-7.6],[-6,-12.6],[7.5,-12.7],[14.2,-7.7],[-2.7,13.1]],
  Registry:broad(14.8,12.6,1.13),
  Proof:[[-8.9,-10.3],[14.4,-9.1],[10.8,10.6],[-13.3,9.9]],
  Landscape:broad(15.5,12.7,2.81),
  Wick:[[-9.6,-12.5],[11.8,-9.3],[3.2,13.1],[-8.6,11.4]],
  Wings:[[-13.6,-8.8],[-9.5,11.3],[8.2,12.7],[12,-9.6]],
  Tint:broad(12.6,10.7,3.87),
  Judges:[[-14.7,-10.6],[12.4,-12.8],[10.2,12.9],[-10.3,12.6]],
  Props:[[-12.6,9.9],[9.2,11.8],[14.4,-6.7],[-11.7,-8.9]],
  Apron:broad(15.3,12.9,.98),
  Silt:[[-12.7,-9.4],[8.7,-12.5],[13.4,4.1],[-3.2,12.8]],
  Spin:[[.412,-13.1],[-13.3,-4.7],[8.3,10.1]],
  Biscuit:broad(12.4,11.8,2.47),
  Flue:[[-16.3,-6.7],[16.3,-6.7],[16.3,5.8],[-16.3,5.8]],
  Shardgate:[[-12.4,-9.5],[12.3,-6.2],[12.4,11.5],[-10,10.6]],
  Crust:[[-12.1,-6.5],[8.2,-12.2],[12.8,5.2],[-8.3,11.1]],
  Moraine:[[-14.8,-2.8],[2,-13.2],[10.6,-7.1],[8.2,12.7],[-10.7,10.1]],
  Float:[[-11.4,8.5],[4.6,13.2],[12.7,-5.7],[-8,-12.5]],
  Muzzle:[[-11.9,-11.2],[13.7,-11.2],[-5.4,14.2],[3.9,14.1]],
  Snowdrift:[[-13.8,2.54],[-7.5,-12.1],[9,-10.4],[8,12.7]],
  Crystal:[[-14.4,-6.8],[-8,-13],[6.9,-13.6],[15.8,-4.3],[11.8,12],[-11.3,10.8]],
  Catch:broad(12.9,10.4,.75),
  Winder:broad(11.6,12.7,1.53),
  Counter:broad(13.1,11.4,4.67),
  Turret:broad(15,12.8,.53),
  Pendula:broad(12.9,11.2,2.17),
  Dust:[[-10.4,-10.2],[12.1,-8.3],[11.2,3.5],[-2.2,12.8]],
  Sight:[[-9.8,-11.9],[8.1,-11.6],[13.8,6.3],[-8.6,10.6]],
  Moonpool:[[-11.3,-9.2],[13.4,-4],[9.5,10.8]],
  Arcade:[[-13.6,-7.7],[-1.2,-12.7],[11.5,-7.3],[13.7,6.2],[-6.4,12.7]],
};
export function bend(id,old){
  return cases[id]?mergeEdges(old,cases[id]):old;
}
