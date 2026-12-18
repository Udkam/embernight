import {silverPlate,plateCorners,insidePlate} from './silver-plate.js';
import {crosswash,washWidth,washEnds} from './whale-crosswash.js';
import {traceKind,tracePoint,tracePulse} from './borrowed-ink-trace.js';
import {reedVoice,reedFront} from './carillon-reeds.js';
import {rookRackKind,rookRackIndices,rookRackHold,toothX,toothHalf} from './rook-ratchet.js';
import {prismKind} from './silver-prism.js';
import {graftCenter,graftKind,graftTip} from './grafted-bud.js';
import {glazeRunKind,glazeRunHead,glazeRunWidth,glazeRunOffset} from './glaze-run.js';
import {glazeDrawKind,glazeRadius,glazeDrawInner,glazeDrawOuter,glazeDrawTime} from './glaze-draw.js';
import {gutterCenter,gutterEnds,gutterWidth,netRail} from './boss-verb-stages.js';

export function paintBossVerb(d,z,path,project,t,ready,reduced=false){
 if(z.kind===silverPlate){
  const border='#211f28',paper='#fff3cb',sepia='#b2a285';
  const frame=plateCorners.map(([u,v])=>path(u,v));
  d.shape(frame,ready?(z.shade?'#e4b27c87':'#a08d6c4c'):'#8280a741',border,4.4);
  d.shape(frame,null,paper,ready?2.25:1.67);
  for(const side of [-1,1])for(const x of [-2.28,-1.52,-.76,0,.76,1.52,2.28]){
   const y=side*2.14,w=.095,h=.088;
   d.shape([path(x-w,y-h),path(x+w,y-h),path(x+w,y+h),path(x-w,y+h)],paper,border,1.31);
  }
  if(z.pose){
   const x=project(z.pose,.065);
   const [a,b]=x;
   d.shape([[a-10,b],[a,b-7],[a+10,b],[a,b+7]],null,border,4.2);
   d.shape([[a-10,b],[a,b-7],[a+10,b],[a,b+7]],null,paper,1.62);
   const face=z.printEnd,dx=(face?.x??z.x)-z.x,dy=(face?.y??z.y)-z.y,c=Math.cos(z.a),s=Math.sin(z.a);
   if(z.shade&&face&&insidePlate(dx*c+dy*s,dy*c-dx*s)){
    const q=project(z.printEnd,.065);
    const dashes=[x,q];
    d.shape(dashes,null,border,4.3,false);d.shape(dashes,null,sepia,1.54,false);
    const h=project(z.printEnd,ready&&!reduced?1.68:1.31);
    d.shape([[q[0]-7,q[1]],[h[0]-5,h[1]+.55],[h[0],h[1]-5],[h[0]+5,h[1]+.55],[q[0]+7,q[1]]],
      ready?'#342a38af':'#352b435e',ready?paper:sepia,1.4);
   }
  }
  return true;
 }
 if(z.kind===crosswash){
  const dark='#12343a',rim='#fff4d4',metal='#9cdbcb';
  const c=Math.cos(z.a),s=Math.sin(z.a),at=(u,v,h=.07)=>project({x:z.x+u*c-v*s,y:z.y+u*s+v*c},h);
  const [lo,hi]=ready?washEnds(z):[0,z.reach];
  if(hi<=lo)return true;
  const us=Array.from({length:13},(_,i)=>lo+(hi-lo)*i/12);
  const rail=side=>us.map(u=>at(u,side*washWidth(u)));
  d.shape([...rail(-1),...rail(1).reverse()],ready?'#4dc1b14c':'#18585c29',null);
  if(!ready){
   // The narrow wake sides keep the shipyard drawing and the player's
   // silhouette readable. Three paired ripples originate at the throat,
   // point within the danger, and never mark an escape direction.
   for(const side of [-1,1]){
    d.shape(rail(side),null,'#12272f',4.8,false);
    d.shape(rail(side),null,'#e5d9a0',2.35,false);
    for(const [u,len] of [[.68,1.12],[3.85,.76],[7.61,.68]]){
     const ribbon=i=>at(u+len*i*.26,side*washWidth(u+len*i*.26)*(.91-.063*i),.091);
     const row=[ribbon(0),ribbon(1),ribbon(2),ribbon(3),ribbon(4)];
     d.shape(row,null,dark,3.4,false);
     d.shape(row,null,side<0?'#c6e6d0':'#c9e7d7',1.38,false);
    }
   }
   const throat=[at(0,-washWidth(0)),at(.28,-washWidth(.28)*.8),at(.33,0,.17),at(.28,washWidth(.28)*.8),at(0,washWidth(0))];
   d.shape(throat,null,dark,4.1,false);d.shape(throat,null,rim,2.22,false);
   return true;
  }
  // Visible rolling ridge; neither the pale spray nor the foam behind it
  // extends to a point outside the damage width.
  const height=reduced?.65:.83,lead=washWidth(hi),wake=washWidth(lo);
  const tip=[at(hi,-lead),at(hi,-lead*.76,height*.71),at(hi,-lead*.31,height),
    at(hi,lead*.31,height),at(hi,lead*.76,height*.71),at(hi,lead)];
  const middle=lo+(hi-lo)*.57;
  d.shape([at(lo,-wake),at(middle,-washWidth(middle)*.84,.24),...tip,
    at(middle,washWidth(middle)*.84,.24),at(lo,wake)],'#4e989477',dark,2.0);
  d.shape(tip,null,rim,3.46,false);
  d.shape([at(hi,-lead*.84,.1),at(hi,-lead*.24,.08),at(hi,lead*.24,.08),at(hi,lead*.84,.1)],null,'#c8eedc',1.55,false);
  for(const f of [-.64,-.23,.26,.66])d.shape([at(lo,wake*f,.10),
   at(middle,washWidth(middle)*f,.29),at(hi,lead*f,height*.71)],null,metal,1.35,false);
  return true;
 }
 if(z.kind===rookRackKind){
  const ink='#2d2528',metal=z.verbStep===1?'#f6d7a7':'#aeb7a5',v=z.r;
  const c=Math.cos(z.a),s=Math.sin(z.a),at=(u,w,h=.024)=>project({x:z.x+u*c-w*s,y:z.y+u*s+w*c},h);
  const line=(p,k,w)=>d.shape(p,null,k,w,false);
  const bar=(u,w=0)=>at(u,w);
  const lift=ready?(reduced?.49:.46+.28*Math.sin(Math.PI*Math.min(1,(z.t-z.wind)/rookRackHold))):0;
  for(const i of rookRackIndices(z.verbStep)){
   const x=toothX(i),a=x-toothHalf,b=x+toothHalf;
   const floor=[bar(a,-v),bar(b,-v),bar(b,v),bar(a,v)];
   if(!ready){
    d.shape(floor,z.verbStep===1?'#9c72513c':'#637a6b30',null);
    for(const w of [-v,v]){
     const side=[bar(a,w*.79),bar(a,w),bar(b,w),bar(b,w*.79)];
     line(side,ink,4.05);line(side,metal,z.verbStep===1?2.0:1.50);
    }
    const stamps=z.verbStep===1?[0]:[-.34,.34];
    for(const w of stamps){
     const tooth=[bar(x-.12,w-.16),bar(x+.10,w-.105),bar(x+.10,w+.105),bar(x-.12,w+.16)];
     d.shape(tooth,metal,ink,1.7);
    }
   }else{
    const top=[at(a,-v,lift),at(b,-v,lift),at(b,v,lift),at(a,v,lift)];
    d.shape(floor,'#784e4462',ink,2.8);
    d.shape([floor[2],floor[3],top[3],top[2]],'#785036d9',ink,2.3);
    d.shape([floor[1],floor[2],top[2],top[1]],'#9b714ccf',ink,2.1);
    d.shape(top,'#bc895cf1',ink,3.05);
    line([top[3],top[2]],'#ffe5bc',2.44);
    for(const w of [-.57,0,.57]){
     const cap=[at(a+.12,w-.12,lift+.013),at(b-.10,w-.093,lift+.013),
      at(b-.10,w+.093,lift+.013),at(a+.12,w+.12,lift+.013)];
     d.shape(cap,'#e6bc82', '#785340',1.62);
     const rivet=at(b-.15,w,lift+.027);
     d.circle(...rivet,1.78,'#61463c','#fde4b8',.6);
    }
   }
  }
  if(!ready){
   const x=z.verbStep===1?.044:z.reach-.112;
   const p=bar(x,-v),q=bar(x,v);
   line([p,q],ink,5.6);line([p,q],metal,2.36);
  }
  return true;
 }
 if(z.kind===glazeRunKind){
  const [start,end]=glazeRunHead(z);
  const rail=(a,b,highlight,width)=>{
   d.segment(...a,...b,'#22202bf5',width+2.2);
   d.segment(...a,...b,highlight,width);
  };
  for(const sign of [-1,1]){
   const lo=sign*glazeRunOffset-glazeRunWidth,hi=lo+2*glazeRunWidth;
   const inner=sign>0?lo:hi,outer=sign>0?hi:lo,mid=(hi+lo)*.5;
   const band=(a,b)=>[path(a,lo),path(b,lo),path(b,hi),path(a,hi)];
   // Only outline the two hot lanes. The blue-and-white dry seam is never
   // filled: this remains a gap in the danger, not a third painted object.
   if(end<=start){
    rail(path(0,inner),path(z.reach,inner),'#f0bf82',1.62);
    rail(path(0,outer),path(z.reach,outer),'#d78a57',1.18);
    rail(path(0,lo-.16),path(0,hi+.16),'#fff1be',2.28);
    for(const n of [.21,.46,.73]){
     const u=z.reach*n,chevron=[path(u-.288,mid-.245),path(u+.204,mid),path(u-.288,mid+.245)];
     d.shape(chevron,null,'#22202bf5',4.15,false);
     d.shape(chevron,null,'#ffe4ad',1.71,false);
    }
   }else{
    d.shape(band(start,end),'#ad5934d9','#623e32',2.15);
    rail(path(start,inner),path(end,inner),'#ffe2ab',1.58);
    rail(path(end,lo),path(end,hi),'#fff2c7',2.64);
   }
  }
  return true;
 }
 if(z.kind===glazeDrawKind){
  const radius=glazeRadius(z),gap=z.gap,ink='#332431',pale='#ffe5c5';
  const pr=(r,a,h=.022)=>project({x:z.x+r*Math.cos(z.a+a),y:z.y+r*Math.sin(z.a+a)},h);
  const line=(p,c,w)=>d.shape(p,null,c,w,false);
  const arc=(r,a,s,n=9,h=.022)=>Array.from({length:n+1},(_,i)=>pr(r,a+s*i/n,h));
  const age=Math.max(0,z.t-z.wind);
  for(const start of [gap,Math.PI+gap]){
   const span=Math.PI-2*gap,active=ready;
   if(!ready){
    // Outer glaze and the inner end of its travel are both outlined.
    // Paired tapering teeth face in, with two empty throughways.
    line(arc(glazeDrawOuter+z.r,start,span),ink,5);
    line(arc(glazeDrawOuter+z.r,start,span),pale,2.4);
    line(arc(glazeDrawInner-z.r,start,span),pale,1.5);
    for(const f of [.10,.31,.50,.69,.90]){
     const a=start+span*f;
     d.shape([pr(3.84,a-.067),pr(3.28,a),pr(3.84,a+.067)],'#24404785',ink,4.0);
     line([pr(3.84,a-.067),pr(3.28,a),pr(3.84,a+.067)],pale,1.8);
    }
   }else if(active){
    const rim=[...arc(radius+z.r,start,span,16),...arc(radius-z.r,start,span,16).reverse()];
    d.shape(rim,'#d99362b9',ink,3.6);
    line(arc(radius-z.r,start,span,16),'#fff2d0',3.2);
    line(arc(radius+z.r,start,span,16),'#814939',2.1);
    for(const f of [.18,.49,.79]){
     const a=start+span*f;
     line([pr(radius+z.r,a-.042),pr(radius+.06,a+.013),pr(radius-z.r,a)],'#643945',1.6);
     if(!reduced){
      const h=.09+.31*Math.sin(Math.PI*Math.min(1,age/glazeDrawTime));
      d.shape([pr(radius-.16,a-.021,h),pr(radius+.08,a,h+.13),pr(radius+.16,a+.026,h)],'#ffe1a1bf',null);
     }
    }
   }
   // Opposed ends never join; the wide openings are not filled by brightness.
   for(const a of [start,start+span]){
    const r=ready?radius:glazeDrawOuter;
    if(active||!ready)line([pr(r+.29,a),pr(r-.26,a)],pale,2.28);
   }
  }
  return true;
 }
 if(z.kind===traceKind){
  const [start,end]=tracePulse(z),reach=z.reach,r=z.r;
  const projectAt=(u,v=0)=>{
   const p=tracePoint(z,u),a=tracePoint(z,u-.048),b=tracePoint(z,u+.048),l=Math.hypot(b.x-a.x,b.y-a.y)||1;
   return project({x:p.x-(b.y-a.y)*v/l,y:p.y+(b.x-a.x)*v/l},.045);
  };
  const ink='#242032',paper='#f4ddba';
  const panel=(u,v,w)=>[projectAt(u,-w),projectAt(v,-w),projectAt(v,w),projectAt(u,w)];
  for(let n=0;n<Math.ceil(reach/.32);n++){
   const u=n*.32,v=Math.min(reach,u+.32);
   const wedge=panel(u,v,r);
   if(!ready){
    d.shape(wedge,'#4c354b71',null);
    if(n%2===0){
     for(const f of [-r,r])d.segment(...projectAt(u,f),...projectAt(v-.039,f),paper,2.44);
    }
   }else{
    const a=Math.max(start,u),b=Math.min(end,v);
    if(b>a){
     d.shape(panel(a,b,r),ink,null);
     d.segment(...projectAt(a,-r),...projectAt(b,-r),'#e1c2ac',2.54);
     d.segment(...projectAt(a,r),...projectAt(b,r),'#e1c2ac',2.54);
     if(!reduced)d.segment(...projectAt(a,-.2),...projectAt(b,.20),'#8b5462',1.2);
    }else if(u<start)d.segment(...projectAt(u),...projectAt(v),'#41334c7a',1.5);
   }
  }
  const p=ready?projectAt(end):projectAt(0);
  d.diamond(...p,ready?7.1:9.0,ink,paper,2.25);
  if(!ready)for(const m of [.28,.59,.84]){
   const u=reach*m;
   d.shape([projectAt(u-.17,-r*.6),projectAt(u+.13),projectAt(u-.17,r*.6)],null,paper,1.8);
  }
  return true;
 }
 if(z.kind===reedVoice){
  if(z.verbStep===2&&z.t<z.wind-.66)return true;
  const [a,b]=reedFront(z),r=z.r,pr=(u,v)=>path(u,v);
  const extent=[pr(0,-r),pr(z.reach,-r),pr(z.reach,r),pr(0,r)];
  const copper=ready?'#ffeac5':'#dfb992',ink='#35283b';
  d.shape(extent,ready?null:'#98664744',ink,4.25);
  d.shape(extent,null,ready?'#b48b6566':copper,ready?1.6:2.0);
  const dir=z.verbStep===1?1:-1,[x,y]=pr(dir===1?0:z.reach,0);
  d.circle(x,y,10.1,ink,copper,2.15);
  for(let i=0;i<z.verbStep;i++){const k=z.verbStep===2?i*6.8-3.4:0;d.segment(x+k,y-4,x+k,y+4,copper,2.08);}
  if(!ready){
   for(let i=1;i<4;i++){
    const u=z.reach*i/4;
    d.shape([pr(u-.43*dir,-r*.63),pr(u+.24*dir,0),pr(u-.43*dir,r*.63)],null,copper,1.6);
   }
  }else{
   const live=[pr(a,-r),pr(b,-r),pr(b,r),pr(a,r)];
   d.shape(live,'#b97b55b5',ink,4.1);
   d.shape(live,null,copper,2.15);
   d.segment(...pr(dir>0?b:a,-r),...pr(dir>0?b:a,r),'#fff1cb',reduced?2.8:4.1);
   for(const v of [-.65,0,.65])d.segment(...pr(a,v*r),...pr(b,v*r),ink,1.85);
  }
  return true;
 }
 if(z.kind==='iceSweepNet'){
  const w=netRail(z),r=z.r,len=z.reach;
  const seam=[z.netNotch-z.netSlit,z.netNotch+z.netSlit],ink=ready?'#ffefc5':'#b6e4e1';
  const band=(from,to,low,high,fill,stroke,line)=>d.shape([path(from,low),path(to,low),path(to,high),path(from,high)],fill,stroke,line);
  // The two strings move at the exact hit volume, with no cloth over the
  // open notch. Rope crosses repeat within each occupied strip only.
  for(const [a,b] of [[0,seam[0]],[seam[1],len]])for(const side of [-1,1]){
   const centre=w*side;
   band(a,b,centre-r,centre+r,ready?'#c9eecb6c':'#68c7d45d','#182939',5.6);
   band(a,b,centre-r,centre+r,null,ink,ready?3.25:2.18);
   d.segment(...path(a,centre),...path(b,centre),ready?'#f8f4c6':'#8fe7ed',ready?2.2:1.45);
   for(let i=1;i<6;i++){
    const x=a+(b-a)*i/6.0,dx=(i%2?1:-1)*.10;
    d.segment(...path(x-dx,centre-r*.81),...path(x+dx,centre+r*.81),'#223c58bd',2.1);
    d.segment(...path(x-dx,centre-r*.81),...path(x+dx,centre+r*.81),'#d9ffee',.97);
   }
  }
  for(const x of seam)for(const side of [-1,1]){
   // Knotted ends above the true opening. Nothing marks a blocked route as safe.
   d.diamond(...path(x,side*w),6.02,'#244358','#dcffee',1.79);
  }
  const [sx,sy]=path(0,0);
  d.circle(sx,sy,4.43,'#30526b','#b1eadd',1.37);
  return true;
 }
 if(z.kind===prismKind){
  const paint=ready?'#ffedd1':'#d7dbf1',glass=ready?'#d7ced99d':'#7a819ab5';
  const pane=(v,h)=>project({x:z.x-Math.sin(z.prismFace)*v,y:z.y+Math.cos(z.prismFace)*v},h);
  const frame=[pane(-.68,.57),pane(-.57,2.12),pane(.57,2.12),pane(.68,.57)];
  const [mx,my]=project(z,.076);
  d.circle(mx,my,9.43,ready?'#f0cf9d75':'#332d4188','#232433',3.66);
  d.diamond(mx,my,6.34,ready?'#fff0c4':'#6e6078',paint,1.96);
  d.shape(frame,'#353347','#352934',6.35);
  d.shape(frame,glass,paint,2.39);
  d.segment(...pane(-.49,.68),...pane(-.15,2.01),'#eee1d9bc',1.76);
  d.segment(...pane(-.065,.69),...pane(.24,2.01),'#f2e7dda6',1.25);
  const strip=[path(0,-z.r),path(z.reach,-z.r),path(z.reach,z.r),path(0,z.r)];
  d.shape(strip,ready?'#edbd9182':'#ad9eb534','#332a3c',ready?5:4.24);
  d.shape(strip,null,paint,ready?3.11:2.04);
  if(ready){
   d.segment(...path(0,0),...path(z.reach,0),'#fbecd0',3.20);
   if(!reduced){
    const k=Math.min(1,(z.t-z.wind)*5.9),n=k*z.reach;
    const q=[path(Math.max(0,n-1.36),-z.r*.57),path(n,-z.r*.57),path(n,z.r*.57),path(Math.max(0,n-1.36),z.r*.57)];
    d.shape(q,'#fbf3dbaf',null);
   }
  }else{
   const source={x:z.sourceX,y:z.sourceY};
   // The incident glints are suspended in air and dashed. Only the
   // floor strip after the actual mirror is a damage footprint.
   const input=u=>project({x:source.x+(z.x-source.x)*u,y:source.y+(z.y-source.y)*u},1.37+Math.sin(u*Math.PI)*.19);
   for(let n=0;n<9;n++)d.segment(...input(n/9),...input((n+.48)/9),'#b9c7eb9d',1.47);
   for(const step of [.23,.58,.83]){
    const n=z.reach*step;
    d.shape([path(n-.18,-z.r*.61),path(n+.13,0),path(n-.18,z.r*.61)],null,'#f3d3cc',1.76,false);
   }
  }
  return true;
 }
 if(z.kind===graftKind){
  const c=Math.cos(z.a),s=Math.sin(z.a);
  const pos=(u,k,h=.065)=>{
   const w=graftCenter(z,u)+k*z.r;
   return project({x:z.x+u*c-w*s,y:z.y+u*s+w*c},h);
  };
  const dark='#251e2b',rim=ready?'#ffe3b5':'#e1bc89';
  const end=ready?graftTip(z):z.reach;
  if(end>.03){
   const stem=Array.from({length:17},(_,i)=>i*end/16);
   const boundary=[...stem.map(u=>pos(u,-1)),...stem.slice().reverse().map(u=>pos(u,1))];
   d.shape(boundary,ready?'#51362999':'#5a40355c',dark,ready?4.5:4.1);
   d.shape(boundary,null,rim,ready?2.4:1.97);
   if(!ready){
    // This is the soil that will be broken. Buds track the inward grain of
    // the real footprint, not a gold arrow directing the player into it.
    for(const f of [.28,.54,.78]){
     const u=end*f,len=Math.min(.19,end*.034);
     for(const k of [-1,1]){
      d.shape([pos(u-len,k*.59),pos(u,k*.24),pos(u+len,k*.58),pos(u,k*.82)],'#8b6e55a8',dark,1.25);
     }
    }
   }else{
    const height=(u)=>.15+.48*Math.sin(Math.PI*Math.min(.94,(u+.36)/(end+.43)));
    const centre=stem.map(u=>pos(u,.0,height(u)));
    d.shape(centre,null,'#3c251eef',7.15,false);
    d.shape(centre,null,'#986947',4.7,false);
    d.shape(centre,null,'#cea477',1.22,false);
    for(const f of [.26,.52,.76]){
     const u=f*end,tip=Math.min(end,u+.27);
     for(const k of [-1,1]){
      const h=reduced?.17:.26+.065*Math.sin(u*2.37+(z.t-z.wind)*11);
      d.shape([pos(u,k*.91),pos(u,-k*.05,height(u)),pos(tip,k*.67,h)],
        k<0?'#674a36cf':'#886046e8',dark,1.44);
      d.segment(...pos(u,k*.91),...pos(tip,k*.67,h),'#e4bd88',1.55);
     }
    }
   }
  }
  // The cuttable seed stays clear of the active floor paint; it is the
  // same physical target that contact already accepts.
  const h=ready?Math.max(.14,.51-(z.t-z.wind)*.48):.37+t*.43;
  const germ=[pos(0,0,.09),pos(0,-.37,h*.51),pos(0,.04,h),pos(0,.42,h*.48)];
  d.shape(germ,ready?'#77613e':'#596846',dark,4.92);
  d.shape(germ,null,'#f2dbaf',2.23);
  d.segment(...pos(0,0,.13),...pos(0,.04,h),'#fff1d7',1.63);
  return true;
 }
 if(z.kind==='teaGutter'){
  const side=(u,k)=>path(u,gutterCenter(z,u)+k*gutterWidth(z,u));
  const strips=(start,end)=>{
   const pts=Array.from({length:21},(_,i)=>start+(end-start)*i/20);
   return [...pts.map(u=>side(u,1)),...pts.reverse().map(u=>side(u,-1))];
  };
  const dry=strips(0,z.reach),brass=ready?'#ceab7a':'#eed6a1';
  d.shape(dry,ready?'#35251f29':'#38272022','#3c2c25cb',4.0);
  d.shape(dry,null,brass,ready?1.25:2.58);
  const [from,to]=gutterEnds(z);
  if(to>from){
   const wet=strips(from,to);
   d.shape(wet,'#8e4629bb','#452a28',3.16);
   d.shape(wet,null,'#f8e3b7',1.86);
   for(let i=0;i<3;i++){
    const u=to-(to-from)*.121*i;
    d.segment(...side(u,-.78),...side(u,.78),'#fff6c1',2.15-i*.36);
   }
   if(from>.18)d.segment(...side(from,-.92),...side(from,.92),'#ccb39c',1.42);
   for(const k of [-.64,.67]){
    const samples=Array.from({length:13},(_,i)=>{
     const u=from+(to-from)*i/12,n=i/12;
     return side(u,k*(.77+.16*Math.sin(18*n+(reduced?0:z.t*7.2)))*Math.sin(Math.PI*n));
    });
    d.shape(samples,null,k>0?'#e2a46596':'#f3c58b9c',k>0?2.1:1.48,false);
   }
   if(from<.09&&z.t-z.wind<.453){
    const bearing={x:Math.cos(z.a),y:Math.sin(z.a)};
    const mouth=project({x:z.x-bearing.x*.22,y:z.y-bearing.y*.22},1.04),middle=project({x:z.x+bearing.x*.225,y:z.y+bearing.y*.225},.71),
     lip=side(Math.min(.87,to),0);
    d.shape([mouth,middle,lip],null,'#633b27ad',8.5,false);
    d.shape([mouth,middle,lip],null,'#ecba78',4.33,false);
    d.segment(...middle,...lip,'#fff3c6',1.93);
   }
  }else if(!ready){
   for(const u of [z.reach*.23,z.reach*.51,z.reach*.83]){
    const h=gutterWidth(z,u),m=gutterCenter(z,u);
    d.shape([path(u-.24,m-h*.51),path(u+.20,m),path(u-.24,m+h*.51)],null,'#e0ba8d',2.4,false);
   }
  }
  const [x,y]=side(0,0);
  d.diamond(x,y,7.2,ready?'#8b542c':'#3e3027','#f7dca5',2.12);
  return true;
 }
 if(z.kind!=='ledgerBead')return false;
 const {x,y}=z,[sx,sy]=project({x:z.sourceX,y:z.sourceY},.422),[qx,qy]=project(z,.075);
 const tone=ready?'#ffefae':z.verbStep===1?'#f1c484':'#e8a592';
 const bead=z.verbStep===1?'#936230':'#8d4e40';
 const rim=Array.from({length:24},(_,i)=>{
  const a=i*Math.PI/12;return project({x:x+z.r*Math.cos(a),y:y+z.r*Math.sin(a)},.037);
 });
 d.shape(rim,ready?'#db843660':'#c97a3828','#39282a',4);
 d.shape(rim,null,tone,2.65);
 // Each iron tally is engraved on two parts of the actual impact rim,
 // so the first/second mark survives when either body masks the centre.
 for(const u of [-.72,2.24]){
  const mark=(theta,r)=>project({x:x+r*Math.cos(theta),y:y+r*Math.sin(theta)},.071);
  for(let i=0;i<z.verbStep;i++){
   const angle=u+(i-(z.verbStep-1)*.5)*.23;
   const a=mark(angle,z.r-.162),b=mark(angle,z.r+.094);
   d.segment(...a,...b,'#38252b',5.24);d.segment(...a,...b,tone,2.63);
  }
 }
 if(!ready)d.segment(sx,sy,qx,qy,'#a1685528',1.20);
 const lift=ready?.10:reduced?.61:.31+.82*4*t*(1-t);
 const [bx,by]=project(z,lift);
 d.segment(qx,qy,bx,by,'#e7bb925e',1.43);
 d.diamond(bx,by,10.62,bead,tone,2.02);
 d.segment(bx-3.05,by-(z.verbStep===2?1.78:0),bx+3.05,by-(z.verbStep===2?1.78:0),'#fff2d1',1.79);
 if(z.verbStep===2)d.segment(bx-2.93,by+1.72,bx+2.93,by+1.72,'#fff2d1',1.79);
 if(ready)d.circle(qx,qy,9.21,'#f9ae5251',tone,1.22);
 return true;
}
