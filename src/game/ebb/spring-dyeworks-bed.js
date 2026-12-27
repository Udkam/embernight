import {Vector2,Vector4} from '../../vendor/three.min.js';
import {looms,linePoint} from './spring-dyeworks-silk.js';

// Map a patch of transmitted light back onto its hanging cloth. This is
// evaluated on the walkable mesh, even on the curving lip. No coplanar
// overlays to shimmer or cast a second opaque shadow over the player.
const print=`
 uniform vec2 dyeOrigin;
 uniform vec4 dyeBars[3],dyeEnds[3];
 vec3 dyeShade(vec3 col,vec2 at,float ripple){
  for(int i=0;i<3;i++){
   vec4 bar=dyeBars[i],end=dyeEnds[i];
   vec2 side=bar.zw;
   vec2 ray=i==2?vec2(-1.41,-.46):vec2(.37,1.22);
   vec2 d=at-bar.xy;
   float area=side.x*ray.y-side.y*ray.x;
   float a=(d.x*ray.y-d.y*ray.x)/area;
   float k=(side.x*d.y-side.y*d.x)/area;
   float top=mix(end.x,end.y,a)-1.46*a*(1.-a);
   float hem=mix(end.z,end.w,a)+(.59+.17*sin(9.*a))*sin(3.14159*a);
   float b=(top-k)/max(.4,top-hem);
   a-=.091*b*b+.026*ripple;
   float spread=smoothstep(-.044,.105,min(min(a,1.-a),min(b,1.-b))+.031*ripple);
   float cutout=smoothstep(.037,.152,abs(abs(a-.5)*.61+abs(b-.48)*.72-.19));
   vec3 ink=i==2?vec3(.109,.017,.006):vec3(.006,.029,.073);
   col=mix(col,col*.43+ink,spread*(.34+.36*cutout));
  }
  return col;
 }
 // Seen through an opaque, centimetre-deep wash. The glint travels on
 // the backs of the fry. They disappear into silt as a foot approaches.
 vec3 dyeShoal(vec3 col,vec2 pt,float ripple){
  float a=.34*time+.38*sin(time*.43);
  vec2 head=vec2(4.08*cos(a),1.82*sin(a)+.36*sin(2.*a)-.54);
  vec2 trail=pt-head;
  if(dot(trail,trail)>5.62)return col;
  vec2 dir=normalize(vec2(-4.08*sin(a),1.82*cos(a)+.72*cos(2.*a)));
  vec2 shoal=vec2(dot(trail,dir),dot(trail,vec2(-dir.y,dir.x)));
  for(int i=0;i<3;i++){
   float j=float(i);
   vec2 p=shoal+vec2(.681*j,i==2?-.34:.39*j);
   p.x+=.136*sin(j*3.41+1.54*time);
   p.y+=.129*sin(j+.82*time)+.013*ripple;
   p*=1.+.16*j;
   float wag=sin(time*6.73+p.x*8.+j*1.68);
   p.y+=wag*(.016+.108*smoothstep(.07,.45,-p.x));
   float body=length((p-vec2(.02,0.))*vec2(3.32,11.86));
   float tail=abs(p.x+.357)*.61+abs(p.y+.017*wag);
   float shape=max(1.-smoothstep(.67,1.21,body),1.-smoothstep(.043,.111,tail));
   vec3 scale=mix(vec3(.066,.163,.185),vec3(.789,.696,.436),
      (1.-smoothstep(.004,.05,abs(p.y+.032)))*smoothstep(-.12,.096,p.x));
   col=mix(col,scale,.68*shape);
  }
  return col;
 }
`;

// Capillary deposits run inwards from two separate dye baths. Keep the
// middle unsaturated and continuous. A third ochre shoal cuts across only
// the near lip. Offset the salt lines in metres, never in screen space.
const flats=`
 if(n.y>.12){
  vec2 flatPt=world.xz-dyeOrigin;
  // contourSkin seats the ground 12 mm below the survey at bridge overlaps.
  float bedY=world.y+.012;
  float tooth=grit(flatPt*.74+.22*coarse)-.5;
  float bleed=grit(flatPt*vec2(.19,.42)+.32*tooth)-.5;
  float shoreY=bedY+.024*tooth+.039*bleed;
  float lowTide=1.-smoothstep(-.407,-.313,shoreY);
  float damp=smoothstep(.19,.44,-bedY);
  float ripple=sin(1.72*flatPt.x+11.3*flatPt.y+.84*sin(time*.82+flatPt.x)+9.7*bleed+3.8*tooth);
  vec2 q=flatPt+vec2(.53*tooth+1.97*bleed,.46*tooth+1.18*bleed+.078*scuff);
  q+=vec2(.43*cos(.52*q.y-.35*q.x),.39*sin(.83*q.x-.37*q.y));
  float indigo=length(vec2(.32*(q.x+7.4)+.29*q.y,.246*(q.y+5.5)-.078*q.x));
  float vermilion=length(vec2(.222*(q.x-12.9)+.24*q.y,.293*(q.y-1.9)-.115*(q.x-12.9)));
  float silt=length(vec2(.126*(q.x+4.2),.488*(q.y-8.54)+.073*(q.x+3.1)));
  float lapis=1.-smoothstep(.38,2.26,indigo);
  float redDye=1.-smoothstep(.31,2.18,vermilion);
  float ochre=1.-smoothstep(.44,1.67,silt);
  vec3 wetSand=mix(vec3(.154,.324,.368),vec3(.427,.56,.509),clamp(.47+.87*bleed+.28*tooth,0.,1.));
  wetSand=mix(wetSand,vec3(.206,.526,.559),smoothstep(.14,.97,lapis));
  wetSand=mix(wetSand,vec3(.083,.206,.395),lapis);
  wetSand=mix(wetSand,vec3(.804,.49,.302),redDye*.74);
  wetSand=mix(wetSand,vec3(.546,.157,.119),redDye*redDye);
  wetSand=mix(wetSand,vec3(.76,.59,.325),ochre*.82);
  float front=min(indigo,min(vermilion,silt));
  float line=abs(fract(3.54*front+.14*tooth)-.5);
  float stripe=(1.-smoothstep(.018,.083+fwidth(front),line))*(1.-smoothstep(.94,1.86,front));
  float crust=smoothstep(.33,.87,scuff+tooth*.65)*stripe;
  vec3 shore=mix(vec3(.358,.276,.223),vec3(.727,.623,.471),.44+.59*tooth+.21*fine);
  vec3 groundDye=mix(shore,wetSand,.49*damp+.51*lowTide);
  float salt=1.-smoothstep(.003,.028,abs(shoreY+.36));
  groundDye+=vec3(.218,.197,.149)*(.76*salt+crust)*(.39+.61*coarse);
  float shoal=abs(q.y-.34*q.x+1.34*sin(.47*q.x+bleed)+1.88);
  float channel=(1.-smoothstep(.01,1.54,shoal))*smoothstep(.33,2.6,front);
  groundDye=mix(groundDye,vec3(.167,.308,.312),.52*channel*lowTide);
  groundDye+=vec3(.061,.076,.073)*(fine-.41+.63*tooth);
  vec3 viewDye=normalize(cameraPosition-world);
  float reflection=pow(max(0.,1.-viewDye.y),2.);
  float fragments=grit(flatPt*vec2(1.08,4.16)+.49*bleed+time*.042);
  float flashDye=smoothstep(.83,.994,ripple)*smoothstep(.53,.94,fragments+.32*bleed);
  groundDye+=vec3(.198,.233,.261)*lowTide*(.47*reflection+.64*flashDye);
  groundDye=dyeShade(groundDye,flatPt,ripple);
  if(lowTide>.81){
   float flight=smoothstep(.76,2.23,length(world.xz-lantern));
   groundDye=mix(groundDye,dyeShoal(groundDye,flatPt,ripple),flight);
  }
  groundDye*=vec3(.719,.779,.859)+vec3(.361,.308,.215)*k*(.27+.73*h);
  groundDye*=.722+.278*h;
  float up=smoothstep(.35,.97,n.y);
  float mouth=smoothstep(.046,.287,-bedY);
  c=mix(c*mix(.722,1.,mouth),groundDye,up*(.138+.488*mouth+.343*damp));
 }
`;

export function fieldSurface(material,field){
 if(field.id!=='DyeFlat'||material.uniforms.dyeOrigin)return material;
 const [x,z]=field.center,bars=[],ends=[];
 for(const loom of looms)for(const p of loom.panels){
  const a=linePoint(loom,p,0),b=linePoint(loom,p,1);
  bars.push(new Vector4(a[0]-x,a[2]-z,b[0]-a[0],b[2]-a[2]));
  ends.push(new Vector4(a[1]+.46,b[1]+.46,p.bottom[0]+.46,p.bottom[1]+.46));
 }
 Object.assign(material.uniforms,{printGain:{value:0},dyeOrigin:{value:new Vector2(x,z)},
  dyeBars:{value:bars},dyeEnds:{value:ends}});
 material.fragmentShader=material.fragmentShader.replace('void main(){',print+'\nvoid main(){')
  .replace('if(wick.w>.001)',flats+'\n    if(wick.w>.001)');
 material.needsUpdate=true;
 return material;
}
