import {Group} from '../../vendor/three.min.js';
import {carpentry,frame} from './festival-joinery.js';
import {wellLevel} from './gill-house-shell.js';
import {iron} from './whale-slip-metal.js';

const {PI,sin,cos,atan2,max}=Math;

// A single water circuit. Phase zero passes the air spout, away from the
// bank. In a stopped well the shoal shelters low under the surface.
function course(a){
 const x=222.43+2.663*cos(a)-.917*sin(a),z=117.67+2.615*cos(a)+.853*sin(a);
 const u=-2.663*sin(a)-.917*cos(a),v=-2.615*sin(a)+.853*cos(a);
 return [x,z,-atan2(v,u)];
}

function minnow(root,batch,mat,index,gleam){
 const fish=new Group(),body=batch(),fluke=batch(),breath=batch();
 const {face,beam,lathe}=carpentry(body);
 const shimmer=['f2d696','ceead0','ecb96e'][index];
 const spine=[[-.418,-.024,.042],[-.228,.027,.118],[-.038,.038,.184],
  [.186,.031,.157],[.338,.0,.098],[.403,.028,.021]];
 const skin=['659386',shimmer,'f4e8c9',shimmer,'b89755','596858','3a5750','638779'];
 let prev;
 for(const [x,h,r] of spine){
  const row=skin.map((_,i)=>[x,h+.913*r*sin(i*PI*.25),r*cos(i*PI*.25)]);
  if(prev)for(const [j,c] of skin.entries()){
   const k=(j+1)%8;
   face([prev[j],row[j],row[k],prev[k]],c,j>0&&j<4?.612:.095);
  }
  prev=row;
 }
 for(const side of [-1,1]){
  face([[.058,.048,.161*side],[-.31,.01,.327*side],[-.186,-.03,.17*side]],'b88d52',.087);
  beam([.179,.085,.138*side],[.104,-.033,.154*side],.044,.021,'956438');
  lathe(frame(.278,.079,.093*side),[[0,.036],[.045,.024,'2e4739']],6);
 }
 face([[-.291,.1,0],[.097,.126,0],[-.343,.243,0]],shimmer,.19);
 const fin=carpentry(fluke);
 for(const side of [-1,1]){
  fin.face([[.054,.026,0],[-.242,.034,side*.226],[-.195,.024,side*.034],[-.11,-.019,0]],shimmer,.29);
  fin.beam([.042,.029,0],[-.228,.026,.197*side],.027,.023,'c59f65',.19);
 }
 const tail=iron(fluke.bake(mat)),scales=iron(body.bake(mat));
 tail.position.set(-.403,-.018,0);
 fish.name='WellFish'+index;tail.name='WellTail'+index;
 const size=[1.227,.993,1.12][index];
 fish.scale.setScalar(size);fish.add(scales,tail);
 // Two small, open dimples displace the surface at the mouth. No combat
 // decals, attack paint, light, map pin or collision are emitted.
 const bubbles=carpentry(breath);
 for(const [x,z,r] of [[.098,.022,.218],[-.15,-.24,.118]]){
  breath.ring([x,z],r,.035,.013,'b8d8b7',11,.317,-.62,3.06);
  bubbles.lathe(frame(x,0,z),[[0,r*.532],[r*.46,r*.463,'72a39c',.229],[r*.618,r*.224,'cddbc2',.432]],6);
 }
 const puff=iron(breath.bake(mat));puff.name='GillBreath'+index;
 fish.rotation.order='YXZ';
 root.add(fish,puff);
 const [x,z,heading]=course(PI+.064);
 puff.position.set(x+.389*size*cos(heading),wellLevel,z-.389*size*sin(heading));
 return rotor=>{
  const a=-rotor.angle+index*PI*2/3;
  const [u,v,yaw]=course(PI+a),rise=rotor.live?max(0,cos(a))**10:0;
  const flick=sin(11*a+.812*index);
  fish.position.set(u,wellLevel-.211+rise*.239,v);
  fish.rotation.set(.111*flick,yaw+.08*flick,-.069+.236*rise,'YXZ');
  gleam.set(u,v,fish.rotation.y,rise);
  tail.rotation.y=.641*sin(11*a+.812*index-.61);
  const air=(atan2(sin(a),cos(a))+.081)/.637;
  puff.visible=rotor.speed>0&&air>0&&air<1;
  if(puff.visible){
   const lift=sin(PI*air);
   puff.scale.set(.21+1.41*lift,.196+.82*lift,.252+.918*lift);
  }
 };
}

export function shoal(group,batch,mat,gleams){
 const bed=new Group();bed.name='GillShoal';group.add(bed);
 const swim=gleams.map((g,i)=>minnow(bed,batch,mat,i,g));
 return (rotor,show)=>{
  bed.visible=show;
  if(show)for(const move of swim)move(rotor);
 };
}
