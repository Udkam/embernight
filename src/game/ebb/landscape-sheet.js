// Unbounded Scroll. Keep the old southern dock and all four stone screens.
// The west margin and the farther paper-bank are new playable ground, not
// part of a decorative poster. Measurements are local to Landscape.
export const landscapeSheet=Object.freeze([
 [-20.32,-8.52],[-19.44,-11.26],[-15.92,-13.77],[-9.02,-15.71],[-1.27,-16.21],
 [8.54,-15.93],[14.44,-15.12],[18.78,-12.31],[20.34,-8.13],[20.54,.36],
 [18.94,7.15],[15.24,10.24],[11.17,12.48],[4.82,13.56],[-4.24,13.47],
 [-11.81,13.01],[-15.79,10.93],[-17.24,6.17],[-18.12,1.22],
]);
const {min,max,abs,sin}=Math;
const clip=(n,a,b)=>min(b,max(a,n));
export function landscapeFrame(o,p,master,ratio){
 const dx=master.x-p.x,dy=master.y-p.y;
 if(ratio<.928){
  const phi=.997;
  return {x:p.x+clip(dx*.442,-7.46,7.46),z:p.y+clip(dy*.448,-7.45,7.45)-.51,phi,
   w:clip(max(18.57,abs(dx)+6.05,(sin(phi)*abs(dy)+7.14)*ratio),18.57,29.63)};
 }
 const mid=(p.x+master.x)*.5-o.x,back=(p.y+master.y)*.5-o.y;
 const phi=.784,w=max(39.17,ratio*20.36,abs(dx)+8.76);
 return {x:o.x+clip(mid*.306,-2.45,2.45),z:o.y+clip(back*.363,-2.62,2.62)-.991,phi,w};
}

export function scrollHem(b){
 // The far chained fold lives outside the standing sheet. It forms a low
 // continuous silhouette as the front unrolls, not a wall over the fight.
 const rows=[[-13.7,-15.38],[-9.6,-16.64],[-5.3,-17.03],[-.71,-17.29],
  [4.08,-17.27],[8.69,-17.02],[12.66,-16.72],[16.44,-15.37]];
 const folds=[[0,-.34],[-.41,-.227],[-.71,.227],[-.92,.672],[-1.23,.745],[-1.52,.39],[-1.61,.038]];
 for(let i=1;i<rows.length;i++)for(let k=1;k<folds.length;k++){
   const at=([x,y],[dz,z])=>[x,z,y+dz];
   b.facet([at(rows[i-1],folds[k-1]),at(rows[i],folds[k-1]),at(rows[i],folds[k]),at(rows[i-1],folds[k])],
    ['6d6450','8e8168','a49274','b7a486','9d876d','655745'][k-1],true,0,.94+i%3*.029);
 }
}
