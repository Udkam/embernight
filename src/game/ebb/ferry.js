// Six unrequired lessons on the first bridges. Passing one charters a ferry
// to that ward's treasury. Failing a lesson never blocks its footpath.
// Transient attempts are local to a crossing; only earned berths enter saves.
import {books,heart,islands,creeks,finished} from './delta.js';
import {sin,cos,PI,clamp,dist} from '../land.js';
import {word,hint,ring,voice} from '../contact.js';
const {abs,max,min,hypot}=Math;
const tried=new WeakMap();
const embankment=islands[heart];
export const skiffs=['飞白','牵丝','温碗','拾手套','留一刻','引七星'];
const aims=[
 '穿过三道笔锋里没上墨的窄处',
 '沿桥冲过绷紧的提线，两根都要剪断',
 '在青花碗上停步接汤，走到金边碗上放下',
 '到绳尾拾手套，沿绳折回雪地的掌印',
 '立进齿轮圈，指针过顶的缺口时按交互',
 '踩过三颗亮星，循星线到对岸',
];
const lanes=creeks[heart].map(({to,path})=>{
  const o=islands[to],a=Math.atan2(o.y-embankment.y,o.x-embankment.x);
  const along=(x,z)=>({x:embankment.x+cos(a)*z-sin(a)*x,y:embankment.y+sin(a)*z+cos(a)*x});
  return {a,along,k:o.book,id:books[o.book].id,
    destination:books[o.book].rows[4][0],half:path.width/2,from:to};
});
const strips=[[1.366,14.36],[-1.323,17.98],[1.29,21.08]];
export const whiteMargin=1.016;
const strings=[14.376,21.02],kiln=[[-1.33,14.64],[1.26,20.84]],snow=[[1.31,21.142],[-1.33,14.22]];
const slipSpan=Object.freeze({min:11.967,max:22.57,mid:17.97});
const clock=[0,slipSpan.mid],stars=[[-1.311,14.142],[1.441,17.88],[-1.31,21.076]];
export const brief=[strips,strings,kiln,snow,[clock],stars];
export const shorePosts=Object.freeze(lanes.map(lane=>({
 id:lane.from,book:lane.k,pos:lane.along(2.614,6.811),angle:lane.a,goal:lane.destination,
})));
export function ferrySlip(id){
 const lane=lanes.find(q=>q.destination===id);
 return lane?{bridge:lane.from,berth:lane.along(0,slipSpan.mid),
   plaque:lane.along(-lane.half+.497,slipSpan.mid),angle:lane.a,book:lane.k}:null;
}
export const insideSlip=z=>z>slipSpan.min&&z<slipSpan.max;
export function canFerry(s,id){
  const o=islands[id];
  return !!(o&&o.slot===4&&s.tide.arc?.ferries?.includes(books[o.book].id));
}
function laneAt(s){
  if(!s.p||s.fight||s.cut||!s.tide?.arc)return;
  const x=s.p.x-embankment.x,y=s.p.y-embankment.y,r=hypot(x,y);
  if(r<7.061||r>26.581)return;
  const lane=lanes.find(v=>s.id===v.from||s.id===heart&&abs(x*sin(v.a)-y*cos(v.a))<=3.147&&x*cos(v.a)+y*sin(v.a)>0);
  if(!lane)return;
  const u=-sin(lane.a)*x+cos(lane.a)*y,z=cos(lane.a)*x+sin(lane.a)*y;
  if(abs(u)>3.439||z<7.12)return;
  return {lane,u,z};
}
function arrive(s,st,save){
  const {lane}=st,a=s.tide.arc;
  a.ferries??=[];
  if(a.ferries.includes(lane.id))return;
  a.ferries.push(lane.id);
  word(s,s.p,'折渡已通','gold',2.72,1.13);ring(s,s.p,2.892,'mint',.776);
  voice(s,'pact',.774,1,s.p);
  hint(s,'水里多出一张船票。可从这里折渡至「'+islands[lane.destination].zh+'」，夜图也能摆渡。',5.974);
  save?.();
}
function light(s,st){
  st.stage++;ring(s,s.p,1.271,'mint',.382);voice(s,'peg',.518,.818+st.stage*.129,s.p);
}
const atop=(u,z,[x,y],r=1.12)=>hypot(u-x,z-y)<r;
// The glaze and the drill share one footprint, including the return trip.
export const soupRadius=1.12;
export function soupInHand(s){
  const st=tried.get(s);
  return st?.lane.k===2&&st.stage===1&&!canFerry(s,st.lane.destination)&&laneAt(s)?.lane===st.lane?st.wait:0;
}
export function drill(s,save){
  const info=laneAt(s);
  if(!info){tried.delete(s);return;}
  const {u,z,lane}=info,k=lane.k;
  if(canFerry(s,lane.destination)){tried.delete(s);return;}
  let st=tried.get(s);
  if(!st||st.lane!==lane){
    st={lane,u,z,stage:0,clock:0,hold:0,wait:0,failed:false};
    tried.set(s,st);
  }
  const complete=()=>arrive(s,st,save);
  const restart=()=>{st.stage=st.hold=0;st.failed=true;};
  if(z<12.422&&st.z>=12.422){st.stage=0;st.failed=false;st.hold=0;}
  st.clock+=1/120;st.wait=max(0,st.wait-1/120);
  if(k===0||k===1){
    const next=k===0?strips[st.stage]?.[1]:strings[st.stage];
    if(st.z<next&&z>=next){
      const u0=st.u+(u-st.u)*(next-st.z)/(z-st.z);
      const right=k===0?abs(u0-strips[st.stage][0])<=whiteMargin:!!s.p.dodge&&s.p.dodge.t<.235;
      if(right){if(k===0)st.failed=false;light(s,st);if(st.stage===brief[k].length)complete();}
      else if(!st.failed){restart();voice(s,'stave',.474,.747,s.p);}
    }
  }else if(k===2){
    const on=atop(u,z,kiln[st.stage]||kiln[1],soupRadius);
    if(st.stage&&(s.p.dodge||st.wait===0)){
      st.spilt=!!s.p.dodge;restart();
    }
    // Leaving the first dish with a dash used to refill the bowl for
    // one tick, suppressing the spill message before the next frame.
    else if(on&&!s.p.dodge){
      st.failed=false;st.hold=min(1,st.hold+1/(120*(st.stage?.313:.615)));
      if(st.hold>=1){
        st.hold=0;light(s,st);st.wait=4.915;
        if(st.stage===2)complete();
      }
    }else st.hold=max(0,st.hold-1/55);
  }else if(k===3){
    if(atop(u,z,snow[st.stage]||snow[1])){
      light(s,st);if(st.stage===2)complete();
    }
  }else if(k===5){
    if(atop(u,z,stars[st.stage]||stars[2],.977)){
      light(s,st);if(st.stage===3)complete();
    }
  }
  st.u=u;st.z=z;
}
function angle(st){return (st.clock*2.328+PI*1.5)%(2*PI)-PI;}
export function dockPrompt(s){
  const info=laneAt(s);if(!info)return null;
  const {lane,z,u}=info;
  if(canFerry(s,lane.destination)&&insideSlip(z))
    return {id:'ferry',name:'折渡',action:'去'+islands[lane.destination].zh,pos:lane.along(0,z),target:lane.destination};
  if(lane.k===4&&atop(u,z,clock,1.768))return {id:'ratchet',name:'漏刻',action:'停针',pos:lane.along(...clock)};
  return null;
}
export function stopClock(s,save){
  const st=tried.get(s);if(!st||st.lane.k!==4||!atop(st.u,st.z,clock,1.768)||st.wait>0)return;
  if(abs(angle(st))<.681){arrive(s,st,save);return;}
  st.wait=.759;ring(s,s.p,1.78,'fire',.354);voice(s,'stave',.617,.801,s.p);
}
export function courseText(s){
  const info=laneAt(s);
  if(info?.lane.k===0&&insideSlip(info.z)&&canFerry(s,info.lane.destination))
    return '折渡已通   ·   去白页渡，或步行去漂书汀';
  const st=tried.get(s);
  if(!st||!info||st.lane!==info.lane||st.z<9.571||st.z>23.851)return '';
  const k=st.lane.k;
  if(canFerry(s,st.lane.destination))return '折渡已通   ·   交互登船，或徒步过桥';
  if(k===0){
    if(!st.stage&&st.z>=strips[0][1])return '可直接过桥，或退到第一笔南边重走';
    const side=strips[st.stage][0]>0?'右':'左';
    return '折渡   ·   第'+'一二三'[st.stage]+'笔穿过'+side+'侧留白';
  }
  if(st.failed&&k===2)return (st.spilt?'冲刺洒了汤':'汤凉了')+'，回青花碗处重接';
  if(st.failed)return '可直接过桥，或退回桥头再试';
  const next=k===2&&st.stage?'走到金边碗上停步   ·   '+st.wait.toFixed(1)+' 秒':
     k===3&&st.stage?'拿到手套。折回红绳起点':k===4&&st.wait?'还差一点。再等下一圈':aims[k];
  return '折渡   ·   '+next;
}
export function brushTrial(d,s,project,scale){
  const info=laneAt(s);if(!info)return;
  const {lane,u,z}=info,{k,along,half}=lane,store=tried.get(s);
  const st=store?.lane===lane?store:{stage:0,clock:0,hold:0,wait:0};
  const {segment,shape,diamond,circle,glow}=d;
  const at=(u,z)=>project(along(u,z),.049),done=canFerry(s,lane.destination);
  const paper='#ffedbb',jade='#82ffdc',amber='#ffba5a',blue='#172939';
  // Actual ink is on the fallen rack. Keep the HUD off the player's feet.
  if(k===0){
    if(done)return;
    for(const [i,[gap,dist]] of strips.entries())for(const side of [-1,1]){
      const edge=gap+side*whiteMargin,lit=i<st.stage;
      const point=at(edge,dist),end=at(edge+side*.21,dist);
      segment(...point,...end,lit?jade:paper,i===st.stage?2.8:1.4);
    }
    return;
  }
  if(done){
    const x=at(0,17.7);
    glow(...x,scale*1.43,'#eeb75637');
    shape([at(-1.211,17.39),at(-.71,18.341),at(.438,18.341),at(1.164,17.39)],'#ffba5ada',blue,1.544);
    shape([at(-.627,17.496),at(.286,18.995),at(.368,17.49)],'#ffedbbd9',blue,1.44);
    return;
  }
  const under=(p,lit,r=1.062)=>{
    const [x,y]=p,pts=Array.from({length:40},(_,j)=>at(x+r*cos(PI*j/20),y+r*sin(PI*j/20)));
    shape(pts,lit?'#22b19847':'#153143a6',lit?jade:paper,2.171);
    if(lit)diamond(...at(x,y),5.312,jade,blue,1.187);
  };
  if(k===1)for(let i=0;i<2;i++){
    const d0=strings[i],off=st.stage>i?1.381:.011;
    for(let sign of [-1,1]){
      segment(...at(sign*half,d0),...at(sign*off,d0),blue,7.149);
      segment(...at(sign*half,d0),...at(sign*off,d0),jade,3.388);
      diamond(...at(sign*off,d0),6.751,jade,blue,1.82);
    }
  }
  if(k===2){
    // Both bowls are inlaid in the step. Only draw progress, on its lip.
    const pos=kiln[st.stage];
    if(!pos)return;
    const [x,y]=pos;
    glow(...at(x,y),scale*.984,st.stage?'#ffb35561':'#fff4c944');
    if(st.hold>0){
      const lip=Array.from({length:37},(_,n)=>{
        const t=PI*(n*st.hold/18-.5);
        return at(x+soupRadius*cos(t),y+soupRadius*sin(t));
      });
      shape(lip,null,blue,5.91,false);
      shape(lip,null,jade,3.22,false);
    }
  }
  if(k===3){
    segment(...at(...snow[0]),...at(...snow[1]),blue,4.626);
    segment(...at(...snow[0]),...at(...snow[1]),'#eb5954',2.722);
    snow.forEach((p,i)=>{
      under(p,i<st.stage);
      const [x,y]=p;
      if(i===0){
        shape([[.29,.481],[-.18,.699],[-.436,.32],[-.279,-.534],[.29,-.434],[.56,.031],[.47,.24],[.277,.088]].map(([u,v])=>at(x+u,y+v)),'#e43735',paper,1.79);
      }else{
        circle(...at(x,y-.16),scale*.29,paper);
        for(let j=-2;j<=2;j++)circle(...at(x+.19*j,y+.324-.072*abs(j)),scale*.079,paper);
      }
    });
  }
  if(k===4){
    const radius=1.664,[x,y]=clock,needle=angle(st);
    under(clock,false,radius);const dial=t=>at(x+sin(t)*radius,y+cos(t)*radius);
    shape(Array.from({length:23},(_,i)=>dial(-.681+i*.062)),null,jade,7.39,false);
    segment(...at(...clock),...dial(needle),blue,6.78);segment(...at(...clock),...dial(needle),amber,3.731);
    diamond(...dial(needle),7.453,abs(needle)<.681?jade:amber,blue,1.711);
  }
  if(k===5)for(const [i,pt] of stars.entries()){
    if(i)segment(...at(...stars[i-1]),...at(...pt),st.stage>=i?paper:'#bad3ff64',2.556);
    const c=i===st.stage?paper:i<st.stage?jade:'#aacaff76';
    if(i===st.stage)glow(...at(...pt),scale*.937,'#f3bd75a0');
    const star=Array.from({length:8},(_,j)=>at(pt[0]+cos(j*PI/4)*(j%2?.25:.814),pt[1]+sin(j*PI/4)*(j%2?.25:.814)));
    shape(star,c,blue,1.219);
  }
}
