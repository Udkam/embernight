import {islands} from './delta.js';
import {rootReady} from './nursery-way.js';
import {springFields,springFieldAt} from './spring-fields.js';
import {springScene,springMapSites,isSpringAtlasSite,springErrand} from './spring-story.js';
import {surveyRoute} from './spring-survey-route.js';
import {canReadTrails,trailClue,trailNumber,trailStory,trailPreview} from './spring-atlas-trail.js';
import {nightPassage} from './night-passage.js';
import {deepTask} from './passage.js';
import {menuShortcut,primary} from '../layout.js';

const {min,max,PI,sin,cos,hypot}=Math;
const gold='#efc47e',ivory='#fff4d6',pool='#9ad8cb',ink='#071823',mute='#b1c7bf';
const landmark={
  Mayfly:{place:'旧渡',clue:'向北上山，或向东去听水车。'},
  Petals:{place:'花圃',clue:'走到花心，找背光的那一瓣。'},
  Dewfall:{place:'水坊',clue:'穿过水车的雾，顺雨沟往北。'},
  Aurora:{place:'庭主',clue:'到池心叩门，折枝人在水边等你。'},
  Registry:{place:'断印',clue:'大印落下时，白槽里可以站人。'},
  NameEaves:{place:'归信',clue:'走近檐下系着黄布的木夹。'},
  Landscape:{place:'卷口',clue:'沿桥走到纸背，听到水声按 E 入画。'}
};
const choices={
  Mayfly:[['Petals','北上，沿缓坡上山'],['Dewfall','东行，过浅水道']],
  Petals:[['WindField','向西，绕过种子楼'],['Aurora','向东，循水光上坡']],
  Dewfall:[['DyeFlat','往南，穿过晾布架'],['Aurora','往北，沿着雨沟走']],
  Aurora:[['Petals','向西，沿坡道下山'],['Dewfall','向南，沿水道回城']],
  Registry:[['Dewfall','向西，沿纸槽回园']],
  NameEaves:[['Registry','向南，从月门返回']],
  Landscape:[['Registry','沿西南卷边，回到印台']]
};
// Project every point in the same orthographic shot as the WebGL renderer.
// The offset reserves paper for the legend without re-centring the valley.
// Elevations are in scene metres and affect vertical screen coordinates.
export function springSurvey(s,L){
  if(s.tide?.arc?.scroll?.inside)return null;
  if(!springScene(s))return null;
  const {w,h}=L,portrait=L.portrait||w<650;
  const detail=!!s.panel?.detail,edge=portrait?76:83;
  const warning=s.fight?deepTask(s):'';
  const top=edge+(warning?37:0);
  const width=portrait?w:w-max(315,min(405,w*.273));
  const end=h-(portrait?221:46),height=end-top;
  const east=isSpringAtlasSite(s,'Registry'),leaf=s.tide?.chronicle?.paperHome;
  const scroll=isSpringAtlasSite(s,'Landscape'),extent=scroll?172:east?150:114;
  const focus=east&&isSpringAtlasSite(s,s.panel?.cursor)?islands[s.panel.cursor]:s.p;
  let left=east?min(s.p.x-18,focus.x-19):min(206,s.p.x-7.5),right=east?max(s.p.x+18,focus.x+19):max(285,s.p.x+7.5);
  let north=east?min(s.p.y,focus.y)-21:min(-156,s.p.y-13),south=east?max(s.p.y,focus.y)+21:max(-77,s.p.y+8.5);
  const phi=portrait?1.166:.968,down=sin(phi),up=cos(phi);
  const preview=trailPreview(s);
  // A close view follows the selected walk including its bends. Neither
  // field centre fits the garden's original island-only close crop.
  if(detail&&preview?.route){
    const points=preview.route.points;
    const xs=points.map(([x])=>x),zs=points.map(([,z,y])=>z-y*up/down);
    left=min(...xs)-14;right=max(...xs)+14;
    north=min(...zs)-13;south=max(...zs)+13;
  }
  const k=min(width/(detail?right-left:extent),height/(detail?(south-north)*down:112*down));
  const [cx,cz]=detail?[(left+right)*.5,(north+south)*.5]:[scroll?261:east?252:232.75,-115.5];
  const center={x:cx,z:cz,w:east?extent:106,depth:55,atlas:true};
  const x=cx+(w-width)*.5/k,z=cz+(h-end-top)*.5/k/down;
  const project=(x,z,y=0)=>[width*.5+(x-cx)*k,height*.5+((z-cz)*down-y*up)*k];
  const frame={atlas:true,east,scrollSite:scroll,room:s.id,mode:'play',x,y:0,z,theta:0,phi,w:w/k,h:h/k,
    center,reduced:true,portrait,bloom:rootReady(s)?1:0};
  if(frame.bloom)frame.sunrise={x:265,z:-139,radius:186,reveal:1};
  return {width,height,end,top,edge,k,project,frame,portrait,warning,preview,key:[w,h,detail,s.id,frame.bloom,top,springMapSites(s).length,leaf,cx,cz,k].join('/')};
}
// The stroke is projected from the same collision samples that lead the
// player. Arrowheads are spaced by arc length, never by sample density.
function pathInk(d,points,project,k){
  if(points.length<2)return;
  const line=points.map(([x,z,y=0])=>project(x,z,y));
  const width=min(2.45,max(1.55,k*.3));
  d.shape(line,null,'#241816ad',width+2.8,false);
  d.shape(line,null,'#eeb15e',width,false);
  const step=max(48,k*10);
  let n=step*.45;
  for(let i=1;i<line.length;i++){
    const [x,z]=line[i-1],[b,v]=line[i],len=hypot(b-x,v-z);
    if(len<.001)continue;
    for(;n<len;n+=step){
      const u=x+(b-x)*n/len,w=z+(v-z)*n/len;
      d.group(()=>d.shape([[-3.65,-3.6],[4.7,0],[-3.65,3.6],[-1.73,0]],ivory,'#794420',.95),u,w,Math.atan2(v-z,b-x));
    }
    n-=len;
  }
  const [x,y]=line.at(-1);
  d.circle(x,y,5.3,'#803621','#f8ce80',1.25);
  d.diamond(x,y,2.7,ivory);
}
function compass(d,x,y){
  d.circle(x,y,19,'#08202bbc','#b79e66ac',1);
  for(let i=0;i<8;i++){
    const t=i*PI*.25;
    d.segment(x+14*cos(t),y+14*sin(t),x+19*cos(t),y+19*sin(t),'#e6c888ad',1.1);
  }
  d.shape([[x-5,y+6],[x,y-18],[x+5,y+6],[x,y+2]],gold,ink,1);
  d.text('北',x,y-30,15,ivory,'center','serif',650,30,2.6);
}

function site(d,s,id,project,k,opts,top,portrait,focused){
  const q=islands[id],on=id===focused,here=s.id===id,pin=s.pin===id;
  const [cx,y]=project(q.x,q.y);
  // The northwest road enters directly from below. Keep its turning
  // arrow visible between the western slope and the flower court.
  const x=id==='Petals'?cx-min(42,5.4*k):cx;
  const yy=y+min(50,max(23,k*(id==='Petals'?5.6:4.8)));
  const hot=opts.hover==='loc/'+id;
  const r=min(max(50,7.8*k),k*19.4),weight=on||hot?700:595;
  d.glow(x,yy,65,'#041013bd');
  const font=on?portrait?20:24:portrait?16.5:19.5;
  d.text(q.zh,x,yy,font,on||hot?'#ffdb8b':ivory,'center','serif',weight,2*r,4);
  if(on||pin){
    d.segment(x-27,yy+15,x+27,yy+15,gold,1);
    d.diamond(x,yy+15,3.5,gold,ink,.91);
  }
  if(here&&!on)d.circle(x-font*1.76,yy,3.1,pool,ink,.93);
  const y0=max(1,y-5.6*k,yy+20-28*k);
  d.region('loc/'+id,x-r,top+y0,r*2+(cx-x),yy+20-y0,q.zh);
  return [x-r,y0,cx+r,yy+20];
}

function fieldSign(d,s,q,opts,sheet,occupied){
  const {project,portrait,width,height,top}=sheet;
  const [x,y]=project(...q.center,q.sample(...q.center).floor);
  if(x<0||x>width||y<0||y>height)return;
  const key='trail/'+q.id,active=s.panel.cursor===q.id,hot=opts.hover===key;
  const note=trailStory(s,q.id),r=portrait?43:48,offset=q.id==='WindField'?-30:30;
  // Leave the player's ring, the destination dot and all island hit areas
  // uncovered even on a small screen or at the northern edge of the sheet.
  const place=[[0,offset],[0,-offset],[-r-16,0],[r+16,0],[-r,offset],[r,-offset],[0,0]]
    .map(([u,v])=>[max(r+5,min(width-r-5,x+u)),max(23,min(height-23,y+v))])
    .find(([a,b])=>occupied.every(([l,t,h,k])=>a+r<l||a-r>h||b+21<t||b-21>k));
  if(!place)return;
  const [a,b]=place,color=active||hot?ivory:note.done?pool:gold;
  if(hypot(a-x,b-y)>21)d.segment(x,y,a,b,active?gold:'#e8cd9399',1.1);
  d.shape([[a-r,b-12],[a+r-3,b-14],[a+r,b+12],[a-r+3,b+14]],active?'#903e29':'#09232cea',color,.85);
  if(opts.pad||opts.touch)d.icon(q.id==='WindField'?'wing':'wave',a-r+14,b,8,color);
  else d.text(trailNumber(q.id),a-r+14,b,15,color,'center','serif',660);
  d.text(q.name,a+8,b,portrait?15.4:17,color,'center','serif',645,r*2-29);
  if(note.done)d.diamond(a+r-1,b-12,4.8,pool,ink,1);
  d.region(key,a-r,top+b-21,2*r,42,q.name+' · '+note.title+(note.done?' · '+note.stamp:''));
}
// Preserve clauses (especially the ink copy's 「回」) and avoid clipped
// punctuation in the tight strip under a portrait map.
function verseLines(verse,narrow){
  const clauses=verse.match(/[^，。！？]+[，。！？]?/gu)||[verse];
  if(narrow||clauses.length<=2)return clauses;
  let split=1,score=Infinity;
  for(let i=1;i<clauses.length;i++){
    const gap=Math.abs(2*clauses.slice(0,i).join('').length-verse.length);
    if(gap<score){split=i;score=gap;}
  }
  return [clauses.slice(0,split).join(''),clauses.slice(split).join('')];
}

function itinerary(d,s,focus,field,trail,cx,middle,span,sw){
  const path=trail.stops;
  let rows=path.length?path.map((id,i)=>[id,
    i===path.length-1?'到达':!i&&!field&&s.id===id?'所在':'途经']):choices[focus];
  if(!path.length&&focus==='Registry'&&isSpringAtlasSite(s,'Landscape'))
    rows=[...rows,['Landscape','往东北上卷桥']];
  const journey=path.length>0,space=min(52,(span-32)/rows.length);
  if(space<33)return;
  const x=cx-(journey?68:min(sw*.39,112)),first=middle-space*(rows.length-1)*.5;
  if(journey&&rows.length>1)d.segment(x,first,x,first+space*(rows.length-1),'#e4b47489',1);
  for(let i=0;i<rows.length;i++){
    const [id,note]=rows[i],y=first+i*space,end=journey&&i===rows.length-1;
    const name=islands[id]?.zh||springFields.find(q=>q.id===id)?.name;
    const main=end?gold:ivory;
    if(end)d.circle(x,y,7,'#823a25',gold,1);
    d.diamond(x,y,end?3:4.2,end?ivory:journey?gold:pool,'#312d1a',.7);
    d.text(name,x+20,y,19.2,main,'left','serif',620,73);
    d.text(note,x+99,y,15.4,journey?gold:mute,'left','serif',510,sw-116);
  }
}

function margin(d,s,L,opts,focus,route,width,top,end,field,trail,preview){
  const {w,h,portrait}=L,{text,rect,linear,spaced,rule,region}=d;
  const y0=portrait?end:top,side=portrait?w:w-width,left=w-side;
  const cx=left+side*.5,sw=side-50,room=islands[focus];
  const story=springScene(s,focus),resting=focus===s.id;
  const current=s.pin===focus||resting&&s.pin;
  const near=preview?.field||resting&&!s.pin&&field;
  const detour=preview?.note||near&&canReadTrails(s)&&trailStory(s,near.id);
  const verse=rootReady(s)&&focus==='Aurora'?story.after:story.story;
  const bodyW=sw-6,actY=h-(portrait?43:93);
  const tight=h-y0<500;
  if(!portrait){
    rect(left-51,y0,side+51,h-y0,linear(left-51,0,w,0,[[0,'#04151b00'],[.119,'#0a2028e6'],[.45,'#0b2028fa'],[1,'#071922']]));
    d.glow(cx,y0+95,side*.8,'#30736948');
  }else{
    rect(0,y0-18,w,h-y0+18,linear(0,y0-18,0,h,[[0,'#07192200'],[.103,'#0c252e'],[1,'#071620']]));
    rule(cx,y0,w*.8,'#aa9068',.94);
  }
  const header=y0+(portrait?29:tight?68:min(119,84+(h-y0-495)*.134));
  if(!portrait){
    const region=focus==='Registry'||focus==='NameEaves'||focus==='Landscape'?'墨坊':'朝颜园';
    spaced(detour?'步行支路  ·  '+detour.title:region+'  ·  '+landmark[focus].place,cx,header-41,15,gold,3.7,'serif',570);
  }
  const name=detour&&portrait?near.name+' · '+detour.title:near?near.name:room.zh;
  spaced(name,cx,header,portrait?detour?21:25:35,ivory,portrait&&detour?2:6,'serif',665);
  const size=portrait?16.8:17.8,lines=detour?detour.lines:verseLines(verse,!portrait&&!tight);
  const body=header+(portrait?35:52),leading=portrait?25:29;
  for(let i=0;i<lines.length;i++){
    text(lines[i],cx,body+i*leading,size,'#e5e2cb','center','serif',510,bodyW);
  }
  const last=body+(lines.length-1)*leading,rail=actY-(portrait?51:tight?54:73);
  const goal=trail.stops.at(-1),onward=!preview&&goal&&goal!==s.id;
  let direction=resting?rootReady(s)&&focus==='Aurora'?'往西登坡，沿根桥回到雨沟。':landmark[focus].clue:route.line;
  if(onward)direction=(s.pin===goal?'正引路至':'沿金线前往')+islands[goal].zh;
  else if(!resting&&route.kind==='walk')direction='沿金线前往'+room.zh;
  const errand=springErrand(s);
  if(errand&&!onward&&!s.pin&&(resting||errand.id===focus))direction=errand.clue;
  if(detour&&(preview||!errand)){
    direction=preview?trailClue(near.id,preview.route,detour):detour.back;
    if(detour.canLift)
      direction='停稳后'+(opts.touch?'点交互':'按 '+primary('interact',opts.pad))+' 捧花';
  }
  if(!portrait){
    const gap=rail-last;
    if(gap>153&&(!detour||trail.stops.length))itinerary(d,s,focus,field,trail,cx,(last+rail)*.5,gap-48,sw);
    if(gap>79)rule(cx,last+min(42,gap*.45),sw*.7,'#d5bd887e',.88);
  }
  text(direction,cx,rail,portrait?16.7:17.3,pool,'center','serif',567,sw);
  const browse=canReadTrails(s)&&(preview||resting&&!s.pin);
  const boat=!browse&&!!route.boat,buttons=boat?2:1;
  const bw=min(buttons===1?203:177,(sw-12*(buttons-1))/buttons);
  for(let i=0;i<buttons;i++){
    const warp=i===1,on=browse||warp||route.mayPin;
    const next=preview?preview.field.id==='WindField'?'看晒色滩':'回原图':'看两处支路';
    const key=browse?'accept':warp?'warp':'mark',caption=browse?next:warp?route.boat:on?(current?'撤标':'引路'):'脚下  ·  '+(field?.name||room.zh);
    const x=cx+(i-(buttons-1)*.5)*(bw+12),hot=opts.hover===key;
    if(on){
      const tone=browse?hot?'#285d5e':'#173f43':warp?'#19534f':hot?'#b15439':'#893c2c';
      d.shape([[x-bw*.5,actY],[x-bw*.5+7,actY-21],[x+bw*.5,actY-21],[x+bw*.5-4,actY+7],[x+bw*.5-2,actY+20],[x-bw*.5+3,actY+21]],tone);
      d.segment(x-bw*.48,actY-20,x+bw*.493,actY-20,'#daaf71',1.2);
      d.segment(x-bw*.48,actY+20,x+bw*.49,actY+20,'#977444',.82);
      region(key,x-bw*.5,actY-25,bw,50,caption);
    }else d.diamond(x-66,actY,4.3,pool,ink,.82);
    const keys=opts.touch||!on?'':(opts.pad?warp?'Y':'A':warp?'T':'Enter')+'   ';
    text(keys+caption,x,actY,on?18.8:16.7,on?ivory:mute,'center','serif',612,bw-10);
  }
  if(!portrait){
    const key=menuShortcut('dash',opts.pad);
    const hint=opts.touch?preview?'点选岛名回主路':'点选地点查看路线':(opts.pad?'十字键':'↑ ↓')+' 选地点    '+(key?key+' ':'')+(s.panel.detail?'看全境':'看近处');
    text(hint,cx,h-37,15.5,mute,'center','serif',520,sw);
  }
}
export function springAtlas(d,s,L,opts){
  const {w,h,mx}=L,{c,text,rect,region}=d;
  const sheet=opts.atlas||springSurvey(s,L);
  const {width,height,end,top,edge,k,project,portrait,warning,preview}=sheet;
  const m=s.panel,detail=!!m.detail;
  const springSites=springMapSites(s);
  const focus=springSites.includes(m.cursor)?m.cursor:s.id;
  const route=nightPassage(s,focus),open=rootReady(s);
  rect(0,0,w,top,'#081820ed');
  if(!portrait)rect(0,end,width,h-end,'#081820ec');
  c.save();
  c.translate(0,top);
  c.beginPath();c.rect(0,0,width,height);c.clip();
  rect(0,0,width,height,d.linear(0,0,0,height,[[0,'#03151f99'],[.18,'#0d263318'],[.77,'#141d2310'],[1,'#061a23ac']]));
  const walk=preview?.route;
  const trail=preview?{points:walk&&!preview.note.carrying&&(walk.landing||!preview.note.done)?walk.points:[],
    stops:walk?.landing?[...walk.stops,preview.field.id]:[]}:surveyRoute(s,focus);
  pathInk(d,trail.points,project,k);
  const field=springFieldAt(s.p.x,s.p.y)?.field;
  const [px,py]=project(s.p.x,s.p.y,s.p.floor||0);
  const occupied=[[10,3,104,47],[px-13,py-13,px+13,py+13]];
  if(!portrait||height>479)occupied.push([width-60,12,width-13,78]);
  for(const id of springSites){
    if(detail&&preview&&!trail.stops.includes(id))continue;
    const o=islands[id],[x,y]=project(o.x,o.y);
    if(x<8||x>width-8||y<-10||y>height-20)continue;
    occupied.push(site(d,s,id,project,k,opts,top,portrait,preview?null:focus));
  }
  for(const q of springFields){
    if(canReadTrails(s))fieldSign(d,s,q,opts,sheet,occupied);
    else{
      const [x,y]=project(...q.center,q.sample(...q.center).floor);
      if(x>=34&&x<=width-34&&y>=13&&y<=height-13)
        text(q.name,x,y,portrait?15.4:17.5,gold,'center','serif',645,max(47,14*k),4);
    }
  }
  d.circle(px,py,10.2,'#073139',pool,1.4);
  d.group(()=>d.shape([[10,0],[-6,5.4],[-3,0],[-6,-5.4]],ivory,ink,1.1),px,py,s.p.a);
  if(!portrait||height>479)compass(d,width-37,53);
  c.restore();
  if(!portrait){
    d.rule(width*.5,end,width,'#95814b',.78);
    text('青色箭头  你的位置       金线  路线       '+(open?'根桥已通':'花归水后，根桥会长出来'),width*.5,end+25,15.7,mute,'center','serif',530,width-27);
  }
  margin(d,s,{...L,portrait},opts,focus,route,width,top,end,field,trail,preview);
  if(warning){
    rect(0,edge,w,36,'#152d36');
    text(warning,mx,edge+19,portrait?17:19,ivory,'center','serif',650,w-32);
  }
  const edgeX=w-(portrait?43:65);
  region('magnify',edgeX-(portrait?36:45),edge-68,portrait?72:90,52,detail?'看全境':'看近处');
  text(detail?'全境':'细览',edgeX,edge-40,17.5,pool,'center','serif',620);
}
