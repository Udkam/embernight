import { nightChart } from '../ebb/chart.js';
import {springScene} from '../ebb/spring-story.js';
import { drawExposedBank,drawRopeLane } from '../ebb/shore-chart.js';
import { isDelta } from '../ebb/delta.js';
import { areas, clamp } from '../land.js';
import { menuShortcut } from '../layout.js';
import { etching } from './engrave.js';
import { copperplate, quarter } from './cartography.js';
import { stroke } from './woodcut.js';
import { lens } from './atlas.js';
import { trace } from './survey.js';
import { lower } from './ground.js';
import { inlets } from './inlets.js';
import { districtNames, knownPlace, gifts } from './errands.js';
import { places, titleOf, task, landmark } from './story.js';

const gold = '#efbc72', ivory = '#fff1d3', water = '#6ee6d8', ink = '#061421', mute = '#9cb4bf';
const { min, max, PI, sin, cos } = Math;
export function tabs(d, s, L, opts) {
  const { mx,w,portrait,small } = L;
  const y = portrait ? small ? 37 : 48 : small ? 39 : 51;
  const span = min(151,(w-(portrait?154:w<892?212:318))/3);
  const page = s.panel.page;
  const titles=[springScene(s)&&!s.panel.world?'山图':'夜图','行囊','设置'];
  const fs=min(25.3,span*.252);
  const arrows=!portrait&&w>837;
  d.shade(mx, y, span*4.57, 79, .63);
  for (let i=0;i<3;i++) {
    const x=mx+(i-1)*span, live=page===i;
    const c=live?'#ffefd8':opts.hover==='page/'+i?gold:mute;
    if(live){
      stroke(d,x,y+1,span*.809,fs*1.64,'#942d23',-.065,.94);
      stroke(d,x+5,y+fs*.835,span*.595,2.3,'#ef7656',-.033,.95);
    }
    d.spaced(titles[i],x,y,fs,c,4.8,'serif',live?670:560);
    d.region('page/'+i,x-span*.5,y-30,span,60,titles[i]);
  }
  if (arrows) for(const k of [-1,1])
    d.icon('arrow',mx+k*(1.5*span+7),y,9.1,'#c5c6b6',k<0?PI:0);
  const x=portrait?36:51;
  d.icon('back',x,y,16.6,opts.hover==='back'?gold:ivory);
  const show=!opts.touch&&!portrait&&w>=892;
  if(show)d.text(menuShortcut('map',opts.pad)+'   合上',x+28,y,17.7,'#d5d9cb','left','serif',590,80);
  d.region('back',x-31,y-31,show?138:62,62,'合上');
}
function compass(d, x, y, r) {
  for (const k of [1, 0.93, 0.72]) d.circle(x, y, r * k, null, '#b99c6246', k === 0.93 ? 1.5 : 0.83);
  for (let i = 0; i < 32; i++) {
    const a = i * PI / 16, length = i % 4 ? 0.9 : 0.8;
    d.segment(x + r * cos(a), y + r * sin(a), x + r * length * cos(a),
      y + r * length * sin(a), '#d5b3736e', 0.96);
  }
  for (let j = 0; j < 8; j++) d.group(() => {
    const h = r * (j % 2 ? 0.44 : 0.82);
    d.shape([[0, -h], [r * 0.1, 0], [0, r / 7]], j ? '#b9a4784e' : '#edca8b');
    d.shape([[0, -h], [-r * 0.1, 0], [0, r / 7]], j ? '#76695042' : '#967846');
  }, x, y, j * PI / 4);
  d.circle(x, y, 3, ink, gold, 1.3);
  d.text('北', x, y - r - 13, 14.2, gold, 'center', 'serif', 700);
}

const directions={
  Docks:'北桥去百灯阶，西栈接船坞。',
  Steps:'转桥改道。青灯旁有下层楼梯。',
  Grove:'西岸歇着曳索工的缆车。',
  Haven:'热汤摊收货签，也教武技。',
  Hunt:'两口旧油炉之间，能敲响第三声。',
  Keel:'船坞里，潮水托起过一座庙。',
  Ink:'月照水面，身后还有一双蹄印。',
  Loom:'伞转过一圈，檐下多了一根丝。',
  Bamboo:'写着地址的纸雁落在竹梢上。',
  Scribe:'信都没有拆。收信人住在哪儿？',
  Falls:'字迹被洗掉了。让水往上流呢？',
  ReedHall:'每到入夜，第七只雁就潜进河底。',
  Beacon:'潮水一退，星盘便偏了一格。',
  Kiln:'碗沿有缺口。金线还在长。',
  School:'窗下，两个空位上的碗还温着。',
  Ferry:'船票背面，有两枚小小的指印。',
  Signs:'灯箱上，满街的字都写反了。',
  Tram:'跳上缆车，横穿楼顶去击鼓坊。',
  Glass:'玻璃花穹里，一滴雨能照亮一条街。',
  Radio:'听到第二响，闪金时接住雷光。',
  Drums:'敲对三个鼓点，雨线就会靠站。',
  Pharmacy:'大夫不收钱，只收一晚上灯火。',
  Sluices:'一根秤杆，两岸的屋檐。',
  Opera:'台口还有空位。船夫刚刚登场。',
};
const crest={heart:'沉城水路',...districtNames};
const count=(s,key)=>s.tide.city?.visited.filter(k=>quarter(k)===key).length||0;
const plateColors={
  west:['#76e1bc','#184349'],north:['#f99873','#4e202e'],
  east:['#f29fb6','#383057'],south:['#ffd289','#563633'],heart:['#7de3df','#154655'],
};
function sluice(d,s,v) {
  const {at,rx,ry}=v, p=s.p, {c,rect,circle,segment}=d;
  const foot=[[-8,37],[-8,29],[8,29],[8,21]].map(([x,y])=>at({x,y}));
  function under() {
    d.shape(foot,null,'#074758',rx*2.132,false);
    c.setLineDash([3.9,3.3]);
    d.shape(foot,null,water,max(1.42,.272*rx),false);
    c.setLineDash([]);
  }
  if (!lower(p)) under();
  const a=(p.bridge==='ns'?0:1)+(p.bridge==='ns'?1:-1)*min(1,s.tide.turn/432);
  d.group(()=>{
    c.scale(rx,ry);
    c.rotate(a*PI/2);
    rect(-2.2,-6,4.4,12,'#dfb169');
    rect(-1.75,-6,3.5,12,'#593e28');
    for(let i=-4;i<=4;i++) segment(-1.58,i,1.58,i,'#efba77ac',.24);
    circle(0,0,1.16,ink,gold,.225);
  },...at(areas.Steps));
  if (lower(p)) under();
}
function cursor(d,s,v,opts) {
  const m=s.panel,p=s.p, {at,rx,ry,width,top,bottom}=v;
  const {c,shape,text,glow,diamond,circle,segment,region}=d;
  const t=opts.reduced ? 0 : m.elapsed||0;
  const detail=rx>5.28 || v.z>1.44;
  const goal=s.pin || m.cursor, mark=landmark(s,goal);
  const [px,py]=at(p);
  if ((s.id!==goal || mark) && !s.fight && !s.tide.turn && !s.tide.relaying && !s.tide.stopped) {
    const path=[p,...trace(p,mark?.key==='ward'?goal:mark?.key||goal)].map(at);
    if (path.length>1) {
      shape(path,null,'#041629b9',6,false);
      shape(path,null,s.pin?'#f3a14294':'#cec57738',3.669,false);
      c.save();
      c.lineDashOffset=-(t%11)*12.528;
      c.setLineDash(s.pin?[7.1,5.34]:[2.71,4.85]);
      shape(path,null,s.pin?'#ffe489':'#fff8cdca',s.pin?2.782:2.184,false);
      c.restore();
    }
  }
  const hot=opts.hover?.startsWith('loc/')&&opts.hover.slice(4);
  const narrow=rx<2.71;
  const rows=places.map((id,i)=>{
    const a=areas[id], [x,y]=at(a);
    const here=s.id===id, chosen=m.cursor===id, live=chosen||hot===id;
    const pin=s.pin===id, name=titleOf(id);
    const size=(narrow?16.8:detail?21.36:19.72)+(live?1.077:0);
    const l=clamp(x,9+size*name.length*.51,width-9-size*name.length*.51);
    const cy=y+(id==='Steps'?1:0);
    const r=clamp(rx*10.51,20,56);
    const h=clamp(ry*8.41,19,43);
    const baseline=clamp(cy+(detail?min(ry*5.983,44):max(14,ry*5.794)),top+14,bottom-15);
    const weight=chosen?4:pin?3:here?2:live?1:0;
    return {id,i,x,y,l,r,h,here,chosen,pin,live,name,size,baseline,weight};
  }).filter(q=>q.x>-q.r&&q.x<width+q.r&&q.y>top-q.h&&q.y<bottom+q.h);
  const taken=[];
  // Labels follow the subject unless a neighbouring name, the binding or
  // the actual player is in the way. Never move the surveyed hit point.
  for(const q of rows.sort((a,b)=>b.weight-a.weight)){
    const {size,baseline,l,name}=q;
    // The full plate is still selectable, but reserve labels for known
    // ground, landmarks and the cursor until the traveller zooms in.
    if(s.tide.arc && !detail && !q.live && !q.pin && !s.seen[q.id] &&
      !['Steps','Grove','Haven','Hunt','Keel','Loom','Ink','School'].includes(q.id))continue;
    const w=name.length*size+.613*size, h=size+3.36;
    const choices=[[0,0],[0,h],[0,-h-.818*q.h],[-size*.78,0],[size*.78,0],[0,-h*2],[0,h*1.31],[0,-h*.793]];
    for(const [dx,dy] of choices){
      const x=l+dx,y=baseline+dy;
      if(y-h/2<top || y+h/2>bottom || x<w/2 || x>width-w/2 ||
        (Math.abs(x-px)<w/2+10&&Math.abs(y-py)<h/2+10) ||
        taken.some(b=>Math.abs(x-b.x)<(w+b.w)/2 && Math.abs(y-b.y)<(h+b.h)/2))continue;
      q.label={x,y,w,h}; taken.push(q.label);break;
    }
  }
  for(const q of rows.reverse()){
    const {id,x,y,r,h,chosen,pin,live,name,size,label}=q;
    const [tint]=plateColors[quarter(id)];
    const seen=s.seen[id], done=s.done[id], edge=chosen?gold:pin?water:hot===id?ivory:null;
    if(live||pin) {
      const rad=clamp(rx*11.9,20,64);
      glow(x,y-4,rad*1.32,(edge||gold)+'28');
      const R=rad*(1.017+.031*sin(t*2.04));
      for (let i=0;i<4;i++) {
        const angle=i*PI/2;
        d.arc(x,y-4,R,angle-.349,angle+.349,edge,1.53);
        diamond(x+cos(angle)*R,y-4+sin(angle)*R,2.34,edge);
      }
    }
    if (label) {
      const {x:lx,y:ly,w,h}=label;
      if (Math.abs(ly-y)>q.h*1.28) segment(x,y,lx,ly,'#ffdea25c',1);
      const bg=chosen?'#f8d493':'#071625d5';
      const span=w*.501;
      if(!edge) d.shade(lx,ly,w+15,h+8,.726);
      else shape([[lx-span-5,ly],[lx-span,ly-h*.504],[lx+span,ly-h*.504],[lx+span+5,ly],
        [lx+span,ly+h*.504],[lx-span,ly+h*.504]],bg,edge||'#c8dfd22e',chosen?1.426:.87);
      text(name,lx,ly+.533,size,chosen?'#251518':pin?water:seen||live?ivory:'#e2e8de','center','serif',650,w-5,edge?0:3.674);
      if(done) diamond(lx-span,ly,3.53,water,ink,1.21);
      else if(inlets[id]||id==='Hunt')diamond(lx-span,ly,4.227,'#ed6849',ink,1.045);
    }
    if (detail || id===s.id || pin) {
      const clue=landmark(s,id);
      if(clue) {
        const [u,w]=at(clue.pos);
        const col=clue.key==='answer'?water:pin?gold:tint;
        if(Math.hypot(u-px,w-py)>14) {
          glow(u,w,22,col+'76');
          circle(u,w,10.6,ink,col,1.29);
          d.icon(clue.icon,u,w,6.79,col);
        }
      }
    }
    const left=max(0,min(x-r,label?label.x-label.w/2:x)), right=min(width,max(x+r,label?label.x+label.w/2:x));
    const high=max(top,min(y-h,label?label.y-label.h/2:y)), low=min(bottom,max(y+h,label?label.y+label.h/2:y));
    if(right-left>12&&low-high>10) region('loc/'+id,left,high,right-left,low-high,name);
  }
  // The jade needle is the actual actor. The gold brackets are the cursor.
  glow(px,py,26,'#45ffded4');
  circle(px,py,10.55,ink,water,1.774);
  circle(px,py,12.742+sin(t*3.68),null,'#8bffec91',1.15);
  d.group(()=>shape([[9,0],[-5,-5.513],[-2.634,0],[-5,5.513]],'#affff1',water,.932),
    px,py,Math.atan2(sin(p.a)*ry,cos(p.a)*rx));
}
export function imprint(d,x,y,r,id,time,alpha=1) {
  const {segment,circle,group,diamond,glow,c}=d;
  const [tone,sky]=plateColors[quarter(id)];
  group(()=>{
    glow(0,0,1.796,sky+'cc');
    circle(0,0,.921,'#091522',tone+'61',.0098);
    circle(0,0,1,null,tone+'84',.006);
    circle(0,0,1.079,null,gold+'59',.004);
    for(let i=0;i<64;i++) {
      const a=i*PI/32+time*.022;
      const h=i%4?.971:.929;
      segment(cos(a)*h,sin(a)*h,cos(a)*1.009,sin(a)*1.009,tone+'c4',.007);
    }
    for(let i=0;i<4;i++) {
      const a=i*PI/2;
      diamond(1.079*cos(a),1.079*sin(a),.043,gold);
    }
    circle(0,0,.83,sky,null);
    glow(0,-.22,.867,tone+'66');
    for(let i=0;i<12;i++){
      const a=i*2.39996323, k=.511+i*.024;
      circle(cos(a)*k,sin(a)*k,.009+i%3*.004,warm(i));
    }
    function warm(i) {return i%3?ivory:tone;}
    for (let i=0;i<5;i++) {
      const u=.563+.054*i;
      const w=.451-.051*i;
      segment(-w,u,w,u,tone+'85',.013);
    }
    group(()=>etching(c,id),0,.393,0,1,.075);
  },x,y,0,alpha,r);
}
function info(d,s,L,opts,v) {
  const {w,h,mx,portrait,short,small}=L;
  const {text,spaced,region,segment,rect,linear,diamond}=d;
  const m=s.panel,id=m.cursor,selected=landmark(s,id), here=s.id===id, pin=s.pin===id;
  const compact=portrait||short;
  const left=portrait ? 0 : v.width, width=w-left;
  const x=portrait?mx:left+width*.496;
  const bottom=portrait?h-48:v.bottom;
  const head=portrait?v.bottom:v.top;
  const total=bottom-head;
  const key=quarter(id), [tone]=plateColors[key];
  const title=titleOf(id);
  const status=here?'所在处':pin?'追踪中':s.done[id]?'已安定':s.seen[id]?'已到访':'未到访';
  const primaryNote = s.tide.arc && !s.tide.ledger.hunt && ({
    Docks:!s.tide.ledger.pier?'循灯北走，孩子的船卡在桥下。':null,
    Steps:!s.tide.route?'手轮救船；青灯阶下能听见阿釜。':null,
    Haven:'热汤补给，碗底藏着药钱的收据。',
    Hunt:'獒守着退水闸。先过守闸双生。',
    Loom:'冲断雨线，织电伶会现身。',
    Ink:'照水鹿留下两道影子。真身有红签。',
    Keel:'脚下的渡板，能挡负舟公的落船。',
    Grove:'敲过桥管，哑钟就会回答。'
  })[id];
  const shortNote=primaryNote||(selected?.key==='answer'?'沿青色虚线下到桥底。':selected?.key==='ward'?
    (knownPlace(s,id)?directions[id]:selected.action):selected?.name?(pin?'循金线去':'附近有')+selected.name:
    here&&!s.tide.stopped ? task(s) : directions[id]);
  if(!portrait) {
    rect(left-11,0,width+11,h,linear(left-11,0,w,0,[[0,'#07132300'],[.092,'#071524'],[.576,'#081728'],[1,'#040d18']]));
    segment(left+1,head,left+1,bottom,'#b5945f39',1.23);
    for (const f of [.061,.077,.5,.924,.94]) diamond(left,head+f*total,f===.5?4.663:2.199,'#d3ab77');
    const r=min(total*.189,width*.225), y=head+total*.255;
    imprint(d,x,y,r,id,opts.reduced?0:m.elapsed||0);
    const f=head+total*.522;
    spaced(crest[key]+'   ·   '+status,x,f,small?15:16.81,tone,2.36,'serif',640);
    spaced(title,x,f+.094*total,clamp(total*.073,26,46),ivory,compact?3:5,'serif',680);
    d.rule(x,f+.165*total,width*.596,'#b59662',.629);
    text(shortNote,x,f+.229*total,small?17:19,selected?water:'#e1dcc9','center','body',520,width*.886);
    if(!compact) {
      const state=key==='heart' || inlets[id] ? (s.done[id]?'脱战后可传送':'安定后可传送') :
        count(s,key)===4 ? gifts[key][0]+'   ·   已得' : crest[key]+'信物     '+count(s,key)+' / 4';
      text(state,x,f+.293*total,16.3,mute,'center','body',480,width*.89);
    }
  } else {
    rect(0,head,w,h-head,linear(0,head,w,h,[[0,'#102638'],[1,'#051321']]));
    d.rule(mx,head,w*.942,gold,.66);
    const r=min(w*.121,total*.244);
    imprint(d,w*.19,head+total*.336,r,id,opts.reduced?0:m.elapsed||0);
    const pos=w*.358;
    text(crest[key]+'    ·    '+status,pos,head+total*.144,16,tone,'left','serif',640);
    text(title,pos,head+total*.328,clamp(total*.171,24,35),ivory,'left','serif',680);
    text(shortNote,pos,head+total*.53,17,selected?water:'#dadfcc','left','body',510,w*.608);
  }
  const ty=head+total*(portrait?.81:compact?.882:.925);
  const buttonWidth=(portrait?width*.416:min(width*.416,182));
  for (const i of [0,1]) {
    const enabled=i ? !s.fight && !s.tide.turn && !s.tide.relaying && (!s.tide.ledger.hunt || s.p.sluice) && !s.tide.pressure &&
       s.done[id] && !s.tide.stopped && !here : !s.tide.stopped && !s.tide.relaying && (pin || !!selected || !here);
    const title=i?'传送':pin?'取消追踪':here&&!selected?'所在处':'追踪';
    const k=i?'warp':'mark', highlight=enabled&&opts.hover===k;
    const tx=x+(i-.5)*(buttonWidth+12);
    const caption=opts.touch?title:[opts.pad?'A':'Enter',opts.pad?'Y':'T'][i]+'   '+title;
    const color=enabled?highlight?ivory:gold:'#748990';
    const span=buttonWidth*.5,y=min(25,total*(portrait?.141:.057));
    d.shape([[tx-span,ty],[tx-span+9,ty-y],[tx+span-9,ty-y],[tx+span,ty],[tx+span-9,ty+y],[tx-span+9,ty+y]],
      highlight?'#493725':enabled?'#292628':'#0b1a28',color+(enabled?'a1':'46'),1.284);
    text(caption,tx,ty,17.94,color,'center','body',630,buttonWidth-21);
    if(enabled)region(k,tx-span,ty-29,buttonWidth,58,title);
  }
}
function overTraveller(p,v) {
  const [x,y]=v.at(p);
  return x>11 && x<v.width-11 && y>v.top+11 && y<v.bottom-11;
}
export function chart(d,s,L,opts) {
  if(isDelta(s.id)){nightChart(d,s,L,opts);tabs(d,s,L,opts);return;}
  const {w,h,portrait,small,mx}=L, m=s.panel;
  const {rect,linear,region,segment,text,c,diamond,group}=d;
  const v=lens(m,L);
  m.view=v;
  const {width,top,bottom,height,z}=v;
  rect(0,0,w,h,linear(0,0,w,h,[[0,'#071420'],[.48,'#0a1d2b'],[1,'#040d1a']]));
  c.save();
  c.beginPath();c.rect(0,top,width,height);c.clip();
  copperplate(c,v,s.p.sluice);
  drawExposedBank(d,s.p,v);
  drawRopeLane(d,s.p,v);
  sluice(d,s,v);
  const edge=linear(0,top,0,bottom,[[0,'#061421cd'],[.065,'#06142100'],[.915,'#06142100'],[1,'#061421df']]);
  rect(0,top,width,height,edge);
  rect(0,top,width,height,linear(0,0,width,0,[[0,'#061421bf'],[.057,'#06142100'],[.938,'#06142100'],[1,'#061421c9']]));
  cursor(d,s,v,opts);
  c.restore();
  for(const y of [top,bottom]) {
    segment(18,y,width-16,y,'#bd9b6966',1);
    for(const x of [14,width-13])diamond(x,y,2.721,gold);
  }
  if (portrait && z===1 && height>v.ry*200+138) {
    const band=(height-164*v.ry)*.5;
    const y=top+band*.432;
    rect(0,top,width,band,linear(0,top,0,top+band,[[0,'#0d2130'],[.576,'#091c2b'],[1,'#06142100']]));
    rect(0,bottom-band,width,band,linear(0,bottom,0,bottom-band,[[0,'#0d2130'],[.619,'#091c2b'],[1,'#06142100']]));
    d.rule(mx,y,width*.78,'#d0a76b',.43);
    d.shade(mx,y,220,61,.996);
    d.spaced('烛河水路图',mx,y,22.1,ivory,5.21,'serif',600);
    const sy=bottom-band*.45;
    for(const [j,[txt,col]] of [['所在处',water],['追踪',gold],['强敌','#ed8069']].entries()) {
      const xx=(j+1)*w*.25;
      diamond(xx-31,sy,5.1,col);
      text(txt,xx+7,sy,16.61,'#d1d4ce','center');
    }
  }
  if (!portrait && z===1) {
    const x=width-min(62,width*.065), y=top+height*.124;
    compass(d,x,y,min(36,height*.061));
  }
  info(d,s,L,opts,v);
  const n=places.filter(id=>s.seen[id]).length;
  if (!portrait && w>1268) {
    const x=max(width-12,mx+237);
    text('行迹    '+String(n).padStart(2,'0')+'   /   '+places.length,x+23,top*.563,17.1,mute,'left','serif',650,w-x-139);
  }
  // A fold-out thumb on the upper edge stays reachable after panning.
  const x=portrait?w-42:w-92,y=portrait?48:small?39:51;
  if (z>1 && !overTraveller(s.p,v)) {
    const tx=width-43,ty=bottom-43;
    d.circle(tx,ty,24,ink,gold,1.8);
    d.icon('pin',tx,ty,12,water);
    region('locate',tx-30,ty-30,60,60,'回到所在处');
  }
  const r=portrait?19:15;
  group(()=>{
    d.circle(-2,-3,r*.599,ink,gold,2.18);
    segment(6,6,r*.859,r*.823,gold,3.18);
    segment(-2-r*.298,-3,-2+r*.298,-3,ivory,1.726);
    if(z===1)segment(-2,-3-r*.298,-2,-3+r*.298,ivory,1.726);
  },x,y);
  if(!portrait)text(z===1?'细览':'全图',x+24,y,16.762,gold,'left','serif',610);
  region('magnify',x-27,y-29,portrait?60:93,58,z===1?'放大夜图':'返回全图');
  const cy=h-(portrait?24:L.short?19:28);
  const move=opts.pad?'十字键': '↑ ↓';
  const zoom=opts.pad?'X': [menuShortcut('dash'),'滚轮'].filter(Boolean).join(' / ');
  const note=opts.touch?(z===1?'点选地点    ·    双指缩放    ·    左右换页':'拖动看图    ·    双指缩放    ·    点顶部换页'):
    move+'   选地点        '+zoom+'   缩放        ← →   换页';
  text(note,mx,cy,small?16.2:17.131,mute,'center','body',530,w-39);
  tabs(d,s,L,opts);
}
