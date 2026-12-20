import * as T from '../../vendor/three.min.js';
import {paintOnlyLayer} from '../lacquer.js';
import {ebbEstuarySurface} from './depth.js';
import {rafts} from './night-hull-plan.js';
import {carpentry,frame} from './festival-joinery.js';
import {clamp} from '../land.js';

const {abs,sin,cos,PI}=Math;
export const sheet={value:null},loaded={value:0};
let pending;
export function thirdWatch(){
 if(pending||typeof Image==='undefined')return pending;
 const picture=new Image();
 picture.decoding='async';
 pending=new Promise(done=>{
  picture.onerror=()=>done(false);
  picture.onload=()=>{
   const paper=new T.CanvasTexture(picture);
   paper.anisotropy=2;sheet.value=paper;loaded.value=1;
   done(true);
  };
  picture.src=new URL('./third-watch.png',import.meta.url).href;
 });
 return pending;
}

// The parchment behind the jamb looks out over the gunwale. Its bottom
// edge is on the sill. The lamp, rice and paper workers never swap houses.
function screen(i,w,d,base){
 const pane=new T.BufferGeometry(),positions=[],uv=[];
 const get=(u,v)=>[(u-.5)*2*w,base+v*w*.67,d-.63*v];
 for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
  positions.push(...get(u,v));uv.push(u,v);
 }
 pane.setAttribute('position',new T.BufferAttribute(new Float32Array(positions),3));
 pane.setAttribute('uv',new T.BufferAttribute(new Float32Array(uv),2));
 const fire={value:0},clock={value:0},paste={value:0};
 const m=new T.ShaderMaterial({
  side:T.DoubleSide,uniforms:{sheet,loaded,fire,clock,paste},
  vertexShader:`varying vec2 paper;
   void main(){paper=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 paper;
   uniform sampler2D sheet;
   uniform float loaded,fire,clock,paste;
   void main(){
    vec2 q=paper;
    vec2 uv=vec2(.012+.976*q.x,(${2-i}.+.022+.956*q.y)/3.);
    vec3 tex=texture2D(sheet,uv).xyz;
    vec3 dye=mix(vec3(.69,.39,.17),tex,loaded);
    vec2 edge=1.-abs(q*2.-1.);
    float bevel=smoothstep(.01,.21,min(edge.x*1.47,edge.y));
    float pulse=.947+.031*sin(clock*6.14+q.x*2.34)+.025*sin(clock*9.32);
    float mote=1.-smoothstep(.0,.63,length((q-vec2(.53,.245))*vec2(1.9,1.)));
    vec3 ink=dye*dye*(.71+.283*bevel);
    vec3 glow=ink*(.384+fire*pulse*(.837+.682*mote));
    vec3 white=vec3(.158,.161,.147)*(.79+.19*bevel)+.04*dye;
    gl_FragColor=vec4(mix(glow+vec3(.018,.012,.009),white,paste),1.);
   }`,
 });
 const mesh=new T.Mesh(pane,m);
 mesh.layers.set(paintOnlyLayer);
 return {mesh,light:(a,t,pasted)=>{fire.value=a;clock.value=t;paste.value=pasted?1:0;}};
}

// A shallow river hull, seen below the tilted street. The flat-topped
// rice scow carries a lashed bamboo awning. The other boats carry a split
// gutter and the paper-makers' long, concave roof respectively.
function cabin(b,o,i){
 const {beam,face,cord,lathe}=carpentry(b),{w,d,roof}=o;
 const sill=.703,span=w*(i===1?.559:.628),h=sill+span*.67;
 const skin=['554639','5c3b31','50332e'][i];
 const sillLine=d-.026;
 const sides=[[-w-.56,0],[-w+.15,-d+.1],[-w*.6,-d],[w*.7,-d],[w+.33,-d+.45],[w+.726,0],
  [w+.21,d-.263],[w*.55,d+.176],[-w*.561,d+.174],[-w,d-.32]];
 const point=([x,z],y,k=1)=>[x*k,y+Math.pow(abs(x)/w,5)*.109,z*k];
 for(const [height,shrink,top,outer,c] of [[-1.62,.744,.163,1,'25373a'],[.163,1,.486,.993,skin],
   [.486,.993,.566,1,'997245'],[.566,1,.61,.931,'553728']]){
  const row=sides.map(p=>point(p,top,outer));
  sides.forEach((p,k)=>{
    const j=(k+1)%sides.length;
    face([point(p,height,shrink),point(sides[j],height,shrink),row[j],row[k]],c,0,.822+.045*(k%4));
  });
  if(top>.6)face(row,skin);
 }
 const front=(x,y,off=0)=>[x,y,sillLine-.63*(y-sill)/(h-sill)+off];
 const back=(x,y)=>[x,y,-d+.31];
 const corner=w*.811;
 for(const k of [-1,1]){
   const x=k*corner;
   face([front(x,.54),front(x,h+.07),back(x,h+.07),back(x,.54)],'60412f');
   face([front(k*span,.59),front(x,.59),front(x,h+.07),front(k*span,h+.07)],'744435');
   beam(front(k*span,.54,.061),front(k*span,h+.09,.061),.137,.169,'452b27');
   beam(front(x,.501,.039),front(x,h+.07,.039),.156,.131,skin);
   for(let a=1;a<4;a++){
    const y=sill+(h-sill)*a/4;
    beam(front(k*span,y,.044),front(x,y,.044),.079,.057,'a1693b');
   }
 }
 face([back(-corner,.55),back(corner,.55),back(corner,h+.17),back(-corner,h+.17)],'493130');
 for(const y of [sill-.06,h+.04]){
   beam(front(-corner-.09,y,.101),front(corner+.09,y,.101),.204,.143,'442c27');
   beam(front(-corner,y+.064,.172),front(corner,y+.064,.172),.05,.043,'c18b51');
 }
 const cover=i===0?'4b5155':i===1?'886136':'3c504f';
 const top=(u,v)=>{
   const bow=i===1?-.112*sin((u+1)*PI*1.62):.337*Math.pow(abs(u),3.81);
   const over=roof*(i===1?.816*(1-v*v):Math.pow(1-abs(v),1.495));
   const missing=i===0&&u<-.692&&v>.28?.573:.0;
   return [u*(w*.924+.143*abs(v)),h+.213+over+bow+missing,v*(d+.017)-.458];
 };
 for(const k of [-1,1]){
   const slope=[-.997,-.665,-.31,0,.313,.656,1];
   for(let j=0;j<slope.length-1;j++){
    const x=slope[j],z=slope[j+1];
    for(let a=0;a<3;a++){
     const v=k*a/3,q=k*(a+1)/3;
     face([top(x,v),top(z,v),top(z,q),top(x,q)],cover,0,.67+.061*a+.047*(j%3));
    }
    beam(top(x,k),top(z,k),.136,.119,i===1?'b39258':'5c695e');
    if(k>0)beam(top(x,0),top(z,0),.192,.184,i===2?'64786d':'715039');
   }
   for(let n=-11;n<=11;n++){
    const u=n/11;
    for(let v=0;v<2;v++)beam(top(u,v*.5*k),top(u,(v+1)*.5*k),i===1?.038:.079,
      i===1?.037:.069,i===1?'b18e55':i===0?'646762':'53615c');
   }
   for(const u of [-1,1])beam(top(u*.91,0),front(u*corner,h+.12),.109,.114,'553a2c');
 }
 if(i===0){
   // Crooked racks and empty hoops. The only glowing lamp is indoors.
   for(const u of [-.72,-.872]){
    const a=top(u,1),f=frame(a[0],a[1]-.792,a[2],.23);
    const hoop=t=>f(.252*cos(t),.287*sin(t),-.07*sin(t));
    for(let j=0;j<12;j++)beam(hoop(j*PI/6),hoop((j+1)*PI/6),.049,.049,'a57b45');
    beam(hoop(PI/2),a,.047,.037,'8d673f');
   }
 }else if(i===1){
   for(let j=0;j<3;j++)lathe(frame(w*.859-.15*(j%2),.587,j*.619-.623,.42*j),[
     [0,.356],[.283,.441,'967045'],[.556,.391,'ab8557'],[.671,.216,'735637']],7);
   for(const u of [-.642,.647])cord(top(u,-.97),[u*w,.522,-d],.146,.093,'744539',4);
 }else{
   for(const u of [-.78,.768]){
    // Paper strip drying on the two high corners, well clear of the deck.
    const a=top(u,.96),z=top(u+.112,.95);
    const flag=([x,y,z],v)=>[x+.234*v,y-.638*v,z+.247*v];
    face([a,z,flag(z,1),flag(a,1)],'c9ab73');
   }
 }
 return screen(i,span,sillLine+.052,sill);
}

const smooth=t=>t*t*(3-2*t);
export function lampRafts(group,batch,mat){
 thirdWatch();
 const boats=rafts.map((r,i)=>{
  const model=new T.Group(),wood=batch(),pane=cabin(wood,r,i);
  model.add(wood.bake(mat),pane.mesh);model.rotation.y=-r.yaw;
  model.name=['LampLighter','RiceScow','PaperDryer'][i];group.add(model);
  return {r,model,pane,began:-10};
 });
 let current=null,prior=0;
 return (s,q,released,fast,still,reduced)=>{
  const now=s.now||0,clock=reduced?0:now;
  // A restored encounter can use this same stage. Only a new bit on the
  // same live deck starts a heave, never a change of checkpoint or retake.
  const reset=!q||current!==q||reduced,justFreed=reset?0:released&~prior;
  current=q;prior=released;
  return boats.map((boat,i)=>{
   const {model,pane,r}=boat;
   const lifted=!!(released&(1<<i)),pasted=fast&&!lifted;
   if(justFreed&(1<<i))boat.began=now;
   else if(reset||!lifted||now<boat.began)boat.began=-10;
   const u=lifted?clamp((now-boat.began)/1.32):0;
   const heave=smooth(u)+.142*sin(u*PI)*sin(2.61*PI*u);
   const settle=still&&!released?.432:0;
   const up=settle+heave;
   model.position.set(r.x+.119*heave*cos(r.yaw),
     ebbEstuarySurface-.387+r.rise*up+(reduced?0:.061*sin(clock*1.17+i*2.506)),r.z-.301*heave);
   model.rotation.z=reduced?0:.027*sin(clock*.757+i*1.671)*(1.-.44*up)+.103*(1-u)*sin(u*PI*2);
   const heat=clamp(.739*settle+.96*smooth(clamp(u*1.562)));
   pane.light(heat,clock,pasted);
   return heat;
  });
 };
}
