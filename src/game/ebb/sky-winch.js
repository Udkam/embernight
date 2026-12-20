import {Vector4} from '../../vendor/three.min.js';
import {carpentry,frame,stain} from './festival-joinery.js';
import {orreryRoom} from './orrery-harbor.js';
import {mooringPoints} from './orrery-mooring.js';
import {skyShutter,shutterRadius} from './orrery-shutter.js';

const {cos,sin,PI,min,max}=Math;
const tau=2*PI;
const live=z=>!z.hit&&!z.cut&&z.t<z.life;
const seat=slot=>slot?.084:-.221;
const clamp=t=>min(1,max(0,t));
const rise=q=>q*q*(3-2*q);

// The ratchet, the warning and the blow use the very same committed
// cast. Its angle cannot keep tracking a player after a side step.
export function reelPose(s,slot,reduced=false){
 const rest=seat(slot);
 const z=s.id===orreryRoom&&s.fight?.strokes?.find(v=>
   v.kind==='mooringCast'&&v.orreryPort===slot&&live(v));
 if(!z)return {rest,angle:rest,pull:0,turn:0,armed:false};
 const u=clamp(z.t/z.wind);
 const pull=z.t<z.wind?rise(u):1-rise(clamp((z.t-z.wind)/(z.life-z.wind)));
 return {rest,angle:z.a,pull,armed:true,turn:reduced?0:(slot?1:-1)*pull*tau*.824};
}

function housing(b,slot){
 const [x,z]=mooringPoints[slot],s=slot?1:-1;
 const at=frame(x,.009,z,seat(slot)),{beam}=carpentry(b);
 const ring=(r,height,w,c)=>b.ring([x,z],r,w,height,stain(c),40);
 ring(.934,.009,.934,'231d22');
 ring(.916,.012,.106,'865c42');ring(.806,.017,.042,'c39860');
 const stop=slot?4.181:4.307;
 for(const d of [-.163,.124]){
  const p=at(.873*s,0,d),q=at(s*stop,0,d);
  beam(p,q,.128,.021,'393332');
  beam([p[0],.03,p[2]],[q[0],.03,q[2]],.046,.014,'be955f');
 }
 // The line runs under a foot plate, then through the gunwale.
 // Break the enclosing bronze lip on the side that pays out.
 for(let i=0;i<28;i++){
  if(i<2||i>25)continue;
  const p=k=>at(.849*s*cos(k*tau/28),.049,.849*sin(k*tau/28));
  beam(p(i),p(i+.74),i%4===0?.096:.043,.021,i%4===0?'d4a05f':'775133');
 }
}

function wheel(b){
 const {beam,face,lathe}=carpentry(b);
 for(let i=0;i<8;i++){
  const p=(d,k,h)=>[d*cos(tau*(i+k)/8),h,d*sin(tau*(i+k)/8)];
  face([p(.717,0,.04),p(.718,.874,.04),p(.377,.875,.04),p(.377,0,.04)],i%3?'986740':'86563b');
  beam(p(.097,.051,.048),p(.733,.176,.048),.073,.038,'c39860');
  beam(p(.633,.168,.057),p(.69,.83,.058),.042,.027,'63372b');
 }
 lathe(frame(0,0,0),[[.019,.18],[.09,.152,'b6884d'],[.099,.116,'352f32']],10);
}

function guides(b){
 const {beam,face}=carpentry(b);
 for(const s of [-1,1]){
  beam([-.43,.114,.47*s],[.336,.114,.47*s],.091,.069,'875841');
  beam([.337,.114,.47*s],[.671,.103,.201*s],.083,.067,'cc8c45');
  beam([-.532,.146,.353*s],[.718,.146,.073*s],.061,.054,'d3a56c');
  face([[-.283,.143,.398*s],[.276,.143,.381*s],[.577,.143,.159*s],[-.286,.144,.255*s]],'71503d');
 }
}
export function shipReels(group,batch,plain,keel){
 const drum=batch(),cheek=batch(),rope=batch();
 wheel(drum);guides(cheek);
 const {beam}=carpentry(rope);
 beam([.063,.173,0],[.833,.173,0],.083,.046,'f9cd8d',.243);
 beam([.559,.178,0],[.748,.178,0],.116,.054,'ee995e',.213);
 const axles=mooringPoints.map(([x,z],slot)=>{
  housing(keel,slot);
  const meshes=[drum,cheek,rope].map((geometry,j)=>{
   const m=geometry.bake(plain);
   m.name=['Ratchet','Hawse','TautSilk'][j]+slot;
   m.position.set(x,0,z);
   group.add(m);return m;
  });
  return meshes;
 });
 return (s,reduced)=>{
  for(const [i,[drum,cheek,rope]]of axles.entries()){
   const q=reelPose(s,i,reduced);
   drum.rotation.y=-q.rest-q.turn;
   rope.rotation.y=cheek.rotation.y=-q.angle;
   rope.visible=q.armed;
   rope.scale.x=reduced?1:.329+.671*q.pull;
  }
 };
}

// Light the physical face struck by the iris. Leave the shadow pocket
// dark so that it agrees with the actual missing wedge of the high hit.
// The low moving cuts keep their own full-width telegraph at boot height.
export function shutterLight(o,mat){
 const flash=new Vector4(),cut='if(wick.w>.001)';
 const mask=`
    if(irisStroke.w>.0&&world.y>.404){
      vec2 q=world.xz-irisStroke.xy;
      float load=1.-smoothstep(irisStroke.z-.07,irisStroke.z+.01,length(q));
      for(int i=0;i<3;i++){
        vec2 d=world.xz-brassCup[i].xy;
        float r=brassCup[i].z;
        float hotSide=smoothstep(.031,.81,dot(-d/max(r,.01),normalize(q+vec2(.0001))));
        float metal=1.-smoothstep(r-.01,r+.048,length(d));
        float lip=.276+.724*smoothstep(.176,.79,abs(dot(n,v)));
        c+=vec3(.648,.35,.084)*(hotSide*metal*load*irisStroke.w*lip);
      }
    }
 `;
 if(mat.fragmentShader?.includes(cut)){
  mat.uniforms.irisStroke={value:flash};
  mat.uniforms.brassCup={value:o.props.map(([x,y,r])=>new Vector4(o.x+x,o.y+y,r,0))};
  mat.fragmentShader='uniform vec4 irisStroke,brassCup[3];\n'+mat.fragmentShader.replace(cut,mask+cut);
 }
 return (s,reduced)=>{
  const z=s.id===orreryRoom&&s.fight?.strokes?.find(v=>v.kind===skyShutter&&live(v));
  if(!z){flash.w=0;return;}
  const u=z.t<z.wind?rise(clamp(z.t/z.wind)):1-rise(clamp((z.t-z.wind)/(z.life-z.wind)));
  flash.set(z.x,z.y,shutterRadius,reduced?.63:.212+.788*u);
 };
}
