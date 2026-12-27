import {BufferGeometry,DoubleSide,Float32BufferAttribute,Group,Mesh,ShaderMaterial,Vector3,Vector4} from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';

const {PI,cos,sin,abs,min,max,floor}=Math;
const tau=PI*2,unit=t=>max(0,min(1,t));
const ease=t=>{const u=unit(t);return u*u*(3-2*u);};
const point=([x,y,z])=>new Vector3(x,y,z);
const wood=0,shale=1,broken=2,foliage=3,rent=4;
const treeHeart=new Vector3(249.5,10.8,-166.5);

// The tree sits beyond the northern walk. Its stone foot is part of the
// silhouette even from the ferry, outside the local bank streaming radius.
// Keep pigment data out of 'color': the canal selects that attribute.
function relief(){
 const xyz=[],grain=[],elder=[],faces=[],seams=[],canopy=[];
 function vertex(p,u,v,r,kind=wood,light=1,wind=0,gold=0){
  // Turn the cut toward the high road. Apply the same shear to the lip,
  // sapwood and vein, pivoting about the fixed end of the sky current.
  const turn=ease((1.27-p.distanceTo(treeHeart))/.9);
  xyz.push(p.x,p.y,p.z+.45*(p.x-treeHeart.x)*turn);
  grain.push(u,v,r);
  elder.push(kind,wind,gold,light);
  return xyz.length/3-1;
 }
 function quad(a,b,c,d){faces.push(a,b,c,c,b,d);}
 // Bake broad shadows from the actual heavy limbs. A neighbouring arm
 // casts a soft pool in the crotch without another pass in the shadow map.
 function shelter(){
  for(let i=0,k=0;i<xyz.length;i+=3,k+=4){
   if(elder[k]!==wood&&elder[k]!==shale)continue;
   const x=xyz[i],y=xyz[i+1],z=xyz[i+2];
   let cover=0;
   for(let j=0;j<canopy.length;j+=4){
    const h=canopy[j+1]-y,r=canopy[j+3];
    if(h<.25*r||h>r*5.4)continue;
    const dx=canopy[j]-x+.63*h,dz=canopy[j+2]-z-.46*h;
    const w=r+.19*h;
    const shadow=1-(dx*dx+dz*dz)/(w*w);
    if(shadow>cover)cover=max(cover,shadow*(1-.15*h/r));
   }
   elder[k+3]*=1-.58*ease(cover);
  }
 }
 function finish(){
  shelter();
  const g=new BufferGeometry();
  g.setAttribute('position',new Float32BufferAttribute(xyz,3));
  g.setAttribute('grain',new Float32BufferAttribute(grain,3));
  g.setAttribute('elder',new Float32BufferAttribute(elder,4));
  g.setIndex(faces);
  g.computeVertexNormals();
  // The two UV edges share a tangent plane. The snapped end grain does not.
  const normal=g.attributes.normal,a=new Vector3(),b=new Vector3();
  for(const [i,j] of seams){
   a.fromBufferAttribute(normal,i).add(b.fromBufferAttribute(normal,j)).normalize();
   normal.setXYZ(i,a.x,a.y,a.z);normal.setXYZ(j,a.x,a.y,a.z);
  }
  g.computeBoundingSphere();g.boundingSphere.radius+=.74;
  return g;
 }
 return {vertex,quad,faces,seams,canopy,finish};
}

// Uneven bedding planes interlock with the foot of the old stock. The
// shelves slope into the hill, leaving dark undercuts between strata.
function crag(b,x,z,rx,rz,h,key){
 // The high path looks along the bank. Let the talus fan out below the
 // roots and offset each ridge uphill so their ledges do not line up.
 const n=12,lip=[[0,1.19,.47],[.24,1.09,.68],[.39,.79,.39],[.43,.89,.86],
  [.57,.73,.69],[.7,.48,.4],[.74,.62,.97],[.91,.38,.77],[1,.19,1.12]];
 const ridgeX=rx*(.21+.16*cos(key)),ridgeZ=rz*(.18+.14*sin(key));
 const cap=b.vertex(new Vector3(x+ridgeX,h+.06,z+ridgeZ),x+ridgeX+.47*(z+ridgeZ),h+.06,1,shale,1.06);
 let row;
 for(const [j,[height,span,light]] of lip.entries()){
  const level=height+.079*sin(PI*height)*sin(key*2.3);
  const prev=row;row=[];
  for(let i=0;i<n;i++){
   const a=tau*i/n+.21*key,flat=1+.143*cos(3*a+key)+.08*sin(5*a-.34*key);
   const w=span*flat+.027*sin(3*a+2*j);
   const dx=rx*w*sin(a),dz=rz*w*cos(a);
   const rake=.21*dx+(.13+.15*sin(key))*dz+.33*span*sin(3*a+key);
   const y=(h+3.4)*level-3.4+level*rake;
   const p=new Vector3(x+dx+ridgeX*level,y,z+dz+ridgeZ*level);
   row.push(b.vertex(p,p.x+.47*p.z,y,1,shale,light*(.86+.14*sin(key+5*a))));
  }
  for(let i=0;i<n;i++){
   const k=(i+1)%n;
   if(prev)b.quad(prev[i],prev[k],row[i],row[k]);
   if(j===lip.length-1)b.faces.push(row[i],row[k],cap);
   if(!j&&i<n-2)b.faces.push(row[n-1],row[k],row[i]);
  }
 }
}

// Stations are in world X, height, Z and radius. A short, tensioned
// Hermite interpolation leaves the elbows apparent at the long turns.
function path(points,steps){
 const rows=[];
 for(let n=0;n<=(points.length-1)*steps;n++){
  const i=min(points.length-2,floor(n/steps)),t=n/steps-i,k=t*t*(3-2*t);
  const a=points[max(0,i-1)],b=points[i],c=points[i+1],d=points[min(points.length-1,i+2)];
  const l=.38*t*(1-t)*(1-t),r=.38*t*t*(1-t);
  const p=b.map((v,j)=>v+(c[j]-v)*k+l*(c[j]-a[j])-r*(d[j]-v));
  rows.push({p:point(p),r:p[3],at:n/steps});
 }
 return rows;
}

// Parallel transport keeps bark flutes running continuously around a
// crook. Vary the depth and spacing of buttresses separately from the
// fingers of exposed sapwood. All ages use the same unbroken centreline.
function limb(b,points,sides,steps,key,{split=0,flex=0,heart=false}={}){
 const rows=path(points,steps),last=rows.length-1;
 const front=new Vector3(0,0,1),side=new Vector3(),tangent=new Vector3();
 let distance=0;
 for(const [j,row] of rows.entries()){
  const {p,at}=row;
  // The smallest exposed shoot must span more than a sample across the
  // valley. Thicken only the last few centimetres of taper.
  const r=row.r+.052*ease((.17-row.r)/.13);
  if(r>.73&&j%steps===0)b.canopy.push(p.x,p.y,p.z,r);
  if(j)distance+=p.distanceTo(rows[j-1].p);
  tangent.subVectors(rows[min(last,j+1)].p,rows[max(0,j-1)].p).normalize();
  if(abs(front.dot(tangent))>.985)front.set(0,1,0);
  side.crossVectors(tangent,front).normalize();
  front.crossVectors(side,tangent).normalize();
  const age=ease(r/.85),v=distance,tip=ease((j-last+steps)/steps);
  const wind=flex*ease(j/last),phase=key+.46*sin(.53*v+key)+.13*v;
  const turn=.128*sin(.69*v+key)+.051*sin(1.56*v-key)+.08*cos(2.87*v);
  row.wind=wind;row.arc=v;row.ring=[];
  const round=heart?ease((at-5)*.62):1;
  for(let i=0;i<=sides;i++){
   const u=i/sides,a=tau*(u-.5)+turn;
   const flutes=.113*sin(3*a+phase)+.088*cos(5*a-.72*phase)+.049*sin(9*a+phase);
   const valley=max(0,cos(7*a-.55*phase+.69*sin(3*a)))**6;
   const radius=r*(1+(1-.27*round)*((.41+.59*age)*flutes-.109*valley));
   const off=side.clone().multiplyScalar(sin(a)*radius*(1+.086*age))
    .addScaledVector(front,cos(a)*radius*(1+(.17*round-.117)*age));
   const rough=.46*sin(3*a+key)+.21*cos(7*a)+.52*max(0,cos(5*a+.19))**5;
   const node=p.clone().add(off).addScaledVector(tangent,tip*split*rough);
   row.ring.push({node,light:.905+.61*flutes-.38*valley,dir:off.normalize()});
  }
 }
 if(heart){
  // At the crook a split in the cambium meets the descending current.
  // Seat the raised centre of that split exactly at the world anchor.
  const anchor=rows[4*steps].ring[sides/2];
  const correction=treeHeart.clone().sub(anchor.node).addScaledVector(anchor.dir,-.035);
  for(const row of rows){
   const weight=ease(1-abs(row.at-4)/2.25);
   row.p.addScaledVector(correction,weight);
   for(const q of row.ring)q.node.addScaledVector(correction,weight);
  }
 }
 for(const [j,row] of rows.entries()){
  for(const [i,q] of row.ring.entries()){
   q.id=b.vertex(q.node,i/sides,row.arc+key*2.31,row.r,wood,q.light,row.wind);
   if(i&&j){
    const prev=rows[j-1].ring;
    b.quad(prev[i-1].id,prev[i].id,row.ring[i-1].id,q.id);
   }
  }
  b.seams.push([row.ring[0].id,row.ring[sides].id]);
 }
 // A torn end has a recessed heart, darker growth rings and an uneven rim.
 for(const j of [0,last]){
  const row=rows[j],cut=j&&split>0;
  const centre=row.p.clone().addScaledVector(tangent,cut?-split*.41:0);
  const mid=b.vertex(centre,0,0,row.r,cut?broken:wood,.54,row.wind);
  let previous;
  for(const [i,q] of row.ring.entries()){
   const a=tau*i/sides;
   const id=b.vertex(q.node,sin(a),cos(a),row.r,cut?broken:wood,.96,row.wind);
   if(i)b.faces.push(mid,j?previous:id,j?id:previous);
   previous=id;
  }
 }
 return rows;
}

// Strokes are narrow folded surfaces drawn along the measured polygon
// edges, not cylinders passing through the bark. Their centre and margins
// share the taper so that the gold is confined to a dark recessed crack.
function fissure(b,rows,from,to,column,width,brightness,swelling=0){
 let prev;
 for(let i=from;i<=to;i++){
  const row=rows[i],ring=row.ring,mid=ring[column],t=(i-from)/(to-from);
  const taper=.055+.945*sin(PI*t)**.61;
  const span=width*taper*(.82+.21*sin(1.378*i)+.19*cos(2.74*i))
   +swelling*Math.exp(-.109*(i-20)**2);
  const line=[];
  for(const offset of [-1,-.47,0,.36,1]){
   const edge=ring[column+(offset<0?-1:1)];
   const p=mid.node.clone().lerp(edge.node,min(.88,abs(offset)*span/mid.node.distanceTo(edge.node)));
   p.addScaledVector(mid.dir,.035-.02*abs(offset));
   const gold=brightness*taper*(offset===0?1:abs(offset)<.5?.25:0);
   line.push(b.vertex(p,offset,row.arc,row.r,rent,abs(offset)*.23+.47,row.wind,gold));
  }
  if(prev)for(let k=1;k<line.length;k++)b.quad(prev[k-1],prev[k],line[k-1],line[k]);
  prev=line;
 }
}

// A scar rolls inwards around the lost wood. Sample the actual stock
// either side of the split, including at fractional cross sections, so
// the lips wrap around the trunk instead of facing the camera.
function burl(b,rows,at,column,height,width,key,openWest=false){
 function edge(row,s){
  const j=floor(s),a=row.ring[j],q=row.ring[j+1];
  return a.node.clone().lerp(q.node,s-j);
 }
 let prev;
 const folds=[[.26,-.016,.38],[.36,.058,.33],[.45,.19,1.27],[.51,.122,.87],
  [.57,.096,.58],[.68,.215,1.16],[.79,.112,.88],[.9,.047,.56],[1,-.076,.49]];
 for(let i=0;i<=36;i++){
  const a=i*tau/36,s=sin(a),c=cos(a);
  const swell=1+.149*cos(3*a+key)+.097*sin(5*a-.24*key);
  const lip=.91+.31*sin(a-.6)+.18*sin(4*a+.36*key);
  const line=[];
  for(const [depth,lift,value] of folds){
   const u=at+height*s*swell*depth,j=floor(u);
   const r=rows[j],q=rows[j+1];
   const v=column+width*depth*(c*(1-.28*s)*swell+.113*sin(3*a));
   const surface=edge(r,v).lerp(edge(q,v),u-j);
   const normal=surface.clone().sub(r.p.clone().lerp(q.p,u-j)).normalize();
   surface.addScaledVector(normal,lift*lip*min(1,r.r));
   // The returning lip of the scar has worn away on the windward side.
   // This exposes the same crack from the high road and the east bank.
   if(openWest)surface.z-=.109*ease((treeHeart.x-surface.x)/.46)*ease(1-abs(surface.y-treeHeart.y)/1.24);
   line.push(b.vertex(surface,v/(r.ring.length-1),r.arc+(q.arc-r.arc)*(u-j),
    r.r,wood,value*(.93+.11*cos(7*a))));
  }
  if(prev)for(let k=1;k<line.length;k++)b.quad(prev[k-1],prev[k],line[k-1],line[k]);
  prev=line;
 }
}

// In old wood individual plates peel away at the curl. Each skirt is
// bedded in two adjacent flutes. The split lip is lit from above while
// its underside remains in the occlusion of the adjoining plate.
function plate(b,rows,from,to,column,lift,key){
 let prev;
 for(let i=from;i<=to;i++){
  const {ring,arc,r}=rows[i],t=(i-from)/(to-from);
  const q=ring[column],size=sin(PI*t)**.62;
  const drift=.21*sin(t*6.5+key)+.18*cos(t*3-key);
  const line=[];
  for(const [u,v,dye] of [[-.94,-.26,.52],[-.42,.53,.84],[.18,1,1.27],[.51,.64,.99],[.73,-.31,.38]]){
   const turn=(.09+.91*size)*(u+drift),edge=ring[column+Math.sign(turn)];
   const p=q.node.clone().lerp(edge.node,min(1,abs(turn)));
   const swell=size*(.87+.18*sin(arc*2+key))-.085;
   p.addScaledVector(q.dir,lift*min(1,r)*min(swell*v,size-.041));
   line.push(b.vertex(p,(column+turn)/(ring.length-1),arc+key,r,wood,dye));
  }
  if(prev)for(let k=1;k<line.length;k++)b.quad(prev[k-1],prev[k],line[k-1],line[k]);
  prev=line;
 }
}

// Low mist leaves just the shoulder of this shelf above the far bank.
function northernStone(b){
 for(const bed of [
  [250.16,-171.24,4.18,4.4,9.02,7],[253.1,-169.2,4.5,4.2,7.6,1],
  [247.64,-169.52,2.2,3.58,8.38,2],[251.4,-167.24,2.7,2.02,6.5,4],
  [247.89,-172.4,2.35,3.61,6.37,3],[248.61,-166.8,1.87,2.28,5.61,6],
  [249.73,-174.94,3.37,2.61,3.21,8],[257.3,-168.31,2.34,2.86,4.14,5],
  [259.86,-168.55,2.29,2.61,2.96,14]
 ])crag(b,...bed);
}

// The root mass is on the western third. One storm has broken the upright
// leader; the surviving limb turns twice and reaches east, over the falls.
// Leave daylight below the low fork and between the two long planes.
function silhouette(b){
 const trunk=limb(b,[
  [250.4,-1,-169.7,3.37],[251.3,3.4,-169.2,4.12],[251.6,6.6,-169.3,3.34],
  [250.87,8.96,-169.2,2.89],[249.5,10.8,-169.2,2.74],[248.61,12.41,-169.2,2.38],
  [248.16,14.11,-169.28,2.61],[248.72,15.59,-169.51,2.53],
  [250.68,16.91,-170.47,2.31],[253.2,17.86,-171.38,2.12],
  [256.43,17.61,-172.68,1.73],[259.61,16.81,-173.28,1.39],
  [262.73,17.71,-173.36,1.15],[265.42,19.87,-172.53,.94],
  [268.23,20.81,-171.58,.73],[272.69,20.22,-171.16,.48],
  [275.36,20.49,-170.96,.31],[277.26,21.99,-170.32,.087]
 ],40,5,3,{heart:true});
 // The lower arm bends towards the viewer before rising. From the high
 // road this is a distinct plane in front of the broad, receding elbow.
 const arm=limb(b,[
  [248.41,11.61,-169.09,1.66],[250.75,12.49,-168.78,1.56],
  [253.12,13.34,-167.85,1.39],[255.93,13.71,-166.91,1.19],
  [258.69,12.86,-165.94,.98],[260.7,12.16,-165.69,.83],
  [263.6,12.33,-165.84,.68],[265.57,13.88,-166.41,.54],
  [266.16,15.19,-166.88,.42],[267.86,15.81,-167.16,.31],
  [269.39,16.94,-167.35,.19],[269.86,17.86,-167.63,.061]
 ],24,4,7);
 // Short broken wood above the root shelf. Keep the opening over the fall.
 const spur=limb(b,[
  [251.03,9.87,-168.87,1.18],[252.74,10.64,-168.41,.98],
  [254.46,10.65,-167.32,.78],[255.49,10.29,-166.84,.68],
  [256.87,9.27,-166.45,.51],[257.38,8.67,-166.59,.37],
  [258.21,8.44,-166.57,.22]
 ],17,4,15,{split:.38});
 // Reverse the upper growth over the old trunk. The windward shoulder
 // is round and sheltered, with an open wedge above the long east limb.
 const crown=limb(b,[
  [249.16,15.32,-169.84,1.88],[251.47,17.66,-170.43,1.73],
  [253.12,19.44,-170.21,1.46],[254.26,20.78,-169.45,1.18],
  [254.66,22.75,-168.42,.95],[253.39,24.39,-167.99,.72],
  [251.11,25.06,-168.57,.54],[249.89,25.65,-169.81,.32]
 ],22,4,11,{split:.45});
 limb(b,[[247.95,14.03,-169.51,1.44],[247.09,16.18,-170.78,1.22],
  [246.87,17.92,-171.58,.98],[245.96,19.16,-172.94,.53]],18,4,2,{split:1.01});
 limb(b,[[250.71,16.54,-170.01,.96],[251.73,17.1,-168.65,.81],
  [253.22,17.06,-167.54,.56],[254.14,17.82,-166.97,.33]],16,3,13,{split:.71});
 // From the west the exposed shoulder and its descending root are one
 // uninterrupted rib. Carry the same ring normals through the bend.
 const heel=limb(b,[[246.32,.61,-167.42,.13],[246.04,2.78,-166.36,.32],
  [246.51,4.4,-165.75,.49],[247.76,6.03,-165.97,.81],[248.08,8.17,-167.04,1.21],
  [247.38,10.27,-167.69,1.43],[246.85,11.97,-167.59,1.21],
  [246.12,13.42,-167.11,.88],[245.88,15.09,-166.72,.54],
  [246.61,16.41,-166.19,.42],[246.24,17.13,-165.73,.24]],16,4,23,{split:.59});
 // A single buttress welds the two main arms at the elbow.
 const hook=limb(b,[[254.13,17.71,-171.56,1.25],[255.54,16.91,-170.18,1.13],
  [255.41,15.39,-168.68,.87],[254.98,14.57,-167.69,.78],
  [254.85,13.76,-167.01,.54],[254.39,13.46,-167.02,.25]],16,4,31);
 // One long crack at the heart, staggered short ones on the limbs.
 fissure(b,trunk,11,34,20,.267,1,.339);
 fissure(b,trunk,26,48,17,.161,.72);
 fissure(b,trunk,41,57,22,.133,.52);
 fissure(b,arm,6,19,14,.106,.57);
 fissure(b,trunk,12,25,23,.111,0);
 fissure(b,crown,2,15,10,.112,0);
 burl(b,trunk,20,20,5.82,3.4,3,true);
 burl(b,trunk,42,21,3.43,2.34,6);
 burl(b,arm,16,11,3.66,2.59,8);
 plate(b,heel,6,22,9,.179,13);
 plate(b,heel,13,31,5,.191,19);
 plate(b,heel,21,37,8,.202,23);
 plate(b,hook,2,16,9,.176,17);
 for(const [i,[from,to,col,h]] of [
  [11,24,16,.32],[12,25,18,.22],[21,31,19,.23],[24,44,14,.26],
  [9,22,22,.21],[20,36,24,.31],[29,39,19,.24],[31,45,21,.16],
  [35,62,24,.193],[46,64,20,.20],[53,68,17,.18]
 ].entries())plate(b,trunk,from,to,col,h,i+4);
 plate(b,arm,4,23,10,.213,5);
 plate(b,arm,8,19,13,.127,15);
 plate(b,arm,21,36,11,.141,12);
 plate(b,spur,4,21,8,.18,9);
 plate(b,crown,2,17,13,.18,20);
 return crown;
}

// Weight runs into the slope in several directions. Leave gaps between
// these roots: seen from below, stone should show through the cage.
function buttresses(b){
 const roots=[
  [[248.64,10.66,-168.8,1.6],[250.55,9.43,-167.78,1.37],[252.64,9.31,-167.16,1.09],
   [254.33,8.41,-166.61,.82],[254.79,7.24,-165.87,.52],[255.92,5.65,-165.43,.28],[257.04,3.1,-166.74,.05]],
  [[251.89,10.07,-169.05,1.72],[253.86,8.35,-169.6,1.33],[255.41,7.14,-169.11,1.06],
   [257.61,6.35,-168.6,.64],[258.53,4.73,-167.87,.42],[260.12,3.68,-167.83,.21],[260.8,1,-168.1,.041]],
  [[251.75,9.01,-167.4,.83],[251.19,7.62,-166.43,.72],[250.08,6.91,-165.99,.63],
   [249.82,5.16,-165.67,.42],[250.62,3.85,-165.73,.27],[250.41,1.19,-166.49,.035]],
  [[247.53,11.48,-167.6,.64],[246.42,10.12,-167.31,.66],[245.89,9.4,-167.51,.48],
   [245.86,8.31,-167.04,.34],[245.46,6.43,-166.7,.2],[245.94,5.2,-167.62,.058]],
  [[248.42,14.2,-169.77,1.01],[246.88,12.16,-170.38,1.06],[246.94,9.67,-170.02,.77],
   [247.61,7.22,-170.81,.63],[247.14,5.51,-171.39,.35],[247.88,2.31,-172.75,.09]],
  [[247.68,11.24,-167.57,.58],[248.46,9.46,-166.46,.43],[249.17,8.22,-166.25,.34],
   [249.02,6.78,-165.99,.16],[249.95,5.95,-165.77,.065]],
  [[252.51,9.29,-167.12,.64],[253.63,8.41,-166.11,.41],[253.85,7.11,-165.75,.36],
   [252.98,5.78,-165.49,.22],[252.54,4.1,-166.61,.09]]
 ];
 for(const [i,nodes] of roots.entries()){
  const root=limb(b,nodes,14,3,i+10);
  if(i===0||i===2)fissure(b,root,2,13,7,.072,i===0?.74:.4);
  if(i===4){
   plate(b,root,1,13,10,.169,7);
  }else if(i<4){
   plate(b,root,1,12,5,.228,i+20);
   plate(b,root,3,14,8,.179,i+14);
  }
 }
}

// A short westward crook balances the long surviving arm. The other forks
// turn through depth, so there are spaces between them from either bank.
function branches(b){
 const west=limb(b,[[253.12,19.44,-170.21,1.07],[251.51,20.66,-171.93,.93],
  [249.3,20.97,-173.11,.78],[247.79,21.17,-173.96,.62],
  [246.74,22.53,-174.72,.48],[245.62,22.78,-174.94,.147]],14,4,17);
 const sky=limb(b,[[254.26,20.78,-169.45,.84],[255.53,21.79,-170.86,.79],
  [257.43,22.03,-172.37,.61],[258.82,22.97,-173.54,.46],
  [259.23,24.71,-173.69,.34],[260.46,25.94,-173.43,.19],[262.6,26.38,-173.6,.058]],14,4,22);
 const wrist=limb(b,[[257.43,22.03,-172.37,.42],[258.89,21.48,-171.44,.31],
  [260.58,21.96,-170.29,.21],[261.73,21.83,-169.87,.06]],10,4,5);
 const outer=limb(b,[[268.23,20.81,-171.58,.57],[269.48,21.56,-172.82,.46],
  [270.29,23.07,-173.42,.32],[271.63,23.84,-173.64,.21],
  [273.36,23.74,-173.22,.068]],12,4,19);
 const down=limb(b,[[272.69,20.22,-171.16,.39],[274.22,19.28,-170.83,.31],
  [274.98,18.03,-170.25,.22],[276.64,17.19,-169.61,.16],
  [277.43,16.35,-169.88,.063]],11,4,37);
 const fore=limb(b,[[265.57,13.88,-166.41,.43],[267.17,13.69,-166.14,.38],
  [268.79,13.05,-166.03,.27],[270.84,13.2,-166.28,.19],
  [272.16,12.65,-166.12,.072]],11,4,12);
 const lift=limb(b,[[258.69,12.86,-165.94,.44],[260.41,13.23,-165.83,.37],
  [261.16,14.43,-165.58,.21],[261.53,15.11,-165.94,.094]],10,4,18,{split:.27});
 // Short return tips. There are no rows of long wires on the horizon.
 const shoots=[
  [[248.05,21.18,-173.93,.35],[247.65,22.19,-173.26,.29],[247.97,23.44,-172.64,.19],[247.67,24.17,-172.39,.052]],
  [[253.39,24.39,-167.99,.43],[253.61,25.73,-167.34,.25],[254.36,26.27,-167.2,.13],[254.59,26.91,-167.15,.047]],
  [[255.53,21.79,-170.86,.36],[256.39,23.32,-170.6,.29],[256.21,24.49,-170.54,.16],[256.81,25.12,-170.9,.056]],
  [[259.23,24.71,-173.69,.22],[260.99,24.47,-173.39,.19],[262.11,24.85,-172.85,.113],[263.32,24.71,-172.24,.042]],
  [[265.42,19.87,-172.53,.41],[265.73,21.38,-171.73,.31],[266.59,22.23,-171.36,.19],[266.47,23.03,-170.85,.057]],
  [[270.29,23.07,-173.42,.25],[270.02,24.08,-173.78,.15],[270.43,24.93,-173.89,.045]],
  [[275.36,20.49,-170.96,.25],[276.65,20.32,-170.77,.19],[278.11,19.57,-170.81,.096],[278.85,19.83,-170.93,.052]],
  [[267.86,15.81,-167.16,.24],[268.94,15.5,-166.86,.18],[269.84,15.79,-166.42,.073]],
  [[270.84,13.2,-166.28,.18],[271.5,14.04,-166.52,.14],[272.58,14.27,-166.84,.059]]
 ].map((nodes,i)=>limb(b,nodes,8,3,i+31,{flex:.68}));
 return {west,sky,wrist,outer,down,fore,lift,shoots};
}

// Fold a few olive blades around the last living nodes. Two shallow
// planes meet at the vein, with enough curvature to read from the side.
// Keep the tip of the limb visible above the new growth. No blossoms.
function leaves(b,branch,scale,sign,seed){
 const end=branch.length-1;
 for(let i=0;i<6;i++){
  const {p,wind}=branch[end-1-(i%4)];
  const a=2.41*i+seed,t=scale*(.85+.23*sin(a*1.17));
  const axis=new Vector3(sign*(.57+.6*cos(a)),.37+.59*sin(a+.71),.85*sin(a)).normalize();
  const wing=new Vector3().crossVectors(axis,new Vector3(.27*cos(a),1,.63)).normalize();
  const roll=wing.clone().cross(axis);
  const blade=(u,side,light)=>{
   const width=sin(u*PI),w=width*(.33+.08*cos(2*a));
   const q=p.clone().addScaledVector(axis,u*t).addScaledVector(wing,side*w*t)
    .addScaledVector(roll,t*width*(.14-.19*abs(side)));
   q.y+=t*(.22*width-.46*u*u);
   return b.vertex(q,u,side,.2,foliage,light*(.89+.17*sin(a)),wind+(.78-wind)*u,0);
  };
  const foot=blade(0,0,.52),tip=blade(1,0,.92);
  const lo=[blade(.28,-1,.72),blade(.26,0,1.13),blade(.31,1,.96)];
  const hi=[blade(.61,-1,.87),blade(.66,0,1.19),blade(.69,1,.79)];
  for(let j=0;j<2;j++){
   b.faces.push(foot,lo[j],lo[j+1],hi[j],tip,hi[j+1]);
   b.quad(lo[j],hi[j],lo[j+1],hi[j+1]);
  }
 }
}

function sculpt(){
 const b=relief();
 northernStone(b);
 const crown=silhouette(b);
 buttresses(b);
 const {west,sky,wrist,outer,down,fore,lift,shoots}=branches(b);
 leaves(b,west,1.13,-1,4);
 leaves(b,sky,1.31,1,1);
 leaves(b,outer,1.19,1,7);
 leaves(b,fore,1.07,1,3);
 leaves(b,shoots[1],.95,-1,6);
 const low=b.faces.length;
 leaves(b,shoots[0],.94,1,5);
 leaves(b,shoots[5],.88,1,2);
 leaves(b,down,1.14,1,7);
 const medium=b.faces.length;
 plate(b,west,2,14,6,.142,15);
 plate(b,sky,3,14,9,.113,11);
 plate(b,crown,8,22,9,.127,3);
 plate(b,lift,2,8,5,.081,9);
 leaves(b,wrist,.85,1,4);
 return {geometry:b.finish(),counts:[low,medium,b.faces.length]};
}

const vertexShader=`
 attribute vec4 elder;
 attribute vec3 grain;
 uniform float moment,windAmount;
 varying vec3 vP,vN,vGrain;
 varying vec4 vWood;
 void main(){
  vec3 p=position;
  // A gust crosses the crown before the tips follow. Only the greenwood
  // carries weights. The lip and heart remain fixed to the old stock.
  float phase=-.31*position.x+.14*position.z+.17*position.y-1.13*elder.y;
  float wind=sin(1.38*moment+phase)+.26*sin(2.27*moment-.64*phase);
  float bend=windAmount*elder.y;
  p.x+=.412*bend*wind;
  p.y+=.181*bend*sin(1.38*moment+phase-.96);
  p.z+=.193*bend*sin(1.06*moment+1.26*phase);
  vN=normal;vP=p;vGrain=grain;vWood=elder;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 }
`;

const fragmentShader=`
 varying vec3 vP,vN,vGrain;
 varying vec4 vWood;
 uniform float moment,detail,bloom,reveal,pulse;
 uniform vec4 sweep;
 float seed(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1031,.1087,.1171));
  a+=dot(a,a.yzx+27.83);
  return fract((a.x+a.y)*a.z);
 }
 float wash(vec2 p){
  vec2 i=floor(p),v=fract(p);
  v=v*v*(3.-2.*v);
  return mix(mix(seed(i),seed(i+vec2(1.,0.)),v.x),
   mix(seed(i+vec2(0.,1.)),seed(i+1.),v.x),v.y);
 }
 void main(){
  vec3 n=normalize(vN+vec3(.00001))*(gl_FrontFacing?1.:-1.);
  vec3 view=normalize(cameraPosition-vP);
  vec3 sun=normalize(vec3(-.63,1.,.46));
  float light=dot(n,sun);
  float rim=pow(1.-clamp(dot(view,n),0.,1.),3.);
  float side=smoothstep(-.29,.85,light);
  float up=smoothstep(.12,.94,n.y);
  float span=length(vP.xz-sweep.xy);
  float arrived=smoothstep(-4.,5.,sweep.z-span)*step(.01,sweep.z);
  float day=max(bloom,arrived*.86);
  float flare=(1.-smoothstep(0.,6.7,abs(pulse-span)))*sweep.w;
  vec3 pale=mix(vec3(.67,.783,.808),vec3(1.,.782,.524),day);
  vec3 tint=mix(vec3(.112,.167,.199),vec3(.193,.132,.124),day);
  vec3 deep=mix(vec3(.037,.064,.092),vec3(.081,.059,.08),day);
  vec3 moss=mix(vec3(.101,.236,.209),vec3(.312,.399,.196),day);
  float hue=wash(vP.xz*.36+.18*vP.y);
  float shade=vWood.w;
  float range=distance(cameraPosition,vP);
  float depth=smoothstep(24.,104.,range);
  float back=smoothstep(166.6,174.5,-vP.z);
  vec3 colour;
  if(vWood.x<.5){
   // Broad planes carry the silhouette. Leave small, broken grooves only
   // on the thick wood, where there is enough projected surface for them.
   vec2 uv=vGrain.xy*vec2(16.,.61);
   float drift=wash(uv*vec2(.42,.38));
   vec2 cut=vec2(uv.x+drift*1.73,uv.y*.71);
   float furrow=wash(cut);
   float seam=smoothstep(.0,.055,min(vGrain.x,1.-vGrain.x));
   float scale=smoothstep(.11,.91,vGrain.z)*(1.-.44*depth)*(1.-.29*back)*seam;
   float fibre=cut.x*3.93+1.76*furrow+.55*hue;
   float thin=1.-smoothstep(.24,1.24,fwidth(fibre));
   float tooth=detail>.5?wash(vec2(fibre,uv.y*1.46)):.5;
   float thread=detail>1.5?wash(vec2(fibre*2.16+tooth,uv.y*3.1)):.5;
   float line=(tooth-.5+.48*(thread-.5))*thin;
   float split=smoothstep(.67,.91,furrow+.09*drift-.15*line);
   float lip=smoothstep(.58,.88,wash(cut+vec2(.28,.04)))*(1.-split);
   float chisel=(.39*(drift-.5)-.4*split+.19*lip+.46*line)*scale;
   float lightwell=smoothstep(.34,1.1,shade);
   float lit=.12+.59*side+.09*up+.13*hue+.37*(shade-.82)+chisel;
   vec3 bark=mix(vec3(.372,.334,.294),vec3(.559,.366,.227),day);
   vec3 cool=mix(deep,tint,.52+.18*back);
   colour=mix(cool,bark,clamp(lit,0.,1.));
   colour*=mix(vec3(.55,.69,.86),vec3(1.),lightwell);
   float patina=smoothstep(.56,.83,.29*hue+.37*up+mix(.19,.21*furrow+.22*drift,seam));
   colour=mix(colour,moss*(.66+.5*side+.27*tooth),patina*.66);
   colour+=pale*(.062+.09*lip*scale+.076*day)*side*lightwell;
   colour+=pale*(.043+.049*day)*rim*smoothstep(-.21,.51,light);
  }else if(vWood.x<1.5){
   // Cross the bedding with broader vertical splits. Keep the shaded
   // faces blue even at sunrise, with warm lichen on exposed ledges.
   float vein=wash(vec2(.39*vGrain.x,1.43*(vP.y-.21*vP.x-.13*vP.z)+1.12*hue));
   float split=wash(vec2(1.68*vGrain.x+.27*vP.y+.64*hue,.29*vP.y+.43*vein));
   float lip=smoothstep(.31,.85,up+.45*(shade-.5)+.16*(vein-.5));
   float dark=smoothstep(.49,.77,split)*(.43+.57*hue)*(1.-lip);
   float level=.13+.31*side+.16*lip+.53*(shade-.5)+.32*vein-.41*dark;
   vec3 slate=mix(vec3(.282,.43,.476),vec3(.427,.489,.435),day);
   colour=mix(vec3(.051,.124,.183),slate,clamp(level,0.,1.));
   vec3 lichen=mix(vec3(.24,.411,.338),vec3(.629,.587,.31),day);
   colour=mix(colour,lichen,lip*smoothstep(.26,.65,.51*split+.49*hue)*.75);
  }else if(vWood.x<2.5){
   float rings=length(vGrain.xy)*15.+1.08*hue;
   float cuts=sin(6.283*rings)*(1.-smoothstep(.19,.7,fwidth(rings)));
   colour=mix(tint,pale*vec3(.87,.64,.51),shade*(.28+.65*side)+.095*cuts);
  }else if(vWood.x<3.5){
   float tip=smoothstep(.23,1.,vGrain.x);
   vec3 jade=mix(vec3(.105,.25,.218),vec3(.303,.398,.186),day);
   vec3 edge=mix(vec3(.441,.633,.438),vec3(.789,.665,.313),day);
   colour=mix(jade,edge,(.14+.57*tip)*(.47+.53*side))*(.74+.34*side)*shade;
  }else{
   float burn=vWood.z*(.173+.62*day+.24*arrived+.54*flare);
   colour=deep*.87+vec3(1.16,.653,.202)*burn*(.85+.23*hue);
  }
  // The valley catches low blue mist. Higher, air separates the rear
  // leader from the near arm without bleaching all the knots equally.
  float drift=wash(vP.xz*.071+vec2(-.013*moment,.081*vP.y));
  float haze=1.-smoothstep(2.,12.7,vP.y+3.21*(.5-drift));
  float veil=.038+.217*depth+.145*back+.423*haze;
  vec3 mist=mix(vec3(.318,.501,.583),vec3(.668,.574,.497),day);
  vec3 air=mix(mist,pale,.27+.25*drift);
  if(vWood.x>.5&&vWood.x<1.5){
   float shelf=smoothstep(-1.2,3.6,vP.y+2.3*(drift-.5));
   vec3 vapour=mix(vec3(.558,.718,.744),vec3(.762,.755,.681),day);
   air=mix(vec3(.105,.255,.333),vapour,shelf);
   veil=.044+.17*depth+.083*back+.34*haze*(.75+.4*drift);
  }
  colour=mix(colour,air,min(.81,veil)*(1.-.61*vWood.z));
  gl_FragColor=vec4(mix(air,colour,reveal),reveal);
 }
`;

// No actor, collision or shadow registration. The one immutable index
// buffer contains the low silhouette followed by two tiers of tracery.
export function springElder(scene){
 const root=new Group();
 root.name='SpringElder';root.visible=false;scene.add(root);
 const {geometry,counts}=sculpt();
 const u={moment:{value:0},windAmount:{value:0},detail:{value:1},bloom:{value:0},reveal:{value:0},
  sweep:{value:new Vector4(0,0,0,0)},pulse:{value:0}};
 const material=new ShaderMaterial({uniforms:u,vertexShader,fragmentShader,side:DoubleSide,
  transparent:true,forceSinglePass:true,depthWrite:true});
 const tree=new Mesh(geometry,material);
 tree.name='CliffElder';tree.layers.set(paintOnlyLayer);tree.renderOrder=-5;
 root.add(tree);
 let disposed=false;
 function draw(s,t,f){
  root.visible=!!(!disposed&&s.spring&&!s.fight&&!f.wardrobe&&!f.home&&f.vista>.45);
  if(!root.visible)return;
  const detail=f.quality===0?0:f.quality===2?2:1,q=f.sunrise;
  if(geometry.drawRange.count!==counts[detail])geometry.setDrawRange(0,counts[detail]);
  u.detail.value=detail;
  u.moment.value=f.reduced?0:t;
  u.windAmount.value=f.reduced?0:1;
  u.reveal.value=ease((f.vista-.45)/.47);
  u.bloom.value=unit(f.bloom||0);
  if(q)u.sweep.value.set(q.x,q.z,q.radius,f.reduced?0:unit(q.strength||0));
  else u.sweep.value.set(0,0,0,0);
  u.pulse.value=q?.pulseRadius??q?.radius??0;
 }
 draw.dispose=()=>{
  if(disposed)return;
  disposed=true;root.visible=false;
  material.dispose();
  // Leave the attached geometry for Theatre's shared shutdown traversal.
 };
 return draw;
}
