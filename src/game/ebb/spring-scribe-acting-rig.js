import {Matrix4,Object3D,Quaternion,Vector3} from '../../vendor/three.min.js';
import {twoBone} from './pruner-joints.js';

const {sin,cos,min,max}=Math;
const fitted=new WeakMap();
const ease=x=>{const v=min(1,max(0,x));return v*v*(3-2*v);};

// Attach only to the performer's copy. An invitation, a fighting actor
// and a farewell can share the same source buffers in one frame.
function cloth(mesh){
 const rest=mesh.geometry,working=rest.clone();
 working.boundingSphere.radius+=.74;
 mesh.geometry=working;
 const p=rest.attributes.position.array,n=rest.attributes.normal.array;
 const position=working.attributes.position,normal=working.attributes.normal;
 const v=new Vector3(),d=new Vector3(),w=new Vector3(),k=new Vector3();
 function put(i,a,b,weight){
  const j=i*3;
  v.fromArray(p,j).applyMatrix4(a);
  d.fromArray(n,j).transformDirection(a);
  if(weight>0){
   v.lerp(w.fromArray(p,j).applyMatrix4(b),weight);
   d.lerp(k.fromArray(n,j).transformDirection(b),weight).normalize();
  }
  v.toArray(position.array,j);d.toArray(normal.array,j);
 }
 function flush(){position.needsUpdate=normal.needsUpdate=true;}
 return {p,put,flush,position,normal};
}

function joint(parent,name){
 const node=new Object3D();
 node.name='Scribe'+name;
 parent.add(node);
 return node;
}

// Only the two luminous cords on the mask have an emissive UV. Close
// each ring about its own centre, retaining the sloped painted eye line.
function eyes(head){
 const source=head.geometry,{uv,position:rest}=source.attributes;
 const bands=[];
 for(let i=0;i<uv.count;i++){
  if(uv.getY(i)>=.7)continue;
  let end=i+1;
  while(end<uv.count&&uv.getY(end)<.7)end++;
  bands.push([i,end]);i=end-1;
 }
 const geo=head.geometry=source.clone(),position=geo.attributes.position;
 let last=0;
 return amount=>{
  if(last===amount)return;
  last=amount;
  position.clearUpdateRanges();
  for(const [first,end] of bands){
   for(let i=first;i<end;i+=8){
    let y=0;
    for(let j=i;j<i+8;j++)y+=rest.getY(j)/8;
    for(let j=i;j<i+8;j++)
     position.setY(j,rest.getY(j)+amount*(y-rest.getY(j))*.91);
   }
   position.addUpdateRange(3*first,3*(end-first));
  }
  position.needsUpdate=true;
 };
}

// The eight existing rigid sockets remain the public coordinate frames.
// Solve in tool space, so both the nib and all five fingers keep the
// exact authored grip even while the elbow travels independently.
function armature(arm,sign){
 const data=arm.geometry.userData.scribe;
 const {p,put,flush,position,normal}=cloth(arm);
 const side=sign<0?'L':'R';
 const shoulder=joint(arm,'Shoulder'+side),elbow=joint(shoulder,'Elbow'+side);
 const wrist=joint(elbow,'Wrist'+side);
 const anchor=arm.position.clone(),mid=new Vector3().fromArray(data.elbow);
 const end=new Vector3().fromArray(data.wrist),fore=end.clone().sub(mid);
 const solve=twoBone(mid.length(),fore.length());
 const reach=.99*(mid.length()+fore.length());
 const upperAxis=mid.clone().normalize(),foreAxis=fore.clone().normalize();
 const axis=new Vector3(),pole=new Vector3(),target=new Vector3();
 const upper=new Matrix4(),lower=new Matrix4(),identity=new Matrix4();
 const inverse=new Matrix4().makeTranslation(-mid.x,-mid.y,-mid.z);
 const q=new Quaternion(),lo=new Quaternion();
 const bend=mid.clone().addScaledVector(end,-mid.dot(end)/end.lengthSq());
 // Stable rest weighting from the cloth cuts, not nearest vertices.
 const weights=[];
 for(let i=data.cloth;i<data.sheet;i++){
  const row=i<data.inside?Math.floor((i-data.cloth)/32):0;
  const u=i<data.inside?[0,0,.1,.46,.78,.94,1,1,1,1,1,1,1,1,.95,.71][row]:1;
  const cuff=i<data.inside?ease((row-5)/5)*.45:ease((i-data.inside)/125);
  weights.push({i,u,cuff});
 }
 const lip=new Vector3(),across=new Vector3(.927,-.369,0).normalize();
 const axisR=new Vector3(.369,.927,.082).normalize();
 const along=new Vector3().crossVectors(across,axisR);
 function place(x,y,z){arm.position.set(anchor.x+x,anchor.y+y,anchor.z+z);}
 function pose(draw,open){
  q.copy(arm.quaternion).invert();
  shoulder.position.subVectors(anchor,arm.position).applyQuaternion(q);
  // Protract the scapula at full extension. Clipping the target here
  // instead would leave a gap between the cuff and the gripping hand.
  const span=shoulder.position.distanceTo(end);
  if(span>reach)shoulder.position.lerp(end,1-reach/span);
  pole.copy(bend);pole.y-=.125*draw;pole.z-=.059*draw;
  solve(shoulder.position,end,pole,target);
  shoulder.quaternion.setFromUnitVectors(upperAxis,axis.subVectors(target,shoulder.position).normalize());
  lo.setFromUnitVectors(foreAxis,axis.subVectors(end,target).normalize());
  elbow.position.copy(mid);
  elbow.quaternion.copy(shoulder.quaternion).invert().multiply(lo);
  wrist.position.copy(fore);
  wrist.quaternion.copy(lo).invert();
  shoulder.updateMatrix();elbow.updateMatrix();
  upper.copy(shoulder.matrix);
  lower.multiplyMatrices(upper,elbow.matrix).multiply(inverse);
  for(const {i,u,cuff} of weights){
   if(u<1)put(i,upper,lower,u);
   else put(i,lower,identity,cuff);
  }
  if(sign>0){
   // The first quarter clears the thumb before the leaf turns outward.
   // Transport the ink bands along an arc of constant paper length.
   const angle=1.77*ease(open/.69)-.54;
   for(let i=data.sheet;i<position.count;i++){
    const u=((i-data.sheet)%data.sheetCols)/(data.sheetCols-1);
    if(u<=.25)continue;
    const t=(u-.25)/.75,a=angle+.235*t;
    const dx=.498*((sin(a)-sin(angle))/.235-t);
    const dz=.498*(cos(angle)-cos(a))/.235;
    lip.fromArray(p,3*i).addScaledVector(across,dx).addScaledVector(along,dz);
    lip.toArray(position.array,3*i);
    lip.copy(along).multiplyScalar(cos(a)).addScaledVector(across,-sin(a));
    lip.toArray(normal.array,3*i);
   }
  }
  flush();
 }
 return {place,pose};
}

function robe(body){
 const {p,put,flush}=cloth(body),hem=joint(body,'Hem');
 const identity=new Matrix4(),q=new Quaternion();
 const weights=[];
 for(let i=0;i<p.length;i+=3)if(p[i+1]<-.105)
  weights.push([i/3,ease((-p[i+1]-.105)/.55)]);
 return (sway,trail)=>{
  // Gravity keeps the weighted skirt over the shoes as the upper body
  // turns. Compress its pleats during the kneel instead of sinking it.
  q.copy(body.quaternion).invert();
  hem.quaternion.setFromAxisAngle(up,trail).premultiply(q);
  hem.position.set(sway,0,-.045*Math.abs(trail)).applyQuaternion(q);
  hem.scale.y=min(1,(body.position.y-.07)/1.062);
  hem.updateMatrix();
  for(const [i,u] of weights)put(i,identity,hem.matrix,u);
  flush();
 };
}
const up=new Vector3(0,1,0);

// The simulation discards the attack on a break. Keep only the last
// visible pose and a fixed starting key for this transition. Blend from
// that key (never from an already blended previous frame). A seek, actor
// replacement or mode switch drops both keys. No replay state is written.
function interrupted(parts){
 const joints=parts.filter(Boolean);
 const sample=()=>joints.map(o=>({p:o.position.clone(),q:o.quaternion.clone()}));
 const latest=sample(),from=sample();
 const save=(dst,src)=>{
  for(let i=0;i<dst.length;i++){
   dst[i].p.copy(src[i].p||src[i].position);
   dst[i].q.copy(src[i].q||src[i].quaternion);
  }
 };
 let last=null,age=-1,phase,mode,start=-1,active=false;
 let oldGap=0,oldOpen=0,lastGap=0,lastOpen=0;
 return (e,reduced,gap,open)=>{
  const dead=e.hp<=0;
  const now=e.age+(dead?.632-e.fallen:0);
  const key=dead?'kneel':e.phaseTime?'turn':e.stagger?'break':
   e.stun?'stun':e.attack?'stroke':e.pivot?'slip':'ready';
  if(!Number.isFinite(now)||last!==e||now<age||now-age>.102||mode!==reduced){
   active=false;
  }else if(phase!==key){
   active=key==='break'||key==='turn'||key==='kneel'||key==='stun'||
    (key==='stroke'&&phase==='ready'&&e.attack?.stage==='wind');
   if(active){
    save(from,latest);oldGap=lastGap;oldOpen=lastOpen;
    start=now;
   }
  }
  if(active){
   const duration=key==='stroke'?.079:key==='kneel'?.126:.173;
   const w=1-ease((now-start)/duration);
   if(w===0)active=false;
   else{
    for(let i=0;i<joints.length;i++){
     joints[i].position.lerp(from[i].p,w);
     joints[i].quaternion.slerp(from[i].q,w);
    }
    gap+=(oldGap-gap)*w;open+=(oldOpen-open)*w;
   }
  }
  save(latest,joints);lastGap=gap;lastOpen=open;
  age=now;last=e;phase=key;mode=reduced;
  return {gap,open};
 };
}

// AI steering can report zero speed for a single tick while turning.
// Ease the stride amplitude, never the authority of the attack clock.
function cadence(){
 let actor,age=0,from=0,goal=0,start=0,mode;
 return (e,value,reduced)=>{
  const now=e.age;
  if(!Number.isFinite(now)||e!==actor||now<age||now-age>.102||mode!==reduced){
   actor=e;mode=reduced;start=now;age=now;from=goal=value;
   return value;
  }
  const u=ease((now-start)/.108);
  const current=from+(goal-from)*u;
  if(Math.abs(value-goal)>.17){
   start=now;from=current;goal=value;
  }else goal=value;
  age=now;
  return current;
 };
}

export function scribeRig(body,pen,paper){
 let rig=fitted.get(body);
 if(!rig){
  const part=name=>body.getObjectByName('Shanshui'+name);
  rig={brush:armature(pen,-1),roll:armature(paper,1),robe:robe(body),cadence:cadence(),eyes:eyes(part('Head')),
   interrupt:interrupted([body,pen,paper,part('Head'),part('TailL'),part('TailR')])};
  fitted.set(body,rig);
 }
 return rig;
}
