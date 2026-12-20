// Old crossings meet a shared grade. The new quay and the inner
// unloading ramp use the same world coordinates, including in saves.
export const loftBoundary=[
 [298.44,-9.392],[300.795,-9.94],[304.051,-8.892],[305.337,-6.848],
 [305.614,-5.466],[308.864,-5.212],[309.337,5.113],[307.627,7.113],
 [304.892,8.321],[301.866,8.179],[301.804,6.145],[301.857,5.362],
 [301.232,4.539],[299.412,4.263],[298.242,3.939],
 [299.124,2.847],[300.45,1.747],[300.498,-.413],
 [299.921,-1.573],[298.581,-2.582],[298.161,-4.618]
];
const {min,max,abs}=Math;
export const dockDatum=-.836;
export function loftLevel(y,x){
 if(x>=317||x<=298||y<=-8.062||y>=5.147)return 0;
 const apron=(321-x)*.5-.8660254037844386*abs(y)-3.209+.817*max(0,x-308.541);
 const lip=x-315.836+.214*y;
 // Even the inner shoulder at radius 10.18 m has to stay level for
 // the first star, and the adjoining clock trial is also a flat deck.
 const inside=2.972+min(.558,.416*max(0,310.67-x))+min(3.576,.59*max(0,308.312-x));
 return min(0,max(dockDatum,(abs(y)-inside)*.328,lip*.343,(y-5.147)*.328,
  (-8.062-y)*.338,-apron*.366,(-y-5.848+.219*(x-306))*.361));
}
export const netLoft={
 id:'netLoft',rooms:['Sounding'],cuts:[loftBoundary],
 lots:[{name:'退潮埠',home:'Sounding',outline:loftBoundary,slope:loftLevel,
  finish:'towpath',crossStep:.26,sign:(x,y)=>loftLevel(y,x)<-.66?'洗船底':'船匠坡'}],
};
// The flat saves predate the low landing. A height is translated only
// on the former square, never at invented points in the new dock.
export function priorSquareLevel(s,o){
 const p=s.p;
 if(!o||!p||p.floor!==0||s.fight||s.id!==o.id)return null;
 const h=loftLevel(p.y,p.x);
 if(h>=0||p.x<o.x-15)return null;
 const u=p.x-o.x,v=p.y-o.y;
 if(!o.edge.every(([x,z],i)=>{
  const [a,b]=o.edge[(i+1)%o.edge.length];
  return (a-x)*(v-z)-(b-z)*(u-x)>=-.002;
 }))return null;
 return h;
}
