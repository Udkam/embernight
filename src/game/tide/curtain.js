import {activeChronicle,firstLines} from './chronicle.js';
import {underStory} from '../ebb/under-ledger.js';
import {paperLines,paperScore} from '../ebb/paper-road.js';
import {wakeNames,wakeChoice} from '../ebb/farewell.js';

import { die, stroke } from './woodcut.js';
import { ease, penline, seal, verse, blue, paper, ink, pale, muted, gold } from './printing.js';
import { clamp } from '../land.js';
const { max,min,sin }=Math;

// The garden and its reflection are live on the right. Keep the ink on the
// left bank on wide screens and on the upper margin in portrait.
export function title(d,s,L,opts) {
  const {w,h,mx,portrait,small}=L;
  const {c,group,icon,rect,linear,spaced,text,region,segment,shape}=d;
  const m=s.panel,t=opts.reduced?0:s.now;
  const saved=m.items[0].key==='load';
  const tight=!portrait&&h<580;
  const x=portrait?mx:w*(tight?.269:.251);
  const upright=portrait && h>732;
  const size=portrait?min(w*.198,h*.116):min(151,w*.0851,h*.157);
  const y=portrait?min(h*.22,max(102,h*.173)):h*(tight?.271:.334);
  const {path:p,set}=die(c);
  const wash=portrait?
    [[0,'#030912f6'],[.25,'#03101c8b'],[.401,'#08132003'],[.58,'#07142022'],[.729,'#030d18ad'],[1,'#020910ff']]:
    [[0,'#030b17f8'],[.266,'#06111ee9'],[.423,'#0815248a'],[.61,'#060e1900'],[1,'#06081300']];
  rect(0,0,w,h,linear(0,0,portrait?0:w,portrait?h:.101*h,wash));
  rect(0,0,w,h,linear(0,h*.64,0,h,[[0,'#01081a00'],[1,'#020816d7']]));
  const span=size*3.931;
  const brush=linear(0,-.4*size,0,.659*size,[[0,'#fff9e9'],[.64,'#ffeecb'],[1,'#dda775']]);
  group(()=>{
    d.glow(size*.77,0,size*2.332,'#12445048');
    stroke(d,0,-size*.027,span*1.206,size*1.28,'#06101b',-.088,.84);
    stroke(d,size*.133,size*.048,span*.948,size*.966,'#132631',-.017,.63);
    // A bare tip above the waterline and one reflected corolla.
    if(!portrait||upright) {
      set(-size*1.039,-size*.787,size/120,-.047,()=>{
        p('M-142 9Q-101-10-65-11L-83-28L-87-43L-74-29L-66-27L-76-52L-59-27L-45-14L-20-20L1-42L-3-60L6-49L16-56L3-33L-6-22L29-29L48-41L44-31L90-33L19-22L-19-12L-63-5Z','#d9b471');
        p('M11-28Q20-57 36-57Q28-39 11-28ZM-64-20Q-97-19-118-43Q-79-43-64-20Z','#8bb4a0');
        p('M-148 8L-50 2L79 4L-32 7ZM-76 14L-19 10L-53 16ZM44 10L121 8L71 13Z','#99d7c5');
        set(1,24,.857,.09*sin(t*.67),()=>{
          for(let j=0;j<5;j++)set(0,0,1,j*1.25664,()=>{
            p('M0 1C-12-14-8-22 0-25C10-22 13-15 0 1Z',j%2?'#ffd4b0':paper);
          });
          p('M0-9L7-1L0 7L-6 1Z','#e06031');
        });
      });
    }
    const slope=[[-1.431,.057,-.082,.967],[-.497,-.113,.058,1.098],[.483,.027,-.071,.981],[1.392,-.067,.049,1.071]];
    [...m.title].forEach((r,i)=>{
      const [dx,dy,a,n]=slope[i];
      group(()=>{
        text(r,2,4,size,'#0a0c12','center','title',550,size*1.07,4.9);
        text(r,0,0,size,brush,'center','title',553,size*1.067);
      },dx*size,dy*size,a,1,n);
    });
    seal(d,'朝颜',size*1.956,size*.221,size*.166);
    stroke(d,size*.381,.522*size,size*2.991,.039*size,'#da4b2f',-.076,.909);
    if(!tight||h>382)spaced('花 开 水 底',-size*.117,size*.858,size*.183,pale,size*.103,'serif',550);
  },x,y);
  const primary=(saved?2:1)+Number(m.items.some(it=>it.key==='garden'));
  const navWidth=min(portrait?w-15:w*(tight?.508:.462),599);
  const navY=portrait?h-(upright?104:69):tight?h-32:min(h-64,h*.814);
  const top=y+size*(tight&&h<=382?.779:1.155);
  const half=min(28,h*.081);
  // Reserve the secondary row before apportioning the primary actions.
  const gap=min(84,(navY-half-4-top)/(primary+(saved?.72:0)));
  const first=navY-half-4-gap*(primary-.5);
  if(saved)text(m.items[0].text,x,first-gap*.762,min(gap*.37,16.7),muted,'center','serif',550,navWidth*.91,2);
  const bw=min(navWidth*.79,387);
  const active=i=>opts.hover?.startsWith('#')?opts.hover==='#'+i:m.index===i;
  for(let i=0;i<primary;i++){
    const it=m.items[i],on=active(i);
    const cy=first+i*gap;
    if(on){
      const chip=bw*.832;
      stroke(d,x,cy,chip,gap*.786,'#862217',-.024);
      stroke(d,x-6,cy-1,chip*.916,gap*.559,'#c43621',-.043,.922);
      penline(d,x+14,cy+gap*.316,chip*.696,'#f08655',1.717);
      set(x-chip*.367+sin(t*1.47)*2.51,cy,gap*.011,-.11,()=>{
        p('M-23 5Q-15-11 15-15Q11 8-23 5L9-10Z',paper);
        p('M-12 9Q8-4 23 3Q14 17-12 9Z','#a6dbc2');
      });
    }else d.shade(x,cy,bw,58,.727);
    const n=clamp(gap*.527,14,39.21);
    text(it.title.length===2?[...it.title].join('　'):it.title,x,cy,n,on?paper:muted,'center','serif',on?655:584,bw*.583,1.94);
    region('#'+i,x-bw*.5,cy-gap*.462,bw,gap*.924,it.title);
  }
  let left=x-.5*navWidth;
  for(let i=primary;i<m.items.length;i++){
    const it=m.items[i],width=navWidth*[.298,.151,.288,.263][i-primary];
    const q=left+width*.5,on=active(i);
    if(i>primary)segment(left-2,navY+6,left+2,navY-7,'#c3ac7581',1.173);
    if(on)stroke(d,q,navY,width*.985,36,'#99281b',-.056,.96);
    text(it.title,q,navY,portrait?18.82:19.28,on?paper:'#e0d6be','center','serif',on?655:566,width-15,2.27);
    region('#'+i,left+1,navY-half,width-2,half*2,it.title);
    left+=width;
  }
  const footer=h-(portrait?27:36);
  if(!tight)text(m.items[m.index]?.key==='garden'?'独立试行　·　不写入旅程':'流 萤 渡    ·    映 花 庭',x,footer,portrait&&!upright?14.67:16.93,'#d7b584','center','serif',597,navWidth-18,2);
  if(!portrait&&!opts.touch)
    text(opts.pad?'十字键选择　 A 确认':'方向键选择　 Enter 确认',w-38,footer,16.28,muted,'right','body',498,w*.439,2.39);
}
const titles={
  bowlDown:['第二章','碗底有城'],flueArrival:['瓷窑','半只碗'],kilnJoin:['金缮阶','不要补掉缺口'],inkPrologue:['第三章','未画完的河'],lockShift:['夜闸','值更人的签名'],juryArrival:['判影关','灯背后'],
  kindle:['序幕','水下第三声'],teeth:['兽穴','熄灯以前'],upline:['雨线','上行'],downline:['雨线','下行'],
  silk:['折子','借一盏灯'],counterweight:['西闸','倒水'],
};
export function sceneCaption(s){
  const c=s.cut;
  if(!c)return null;
  const row=c.rows[c.index];
  if(c.name==='juryArrival'&&c.index===1&&s.tide?.chronicle?.modern)
    return ['判词照过来，躲到木面具投下的影里。',row[3]];
  // Captions are a presentation layer; keep the signed prologue rows
  // unchanged so saves made during any of the four shots still resume.
  const prologue=s.tide?.arc&&c.name==='kindle'?[
    ['别开闸，桥下还有两个孩子。','船工'],
    ['药箱卡住了。','阿釜'],
    null,
    null,
  ][c.index]:null;
  const authored=c.name==='bowlDown'&&c.index===0?[underStory(s).cap,'阿釜']:
    c.name==='inkPrologue'&&paperScore(s)?paperLines(s)[c.index]:
    activeChronicle(s)?firstLines[c.name]?.[c.index]:null;
  return authored||prologue||[row[2],row[3]];
}
export const presentedCaption=(s,opts)=>opts.filmCaptions===false?['','']:sceneCaption(s);
export function cinema(d,s,L,opts){
  const {w,h,mx,portrait}=L;
  const {text,linear,region,rect,group}=d;
  const c=s.cut,row=c.rows[c.index];
  const [caption,voice]=presentedCaption(s,opts);
  const scale=clamp(h/850,.82,1.33);
  const top=portrait?min(121,h*.136):min(h*.098,89);
  const foot=portrait?min(119,h*.136):min(h*.092,84);
  const pad=portrait?28:47;
  const left=portrait?mx:pad+58;
  const chosen=wakeChoice(s);
  const part=chosen?['尾声',wakeNames[chosen]]:titles[c.name] || ['序幕',s.panel?.title||'枝上无花'];
  rect(0,0,w,top,'#030913');
  rect(0,h-foot,w,foot,'#030913');
  rect(0,h-foot-194*scale,w,194*scale,linear(0,h-foot-194*scale,0,h-foot,[[0,'#04111e00'],[1,caption?'#020610f2':'#02081478']]));
  const ratio=c.t/row[1];
  const opacity=opts.reduced?1:ease(min(c.t*4.686,(1-ratio)*9.67));
  const a=portrait?mx-49:pad+13;
  seal(d,part[0],a,top*.51,min(17.6,.283*top));
  text(part[1],a+25,top*.51,clamp(top*.293,17.7,22.7),pale,'left','serif',592,191,1.72);
  if(caption)group(()=>{
    const fs=min(32.7,portrait?26.1:h*.0393);
    const width=portrait?w-49:min(836,w*.791);
    const {lines,size}=verse(d,caption,width,fs,3,'serif',560);
    const last=h-foot-(portrait?44:51)*scale;
    const y=last-(lines.length-1)*size*1.431;
    const who=voice.length*18.6;
    const anchor=portrait?mx:left+who*.5+1;
    if(voice){
      stroke(d,anchor,y-1.433*size,who+43,29.32,'#92291b',-.04,.957);
      text(voice,anchor,y-1.433*size,17.12,paper,'center','serif',631,who+20);
    }
    for(let i=0;i<lines.length;i++)text(lines[i],left,y+size*1.431*i,size,paper,portrait?'center':'left','serif',560,width,2.682);
  },0,(1-opacity)*4,0,opacity);
  const cy=h-foot*.489;
  const bw=min((w-(portrait?227:521))/c.rows.length,96);
  if(bw>13) for(let i=0;i<c.rows.length;i++){
    const x=mx+bw*(i-c.rows.length*.5);
    d.segment(x+4,cy,x+bw-4,cy,i<c.index?'#bf7e50':'#1d3341',1.94);
    if(c.index===i)d.segment(x+4,cy,x+4+(bw-8)*(opts.reduced?1:ratio),cy,gold,2.31);
  }
  text(opts.touch?'轻触继续':opts.pad?'A  继续':'Enter  继续',pad,cy,17.38,muted,'left','body',500,124);
  text(opts.touch?'跳过':opts.pad?'B   跳过':'Esc   跳过',w-pad,cy,17.38,opts.hover==='skip'?gold:pale,'right','body',514,123);
  region('skip',w-min(w*.29,174),h-max(foot,63),min(w*.29,174),max(foot,63),'跳过动画');
  if(!opts.reduced && opacity<1)rect(0,top,w,h-top-foot,'rgba(3,8,18,'+(.753*(1-opacity))+')');
}
