// Linear pigment, with a wider pool on the polished heart of the stage.
// The light above the boards still supplies moving shadows and wear.
export function apronPlank(x,y){
 const d=Math.hypot(.87*x,y+1);
 const pool=Math.max(0,1-d*d/126);
 return ((13+Math.round(31*pool))<<16)|((4+Math.round(12*pool))<<8)|(4+Math.round(5*pool));
}

// A wheel in a shallow wooden saddle. Its open spokes turn in a plane
// facing the audience. The second wheel winds the hanging lead weights.
export function apronHandlingFixture(b,x,y,r,moving=null,rotor=null,left=x<0){
 const yaw=Math.PI/2+(left?-.37:.35),c=Math.cos(yaw),s=Math.sin(yaw);
 const world=(u,h,v)=>[x+r*(u*c-v*s),h*r,y+r*(u*s+v*c)];
 const face=(points,tone,amount=0,shade=1)=>b.facet(points.map(p=>world(...p)),tone,false,amount,shade);
 const base=(rad,h,stretch=1)=>Array.from({length:8},(_,i)=>{
   const a=(i+.5)*Math.PI/4;
   return [rad*Math.cos(a)*stretch,h,rad*Math.sin(a)];
 });
 const join=(bottom,top,tone,glint=0)=>{
  for(let i=0;i<top.length;i++){
   const n=(i+1)%top.length;
   face([bottom[i],bottom[n],top[n],top[i]],tone,glint,.81+(i%4)*.079);
  }
 };
 const sole=base(.89,.007,.77),edge=base(.88,.081,.77),top=base(.76,.169,.75);
 join(sole,edge,'100607');join(edge,top,'40200d',.17);face(top,'200d08');
 for(const side of [-1,1]){
  const lip=base(.697,.177,.61);
  const i=side>0?1:5;
  face([top[i],top[i+1],lip[i+1],lip[i]],'a05c1c',.16);
 }
 const axle=.467;
 const support=(u,span)=>{
  const rib=(t,w,h)=>[[t-span,h,-w],[t+span,h,-w],[t+span,h,w],[t-span,h,w]];
  const end=rib(u,.083,axle+.068);
  join(rib(u,.31,.165),end,'391408');face(end,'a76124',.16);
 };
 support(-.293,.082);support(.052,.074);
 const wheel=left?moving:rotor;
 const spin=(u,a,radius)=>wheel?[u*r,radius*r*Math.cos(a),radius*r*Math.sin(a)]:
    world(u,axle+radius*Math.cos(a),radius*Math.sin(a));
 const part=(v,tone,amount=0,diffuse=1)=>(wheel||b).facet(v,tone,false,amount,diffuse);
 const count=24;
 const band=(u,w,inner,radius,tone,amount)=>{
  for(let i=0;i<count;i++){
   const a=i*Math.PI/12,t=(i+1)*Math.PI/12;
   const p=spin(w,a,radius),q=spin(w,t,radius);
   part([p,q,spin(w,t,inner),spin(w,a,inner)],tone,amount,i%4===2?.72:1);
   part([p,q,spin(u,t,radius),spin(u,a,radius)],'522309',.12,.81+.047*(i%6));
   if(inner>0)part([spin(w,a,inner),spin(w,t,inner),spin(u,t,inner),spin(u,a,inner)],'281208');
  }
 };
 const spoke=(a,angle,inner,outer,tone)=>{
  const arc=u=>[spin(u,a-angle,inner),spin(u,a+angle,inner),spin(u,a+angle*.54,outer),spin(u,a-angle*.54,outer)];
  const f=arc(.335),g=arc(.227);
  part(f,tone,.18);
  for(const i of [1,3])part([f[i],f[(i+1)%4],g[(i+1)%4],g[i]],'43200b',.14);
 };
 band(-.392,.343,0,.121,'c08023',.21);
 for(let i=0;i<4;i++){
  const u=-.221+i*.047;
  band(u,u+.037,0,.168+(i%2)*.011,'855020',.14);
 }
 const num=left?6:8;
 for(let i=0;i<num;i++)spoke(2*Math.PI*i/num,.155,.095,.361,i?'874513':'d5933c');
 band(.187,.356,.312,.388,'ad611b',.19);
 band(.362,.408,0,.071,'efae48',.28);
 if(!left){
  // The second drum has a hanging pair of lead shoes, with open space
  // behind them. They slide up under a load, then seat separately.
  const weight=(u,h,v)=>moving?[u*r,h*r,v*r]:world(u,h,v);
  for(const z of [-.511,.511]){
   const slice=(w,h)=>[[0,h,z-w],[.188,h,z-w],[.188,h,z+w],[0,h,z+w]].map(p=>weight(...p));
   const col=(a,q,tone,lit=0)=>{
    for(let i=0;i<4;i++)(moving||b).facet([a[i],a[(i+1)%4],q[(i+1)%4],q[i]],tone,false,lit);
   };
   const foot=slice(.074,.198),body=slice(.106,.23),neck=slice(.083,.436),head=slice(.033,.507);
   col(foot,body,'895123',.15);col(body,neck,'41242c');col(neck,head,'bf7f32',.18);
  }
 }
 return yaw;
}

// A low wood answering plate at the old knock location. It has no collider
// or reward of its own; the actual stage is open throughout the scene.
export function apronAnswerBoard(b) {
  b.cap([[-1.02,-.42],[.97,-.42],[1.08,.4],[-1.07,.39]],.019,'2f1206',.12,.83);
  b.line([-.958,-.35],[.913,-.35],.036,.023,'754214',.18);
  b.line([-1,.32],[1.006,.32],.036,.023,'754214',.18);
  for(const x of [-.56,-.14,.28,.7])b.line([x,-.29],[x+.047,.29],.031,.022,'391905',.17);
}
