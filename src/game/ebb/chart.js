import { books,ribbons,heart,last,islands,names,crossings,creeks,isDelta,hintTarget,keyhole,cache,finished,emblems,routeTo,roadAllowed } from './delta.js';
import {atlasFrame,transit,chain} from './projection.js';
import {board} from './murals.js';
import {marginNote,uncollected,journeyGoal,bellGoal} from './pursuit.js';
import {canFerry} from './ferry.js';
import { puzzle,letter,deepTask } from './passage.js';
import { clamp,dist } from '../land.js';
import { primary } from '../layout.js';
const {PI,cos,sin,min,max,abs}=Math;
const ivory='#f6edd2',gold='#ffcc7c',ink='#091725',teal='#85d0c7',grey='#8ba6ae';
export function nightChart(d,s,L,opts){
  const {text,spaced,rect,c,linear,rule,region,group,circle,diamond,segment}=d;
  const {mx,w,h,small,portrait}=L,m=s.panel,a=s.tide.arc,edge=portrait?76:83;
  // The folio freezes simulation, not advice. Keep the current cue in its
  // own rail under the tabs, independent of the map selection and its zoom.
  const warning=s.fight?deepTask(s):'',top=edge+(warning?37:0);
  const end=h-(portrait?207:57), width=portrait?w:w*.687;
  const selected=islands[m.cursor]||islands[s.id],focus=selected.id,count=emblems(s).length;
  const {place,k,detail,group:kin,trail,ward,annex}=atlasFrame(selected,width,end-top,m.detail);
  const project=q=>{const [x,y]=place(q);return [x,y+top];};
  const distW=(x,y)=>project({x,y});
  const path=routeTo(s.id,focus,s), guide=new Set(path.map(o=>o.to));
  const isRoute=way=>transit(way,path);
  rect(0,0,w,h,linear(0,0,w*.85,h,[[0,'#0d2832'],[.57,'#081824'],[1,'#050f19']]));
  c.save();c.beginPath();c.rect(0,top,width,end-top);c.clip();
  const plate=selected.book>=0?selected.book+(trail?7:0):6;
  const poster=board(plate);
  // Enlarge one leaf under each detailed chart, framed by its survey.
  if(poster&&detail){
    const crop=Math.min(poster.width/width,poster.height/(end-top));
    const pw=width*crop,ph=(end-top)*crop;
    c.globalAlpha=.128;
    c.drawImage(poster,(poster.width-pw)/2,(poster.height-ph)/2,pw,ph,0,top,width,end-top);
    c.globalAlpha=1;
    rect(0,top,width,end-top,linear(0,top,0,end,[[0,'#0a142273'],[.65,'#0a142233'],[1,'#0a1422a8']]));
  }
  const [cx,cy]=project(islands[heart]);
  for(let i=1;i<12;i++)circle(cx,cy,i*18*k,null,i%2?'#95bdb319':'#c8a97724',i%2?.76:1.1);
  for(let j=0;j<72;j++){
    const theta=j*PI/36,rad=152*k;
    segment(cx+rad*cos(theta),cy+rad*sin(theta),cx+(rad+(j%6?3:9))*cos(theta),cy+(rad+(j%6?3:9))*sin(theta),'#d5ac654a',1);
  }
  for(let j=0;j<6;j++){
    const theta=j*PI/3-PI/2;
    const a=theta-PI/6,b=theta+PI/6;
    const x=cx+cos(theta)*168*k,y=cy+sin(theta)*168*k;
    segment(cx+cos(a)*19*k,cy+sin(a)*19*k,cx+cos(a)*153*k,cy+sin(a)*153*k,'#b6dac722',1.33);
    if(!detail){
      d.shade(x,y,81,28,.746);
      spaced(books[j].name,x,y,small?15:18,books[j].colour,3.1,'serif',657);
      region('loc/'+books[j].rows[0][0],x-31,y-15,62,30,books[j].name);
    }
  }
  if(detail)for(const o of kin){
    const edge=o.edge.map(([x,y])=>distW(o.x+x,o.y+y));
    const q=o.id===focus?gold:trail?.colour||ward.colour;
    d.shape(edge,s.seen[o.id]?q+'2b':'#071826d4',s.seen[o.id]?q+'90':'#486778',1.692);
    for(const [x,y] of o.props)circle(...distW(o.x+x,o.y+y),Math.min(4.5,k*.82),ink,q+'78',1.07);
  }
  for(const way of Object.values(crossings)){
    if(!roadAllowed(s,way))continue;
    const ps=chain(way).map(([x,y])=>distW(x,y)),lit=isRoute(way);
    const seen=s.seen[way.street]||s.seen[way.end];
    for(let j=1;j<ps.length;j++){
      if(lit||detail)segment(...ps[j-1],...ps[j],'#071421',detail?7:5.2);
      segment(...ps[j-1],...ps[j],lit?gold:seen?'#8eada9':'#63869399',lit?3.52:seen?2.46:1.44);
    }
  }
  for(const id of names){
    const o=islands[id],book=books[o.book],here=s.id===id,chosen=id===focus;
    if(id===last)continue;
    const [x,y]=project(o),seen=s.seen[id],done=s.done[id],pin=s.pin===id;
    const colour=here?gold:o.outer?ribbons[o.book].colour:book?.colour||ivory;
    const r=id===heart?12.71:o.boss?9.641:6.133;
    if(x<6||x>width-6||y<top+6||y>end-6)continue;
    if(chosen||here)d.glow(x,y,r*2.842,(chosen?gold:teal)+'75');
    if(o.quiet){
      rect(x-r-1,y-r-1,2*r+2,2*r+2,colour);
      rect(x-r+1,y-r+1,2*r-2,2*r-2,done?colour:ink);
      if(!done)diamond(x,y,2.18,ivory);
    }else if(o.boss||id===heart)diamond(x,y,r,done?colour:ink,seen||o.slot===5||guide.has(id)?colour:grey,1.717);
    else circle(x,y,r,done?colour:ink,seen||guide.has(id)?colour:grey,1.759);
    if(o.slot===4&&cache(s,o.book))diamond(x,y,3.44,ink);
    if(canFerry(s,id)&&!done)d.shape([[x-8,y-1],[x-4,y+6],[x+4,y+6],[x+8,y-1]],gold,ink,1.1);
    if((o.slot===5||o.slot===8)&&!done)text(o.outer?ribbons[o.book].mark:book.mark,x,y,12,colour,'center','serif',644);
    if(uncollected(s,id)){
      // A folded corner remains after clearing the fight. Filled districts
      // without their letter used to look identical to completed ones.
      const nx=x+r*.72,ny=y-r*.77;
      d.shape([[nx-4.6,ny-3.3],[nx+4.9,ny-3.3],[nx+4.7,ny+3.7],[nx-4.6,ny+3.7]],ivory,ink,1);
      d.shape([[nx-4.5,ny-3.3],[nx,ny+1],[nx+4.9,ny-3.3]],'#bc452d');
    }
    if(here)circle(x,y,3.677,ink,ivory,1.164);
    if(pin||chosen)circle(x,y,r+4.336,null,chosen?gold:teal,2.11);
    if(chosen||detail&&kin.includes(o)){
      const size=chosen?18.541:15.841,tx=clamp(x,63,width-63),ty=clamp(y+(chosen?-27:23),top+15,end-17);
      d.shade(tx,ty,121,28,.888);text(o.zh,tx,ty,size,chosen?gold:ivory,'center','serif',670,107,2.411);
    }
    region('loc/'+id,x-15,y-15,30,30,o.zh);
  }
  if(!detail){
    const [x,y]=project(islands[last]),can=count>=4;
    d.shade(x,y,126,41,.946);
    diamond(x-46,y,8,s.done[last]?gold:ink,can?gold:grey,1.774);
    text(can?'无名钟室':'河心 '+count+'/4',x+9,y,16.431,can?gold:grey,'center','serif',667,92,2.1);
    if(can)region('loc/'+last,x-62,y-18,123,36,'无名钟室');
  }
  if(s.id!==last){
    const [x,y]=project(s.p),angle=s.p.a;
    group(()=>d.shape([[8,0],[-6,5],[-3,0],[-6,-5]],ivory,ink,1.44),x,y,angle);
  }
  c.restore();
  const p=portrait?mx:(w+width)*.5, side=portrait?w:w-width, y0=portrait?end:top;
  rect(portrait?0:width,y0,side,portrait?h-end:h-top,linear(0,y0,0,h,[[0,'#102530'],[1,'#07121d']]));
  const ry=portrait?y0+22:top+42,sep=portrait?30:53,sw=side-42;
  const label=focus===last?'河心   ·   终章':annex?(selected.annex==='drift'||selected.annex==='mooring'?'鲸骨   ·   夜航':'幕背   ·   戏院'):trail?trail.name+'   ·   '+(selected.quiet?'工坊':selected.boss?'外庭':'支路'):ward?ward.name+'    /    '+ward.scion:'下城六岸';
  const goal=journeyGoal(s);
  const currentBattle=s.id===last&&warning;
  const subtitle=focus===last?(currentBattle?'战斗已暂停':bellGoal(s)):
    marginNote(s,focus)||(!s.pin&&(focus===goal?.id||focus===heart&&(goal?.id===last||goal?.done))?currentBattle?'钟室内正在交战':goal?.clue:'')||
    (canFerry(s,focus)&&!s.done[focus]?'折渡已通，直接登船去找「'+ward.gift+'」。':keyhole(s,focus)||(s.done[focus]?focus===heart?'补给、换招、归岸':selected.story||'沿桥寻找四枚河印':selected.rule||'沿桥寻找四枚河印'));
  text(label,p,ry,portrait?15:19,trail?.colour||ward?.colour||teal,'center','serif',640,sw);
  spaced(selected.zh,p,ry+sep,portrait?23:34,ivory,4.163,'serif',640);
  const body=ry+sep+(portrait?28:51);
  text(subtitle.slice(0,17),p,body,portrait?15.7:18,ivory,'center','serif',532,sw);
  if(subtitle.length>17)text(subtitle.slice(17),p,body+23,portrait?15:17.3,grey,'center','serif',526,sw);
  if(!portrait){
    const y=body+79;
    const lower=y+151,available=h-175-lower,span=Math.min(193,available);
    if(poster&&span>66){
      const width=sw*.942,corner=p-width/2;
      c.save();c.beginPath();c.rect(corner,lower,width,span);c.clip();
      const ex=Math.min(poster.width/width,poster.height/span);
      c.drawImage(poster,0,poster.height*.12,ex*width,ex*span,corner,lower,width,span);
      c.restore();
      rect(corner,lower,width,span,linear(0,lower,0,lower+span,[[0,'#050c172f'],[.52,'#060d1a1b'],[1,'#040913df']]));
      let note=focus===heart?'六桥始发':focus===last?'河心':s.id===last?'回到退潮台':path.length?'过桥 '+path.length+' 次   ·   先到'+islands[path[0].to].zh:'你在这里';
      text(note,p,lower+span-16,16,ivory,'center','serif',635,width-10);
    }
    rule(p,y,sw*.87,'#967242',.53);
    text('河印   '+count+' / 6       信物   '+a.secrets.length+' / 6',p,y+34,18.632,teal,'center','serif',644,sw);
    text('书信   '+a.readings.length+' / 48    折渡   '+(a.ferries?.length||0)+' / 6    工坊   '+(a.workshops?.length||0)+' / 6',p,y+66,16.78,grey,'center','serif',579,sw);
    if(h-y>249&&!currentBattle&&subtitle!==goal?.clue)text(trail?(s.done[trail.rows[1][0]]?trail.stamp+' · '+trail.boon:'在'+trail.rows[1][1]+'找回「'+trail.stamp+'」'):ward&&cache(s,selected.book)?ward.gift+' · '+ward.blessing:goal?.clue||'集齐四印，钟室开门',p,y+121,16.3,gold,'center','serif',600,sw);
  }
  const actionY=portrait?h-63:h-126;
  for(const [i,key,label,on] of [[0,'mark',s.pin===focus?'撤标':'引路',focus!==s.id&&s.id!==last&&focus!==last],
    [1,'warp',canFerry(s,focus)&&!s.done[focus]?'折渡':'摆渡',!s.fight&&(s.done[focus]||canFerry(s,focus))&&focus!==s.id]]){
    const dx=side*.212,x=p+(i?1:-1)*dx,caption=(opts.touch?'':opts.pad?(i?'Y  ':'A  '):i?'T   ':'Enter   ')+label;
    rect(x-dx+5,actionY-21,2*dx-10,42,on?(i?'#205954':'#813829'):'#14242d');
    text(caption,x,actionY,17.962,on?ivory:grey,'center','serif',630,2*dx-17);
    if(on)region(key,x-dx+4,actionY-24,2*dx-8,48,label);
  }
  if(!portrait){
    text('◆ 守门人    ○ 街巷    □ 工坊    红角 余信',width*.5,end+24,15.987,grey,'center','serif',551,width-21);
    text(opts.touch?'点选地点，再引路或摆渡':'↑ ↓ 选择    ·    空格 切近景',p,h-46,16.331,grey,'center','serif',526,sw);
  }
  if(warning){
    const y=edge+19;
    rect(0,edge,w,36,'#152d36');rule(mx,edge+36,w,'#75bcac',.72);
    text(warning,mx,y,portrait?17:19,ivory,'center','serif',650,w-32);
  }
  region('magnify',w-109,edge-70,94,50,'查看分区');
  text(detail?'全图':'细览',w-62,edge-42,17,teal,'center','serif',600);
}
