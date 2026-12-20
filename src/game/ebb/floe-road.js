import {islands} from './delta.js';
import {carpentry,interp} from './festival-joinery.js';

const {hypot}=Math;
function chord(p,q){
 const x=q[0]-p[0],z=q[1]-p[1],l=hypot(x,z);
 return {d:[x/l,z/l],n:[-z/l,x/l],l};
}
function deckEdge(o,p,angle,v){
 const {d,n,l}=angle;
 const x=p[0]+v*n[0]-o.x,z=p[1]+v*n[1]-o.y;
 let stop=0;
 for(const [i,[a,b]] of o.edge.entries()){
  const [u,w]=o.edge[(i+1)%o.edge.length],rx=u-a,rz=w-b;
  const det=rx*d[1]-rz*d[0];
  if(Math.abs(det)<.00001)continue;
  const t=((x-a)*d[1]-(z-b)*d[0])/det;
  if(t<0||t>1)continue;
  const run=(a+rx*t-x)*d[0]+(b+rz*t-z)*d[1];
  if(run<=l+.05)stop=Math.max(stop,run);
 }
 return Math.max(0,stop-.183);
}

// Both roads meet their own surveyed shoulder. An old landing ran five
// metres inside the east shore, cutting straight through submerged houses.
// Stop each drawing strip at that shore, leaving the collision unchanged.
export function floeSpans(link){
 const [a,b,c]=link.points;
 const forward=chord(a,b),rear=chord(c,b);
 const n=forward.n,m=rear.n,den=1-n[0]*m[0]-n[1]*m[1];
 const elbow=n.map((x,k)=>(x-m[k])/den);
 const span=(p,o,dir,sign)=>{
  const edge=new Map();
  return (t,v,h=-.026)=>{
   if(!edge.has(v))edge.set(v,deckEdge(o,p,dir,v*sign));
   const width=v*sign,d=edge.get(v);
   const point=i=>(p[i]+dir.d[i]*d+dir.n[i]*width)*(1-t)+(b[i]+elbow[i]*v)*t;
   return [point(0),h,point(1)];
  };
 };
 return [span(a,islands[link.street],forward,1),span(c,islands[link.end],rear,-1)];
}

function fracture(b,link){
 const {face,beam}=carpentry(b);
 const north=link.slug==='CrustToFloat',r=link.width*.5;
 const faces=floeSpans(link);
 for(const [i,at] of faces.entries()){
  const pale=north&&i===0;
  for(let j=0;j<12;j++){
   const a=r*(j/6-1),d=r*((j+1)/6-1);
   face([at(0,a),at(0,d),at(1,d),at(1,a)],pale?'677b77':north?'4f6d71':'516966');
  }
  for(const k of [-1,1]){
   const ice=(t,u,h)=>at(t,k*(r+u),h);
   for(const [a,d] of [[0,.292],[.292,.591],[.591,.937],[.937,1]]){
    const h=x=>-.166-.122*Math.cos(x*5.134+.44*k);
    const q=(t,u,y)=>ice(t,u,y);
    face([q(a,0,-.026),q(d,0,-.026),q(d,.03,h(d)),q(a,.03,h(a))],'708584');
    face([q(a,.03,h(a)),q(d,.03,h(d)),q(d,.17,-.705),q(a,.17,-.649)],'3b575c');
    face([q(a,.17,-.649),q(d,.17,-.705),q(d,.392,-1.316),q(a,.431,-1.32)],'24383c');
   }
   // One side is a submerged beam, the other a low cut into the ice.
   if(k<0){
    beam(ice(.025,.074,-.365),ice(1,.074,-.416),.18,.195,north?'685344':'755e44');
    beam(ice(.417,.116,-.816),ice(.993,.137,-.442),.17,.137,'465456');
   }
  }
  if(north){
   // A long groove from the first sharp turn. The two points of the
   // skewed split meet exactly at the inside corner, below the foot.
   const d=(u,t,h=-.018)=>at(t,u+(1-t)*(i?.69:-.34),h);
   for(const [u,v,c] of [[-.491,-.357,'354e51'],[-.357,.029,'334c50'],[.029,.092,'78918d']])
    face([d(u,0),d(v,0),d(v,1),d(u,1)],c);
   face([d(-.407,.34,-.014),d(-1.457,.59,-.014),d(-.246,.48,-.014)],'6e8483');
   face([d(-.31,.63,-.011),d(-.214,.69,-.011),d(1.325,.38,-.011),d(.66,.414,-.011)],'405359');
   face([d(.94,.202),d(1.47,.029),d(1.541,.089),d(.693,.57)],'809791');
  }else{
   // Scraped birch has worked loose at the Moraine end; the rest of the
   // runner remains pinched between the two darker pressure rolls.
   for(const [u,v,c] of [[-.83,-.61,'736147'],[-.61,-.366,'65523f'],[-.366,-.319,'6d644f']])
    face([at(0,u,-.016),at(0,v,-.016),at(1,v,-.016),at(1,u,-.016)],c);
   for(const [a,d,w] of [[.11,.336,.42],[.54,.72,1.34],[.718,.84,.61]]){
    face([at(a,w,-.019),at(d,w+.28,-.019),at(d+.043,w,-.019),at(a+.118,w-.29,-.019)],'64817f');
   }
   beam(at(.61,-.965,-.014),at(.622,-.211,-.014),.084,.024,'362f2a');
  }
 }
 const [,at]=faces;
 const onNorth=at(.77,-r,-.284),tip=at(.596,-r-1.243,-.853);
 const end=at(.88,-r-.54,-.218);
 face([onNorth,tip,end],north?'749392':'688580');
 face([onNorth,at(.511,-r,-1.122),tip],'35555c');
 face([end,tip,interp(end,at(.8,-r,-1.283),.771)],'405a5b');
}

export function mountFloeRoad(link,batch,light){
 const b=batch(),mat=light.material();
 mat.uniforms.printGain={value:0};
 fracture(b,link);
 const tag='if(wick.w>.001)';
 if(mat.fragmentShader?.includes(tag))mat.fragmentShader=mat.fragmentShader.replace(tag,`
  {
   vec2 track=world.xz-vec2(305.,70.);
   float salt=grit(track*.61+.117*scuff);
   float snow=smoothstep(.28,.79,grit(.22*track)+.117*salt);
   float pressure=grit(track*vec2(.81,1.32)+.21*salt);
   vec3 tint=vec3(.089,.213,.25)+vec3(.117,.129,.126)*salt;
   tint+=vec3(.17,.169,.144)*snow*(.7+.39*pressure);
   c=mix(c,tint,.48*smoothstep(-.84,0.,world.y));
  }`+tag);
 const m=b.bake(mat);
 m.name=link.slug==='CrustToFloat'?'FloeGlide':'FloeBirchRunner';
 return m;
}
