// Ink impressions are cut at 3x here, then composited into the UI at its own
// device scale. The paper grain stays on the drawing when a button moves.
const { sin, cos, PI, min, max, floor } = Math;
const prints = new Map(), paths = new Map();
const soot = '#0a1018', steel = '#395058', moon = '#fbf7e4', clay = '#e0bb7c',
  blue = '#6cb6b8', ice = '#77f5ec', red = '#dd3823', crimson = '#7e1e1d';
export function die(c) {
  const path = (str,fill,edge,width=1) => {
    let p=paths.get(str);
    if(!p) { p=new Path2D(str);paths.set(str,p); }
    if(fill){ c.fillStyle=fill;c.fill(p,'evenodd'); }
    if(edge){ c.strokeStyle=edge;c.lineWidth=width;c.stroke(p); }
  };
  const dot = (x,y,r,fill,k=1) => {
    c.fillStyle=fill;
    c.beginPath();c.ellipse(x,y,r,r*k,0,0,2*PI);c.fill();
  };
  const set=(x,y,k,a,fn,flip=1)=>{
    c.save();c.translate(x,y);c.rotate(a);c.scale(k*flip,k);fn();c.restore();
  };
  const spark=(x,y,k,a=0,tone=moon)=>set(x,y,k,a,()=>{
    path('M-.3-19Q1-4 3-3L13-.7L2 1Q1 4-.1 14Q-.9 4-2 1L-11-.2L-2-2Z',tone);
  });
  return {path,dot,set,spark};
}
function pigment(c,size,seed) {
  // Displace a little across and more along the grain, preserving antialiasing.
  const film=c.getImageData(0,0,size,size), dst=film.data, src=dst.slice();
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
  let skip=0;
  for(let y=4;y<size-4;y++){
    const ripple=sin(y*.21)*.57+(noise()-.5)*1.45;
    for(let x=4;x<size-4;x++){
      const j=(y*size+x)*4, delta=noise();
      if(!src[j+3] && delta>.68) continue;
      const xx=floor(.5+ripple+(.5-delta)*1.84),yy=floor(.5+(.5-noise())*1.48);
      const pos=j+4*(xx+yy*size);
      if(!src[pos+3]) { dst[j+3]=0;continue; }
      const light=1.025-(.09*noise()+.016*sin(.119*x-.063*y));
      dst[j]=src[pos]*light;dst[j+1]=src[pos+1]*light;dst[j+2]=src[pos+2]*light;
      if(noise()<.0028) skip=1+floor(7*delta);
      dst[j+3]=src[pos+3]*(skip>0?.45:1);
      if(skip)skip--;
    }
  }
  c.putImageData(film,0,0);
}
function impression(id) {
  if(prints.has(id))return prints.get(id);
  const canvas=document.createElement('canvas');
  const size=canvas.width=canvas.height=384;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.translate(.5*size,.5*size);
  ctx.scale(3,3);ctx.lineJoin='round';ctx.lineCap='round';
  const pen=die(ctx);
  if(id==='face') pilgrim(pen);
  else art(pen,id);
  pigment(ctx,size,id.length*691+id.charCodeAt(0));
  prints.set(id,canvas);
  return canvas;
}

// A slip of bright porcelain on the upper rim, a dark indigo underglaze below
// the visor and the knot of a red travelling scarf in three-quarter view.
function pilgrim({path:p,dot:o}) {
  p('M-60-17L-33-9L-41-16L-20-11L-28-38L3-33L26-22L40-14L24-17L37-11L47 5L42 4L33 19L38 21L31 25L41 44L12 43L1 51L0 47L-24 53L-11 44L-47 58L-37 47L-58 48L-37 33L-54 36L-36 21L-54 19L-46 16L-61 10L-33 9Z',soot);
  p('M-22-24Q-40-48-20-54C-7-58 8-60 9-49Q11-38 8-34L3-34L3-47Q3-53-18-48Q-29-46-16-28Z',soot,soot,3);
  p('M-21-25L-28-38Q-32-46-21-52C-8-57 5-58 8-51L7-39L4-42L3-50Q2-55-20-48Q-27-45-20-33L-15-30Z',clay);
  p('M-24-47Q-13-56 3-53L-15-50ZM4-50L7-46L5-43Z',moon);
  p('M-33-24L-30-32L4-40L14-33L9-29L-23-20Z',clay,soot,3);
  p('M-28-30L-2-38L8-36L-20-31L-27-26Z',moon);
  p('M-34 1Q-33-23-14-27C12-36 32-21 39-8L43-3Q40 4 34 11Q27 23 9 29L-17 21L-27 10Z',moon,soot,3.2);
  p('M-28 9Q-38-18-9-26Q-17-20-18-16L-21-15L-19-14Q-27 1-11 20Z','#bc9163');
  p('M-26-17Q-22-21-9-25L-17-17L-15-9L-20-5L-20 0L-24-5L-23-13ZM-29-6L-27-13L-27-3L-24 3L-32 1Z',steel);
  p('M-29 1Q-16 11-4 4Q3-.8 37-6L42-4L38 6Q27 22 7 23L-20 13Z',soot);
  p('M-16 6Q-4 5 2 0Q13-4 36-6Q16-3 10 2L-3 6Z','#9e6a3c');
  p('M-22 3L-11 11L0 13L-7 14L9 18L21 18L11 23L-15 19Z',steel);
  p('M-21 9L-10 15L3 18L-17 17ZM31 14L40 1L37 10Z',clay);
  p('M-4-29L-8-22L-2-17L-5-12L2-5L2-1L-2-6L-7-12L-5-17L-10-21L-6-28ZM-6-16L-13-15L-12-12L-15-10L-14-16Z','#8b5b37');
  p('M18-25L27-16L24-13L29-8L27-11L26-13L29-16ZM11-25L13-22L8-23Z',steel);
  p('M-34-4L-31-10L-31-1L-29 1L-30 5L-35 3Z',clay,soot,1.17);
  p('M-29-9L-29-13L-27-12L-28-7ZM-24 1L-26-3L-24-1L-22-3L-20 1L-25 0Z',moon);
  p('M-32 11Q-12 24 20 21L37 15L35 27L27 33L31 48L9 37L-10 44L-6 41L-36 55L-18 36L-54 47L-41 34L-55 35L-43 22L-25 20Z',red,soot,2);
  p('M-30 12Q-9 28 35 17Q15 29-12 23L-5 27L-24 21L-23 18L-29 18ZM-24 26Q-7 35 30 24L4 34L13 35Q-1 40-17 30L-10 36L-29 39L-34 44L-28 38L-42 42Z',crimson);
  p('M-35 9Q-21 21 9 21L-4 22L-1 24L-24 20ZM-28 20Q-40 19-55 27L-46 25L-50 31L-34 24L-37 26ZM-17 35L2 29L-3 33ZM23 27L34 23L29 28L28 32Z','#ff6240');
  p('M-44 9L-55-7L-44-1L-37-7L-31 9L-32 18Z',red,soot,1.5);
  p('M-34 5L-31 10L-35 13L-39 7ZM-36 25L-33 24L-32 30L-36 28Z',clay);
  p('M-27 18L-17 21L-19 28L-27 31L-32 25Z',clay,soot,1.5);
  p('M-24 21L-20 24L-26 28L-28 24Z',crimson);
  o(-24,24,1.1,moon);
  o(17.5,6.75,5.05,ice,1.384);
  o(18.7,5.8,3.39,moon,1.57);
  p('M22 1L34-2L25 1ZM5 6L12 3L11 5Z',ice);
}

// Ability marks share pigments, not a frame. Each silhouette follows its move.
function art({path:p,dot:o,set,spark}, id) {
  switch(id){
    case 'guard': {
      set(-5,-1,1,-.178,()=>{
        // Bell kicked up by the impact. The broken mouth catches the glint.
        p('M-7-25Q-17-40-5-44Q9-48 9-33L6-27L2-31Q7-41-2-40Q-10-37-3-31Z',clay,soot,1.8);
        p('M-35 17Q-24 12-25-5C-25-31-7-34 6-31C23-29 24-9 24-4Q25 9 34 13L35 19Q0 29-35 22Z',moon,soot,2.55);
        p('M-31 12L-25 5L-20-8L-19 1L-14-8L-16 6L-21 11ZM-20-12Q-15-28-2-28Q-13-21-14-13Z',soot);
        p('M-15 10L-8 2L-7-12L-3-16L-2-24L5-27L-1-20L2-14L-3-9L-4 0L2 5L-4 9L-6 5ZM-23-9Q-9-15 11-14L2-12L-10-11Z',clay);
        p('M-36 16Q-12 17 28 7L25 11Q-8 20-36 18ZM-29 24Q5 27 27 19L15 27L-4 30Q-23 29-29 24Z',soot);
        p('M-9 25Q-13 39-3 39Q6 40 5 26L-3 28Z',clay,soot,1.78);
        p('M-7 29L-7 34L-5 36L-10 35ZM-13-27Q-5-34 2-33L-5-30Z',moon);
      });
      p('M-43 43L-23 23L-31 28L10-3L24-13L51-26L30-9L40-12L-9 14Z',soot);
      p('M-48 44Q-6 6 47-24Q29-9 21-7L27-8L6 2L-9 13L-11 17L-12 16ZM-19 34L15 7L6 17Z',moon);
      spark(16,-7,1.66,.22,'#ffac5a');
      spark(16,-7,1.21,.12);
      p('M27-21L44-40L35-25ZM30 3L47 5L34 8ZM35-3L58-8L44-2ZM20 18L32 39L23 30Z',clay);
      o(38,15,1.99,moon);o(45,23,1,clay);o(20,-33,1.53,moon);break;
    }
    case 'dash': {
      // A river swallow banking so hard the primary feathers separate.
      p('M-50 27Q-20 12-14 2Q-9-8-41-24L-55-33L-32-31L-46-37Q-10-33 2-22L12-10Q36-14 51-25L40-6L30-3L33 0L20 9L16 8L2 19L-6 32L-8 22L-43 36L-28 23Z',soot,soot,2.84);
      p('M-12 2Q-12-2-47-21L-36-19L-53-29L-4-16L-21-23L-37-33Q-10-29-1-24Q8-19 14-6L10 3L-14 9L-3 1ZM13-6Q26-8 32-13L29-9L54-17L29-4L7 10L-1 10Z',moon);
      p('M-38-19L-1-6L-15-9L-6 0L-20-6L-30-14L-18-9ZM-35-30L-19-27L-6-21L-18-24Z',blue);
      p('M-6 8Q15 1 34-10L19 3L15 3Q1 18-7 35L-10 28L-11 36L-14 31L-13 39L-18 43L-16 26L-13 24L-20 28Z',moon);
      p('M-48 37L-19 14L-28 16L-10 4L5 3L-20 25L-19 20ZM-32 36L-8 16L-19 30Z',ice);
      p('M-55 13L-28 4L-19 5L-46 17L-40 12ZM-47-1L-28-1L-35 3ZM15 22L39 2L32 13ZM4 28L15 16L12 23Z',moon);
      p('M5-9L-8-18L7-12ZM13-3L29-11L27-9L21-4L12-1ZM-10 23L-1 14L-7 23Z',soot);
      o(25,-7.5,1.53,ice);o(-27,2,1,moon);o(-46,22,1.81,ice);
      break;
    }
    case 'flurry': {
      // A crescent with three counterstrokes, the last already on its return.
      o(0,0,35,soot);
      p('M18-39C-5-46-41-25-41 3C-40 36-1 56 30 30Q40 19 42 3C36 19 24 26 12 25L18 26C-13 29-30-9-5-30Q3-37 18-39Z',moon);
      p('M-38 3Q-37-25-9-31Q-30-22-29 3L-32-5L-34 13ZM-24 27L-19 30L-3 36L-10 36Z',blue);
      p('M-39 24Q-15 9 18-11L12-11L52-31L40-18L-27 17L-38 25Z',soot,soot,3.1);
      p('M-48 25Q8 3 53-33L37-16Q16-6-48 25ZM-43 35L45-14L32-1L1 11L6 6ZM-29 40L32-3L4 22Z',ice);
      p('M-41 30Q-11 13 42-11L14 7ZM19-27Q28-32 37-27L30-26Z',moon);
      spark(14,-17,.731,.34);spark(29,-29,.415,.16);o(-38,-20,1.45,moon);
      break;
    }
    case 'tide':
      p('M-39 24L-36-4L-27 4L-9-35L-12-9L17-47L10-21L48-43L26-17L44-26L11 10L31 6L7 26L-25 34Z',red,soot,2.2);
      p('M-27 22Q-18-3 9-29L-2-7L40-37L2 3L22-6L-8 23L-10 13L-23 31Z',moon);
      p('M-26 0L4 32L-8 29L15 37L-28 32L-42 16L-32 19L-37 4L-24 18Z',clay);
      spark(-14,10,1.28,.62);o(30,-5,2.37,moon);o(-40,-14,1.9,moon);break;
    case 'veil': {
      const mask=()=>{
        p('M-20-28L-9-17Q-3-22 10-17L16-31L23-6L14 16L5 23L0 25L-12 14L-20-1Z',moon,soot,2.3);
        p('M-19-26L-16-8L-9-12ZM20-28L14-15L18-12ZM-7-15L-6-8L-5-5L-3-11ZM-15-2Q-13 12-1 17L-6 10L1 6L-4-3L-7 3Z',red);
        p('M-15-8Q-8-8-2 0Q-11 1-15-8ZM4-1Q8-7 17-8Q12 0 4-1ZM-3 9L5 9L1 13ZM16 4L12 11L9 11Z',soot);
      };
      set(14,-8,1.164,.41,mask);set(-14,10,1.172,-.297,mask);
      p('M-39 26Q-29 39-11 46L-34 41ZM22-36L43-33L48-16L41-26Z',blue);break;
    }
    case 'undertow': {
      p('M-50 26C-11 25-40-11-6-33C21-50 46-23 41-3Q30-14 24-10C15-6 24 4 34 0Q23 17 5 6Q6 16-11 29L-14 23Q-27 39-50 26Z',ice,soot,3);
      p('M-48 23C-20 19-37-29 6-39L2-35Q28-40 40-17Q31-23 21-22L23-26Q9-26 2-15L1-21Q-12-16-18 2L-11-3Q-22 21-48 23ZM-37 40Q29 34 46-18Q32 34-37 40Z',moon);
      p('M-42-7L-37-30L-34-18L-24-31L-28-21ZM24 32L46 3L42 19Z',clay);
      spark(-6,10,.91,.4);spark(36,-23,.617,.05);break;
    }
    case 'hound':
      p('M-41-37L-18-23L-4-29L13-24L35-42L35-9L45 7L28 15L10 39L-10 40L-29 19L-43 10L-33-6Z',red,soot,2.42);
      p('M-5-41L6-25L0-13L14-21L5 1L-1 9L-14-6L-17-19L-8-16ZM-31-16L-40-34L-27-18ZM22-19L32-35L30-16Z',clay);
      p('M-34-9L-9 2L-15 12L-27 8ZM31-11L25 8L12 11L5 3ZM-15 21L-7 14L5 14L14 21L9 32L-1 28L-9 32Z',soot);
      p('M-25 0L-15 4L-19 8ZM25-1L15 7L21 6ZM-25 16L-15 24L-18 36ZM22 18L13 25L14 36Z',moon);break;
    case 'oil': {
      set(-1,1,1.03,.21,()=>{
        p('M-9-26H9L12-10C40 6 23 36 0 35C-29 35-41 2-12-11Z',moon,soot,2.52);
        p('M-26 1Q-11 8 2 1Q13-4 24 1Q23 29 0 30Q-26 30-26 1Z',crimson);
        p('M-5 25Q-18 14-7 4L-7 10Q1 4 1-6Q22 17 3 24L1 14Z',clay);
        p('M-14-27V-39H13V-27ZM-17-23H16V-17H-17Z',clay,soot,2.41);
        p('M-11-17Q-28-22-39-11Q-31-14-29-6L-11-17Z',red);
      });break;
    }
    case 'light':
      p('M-47 26Q3 17 45-31Q12 29-47 26ZM-23 16L11-20L36-32L21-15Z',moon);
      p('M-21 6L-3 27L-13 23L-27 37L-35 29L-23 16Z',ice);
      spark(16,-3,.755,.228);break;
    case 'heavy':
      p('M-16 1L13-34L36-38L30-10L0 19L-18 25L-23 33L-34 29L-13 13Z',moon);
      p('M-8 6L34-36L29-16L-1 15Z',clay);
      p('M-34-5L-14-2L4 14L10 34L-9 16L-25 36L-34 26L-17 10Z',red,soot,2.24);
      spark(-11,9,.81);break;
    case 'lock':
      p('M-42-1Q-20-33 0-28Q17-29 41-1Q20 31 1 28Q-19 31-42-1ZM-32-1Q-19 23-1 22Q14 22 33-1Q17-20 0-19Q-18-18-32-1Z',moon);
      o(1,1,13,red);o(2,1,8,soot);o(5,-5,4,moon);
      p('M-4-34L2-44L2-24ZM1 36L-1 46L-3 26Z',moon);break;
    case 'hand':
      p('M-32 9Q-38-7-15 0L-10 5V-24Q-6-37 0-24V-7Q13-15 19-4L29-2L23 31L-8 34Z',moon,soot,2.48);
      p('M-28-20Q-15-48 10-40L21-28Q-3-49-28-20ZM-26 5L-16 10L-11 21Z',clay);
      spark(16,-23,.66);break;
    case 'cash':
      p('M-23-23Q6-49 32-17C53 21 0 51-30 25Q-45-4-23-23ZM-11-10L10-14L13 10L-10 13Z',clay);
      p('M-22-15Q-6-34 17-23Q-13-27-23-2ZM-25 6Q-23 25 9 30L-18 27Z',moon);break;
  }
}

export function mark(d,id,x,y,r,alpha=1) {
  d.group(()=>d.c.drawImage(impression(id),-1.28*r,-1.28*r,2.56*r,2.56*r),x,y,0,alpha);
}

// Brush the shadow in the same direction as the blade. The light marks travel
// up from the heel when recovering, keeping each silhouette legible at zero.
export function stroke(d,x,y,w,h,color,angle=0,opacity=1) {
  d.group(()=>{
    const {path:p}=die(d.c);
    d.c.scale(w/100,h/24);
    p('M-42-9L-37-10L27-11L18-10L49-10L41-7L53-7L46-4L52-4L45-2L50-1L43 1L46 4L37 5L44 8L25 9L34 11L-30 10L-46 8L-37 7L-51 4L-43 2L-50 0L-40-2L-52-5L-42-5L-50-7Z',color);
    p('M-28-11.5L-9-12L24-12L-15-11.2ZM17 10L39 10L43 11L12 11.5ZM-38 10L0 12H-29ZM37-11L53-12L47-11Z',color);
  },x,y,angle,opacity);
}

export function ability(d,a,x,y,r,opts,time,shade=true) {
  const { c,group,text,glow }=d;
  const {fill=1,cast=0,ready,variant,seconds}=a;
  const q=min(1,max(0,fill)), bright=cast>0;
  const press=opts.held?.has(a.key);
  const t=opts.reduced?0:time;
  const tint=bright?'#ff9e4e':a.key==='art'||a.key==='dash'?ice:clay;
  const u=press?.9:1;
  group(()=>{
    if(shade) {
      glow(0,2,73,'#030818d9');
      stroke(d,-2,5,102,47,'#030b13',-.374,.74);
    }
    if(bright) {
      stroke(d,0,0,102,72,red,-.544,.938);
      glow(0,0,57,'#f078394d');
    } else if(press || ready) glow(1,1,51,tint+(press?'70':'32'));
    if(variant) mark(d,a.id,-9,5,49,.52);
    mark(d,a.id,0,0,51,q>=1?1:.26);
    if(q<1){
      group(()=>{
        const y=46-92*q;
        c.beginPath();c.moveTo(-61,y+12);c.lineTo(61,y-12);c.lineTo(61,62);c.lineTo(-61,62);
        c.closePath();c.clip();mark(d,a.id,0,0,51,.86);
      });
      stroke(d,0,46,79,3.2,'#f6eed85a',-.055);
      if(q>.01)stroke(d,-39*(1-q),46+2*(1-q),79*q,3.7,tint,-.055);
      if(seconds>0)text(seconds,1,3,29,moon,'center','latin',670,72,5.1);
    }
    if(bright) {
      const v=min(1,cast);
      stroke(d,-39*(1-v),46+2*(1-v),80*v,4.5,clay,-.055);
      glow(-39+78*v,45,11,'#ffe79ac8');
    } else if(ready && q>=1 && a.key==='art') {
      const alpha=opts.reduced?.59:.36+.31*cos(3.5*t);
      group(()=>die(c).spark(25,-29,.54),0,0,0,alpha);
    }
  },x,y,0,1,r*u/50);
}

export function cameo(d,p,x,y,r,time) {
  const { glow,group }=d;
  const flare=p.hp/p.maxHp<.27, parry=p.counter>0;
  group(()=>{
    const {path}=die(d.c);
    glow(3,2,74,'#040915e0');
    if(flare||parry) glow(0,-3,75,parry?'#f4c861b8':'#ed3625a9');
    group(()=>{
      path('M-13 20Q-36 13-48 8Q-60 4-74 9L-64 11L-79 15Q-68 14-51 18Q-40 23-27 26Z',crimson,soot,1.36);
      path('M-27 21Q-46 14-69 32L-56 30L-82 43Q-48 37-33 27L-47 37L-21 26Z',red,soot,1.35);
    },-4,1,sin(time*3.18)*.039);
    mark(d,'face',1,1,51.3);
    if(parry || p.hurt>0 || flare) {
      glow(18,8,parry?26:17,parry?'#fff29cce':'#ff7452ec');
      group(()=>die(d.c).spark(18,8,parry?.91:.58),0,0,0,parry?1:.75+.25*sin(time*5));
    }
    if(p.shield) for(let i=0;i<p.shield;i++){
      group(()=>path('M-38 12Q-31 47 13 46Q-6 54-23 43Q-39 34-38 12Z',ice),-5*i,3*i);
    }
  },x,y,0,1,r/50);
}
