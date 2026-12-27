import {scrollBed,scrollSpines,scrollSize,scrollReach,scrollRidge,scrollRoots,passHalfWidth} from './spring-scroll-terrain.js';

const {abs,min,max,round,floor,hypot,exp,sin,cos,PI,imul}=Math;
const sat=v=>max(0,min(1,v));
const cache=new WeakMap();
const page=x=>floor((x+scrollSize/2)/scrollSize);

function randomSequence(seed){
  let v=seed;
  return ()=>{
    v=imul(v^(v>>>16),0x7feb352d);v=imul(v^(v>>>15),0x846ca68b);
    v=(v^(v>>>16))+17|0;return (v>>>0)/4294967296;
  };
}

// The map uses the same metric coordinates and the same unbroken river as
// the walk. Burn in the wet path and the dock only after each is earned.
function paintedWater(x,z,signed,dock){
  const b=z+48;
  let d=-9;
  if(signed&&b<1&&b> -30){
    const dx=x+(.74/1.9)*b+.32*sin(.51*b);
    const elbow=sat((b+12.7)/4)*sat((-b-4.31)/2.73);
    d=min(1.34-abs(dx)+(dx>0?1.51*elbow:0),.5-b,(b+30)*.4);
  }
  if(dock&&abs(b-7)<6){
    const u=x-5.659,v=b-7.174;
    d=max(d,1.12-hypot((u*.4713-v*.88196)*.38,u*.88196+v*.4713));
  }
  return d;
}

// Each painted crag grows out of one solid spine. The baseline and long
// axis show its actual footprint. Fine dry strokes break up the ink wash.
function crag(ctx,x,y,w,h,random){
  ctx.save();ctx.translate(x,y);ctx.scale(w,h);
  const lean=(random()-.5)*.55,fall=.32+random()*.31;
  const line=(side,k)=>side*(.038+.91*k**1.42+.063*sin(k*14+side*1.7)*sin(k*PI))+
    lean*(1-k)+.053*sin(k*6.3);
  const level=k=>-.98+k*.96+.067*sin(k*17.4)*sin(k*PI);
  const ink=ctx.createLinearGradient(0,-1,0,.06);
  ink.addColorStop(0,'#183e42');ink.addColorStop(.46,'#38645d');
  ink.addColorStop(.78,'#648675');ink.addColorStop(1,'#8ca38a00');
  ctx.beginPath();
  for(const side of [-1,1])for(let n=0;n<=22;n++){
    const k=side<0?1-n/22:n/22;
    ctx.lineTo(line(side,k)+random()*.048,level(k)+random()*.037);
  }
  ctx.fillStyle=ink;ctx.fill();
  ctx.clip();
  ctx.beginPath();ctx.moveTo(lean,-1);
  ctx.lineTo(lean-.1,-.72);ctx.lineTo(.15,-fall);ctx.lineTo(-.056,-.412);
  ctx.lineTo(.37,-.2);ctx.lineTo(.603,.03);ctx.lineTo(1.2,.04);ctx.lineTo(1.1,-1);
  ctx.closePath();ctx.fillStyle='#dacc913e';ctx.fill();
  for(let n=0;n<19;n++){
    const side=random()>.44?1:-1,u=random()**.55,lo=random()*.46;
    ctx.beginPath();
    for(let j=0;j<=11;j++){
      const f=lo+j*(.98-lo)/11,k=min(1,f);
      const dx=line(side,k)*u+lean*(1-k)*(1-u)+random()*.045;
      ctx.lineTo(dx,level(k)+.022*random());
    }
    ctx.lineWidth=.011+random()*.024;
    ctx.strokeStyle=side>0?'#f4e6b85b':'#1833385c';ctx.stroke();
  }
  ctx.restore();
}

function ridges(ctx,rows){
  for(const [x,y,size,length,angle,h,seed,gap,foot] of rows.sort((a,b)=>a[1]-b[1])){
    const random=randomSequence(seed);
    const w=size*1.87,peak=size*(h?1.37+.34*h:1.78);
    if(foot){
      // Retain the travelled outline in ink. In particular do not let
      // the distant wash spill across a narrow path to the far side.
      ctx.save();ctx.beginPath();ctx.moveTo(...foot[0]);
      for(let k=1;k<foot.length;k++)ctx.lineTo(...foot[k]);
      ctx.closePath();ctx.fillStyle='#24483fc2';ctx.fill();ctx.clip();
    }
    if(gap){
      // Draw the opened throat in the orientation of the *actual* cut.
      // Clip the ink and its shadow, never cut through the chart's river.
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      ctx.beginPath();
      const reach=length+peak*2+4*size;
      for(const sign of [-1,1]){
        ctx.moveTo(sign*reach,-reach);
        for(let k=-9;k<=9;k++){
          const t=k/9;
          ctx.lineTo(sign*gap*(1+.52*t*t+.046*sin(k*3+sign)),t*reach);
        }
        ctx.lineTo(sign*reach,reach);ctx.closePath();
      }
      ctx.clip();ctx.rotate(-angle);ctx.translate(-x,-y);
    }
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);
    const grad=ctx.createRadialGradient(0,0,0,0,0,1);
    grad.addColorStop(0,'#233f36c2');grad.addColorStop(.56,'#46634e95');
    grad.addColorStop(1,'#37645100');
    ctx.scale(length*.75+size*2.5,size*2.31);
    ctx.fillStyle=grad;ctx.fillRect(-1,-1,2,2);ctx.restore();
    const n=h?max(2,round(length/max(size,1))):1,group=[];
    for(let i=0;i<n;i++){
      const u=n===1?0:(i/(n-1)-.5)*length;
      group.push([x+cos(angle)*u,y+sin(angle)*u+size*.56,w*(.72+.38*random()),peak*(.73+.31*random())]);
    }
    for(const [a,b,c,d] of group.sort((a,b)=>a[1]-b[1])){
      crag(ctx,a,b,c,d,random);
      for(let i=0;i<9;i++){
        ctx.fillStyle=i%3?'#153635b2':'#96824a88';
        const u=(random()-.5)*1.37;
        ctx.beginPath();ctx.ellipse(a+c*u,b-size*(.04+random()*.38),size*(.033+.086*random()),size*.049,0,0,PI*2);ctx.fill();
      }
    }
    if(foot||gap)ctx.restore();
    if(gap){
      ctx.save();ctx.translate(x,y);ctx.rotate(angle);
      const wash=ctx.createLinearGradient(0,-2*size,0,2*size);
      wash.addColorStop(0,'#f5e9c300');
      wash.addColorStop(.48,'#f5e9c3de');
      wash.addColorStop(1,'#f5e9c300');
      ctx.fillStyle=wash;
      ctx.fillRect(-gap,-2*size,2*gap,4*size);
      ctx.restore();
    }
  }
}

export function scrollWashMap(c,panel,f,x,z,sx,sz,dock){
  const prev=cache.get(panel);
  const pass=f.state?.pass,gate=pass?.sides===3?pass:null;
  if(prev&&prev.sx===sx&&prev.sz===sz&&prev.x===x&&prev.z===z&&prev.signed===f.signed&&
    prev.dock===dock&&prev.i===gate?.i&&prev.j===gate?.j&&prev.seed===f.seed)return prev.image;
  const document=c.canvas?.ownerDocument;
  if(!document)return null;
  const pageLayer=document.createElement('canvas'),image=document.createElement('canvas');
  const h=240,w=max(270,min(670,round(h*sx/sz)));
  pageLayer.width=w;pageLayer.height=h;
  const ctx=pageLayer.getContext('2d'),buffer=ctx.createImageData(w,h);
  const m=buffer.data,pages=new Map(),peaks=[];
  const X=x-sx*.5,Z=z-sz*.5,seed=f.seed;
  const scale=3,px=w*scale/sx,py=h*scale/sz;
  let prevRow=new Float32Array(w),lastHeight=0;
  for(let b=0;b<h;b++){
    const v=Z+(b+.5)/h*sz,j=page(v),reach=scrollReach(seed,v);
    let i0,spines;
    for(let a=0;a<w;a++){
      const u=X+(a+.5)/w*sx,i=page(u);
      if(i!==i0){
        const id=i+','+j;
        spines=pages.get(id);
        if(!spines){
          spines=scrollSpines(seed,i,j);pages.set(id,spines);
          const open=gate&&gate.i===i&&gate.j===j?scrollRidge(seed,i,j,spines):null;
          for(const [k,q] of spines.entries()){
            peaks.push([(i*scrollSize+q.x+q.dx*.5-X)*px,(j*scrollSize+q.z+q.dz*.5-Z)*py,
              q.r*py,hypot(q.dx*px,q.dz*py),Math.atan2(q.dz*py,q.dx*px),q.h,
              imul(i,0x19349)^imul(j,0x711f)^imul(k+3,0x39563)^seed,
              k===open?.index?passHalfWidth*hypot(open.ux*px,open.uz*py):0]);
          }
        }
        i0=i;
      }
      const q=scrollBed(seed,u,v,spines,reach);
      const grain=sin(173.3*u+32.13*v)*sin(v*78.32+u);
      const edge=(a/w-.5)**2+(b/h-.5)**2;
      const fibre=sin(.51*u+.144*v+sin(v*.78))+cos(.17*v-.27*u);
      const depth=max(q.depth,paintedWater(u,v,f.signed,dock))+.098*fibre+.071*grain;
      const water=sat(.5+depth*2.44);
      const n=(b*w+a)*4;
      const light=a&&b?max(-18,min(20,(lastHeight+prevRow[a]-q.floor*2)*41)):0;
      prevRow[a]=lastHeight=q.floor;
      const land=light+5*grain+3*fibre-51*edge-46*q.rock-22*q.ink;
      const sea=sin(v*8.64+sin(1.14*u)+v*.7);
      const wave=sea**8*(.56+.44*cos(2.28*u+v))*16;
      const pool=26*exp(-max(0,depth)*.61)+wave+grain*4+fibre*2-19*edge;
      const beach=exp(-abs(depth-.23)*4.18)*.76+exp(-abs(depth+.67)*7.3)*.51;
      const bank=exp(-abs(depth+1.26)*3.54)*(15+grain*12);
      const moss=24*q.rock+9*q.ink+bank;
      m[n]=(226+land-moss)*(1-water)+(23+pool)*water+beach*127;
      m[n+1]=(213+land)*(1-water)+(85+pool)*water+beach*93;
      m[n+2]=(176+land+8*q.ink)*(1-water)+(91+pool*.91)*water+beach*64;
      m[n+3]=255;
    }
  }
  // The new feet can straddle the edge of the map even when their
  // parent saddle lies outside it. Each owner contributes only once.
  for(let i=page(X)-1;i<=page(X+sx)+1;i++)for(let j=page(Z)-1;j<=page(Z+sz)+1;j++){
    for(const r of scrollRoots(seed,i,j)){
      if(r.x1<X||r.z1<Z||r.x0>X+sx||r.z0>Z+sz)continue;
      const dx=r.x+r.dx*.5-X,dz=r.z+r.dz*.5-Z;
      peaks.push([dx*px,dz*py,r.r*py,hypot(r.dx*px,r.dz*py),Math.atan2(r.dz*py,r.dx*px),
        r.h,imul(i,0x19349)^imul(j,0x711f)^imul(9+r.side,0x39563)^seed,0,
        r.outline.map(p=>[(p.x-X)*px,(p.z-Z)*py])]);
    }
  }
  ctx.putImageData(buffer,0,0);
  image.width=w*scale;image.height=h*scale;
  const d=image.getContext('2d');
  d.drawImage(pageLayer,0,0,w*scale,h*scale);
  ridges(d,peaks);
  cache.set(panel,{image,x,z,sx,sz,signed:f.signed,dock,i:gate?.i,j:gate?.j,seed});
  return image;
}
