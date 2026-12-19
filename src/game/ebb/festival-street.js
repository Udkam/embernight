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

export function buildStreets(ground,structure,canopy,o){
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
        if(low&&k===1&&q.z<10.54)continue;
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
  // An oil-paper shade extends from the drying loft. It folds back over
  // the eave instead of being balanced on the walking planks.
  const ridge=[171.13,5.27,13.68],edge=[172.04,4.36,18.65];
  const a=[176.2,4.62,15.12],b=[178.17,4.25,18.14];
  const middle=(x,z,t)=>{
    const p=interp(x,z,t);
    p[1]-=.146*Math.sin(Math.PI*t);return p;
  };
  for(let i=0;i<12;i++){
   const t=i/12,v=(i+1)/12,lo=middle(a,b,t),hi=middle(a,b,v);
   awning.face([middle(ridge,edge,t),middle(ridge,edge,v),hi,lo],i===2||i===10?'875528':'78513c',.04,.95);
   if(i%4===0)awning.beam(middle(ridge,edge,t),lo,.095,.123,'442722');
   const flap=p=>[p[0],p[1]-.23,p[2]];
   awning.face([lo,hi,flap(hi),flap(lo)],'5b3629');
  }
  awning.beam(a,b,.127,.18,'4c322c');
  const hook=middle(a,b,.61);
  awning.lamp(hook,.84);lights.push({x:hook[0],y:hook[2],z:hook[1]-.67,w:1.82});
  // The silk is dried on a line tied into the two existing eaves.
  // Near the high road it still carries the uncut paper lanterns.
  const catenary=awning.cord([171.61,5.81,18.08],[201.52,4.724,29.4],.72,.048,'452824',35);
  for(const [k,size] of [[.237,.596],[.303,.829],[.379,1.246],[.425,.742]]){
    const p=catenary(k);
    awning.beam(p,[p[0],p[1]-.26,p[2]],.035,.039,'613124');
    awning.lamp([p[0],p[1]-.26,p[2]],size);
    lights.push({x:p[0],y:p[2],z:p[1]-.26-.46*size,w:size*1.61});
  }
  return {lights,rows:data};
}
