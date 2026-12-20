// Collision and ink share exactly the same dry stroke. A break in the hair
// is negative space: never draw, damage, or silently block the clear margin.
const {sin,cos,PI,abs,min,max,pow}=Math;
export function profile(z,x){
  const t=max(0,min(1,x/z.reach)),n=z.brush??0,shape=n%4;
  const high=shape===1?.554:shape===2?-.474:shape===3?.436:-.267;
  const hook=shape===1?pow(max(0,(t-.707)/.293),2)*1.286:0;
  const c=z.r*(high*sin(t*PI*2)+.147*sin(t*PI*(shape+3))+.097*cos(9*t)-hook);
  const r=z.r*(.266+.716*pow(max(0,sin(t*PI)),.566)+.133*cos(6.276*t+shape));
  return {c,r};
}
const channel=z=>[
  ...(z.aperture?[[z.margin,z.aperture]]:[]),
  ...(z.bridgeAt!=null?[[z.bridgeAt,z.bridgeW]]:[]),
];
const dryAt=(z,x,pad)=>z.aperture&&abs(x-z.margin)<z.aperture-pad||
  z.bridgeAt!=null&&abs(x-z.bridgeAt)<z.bridgeW-pad;
export function through(z,x,y,pad=0){
  return dryAt(z,x,pad)&&abs(y-profile(z,x).c)<=(z.r+pad)*1.47;
}
export function inkHit(z,x,y,pad){
  if(x< -pad||x>z.reach+pad||dryAt(z,x,pad))return false;
  const {c,r}=profile(z,x);return abs(c-y)<=r+pad;
}
export function hairline(d,z,path,scale,t,fired,reduced=false,trialWidth=0){
  const {circle,shape,segment,diamond}=d;
  const advance=z.reach*min(1,t*1.483),at=(x,f)=>{
    const q=profile(z,x);return path(x,q.c+q.r*f);
  };
  const intervals=[];
  let head=0;
  for(const [m,w] of channel(z).sort((a,b)=>a[0]-b[0])){
    intervals.push([head,m-w]);head=max(head,m+w);
  }
  intervals.push([head,z.reach]);
  const strong=z.book===0||z.kind==='ink';
  const edge=fired?'#2a1813d6':'#a7452bbd';
  for(const [start,end] of intervals){
    if(start>=end)continue;
    const n=max(7,Math.ceil((end-start)*2.116));
    const draw=(f,bound=end)=>Array.from({length:n+1},(_,i)=>at(start+(bound-start)*i/n,f));
    // Thin guide lines are always the full, future hazard. The bristles
    // approach that border in real time and never fill the safe slit.
    shape([...draw(-1),...draw(1).reverse()],fired?'#17232957':'#48392d17',null,0);
    for(let side of [-1,1]){
      shape(draw(side),null,edge,fired?2.463:1.73,false);
    }
    if(advance<start)continue;
    const head=min(end,advance);
    const length=head-start;
    for(let j=0;j<19;j++){
      const base=(j-9)/10.35;
      const drag=.631*abs(sin(7.241*j+.714));
      const w=(.029+.134*abs(cos(j*5.622)))*(.894-.612*abs(base));
      const a=[],c=[];
      for(let i=0;i<=n;i++){
        const u=i/n;
        const x=start+max(0,length-.562*abs(sin(j*1.979))-.091*drag)*u;
        const f=base+.037*sin(3.78*i+2.343*j)+.024*cos(3.92*i+.71*j);
        const width=w*(.17+sin(PI*u)*(.914+.141*sin(2.77*i+j)));
        a.push(at(x,min(.988,f+width)));c.push(at(x,max(-.988,f-width)));
      }
      shape([...a,...c.reverse()],j%2?(fired?'#0f2021cf':'#2f343286'):(fired?'#183131b2':'#131e1e63'));
      if(j%4===0)shape(a,null,'#f4ebd351',.86,false);
    }
    for(let j=0;j<12;j++){
      const x=start+(.5+.482*cos(j*7.871))*length;
      const f=(.93+.329*abs(sin(j*2.47)))*(j%2?-1:1);
      circle(...at(x,f),.733+1.517*abs(cos(j*3.33)),'#1a35374f');
    }
    if(!fired&&advance<=end){
      const [x,y]=at(head,0);
      circle(x,y,6.927,'#fbe2c8c2');circle(x,y,4.611,'#b43620');
    }
  }
  for(const [m,w] of channel(z)){
    const plank=z.bridgeAt===m,live=plank&&!z.hit&&!z.cut&&z.t<z.life;
    if(live&&fired)for(let i=0;i<7;i++){
      const x=m-.84*w+i*w*.277;
      segment(...at(x,-1.34),...at(x,1.34),'#173b3ddf',7.9);
      segment(...at(x,-1.34),...at(x,1.34),'#f4e0b8',4.65);
    }
    if(live&&!fired){
      // Two open paper lips leave the centre visibly unattached. A fully
      // connected tread appears only on the real, already-signed beat.
      const tip=reduced?.79:.99-.48*t;
      for(const side of [-1,1]){
        shape([at(m-w*.83,side*1.34),at(m+w*.83,side*1.34),
          at(m+w*.53,side*tip),at(m-w*.53,side*tip)],'#e2c69b51','#52442a',1.67);
        segment(...at(m-w*.52,side*tip),...at(m+w*.52,side*tip),'#f8e2be',2.49);
      }
    }
    for(const sign of [-1,1]){
      const x=m+w*sign;
      const edge=at(x,0);
      segment(...at(x,-1),...at(x,1),'#62311d',3.881);
      segment(...at(x,-1),...at(x,1),live&&fired?'#7ef3de':'#f0c978',1.824);
      diamond(...edge,max(3.94,min(6.82,scale*.109)),'#ffe4a7','#511a12',1.58);
    }
    if(plank)continue; // Leave the folding gap open; these marks describe the natural aperture.
    if(trialWidth>0){
      for(const sign of [-1,1])
        shape([path(m-trialWidth,sign*.9),path(m,sign*.526),path(m+trialWidth,sign*.9)],null,'#ffe9b7',2.6,false);
      continue;
    }
    const bear=.172+.313*t;
    for(const sign of [-1,1]){
      shape([at(m-w*.32,sign*(bear+.48)),at(m,sign*bear),at(m+w*.32,sign*(bear+.48))],
        null,'#956636b6',2.112,false);
    }
  }
}
