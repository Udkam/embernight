// The title-screen record player. All arrangements use the real game
// buses. Use the post-volume frequency bins for the dancing gilt edge.
import { program, takes, tempo } from './music.js';
import { dusk, grain, penline, returnMark, seal, wake, gold, paper, ink, muted } from './printing.js';
import { die, stroke, mark } from './woodcut.js';
import { sleeve } from '../ebb/sleeve.js';

const { cos,sin,PI,min,max,round }=Math;
// A pressing belongs to its composition. Index-based art used to crash
// the turntable as soon as later pieces appeared on the fifth sleeve.
const pigment={
 shore:['#174552','#78e3d5','undertow'],teeth:['#62251b','#ff8d50','hound'],
 quay:['#5a3622','#ffc564','cash'],rain:['#59233f','#ff98bc','veil'],wash:['#18423e','#d5e4a3','flurry'],
 fordWay:['#6b4026','#ffbd76','face'],washWay:['#224036','#cdf6cd','light'],veilWay:['#6c1939','#ffb39f','veil'],
 clayWay:['#62301d','#ffbd76','oil'],ropeWay:['#214469','#adefff','tide'],cogWay:['#504526','#edcc64','lock'],
 skyWay:['#372456','#dcc4ff','guard'],vowWay:['#673427','#ffdc81','hand'],
 postWay:['#753522','#ffb47b','post'],paneWay:['#184856','#80eddf','pane'],teaWay:['#445326','#e1ed98','tea'],
 lungWay:['#12314a','#92dcff','lung'],lionWay:['#741e1b','#ffa855','lion'],seedWay:['#533e54','#ffc3d3','seed'],
 bowlWay:['#613629','#ffdf9e','bowl'],washPaperWay:['#22424a','#e2e4bb','light'],
 scaleWay:['#544332','#e8c180','lock'],hemWay:['#512e3d','#eccaa0','veil'],
 runnelWay:['#1d3c40','#f5cf90','runnel'],
 bankOpen:['#234457','#efdb9f','sixQuay'],
 bookBefore:['#384251','#f1d7a2','namelessFolio'],
};
export const albumPalette=key=>pigment[key]||pigment.shore;

function turntable(d,x,y,r,palette,time,quiet,bands) {
  const {path:p,set,spark}=die(d.c);
  const [dark,bright,stamp]=palette;
  const {circle,arc,segment}=d;
  const metal='#c0804b',black='#040b16',steel='#213448',light='#ffe3a8';
  const speed=time;
  set(x,y,r/173,0,()=>{
    d.glow(0,0,254,dark+'c6');
    circle(7,15,179,'#030812cf');
    circle(0,2,175,metal,ink,5);
    circle(0,0,170,black,light,2);
    for(let j=0;j<10;j++)circle(0,0,80+j*8,null,j%3?'#3e5c71':'#213e59',.82);
    for(let k of [0,PI]) {
      set(0,0,1,-.48+k,()=>{
        p('M-58-150Q-4-175 52-153L0 0Z','#9fced116');
        p('M-41-157L-22-161L0 0Z','#b6f8ee18');
        arc(0,0,116,4.154,4.651,'#86acb2',1.57);
        arc(0,0,122,4.377,4.787,'#95cdd9',1);
      });
    }
    set(0,0,1,speed*.956,()=>{
      for(let k=0;k<8;k++)set(0,0,1,k*PI*.25,()=>{
        p('M-14-147L21-151L3-154L38-156L53-140L6-148Z',k%2?steel:dark);
        p('M-7-141L-1-149L5-141L0-131Z',light);
      });
      circle(0,0,76,dark,light,2.86);
      circle(0,0,67,ink,bright,2);
      circle(0,0,60,dark);
      for(let i=0;i<3;i++)arc(0,0,72,2.094*i,2.094*i+1.774,bright,2.9);
      grain(d,-59,-59,118,118,.29);
    });
    if(!sleeve(d.c,stamp,bright,speed))mark(d,stamp,0,-1,46);
    for(let i=0;i<96;i++){
      const a=i*PI/48-PI/2;
      const unit=i>=48?95-i:i;
      const bin=1+round(144**(unit/47));
      const level=quiet||!bands ? 0 : (bands[bin]+bands[bin-1])/(2*255);
      const b=183+level**1.5*28;
      segment(cos(a)*172,sin(a)*172,cos(a)*b,sin(a)*b,i%4?bright+'b1':light,2.51);
    }
    // Bent brass pickup arm. Lift it away when the preview is silent.
    set(160,-119,1,(quiet?-.474:.027)+.057*sin(speed*.542),()=>{
      circle(0,0,28,steel,ink,5);
      circle(0,0,21,metal,light,3);
      p('M-3 0L-8 94L-60 162L-50 167L4 99L5 0Z',metal,ink,5);
      p('M-3 4L-6 98L-57 160L-1 100L3 4Z',light);
      p('M-34 133L-66 156L-78 186L-53 186L-18 145Z',gold,ink,4);
      p('M-36 144L-61 160L-67 179L-55 179L-28 150Z',dark);
      circle(0,0,12,steel,ink,3);
      circle(-4,-4,5,light);
      spark(-69,180,1.231,.274);
    });
  });
}

export function listeningLayout(L) {
  const {w,h,mx,small}=L;
  const stack=w<751, narrow=stack && h<752;
  const top=small?76:109;
  const bottom=h-(small?53:76);
  const area=bottom-top;
  const left=max((w-1397)*.5,0), room=w-2*left;
  const listW=stack?w-41:min(632,room*.469);
  const cx=stack?mx:left+room*.722;
  const limit=min(82,(area-84)/6);
  const step=stack?min(narrow?67:81,(area-(narrow?0:min(w*.585,area*.317))-66)/6):limit;
  const rows=step*6;
  const first=stack?bottom-rows+.5*step:(top+bottom+84-rows+step)*.5;
  const x=stack?narrow?max(L.portrait?114:191,mx-99):mx:left+room*.251;
  const y=stack?narrow?top*.494:(top+first-.5*step-67)*.5:top+area*.421;
  const radius=stack?narrow?top*.318:min((y-top)*.793,148):min(room*.151,area*.323,220);
  const rackTop=first-step*.5;
  return {stack,narrow,top,bottom,step,first,cx,listW,radius,x,y,rackTop};
}

export function player(d,m,L,opts) {
  const {w,h,mx,small}=L;
  const {text,region}=d;
  const {stack,narrow,top,step,first,cx,listW,radius,x,y,rackTop}=listeningLayout(L);
  const song=program[m.song],cue=song.mixes[m.mix];
  const palette=albumPalette(song.mixes[0]),[dark,tint]=palette;
  const quiet=m.silent||opts.noMusic;
  const t=opts.reduced||quiet?0:(m.elapsed||0);
  const accent='#ad3221';
  dusk(d,L,t,.872);
  d.rect(0,0,w,h,'#030c16a9');
  wake(d,x,y+radius*.49,stack?w*1.4:radius*4.394,radius*1.42,dark,t,.69);
  const titleX=narrow?max(mx+20,x+98):mx, titleY=top*.511;
  const size=small?39:56;
  text(m.title,titleX-8,titleY,size,paper,'center','title',510,size*2.15);
  seal(d,'试听',titleX+1.14*size,titleY,size*.31);
  returnMark(d,m,L,opts);
  turntable(d,x,y,radius,palette,t,quiet,opts.bands);
  region('listen',x-radius,y-radius,2*radius,2*radius,quiet?'播放':'静音',{round:true});
  const playState=opts.noMusic?'配乐已关闭':m.silent?'试听已静音':tempo(cue)+'  BPM';
  if(!stack) {
    const titleAt=y+radius*1.309+22;
    text(song.title,x,titleAt,min(41,radius*.232),paper,'center','serif',642,w*.381,4.17);
    text(playState,x,titleAt+min(43,radius*.254),19.47,tint,'center','body',613,228,2.13);
  } else if(quiet){
    const cx=narrow?w-61:x,cy=narrow?titleY:y;
    stroke(d,cx,cy,111,35,ink,.021);
    text(playState,cx,cy,16.622,paper,'center','body',548,96);
  }
  const fx=small?20.336:22.91;
  const pitch=min(155,listW*.316),mixY=rackTop-(small?32:39);
  const captions=song.takes||takes;
  for(let i=0;i<captions.length;i++){
    const tx=cx+(i-1)*pitch,key='mix/'+i,lit=i===m.mix;
    if(lit){
      stroke(d,tx,mixY,pitch*.857,fx*1.831,dark,-.056);
      penline(d,tx,mixY+fx*.906,pitch*.51,tint,2.361);
    }
    text(captions[i],tx,mixY,fx,lit?tint:opts.hover===key?paper:muted,'center','serif',632,pitch*.861,3.04);
    region(key,tx-pitch*.483,mixY-25,pitch*.966,50,captions[i]);
  }
  const tx=cx-listW*.5, end=tx+listW;
  const fs=min(31.2,step*.413,listW*.063);
  const width=5,start=Math.floor(m.song/width)*width;
  for(let i=start;i<Math.min(program.length,start+width);i++){
    const rowY=first+(i-start)*step,row=program[i];
    const on=i===m.song, hot=opts.hover==='#'+i;
    if(on)stroke(d,cx,rowY,listW*1.05,step*.82,m.index===i?accent:dark,-.021);
    else if(hot)stroke(d,cx,rowY,listW,step*.744,'#263847',-.015);
    if(!on && i!==m.song+1)penline(d,cx,rowY-step*.5,listW*.902,'#48747a69',1.7);
    text(String(i+1).padStart(2,'0'),tx+listW*.068,rowY,fs*.648,on?paper:gold,'center','latin',600,listW*.118,1.119);
    text(row.title,tx+listW*.156,rowY,fs,hot||on?paper:'#cfdbd7','left','serif',652,listW*.465,2.778);
    text(row.place,end-listW*.075,rowY,fs*.704,on?paper:muted,'right','body',562,listW*.269,1.82);
    if(on){
      const u=end-listW*.033;
      if(quiet) d.shape([[u-5,rowY-8],[u+7,rowY],[u-5,rowY+8]],paper);
      else for(let j=0;j<3;j++){
        const v=4+(opts.bands?.[3+j*7]??0)*.036;
        d.segment(u+(j-1)*5,rowY-v,u+(j-1)*5,rowY+v,paper,2.32);
      }
    }
    region('#'+i,tx,rowY-step*.477,listW,step*.954,row.title+'　'+row.place+(on?quiet?'　播放':'　静音':''));
  }
  const n=program.length,foot=first+step*width;
  const focus=m.index===n;
  if(focus)stroke(d,cx,foot,listW*.598,step*.694,accent,-.031);
  else penline(d,cx,foot-step*.452,listW*.871,'#886747');
  text('制作与署名',cx,foot,min(21.13,step*.362),focus||opts.hover==='#'+n?paper:gold,'center','serif',607,listW*.573,2.153);
  region('#'+n,tx,foot-step*.48,listW,step*.96,'查看制作与署名');
  // Five records at a time, large touch targets even in portrait.
  for(const i of [-1,1]){
    const px=cx+listW*.405*i;
    const key=i<0?'disc/prev':'disc/next';
    const page=Math.floor(m.song/width)+1;
    text(i<0?'〈 '+page:' '+Math.ceil(n/width)+' 〉',px,foot,min(22,step*.37),opts.hover===key?paper:tint,'center','serif',573,listW*.185);
    region(key,px-listW*.095,foot-step*.48,listW*.19,step*.96,i<0?'上一面':'下一面');
  }
  const command=focus?'查看':m.silent?'播放':'静音';
  const hint=opts.touch?'点曲名试听　　点唱片切换静音':
    '↑ ↓  选曲　　 ← →  段落　　 '+(opts.pad?'A':'Enter')+'  '+command+'　　 '+(opts.pad?'B':'Esc')+'  返回';
  text(hint,mx,h-(small?22:36),small?16.2:18.42,muted,'center','body',548,w-24,1.09);
}
