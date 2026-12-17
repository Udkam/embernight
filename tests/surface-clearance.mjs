// Renderer facets use metres. Tests replay support enquiries against the
// same baked triangles rather than comparing invisible navigation graphs.
function height(f,x,y){
 const [[ax,az,ay],[bx,bz,by],[cx,cz,cy]]=f;
 const d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(d)<.000001)return null;
 const u=((by-cy)*(x-cx)+(cx-bx)*(y-cy))/d,v=((cy-ay)*(x-cx)+(ax-cx)*(y-cy))/d,w=1-u-v;
 return Math.min(u,v,w)<-.00003?null:u*az+v*bz+w*cz;
}
export function clearanceMesh(){
 const table=new Map();
 function add(t){
  const xs=t.map(q=>Math.floor(q[0])),ys=t.map(q=>Math.floor(q[2]));
  for(let x=Math.min(...xs);x<=Math.max(...xs);x++)for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
    const k=x+'/'+y;if(!table.has(k))table.set(k,[]);table.get(k).push(t);
  }
 }
 return {
  add,
  facet:(p,c,up)=>{if(up)for(let i=1;i<p.length-1;i++)add([p[0],p[i],p[i+1]]);},
  heights:(x,y)=>(table.get(Math.floor(x)+'/'+Math.floor(y))||[]).map(f=>height(f,x,y)).filter(z=>z!=null)
 };
}
