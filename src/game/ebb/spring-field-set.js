import {Group} from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {stain,carpentry} from './festival-joinery.js';
import {ebbEstuarySurface as water} from './depth.js';
import {springFields} from './spring-fields.js';
import {springDistance} from './spring-lens.js';
import {buildFieldBanks} from './spring-field-banks.js';
import {fieldJoinSurface,buildFieldAprons,buildFieldJoins} from './spring-field-joins.js';
import * as DyeFlat from './spring-dyeworks.js';
import * as WindField from './spring-windfield.js';

const artwork={DyeFlat,WindField};
const {cos,sin,abs,max,min,hypot}=Math;
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t);};

// Only touch the local, unshared scenery batches of a live spring visit.
// Shift the reed island north of the new entrance, keeping the stems and
// roots together. Cut the old terraces down below the two mountain paths.
export function openFieldGate(mesh,dx=0,dz=0){
 const name=mesh.name,reed=name==='ReedScreen',low=reed||name==='ReedEggs';
 if(!low&&!['MorningTerraces','GloryVines','SeedSpur','NurseryBank'].includes(name))return;
 const geo=mesh.geometry,{position:pos,valeDetail}=geo.attributes,field=springFields[low?0:1];
 const width=low?.92:3.3,[l,r,n,s]=field.bounds;
 let bladeDrop=null;
 for(let i=0;i<pos.count;i++){
  let x=pos.getX(i)+dx,z=pos.getZ(i)+dz;
  const y=pos.getY(i);
  if(reed){
   x+=2.49;z=-87.85+(z+85)*.74;
   pos.setXYZ(i,x,y,z);
  }
  // The leaf tips must follow the foot of their blade. Projecting a long
  // leaf vertex by vertex turns it into a vertical strip at a cliff cut.
  const blade=name==='SeedSpur'&&valeDetail?.getX(i)===2;
  if(blade&&bladeDrop!=null&&valeDetail.getZ(i)>0){
   pos.setY(i,y-bladeDrop);
   continue;
  }
  bladeDrop=null;
  if(x<l-width||x>r+width||z<n-width||z>s+width)continue;
  const q=field.sample(x,z);
  // The terrace timbers have long diagonal faces. Bury the whole end
  // of the board so the middle of a triangle cannot bridge the cut.
  const level=q.floor-(low?.19:.31);
  if(q.edge< -width||y<=level)continue;
  const cover=ease((q.edge+width)/(width-(low?.41:1.62)));
  const drop=cover*(y-level);
  if(blade&&valeDetail.getZ(i)===0&&q.edge< -1.6)bladeDrop=drop;
  pos.setY(i,y-drop);
 }
 pos.needsUpdate=true;
 geo.computeVertexNormals();
}

// A clipped face and its neighbour often start on different corners of
// the survey grid. Share the colour of each corner, including new vertices
// on the rim. A single flat tint per face used to expose the whole grid.
const key=(x,z)=>Math.round(x*4096)*2097152+Math.round(z*4096);
const pigment=hex=>{
 const k=stain(hex);
 return [(k>>16&255)/255,(k>>8&255)/255,(k&255)/255];
};
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const chalk=pigment('9b95a3'),wind=pigment('736880'),ash=pigment('41364a');
const tea=pigment('937254'),lichen=pigment('414f42'),clay=pigment('665a4b');
function bedTint(field,x,z,q){
 const high=field.id==='WindField',rim=q.edge;
 const stainA=sin(x*.78+z*1.14)+.72*cos(x*2.21-z*.65)+.33*sin(x*3.01+z*4.42);
 const stainB=cos(x*.39+z*.82)+.55*sin(x*1.66+z*.72);
 const edge=rim+.31*stainA;
 const bare=pigment(field.paint(x,z,q));
 const crest=high?ease((q.floor-4.5+.17*stainB)/1.43):0;
 const lane=ease((edge-.19)/1.13)*(1-ease((rim-2.1+.59*stainB)/2.24));
 const gate=high?1-ease(q.floor/3.21):ease((q.floor+.29)/.26);
 const soil=mix(lichen,clay,.43+.19*stainA);
 let bed;
 if(high){
  bed=mix(wind,chalk,.23+.49*crest+.092*stainB);
  bed=mix(ash,mix(bed,bare,.17),ease((edge+.11)/1.56));
 }else bed=mix(clay,bare,ease((edge+.07)/1.36));
 bed=mix(bed,soil,gate*.86);
 bed=mix(bed,tea,lane*(.47+.119*stainA+.14*gate));
 const brush=.91+.107*stainA+.083*stainB;
 return bed.map(v=>v*brush);
}

function blendLips(geometry,swatches,field){
 const {position:p,normal:n,color:c}=geometry.attributes;
 for(let i=0;i<p.count;i++){
  if(n.getY(i)<.75)continue;
  const x=p.getX(i),z=p.getZ(i),id=key(x,z);
  let paint=swatches.get(id);
  if(!paint){
   const q=field.sample(x,z);
   if(Math.abs(p.getY(i)+.012-q.floor)>.055)continue;
   paint=bedTint(field,x,z,q);
   swatches.set(id,paint);
  }
  c.setXYZ(i,...paint);
 }
}

// Sweep broken beds out from the actual contour, preserving shared edge
// vertices through the corners. The cool lower beds dip below the river;
// only the wind plateau has a tall, recessed basalt face.
function strata(field,face,high){
 const layers=high?['645763','53455f','453f52','382f43','403d4e','272d38']:
  ['60513f','504939','385352','294650'];
 const cache=new Map();
 function side([x,h,z]){
  const key=x+','+z;
  if(cache.has(key))return cache.get(key);
  const edge=(x,z)=>field.sample(x,z).edge;
  const dx=edge(x-.21,z)-edge(x+.21,z),dz=edge(x,z-.21)-edge(x,z+.21);
  const r=max(.06,hypot(dx,dz));
  const swell=.51+.21*sin(1.742*x+.73*z)+.16*cos(.91*x-2.42*z)+.084*sin(4.58*x-z);
  const v=.18+.36*swell,reach=high?.71+1.68*swell:.36+.71*swell;
  const fault=.063*sin(.79*x+2.14*z)+.032*cos(4.8*x-1.14*z);
  const at=(w,t)=>[x+w*dx/r,h+(water-.27-h)*t,z+w*dz/r];
  const row=high?[at(0,0),at(v,.052+fault*.33),at(v*.82,.126+fault*.68),
   at(reach*.34,.28+.12*swell+fault),at(reach*.28,.496+.16*swell+fault*.81),
   at(reach*.81,.68+.21*swell+fault*.52),at(reach,1)]:
   [at(0,0),at(v,.127+fault*.74),at(.76*v,.296+.24*swell+fault),
    at(reach,.69+fault),at(reach+.24,1)];
  cache.set(key,row);
  return row;
 }
 return (a,b)=>{
  const x=side(a),y=side(b);
  for(let i=0;i<layers.length;i++){
   const shade=.9+.095*cos(i*.91+a[0]*1.19-a[2]*2.68);
   face([x[i],y[i],y[i+1],x[i+1]],layers[i],0,shade);
  }
 };
}

export function buildFieldGround(b,field){
 const {face}=carpentry(b),[l,r,n,s]=field.bounds,high=field.id==='WindField';
 const flank=strata(field,face,high);
 const swatches=new Map();
 // The whole route and open floor form one mesh, including the mouths
 // buried just under the old clay. Fissures never cut the walking skin.
 contourSkin({facet(points,c,top,lit,value){
  if(top)b.facet(points,c,true,lit,value);
  else flank(points[0],points[1]);
 }},{
  bounds:[l-.62,r+.62,n-.62,s+.62],pitch:high?.395:.468,
  sample(x,z){
   const q=field.sample(x,z);
   if(q.edge>=0)swatches.set(key(x,z),bedTint(field,x,z,q));
   q.floor+=.023;
   return q;
  },
  paint([p]){
   const colour=stain(field.paint(p.x,p.y,p));
   const shade=.965+.031*sin(.64*p.x+1.084*p.y)+.037*cos(p.x*1.791-.826*p.y);
   return {colour,shade};
  }
 });
 buildFieldAprons(b,field);
 return geometry=>blendLips(geometry,swatches,field);
}

// Test the padded box of both reaches and the horizon art against the
// mixed perspective. An actor on the ground always owns its whole mesh.
function inView(p,f,field,margin){
 if(f.atlas)return true;
 const [l,r,a,b]=field.bounds,c=f.center;
 const away=hypot(max(l-p.x,0,p.x-r),max(a-p.y,0,p.y-b));
 if(away<9)return true;
 const u=f.vista||0;
 if(away>51+u*61)return false;
 const x=(l+r)*.5-c.x,z=(a+b)*.5-c.z,rx=(r-l)*.5+8,rz=(b-a)*.5+8;
 const h=field.id==='WindField'?11:5,phi=f.phi??.6,yaw=f.theta||0;
 const dx=sin(yaw),dz=cos(yaw),up=cos(phi),down=sin(phi);
 const along=x*dx+z*dz,depth=rx*abs(dx)+rz*abs(dz);
 const y=h-1.4-(f.y??.675),near=(depth-along)*up+(h-y)*down;
 const scale=u?1+u*near/springDistance(f):1;
 return abs(x*dz-z*dx)<rx*abs(dz)+rz*abs(dx)+c.w*.5*scale+margin&&
  abs(y*up-along*down)<h*up+depth*down+(f.h||c.depth*down*1.6)*.5*scale+margin;
}

export function mountSpringFields(root,batch,light){
 const tiles=springFields.map(field=>({field}));
 return (s,f)=>{
  for(const tile of tiles){
   const {field}=tile;
   const visible=s.spring===true&&!f.frontGarden&&inView(s.p,f,field,tile.group?.visible?6:3);
   if(!visible){if(tile.group)tile.group.visible=false;continue;}
   if(!tile.group){
    const group=new Group(),b=batch(),material=light.material(),kit=artwork[field.id];
    group.name=field.id;
    material.uniforms.printGain={value:0};
    const finish=buildFieldGround(b,field);
    const mesh=b.bake(fieldJoinSurface(kit.fieldSurface(material,field)||material,field.id));
    finish(mesh.geometry);
    mesh.name=field.id+'Ground';
    const banks=batch(),stone=light.material();
    stone.uniforms.printGain={value:0};
    buildFieldBanks(banks,field);
    buildFieldJoins(banks,field);
    const rim=banks.bake(fieldJoinSurface(stone,field.id,true));
    rim.name=field.id+'Banks';
    group.add(mesh,rim);
    tile.draw=kit.mountFieldArt({root:group,batch,light,field});
    tile.group=group;
    root.add(group);
   }
   tile.group.visible=true;
   tile.draw?.(s,f);
  }
 };
}
