import { clamp } from '../land.js';

const readyWindow=.388;
const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];

// pair=1 is used both by the synchronized twins and by Mirror Cast's
// lone afterimage in existing saves. Link only windows from the same
// owner and same beat, never a later echo or a standing reflection.
export function mirrorRole(z,fields){
 if(z.pair===2)return 'lag';
 return fields.some(q=>q!==z&&q.kind==='pane'&&q.pair===1&&!q.cut&&q.owner===z.owner&&
   Math.abs(q.t-z.t)<.002&&Math.abs(q.wind-z.wind)<.002)?'duet':'cast';
}
export function mirrorBeat(z){
 if(z.t>=z.life||z.cut)return 'gone';
 if(z.hit)return 'spent';
 const left=z.wind-z.t;
 return left<=0?'live':left<=readyWindow?'closing':'open';
}
export function mirrorHint(s){
 if(s.id!=='Manyfaces'||!s.fight)return null;
 const marks=s.fight.strokes||[], active=z=>z.kind==='pane'&&['open','closing','live'].includes(mirrorBeat(z));
 const lag=marks.find(z=>active(z)&&mirrorRole(z,marks)==='lag');
 const pair=marks.some(z=>active(z)&&mirrorRole(z,marks)==='duet');
 if(lag&&pair)return '双镜先落，断边的折镜慢一拍';
 if(lag&&lag.t<lag.wind)return '折镜还没落，别停在断边框内';
 if(pair)return '两面镜同时落，离开完整的框';
 if(marks.some(z=>!z.cut&&!z.hit&&z.kind==='mirror'&&z.t<z.wind+.159))
  return '细线可冲断，避开照回来的镜窗';
 return null;
}

// Lead strips rather than doubled outer boxes: the only outer boundary is
// the existing square's hit footprint. A broken perimeter is a delay,
// never a suggested escape edge. Both values survive paused/restored frames.
export function drawMirrorPane(d,z,fields,path,reduced){
 if(z.kind!=='pane')return false;
 const role=mirrorRole(z,fields), beat=mirrorBeat(z), r=z.r, {shape,segment}=d;
 if(beat==='gone')return true;
 const hot=beat==='live', close=beat==='closing', spent=beat==='spent', lag=role==='lag';
 const edge=spent?'#9aa2b1a6':hot?'#fff1cb':lag?'#fff4c2':'#d9faff';
 const inner=spent?'#677c8490':hot?'#fff6d3':lag?'#cfb17c':'#8bdded';
 const fill=spent?'#01172535':hot?'#bf66286a':lag?'#3029132b':'#112c396d';
 const pts=corners.map(([x,y])=>path(x*r,y*r));
 const width=hot?3.65:close?3.08:lag?1.95:2.61;
 shape(pts,fill,null,0);
 function rail(a,b,col,w){
  const u=path(a[0]*r,a[1]*r),v=path(b[0]*r,b[1]*r);
  segment(...u,...v,col,w);
 }
 function rim(from,to,start=0,end=1){
  const stay=u=>[from[0]+(to[0]-from[0])*u,from[1]+(to[1]-from[1])*u];
  rail(stay(start),stay(end),'#08141ded',width+2.6);
  rail(stay(start),stay(end),edge,width);
 }
 for(let i=0;i<4;i++){
  const a=corners[i],b=corners[(i+1)%4];
  if(lag&&!hot&&!spent){
   // Dashes stay in the true pane, and close together as contact approaches.
   // Reduced motion uses the same discrete preparation and impact poses.
   const seal=close ? (reduced ? .24 : .17+.19*clamp(1-(z.wind-z.t)/readyWindow)) : .145;
   rim(a,b,0,seal);rim(a,b,1-seal,1);
   rim(a,b,close?.42:.447,close?.58:.553);
  }else if(spent){
   rim(a,b,0,.28);rim(a,b,.51,.83);
  }else rim(a,b);
 }
 if(spent){
  rail([-.55,-.41],[-.16,-.26],inner,1.17);
  rail([-.16,-.26],[.13,.34],inner,1.17);
  rail([.13,.34],[.48,.41],inner,1.17);
 }else if(lag){
  // Slats occupy the one pane only; no full-screen flashing or fake route.
  const pinch=hot ? .15 : close ? (reduced ? .43 : .65-.4*clamp(1-(z.wind-z.t)/readyWindow)) : .72;
  for(const side of [-1,1]){
   const x=side*pinch;
   rail([x,-.65],[x*.51,-.27],inner,close||hot?2.54:1.89);
   rail([x*.51,.27],[x,.65],inner,close||hot?2.54:1.89);
  }
 }else if(role==='duet'){
  for(const side of [-1,1]){
   rail([-.58,side*.79],[0,side*.38],inner,1.46);
   rail([0,side*.38],[.58,side*.79],inner,1.46);
  }
 }else{
  // The independent cast is one eye, not a second occurrence of the pair.
  const eye=[[-.61,0],[0,-.31],[.61,0],[0,.31]].map(([x,y])=>path(x*r,y*r));
  shape(eye,null,inner,1.74);
 }
 return true;
}
