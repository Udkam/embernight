import {Quaternion,Vector3} from '../../vendor/three.min.js';

const {cos,sin,PI,max,min,floor,abs}=Math,tau=PI*2;
const wood=1,plate=2,scar=3,moss=4,bud=5;
const point=p=>new Vector3().fromArray(p);
const lerp=(a,b,t)=>a+(b-a)*t;
const timber=['624535','815b41','957153','a67f58','916a48','704934','55382c'];
const root=['483632','664434','785337','785b43','553d32','4b3632'];

// Keep the control stations, including the twelve reflected blossoms.
// Limit the tangent to the shorter adjacent span so that a long limb
// cannot throw the end of a much shorter shoot past its attachment.
function path(points,steps){
 const nodes=points.map(point),end=nodes.length-1,rows=[];
 const tangent=nodes.map((p,i)=>{
  const a=nodes[max(0,i-1)],b=nodes[min(end,i+1)];
  if(!i||i===end)return b.clone().sub(a).multiplyScalar(.86);
  const u=p.clone().sub(a),v=b.clone().sub(p),length=min(u.length(),v.length());
  return u.normalize().add(v.normalize()).multiplyScalar(.48*length);
 });
 for(let j=0;j<=steps*end;j++){
  const k=min(end-1,floor(j/steps)),t=j/steps-k;
  const u=1-t,w=t*t*(3-2*t);
  const p=nodes[k].clone().lerp(nodes[k+1],w)
    .addScaledVector(tangent[k],u*u*t).addScaledVector(tangent[k+1],-u*t*t);
  rows.push({p,r:lerp(points[k][3],points[k+1][3],w)});
 }
 return rows;
}

export function springBough(face,grain){
 let seed=0;
 function mark(p,n,u,a,kind,value=1){
  const q=p.toArray();
  grain.set(q,[u,cos(a),sin(a),n.x,n.y,n.z,kind,value]);
  return q;
 }

 // Use the measured surface of a ring. The torn edge and the old knots
 // follow the polygon even as the section narrows and rolls over the pool.
 function seat(rows,t,s,amount,kind,value){
  const i=min(rows.length-2,floor(t)),a=rows[i],b=rows[i+1],n=a.ring.length;
  const j=floor(s),l=(j%n+n)%n,r=(l+1)%n;
  const edge=q=>point(q.ring[l]).lerp(point(q.ring[r]),s-j);
  const p=edge(a).lerp(edge(b),t-i),centre=a.p.clone().lerp(b.p,t-i);
  const normal=p.clone().sub(centre).normalize();
  return mark(p.addScaledVector(normal,amount),normal,lerp(a.arc,b.arc,t-i),tau*s/n,kind,value);
 }
 function join(a,b,swatches){
  for(let j=1;j<a.length;j++)face([a[j-1],a[j],b[j],b[j-1]],swatches[j-1]);
 }
 function peel(rows,lo,hi,column,width,depth,green=false){
  let old;
  const colours=green?['374638','657041','86844d','45503a']:['34272b','754934','ab7750','402d2b'];
  for(let i=lo;i<=hi;i++){
   const t=(i-lo)/(hi-lo),fall=sin(PI*t);
   const c=column+.53*sin(t*4.2+lo)+.22*cos(i*.81);
   const w=width*(.11+.89*fall)*(.87+.13*sin(2.31*i));
   const h=depth*(.22+.78*fall)*(.85+.21*sin(i*2.17));
   const row=[[-1,-.006,.51],[-.63,h*.37,.74],[.09,h,1.08],[.6,h*1.17,1.15],[1,-.014,.56]]
    .map(([s,height,light])=>seat(rows,i,c+s*w,height,green?moss:plate,light));
   if(old)join(old,row,colours);
   old=row;
  }
 }
 function knot(rows,row,column,span,width){
  let last,first;
  for(let j=0;j<=14;j++){
   const a=tau*j/14;
   const fold=1+.18*sin(a*3+.6)+.067*cos(5*a);
   const line=j===14?first:[[.13,.026,.22],[.49,.052,.51],[.7,.107,1.1],[.83,.066,.74],[1,-.046,.57]]
    .map(([d,h,v])=>seat(rows,row+span*d*cos(a)*fold,
       column+width*d*sin(a)*fold,h*(.87+.24*cos(a-.81)),scar,v));
   if(!j)first=line;
   else join(last,line,['42292a','906044','b4845c','523832']);
   last=line;
  }
 }
 function sweep(points,n,steps,palette,split=0){
  const rows=path(points,steps),key=++seed*1.713,turn=new Quaternion();
  const front=new Vector3(0,0,1);
  let tangent,arc=0;
  for(const [i,row] of rows.entries()){
   const prev=rows[max(0,i-1)],next=rows[min(rows.length-1,i+1)];
   const axis=next.p.clone().sub(prev.p).normalize();
   if(tangent)front.applyQuaternion(turn.setFromUnitVectors(tangent,axis));
   else if(abs(axis.z)>.93)front.set(0,1,0);
   tangent=axis;
   const side=new Vector3().crossVectors(front,axis).normalize();
   front.crossVectors(axis,side).normalize();
   arc+=row.p.distanceTo(prev.p);
   const phase=key+arc*.37,rot=.152*sin(arc*1.39+key)+.093*arc;
   const age=min(1,row.r/.294);
   const swell=1+age*(.049*cos(arc*2.79+key)+.091*sin(arc*1.93-key)**6);
   row.arc=arc+key;
   row.ring=[];
   for(let j=0;j<n;j++){
    const a=tau*j/n,w=a+rot;
    const ridges=.091*sin(a*3+phase)+.063*cos(a*5-.61*phase)-.126*max(0,cos(7*a-phase))**5;
    const normal=front.clone().multiplyScalar(cos(w)).addScaledVector(side,sin(w));
    const p=row.p.clone().addScaledVector(normal,row.r*swell*(1+age*ridges));
    if(split&&i===rows.length-1)p.addScaledVector(axis,split*(.6*sin(3*a)+.37*cos(5*a)+.21*sin(a)));
    row.ring.push(mark(p,normal,row.arc+.045*sin(arc+3*a),a,wood,.936+.86*ridges));
   }
   if(i)for(let j=0;j<n;j++){
    const k=(j+1)%n,c=palette[floor(j*palette.length/n)];
    face([prev.ring[j],prev.ring[k],row.ring[k],row.ring[j]],c,0,.933+.036*sin(j+arc));
   }
   if(!i)face(row.ring,'493331');
  }
  const end=rows.at(-1);
  if(split||n>=12){
   const centre=mark(end.p.clone().addScaledVector(tangent,-split*.49),tangent,end.arc,0,split?scar:wood,.27);
   for(let j=0;j<n;j++)face([centre,end.ring[j],end.ring[(j+1)%n]],j%2?'9a6543':'845137');
  }else face(end.ring,'87583e');
  return rows;
 }
 function branch(points,n,foot){
  const broad=points[0][3]>.22;
  const sides=n>=9?15:n>=7?10:n===6?(broad?8:6):n===5?4:3;
  // The finest forklets are seen against the bright wave. Leave the
  // attachment, fork and tip fixed, but soften each tiny elbow separately.
  const exposed=n===4&&points[0][0]>239.35;
  if(n===4){
   const bend=.46+.21*sin(seed*2.32);
   points=points.map(([x,y,z,r],i)=>{
    const p=[x,y,z];
    if(i===1)for(let j=0;j<3;j++)p[j]=lerp(p[j],(points[0][j]+points[2][j])*.5,bend);
    return [...p,r+max(0,.019-r)*.265];
   });
  }
  const steps=n>=9?4:n>=6&&broad?3:n>=5||exposed?2:1;
  const rows=sweep(points,sides,steps,foot?root:timber);
  if(n>=9){
   peel(rows,5,16,.17,1.3,.064);
   peel(rows,12,25,1.57,1.04,.053);
   peel(rows,13,21,-1.34,1.21,.062);
   peel(rows,23,35,.14,.87,.041);
   peel(rows,32,47,1.26,.73,.027);
   peel(rows,9,18,3.21,1.16,.038,true);
   peel(rows,28,34,3.72,.99,.028,true);
   knot(rows,15,.17,1.44,1.59);
   knot(rows,20.8,-.32,1.21,1.69);
  }else if(n>=7)peel(rows,2,rows.length-2,.41,.85,.047);
 }
 function crown(tips){
  // The lost crown used to be modelled as part of the cliff. Its split
  // now belongs to this same piece of timber and to its water image.
  const snag=sweep([
   [230.17,.73,-105.52,.615],[230.61,1.28,-105.25,.546],[230.86,1.91,-105.1,.472],
   [230.75,2.51,-105.28,.399],[230.26,2.97,-105.03,.339],[229.97,3.58,-104.88,.278],
   [229.91,4.16,-104.97,.208],[230.21,4.61,-104.638,.158],[230.33,4.79,-104.462,.098]
  ],14,4,timber,.092);
  sweep([[230.13,3.31,-104.96,.252],[230.51,3.69,-104.77,.184],[230.62,3.89,-104.81,.139],
   [230.61,4.24,-104.78,.084],[230.88,4.46,-104.7,.043]],9,4,root,.046);
  sweep([[229.98,3.65,-104.94,.112],[229.68,3.84,-104.83,.091],[229.48,4.07,-104.88,.058],
   [229.53,4.35,-104.99,.027]],7,3,root,.017);
  peel(snag,3,17,-1.33,1.34,.048);
  peel(snag,10,25,.87,.89,.066);
  peel(snag,14,31,-.37,.83,.041);
  peel(snag,7,14,2.63,.92,.047,true);
  knot(snag,17.3,.21,1.84,1.27);
  sprouts(tips);
 }
 function sprouts(tips){
  // Downward fibres stay over the pool and never touch the walking surface.
  for(const [x,y,z,h,dir] of [[232.83,1.97,-105.89,.86,1],[235.96,1.23,-105.31,.32,-1],
   [237.48,1.87,-105.63,.98,-1],[239.12,1.43,-105.19,.48,1],[230.71,2.51,-105.14,.78,-1]]){
   sweep([[x,y,z,.034],[x+.18*dir,y-.23*h,z+.102,.022],
    [x+.21*dir,y-.55*h,z+.176,.014],[x+.18*dir,y-h,z+.186,.005]],4,2,root);
  }
  for(const i of [0,2,5,9,10]){
   const p=point(tips[i]),sx=i%2?1:-1;
   const axis=new Vector3(.47*sx,1,.09).normalize();
   const at=(u,v,w)=>{
    const n=new Vector3(u,v,w).normalize();
    const q=p.clone().addScaledVector(axis,v).add(new Vector3(u,0,w));
    return mark(q,n,1+v,Math.atan2(w,u),bud,.84+v);
   };
   const base=at(0,-.008,0),end=at(.018*sx,.114,-.012);
   const ring=Array.from({length:5},(_,j)=>at(.038*cos(j*tau/5),.047,.033*sin(j*tau/5)));
   for(let j=0;j<5;j++){
    const a=ring[j],b=ring[(j+1)%5];
    face([base,a,b],'672c29');face([a,b,end],j%2?'ae4634':'9a372e');
   }
  }
 }
 return {branch,crown};
}

// Keep the established underside lighting, occlusion window and aerial
// perspective. Ordinary branches have no age attribute and keep their ink.
export function springBark(material){
 if(!material?.vertexShader?.includes('vRind=barkUV;')||material.vertexShader.includes('vBarkAge'))return;
 material.defaultAttributeValues={...material.defaultAttributeValues,barkAge:[0,0]};
 material.vertexShader='attribute vec2 barkAge;varying vec2 vBarkAge;\n'+
  material.vertexShader.replace('vRind=barkUV;','vRind=barkUV;vBarkAge=barkAge;');
 const haze='float behind=focus.y-world.z;';
 material.fragmentShader='varying vec2 vBarkAge;\n'+material.fragmentShader.replace(haze,`
   if(vBarkAge.x>.5){
    float wear=vBarkAge.x;
    float lightRind=.654+.28*keyLight+.112*max(0.,n.y);
    float pores=smoothstep(.45,.67,flakeBark+.23*scuff);
    vec3 cedar=mix(dye*vec3(.93,.943,.937),wash*vec3(.76,.707,.675),.29);
    cedar*=.79+.14*pores+.19*streak-.23*fissure;
    float wet=smoothstep(.28,2.34,world.y);
    vec3 lichen=mix(vec3(.133,.213,.185),vec3(.453,.49,.244),.38*streak+.62*pores);
    float onTop=smoothstep(.47,.83,n.y)*smoothstep(.59,.768,.57*coarse+.43*streak);
    wash=mix(cedar,lichen,.46*onTop);
    if(wear>1.5)wash=mix(dye,wash,.173)*(.81+.26*streak);
    if(wear>3.5)wash=mix(dye,lichen,.58);
    if(wear>4.5)wash=dye*vec3(1.19,1.047,.941);
    wash*=lightRind*vBarkAge.y*(.765+.235*wet);
    wash+=vec3(.032,.044,.064)*(1.-.44*keyLight);
   }
 `+haze);
 material.needsUpdate=true;
}
