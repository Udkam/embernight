import { books,ribbons,heart,last,islands,names,crossings,keyhole,cache,emblems,roadAllowed } from './delta.js';
import {atlasFrame,transit} from './projection.js';
import {board,roomPlate} from './murals.js';
import {marginNote,uncollected,journeyGoal,bellGoal} from './pursuit.js';
import {canFerry} from './ferry.js';
import {deepTask} from './passage.js';
import {nightPassage} from './night-passage.js';
import {springScene} from './spring-story.js';
import {springAtlas} from './spring-atlas.js';
import {plateLabels,onPlate} from './chart-markers.js';
import { menuShortcut } from '../layout.js';
import {coldBench} from './kiln-way.js';
import {branchLines,oldAlley,streetChain} from './river-map.js';
import {drawCoasts} from './shore-chart.js';
import {scrollState} from './spring-scroll-foot.js';
import {scrollChart} from './spring-scroll-chart.js';
const {PI,cos,sin}=Math;
const ivory='#f6edd2',gold='#ffcc7c',ink='#091725',teal='#85d0c7',grey='#8ba6ae';
export function nightChart(d,s,L,opts){
  if(scrollState(s))return scrollChart(d,s,L,opts);
  if(springScene(s)){
    if(s.panel.world)worldChart(d,s,L,opts);
    else springAtlas(d,s,L,opts);
    const y=(L.portrait?76:83)+(s.fight&&deepTask(s)?37:0)+25;
    const label=s.panel.world?'回山图':'看六岸';
    d.rect(14,y-17,86,34,opts.hover==='springWorld'?'#2e5d59':'#0e2330db');
    d.text(label,57,y,16.8,ivory,'center','serif',620);
    d.region('springWorld',11,y-21,92,42,label);
    return;
  }
  return worldChart(d,s,L,opts);
}
function worldChart(d,s,L,opts){
  const {text,spaced,rect,c,linear,rule,region,group,circle,diamond,segment}=d;
  const {mx,w,h,small,portrait}=L,m=s.panel,a=s.tide.arc,edge=portrait?76:83;
  // The folio freezes simulation, not advice. Keep the current cue in its
  // own rail under the tabs, independent of the map selection and its zoom.
  const warning=s.fight?deepTask(s):'',top=edge+(warning?37:0);
  const end=h-(portrait?237:57), width=portrait?w:w*.662;
  const selected=islands[m.cursor]||islands[s.id],focus=selected.id,count=emblems(s).length;
  const {place,origin,k,detail,group:kin,trail,ward,annexTitle}=atlasFrame(selected,width,end-top,m.detail,s.id);
  const project=q=>{const [x,y]=place(q);return [x,y+top];};
  const distW=(x,y)=>project({x,y});
  const route=nightPassage(s,focus),path=route.path,guide=new Set(path.map(o=>o.to));
  const isRoute=way=>transit(way,path);
  rect(0,0,w,h,linear(0,0,w*.85,h,[[0,'#0d2832'],[.57,'#081824'],[1,'#050f19']]));
  c.save();c.beginPath();c.rect(0,top,width,end-top);c.clip();
  const plate=roomPlate(selected.id)??(selected.book>=0?selected.book+(trail?7:0):6);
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
  const districts=detail?drawCoasts(d,s,distW,k,origin,width*.5/k,(end-top)*.5/k,new Set(kin.map(o=>o.id))):null;
  if(detail)for(const o of kin){
    const edge=o.edge.map(([x,y])=>distW(o.x+x,o.y+y));
    const q=o.id===focus?gold:trail?.colour||ward.colour;
    if(!districts.has(o.id))d.shape(edge,s.seen[o.id]?q+'2b':'#071826d4',s.seen[o.id]?q+'90':'#486778',1.692);
    for(const [x,y] of o.props)circle(...distW(o.x+x,o.y+y),Math.min(4.5,k*.82),ink,q+'78',1.07);
  }
  for(const way of Object.values(crossings)){
    if(!roadAllowed(s,way))continue;
    const lit=isRoute(way);
    if(detail&&!lit&&oldAlley(way))continue;
    const ps=streetChain(way).map(([x,y])=>distW(x,y));
    const seen=s.seen[way.street]||s.seen[way.end];
    for(let j=1;j<ps.length;j++){
      if(lit||detail)segment(...ps[j-1],...ps[j],'#071421',detail?7:5.2);
      segment(...ps[j-1],...ps[j],lit?gold:seen?'#8eada9':'#63869399',lit?3.52:seen?2.46:1.44);
    }
    if(detail&&seen)for(const branch of branchLines(way,s)){
      const points=branch.map(([x,y])=>distW(x,y));
      const down=branch.some(q=>q[2]<-.1);
      d.shape(points,null,'#071421',4.32,false);
      d.shape(points,null,down?'#7ebdc7':'#d8b68a',2.23,false);
    }
    if(detail&&a.coldEarBowl&&way.kiln?.cold){
      diamond(...distW(coldBench.x,coldBench.y),2.93,'#cfdbad');
    }
  }
  if(path.length){
    const a=onPlate(streetChain(path[0].path,s.id,path[0].to).map(([x,y])=>distW(x,y)),.57);
    if(a)group(()=>d.shape([[10,0],[-5,-5],[-2,0],[-5,5]],ivory,ink,1.4),a.x,a.y,a.angle);
  }
  if(route.closed){
    const a=onPlate(streetChain(route.closed.path,route.closed.from,route.closed.to).map(([x,y])=>distW(x,y)),.48);
    if(a)group(()=>{
      circle(0,0,9.1,'#182029','#f5b890',1.6);
      segment(-3.8,-3.8,3.8,3.8,ivory,1.95);
      segment(-3.8,3.8,3.8,-3.8,ivory,1.95);
    },a.x,a.y);
  }
  const entries=[];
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
    const rank=chosen?4:here?3:pin?2:detail&&kin.includes(o)?1:0;
    entries.push({id,x,y,r,rank,label:rank?o.zh:null});
  }
  const positions=plateLabels(entries,{width,top,end});
  for(const n of entries){
    const near=entries.reduce((v,o)=>o===n?v:Math.min(v,Math.hypot(n.x-o.x,n.y-o.y)),Infinity);
    const hit=Math.max(4,Math.min(15,(near-1)*.49));
    region('loc/'+n.id,n.x-hit,n.y-hit,hit*2,hit*2,islands[n.id].zh);
    const label=positions.get(n.id);
    if(!label)continue;
    const {x,y,w,h,size}=label,colour=n.rank===4?gold:ivory;
    d.shade(x,y,w,h,.906);
    text(n.label,x,y,size,colour,'center','serif',665,w-8,2.1);
    region('loc/'+n.id,x-w*.5,y-h*.5,w,h,n.label);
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
  const label=focus===last?'河心   ·   终章':annexTitle||(trail?trail.name+'   ·   '+(selected.quiet?'工坊':selected.boss?'外庭':'支路'):ward?ward.name+'    /    '+ward.scion:'下城六岸');
  const goal=journeyGoal(s);
  const currentBattle=s.id===last&&warning;
  const story=springScene(s,focus)?.story??selected.story;
  const subtitle=focus===last?(currentBattle?'战斗已暂停':bellGoal(s)):
    route.kind==='sealed'?(s.seen[focus]?story||selected.rule:'对岸尚未到过。'):
    marginNote(s,focus)||(!s.pin&&(focus===goal?.id||focus===heart&&(goal?.id===last||goal?.done))?currentBattle?'钟室内正在交战':goal?.clue:'')||
    (canFerry(s,focus)&&!s.done[focus]?'折渡已通，直接登船去找「'+ward.gift+'」。':keyhole(s,focus)||(s.done[focus]?focus===heart?'补给、换招、归岸':story||'沿桥寻找四枚河印':selected.rule||'沿桥寻找四枚河印'));
  text(label,p,ry,portrait?15:19,trail?.colour||ward?.colour||teal,'center','serif',640,sw);
  spaced(selected.zh,p,ry+sep,portrait?23:34,ivory,4.163,'serif',640);
  const body=ry+sep+(portrait?28:51);
  text(subtitle.slice(0,17),p,body,portrait?15.7:18,ivory,'center','serif',532,sw);
  if(subtitle.length>17)text(subtitle.slice(17),p,body+23,portrait?15:17.3,grey,'center','serif',526,sw);
  const rail=portrait?h-105:body+58,actionY=portrait?h-63:h-126;
  const tone=route.kind==='sealed'?'#ffc49a':route.kind==='here'?teal:gold;
  const inside=(route.kind==='sealed'?'×  ':route.kind==='walk'?'→  ':'')+route.tag+'    '+route.line;
  const panelW=Math.max(110,sw-4);
  rule(p,rail-14,panelW,'#917959',.59);
  text(inside,p,rail,portrait?15.7:16.4,tone,'center','serif',645,panelW-4);
  if(!portrait){
    const y=rail+37;
    const lower=y+125,available=h-146-lower,span=Math.min(181,available);
    if(poster&&span>66){
      const width=sw*.942,corner=p-width/2;
      c.save();c.beginPath();c.rect(corner,lower,width,span);c.clip();
      const ex=Math.min(poster.width/width,poster.height/span);
      c.drawImage(poster,0,poster.height*.12,ex*width,ex*span,corner,lower,width,span);
      c.restore();
      rect(corner,lower,width,span,linear(0,lower,0,lower+span,[[0,'#050c172f'],[.52,'#060d1a1b'],[1,'#040913df']]));
      text(annexTitle||ward?.name||'退潮台 / 河心',p,lower+span-16,15.5,ivory,'center','serif',576,width-10);
    }
    if(y+45<actionY-21){
      rule(p,y,sw*.87,'#967242',.53);
      text('河印   '+count+' / 6       信物   '+a.secrets.length+' / 6',p,y+34,18.632,teal,'center','serif',644,sw);
    }
    if(y+78<actionY-21)text('书信   '+a.readings.length+' / 48    折渡   '+(a.ferries?.length||0)+' / 6    工坊   '+(a.workshops?.length||0)+' / 6',p,y+66,16.78,grey,'center','serif',579,sw);
  }
  for(const [i,key,label,on] of [[0,'mark',s.pin===focus||focus===s.id&&s.pin?'撤标':'引路',route.mayPin],
    [1,'warp',route.boat||'摆渡',!!route.boat]]){
    const dx=side*.212,x=p+(i?1:-1)*dx;
    const caption=on?(opts.touch?'':opts.pad?(i?'Y  ':'A  '):i?'T   ':'Enter   ')+label:
      i?'暂无摆渡':route.kind==='here'?'当前地点':route.kind==='sealed'?'不可引路':'没有步行标记';
    rect(x-dx+5,actionY-21,2*dx-10,42,on?(i?'#205954':'#813829'):'#14242d');
    text(caption,x,actionY,17.962,on?ivory:grey,'center','serif',630,2*dx-17);
    if(on)region(key,x-dx+4,actionY-24,2*dx-8,48,label);
  }
  if(!portrait){
    text('→ 步行    × 封口    ◇ 守门人    □ 工坊    红角 余信',width*.5,end+24,15.4,grey,'center','serif',551,width-21);
    const zoom=menuShortcut('dash',opts.pad);
    const toggle=zoom ? zoom+(detail?' 返回全图':' 切近景') : '点右上角'+(detail?'全图':'细览');
    text(opts.touch?'点选地点，再引路或摆渡':(opts.pad?'十字键':'↑ ↓')+' 选择 · '+toggle,p,h-46,16.331,grey,'center','serif',526,sw);
  }
  if(warning){
    const y=edge+19;
    rect(0,edge,w,36,'#152d36');rule(mx,edge+36,w,'#75bcac',.72);
    text(warning,mx,y,portrait?17:19,ivory,'center','serif',650,w-32);
  }
  region('magnify',w-109,edge-70,94,50,detail?'返回全图':'查看分区');
  text(detail?'全图':'细览',w-62,edge-42,17,teal,'center','serif',600);
}
