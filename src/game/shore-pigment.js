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
export function quayWash(material,wood){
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
   c*=mix(vec3(.94,1.,1.08),vec3(.498,.724,.838),reach);
   c+=vec3(.016,.051,.067)*splash*reach;
   // Roots of the leaning banyan and the mail desk break the skylight.
   vec2 trunk=(world.xz-vec2(6.5,50.))*vec2(.33,.436);
   vec2 desk=(world.xz-vec2(7.3,57.1))*vec2(.61,.72);
   c*=1.-.37*(1.-smoothstep(.22,1.23,min(length(trunk),length(desk))+.22*splash));
 `;
 material.fragmentShader=material.fragmentShader.replace(needle,
  'if(n.y>.71&&world.y<.055&&tideColour>.5){vec2 p=world.xz-vec2(0.,55.);'+
  wash+'}'+needle);
}
