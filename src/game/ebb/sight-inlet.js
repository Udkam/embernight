import {carpentry,interp} from './festival-joinery.js';
import {ebbEstuarySurface} from './depth.js';
import {islands} from './delta.js';
import {warmRock,mica,veined} from './shale-glaze.js';

const {sin,cos,hypot,min,max}=Math;
const smooth=t=>{const q=min(1,max(0,t));return q*q*(3-2*q);};

// Trowel marks follow the dressed stone. The dark central cut is still
// visible when the player has carried the ink into a different workshop.
export function culvertStone(light){
 const mat=light.material();
 mat.uniforms.printGain={value:0};
 if(!mat.fragmentShader)return mat;
 warmRock();
 Object.assign(mat.uniforms,{micaBank:mica,hasBank:veined});
 const wall=`
 {
  vec2 rock=vec2(world.x-.279*world.z,world.z+.279*world.x+world.y*.767);
  float flake=grit(rock*vec2(.817,3.483)+grit(rock*.369));
  vec2 tile=abs(fract(rock/vec2(31.65,22.78))-.5)*1.92+.02;
  vec3 ground=texture2D(micaBank,tile).rgb;
  float dust=dot(ground,vec3(.24,.59,.17));
  float mist=mix(.182,dust,hasBank);
  float soaked=1.-smoothstep(-1.24,.067,world.y+.081*(flake-.5));
  float drop=smoothstep(.061,.791,soaked);
  c*=clamp(.947+.783*(mist-.177)+.357*(flake-.538),.63,1.37);
  c=mix(c,c*vec3(.497,.693,.707),.87*drop);
  c=mix(c,c*vec3(.423,.57,.599),1.-smoothstep(-1.241,-.868,world.y));
  c+=vec3(.042,.083,.071)*exp(-15.*abs(world.y+1.052+.087*(flake-.5)));
 }
 `;
 mat.fragmentShader='uniform sampler2D micaBank;uniform float hasBank;\n'+
  mat.fragmentShader.replace('if(wick.w>.001)',wall+'if(wick.w>.001)');
 return mat;
}

// The first point is in the mill. Ink is sent from the last point.
// Join the two halves on the exact shared mitre, with no overlaid cap.
export function sightBend(link){
 const [tip,elbow,origin]=link.points;
 const forward=([x,y],[u,v])=>{const n=hypot(x-u,y-v);return [(u-x)/n,(v-y)/n];};
 const a=forward(origin,elbow),b=forward(elbow,tip),w=link.width*.5;
 const factor=1/(1+a[0]*b[0]+a[1]*b[1]);
 const seam=[-(a[1]+b[1])*factor,(a[0]+b[0])*factor];
 const len=hypot(tip[0]-elbow[0],tip[1]-elbow[1]);
 function at(t,s,h){
  const k=1-smooth(t/2.17);
  const dx=(1-k)*-b[1]+k*seam[0],dy=(1-k)*b[0]+k*seam[1];
  return [elbow[0]+b[0]*t+s*dx,h,elbow[1]+b[1]*t+s*dy];
 }
 return {at,len,w};
}

export function mountSightInlet(link,batch,light){
 const slab=batch(),{face}=carpentry(slab),{at,len,w}=sightBend(link);
 const room=islands.Sight,[,a,b]=room.edge;
 const pitch=(b[1]-a[1])/(b[0]-a[0]);
 const lip=(t,k)=>smooth((t-7.091)/7.81)*(k<0?.278:.093);
 const row=(t,k)=>{
  const spread=lip(t,k);
  const edge=(s,h)=>{
   const p=at(t,s*k,h);
   // The bank is diagonal to the race. Sink each section just before
   // it meets dry stone, including the outer lip and the mortar seams.
   const inshore=p[2]-room.y-a[1]-(p[0]-room.x-a[0])*pitch;
   const depth=.021+.068*smooth((s-.55)/.313);
   p[1]-=depth*smooth((inshore+.67)/.823)+.121*smooth(inshore/.914);
   return p;
  };
  const fade=smooth(t/2.483),deep=.34+.041*sin(t*1.812+k)*fade;
  const base=ebbEstuarySurface;
  const flare=smooth(t/4.48)*(.433+.159*cos(1.482*t)+1.619*smooth((t-4.21)/3.39));
  return [edge(0,-.036),edge(.59+spread,-.036),edge(.78+spread,.018),
   edge(w,.018),edge(w+.092,-deep),edge(w+.33+.37*flare,-.738),
   edge(w+.616+flare,base-.032),edge(w+.729+1.234*flare,base-.619)];
 };
 const ends=[0,.91,2.21,3.62,4.517,5.83,7.271,8.398,8.881,9.271,9.634,10.11,11.236,len];
 for(const k of [-1,1]){
  for(let i=1;i<ends.length;i++){
   const before=ends[i-1],after=ends[i];
   const a=row(before,k),b=row(after,k);
   for(const [n,col]of ['364447','786550','635b4e','554b42','4c4a40','403b33','343b38'].entries()){
    const shade=n===2?.879+.131*cos(i*1.137+k):.882+.124*sin(i*2.9+n);
    face([a[n],b[n],b[n+1],a[n+1]],col,0,shade);
   }
   // Coursing continues down the skewed shoulder. The broken mortar
   // trails into one side of the worn trough, while the other side runs on.
   if(i>1){
    const cut=(t,u,h)=>{
     const q=interp(a[2],a[3],u),r=interp(b[2],b[3],u);
     return [q[0]+(r[0]-q[0])*t,q[1]+h,q[2]+(r[2]-q[2])*t];
    };
    const l=k<0?.016:.537+.17*cos(i*.963);
    const r=l+.12+.085*sin(i+.55);
    face([cut(l,0,.003),cut(r,1,.003),cut(r+.021,1,.003),cut(l+.019,0,.003)],'37352f');
    face([cut(l+.019,0,.002),cut(r+.021,1,.002),cut(r+.052,1,.002),cut(l+.039,0,.002)],'8d795c');
   }
  }
 }
 const m=slab.bake(culvertStone(light));
 m.name='SightMillRace';
 return m;
}
