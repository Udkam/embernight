import { clamp, areas } from '../land.js';
import { printScene, tones } from './talismans.js';
import { stroke } from './woodcut.js';
import { dusk, ease, ink, gold, muted, paper, pale, penline, returnMark, seal, stanza } from './printing.js';

const {min,max}=Math;
export const prints=(m)=>m?.type==='spoils'||m?.type==='choice'||m?.type==='forms';

export function spacing(L,count) {
  const {mx,w,h,portrait}=L;
  const side=w<max(747,count*292);
  const cap=min(portrait?177:188,h*.228);
  const base=h-min(portrait?105:115,h*.136);
  const height=base-cap;
  const pitch=side?min(height/count,234):min(369,(w-61)/max(2,count));
  const width=side?min(665,w-31):pitch-19;
  const tile=side?pitch-5:min(height,531);
  const y=(cap+base)*.5;
  const cells=Array.from({length:count},(_,i)=>{
    const shift=pitch*(i-(count-1)*.5);
    return {x:side?mx:mx+shift,y:side?y+shift:y,width,tile};
  });
  return {side,cap,base,cells};
}
function strip(d,m,opts,index,cell,on,t) {
  const {x,y,tile:h,width:w}=cell;
  const it=m.items[index], id=it.key.split('/').at(-1);
  const tint=tones(id)[2];
  const {rect,group,text,linear}=d;
  const big=h>417;
  const k=min(w/312,h/404);
  group(()=>{
    rect(-w*.483,-h*.39,w*.966,h*.87,linear(0,-h*.42,0,h*.47,[
      [0,ink+'00'],[.39,ink+'83'],[.68,on?'#070e19f6':'#07111cbb'],[1,ink+'0a']]));
    if(on)d.glow(0,-h*.125,w*.822,tint+'41');
    const oy=-h*.456+117*k;
    group(()=>printScene(d,id,on?t:.381,on),0,oy,0,1,k);
    const titleY=oy+101*k;
    const titleSize=min(big?39.62:33.42,w*.139,h*.104);
    if(on) {
      stroke(d,0,titleY,w*.819,titleSize*1.599,'#ad3325',-.047,.985);
      penline(d,0,titleY+titleSize*.824,w*.464,'#ef9562',1.7);
    }else stroke(d,0,titleY,w*.795,titleSize*1.675,ink,-.048,.942);
    const tagY=titleY+min(54,h*.113);
    const wordsY=tagY+min(42,h*.096);
    text(it.title,0,titleY,titleSize,on?paper:'#f4e4c2','center','serif',641,w*.7,3.41);
    const tagW=it.tag.length*8.96;
    for(let k of [-1,1])penline(d,(tagW+23)*k,tagY,25,tint+'ad');
    d.spaced(it.tag,0,tagY,big?17.21:16.19,tint,2.91,'serif',604);
    const fs=min(big?19.1:17.52,w*.066,(h*.486-wordsY)/4.38);
    stanza(d,it.text,0,wordsY,w-31,max(opts.touch?17.84:15.3,fs),on?'#f1efe4':'#c1d3d5','center',3,'body',1.509);
    if(!opts.pad && !opts.touch) {
      const v=h*.444;
      if(on)stroke(d,0,v,49,32,'#ae3522',-.086);
      text(index+1,0,v,21.67,on?paper:'#b7c1bf','center','latin',700);
      if(on){
        for(const f of [-1,1])penline(d,f*49,v,39,'#ce9462',1.5);
      }
    }
  },x,y);
}
function scroll(d,m,opts,index,cell,on,t) {
  const {x,y,tile:h,width:w}=cell;
  const it=m.items[index],id=it.key.split('/').at(-1);
  const [,mid,tint]=tones(id);
  const a=min(w*.408,h*1.39),left=-w*.5+a+8,right=w*.472;
  const width=right-left;
  d.group(()=>{
    d.rect(-w*.5,-h*.455,w,h*.91,d.linear(-w*.5,0,w*.5,0,[
      [0,ink+'00'],[.24,mid+'7c'],[.53,on?'#2b343cf5':'#091822dc'],[1,ink+'20']]));
    d.group(()=>printScene(d,id,on?t:.381,on),-w*.5+a*.509,h*.051,0,1,a/317);
    const v=min(h*.203,39);
    const fs=clamp(.165*h,19.4,28.36);
    if(on)stroke(d,left+fs*1.461,-v,fs*4.47,fs*1.518,'#a73122',-.071);
    d.text(it.title,left,-v,fs,on?paper:'#efdeb9','left','serif',640,width*.56,2.7);
    d.text(it.tag,right,-v,16.41,tint,'right','serif',605,width*.396,2);
    const size=min(18.3,h*.175);
    stanza(d,it.text,left,-v+fs*1.527,width,max(16.3,size),'#c8d5d5','left',h<169?2:3,'body',1.353);
    penline(d,.05*w,h*.457,w*.763,on?tint+'bf':'#a3b4b950',on?2.51:1.2);
    if(!opts.pad&&!opts.touch) {
      stroke(d,-w*.456,-h*.304,31,29,on?'#a73021':ink);
      d.text(index+1,-w*.456,-h*.304,19.42,paper,'center','latin',610);
    }
  },x,y);
}

export function offerings(d,s,L,opts) {
  const m=s.panel,n=m.items.length;
  const {mx,w,h,small}=L;
  const {side,cap,base,cells}=spacing(L,n);
  const t=opts.reduced?.371:(m.elapsed||0);
  const prize=m.type==='spoils';
  const {text,spaced,region}=d;
  dusk(d,L,t);
  const hy=cap*.581;
  const title=m.title;
  const height=min(cap*.38,59,w/(title.length+2.1));
  const stamp=prize && s.results?.hurt===0;
  const cx=stamp?mx-height*.315:mx;
  const span=title.length*height;
  if(prize){
    const b=s.results;
    const place=areas[s.id].zh;
    const label=place+'　 /　 '+(b?.best||0)+' 连击　·　碎金 ＋'+(b?.gain||0);
    text(label,mx,cap*.22,min(18.1,cap*.139),'#dabb8c','center','serif',563,w*.692);
  } else if(m.label)spaced(m.label,mx,cap*.216,min(18.4,cap*.142),gold,4,'serif',620);
  stroke(d,cx,hy+height*.05,span+109,height*1.414,ink,-.04,.83);
  text(title,cx,hy,height,paper,'center','title',520,span+16,2.1);
  if(stamp)seal(d,'无伤',cx+span*.522+height*.346,hy,height*.33);
  if(!prize)text(m.text,mx,cap*.876,min(cap*.137,18.78),muted,'center','body',500,w-48);
  returnMark(d,m,L,opts);
  for(let i=0;i<n;i++){
    const it=m.items[i], key='#'+i;
    const on=opts.hover?.startsWith('#')?opts.hover===key:m.index===i;
    const cell=cells[i];
    const {x,y,width,tile}=cell;
    (side?scroll:strip)(d,m,opts,i,cell,on,t);
    region(key,x-width*.5,y-tile*.5,width,tile,it.title+'，'+it.tag+'。'+it.text);
  }
  const select=opts.touch?'点按':opts.pad?'十字键选择　　A 确认':(side?'↑ ↓':'← →')+'   选择　　 Enter   确认';
  const action=prize?(opts.touch?'点按一件，立即佩上':opts.pad?'':'数字键直接佩上'):opts.touch?'点按选择':'';
  const nav=opts.touch?action:select+(action?'　　 '+action:'');
  text(nav,mx,base+(h-base)*.613,small?16.52:18.11,'#c4d2ce','center','body',503,w-41,2.1);
}
