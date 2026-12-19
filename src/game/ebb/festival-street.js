import {gradeProfile} from './graded-path.js';
import {carpentry,interp,stain} from './festival-joinery.js';

const {hypot,min,max,floor,sin,cos}=Math;
// Walk along one *real* branch. Its drawn width follows the rounded
// shoreline, not the distance to the nearest tile or a rectangular decal.
export function streetRibs(o,points,spacing=.47){
  let d=0;
  const spans=points.slice(1).map((b,i)=>{
    const a=points[i],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy);
    return {a,b,dx:dx/l,dy:dy/l,l,end:d+=l};
  });
  const rows=[];
  const position=s=>{
    const run=min(d,max(0,s));
    const {a,b,l,end}=spans.find(q=>q.end>=run)||spans.at(-1);
    return interp(a,b,1-(end-run)/l);
  };
  for(let j=0,n=Math.ceil(d/spacing);j<=n;j++){
    const run=d*j/n;
    // The old section normal changed instantly at a knot. One tread
    // would double back on the next and seem to hang over the water.
    const [x,z,,w]=position(run);
    const [ax,ay]=position(run-1.55),[bx,by]=position(run+1.55);
    const l=hypot(bx-ax,by-ay),dx=(bx-ax)/l,dy=(by-ay)/l;
    const point=(u,v=0)=>[x-dy*u+dx*v,z+dx*u+dy*v];
    const probe=(u,v=0)=>gradeProfile(o,...point(u,v));
    const floor=probe(0).floor;
    const at=(u,h=0,v=0)=>{
      const [p,q]=point(u,v);return [p,probe(u,v).floor+h,q];
    };
    const edges=[-1,1].map(side=>{
      let u=w*.8;
      while(u<w+1.28&&probe(side*u).edge>.006)u+=.035;
      return side*u;
    });
    rows.push({run,x,z,floor,edges,at,dx,dy,probe});
  }
  return rows;
}

export function streetPigment(p){
  if(p.lane==='unload'){
    const joint=(p.y*.78+p.x*.34)*1.73;
    return {colour:stain(p.edge<.21?'4b4541':'344249'),shade:.87+.06*sin(p.x+p.y)-(joint-floor(joint)<.14?.19:0)};
  }
  return {colour:stain(p.edge<.19?'623733':'522c27'),shade:.78+.09*cos(p.x*1.13-p.y)};
}

export function buildStreets(ground,structure,canopy,o,wire=canopy){
  const plank=carpentry(ground),rail=carpentry(structure),awning=carpentry(canopy);
  const lights=[],data=[];
  for(const low of [false,true]){
    const rows=streetRibs(o,low?o.unload.points:o.points);
    const wood=low?['3d4442','45463b','414841','48463b','414538']:['795238','84583c','71492e','805235','79492c'];
    const skipHead=low?2.18:2.42,last=rows.at(-1).run-(low?2.57:1.49);
    const rim=(row,k,bias=.25,h=.011)=>row.at(row.edges[k]+(k?1:-1)*bias,h);
    for(let j=1;j<rows.length;j++){
      const p=rows[j-1],q=rows[j];
      if(p.run<skipHead||q.run>last)continue;
      const side=(r,f)=>r.edges[0]+.17+(r.edges[1]-r.edges[0]-.34)*f;
      for(let k=0;k<8;k++){
        // Short facets follow both the crown of the old ramp and the
        // hollow of the working dock, including the bends.
        const a=k/8,b=(k+1)/8,u=p.at(side(p,a),.034),v=q.at(side(q,a),.034);
        const z=p.at(side(p,b),.034),w=q.at(side(q,b),.034);
        const dye=wood[Math.floor(wood.length*(.5+.48*sin(j*4.31)))];
        const uv=interp(u,v,.937),zw=interp(z,w,.937);
        plank.face([u,z,zw,uv],dye,0,.95+.026*cos(k*3.3+j));
        plank.face([uv,zw,w,v],dye,0,.714);
        if((k===1||k===5)&&j%7===1){
          const peg=(a,b)=>{const t=interp(a,b,.191);t[1]+=.008;return t;};
          plank.face([peg(u,z),peg(interp(u,z,.076),z),peg(interp(v,w,.076),w),peg(v,w)],'463727');
        }
      }
      for(const k of [0,1]){
        // The wet road fans into the covered freight dock. No raised curb
        // should continue across this open loading face.
        if(low&&k===1&&q.z<10.54){
          // A flush splice at the sweeping inside edge of the unloading
          // face. The full-height bullnose would have blocked the hoist.
          const outer=r=>rim(r,k,.051,.046),inside=r=>rim(r,k,-.243,.052);
          const a=outer(p),b=outer(q);
          plank.face([a,b,inside(q),inside(p)],'544538');
          plank.face([a,b,rim(q,k,.012,.049),rim(p,k,.012,.049)],'8a6b42');
          continue;
        }
        const a=rim(p,k,-.11,.056),b=rim(q,k,-.11,.056);
        const v=rim(p,k,-.31,.049),z=rim(q,k,-.31,.049);
        plank.face([a,b,z,v],low?'634938':'945c38');
        const u=rim(p,k,.087,.054),w=rim(q,k,.087,.054);
        rail.face([u,w,[w[0],w[1]-1.66,w[2]],[u[0],u[1]-1.66,u[2]]],low?'292529':'3a1f22');
        rail.face([u,w,b,a],low?'75604a':'b86b38');
        // No miniature bollards. The long handrail is dovetailed into
        // the solid cheek on the exposed water side, clear at both ends.
        const border=low?k===1&&j>=9&&j<22:k===1?j>=13&&j<=27:j>=17&&j<=28;
        if(!border)continue;
        const post=(r,z)=>rim(r,k,.389,z);
        const top=low?.241:.424;
        if([p,q].some(r=>{const [x,,y]=post(r,0);return gradeProfile(o,x,y).edge>-.181;}))continue;
        const h=post(p,top),g=post(q,top);
        rail.face([post(p,-1.53),h,g,post(q,-1.53)],low?'262a2a':'44302c');
        rail.beam(h,g,.218,.127,low?'584b3e':'764833');
      }
    }
    data.push(rows);
  }
  // A lined shade hung beneath the tile drip. Each cane is stayed to the
  // two real projecting trusses. Keep the face clear of the upper deck.
  const ridge=[172.019,3.703,13.512],edge=[172.031,3.703,17.933];
  const a=[175.329,3.656,13.954],b=[177.064,3.593,18.741];
  const middle=(x,z,t)=>interp(x,z,t);
  const silk=(u,t)=>{
    const p=interp(middle(ridge,edge,t),middle(a,b,t),u);
    const loose=sin(Math.PI*u);
    p[1]+=(.058*cos(t*31.416)-.159)*loose+.036*sin(u*29+t*7.43)*loose;
    return p;
  };
  const selvedge=(t,u)=>{
    const [x,h,z]=silk(1,t),v=.151+.144*sin(t*15.708)**2;
    return [x+.064*sin(u*2.215),h-u*v,z+.041*sin(t*17.67)*u];
  };
  for(let i=0;i<30;i++){
   const t=i/30,v=(i+1)/30;
   for(let j=0;j<9;j++){
    const u=j/9,w=(j+1)/9;
    const hem=j===8||j===0||!i||i===29;
    const c=hem?'5d4033':j===7?'ac783e':i%6===0?'8d5e3a':'946f49';
    awning.face([silk(u,t),silk(u,v),silk(w,v),silk(w,t)],c,.008,.86+.033*sin(j*1.264+i*.82));
   }
   for(const [q,r,c]of [[0,.76,'7b5433'],[.76,.88,'bd8944'],[.88,1,'532f26']])
    awning.face([selvedge(t,q),selvedge(v,q),selvedge(v,r),selvedge(t,r)],c);
   if(i%6===0&&i>0){
    const under=u=>{const d=silk(u,t);d[1]-=.093;return d;};
    for(let j=0;j<4;j++)awning.beam(under(j*.25),under((j+1)*.25),.075,.091,'503421');
   }
  }
  for(const [foot,p,eye] of [[ridge,a,[171.197,5.245,13.569]],[edge,b,[171.61,5.811,18.08]]]){
    awning.cord(eye,p,.071,.045,'785838',7);
    awning.beam(foot,p,.106,.128,'5a3421');
  }
  awning.beam(a,b,.113,.111,'573320');
  const hook=middle(a,b,.048);
  awning.lamp(hook,.548);lights.push({x:hook[0],y:hook[2],z:hook[1]-.41,w:1.46});
  // The silk is dried on a line tied into the two existing eaves.
  // Near the high road it still carries the uncut paper lanterns.
  const drape=carpentry(wire);
  const catenary=drape.cord([171.61,5.81,18.08],[201.52,4.724,29.4],.72,.048,'452824',35);
  const top=Array.from({length:36},(_,i)=>catenary(i/35));
  for(const [k,size] of [[.237,.596],[.303,.829],[.379,1.246],[.425,.742]]){
    const p=catenary(k);
    drape.beam(p,[p[0],p[1]-.26,p[2]],.035,.039,'613124');
    drape.lamp([p[0],p[1]-.26,p[2]],size);
    top.push([p[0],p[1]-.26-size*1.19,p[2]]);
    lights.push({x:p[0],y:p[2],z:p[1]-.26-.46*size,w:size*1.61});
  }
  return {lights,rows:data,top};
}

// A partly cut staysail reads as a severed rope. Fade the intact line
// together when its projection crosses the traveller's head or feet.
export function lineOpacity(points,p,{phi,theta}){
  if(!Number.isFinite(phi)||!Number.isFinite(theta))return 1;
  let dist=6;
  const u=cos(theta),v=sin(theta),a=sin(phi),b=cos(phi);
  for(const [x,h,y] of points){
    const dx=x-p.x,dy=y-p.y,dz=h-(p.floor||0)-(p.z||0);
    const run=v*dx+u*dy;
    if(run*b+dz*a<0)continue;
    const up=b*dz-run*a;
    dist=min(dist,hypot(u*dx-v*dy,up-min(1.56*b,max(0,up))));
  }
  const t=min(1,max(0,(dist-.83)/1.42));
  return .056+.944*t*t*(3-2*t);
}
