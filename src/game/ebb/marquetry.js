// World-space diagrams; no mouse-only buttons. The small symbols sit on
// the exact docking points the interaction checks. Every puzzle works muted.
import {table,twin,beatAt,designs,withinDock} from './workshops.js';
import {lampAt} from './hour-drum.js';
import {finished,islands} from './delta.js';
import {PI,TAU,cos,sin,dist} from '../land.js';
import {airCell,airGoal,airlockRoom} from './airlock-layout.js';
import {potsRoom,onTankSide,jugTanks} from './pots-layout.js';
import {petalRoom,petalReadySignal,petalsAt} from './petal-workbench.js';
const ink='#10212d',gold='#f7c66f',mint='#9bf8de',light='#fdf0ce',red='#e37161';
function theatre(d,s,h){
  const {at,line,m}=h,a=m.v*PI/4;
  const dx=7.397*cos(a),dy=7.397*sin(a);
  line([-dx,-dy],[dx,dy],ink,6.717);line([-dx,-dy],[dx,dy],gold,2.732);
  const ghost=twin(m.v,{x:s.p.x-m.o.x,y:s.p.y-m.o.y});
  const [x,y]=at(ghost.x,ghost.y);
  d.circle(x,y-14,7.732,'#acdac6b9',ink,1.612);
  d.shape([[x-5.1,y-7.4],[x+5.1,y-7.4],[x+8.6,y+5.3],[x-8.6,y+5.3]],'#a0f6e4c2',mint,1.7);
  d.glow(x,y-6,31,'#a1f5e875');
  for(const [i,q] of m.b.docks.entries()){
    if(!i)continue;
    const [u,v]=at(q.x,q.y);
    d.rect(u-16,v-11,32,18,dist(q,ghost)<1.34?'#67c29a':i===1?'#224f7f':'#aa4239');
    for(const dx of [-11,11])d.segment(u+dx,v+5,u+dx,v+13,light,3.5);
  }
}
function pots(d,s,h){
  const {at,line,m,tankSide,project}=h;
  if(tankSide){
    for(const [k,q] of jugTanks.entries()){
      // A small lettered gauge is fixed to the actual vessel, not a second
      // indicator in the centre of the screen. Ticks stay legible muted.
      const [x,y]=project({x:m.o.x+q.x+(k?1:-1)*q.r*.98,y:m.o.y+q.y+.17},q.h*.67);
      const v=k?m.v%4:m.v>>2,w=18,z=34,base=y+z*.5;
      d.rect(x-w*.5-2,y-z*.5-2,w+4,z+4,'#20302bea');
      d.rect(x-w*.5,y-z*.5,w,z,'#332d27f0');
      for(let j=1;j<=q.units;j++){
        const h=z/q.units,b=base-h*j;
        if(j<=v)d.rect(x-w*.5+3,b+1,w-5,h-2,'#88c4aa');
        d.segment(x-w*.5,b+1,x-w*.5+4,b+1,j===4?gold:'#c2a779',1.37);
      }
    }
    return;
  }
  for(let k=0;k<2;k++){
    const v=k?m.v%4:m.v>>2,n=k?3:5;
    const [u,b]=at(k?2.04:-2.04,-4.283),w=k?32:46;
    d.rect(u-w/2,b-43,w,49,ink);d.rect(u-w/2+3,b-38*v/n,w-6,38*v/n+1,'#61cebd');
    for(let j=0;j<=n;j++)d.segment(u-w/2,b-j*38/n,u-w/2+9,b-j*38/n,j===4?gold:light,2);
    d.text(v+' / '+n,u,b+18,16.777,light,'center','serif',657,55,2.57);
  }
  for(const [i,p] of m.b.docks.entries()){
    const q=m.b.docks[(i+1)%3];line([p.x,p.y],[q.x,q.y],'#f1de9781',1.767);
  }
}
function freight(d,s,h){
  const {line}=h,point=airCell(airGoal);
  // Four paired locks mark the true seat, not a possible move or solution.
  for(const [x,y] of [[-.52,-.53],[.52,-.53],[.52,.53],[-.52,.53]]){
    const u=point.x+x,v=point.y+y;
    line([u,v],[u+Math.sign(x)*.32,v],light,1.81);
    line([u,v],[u,v+Math.sign(y)*.28],light,1.81);
  }
}
function drum(d,s,h){
  const {at,m,reduced}=h,beat=beatAt(s),t=beat.part;
  // At a distance the brass apertures are the preview. Never bury a
  // projected number in a corner button while crossing the street.
  if(!withinDock(s.p,m.docks[0]))return;
  for(let j=0;j<4;j++){
    const done=m.v&(1<<j),active=!done&&beat.n===j;
    const pt=lampAt(j);
    const [x,y]=at(...pt);
    const hot=active&&beat.open;
    if(active&&!reduced)d.glow(x,y,56,hot?'#ffd878ac':'#fea55932');
    d.circle(x,y,done?17:22,done?'#314844':hot?gold:ink,done?'#8db7a7':light,2.1);
    d.text(done?'成':String(j+1),x,y,done?16:19,hot?ink:light,'center','serif',701,36,1.2);
    // Hold the full stroke for the entire input window, including assist mode.
    // The approaching ring must never sweep across the digit.
    if(hot)d.circle(x,y,27,null,light,3.2);
    else if(active&&t<.5)d.circle(x,y,reduced?34:39-38*t,null,gold,1.86);
  }
}
function garden(d,s,h){
  const {at,line,m}=h,k=petalReadySignal(s,m.o);
  if(k==null)return;
  const mousedown=petalsAt(k),main=m.b.docks[k];
  // Only the lever being approached and its linked neighbours are outlined.
  // This teaches what one press will do, not which petals solve the puzzle.
  for(const [i,q] of m.b.docks.entries()){
    if(!(mousedown&(1<<i)))continue;
    const [x,y]=at(q.x,q.y);
    if(i!==k){
      const u=[(q.x+main.x)*.47,(q.y+main.y)*.47];
      line([main.x,main.y],u,'#2d333c',4.22);
      line(u,[q.x,q.y],'#c6aa916e',1.72);
      d.shape([[x-6,y-7],[x-6,y+1],[x-1,y+5]],null,'#e2cbab',1.54,false);
      d.shape([[x+6,y-7],[x+6,y+1],[x+1,y+5]],null,'#e2cbab',1.54,false);
    }else d.diamond(x,y,6.1,ink,gold,2.04);
  }
}

const craft=[null,theatre,pots,freight,drum,garden];
function portraitAfter(d,s,project){
  if(s.id!=='Lightwell'||s.cut||s.fight||s.death||!finished(s,'Lightwell'))return;
  const room=islands.Lightwell;
  const image=[[-.37,-.24],[-.30,-.39],[-.14,-.42],[-.13,-.60],
    [.13,-.60],[.14,-.42],[.30,-.39],[.37,-.24],[.32,.02],
    [.27,.22],[.29,.45],[-.29,.45],[-.27,.22],[-.32,.02]];
  const seats=designs[room.book].docks.slice(1),outer=[[-.55,-.81],[.55,-.81],[.55,.67],[-.55,.67]];
  // The original pose works from either stool. What remains is one image
  // left twice on the old floor, not a record of which seat the player used.
  for(const [i,pt] of seats.entries()){
    const place=([x,y])=>project({x:room.x+pt.x+(i?-y:x),y:room.y+pt.y+(i?-x:y)},.081);
    d.shape(outer.map(place),'#53474a77',null);
    d.shape(image.map(place),'#c3ab8cb0',null);
    const left=[[-.44,.60],[-.16,.60]],right=[[.16,.60],[.44,.60]];
    for(const [a,b] of [left,right])d.segment(...place(a),...place(b),'#b29a7e',1.56);
  }
}
export function inlay(d,s,project,reduced=false){
  const m=table(s);if(!m){portraitAfter(d,s,project);return;}
  const at=(x,y)=>project({x:m.o.x+x,y:m.o.y+y},.082);
  const line=(a,b,col,w)=>d.segment(...at(...a),...at(...b),col,w);
  const tankSide=m.o.id===potsRoom&&onTankSide(s.p,m.o);
  craft[m.o.book]?.(d,s,{m,at,line,tankSide,project,reduced});
  const foot=m.o.id===airlockRoom?project(s.p):null,head=foot&&project(s.p,1.94);
  for(const q of m.docks){
    if(m.o.id===potsRoom&&q.k>=0&&onTankSide(q,m.o)!==tankSide)continue;
    const [x,y]=project(q),near=withinDock(s.p,q),restore=q.k<0;
    if(restore&&m.v===m.b.start&&!m.n)continue;
    if(m.o.id===petalRoom&&!restore)continue;
    // The south picker is directly behind a player at the reset winch.
    // Leave the active hand visible and hide only a competing projection.
    if(foot&&!near&&Math.abs(x-foot[0])<43&&y>head[1]-30&&y<foot[1]+15)continue;
    const tone=near?gold:restore?'#b3c1c4':mint;
    d.circle(x,y,near?13.36:9.89,null,tone,near?3.217:1.938);
    if(!near&&!restore)d.text(q.name,x,y+20,15.146,light,'center','serif',656,88,3.341);
  }
}
