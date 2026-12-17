import * as T from '../../vendor/three.min.js';
import {areas} from '../land.js';
const wells=areas.Grove.walls.filter(q=>q.type==='pit');
const clamp=n=>Math.max(0,Math.min(1,n));
// These are collapsed wells, not secondary goals. Recolour the old
// authored mesh in place, keeping its actual stone edge and hole insides.
export function groveWellTone(x,y,h,ceramic,colour){
 if(ceramic[1]<.115||h>.39||h< -2.55)return null;
 for(const w of wells){
  const dx=x-w.x,dy=y-w.y,r=Math.hypot(dx,dy);
  if(r>w.r+.76)continue;
  const lens=Math.max(0,(dx*.61+dy*.79)/Math.max(.3,r));
  const crescent=clamp((lens-.34)/.61);
  if(h< -1.65&&r<w.r+.021)
   return {rgb:[.079+.007*crescent,.184+.029*crescent,.173+.019*crescent],emissive:.052+.031*crescent};
  if(r<w.r-.17)return null;
  if(h<.017)return {
   rgb:[.116+.109*crescent,.227+.117*crescent,.213+.094*crescent],
   emissive:.045+.112*crescent*crescent
  };
  const inherit=Math.max(.02,.126-.113*Math.max(0,r-w.r));
  return {rgb:[colour[0]*.42+.041,colour[1]*.51+.026,colour[2]*.44+.023],
   emissive:inherit+.022*crescent};
 }
 return null;
}
export function installGroveWellTone(nodes){
 const vector=new T.Vector3(),pairs=[];
 for(const name of ['GroveStone','GroveFoundation','GroveFresco']){
  const layer=nodes[name];if(!layer)continue;
  layer.updateWorldMatrix(true,true);
  layer.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const old=mesh.geometry,p=old.getAttribute('position'),c=old.getAttribute('color'),u=old.getAttribute('uv');
   if(!p||!c||!u||c.count!==p.count||u.count!==p.count)return;
   let g=null,count=0;
   for(let i=0;i<p.count;i++){
    vector.set(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(mesh.matrixWorld);
    const row=groveWellTone(vector.x,vector.z,vector.y,[u.getX(i),1-u.getY(i)],[c.getX(i),c.getY(i),c.getZ(i)]);
    if(!row)continue;
    if(!g)g=old.clone();
    const color=g.getAttribute('color'),uv=g.getAttribute('uv');
    color.setX(i,row.rgb[0]);color.setY(i,row.rgb[1]);color.setZ(i,row.rgb[2]);
    uv.setY(i,1-row.emissive);
    count++;
   }
   if(g)pairs.push({mesh,old,g,count});
  });
 }
 let state=false;
 const tune=active=>{
  if(state!==active){state=active;for(const p of pairs)p.mesh.geometry=state?p.g:p.old;}
  return pairs.reduce((n,p)=>n+p.count,0);
 };
 return tune;
}
