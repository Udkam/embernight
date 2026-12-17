// Brush layers shared by the theatre, reward prints and the pause leaf.
// Motifs are absolute paths. Only static paths are cached.
import { die } from './woodcut.js';
import { clamp } from '../land.js';

export const paper='#fbefd7', gold='#e7b674', ink='#090f1c', blue='#99c9ce',
  vermilion='#bc3b27', pale='#fae2b5', muted='#aec5c8';
export const ease=q=>clamp(q)**2*(3-2*clamp(q));
const {sin,cos,max}=Math;
let fibre;

export function grain(d,x,y,w,h,amount=1) {
  if (!fibre) {
    const sheet=document.createElement('canvas');
    sheet.width=sheet.height=296;
    const c=sheet.getContext('2d'), n=sheet.width;
    const img=c.createImageData(n,n);
    let seed=57601;
    const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>8)/16777216;
    for(let j=0;j<n;j++) {
      const streak=roll()-.5;
      let grain=roll()-.5;
      for(let i=0;i<n;i++){
        if(roll()<.113)grain=roll()-.5;
        const k=(j*n+i)*4;
        const v=(roll()-.5)+streak*.182+grain*.491;
        img.data[k]=v>0?228:12;
        img.data[k+1]=v>0?213:12;
        img.data[k+2]=v>0?164:22;
        img.data[k+3]=Math.abs(v)*(v>0?38:97);
      }
    }
    c.putImageData(img,0,0);
    for(let i=0;i<132;i++){
      const x=n*roll(),y=n*roll();
      c.strokeStyle=i%3?'#fff2cd27':'#13101848';
      c.lineWidth=.26+roll();
      c.beginPath();c.moveTo(x,y);c.lineTo(x+10*roll(),y+2-4*roll());c.stroke();
    }
    fibre=sheet;
  }
  const c=d.c;
  d.group(()=>{
    c.fillStyle=c.createPattern(fibre,'repeat');
    c.fillRect(x,y,w,h);
  },0,0,0,amount);
}

export function seal(d,label,x,y,size=18) {
  const {path}=die(d.c);
  const height=size*(label.length+.66), width=size*1.54;
  d.group(()=>{
    d.group(()=>{
      d.c.scale(width/28,height/46);
      path('M-14-23L-3-22L9-23L14-21L13-8L14-4L13 20L11 23L-13 22L-14 13L-13-8Z','#9a281e','#e06443',1.33);
      path('M-11-18L-11-20L9-20L11-17L10 2M10 7L10 19L-10 20V10M-11 7V-14M-5 20L6 19',null,'#ff9068',.934);
    });
    for(let i=0;i<label.length;i++){
      d.text(label[i],0,size*(i-(label.length-1)*.5),size,paper,'center','kai',700,size*1.17);
    }
  },x,y,.056);
}

export function returnMark(d,m,L,opts,keyHint=true) {
  if(!m.back)return;
  const x=L.portrait?37:48,y=L.small?39:49;
  d.icon('back',x,y,16.7,opts.hover==='back'?gold:paper);
  if(!L.portrait)d.text((!keyHint||opts.touch?'':opts.pad?'B  ':'Esc  ')+'返回',x+26,y,17.1,paper,'left','serif',590,93,2.17);
  d.region('back',x-31,y-31,L.portrait?66:144,62,'返回');
}

// A stroke pulled by hand. The pressure is different on either end.
export function penline(d,x,y,w,c=gold,h=1.57) {
  d.group(()=>{
    d.shape([[-.505*w,0],[-w*.349,-.43*h],[-.174*w,-.17*h],[w*.21,-.56*h],[.178*w,-.35*h],
      [w*.512,-.26*h],[w*.362,.542*h],[-w*.12,.23*h],[-w*.241,.54*h]],c);
    d.shape([[w*.153,h*.935],[w*.408,h*.647],[w*.34,h*1.42]],c);
  },x,y);
}

// Use the same line breaks all the way through the transition. Prefer whole
// phrases and keep Chinese punctuation attached to the preceding line.
export function verse(d,s,maxWidth,size,limit=3,font='body',weight=500){
  let lines=d.lines(s,maxWidth,size,font,weight);
  if(!lines.length) return {lines,size};
  for(let i=0;i<10 && lines.length>limit;i++){
    size*=.949;
    lines=d.lines(s,maxWidth,size,font,weight);
  }
  if(lines.length===2 && !s.includes('\n')) {
    let best=Infinity;
    for(let j=1;j<s.length;j++){
      if(/^[），。？！：；」』、】\d]/.test(s.slice(j))||/[「『（【\d]$/.test(s.slice(0,j)))continue;
      const parts=[s.slice(0,j).trim(),s.slice(j).trim()];
      const widths=parts.map(v=>d.c.measureText(v).width);
      if(max(...widths)>maxWidth)continue;
      const cost=Math.abs(widths[0]-widths[1])+(/[。？！；，、]/.test(s[j-1])?0:5.3*size);
      if(cost<best){best=cost;lines=parts;}
    }
  }
  return {lines,size};
}

export function stanza(d,s,x,y,maxWidth,fs,color=muted,align='center',limit=3,font='body',step=1.49,weight=500){
  const {lines,size}=verse(d,s,maxWidth,fs,limit,font,weight);
  lines.forEach((row,i)=>d.text(row,x,y+i*step*size,size,color,align,font,weight,maxWidth));
  return lines.length;
}

export function wake(d,x,y,w,h,color='#406b70',t=0,amount=1) {
  const {path:p}=die(d.c);
  d.group(()=>{
    d.c.scale(w/308,h/78);
    for(let i=0;i<4;i++) d.group(()=>{
      p('M-172 22Q-136 28-108 17Q-67-1-42 13T16 17Q65-11 90 5Q112 20 148 8L171 3Q120 28 93 13Q59 3 41 13T-27 27Q-69 6-91 14Q-118 30-172 22',color);
      p('M-151 30Q-111 30-81 20T-23 32Q26 48 57 21Q14 45-28 27Q-63 13-87 19T-151 30',color);
    },sin(i*7.77+t)*13,14*i-21,0,1-i*.211);
  },x,y,0,amount);
}

export function dusk(d,L,t,shade=.86) {
  const {w,h}=L;
  d.rect(0,0,w,h,d.linear(0,0,0,h,[[0,'#020917f8'],[.3,'#071321d2'],[.61,'#07111ecf'],[1,'#030917f5']]));
  d.glow(w*.51,h*.33,max(h*.89,w*.39),'#12424b64');
  d.group(()=>{
    wake(d,w*.24,h*.875,w*.71,h*.204,'#5a969b',t*.27,.24);
    wake(d,w*.789,h*.836,w*.76,h*.33,'#639ba3',t*.257,.169);
    for(let j=0;j<67;j++){
      const a=j*34.211;
      const x=w*(.51+.493*sin(a+t*.011));
      const y=h*(.544+.465*cos(a*3.81+t*.041));
      const n=.544+.456*sin(a+t*1.24);
      d.segment(x-3*n,y+4*n,x+2*n,y-3*n,j%3?'#d0ae6d70':'#40898c9c',.78+n);
    }
  },0,0,0,shade);
}
