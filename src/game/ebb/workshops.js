// Actions are pure and independent of rendering. The journey owns the only
// state: a small integer per workshop plus a list of earned keepsakes.
import {islands,finished,ribbons} from './delta.js';
import {PI,TAU,cos,sin,dist,copy} from '../land.js';

const bearing=[[0,-1],[1,0],[0,1],[-1,0]];
const blockers=[1,7,8],axis=['横','右斜','竖','左斜'];
const p=(x,y,name)=>({x,y,name});
const pegs=[p(-4,3,'西南折'),p(-4,-3,'西北折'),p(4,-3,'东北折')];
const seats=[p(0,0,'转镜'),p(-5.18,-1.41,'蓝凳'),p(1.41,5.18,'朱凳')];
export function tether(bits) {
  const points=[[-8,3]];let x=-8,y=3,u=1,v=0;
  for(let i=0;i<56;i++){
    x+=u;y+=v;
    if(Math.abs(x)>=8||Math.abs(y)>=8){
      points.push([x,y]);break;
    }
    const at=pegs.findIndex(q=>q.x===x&&q.y===y);
    if(at>=0){
      points.push([x,y]);
      const sign=bits&(1<<at)?-1:1;
      [u,v]=[sign*v,sign*u];
    }
  }
  return points;
}
export function twin(code,q){
  const theta=code*PI/2;
  return {x:cos(theta)*q.x+sin(theta)*q.y,y:sin(theta)*q.x-cos(theta)*q.y};
}
export function slideFloat(v,which){
  const [dx,dy]=bearing[which];let x=v%4,y=v>>2;
  while(x+dx>=0&&y+dy>=0&&x+dx<4&&y+dy<4&&!blockers.includes(x+dx+4*(y+dy))){x+=dx;y+=dy;}
  return x+y*4;
}
const jars=v=>[v>>2,v%4];
export const petalsAt=k=>(1<<k)|(1<<((k+6)%7))|(1<<((k+1)%7));
export function beatAt(s){
  const q=s.now/(s.assist?.919:.679),k=Math.floor(q);
  return {n:k%4,open:Math.abs(q-k-.5)<(s.assist?.354:.252),part:q-k};
}
const count=x=>x.toString(2).split('1').length-1;
export const designs=[
  {
    start:4,limit:7,
    docks:pegs,objective:v=>'转动折板，让线从红窗向南出去',
    turn(v,k){const next=v^(1<<k),[x,y]=tether(next).at(-1);return [next,x===4&&y===8];},
    advice:'绳从左边来。先折向上，再向右，最后向下。',title:'归信',
    solution:'一小包干姜沿细绳荡过河，封口上写着：「今晚别咳得太用力。」'
  },
  {
    start:0,limit:3,
    docks:seats,objective:v=>'镜轴 · '+axis[v]+'    让你的影子坐到另一张凳上',
    turn(v,k){return k?[v,dist(twin(v,seats[k]),seats[3-k])<.1]:[(v+1)%4,false];},
    advice:'井心每转四十五度，影子走九十度。镜轴要朝左上。',title:'同照',
    solution:'你空着的手被人牵住。井边坐了几百年的人，总算等到有人替她拍一张合影。'
  },
  {
    start:0,limit:23,
    docks:[p(-4.91,-1.87,'装满大壶'),p(0,4.7,'大壶倒小壶'),p(4.91,-1.87,'倒空小壶')],
    objective:v=>{const [a,b]=jars(v);return '取四合水    大壶 '+a+'/5     小壶 '+b+'/3';},
    turn(v,k){
      let [a,b]=jars(v);
      if(k===0)a=5;
      if(k===1){const u=Math.min(a,3-b);a-=u;b+=u;}
      if(k===2)b=0;
      return [a*4+b,a===4];
    },
    advice:'先留两合在小壶里。这样下次大壶只倒得出一合。',title:'四合',
    solution:'水正好够四个小碗。第五个人掏出一个茶杯，笑着请你下次记得算上自己。'
  },
  {
    start:12,limit:15,barriers:blockers,
    docks:bearing.map(([x,y],k)=>p(x*6.15,y*6.15,['牵北索','牵东索','牵南索','牵西索'][k])),
    objective:()=> '拉四面缆索，靠舱壁停下，把铜浮箱送到星位',
    turn(v,k){const next=slideFloat(v,k);return [next,next===6];},
    advice:'哪一面都可以拉。先靠到右边，再让右上那块铁皮挡住你。',title:'长息',
    solution:'最后一撮水花从缝里挤出来。你把耳朵贴在舱壁上，另一边喘了口气。'
  },
  {
    start:0,limit:15,
    docks:[p(0,0,'击更鼓')],
    objective:v=>'四盏灯，光轮过金线时敲一下    '+count(v)+' / 4',
    turn(v,k,s){
      const hit=beatAt(s),next=hit.open?v|(1<<hit.n):v;
      return [next,next===15,!hit.open?'要等灯芯亮起。':v===next?'这盏已经应过了。':''];
    },
    advice:'不用连续赶拍。每盏灯轮到一次，分几轮敲完也行。',title:'合拍',
    solution:'你停下手。第五响从半里外传来。附近街坊一户一户揭开门，想看看明天长什么样。'
  },
  {
    start:36,limit:127,
    docks:Array.from({length:7},(_,k)=>p(5.22*cos(k*TAU/7-PI/2),5.22*sin(k*TAU/7-PI/2),'转第'+(k+1)+'瓣')),
    objective:v=>'让七瓣全部向阳，转一瓣也带动两旁    '+count(v)+' / 7',
    turn(v,k){const next=v^petalsAt(k);return [next,next===127];},
    advice:'从起始图样看，第四、第五瓣不要动。其余各转一次。',title:'初开',
    solution:'七粒露珠滚到花心。最迟来的那一粒，映出你小时候弯腰系鞋带的模样。'
  },
];
export function table(s){
  const o=islands[s.id];
  if(!o?.quiet||o.annex||!s.tide?.arc||s.fight||s.cut||finished(s,s.id))return null;
  const b=designs[o.book],a=s.tide.arc;
  const v=a.inlays?.[o.id]??b.start,n=a.tries?.[o.id]||0;
  const docks=b.docks.map(({x,y,name},k)=>({x:x+o.x,y:y+o.y,k,name}));
  if(o.book!==4&&(v!==b.start||n))docks.push({x:o.x,y:o.y+(o.book===1?-6.177:o.book===3?8.426:0),name:'重置机关',k:-1});
  return {o,b,v,n,docks,route:ribbons[o.book],goal:b.objective(v)};
}
export function workSignal(s,far=false){
  const q=table(s);if(!q)return;
  const dock=q.docks.filter(pt=>dist(s.p,pt)<=(far?11:pt.k<0?.813:1.481)).sort((a,b)=>dist(s.p,a)-dist(s.p,b))[0];
  if(!dock)return;
  return {id:'craft',name:q.o.zh,action:dock.name,pos:copy(dock),k:dock.k,d:dist(s.p,dock)};
}
export function practice(s,k){
  const m=table(s);if(!m||!m.docks.some(q=>q.k===k))return;
  const {o,b,v,n}=m,a=s.tide.arc;
  a.inlays??={};a.tries??={};
  if(k<0){
    delete a.inlays[o.id];delete a.tries[o.id];
    return {...m,reset:true,message:'机关已复位。'+b.advice};
  }
  const [value,done,tip]=b.turn(v,k,s);
  if(done){
    delete a.inlays[o.id];delete a.tries[o.id];
    (a.workshops??=[]).push(o.id);
    s.done[o.id]=true;
    return {...m,done:true};
  }
  a.tries[o.id]=Math.min(65535,n+1);a.inlays[o.id]=value;
  const message=(n>5&&n%3===0)?b.advice:tip||(value===v?'没有变化。'+b.advice:b.objective(value));
  return {...m,message,changed:v!==value};
}

export function validWorkshops(s){
  const a=s.tide.arc,owned=a.workshops??[];
  const valid=id=>typeof id==='string'&&islands[id]?.quiet&&!islands[id].annex&&!!s.seen[id];
  if(!Array.isArray(owned)||owned.length>6||owned.length!==new Set(owned).size||
     !owned.every(id=>valid(id)&&s.done[id]))return false;
  for(const run of ribbons){
    const id=run.rows[1][0];
    if(!!s.done[id]!==owned.includes(id))return false;
  }
  for(const [name,entries] of [['inlays',a.inlays],['tries',a.tries]]){
    if(entries===undefined)continue;
    if(!entries||typeof entries!=='object'||Array.isArray(entries))return false;
    if(!Object.entries(entries).every(([id,v])=>valid(id)&&!owned.includes(id)&&Number.isSafeInteger(v)&&v>=0&&
      (name==='tries'?v<=65535:v<=designs[islands[id].book].limit)))return false;
  }
  return true;
}
