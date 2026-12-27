import {cos,sin,TAU,PI,clamp} from '../land.js';
import {farMoves} from './rimcast.js';
import {orchardBloom,orchardSap,petalProfile} from './aurora-bloom.js';
import {strokePadding} from './strokes.js';

const {max,min}=Math;

// Colour travels towards the tip on the same clock as the 3D sprout.
// Leave the pool visible through the wash, especially under the red rush.
function petalWash(c,base,tip,u,level){
  const dye=['#d3253d4b','#ec392d57','#ef402c65'][level];
  if(!c?.createLinearGradient)return dye;
  const g=c.createLinearGradient(...base,...tip);
  g.addColorStop(0,['#ae12354b','#c717385e','#d718426c'][level]);
  g.addColorStop(max(0,u-.21),dye);
  g.addColorStop(u,['#ff884246','#ff84466c','#ff914681'][level]);
  g.addColorStop(min(1,u+.14),dye);
  g.addColorStop(1,['#f959425a','#ff68406d','#fe704176'][level]);
  return g;
}

// A continuous stroke occupies the outer contact boundary. Pale veins
// converge at the advancing tip, only inside the real damage silhouette.
export function springPetals({c,shape,circle},z,path,p,t,ready,grounded=false){
  if(z.hit||!orchardBloom(z))return;
  const pad=strokePadding(p),radius=max(0,z.hole-pad);
  const pol=(a,r)=>path(cos(a)*r,sin(a)*r);
  const sap=orchardSap(z,t),front=(sap-radius)/(z.r+pad-radius);
  const level=ready?2:z.wind-z.t<=.361?1:0;
  const pulse=ready?1-clamp((z.t-z.wind)/.216):0;
  const line=1.75+.42*level+.88*pulse;
  const paper=['#fa9279','#ffc88a','#fff0bb'][level];
  c.save();
  c.lineJoin='round';
  c.globalAlpha=max(.89,c.globalAlpha);
  for(let i=0;i<z.lobes;i++){
    const a=i*TAU/z.lobes,q=petalProfile(z,i,pad);
    if(q.length<3)continue;
    const edge=q.map(v=>pol(v.a,v.r)),base=pol(a,radius),tip=pol(a,z.r+pad);
    const back=q.map(v=>pol(v.a,radius)).reverse();
    shape([...edge,...back],grounded?null:petalWash(c,base,tip,front,level),null);
    c.save();c.clip();
    shape(edge,null,'#a610333f',22+8*pulse,false);
    shape(edge,null,'#ff604760',10+7*pulse,false);
    shape(edge,null,'#561930d9',line*2+2.13,false);
    shape(edge,null,paper,line*2,false);
    if(grounded){c.restore();continue;}
    // Each lobe has one off-centre rib. The two thinner forks never
    // close on each other or imply a second dodging lane.
    const bend=(i%2===0?1:-1)*(.073+.022*sin(2.8*i));
    const rib=(v,offset=0)=>pol(a+bend*sin(v*PI)+offset,radius+(sap-radius)*v);
    const spine=Array.from({length:19},(_,j)=>rib(j/18));
    shape(spine,null,'#fe774142',4.8+2*pulse,false);
    shape(spine,null,ready?'#ffe8bead':'#ffd4a996',1.18+.35*level,false);
    for(const side of [-1,1]){
      const at=side<0?.28:.44;
      const twig=Array.from({length:9},(_,j)=>{
        const t=j/8;
        return rib(at+t*.358,side*(.123+.021*cos(i))*sin(1.78*t));
      });
      shape(twig,null,ready?'#ffefbe84':'#ffc08579',1.19,false);
    }
    if(!ready)circle(...spine[18],2.7+front*1.4,'#ffefbd','#9e3828',1.24);
    c.restore();
  }
  if(radius>1){
    const ring=Array.from({length:72},(_,i)=>pol(i*TAU/72,radius));
    shape(ring,null,'#272333be',3.66);
    shape(ring,null,'#ffe6b9d0',1.72);
  }
  c.restore();
}

// The combat controller clips this lunge against the banks at lock.
// Before lock, its endpoint is provisional and must not be painted.
// A blade-shaped direction cue lies inside the swept player-centre
// contact corridor. It disappears on release, even on a short charge.
export function springRush(s){
  if(!s.spring||s.id!=='Aurora'||s.death||s.cut||!s.fight||s.fight.waiting)return null;
  const a=s.enemies.find(e=>e.model==='Orchardist'&&e.hp>0)?.attack;
  if(a?.id!=='gild'||!a.red||!a.locked||a.stage!=='wind'||a.contact||!(a.reach>.08))return null;
  return a;
}

// A long rail can end behind the eye. W varies linearly along the world
// segment, whereas the clamped screen endpoint would change its bearing.
const near=.076;
function rushPath(points,project){
  if(!points.some(p=>p.w<near))return points;
  const visible=[];
  // A rail has no closing edge. Filled arrowheads and the fallback wash do.
  let a=points.length===2?points[0]:points[points.length-1];
  for(const b of points){
    if((a.w<near)!==(b.w<near)){
      const t=(near-a.w)/(b.w-a.w),p=a.world,q=b.world;
      visible.push(project({x:p.x+(q.x-p.x)*t,y:p.y+(q.y-p.y)*t}));
    }
    if(b.w>=near)visible.push(b);
    a=b;
  }
  return visible;
}

export function paintSpringRush({shape},a,project,p,reduced,grounded=false){
  const reach=a.reach,w=farMoves.gild.width+p.r*.891;
  const u=clamp(1-a.left/a.lock),hot=a.left<=.175;
  const co=cos(a.a),si=sin(a.a);
  const pt=(x,y)=>{
    const world={x:a.origin.x+co*x-si*y,y:a.origin.y+si*x+co*y};
    const pixel=project(world);
    if(pixel.w!==undefined)pixel.world=world;
    return pixel;
  };
  const sides=[-w,w].map(y=>[pt(0,y),pt(reach,y)]);
  if(!grounded)shape(rushPath([...sides[0],sides[1][1],sides[1][0]],project),hot?'#a5052253':'#a505223e',null);
  for(const side of sides){
    const edge=rushPath(side,project);
    if(!edge.length)continue;
    shape(edge,null,'#420c24e3',4.7,false);
    shape(edge,null,hot?'#ffede1':'#ff9075',2.01,false);
  }
  // Keep a recognisable lance point when the end is outside the screen.
  const n=max(1,Math.ceil(reach/4.24));
  for(let i=0;i<n;i++){
    const len=reach/n;
    const at=len*(i+(reduced?.82:.57+.37*u));
    const half=min(w*.35,len*.38),span=min(1.19,len*.45),back=at-span;
    const point=[pt(back,-half),pt(at-span*.39,-half*.44),pt(at,0),
      pt(at-span*.39,half*.44),pt(back,half),pt(back+span*.34,0)];
    shape(rushPath(point,project),hot?'#ffe2ba':'#ff7951','#7e1831',1.48);
    shape(rushPath([pt(back-span*.19,0),point[2]],project),null,hot?'#fff8d9':'#ffe2ba',1.72,false);
  }
}
