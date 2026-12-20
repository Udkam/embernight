import {Group} from '../../vendor/three.min.js';
import {contourSkin} from '../terrain-skin.js';
import {gradeProfile} from './graded-path.js';
import {stain,carpentry,frame} from './festival-joinery.js';
import {reedFan} from './reed-margin.js';
import {sedgeApron} from './slough-water.js';
import {shipway} from './shipyard-earth.js';

const {sin,cos,min,max,hypot,abs}=Math;
const sat=x=>min(1,max(0,x));
const fm=n=>(sin(n*1932.6)+1)*.5;

// The carriers laid the bundles across the path and bound them lengthwise.
// A taper comes apart in the water. The middle is pressed smooth by feet.
function splitRushes(face,loc){
 const at=(x,u,h)=>{
   const bend=.5*(x-287.4+hypot(x-287.4,1.31));
   const z=178.2-(x-287.4)*.2845-.443*bend+.17*sin((x-282.31)*.72);
   const fray=.23*cos(1.363*x)+.13*sin(2.346*x+u);
   const boom=.28+.44*(1+(x-287.4)/hypot(x-287.4,1.31))*.5;
   const scale=sat((x-277.89)*.58)*sat((293.07-x)*.49);
   const along=u*(1.36+.18*scale+.093*cos(x*1.43)+.11*fray);
   const dx=boom*along/hypot(boom,1),dy=along/hypot(boom,1);
   const g=(1-sat((x-277.46)*.77)*sat((293.44-x)*.92));
   return loc(x+dx,z+dy,h+.014*scale-.074*g);
 };
 const selvedge=(u,x)=>u*(.78+.053*cos(x*.93+.41*u));
 const count=67;
 for(let i=0;i<count;i++){
   const x=278.19+.216*i,y=x+.219,l=-1+.15*fm(i),r=.84+.18*fm(i+32);
   const seam=(v,u,h)=>at(v+.053*sin(3.91*u+i*.19),u,h);
   for(const k of [-1,0]){
    const left=k===-1?l:0,right=k===-1?0:r;
    face([seam(x,left,.007),seam(y,left,.007),seam(y,right,.006),seam(x,right,.006)],'52482f');
    // Keep the halves in phase even on a bend.
    const pale=fm(i*4),soaked=x<280.92||x>290.1;
    const pattern=soaked?['584e36','6a5938','58543c']:['7f613b','85633a','99754a'];
    const color=pattern[(i+2)%3],frayed=x<281||x>290.11||pale<.16;
    const ll=k===-1?left-(frayed?.14*fm(i+1):.012):0,rr=k<0?0:right+(frayed?.19*fm(i+7):.019);
    const xa=x+.012,xb=x+.113+.074*pale;
    const bands=[ll,(ll+rr)*.47,rr];
    for(let n=0;n<2;n++){
     const p=bands[n],q=bands[n+1],t=.026+.008*fm(i+n);
     face([seam(xa,p,t),seam(xb,p,t),seam(xb-.006,q,t),seam(xa-.012,q,t)],color,0,.73+.237*fm(i*6+n));
    }
    if(frayed)for(let j=0;j<2;j++){
     const side=k<0?-1:1,t=side<0?ll:rr;
     const X=x+.042+j*.056,outer=t+side*(.133+.325*fm(i+j));
     face([seam(X-.027,t*.84,.034),seam(X+.031,t*.84,.033),
       seam(X+.3*(fm(i*13+j)-.5),outer,.002)],soaked?'685533':'98754c');
    }
   }
   for(const d of [-1,1]){
     const u=selvedge(d,x),v=selvedge(d,y);
     const lip=(x,u,a,h)=>at(x,u+d*a,h);
     face([lip(x,u,-.043,.041),lip(y,v,-.043,.041),lip(y,v,.041,.041),lip(x,u,.041,.041)],'4d392a');
     face([lip(x,u,-.021,.049),lip(y,v,-.015,.049),lip(y,v,.011,.049),lip(x,u,.019,.049)],i%6===3?'766240':'b79862');
     if(i%5===2)face([lip(x,u,-.063,.057),lip(x+.091,u,-.063,.057),lip(y,v,.066,.055),lip(y-.119,v,.066,.055)],'9c7d4d');
   }
 }
}

// Follow the very same rounded shoulders as the foot survey (including
// the inside of a bend) rather than drawing overlapping straight planks.
export function outerSkin(bank,bed,hem){
 const reed=bank.kind==='sedge beach',sample=(x,y)=>gradeProfile(bank,x,y);
 const [l,r,n,s]=bank.bounds,bounds=[l-4.7,r+4.7,n-4.7,s+4.7];
 const fade=(x,y)=>reed?sat((x-277.84)*.72)*sat((293.2-x)*.65):
    sat((y+85.98)*.71)*sat((-67.1-y)*.64);
 const wet=stain(reed?'324037':'2e2f3b');
 contourSkin(bed,{bounds,pitch:.215,drop:.14,footer:wet,
   sample(x,y){const p=sample(x,y);return {...p,floor:p.floor+.041*fade(x,y)-.028*(1-fade(x,y))};},
   paint(points){
     const {x,y,edge}=points[0],scar=sin(x*.83+y*2.94)+.44*cos(x*2.41-y*1.13);
     return {colour:stain(reed?edge<.36?'77714d':scar>.81?'937755':'967d57':
       edge<.48?'484455':scar>.64?'726777':scar<-.63?'585467':'615c6e'),
       shade:.878+.089*cos(x*7.16-y*1.93)+.061*sin(x*19.46+y*3.56)};
   }
 });
 contourSkin(hem,{bounds,pitch:.296,drop:1.03,footer:wet,
   sample(x,y){
     const p=sample(x,y),z=max(-p.edge,0),m=fade(x,y);
     const span=(2.15+.76*cos(.83*x+.35*y)+.72*sin(.56*x-.49*y))*m;
     const lip=sat(z/.451)*sat((span-z)*.714);
     const strata=reed?0:lip*m*(.628+.291*sin(.64*x+1.048*y)+.13*sin(x*1.87+y*3.38));
     return {edge:p.edge+span,floor:p.floor-.086-.415*z-.14*z*z+.082*z*cos(x*.92+y*1.66)-.18*(1-m)+strata};
   },paint(a){
     const {x,y,floor:h}=a[0];
     const side=sin(x*2.16+.67*y)+cos(x*1.22+.831*y);
     return {colour:stain(h<-.69?'303a3d':reed?side>.6?'65613e':'5e5437':side>.74?'4b4655':'3b393f'),
       shade:.85+.078*side};
   }
 });
 const {face}=carpentry(hem);
 const loc=(x,y,c=0)=>[x,sample(x,y).floor+c,y];
 if(reed)splitRushes(face,loc);
 for(let i=1;i<bank.points.length;i++){
   const a=bank.points[i-1],z=bank.points[i],dx=z[0]-a[0],dy=z[1]-a[1],len=hypot(dx,dy);
   const steps=Math.ceil(len/(reed?.31:.635));
   for(let j=0;j<steps;j++){
    const t=(j+.5)/steps,x=a[0]+dx*t,y=a[1]+dy*t,m=fade(x,y);
    if(m<.48)continue;
    const k=31*i+j;
    const at=(u,v,c)=>loc(x+(v*dx-u*dy)/len,y+(v*dy+u*dx)/len,c);
    if(!reed&&fm(k*9)>=.316){
     const l=-1.86+.62*fm(k*7),r=l+2.61+1.051*fm(k*9);
     const step=.24,off=fm(k)*step*.38,slip=(fm(k*5)-.5)*.113;
     const point=(a,b,h)=>at(a+slip,b+off+a*.112,h*m);
     const lip=.037;
     const P=point(l,-step,lip),Q=point(r,-step*.92,lip);
     face([P,Q,point(r-.041,step,.012),point(l+.073,step*.89,.011)],
       '807281',0,.78+.192*fm(k));
     face([P,Q,point(r,-step,-.02),point(l,-step,-.018)],'463c49');
    }
    if(!reed)continue;
    for(const side of [-1,1]){
     // Tangents at the wider shoulder can cut another part of the road.
     // Find its *outermost* boundary before adding anything that rises.
     let u=a[3]+(z[3]-a[3])*t;
     const edge=v=>{const [x,,y]=at(v*side,0);return sample(x,y).edge;};
     for(let i=0;i<28&&edge(u)>-.435;i++)u+=.21;
     const [xx,h,yy]=at((u+.113)*side,0,-.103);
     if(fade(xx,yy)<.29||edge(u)>-.12)continue;
     const shade=y<179.5||side>0;
     const outward=frame(xx,h,yy,Math.atan2(dx*side,-dy*side));
     const brush=(u,v,d)=>outward(.53*u+.136*v,v,.73*d);
     if(sin(k*.366+side)>.056||j%5===0)reedFan(hem,brush,(.53+fm(k)*1.13)*(shade?1:.47),k,fm(k+3)>.31);
    }
   }
 }
}

export function mountOuterBank(way,batch,light){
 const yard=shipway(way,batch,light);
 if(yard)return yard;
 const group=new Group(),bed=batch(),hem=batch(),mat=light.material(),bedMat=light.material();
 group.name=way.slug;
 if(mat.uniforms)mat.uniforms.printGain={value:0};
 if(bedMat.fragmentShader){
   bedMat.uniforms.printGain={value:0};
   const over=way.slug==='ReedTowpath'?`
    {
     float dark=1.-smoothstep(278.2,284.,world.x+1.8*scuff);
     vec3 ochre=mix(c*vec3(.944,.778,.663),vec3(.144,.238,.21)*(.83+.47*scuff),dark);
     c=ochre*(.79+.25*h);
    }
   `:`
    {
      float band=grit(vec2(world.x,world.z+.53*world.x)*vec2(.361,2.11));
      c=c*vec3(.718,.627,.831)*(.72+.273*band)+vec3(.021,.013,.02);
    }
   `;
   const finish=over+(way.slug==='ReedTowpath'?sedgeApron:'');
   bedMat.fragmentShader=bedMat.fragmentShader.replace('if(wick.w>.001)',finish+'if(wick.w>.001)');
   if(way.slug!=='ReedTowpath')mat.fragmentShader=bedMat.fragmentShader;
 }
 outerSkin(way.bank,bed,hem);
 group.add(bed.bake(bedMat),hem.bake(mat));
 return group;
}
