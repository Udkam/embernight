// Cartoons for the inlaid floor, the edge of a letter and the painted stage.
// Drawn from geometric brush paths, never decoded from external photographs.
// The plate spans 32 world metres. The central nine metres remain quiet.
export const {sin,cos,atan2,sqrt,PI,hypot,abs,floor,pow,min,max}=Math;
export const tau=2*PI;
export const interp=(a,b,f)=>a+(b-a)*f;
export const pair=(a,b,f)=>[interp(a[0],b[0],f),interp(a[1],b[1],f)];
export const at=(x,y,r,a)=>[x+r*cos(a),y+r*sin(a)];
export const arc=(x,y,r,a,b,n=28)=>Array.from({length:n+1},(_,i)=>at(x,y,r,interp(a,b,i/n)));
export const bez=(a,b,c,d,n=24)=>Array.from({length:n+1},(_,i)=>{
  const t=i/n,r=1-t;
  return a.map((v,k)=>v*r*r*r+3*b[k]*r*r*t+3*c[k]*r*t*t+d[k]*t*t*t);
});
export function brush(ctx,salt){
  let next=salt>>>0;const rand=()=>((next=Math.imul(1664525,next)+1013904223>>>0)/4294967296);
  const diff=()=>rand()*2-1;
  const range=(a,b)=>interp(a,b,rand());
  function line(points,color,w=1,closed=false){
    if(points.length<2||w<=0)return;
    ctx.beginPath();ctx.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)ctx.lineTo(...points[i]);
    if(closed)ctx.closePath();ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
  }
  function fill(pts,c){
    ctx.beginPath();ctx.moveTo(...pts[0]);
    for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);
    ctx.closePath();ctx.fillStyle=c;ctx.fill();
  }
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
  function oval(x,y,rx,ry,c,angle=0){
    ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,tau);
    ctx.fillStyle=c;ctx.fill();
  }
  function round(x,y,r,w,c,a=0,b=tau){
    ctx.beginPath();ctx.arc(x,y,r,a,b);
    ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();
  }
  function grad(x,y,a,b,colors){
    const g=ctx.createLinearGradient(x,y,a,b);
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));
    return g;
  }
  function spot(x,y,r,c){
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    c.forEach((v,i)=>g.addColorStop(i/(c.length-1),v));
    return g;
  }
  function group(x,y,a,k,f,m=k){
    ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(k,m);f();ctx.restore();
  }
  function alpha(v,f){ctx.save();ctx.globalAlpha*=v;f();ctx.restore();}
  function strokes(points,w,c,fuzzy=.11){
    const a=[],b=[];
    for(let i=0;i<points.length;i++){
      const prev=points[max(0,i-1)],end=points[min(points.length-1,i+1)];
      const bearing=atan2(end[1]-prev[1],end[0]-prev[0])+PI/2,p=points[i];
      const width=typeof w==='function'?max(.08,w(i/(points.length-1))):w*(.021+pow(max(0,sin(i*PI/(points.length-1))),.62));
      a.push(at(...p,width*(.5+diff()*fuzzy),bearing));b.push(at(...p,-width*(.5+diff()*fuzzy),bearing));
    }
    fill([...a,...b.reverse()],c);
  }
  function bracket(x,y,h,w,k,color){
    group(x,y,0,k,()=>{
      for(const side of [-1,1])group(0,0,0,side,()=>{
        line([[0,0],[w,0],[w,h],[w*.33,h],[w*.33,h*.42],[w*.662,h*.42]],color,2.2);
      },1);
    });
  }
  ctx.lineCap='round';ctx.lineJoin='round';
  return {c:ctx,rand,diff,range,line,fill,rect,oval,round,grad,spot,group,alpha,strokes,bracket};
}
export function moth(b,x,y,angle,scale,petal,ink,lit){
  const {group,fill,line,oval,round}=b;
  group(x,y,angle,scale,()=>{
    for(const side of [-1,1])group(0,0,0,side,()=>{
      const wing=bez([1,-4],[7,-23],[31,-19],[31,-22]).concat(bez([31,-22],[28,-4],[22,-2],[9,2]),bez([9,2],[26,9],[18,17],[12,19]),bez([12,19],[8,18],[9,10],[1,4]));
      fill(wing,petal);line(wing,ink,1.5,true);
      line(bez([1,-3],[11,-9],[15,-9],[28,-19]),ink,1);
      line([[0,1],[9,2],[15,12]],ink,1);
      oval(16,-8,4.5,2.2,ink,-.55);round(13,9,2,.74,lit);
      oval(17,-9,1.4,.9,lit,-.44);line([[0,-5],[3,-13],[7,-16]],ink,.91);
    },1);
    oval(0,1,1.93,9,ink);
  });
}
export function pine(b,x,y,angle,scale,col,dry,glints=false){
  const {group,rand,diff,range,line,oval,strokes}=b;
  group(x,y,angle,scale,()=>{
    const trunk=bez([0,0],[31,-53],[-19,-87],[17,-146]);
    strokes(trunk,t=>9*(1-t)+.917,col,.16);
    line(trunk.map(([x,y])=>[x+1.5,y]),dry,.776);
    for(let j=0;j<9;j++){
      const p=trunk[(j*2)+6],side=j%2?-1:1;
      const size=(9-j)/10*.6+.461,q=[p[0]+side*(59+diff()*14)*size,p[1]-(9+rand()*21)*size];
      const limb=bez(p,[p[0]+8*side,p[1]-18],[q[0]-17*side,q[1]+11],q,11);
      strokes(limb,t=>(1.08-t)*3.76,col);
      for(let k=0;k<4;k++){
        const a=limb[5+2*k],z=[a[0]+10*side,a[1]-range(2.4,14.71)];
        line([a,z],col,.99);
        oval(z[0],z[1],range(8,15)*size,range(2.3,5.76)*size,col,-.21*side);
        for(let n=0;n<9;n++){
          const u=range(-3.11,.081);
          line([z,at(...z,range(5,14)*size,u)],col,range(.681,1.39));
        }
        if(glints)oval(z[0]-2,z[1]-4,7*size,1.8*size,dry,-.14*side);
      }
    }
  });
}
export function gable(b,x,y,k,dark,roof,light){
  const {rect,strokes,group,fill,line,oval}=b;
  group(x,y,0,k,()=>{
    rect(-62,-3,124,4,dark);
    for(const j of [-48,-18,18,48])rect(j-1.92,-30,3.84,30,dark);
    rect(-43,-25,86,20,light);
    for(let j=-42;j<45;j+=5)rect(j,-25,1.22,20,dark);
    rect(-46,-18,93,1.13,dark);
    const cap=bez([-73,-41],[-44,-29],[-32,-54],[0,-57]).concat(bez([0,-57],[31,-54],[43,-29],[73,-41]));
    const lip=bez([73,-41],[56,-18],[-54,-18],[-73,-41]);
    fill([...cap,...lip],roof);strokes(lip,3.194,dark);strokes(cap,2.169,dark);
    for(const j of [-1,1]){
      line([[j*14,-53],[j*48,-32]],dark,1.4);
      line([[j*58,-34],[j*58,-17]],dark,1.432);oval(j*58,-16,3.11,4.61,light);
    }
    oval(0,-59,1.4,4,dark);
  });
}
