import {CanvasTexture} from '../../vendor/three.min.js';
import {sightline} from '../tide/glints.js';

// One original painted sheet, shared by the rock cut and both sides of
// the lane. Keep the same value range without a texture, including when
// opening an old save offline or when decoding finishes during a pause.
const pigment={value:null},coverage={value:0},teaClock={value:0};
let requested=false,begin=null;
export function warmTeaPaint(t,reduced=false){
 teaClock.value=reduced?0:t;
 if(!requested&&typeof Image!=='undefined'){
  requested=true;
  const sheet=new Image();
  sheet.decoding='async';
  sheet.onload=()=>{
   const ink=new CanvasTexture(sheet);
   ink.anisotropy=2;
   pigment.value=ink;
  };
  sheet.onerror=()=>{pigment.value=null;};
  sheet.src=new URL('./tea-field.png',import.meta.url).href;
 }
 if(!pigment.value||coverage.value===1)return;
 begin??=t;
 coverage.value=t<begin?1:Math.min(1,(t-begin)*1.91);
}
const palette=`
 uniform sampler2D teaPaint;
 uniform float teaOpacity,teaTime;
 vec3 bedPigment(vec2 point,bool shoots,vec3 fallback){
   if(teaOpacity<=0.)return fallback;
   vec2 scale=shoots?vec2(6.14,3.07):vec2(15.47,7.73);
   vec2 p=point/scale;
   vec2 brush=abs(fract(.5*p+vec2(.146,.343))*2.-1.);
   vec2 uv=vec2(.023,shoots?.526:.026)+vec2(.954,.448)*brush;
   return mix(fallback,texture2D(teaPaint,uv).rgb,teaOpacity);
 }
`;
export function teaPigment(mat){
 mat.uniforms.teaPaint=pigment;mat.uniforms.teaOpacity=coverage;mat.uniforms.teaTime=teaClock;
 if(mat.fragmentShader)mat.fragmentShader=palette+mat.fragmentShader;
}

// Keep foliage a material choice. Tests based on the paint's hue also
// turned the dirty ice under the straw mat into green tea.
const goods=`
  vec3 natural=sqrt(max(paint,vec3(.002)));
  float tool=.623+.18*max(k,.43*u)+.225*h+.164*warm+.051*cold;
  c=natural*tool*(.845+.16*coarse+.103*drybrush)*vec3(.936,.967,.938);
  c+=vec3(.116,.064,.018)*warm+vec3(.022,.041,.051)*cold;
  c+=vec3(.56,.35,.103)*glow;
`;
const foliage=`
  vec2 leaf=vec2(.88*world.x+.48*world.z,.48*world.x-.88*world.z)+vec2(.039*coarse,.719*world.y);
  vec3 natural=sqrt(max(paint,vec3(.002)));
  vec3 ink=bedPigment(leaf,true,natural+.083*(drybrush-.48));
  float moss=grit(world.xz*vec2(.418,.314)+.17*coarse);
  float tall=smoothstep(.055,2.41,world.y);
  float mature=smoothstep(.092,.31,natural.g);
  vec3 tea=mix(ink*vec3(.679,.69,.756),ink*vec3(1.14,.96,.749),moss);
  tea=mix(tea,natural,.331);
  tea=mix(tea,vec3(.094,.146,.113),.218*(1.-tall));
  tea+=vec3(.048,.034,-.004)*moss;
  float edges=.46+.21*max(0.,n.y)+.23*k+.149*drybrush;
  c=tea*(.518+.383*h+.161*tall+.14*warm)*edges*(.43+.624*mature);
`;
// A separate projection up the scarp keeps the rock brushwork from
// compressing to a stripe when the path doubles back against the hill.
const soil=`
  vec2 bank=world.xz-vec2(394.,111.);
  vec2 slant=vec2(dot(bank,vec2(.759,.651)),dot(bank,vec2(-.651,.759)));
  float moss=grit(bank*.342+coarse*.197);
  vec3 drybed=vec3(.375,.274,.178)+.18*(fine-.5);
  vec3 crown=bedPigment(bank*1.473+.109*coarse,false,drybed);
  vec3 slope=bedPigment(vec2(slant.x,1.12*world.y-.17*slant.y)*1.68+.104*drybrush,false,drybed);
  float ridge=smoothstep(.09,3.99,world.y);
  float band=smoothstep(.27,.8,moss+ridge*.28);
  float lightCut=.5+.48*smoothstep(-.56,1.,dot(n,vec3(-.65,.781,.376)));
  vec3 rock=mix(slope,crown,smoothstep(.174,.932,abs(n.y)));
  rock=mix(rock,vec3(.166,.207,.131)*(.43+rock),.26+.47*band);
  rock*=.706+.169*drybrush+.178*coarse+.28*ridge;
  c=rock*lightCut*(.597+.361*h+.113*warm);
  c+=vec3(.029,.036,.041)*(.58+.34*ridge);
`;
const iceBed=`
  vec2 bank=world.xz-vec2(383.1,113.92);
  float along=dot(bank,vec2(.747,.665));
  float across=dot(bank,vec2(.665,-.747));
  float furrow=across-.54*sin(along*.314+.49)+.104*(coarse-.48);
  float pocket=grit(bank*.661+.131*drybrush);
  vec3 dirt=bedPigment(vec2(along,across)*1.159+.097*coarse,false,vec3(.46,.333,.218));
  float damp=smoothstep(.62,2.901,abs(furrow)+.47*pocket);
  float foot=1.-smoothstep(.049,.201,abs(furrow+.65*(pocket-.54)));
  vec3 clay=mix(vec3(.399,.347,.268),min(vec3(.57,.477,.398),dirt),.424);
  clay*=mix(vec3(1.,1.016,1.051),vec3(.47,.671,.774),damp);
  c=clay*(.712+.159*pocket+.129*fine)*(.687+.136*k+.153*h);
  c+=vec3(.066,.081,.076)*foot*(.761+.341*coarse);
`;
const spring=`
  vec2 delta=world.xz-vec2(390.12,130.17);
  float along=.747*delta.x+.665*delta.y;
  float down=-.665*delta.x+.747*delta.y-.67*world.y;
  vec2 plume=vec2(along*3.83+grit(delta*2.13)*.473,down*.984-teaTime*.836);
  float streak=grit(plume+.34*coarse);
  float stream=grit(plume*2.133+vec2(.514,-teaTime*.876));
  float churn=1.-smoothstep(.049,.407,world.y+.081*stream);
  vec3 wake=vec3(.067,.149,.162)+vec3(.123,.137,.104)*(.476*streak+.713*stream);
  float sheen=smoothstep(.547,.88,.684*streak+.371*stream);
  vec3 foam=vec3(.521,.563,.431)*smoothstep(.256,.817,.35*stream+.44*streak+.32*fine);
  c=wake+sheen*vec3(.166,.227,.189)+churn*foam;
  c*=.482+.493*h;
`;
export function teaCoat(mat,area='goods'){
 const ink={goods,foliage,soil,iceBed,spring}[area];
 if(area!=='goods')teaPigment(mat);
 if((area==='foliage'||area==='soil')&&mat.fragmentShader){
  // A low hedge may pass in front of the traveller's boots, but not
  // their hands or shoulders. Reserve the full reveal for tall masonry.
  const shrubCut=sightline.replace('q.w+grain*.862','.703*q.w+grain*.17');
  mat.fragmentShader=mat.fragmentShader.replace(sightline,shrubCut);
 }
 mat.uniforms.printGain={value:0};
 const mark='if(wick.w>.001)';
 if(mat.fragmentShader?.includes(mark))
  mat.fragmentShader=mat.fragmentShader.replace(mark,'{'+ink+'}'+mark);
 return mat;
}

export function teaApproach(root,west){
 const used=new Set(),mark='if(wick.w>.001)';
 root.traverse(p=>{
  if(!p.isMesh||used.has(p.material))return;
  const mat=p.material;used.add(mat);
  mat.uniforms.printGain={value:0};
  if(!mat.fragmentShader?.includes(mark))return;
  teaPigment(mat);
  const edge=west?'smoothstep(352.3,364.27,world.x)':'smoothstep(86.74,96.1,world.z)';
  mat.fragmentShader=mat.fragmentShader.replace(mark,`{
    float routeMix=${edge};
    ${west?'if(world.x>365.643 && world.z>101.493 && world.z<108.046 && world.y>-.019 && abs(n.y)>.843)discard;':''}
    vec3 gritbed=bedPigment(world.xz-vec2(393.,118.)+.23*coarse,false,vec3(.42,.31,.183));
    float count=dot(gritbed,vec3(.36,.53,.11));
    vec3 crest=vec3(.917,.91,.832)*(.141+.451*count);
    crest*=.66+.247*h+.128*coarse;
    vec3 side=vec3(.59,.667,.642)*(.061+.375*count);
    c=mix(c,mix(side,crest,smoothstep(.36,.86,n.y)),routeMix);
   }`+mark);
 });
}
