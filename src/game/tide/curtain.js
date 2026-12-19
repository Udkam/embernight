import {activeChronicle,firstLines} from './chronicle.js';
import {underStory} from '../ebb/under-ledger.js';
import {paperLines,paperScore} from '../ebb/paper-road.js';
import {wakeNames,wakeChoice} from '../ebb/farewell.js';
import { skiff } from '../ebb/skiff.js';
import { die, stroke } from './woodcut.js';
import { ease, penline, seal, verse, blue, paper, ink, pale, muted, gold } from './printing.js';
import { clamp } from '../land.js';
const { max,min,sin }=Math;

// The fractured clock and the traveller already occupy the right of the stage.
// Let the logotype sit directly on the theatre, brushed towards the casting.
export function title(d,s,L,opts) {
  const {w,h,mx,portrait,small}=L;
  const {c,group,icon,rect,linear,spaced,text,region,segment,shape}=d;
  const m=s.panel,t=opts.reduced?0:s.now;
  const saved=m.items[0].key==='load';
  const x=portrait?mx:w*.251;
  const upright=portrait && h>732;
  const size=portrait?min(w*.198,h*.116):min(151,w*.0851,h*.157);
  const y=portrait?max(106,h*.173):h*.346;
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
    // The first crescent rises out of the brush. Two birds cross it.
    if(!portrait||upright) {
      set(-size*1.169,-size*.657,size/120,-.13,()=>{
        p('M-103 13L-62 5L-101 1L-36-5L-23-13L-56-10Q-85-34-49-65Q-34-79-5-70Q-36-67-36-46Q-41-19 10-15L3-8L70-8L16-4L47-1L-33 0Z','#e0ac65');
        p('M-55-19Q-90-52-27-70Q-68-61-55-19Z',paper);
        p('M-121 17L39-4L-94 17L-145 24ZM-160 29L-81 21L-181 33Z','#dfbc84');
        for(let i=0;i<3;i++)set(63+31*i,-34+i*14+sin(t+i)*3,1-i*.14,-.12+sin(t*.9)*.112,()=>{
          p('M-28-13Q-6-11 0 1Q7-11 22-12Q3-6 1 8Q-13-9-28-13Z',i?blue:paper);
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
    seal(d,'潮骨',size*1.956,size*.221,size*.166);
    stroke(d,size*.381,.522*size,size*2.991,.039*size,'#da4b2f',-.076,.909);
    spaced('EMBERNIGHT',-size*.117,size*.812,size*.174,pale,size*.112,'latin',571);
  },x,y);
  const primary=saved?2:1;
  const navWidth=min(portrait?w-15:w*.462,599);
  const navY=portrait?h-(upright?104:66):min(h-64,h*.814);
  const top=y+size*1.416;
  const gap=min(84,(navY-top)/(primary+(saved ? .752 : .317)));
  const first=navY-gap*(saved?2.126:1.206);
  if(saved)text(m.items[0].text,x,first-gap*.617,16.716,muted,'center','serif',550,navWidth*.852,2);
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
      skiff(d,x-chip*.379+sin(t*1.47)*3.18,cy,gap*.0096,t);
    }else d.shade(x,cy,bw,58,.727);
    const n=clamp(gap*.496,21.61,39.21);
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
    region('#'+i,left+1,navY-28,width-2,56,it.title);
    left+=width;
  }
  const footer=h-(portrait?27:36);
  text('六 岸 来 信    ·    月 照 暗 房',x,footer,portrait&&!upright?14.67:16.93,'#d7b584','center','serif',597,navWidth-18,2);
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
  const part=chosen?['尾声',wakeNames[chosen]]:titles[c.name] || ['序幕',s.panel?.title||'断钟长夜'];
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
