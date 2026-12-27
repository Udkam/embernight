import {canIllustrate,paperStage} from '../ebb/paperstage.js';
import {liveLetter} from '../ebb/spring-letter-frame.js';
import { storyProp } from './stilllife.js';
import { prints } from './offerings.js';
import { die, stroke } from './woodcut.js';
import { areas, clamp } from '../land.js';
import {pauseLayout} from './pause-layout.js';
import { paper, ink, gold, muted, pale, blue, penline, verse, dusk, wake, returnMark } from './printing.js';
const { min, max, sin, floor } = Math;
const focus=(m,opts,i)=>!m.items[i].disabled && (opts.hover?.startsWith('#') ? opts.hover==='#'+i : i===m.index);

export function vignette(m) {
  if (!m) return;
  if(m.type==='talk')return m.items.some(o=>o.key==='receipt')?'supper':'note';
  if(m.type==='confirm')return {crank:'sluice',drop:'chime',relay:'rescue'}[m.items[0].key];
  if(m.type==='finish')return 'depart';
}
export const leafMoves=m=>m?.type==='score'||prints(m)||vignette(m)!==undefined;
export function keyLine(d,L,opts,back,y) {
  const hint=opts.pad?'十字键选择　　A 确认'+(back?'　　B 返回':'')
    :opts.touch?'点按选择':'↑ ↓   选择　　Enter   确认'+(back?'　　Esc   返回':'');
  d.text(hint,L.mx,y,L.small?15.6:16.81,muted,'center','body',480,L.w-39,1.64);
}

function entry(d,L,m,opts,i,x,y,w,h) {
  const a=m.items[i], live=focus(m,opts,i);
  const {text,icon,region}=d;
  const size=min(25.64,h*.335);
  const detail=a.text;
  const left=x-w*.436, right=x+w*.425;
  if(live) {
    stroke(d,x,y,w*.973,h*1.052,'#631e1b',-.003,.86);
    stroke(d,x-6,y-(detail?h*.14:0),w*.978,h*.649,'#b03624',-.017,.858);
  } else penline(d,x,y+h*.427,w*.918,'#c19d6d60',.972);
  const sy=y-(detail?h*.183:0);
  if(live){
    icon('arrow',left-10,y,10.781,pale);
  }
  const col=a.disabled?'#809095':live?paper:'#e8d8b9';
  const start=left+14;
  text(a.title,start,sy,clamp(size,18.29,26.6),col,'left','serif',616,w*(a.tag?.length ? .572 : .71),1.691);
  if(a.tag)text(a.tag,right,sy,16.3,live?paper:gold,'right','body',590,w*.28);
  if(detail) {
    text(detail,start,y+h*.205,clamp(.22*h,14.27,17.44),
      a.disabled?'#89a0a6':live?'#ffe6cd':'#b3c8c9','left','body',480,right-start,1.338);
  }
  region('#'+i,x-.496*w,y-.477*h,w*.992,h*.954,[a.title,a.text,a.tag].filter(Boolean).join('。'));
}

function fullStop(d,s,L,t) {
  const q=s.tide;
  const {group,shape,segment}=d;
  const {path:p}=die(d.c);
  d.group(()=>{
    d.glow(0,0,188,'#fbb46292');
    d.circle(0,0,109,'#f7ad62');
    d.circle(0,0,102,null,'#faeaad',1.54);
    d.group(()=>{
      d.circle(0,0,109,0);
      d.c.clip();
      for(let i=0;i<38;i++){
        const x=sin(9.17*i)*90,y=sin(5*i)*113;
        shape([[x-33,y],[x+46,y-3],[x+12,y]],'#fbe5a984');
      }
    });
    for(let i=-5;i<=5;i++){
      const x=44*i;
      const y=47+sin(i*11.1)*31;
      const height=55+sin(i*21)*27;
      const k=.7+sin(i*.621)*.24;
      group(()=>{
        p('M-71-1L-49-3L-15-19L-8-24L0-41L9-24L16-19L45-4L70-3L61 1L55 9L-55 9Z','#0d1825');
        d.rect(-34,9,68,66+height/k,'#142132');
        p('M-52 12L-34 1L-20-3L0-23L8-12L-6-8L-11-3L-44 8Z','#354250');
        penline(d,0,7,118,'#997348',2.17);
        for(let j=0;j<3;j++){
          const y=12+13*j;
          if(y>height-3)break;
          d.rect(-24,y,46,6,i%3?'#c58140':'#ffc45d');
          segment(-10,y,-10,y+4,ink,3);
          segment(10,y,10,y+4,ink,3);
        }
        for(let n=-2;n<=2;n++)d.rect(n*12-3,16+height,7,11,n===i?'#fdc87b':'#844632');
      },x,y-height*k,0,1,k);
    }
    d.rect(-288,59,576,94,d.linear(0,63,0,164,[[0,'#0a1d29'],[1,'#0a182100']]));
    for(let i=0;i<36;i++){
      const x=241*sin(i*18.199),y=65+i*2;
      penline(d,x+4*sin(t*2.612+i),y,6+27*Math.abs(sin(i)),i%2?'#eab06798':'#689fa080',1.339);
    }
    wake(d,0,91,598,92,'#467a7c',t*.55);
    if(q.route==='turn')wake(d,0,92,510,27,'#a9d3ba',t);
    for(let j=0;j<9;j++){
      const cx=sin(j*5.647+.24)*190,cy=-97+(j*35)%91+3*sin(j+t);
      group(()=>p('M-14-8Q-3-6 0 2Q6-7 16-5Q5-1 1 6Q-6-5-14-8',iColor(j)),cx,cy,.138*sin(t+j),1,j%2?.47:.746);
    }
  },0,0);
  function iColor(i){return i%3?'#101b2b':'#e6c087';}
}

function encounterLeaf(d,s,L,opts,role) {
  const {w,h,mx,my,small,portrait}=L;
  const {text,spaced,rect,linear,group}=d;
  const m=s.panel, t=opts.reduced?1.36:(m.elapsed||0);
  const end=role==='depart';
  const count=m.items.length;
  const details=m.items.some(item=>item.text);
  const wide=!portrait&&(w>=873||w/h>1.354);
  const left=wide?w*.268:mx;
  const cx=wide?w*.723:mx;
  const width=wide?min(579,w*.477):min(w-26,522);
  const top=wide?min(101,h*.115):min(92,h*.121);
  const bottom=h-min(85,h*.099);
  const titleSize=wide?min(65,h*.09,width*.15):min(46,h*.061,width*.12);
  const noteSize=clamp(width*.043,min(h*.031,17.5),wide?22.3:19.5);
  const footer=end?(wide?55:39):0;
  const gap=clamp(h*.039,18,39);
  const desc=verse(d,m.text,width*.814,noteSize,3,'serif',550);
  const labelHeight=top*.286+titleSize*.369;
  const intro=labelHeight+titleSize*.632+gap*.588+desc.lines.length*desc.size*1.52+footer;
  const hand=min(details?94:77,(h-top-bottom*.05-intro-61)/(count+(wide?.6:1.46)));
  const space=clamp(hand,details?54.43:42,details?94:79);
  const art=wide?0:min(h*.321,max(0,bottom-top-intro-space*count-gap*.64));
  const pack=intro+gap+space*count+art;
  const y=top+max(0,(bottom-top-pack)*.465);
  const live=wide&&!end&&liveLetter(s,w/h);
  if(live){
    rect(0,0,w,h,linear(0,0,w,0,[[0,'#07151d46'],[.145,'#07151d00'],
      [.325,'#07151d00'],[.415,'#06151c55'],[.57,'#081a24f6'],[1,'#071420fc']]));
    rect(0,0,w,h,linear(0,0,0,h,[[0,'#07121b8e'],[.18,'#07121b00'],
      [.74,'#07121b00'],[1,'#05131be0']]));
  }else dusk(d,L,t,.552);
  const py=wide?my:y+intro+art*.528;
  const scale=wide?min(1.558,w*.458/(end?592:437),h*.689/326):min(w*.903/(end?592:437),art/338);
  if(!live&&(wide||art>50)){
    if(end)group(()=>fullStop(d,s,L,t),left,py,0,1,scale);
    else if(canIllustrate(m,s))paperStage(d,s,left,py,scale,t,opts.hover);
    else storyProp(d,s,L,role,left,py,scale,t);
  }
  if(wide&&!live){
    rect(w*.482,0,w*.518,h,linear(w*.482,0,w,0,[[0,ink+'00'],[.24,'#050c17d2'],[1,'#040b16ea']]));
    penline(d,left,py+(end?159:165)*scale,298*scale,'#a886558a',1.34);
  }else if(live==='compare'&&y>147){
    // The two recipients are a choice. Keep the responsive seal above
    // the title without replacing the paw that actually holds the proof.
    paperStage(d,s,cx,y*.47,min(.51,(y-51)/364),t,opts.hover);
  }
  returnMark(d,m,L,opts);
  const sub=y+labelHeight;
  if(m.label)text(m.label,cx,y,min(18.513,width*.047),gold,'center','serif',575,min(width*.767,w-148),2.35);
  stroke(d,cx,sub,width*.728,titleSize*1.32,ink,-.033,.731);
  text(m.title,cx,sub,titleSize,paper,'center','title',562,width*.89,2.14);
  const note=sub+titleSize*.632+gap*.76+noteSize*.26;
  desc.lines.forEach((line,i)=>text(line,cx,note+i*desc.size*1.52,desc.size,'#e4e0ca','center','serif',550,width*.918,2.43));
  if(end) {
    const places=Object.values(s.seen).filter(Boolean).length;
    const summary='行迹 '+places+'　·　弹反 '+s.stats.guards+'　·　最高 '+s.stats.best+' 连';
    text(summary,cx,y+intro-footer*.287,16.35,blue,'center','serif',572,width*.883);
  }
  const start=y+intro+art+gap;
  for(let i=0;i<count;i++)entry(d,L,m,opts,i,cx,start+(i+.5)*space,width,space);
  keyLine(d,L,opts,m.back,h-(small?21:37));
}

function pause(d,s,L,opts) {
  const {w,h}=L,m=s.panel,{rect,linear,text}=d;
  const fit=pauseLayout(d,m,L,opts);
  const {stacked,two,x,width,top,font,copy,items,status}=fit;
  rect(0,0,w,h,linear(0,0,stacked?0:w,stacked?h:0,stacked?
    [[0,'#06101beb'],[.71,'#080e17e7'],[1,'#050d1cf2']]:
    [[0,'#050a14fd'],[.249,'#050d18ee'],[two?.617:.461,'#050e19d5'],[.81,'#0208154b'],[1,'#03081248']]));
  returnMark(d,m,L,opts,false);
  if(!stacked){
    rect(w*.56,h*.798,w*.44,h*.202,linear(0,h*.798,0,h,[[0,'#03091400'],[1,'#030913d9']]));
    const q=Object.values(s.seen).filter(Boolean).length,total=floor(s.played);
    const clock=floor(total/60)+' 分 '+String(total%60).padStart(2,'0')+' 秒';
    const a=w-53;
    text(areas[s.id].zh,a,h-71,26.3,paper,'right','serif',630,w*.3,3.1);
    text('行迹 '+q+'　 /　 '+clock,a,h-37,17.2,'#dfddcb','right','serif',550,w*.3,3.1);
  }
  text(stacked?m.label:'枝上无花',x,top+7,14.1,gold,'center','serif',600,width*.91);
  text(m.title,x,top+24+font*.52,font,paper,'center','title',582,width*.92);
  for(const row of items){
    const {it,i,x,y,w,h,n}=row,active=focus(m,opts,i);
    if(active){
      stroke(d,x,y,w*.93,h*.84,'#9d2f23',-.009);
      d.icon('arrow',x-w*.32,y,min(11.9,h*.222),pale);
    }else penline(d,x,y+.437*h,w*.71,'#8d988c48',.972);
    text(it.title,x,y,n,it.disabled?'#809095':active?paper:'#c1ceca','center','serif',active?622:535,w*.73);
    if(!it.disabled)d.region('#'+i,x-w*.47,y-h*.47,w*.94,h*.94,it.title);
  }
  for(const q of status)text(q.str,x,q.y,copy,s.saved?blue:'#f8a761','center','body',q.weight);
}

export function handbill(d,s,L,opts) {
  const m=s.panel;
  if (m.type==='pause') {
    pause(d,s,L,opts);
    return true;
  }
  const role=vignette(m);
  if(role) {
    encounterLeaf(d,s,L,opts,role);
    return true;
  }
  return false;
}
