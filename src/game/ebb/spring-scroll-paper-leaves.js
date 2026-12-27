import {CanvasTexture,Vector4,LinearFilter} from '../../vendor/three.min.js';

// Eight rubbings, not eight objects. Red is the first impression, green
// the pressure left by reading, blue the reserved white of the reply.
// They are independent of the route taken to find the other half.
const size=128,cols=4,width=size*cols,height=size*2;
const {min,max,ceil,floor,hypot,sin,cos,PI}=Math;

function nib(data,index){
 const left=(index%cols)*size,top=floor(index/cols)*size;
 function spot(ch,x,y,r,w,angle,power){
  const c=cos(angle),s=sin(angle),pad=max(r,w)+1;
  for(let j=max(0,floor(y-pad));j<=min(size-1,ceil(y+pad));j++){
   for(let i=max(0,floor(x-pad));i<=min(size-1,ceil(x+pad));i++){
    const dx=i+.5-x,dy=j+.5-y,u=(c*dx+s*dy)/r,v=(c*dy-s*dx)/w;
    const d=u*u+v*v;
    if(d>=1)continue;
    const k=4*((top+j)*width+left+i)+ch;
    data[k]=max(data[k],floor(power*255*min(1,(1-d)*2.3)));
   }
  }
 }
 // A loaded tip widens on the pull and dwindles to an uneven dry end.
 function pull(ch,r,p,x,y,a,b,h,k){
  const n=ceil(hypot(x-a,y-b)+hypot(h-a,k-b))+1;
  for(let i=0;i<=n;i++){
   const t=i/n,s=1-t,w=.48+r*(.24+.71*sin(PI*t)+.21*s);
   spot(ch,x*s*s+2*s*t*a+t*t*h,y*s*s+2*s*t*b+t*t*k,w,w*.87,-.38,p*(1-.13*t));
  }
 }
 return {spot,pull};
}

function blossom({spot,pull},chip){
 // A cracked crescent and a hole in the paper share the same centre.
 if(!chip){
  pull(0,5,.94,12,92,33,71,47,74);
  pull(0,3,.97,37,76,68,83,86,41);
  pull(0,2,.78,49,74,46,48,28,46);
  pull(0,1,.84,78,57,94,48,106,67);
  pull(0,1,.66,68,68,85,80,97,73);
  spot(0,39,53,9,3.7,.84,.72);
  spot(1,90,59,8,3,.53,.87);
  pull(0,2,.83,17,49,13,24,34,20);
  pull(0,1,.55,16,37,23,42,34,20);
  for(const [x,y] of [[30,45],[98,70],[48,87]]){
   spot(1,x,y,5.7,3.6,-.5,.88);spot(2,x+1,y-1,2.7,2,.55,.9);
  }
 }else{
  pull(0,6,.87,22,42,13,86,56,92);
  pull(0,4,.96,55,92,81,95,104,65);
  pull(0,2,.62,32,46,31,73,53,76);
  pull(0,1,.9,91,79,96,68,94,56);
  pull(0,1,.9,94,56,99,64,104,65);
  pull(1,2,.83,51,91,56,79,52,72);
  pull(1,1,.9,53,78,45,79,40,74);
  pull(1,1,.69,83,35,89,29,94,26);
 }
 const x=chip?64:78,y=chip?48:37;
 for(let i=0;i<5;i++){
  const a=2*PI*i/5+.17;
  const u=x+cos(a)*13,v=y+sin(a)*13;
  spot(chip?1:0,u,v,10.6-(i%3),5.6,a,.62+.072*i);
  pull(2,2,.91,x,y,u+3,v-4,u+4*cos(a),v+4*sin(a));
 }
 spot(0,x,y,6,6,0,.97);
 spot(1,x+1,y,4.5,4.5,0,.84);
 spot(2,x,y,5.1,4.8,0,1);
}

function handwriting({spot,pull},copy){
 // The dry impressions sit across the practice strokes. Their angle
 // and spacing distinguish them from the moving contact trail.
 const x=copy?24:48,y=copy?24:21,d=copy?64:49;
 pull(0,2.5,.71,x,y,x-2,y+24,x+1,y+d+3);
 pull(0,3,.84,x-2,y+1,x+29,y+2,x+d,y-2);
 pull(0,3.6,.9,x+d-1,y,x+d-1,y+42,x+d-5,y+d+1);
 pull(0,2,.9,x+.32*d,y+.32*d,x+.29*d,y+.43*d,x+.33*d,y+.68*d);
 pull(0,2,.92,x+.32*d,y+.32*d,x+.49*d,y+.28*d,x+.68*d,y+.31*d);
 pull(0,2,.81,x+.68*d,y+.3*d,x+.64*d,y+.44*d,x+.65*d,y+.69*d);
 pull(0,1.8,.78,x+.32*d,y+.64*d,x+.54*d,y+.62*d,x+.65*d,y+.65*d);
 pull(1,3.4,.91,x-1,y+d,x+22,y+d-3,x+d,y+d-1);
 pull(2,1.4,.84,x+4,y+d,x+29,y+d-4,x+d-7,y+d-3);
 for(const [a,b] of [[23,76],[32,65],[23,52],[35,39],[46,89],[53,80]]){
  const r=b>77?3:4.2;
  const u=copy?a+55:a,v=copy?b*.7+35:b;
  spot(copy?1:0,u,v,r,r*.78,.39,.72);
  for(let n=-1;n<=1;n++)spot(copy?1:0,u+n*r*.77,v-4+n*.6,1.43,1.74,.13,.83);
 }
 for(let i=0;i<3;i++)pull(2,2,.71,28+i*6,97+i*4,53,93+i*4,78+i*6,96+i*4);
}

function glimmer({spot,pull},boat){
 function skiff(ch,y){
  pull(ch,3.7,.91,16,y,57,y+34,106,y-4);
  pull(ch,1.8,.84,16,y,63,y+6,105,y-4);
  pull(ch,2.1,.8,36,y,51,y-3,69,y-21);
  pull(ch,2.1,.95,69,y-21,70,y-6,85,y-3);
 }
 function lamp(ch,y){
  pull(ch,3.1,.9,45,y,24,y+25,49,y+44);
  pull(ch,3.8,.97,72,y-1,99,y+23,74,y+43);
  pull(ch,2.6,.95,43,y,58,y-6,77,y-1);
  pull(ch,2,.63,56,y+1,45,y+24,55,y+38);
  pull(ch,1.3,.56,65,y+2,75,y+26,67,y+38);
  pull(ch,3,.83,44,y+42,55,y+46,76,y+43);
 }
 if(boat){skiff(0,53);lamp(2,65);}
 else{lamp(0,19);skiff(2,89);}
 spot(0,60,64,8,4,.017,1);
 spot(1,60,64,6,3,0,1);
 pull(1,2.7,.88,60,44,57,64,62,79);
 pull(1,1.4,.64,28,76,47,72,91,73);
 pull(2,1.8,.91,38,85,67,84,100,81);
}

function theatre({spot,pull},late){
 // Half a ticket, the empty seat, the step that arrives one beat late.
 const edge=late?26:100;
 for(let i=0;i<6;i++){
  const y=27+11*i,side=late?-5:5;
  pull(0,1.1,.59,edge,y,edge+side,y+3,edge+1,y+9);
 }
 const start=late?100:22;
 pull(0,2,.69,start,30,63,22,edge,27);
 pull(0,1.1,.76,start,94,74,90,edge,91);
 const seat=(x,y,w,h,ch)=>{
  pull(ch,2,.85,x,y,x+2,y+h,x-2,y+h+10);
  pull(ch,2,.78,x+w,y,x+w-2,y+h,x+w+1,y+h+9);
  pull(ch,2,.96,x,y,x+w*.56,y-5,x+w,y-1);
  pull(ch,3,.81,x-3,y+h,x+w*.47,y+h+1,x+w+3,y+h-2);
 };
 if(late){
  seat(54,36,29,25,0);
  pull(0,5,.53,57,70,36,75,39,88);
  spot(1,47,79,14,6,-.46,.85);
  pull(1,2.7,.82,47,77,61,68,69,63);
 }else{
  seat(22,41,16,23,0);seat(50,53,13,13,0);seat(76,38,15,23,0);
  pull(1,5,.97,48,66,55,77,67,66);
  pull(1,1.3,.72,40,75,57,86,72,72);
 }
 // The paired stubs admit a shaft of light, like an alley in the wings.
 pull(2,4,.96,39,104,55,88,62,56);
 pull(2,2.3,.82,83,101,71,92,66,55);
 pull(2,1.4,.86,30,55,65,49,87,46);
 spot(2,62,44,4,7,-.24,.93);
}

// The browser and the numerical checks share the exact same dry nib.
export function leafImpressions(data=new Uint8ClampedArray(width*height*4)){
 for(let k=3;k<data.length;k+=4)data[k]=255;
 for(const [i,draw] of [blossom,handwriting,glimmer,theatre].entries()){
  draw(nib(data,2*i),false);
  draw(nib(data,2*i+1),true);
 }
 return {width,height,data};
}

function plate(){
 const canvas=document.createElement('canvas');
 canvas.width=width;canvas.height=height;
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)return null;
 const image=ctx.createImageData(width,height);
 leafImpressions(image.data);
 ctx.putImageData(image,0,0);
 const tex=new CanvasTexture(canvas);
 tex.flipY=false;tex.minFilter=LinearFilter;tex.generateMipmaps=false;
 tex.name='ScrollRubbings';
 return tex;
}

export const leafUniforms=`
 uniform sampler2D paperRubbings;
 uniform vec4 paperEcho,paperReply;
`;

export const leafImprint=`
 if(paperEcho.w>0.){
  vec2 d=q-paperEcho.xy;
  // The clue itself sits on the crease at the player's feet. Its
  // answer faces out of the fold so the marten cannot hide its heart.
  vec2 xy=vec2((d.x-paperReply.w)*.234,(d.y+.46)*.207)+.5;
  if(all(lessThan(abs(xy-.5),vec2(.49)))){
   float motif=paperEcho.z;
   vec2 tile=vec2(mod(motif,4.),floor(motif*.25));
   // The shortest chair yields to the weight before the empty shadow
   // passes beneath it. A stopped or revisited page is completely still.
   if(motif>5.5){
    float seatInk=smoothstep(.39,.56,xy.y)*(1.-smoothstep(.063,.199,abs(xy.x-.446)));
    xy+=paperReply.z*vec2(.044,-.054)*seatInk;
   }
   xy+=.009*vec2(torn,run-.5)+.003*vec2(fine-.5,tooth);
   vec3 inked=texture2D(paperRubbings,(tile+xy)*vec2(.25,.5)).rgb;
   float brushWeight=paperEcho.w*(.77+.23*line+.13*tooth);
   float trace=inked.r*(.52-.14*paperReply.x);
   vec3 shadowInk=mix(vec3(.034,.117,.139),vec3(.789,.858,.771),stream);
   vec3 ochre=mix(vec3(.452,.19,.069),vec3(.936,.703,.362),stream);
   ground=mix(ground,shadowInk,brushWeight*trace);
   ground=mix(ground,ochre,brushWeight*inked.g*paperReply.x*.918);
   ground=mix(ground,vec3(.995,.945,.741),brushWeight*inked.b*paperReply.y);
  }
 }
`;

const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
export function paperLeaves(material){
 const place=new Vector4(0,0,0,0),reply=new Vector4(),sheet={value:null};
 Object.assign(material.uniforms,{paperEcho:{value:place},paperReply:{value:reply},paperRubbings:sheet});
 material.addEventListener?.('dispose',()=>{sheet.value?.dispose();sheet.value=null;});
 let prior,entry,read,started;
 return (q,now,quiet,hidden)=>{
  place.w=0;
  if(!q||hidden)return;
  let near,distance=12;
  for(const a of q.nodes||[]){
   if(a.kind!=='echo'||!Number.isInteger(a.motif)||a.motif<0||a.motif>7)continue;
   const d=hypot(q.x-a.x,q.z-a.z);
   if(d<distance){near=a;distance=d;}
  }
  if(!near){prior=null;return;}
  if(!sheet.value&&typeof document!=='undefined')sheet.value=plate();
  const {id,x,z,motif,done}=near;
  if(prior!==id||entry!==q.entry)started=-Infinity;
  else if(done&&!read)started=now;
  prior=id;entry=q.entry;read=done;
  const age=quiet?Infinity:now-started;
  const seen=done?.72+.28*ease(age/.79):0;
  const pair=done&&!!(q.marks&(1<<(5+(motif^1))));
  const delay=motif===7?.39:.14;
  const shift=done&&motif>=6?ease((age-delay)/.37):0;
  place.set(x,z,motif,ease((12-distance)/7));
  const flank=motif===0||motif===3||motif===5||motif===6?-1.79:1.73;
  reply.set(seen,pair?.66+.34*ease((age-.36)/.73):0,shift,flank);
 };
}
