import {CanvasTexture} from '../vendor/three.min.js';

// Unmodified, horizontal diptych. Use the timber lengthwise and vary
// absorption across boards, keeping individual plank bevels independent.
// Clamp 3% inside each half so minified mips cannot tint slate orange.
const painted={value:null},ready={value:0};
let requested=false;
export function soak(){
 if(requested||typeof Image==='undefined')return;
 requested=true;
 const paper=new Image();
 paper.decoding='async';
 paper.onload=()=>{
  const ink=new CanvasTexture(paper);
  ink.anisotropy=2;
  painted.value=ink;
  ready.value=1;
 };
 paper.src=new URL('./ebb/drowned-fibres.png',import.meta.url).href;
}

const pigment=`
 uniform sampler2D tidePigment;
 uniform float tideColour;
 vec3 rubbed(vec3 colour,vec2 g,bool wood,float depth){
   vec2 uv=g/(wood?vec2(10.41,4.82):vec2(13.82,7.74));
   vec2 reflected=abs(fract(.5*uv+.21)*2.-1.);
   vec2 paper=vec2(.019,(wood?.519:.019))+vec2(.962,.462)*reflected;
   vec3 dye=texture2D(tidePigment,paper).rgb;
   float grit=dot(dye,vec3(.27,.60,.13));
   vec3 fibre=wood?vec3(.528,.308,.161):vec3(.26,.344,.329);
   vec3 value=(dye-fibre)*vec3(.63,.57,.52)+vec3(.94*(grit-(wood?.352:.319)));
   return colour*(vec3(1.)+clamp(value,vec3(-.57),vec3(.79))*depth*tideColour);
 }
`;
export function pigments(material){
 material.uniforms.tidePigment=painted;
 material.uniforms.tideColour=ready;
 if(material.fragmentShader)material.fragmentShader=pigment+material.fragmentShader;
}
export function quayWash(material,wood,well=false){
 if(!material.fragmentShader)return;
 pigments(material);
 const needle='if(wick.w>.001)';
 const wash=wood?`
   vec2 g=world.y>.012?p:vec2(p.y,p.x-.328*p.y);
   c=rubbed(c,g,true,.933);
   float scrape=smoothstep(.3,.79,grit(g*vec2(.264,9.7)));
   c*=mix(vec3(.881,.744,.713),vec3(1.154,.972,.838),scrape);
 `:`
   vec2 g=vec2(p.x,p.y+.079*p.x);
   float splash=smoothstep(.32,.81,grit(g*.67+grit(g*1.31)));
   float reach=smoothstep(6.4,11.06,p.x+1.87*splash);
   c=rubbed(c,g,false,.94);
   ${well?`
   // Rain falls across both joins to the rope maker's walk. Let its
   // ash-grey flags run a few courses into the flooded machine house.
   float angle=smoothstep(31.04,35.848,world.z);
   float west=1.-smoothstep(-14.27,-8.369,world.x-1.283*angle+1.015*(splash-.57));
   float worn=grit(g*vec2(.891,1.438)+.41*splash);
   vec3 ash=mix(vec3(.177,.253,.279),vec3(.328,.414,.448),.47*worn+.33*splash);
   c=mix(c,ash*vec3(1.064,1.01,.948)*(.591+.456*h)+vec3(.014,.018,.011)*worn,.863*west);
   float arm=step(33.,world.z);
   float across=world.x+mix(14.24,12.45,arm);
   float along=world.z-mix(26.65,36.79,arm);
   float breadth=mix(3.99,3.22,arm);
   if(across>=0.&&across<.741&&along>=0.&&along<breadth){
     float edge=across+.038*(worn-.5);
     float stop=abs(edge-.238);
     float face=1.-smoothstep(.208,.238,stop);
     float end=abs(fract(along*3./breadth)-.5);
     vec3 lintel=vec3(.294,.281,.239)*(.784+.068*splash+.32*worn);
     lintel+=vec3(.131,.115,.081)*(1.-smoothstep(.006,.022,abs(edge-.372)));
     lintel*=1.-.541*smoothstep(.46,.497,end);
     c=mix(c*(.55+.45*smoothstep(.188,.463,stop)),lintel,face);
   }
   `:''}
   c*=mix(vec3(.94,1.,1.08),vec3(.498,.724,.838),reach);
   c+=vec3(.016,.051,.067)*splash*reach;
   // Roots of the leaning banyan and the mail desk break the skylight.
   vec2 trunk=(world.xz-vec2(6.5,50.))*vec2(.33,.436);
   vec2 desk=(world.xz-vec2(7.3,57.1))*vec2(.61,.72);
   c*=1.-.37*(1.-smoothstep(.22,1.23,min(length(trunk),length(desk))+.22*splash));
 `;
 material.fragmentShader=material.fragmentShader.replace(needle,
  'if(n.y>.71&&world.y<.055'+(well&&!wood?'':'&&tideColour>.5')+'){vec2 p=world.xz-vec2(0.,55.);'+
  wash+'}'+needle);
}
