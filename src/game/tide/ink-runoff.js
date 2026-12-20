import {carpentry,interp} from '../ebb/festival-joinery.js';
import {wheelPin} from './press-house.js';

// The western tide wheel dips 32 cm below the river. Its high scoop
// discharges towards the camera into an open flume, not a footbridge.
// Coordinates give centre, water height, north/south and half-width.
const [x,h,z]=wheelPin;
export const runnel=[
 [x-1.048,h+2.738,z+.992,.422],[x-1.216,1.567,5.826,.371],
 [-59.883,1.476,7.604,.35],[-60.269,1.314,9.716,.324],
 [-60.571,1.217,11.394,.286],[-60.934,1.141,12.317,.237],
 [-61.168,1.085,13.047,.27],[-61.538,1.048,13.802,.316],
 [-61.954,.986,14.498,.234],[-62.246,.923,15.126,.212],
 [-62.457,.693,15.601,.207],[-62.597,.494,15.916,.185],
 [-62.694,.191,16.147,.172],[-62.841,.077,16.418,.271],
 [-62.942,.024,16.809,.293],[-63.146,-.025,17.162,.405],
];
function side(i,u,dy=0){
 const [x,h,z,w]=runnel[i],a=runnel[Math.max(0,i-1)],b=runnel[Math.min(i+1,runnel.length-1)];
 const dx=b[0]-a[0],dz=b[2]-a[2],k=w/Math.hypot(dx,dz);
 return [x+u*k*dz,h+dy,z-u*k*dx];
}
export function raceHead(b){
 const {beam,face}=carpentry(b);
 // A scooped copper lip catches the loose pour just clear of the swept
 // width of the blades. The V narrows into a rough wooden channel.
 const flare=[[-60.029,1.866,4.236],[-59.673,1.655,4.204],
  [-58.891,1.655,4.21],[-58.491,1.886,4.261]];
 for(let i=1;i<flare.length;i++){
  const a=flare[i-1],c=flare[i];
  const points=[side(0,-1.38,.173),side(0,-.944,-.096),side(0,.941,-.096),side(0,1.36,.173)];
  face([a,c,points[i],points[i-1]],'956539');
  beam(a,c,.076,.068,'a17c41');
 }
 for(const [i,sign]of [[0,-1],[3,1]]){
  beam(flare[i],side(1,sign*1.17,.116),.079,.083,'8d623c');
  face([flare[i],side(0,sign*1.23,-.129),side(1,sign*1.16,.092)],'6d4d2f');
 }
 // A shoe comes down on each bank. The diagonal tenon facing the wheel
 // terminates on its stationary outboard bearing, behind the open lip.
 beam([x-.198,h+.138,z+1.239],side(0,.36,-.141),.237,.267,'523624');
 beam([x-.193,h+.099,z+1.22],side(1,.61,-.156),.218,.198,'745039');
 beam([-59.271,-.516,6.912],side(2,.831,-.146),.33,.316,'3c3125');
 beam([-60.613,.053,7.956],side(2,-.814,-.146),.263,.263,'534332');
 beam([-59.849,-.257,9.541],side(3,.754,-.162),.287,.264,'483427');
 for(let i=1;i<=5;i++){
  const a=i-1;
  face([side(a,-1,-.084),side(a,1,-.084),side(i,1,-.084),side(i,-1,-.084)],'362d24');
  for(const k of [-1,1]){
   beam(side(a,k*1.146,.01),side(i,k*1.146,.01),.127,.337,k<0?'63452c':'715536');
   beam(side(a,k*.905,-.184),side(i,k*.905,-.184),.236,.193,'38291f');
  }
  if(i===2||i===4){
   beam(side(i,-1.72,-.239),side(i,1.72,-.239),.193,.172,'3d2c24');
   for(const k of [-1,1])beam(side(i,k*1.34,-.237),side(i,k*1.34,.16),.164,.133,'937240');
  }
 }
 // The trough ends in the cleft. The left bank breaks lower than the
 // right and both disappear beneath the actual edge of the ink basin.
 for(let i=6;i<runnel.length;i++)
  face([side(i-1,-1,-.067),side(i-1,1,-.067),side(i,1,-.067),side(i,-1,-.067)],'263b36');
 for(const sign of [-1,1]){
  let last;
  for(let i=4;i<runnel.length;i++){
   const strength=Math.min(1,(i-3)*.64,(15-i)*.52);
   const crest=(sign===1?.173:.267)*strength;
   const inner=u=>side(i,u*sign,-.036);
   const rim=side(i,sign*1.541,crest);
   const wall=side(i,sign*(2.046+.267*Math.cos(i)),crest*.73-.103);
   const foot=side(i,sign*2.317,-1.374);
   const row=[inner(.776),side(i,sign*1.12,crest*.663),rim,wall,foot];
   if(last)for(let j=1;j<5;j++)
    face([last[j-1],last[j],row[j],row[j-1]],['284138','586046','425143','283835'][j-1],0,.83+.155*Math.cos(i*3.71+j));
   last=row;
  }
 }
}
export function raceCurrent(b){
 const {face}=carpentry(b);
 // Keep the shallow sheet below the wood lip. The diverging wet threads
 // belong to one pour and are driven by the wheel's own 14 buckets.
 for(let i=1;i<runnel.length;i++){
  const a=side(i-1,-1),b=side(i-1,1),c=side(i,1),d=side(i,-1);
  const part=Math.ceil((d[2]-a[2])/.284);
  for(let j=0;j<part;j++){
   const v=j/part,w=(j+1)/part;
   face([interp(a,d,v),interp(b,c,v),interp(b,c,w),interp(a,d,w)],'325454');
  }
 }
}
export function currentPaint(light){
 const m=light.material(),phase={value:0};
 Object.assign(m.uniforms,{printGain:{value:0},atelier:{value:0},flumeClock:phase});
 const key='if(wick.w>.001)';
 if(m.fragmentShader?.includes(key))m.fragmentShader='uniform float flumeClock;\n'+m.fragmentShader.replace(key,`
  {
   float drift=world.z*.91-world.x*.316-world.y*.69;
   float pool=sin(2.562*flumeClock-drift*1.139);
   float jet=world.x*13.41+world.z*2.921+.446*sin(1.347*drift-1.27*flumeClock);
   float thread=grit(vec2(jet,drift*.814-2.17*flumeClock));
   float rim=grit(vec2(jet*.461+thread,drift*2.257-3.21*flumeClock+thread*.56));
   float sheet=smoothstep(.572,.946,rim+.119*pool+.127*thread);
   float drop=smoothstep(15.73,16.18,world.z)*(1.-smoothstep(16.18,17.076,world.z));
   float lip=(1.-smoothstep(4.32,5.673,world.z))*(.5+.5*pool);
   c=mix(vec3(.038,.081,.086),vec3(.117,.231,.201),thread);
   c+=vec3(.226,.223,.162)*sheet*(.359+.75*thread+.358*drop);
   c+=vec3(.268,.297,.223)*(drop+.71*lip)*rim;
   c*=.652+.348*h;
  }
 `+key);
 return {material:m,update(s,f){phase.value=f.reduced?0:s.played||0;}};
}
