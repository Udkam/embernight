import {woodcutPigment} from './woodcut-grain.js';
// Ink impressions are cut at 3x here, then composited into the UI at its own
// device scale. The paper grain stays on the drawing when a button moves.
const { sin, cos, PI, min, max } = Math;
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
function pigment(c,size,seed){
 const film=c.getImageData(0,0,size,size);
 woodcutPigment(film.data,size,seed);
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

// The same high knot, ginkgo comb, jade drop, brow mark and cloak appear
// in the full model. Keep the eyes and collar readable at HUD size.
export function pilgrim({path:p,dot:o}) {
  const skin='#f4ce9b',half='#c1805c',silk='#ff6544',hair='#1a2229';
  p('M-30-32Q-42-30-44-12Q-45-4-61 1Q-41 2-37-11L-40 3Q-25-5-24-23Z',red,soot,2.8);
  p('M-55 0Q-43-6-41-16Q-39-29-25-29Q-38-24-37-15Q-39-2-55 0Z',silk);
  p('M-30-35Q-36-53-17-59C4-63 10-47 2-35L-11-26Z',hair,soot,4);
  p('M-29-41Q-27-58-12-57Q-23-55-29-41ZM-21-41Q-22-55-8-56Q-16-52-21-41ZM-6-55Q3-50-1-42Z',steel);
  p('M-31-40Q-15-35 2-44L3-36L-24-29Z',red,soot,2);
  p('M-32-27L25-46',null,clay,3.8);
  p('M19-44L15-55L21-54L24-59L31-55L27-44L38-51L42-45L45-43L42-37L25-42Z','#74c5a4',clay,1.9);
  o(23,-43,4,clay);
  p('M-27 19Q-44 3-33-18Q-27-36-5-38C14-44 34-26 34-3L30 15L20 29L-18 35Z',hair,soot,4.2);
  p('M-17 13L17 21L14 33L25 42L-21 38Z',half,soot,2.6);
  p('M-18-8L2-26L19-26Q33-18 30-3L34 6L30 10Q29 16 20 25Q16 29 11 28Q-4 25-16 13Q-28 13-27 1Q-26-7-18-2Z',skin,soot,2.6);
  p('M-19-8L-7-15L-7 6Q-10 19 11 27Q-9 23-18 10L-25 5L-18 7ZM20-1L26 8L20 10L24 7Z',half);
  p('M-16-3Q-3-14 9-28Q25-27 32-9Q30-34 6-35Q-25-29-27-7L-19-9L-15 8Z',hair);
  p('M-29-11Q-26-33 5-33Q-15-30-29-11ZM-23-10Q-9-26 3-28L-12-17ZM13-31Q29-29 31-14Z',steel);
  p('M-11-6Q-15 6-8 19Q-18 6-12-9ZM-8-12Q-8-4-4 3Q-10-3-8-12Z',soot);
  p('M-5-4Q1-10 13-5L13-3Q4-6-5-4ZM21-5L30-8L30-5L21-3Z',soot);
  p('M-3 0Q3-2 13 2Q9 7 3 4ZM21 2L29-1L28 3L23 5Z',moon);
  p('M-5-1Q6-2 13 2L1 2ZM20 2L30-2L28 2Z',soot);
  o(7,2,2.65,soot,1.12);o(26,1,2.13,soot,1.18);
  p('M13 16L18 14L23 15Q19 21 13 16ZM16-9Q11-15 16-18Q21-15 16-9Z',crimson);
  o(-22,12,3,clay);o(-22,19,3.4,ice,1.47);
  p('M-27 22L-9 29L17 32L26 23L38 32L49 54L21 47L-1 58L-55 47L-36 35Z',crimson,soot,3.3);
  p('M-30 24Q-7 35 17 35L26 26L39 36L15 42L-13 37L1 46L-49 47Z',red);
  p('M-34 28L16 36L-16 34L-45 42ZM23 39L39 38L44 45Z',silk);
  p('M4 41L23 39M6 47L23 45',null,clay,2.55);
  o(5,41,2.2,moon);o(22,39,2.1,moon);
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
      if(seconds>0)text(seconds,1,3,min(38,max(29,970/r)),moon,'center','latin',670,81,5.1);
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

// Keep the cheek wave and the single broken ear at the scale of the HUD.
function martenPrint(d,time,pose,lookX=0,lookY=0,grin=0){
  const {path,dot}=die(d.c);
  const ink='#1d1b31',paper='#ffebcf',light='#ffe2a4',leaf='#e69b2b';
  d.group(()=>{
    path('M-20 25Q-41 12-71 21L-64 25L-71 31Q-40 27-21 36Z',leaf,ink,2);
    path('M-19 21Q-39 29-55 42L-46 42L-51 48Q-18 43-7 32Z','#b6631d',ink,2);
  },0,0,.044*sin(time*3.1)+(pose ? .42 : 0),1,pose ? .78 : 1);
  path('M-28 19Q-23 47-1 49Q19 49 28 21Z',ink);
  path('M-30 18Q-26 34 3 41L-1 34Q25 38 29 17Z',leaf,ink,2);
  d.group(()=>{
    path('M-32-6Q-44-27-35-46Q-22-44-10-29L12-29L21-37L24-33L25-40L38-44Q42-29 33-8Z',paper,ink,2.6);
    path('M-30-12Q-37-26-33-40Q-25-37-14-24ZM17-22L34-37Q38-28 30-11Z',ink);
    path('M-39 0C-39-40 30-46 40-7C52 34-27 47-39 8Z',paper,ink,2.77);
    path('M-37 8Q-20 30 14 23Q38 19 41 0C44 32-26 48-37 8Z','#e1bc9d');
    path('M-35-7Q-27-21-18-17Q-12-14-9-18Q-12-11-21-14Q-29-16-35-7ZM-34-3Q-29-12-20-11Q-29-8-34-3Z','#394171');
    path('M-25 4C-24-9 30-14 35 0C41 22-20 32-25 4Z','#161420','#bc8a56',1.4);
    if(pose==='sleep'){
      path('M-16 7Q-8 14 0 5Q-7 20-16 7ZM11 4Q20 10 28 1Q21 16 11 4Z',light);
    }else if(pose==='home'){
      path('M-16 11C-16 2-4-2 0 9Q-6 5-12 12Q-15 15-16 11ZM11 7C11-3 23-6 27 3Q21 1 15 8Q12 11 11 7Z',light);
    }else if(grin){
      // The lower lid rises with the empty paw, then opens on the glance.
      const c=d.c;
      const eye=(x,y,r,k)=>{
        const w=r*(1+grin),h=4*r*k/3,corner=y+r*grin,lid=y+h*(1-1.48*grin);
        c.beginPath();c.moveTo(x-w,corner);
        c.bezierCurveTo(x-w,y-h,x+w,y-h,x+w,corner);
        c.bezierCurveTo(x+w,lid,x-w,lid,x-w,corner);
        c.fillStyle=light;c.fill();
      };
      eye(-8+lookX,8+lookY,3.8,1.64);eye(20+lookX,4+lookY,3.53,1.6);
    }else{
      const k=1-.89*Math.exp(-((time%4.07-2.89)**2)*410);
      dot(-8+lookX,8+lookY,3.8,light,1.64*k);dot(20+lookX,4+lookY,3.53,light,1.6*k);
    }
  },0,-3,.037*sin(time*1.61));
}

// Pivot the branch at the trunk. The kit and its shadow ride the same fork.
// In the two letters this is a full-size illustration, not a second reveal.
function bough(d,b,sleep){
  const {path:p,dot,set}=die(d.c);
  set(54,9,1,-.25*b.bend,()=>{
    d.c.translate(-54,-9);
    p('M55 21Q41 7 27 10Q0 18-24 4L-41 5L-51 2L-31 0Q-43-8-46-24L-39-18Q-33-2-3-1Q26 2 38-15L42-14L35-3L54-12L48-4L41 0L58 6Z','#643730','#e2aa66',2.4);
    p('M45 7Q17 1-4 5L14 6Q-8 10-27 1M34 7L50 12M-39-6L-43-13',null,'#eab77d',1.6);
    p('M-34-5L-28-8L-26-2L-32-1Z','#fff0d5','#3c3240',1);
    dot(-2,0,21,'#301e32',.16);
    set(0,-17*(1-b.land),1,-.18*(1-b.land),()=>{
      p('M-21-4C-22-29 21-29 16-13C30-15 15-31 29-35C49-26 38 4-2 0Z','#303155','#e4ad70',2);
      p('M0-2Q19-1 33-18Q29-5 7-2Z','#686791');
      p('M37-23Q30-28 25-21L23-25L18-21Q13-28 22-34Q34-40 37-23Z','#ffeed3','#211933',1.5);
      set(-8,-22,.54,sleep?.31:-.14,()=>martenPrint(d,0,sleep?'sleep':'garden',0,2));
      for(const x of [-18,-3]){
        dot(x,-2,6,'#e8ac71',.86);dot(x,-2,4.6,'#262746',.81);
        set(x,-2,1,0,()=>p('M-2 3V1M1 3V1',null,'#e8ac71',.82));
      }
    });
  });
}

// The damp copybook is seen over the water. Keep the unfinished bottom
// stroke and its three-frame echo separate from the carved part of 回.
function copybook(d,b){
  const {path:p,dot,set}=die(d.c);
  const ink='#252137';
  p('M-16-4L80-13L97 54L86 58L89 67L-2 77Z','#c48b53',ink,3);
  p('M-16-4L78-11L89 59L-4 70Z','#f9deb0',ink,2.6);
  p('M-9 1L72-5L80 53L1 64ZM68 0L73 32M1 5L6 40',null,'#ca925b',1.3);
  p('M10 7L17 10L17 48L12 55L9 47ZM16 10L52 5L60 9L57 50L50 51L51 13L17 15ZM23 20L43 17L46 20L44 40L22 42ZM28 25L29 36L39 35L39 24Z',ink);
  if(b.reach)set(10,49,1,-.059,()=>{
    d.c.scale(b.reach,1);
    p('M0-1L39-3L47-5L52 1L45 4L8 5L3 7Z',ink);
  });
  set(68,41,.8,-.27,()=>{
    p('M-6 4Q-1-6 5 1Q10 10-5 8Z','#a03422');
    for(const x of [-6,0,6])dot(x,x?-3:-6,2.31,'#a03422',1.32);
  });
  if(b.echo)set(11,83,1,-.059,()=>{
    d.c.scale(b.echo,1);
    p('M0 0L27-3L20 0L52-2L42 3L11 4ZM8 9L34 6L31 10Z','#a8d9c3');
  });
}

// Cache only fixed contours. Bend sleeves directly on the canvas so no
// per-frame coordinates are retained in the die cache.
export function martenLeaf(d,page,b){
  const {path:p,dot,set}=die(d.c);
  const ink='#121328',coat='#262746',silk='#41456c',rim='#ddac76';
  const wave='#89bfb8',ivory='#ffeed3',gold='#f4b844';
  const north=page==='Petals',east=page==='Dewfall',pool=page==='Aurora';
  const knock=pool&&!b.home,walk=pool&&b.home;
  function flower(){
    for(let i=0;i<5;i++)set(0,0,1,(i+.11)*2*PI/5,()=>{
      p('M0 3C-11-3-11-18-3-23Q1-26 6-20C12-10 7-2 0 3Z','#fff7e6','#733f38',1.64);
      p('M0 2Q-8-7-4-18Q-5-9 1-6L3-11Q4-4 0 2Z','#f1b48c');
    });
    dot(0,0,5.77,'#a34c2a');dot(0,-.58,4.41,gold);
    dot(-1.57,-2.68,1.68,'#fffad6');
  }
  function tail(){
    const size=knock?.65+.34*b.lift:north?.76:.89;
    const angle=knock?-.46*(1-b.lift)-.08*b.recoil:north?.32:east?-.39:walk?-.14:.08;
    set(-25,36,size,angle,()=>{
      d.c.translate(25,-36);
      p('M-25 36C24 54 82 33 68-4C55-30 77-54 101-43C146-21 125 43 67 58Q19 71-30 51Z',coat,rim,3);
      p('M-24 44Q67 64 87 9Q115 9 117-20C136 23 81 80-26 52Z',ink);
      p('M-2 44C59 44 81 20 70-4Q89-4 91 9C86 32 49 52-2 44ZM42 56Q90 47 109 20Q91 53 42 56Z',silk);
      p('M122 0Q110-21 92-11L86-17Q79-10 64-16Q57-24 47-17C45-47 84-61 108-40Q125-26 122 0Z',ivory,ink,3);
      p('M49-21Q62-37 89-24L86-30Q108-24 117-13Q108-20 92-12L86-18Q79-12 65-17Q58-25 49-21Z','#dfb698');
      if(knock&&b.reveal>0)set(79,-36-14*b.reveal,1.04*b.reveal,-.15,flower);
    });
  }
  function limb(x,y,ex,ey,wx,wy,width){
    const c=d.c;
    c.beginPath();c.moveTo(x,y);
    c.lineTo(ex+.33*(x-ex),ey+.33*(y-ey));
    c.quadraticCurveTo(ex,ey,ex+.33*(wx-ex),ey+.33*(wy-ey));
    c.lineTo(wx,wy);
    c.strokeStyle=rim;c.lineWidth=width+4.5;c.stroke();
    c.strokeStyle=coat;c.lineWidth=width;c.stroke();
    set(ex,ey,Math.hypot(wx-ex,wy-ey)/30,Math.atan2(wy-ey,wx-ex),()=>{
      p('M1-3Q12-7 26-4L17-2L20 0Z',silk);
    });
  }
  function arm(side,ex,ey,wx,wy,angle,hand,between){
    limb(-27+side*18,7,ex,ey,wx,wy,15);
    // The turned paw crosses the scarf while the shoulder stays underneath.
    if(between)between();
    set(wx,wy,1,angle,()=>{
      if(hand==='open'){
        p('M0 0Q-7-15 0-16L8-9L14-15Q21-18 20-11Q28-14 25-6Q31-5 23 1Q19 8 6 7Z',coat,rim,2.4);
        p('M5-1Q10-7 16-4Q17 0 12 3Q7 5 5-1Z','#ce886e');
        p('M20-10L16-7M24-6L20-3',null,rim,1.6);
      }else if(hand==='write'){
        p('M-4-7Q3-15 14-11Q20-10 19-5Q29-4 26 1L20 3Q15 13 1 8L-3 4Z',coat,rim,2);
        p('M12-5L18-5M14 3H20',null,rim,1.4);
        dot(26,0,2.65,ink);
      }else{
        p('M-4-7Q1-15 11-11Q17-13 18-7Q24-6 21 1Q20 12 3 9L-4 5Z',coat,rim,2.3);
        p('M16-6L11-5M19 0L14 1',null,rim,1.7);
      }
    },side);
  }
  function body(){
    if(walk){
      // Keep the trailing foot planted in page space as the leading foot lifts.
      for(const side of [-1,1]){
        const x=(side<0?-53-26*b.stride:-9)+24*b.step;
        const y=66-(side<0?48*b.stride*(1-b.stride):3);
        limb(-28+side*16,41,x-9-7*b.step,53,x,y,18);
        set(x,y,1,0,()=>{
          p('M-10-5Q-23-3-19 6Q-14 12 6 8Q12 4 9-5',coat,rim,2.5);
          p('M-15 6L-13 2M-9 7L-8 3',null,rim,1.65);
        });
      }
      p('M-51 1Q-24-14-2 7L3 44Q-24 56-57 42Z',coat,rim,2.7);
    }else{
      p('M-51 1Q-24-14-2 7L1 38Q14 53 6 65C26 70 19 79-6 76Q-13 75-21 51L-33 50Q-36 67-49 73C-74 79-79 67-61 63Q-67 54-54 36Z',coat,rim,2.7);
      p('M-58 64Q-46 59-43 44L-22 48L-32 51Q-37 67-50 72L-64 71ZM-12 48Q-2 58 5 61L4 67L14 72L-6 74Z',ink);
    }
    // The hook stays on the right hip, independent of either wrist.
    p('M-55 27Q-33 35 1 24L2 34Q-28 46-57 37Z','#9e582b',ink,2.8);
    p('M-45 32Q-21 37-5 29M-16 29L-16 37L-9 36L-10 28Z',null,rim,2);
    p('M-50 31L-48 41L-55 49Q-57 66-79 65Q-67 59-69 45L-61 49L-54 41L-56 30Z',ivory,ink,2);
    p('M-60 33L-53 22L-44 30L-50 41Z',gold,ink,2.7);
    p('M-55 34L-50 30M-58 47L-53 48',null,'#8b461e',2.43);
  }
  function deny(side,between){
    const pull=side>0?b.recoil:0;
    const ex=-27+side*(26+12*b.open-2*pull);
    const wx=-27+side*(15+40*b.open-20*pull);
    arm(side,ex,28-5*b.open+8*pull,wx,34-15*b.open+3*pull,
      side*(1.13*(1-b.open)-.13-2.22*pull),b.open>.35&&pull<.65?'open':'fold',between);
  }
  function act(){
    tail();
    const tucked=knock&&b.open<=.35;
    if(tucked){deny(-1);deny(1);}
    body();
    if(knock){
      const tilt=.12*b.hide-.28*b.shake-.12*b.recoil;
      const grin=.73*b.open*(1-b.glance);
      const face=()=>set(-26+6*b.recoil,-39+8*b.hide,1.38,tilt,
        ()=>martenPrint(d,0,'garden',5.6*b.glance,-1.5*b.glance,grin));
      if(tucked)face();
      else{deny(-1);deny(1,face);}
    }else if(north){
      arm(-1,-60,25,-45,29,-2.5,'fold');
      set(-31,-30,1.24,.11+.2*b.touch,()=>martenPrint(d,0,'garden',4,-2));
      arm(1,15+11*b.touch,22-31*b.touch,9+15*b.touch,11-51*b.touch,-1.1-.94*b.touch,'fold');
    }else if(east){
      arm(-1,-63,23,-54,40,-2.95,'fold');
      set(-32+9*b.reach,-43+5*b.reach,1.27,.23+.08*b.reach,
        ()=>martenPrint(d,0,'garden',2+3*b.reach,3.3));
      copybook(d,b);
      const x=10+52*b.reach-63*b.withdraw,y=49-3*b.reach+4*b.withdraw;
      arm(1,-24+34*b.reach-43*b.withdraw,28,x-26,y,0,'write');
    }else if(walk){
      arm(-1,-64,17,-71+2*b.step,28,-.78,'fold');
      arm(1,5,27,20+8*b.step,40,.56,'fold');
      set(-23+6*b.follow,-36-11*b.stride*(1-b.stride),1.34,.17+.2*b.follow,
        ()=>martenPrint(d,0,b.follow>.85?'home':'garden',4,3.4));
    }else{
      arm(-1,-55,25,-42,26,-2.72,'fold');
      arm(1,3,28,-11,24,-2.53,'fold');
      set(-24,-35,1.38,.17,()=>martenPrint(d,0,'garden',-3,3));
    }
  }
  p('M-98 66Q-31 54 101 63L84 69L98 72L90 78L85 83Q68 110 30 114L20 117L-27 115L-14 110L-74 94L-55 90L-91 80L-73 75Z','#204451');
  p('M-93 73Q-45 65 12 73M-72 85Q-39 92 16 84M53 76L95 73M-49 103L-11 105',null,wave,2.2);
  const nest=page==='Nest'&&b.home;
  if(page==='Bough'||nest){
    p('M102 38Q87 22 86-9L77-32L50-50L32-82L57-56L73-47L57-86L36-101L60-93L62-108L66-88L88-41L99-62L96-44L111-48L93-35Q91-9 115 7L109 15L118 25Z','#543439','#d4975d',2.4);
    p('M104 17Q92-2 90-23M88-19L83-38M73-41L51-54L41-70',null,'#e1ac69',2.1);
    set(-2,20,1.94,-.08,()=>bough(d,{land:1,bend:.49},nest));
    if(nest){
      // The last letter lays the bare bough across its wet reflection.
      p('M-53 89L-29 91Q-4 94 21 83L17 80Q43 73 79 77L70 82L49 81L58 84L28 85Q-14 102-53 89Z','#354054','#bb9871',1.6);
      p('M-22 96L-3 94M57 77L74 79M-43 89L-29 92',null,wave,2.9);
    }
  }else{
    dot(-29-18*b.step,76,42,ink,.16);
    if(north){
      p('M62-119C72-84 122-58 108-16C92 34 8 21 9-32Q10-60 37-81Q55-96 62-119Z','#234556','#93cbb8',2.6);
      p('M19-32Q23-62 51-80Q33-56 30-45ZM70-85Q100-62 102-28Q96-55 70-85Z','#d3dec0');
      set(56,-29,.9,0,()=>bough(d,b,false));
      set(-29,10,.85,0,act);
    }else set(walk?9-24*b.step:0,0,1,0,act);
  }
  if(walk||nest){
    set(nest?24:55-24*b.follow,nest?85:77+7*b.follow,1,0,()=>{
      p('M-49-2Q-50-11-19-13M21-13Q42-10 28-1M-44 9Q-32 18 4 14L8 12',null,wave,2.5);
      set(0,0,.99,.14,flower);
      p('M-39 5L-8 3L-15 7L-40 8ZM7 10L24 5L20 10ZM-29 16L6 15L-10 19Z','#407c82');
      p('M-25 6L-4 4M9 10L21 7M-15 17L3 16',null,'#f2e4b9',1.77);
    });
  }
}

export function cameo(d,p,x,y,r,time,spring=false) {
  const { glow,group }=d;
  const flare=p.hp/p.maxHp<.27, parry=p.counter>0;
  group(()=>{
    const {path}=die(d.c);
    glow(3,2,74,'#040915e0');
    if(flare||parry) glow(0,-3,75,parry?'#f4c861b8':'#ed3625a9');
    if(spring)martenPrint(d,time);
    else{
      group(()=>{
        path('M-13 20Q-36 13-48 8Q-60 4-74 9L-64 11L-79 15Q-68 14-51 18Q-40 23-27 26Z',crimson,soot,1.36);
        path('M-27 21Q-46 14-69 32L-56 30L-82 43Q-48 37-33 27L-47 37L-21 26Z',red,soot,1.35);
      },-4,1,sin(time*3.18)*.039);
      mark(d,'face',1,1,51.3);
    }
    if(parry || p.hurt>0 || flare) {
      glow(18,8,parry?26:17,parry?'#fff29cce':'#ff7452ec');
      group(()=>die(d.c).spark(18,8,parry?.91:.58),0,0,0,parry?1:.75+.25*sin(time*5));
    }
    if(p.shield) for(let i=0;i<p.shield;i++){
      group(()=>path('M-38 12Q-31 47 13 46Q-6 54-23 43Q-39 34-38 12Z',ice),-5*i,3*i);
    }
  },x,y,0,1,r/50);
}
