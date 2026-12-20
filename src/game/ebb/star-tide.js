import {CanvasTexture,LinearFilter} from '../../vendor/three.min.js';
import {islands} from './delta.js';

// World coordinates, cell centres 1/3 m apart. Build once from the bank
// polygons. Each colour in the working surface is a quantity, never
// premultiplied or read back from the displayed view.
// r = distance to land, g = wake of the nearest facing, b = broken silk.
export const extent=[144,-184,174,207];
const res=3,[x0,y0,dx,dy]=extent,w=dx*res,h=dy*res;
const {min,max,floor,ceil,sqrt,round}=Math;
const reach=9;
export function soundingSheet(rooms=Object.values(islands)){
 const data=new Uint8ClampedArray(w*h*4);
 const radius=reach*res;
 let salt=47;
 for(let j=0;j<data.length;j+=4){
  // Separate weave in the surface. A coordinate lookup can now read
  // both distance and thread grain at the same resolution on every device.
  salt=(Math.imul(salt,1664525)+1013904223)>>>0;
  data[j]=data[j+3]=255;
  data[j+1]=128;
  data[j+2]=salt>>>24;
 }
 for(const o of rooms){
  if(o.book!==5)continue;
  let [a,b]=o.edge.at(-1);
  let x=(o.x+a-x0)*res-.5,y=(o.y+b-y0)*res-.5;
  for(const [u,v]of o.edge){
   const x1=(o.x+u-x0)*res-.5,y1=(o.y+v-y0)*res-.5;
   const vx=x1-x,vy=y1-y,inv=1/max(.00001,vx*vx+vy*vy);
   const loX=max(0,ceil(min(x,x1)-radius)),hiX=min(w-1,floor(max(x,x1)+radius));
   const loY=max(0,ceil(min(y,y1)-radius)),hiY=min(h-1,floor(max(y,y1)+radius));
   for(let j=loY;j<=hiY;j++){
    const gy=j-y;
    for(let i=loX;i<=hiX;i++){
     const gx=i-x,t=max(0,min(1,(gx*vx+gy*vy)*inv));
     const qx=gx-t*vx,qy=gy-t*vy;
     const gap=sqrt(qx*qx+qy*qy);
     const d=round(255*gap/radius),idx=(i+j*w)*4;
     if(d>=data[idx])continue;
     data[idx]=d;
     data[idx+1]=128+(.693*qx+.721*qy)*126/max(.746,gap);
    }
   }
   x=x1;y=y1;
  }
 }
 return {w,h,data};
}

export function tideSheet(){
 const {w,h,data}=soundingSheet();
 const sheet=document.createElement('canvas');
 sheet.width=w;sheet.height=h;
 const g=sheet.getContext('2d');
 g.putImageData(new ImageData(data,w,h),0,0);
 const t=new CanvasTexture(sheet);
 t.name='BankDistances';t.flipY=false;t.minFilter=LinearFilter;t.magFilter=LinearFilter;
 t.generateMipmaps=false;
 return t;
}

export const starTide=`
 uniform sampler2D shelf;
 // Let the reed beds, the blue reach of the moon and the warm river
 // cast behind the theatre meet one another *in the world*. A change
 // of room name on a causeway cannot restart the surface pattern.
 float reachOfStars(vec2 v){
   vec2 k=v-vec2(232.,-80.);
   float north=smoothstep(-204.,-180.,v.y);
   float south=1.-smoothstep(-13.,9.,v.y+.086*k.x);
   float west=smoothstep(150.,165.,v.x-37.*smoothstep(-53.,-26.,v.y));
   float east=1.-smoothstep(278.,292.,v.x-24.*smoothstep(-94.,-36.,v.y));
   return north*south*west*east;
 }
 vec3 underStars(vec3 c, vec2 v, float t){
   float part=reachOfStars(v);
   if(part<=0.)return c;
   vec2 uv=(v-vec2(144.,-184.))/vec2(174.,207.);
   // Open water beyond the last bank must not stretch its final row.
   vec3 bank=texture2D(shelf,abs(uv)).rgb;
   if(uv.y<0.)bank.rg=vec2(1.,.5);
   float d=bank.r*9.;
   float deep=smoothstep(.05,6.7,d);
   float silk=bank.b-.5;
   float face=bank.g-.5;
   // The current backs up on shaded faces and fans around points.
   float reverse=sin(v.y*.267+v.x*.082)+.61*cos(v.x*.433+v.y*.224);
   float wind=sin(.238*v.x+v.y*.359-.393*t)+.617*cos(.642*v.y-.137*v.x+.19*t);
   float slack=.334*wind+.246*reverse;
   float wet=clamp(1.-d*.22+.123*reverse,0.,1.);
   vec2 flow=vec2(.836,.549)*v.x+vec2(.549,-.836)*v.y;
   float bend=.152*flow.x+1.631*sin(.251*flow.x-.16*t)+.881*slack;
   float run=flow.y+bend+.274*sin(2.*flow.x-.306*t)+.18*wind;
   float weave=texture2D(shelf,uv*.557+vec2(.148,.319)+vec2(.0037*sin(.156*t),.0031*sin(.19*t))*.427).b;
   float paper=texture2D(shelf,uv*.198+vec2(.357,.165)).b;
   float sheet=sin(run*1.28+.76*paper+.88*slack-.65*t);
   float fine=sin(4.146*run+.87*sin(1.621*v.y)+.417*slack-t+.346*weave);
   float sun=.41+.29*reverse+.179*wind+.481*(paper-.5);
   float cloud=smoothstep(-.07,1.24,sun);
   // Deep indigo south of the reservoir; cooler reed shadows upriver.
   float reeds=1.-smoothstep(-114.,-64.,v.y+1.473*reverse+7.646*sin(.078*v.x));
   vec3 pool=mix(vec3(.042,.071,.134),vec3(.039,.088,.101),reeds);
   vec3 reflection=mix(vec3(.078,.157,.211),vec3(.087,.178,.167),reeds);
   vec3 ink=mix(pool,reflection,cloud*(.876+.063*sheet+.061*weave));
   float ridge=sin(5.31*d+.797*wind+.961*weave-t*.724);
   float wake=(1.-smoothstep(.0,3.57,d))*(.58+.42*ridge);
   vec3 shingle=mix(vec3(.067,.241,.249),vec3(.167,.224,.178),reeds);
   float line=(1.-smoothstep(.071,.237,abs(d-.117-.176*weave-.091*wind)));
   ink=mix(ink,shingle,.654*wet*(.851+.196*ridge)*(.689-.311*face));
   ink*=1.-(.496+.57*face)*(1.-smoothstep(.0,1.77,d));
   ink+=vec3(.031,.057,.067)*(.459*sheet+.194*fine+.493*silk+.335*(weave-.5));
   float bright=smoothstep(.69,1.091,ridge+silk*.34)*wake+line*.461;
   ink+=vec3(.184,.236,.212)*bright*smoothstep(-.03,.686,weave+.289*wind);
   // A broken moving strip of cold sky, subordinate to the actual
   // windows that the reflection pass projects after this material.
   float glint=smoothstep(.851,1.082,fine+.32*silk)*smoothstep(.31,.95,sheet+.186*weave);
   ink+=vec3(.149,.198,.229)*glint*cloud*deep*(.19+.86*paper);
   return mix(c,ink,part);
 }
`;
