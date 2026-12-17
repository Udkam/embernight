import * as T from '../../vendor/three.min.js';
import {carried,mooring,shoreKeeper,dawnLine} from './dawn-mooring.js';

function lineMesh(mat){
 const sides=7,rings=10,geometry=new T.BufferGeometry();
 const pos=new Float32Array(sides*rings*3),norm=new Float32Array(pos.length),
   color=new Float32Array(sides*rings*4),uv=new Float32Array(sides*rings*2),idx=[];
 for(let i=0;i<rings;i++)for(let j=0;j<sides;j++){
   const k=i*sides+j,c=k*4,p=z=>z*sides+(j+1)%sides;
   const twist=.816+.184*Math.sin(i*2.8+j*2.7)**2;
   color.set([.79*twist,.59*twist,.36*twist,1],c);uv.set([.81,.93],k*2);
   if(i+1<rings)idx.push(k,p(i),k+sides,p(i),p(i+1),k+sides);
 }
 geometry.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
 geometry.setAttribute('normal',new T.BufferAttribute(norm,3).setUsage(T.DynamicDrawUsage));
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
 geometry.setAttribute('color',new T.BufferAttribute(color,4));geometry.setIndex(idx);
 const line=new T.Mesh(geometry,mat);
 line.name='WakeSlackLine59';line.frustumCulled=false;
 const dir=new T.Vector3(),cross=new T.Vector3(),second=new T.Vector3(),v=new T.Vector3(),vertical=new T.Vector3(0,1,0);
 return {line,fit(phase){
   for(let i=0;i<rings;i++){
     const u=i/(rings-1),p=dawnLine(phase,u);
     dir.fromArray(dawnLine(phase,Math.min(1,u+.015))).sub(v.fromArray(dawnLine(phase,Math.max(0,u-.015)))).normalize();
     if(dir.lengthSq()<.5)dir.set(0,0,1);
     cross.crossVectors(dir,vertical).normalize();
     if(cross.lengthSq()<.5)cross.set(1,0,0);
     second.crossVectors(dir,cross).normalize();
     for(let j=0;j<sides;j++){
       const a=j*2*Math.PI/sides,k=(sides*i+j)*3,rad=.052+.011*Math.sin(Math.PI*u);
       v.copy(cross).multiplyScalar(Math.cos(a)).addScaledVector(second,Math.sin(a));
       pos[k]=p[0]+rad*v.x;pos[k+1]=p[1]+rad*v.y;pos[k+2]=p[2]+rad*v.z;
       norm[k]=v.x;norm[k+1]=v.y;norm[k+2]=v.z;
     }
   }
   geometry.attributes.position.needsUpdate=true;geometry.attributes.normal.needsUpdate=true;
 }};
}

export function mountDawnMooring(put,boat,mat){
 const [x,y,z]=mooring,cleat=put('WakeTieHorn59',x,z,1,0,y-.772);
 const loop=cleat.getObjectByName('WakeTieLoop59');
 const keeper=put('WakeShoreKeeper59',...shoreKeeper,1.09,.416,.028);
 const body=keeper.getObjectByName('WakeShoreKeeper59Body'),head=keeper.getObjectByName('WakeShoreKeeper59Head');
 const hand=keeper.getObjectByName('WakeShoreKeeper59HandR');
 const rider=put('WakeBoatRider59',0,0,1.01,.16);
 boat.add(rider);rider.position.set(.736,.352,.028);
 const load=put('WakeMedicine59',0,0,.82,.039);
 boat.add(load);load.position.set(-.985,.361,-.031);
 const passenger=rider.getObjectByName('WakeBoatRider59Body'),look=rider.getObjectByName('WakeBoatRider59Head');
 const paddle=rider.getObjectByName('WakeBoatPaddle59');
 const {line,fit}=lineMesh(mat);cleat.parent.add(line);
 const grip=new T.Vector3(.101,-.232,.254).normalize(),target=new T.Vector3(),rest=new T.Quaternion().setFromEuler(new T.Euler(-.13,-.16,.24)),aim=new T.Quaternion();
 let last=null;
 return (visible,data)=>{
   const f=data||carried;
   cleat.visible=keeper.visible=visible;
   rider.visible=load.visible=visible;
   line.visible=visible&&f.loose<.98;
   if(!visible)return;
   if(loop){loop.visible=f.loose<.8;loop.position.y=.772+.116*f.lift*(1-f.loose);}
   const work=f.lift*(1-f.loose);
   keeper.position.x=shoreKeeper[0]+.061*work;
   if(body)body.rotation.x=.068+.343*work-.084*f.loose;
   if(head)head.rotation.y=-.42+.38*f.loose;
   if(hand){
     target.set(x-.075,y+.109*work,z-.057);
     cleat.parent.localToWorld(target);hand.parent.worldToLocal(target);
     aim.setFromUnitVectors(grip,target.sub(hand.position).normalize());
     hand.quaternion.copy(rest).slerp(aim,.924*work);
   }
   if(passenger)passenger.rotation.x=.11-.19*Math.sin(f.depart*Math.PI);
   if(look)look.rotation.y=-.51*(1-f.depart)+.43*Math.sin(f.depart*2.12);
   if(paddle)paddle.rotation.set(.142+Math.sin(f.depart*6.4)*.51,-.21+f.depart*.18,-.36+.47*f.loose);
   if(line.visible && f!==last)fit(f);
   last=f;
 };
}
