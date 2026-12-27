import {journeyGoal} from './pursuit.js';
import {pendulaRoom,reverseFrame} from './pendula-rite.js';
import {nearCorner} from '../tide/survey.js';
import {deckLine,wellCourse} from '../tide/first-fork.js';

// A paper pilot visits a traveller who stopped, or who asked in open
// space. It never affects the save, the RNG, the quest, or the physics.
const pilots=new WeakMap();
const {abs,sin,min,max,hypot}=Math;

export function canAsk(s) {
  const t=s.tide;
  return !!(t?.arc&&s.run&&!s.fight&&!s.cut&&!s.death&&!s.panel&&!s.countdown&&
    !t.turn&&!t.pressure&&!t.relaying&&!t.city?.trial&&!t.stopped&&
    (s.pin||!journeyGoal(s)?.done));
}
export function watchWake(s,call=false) {
  if(!canAsk(s)){pilots.delete(s);return;}
  const last=pilots.get(s),p=s.p;
  const same=last?.id===s.id&&last.pin===s.pin&&last.floor===Math.round(p.floor)&&
    last.route===s.tide.route;
  const now=s.played,armed=call?now:same?last.arm:null;
  if(!same||call||hypot(p.x-last.x,p.y-last.y)>.29)
    pilots.set(s,{id:s.id,pin:s.pin,route:s.tide.route,x:p.x,y:p.y,floor:Math.round(p.floor),arm:armed,still:now});
}
const samePilot=(s,p)=>p&&canAsk(s)&&p.id===s.id&&p.pin===s.pin&&p.route===s.tide.route;
export function askedPilot(s){
  const p=pilots.get(s);
  return !!(samePilot(s,p)&&p.arm!=null&&s.played-p.arm<7.3);
}
export function awake(s) {
  const z=pilots.get(s);
  if(!samePilot(s,z))return false;
  const idle=s.played-z.still;
  return askedPilot(s)||(!s.toast&&idle>6.37&&idle<11.86);
}
// One channel for directions. Interact beats cruise, cruise beats static
// signposts. Do not move the thumb targets or interrupt a timed lesson.
export function pilotLine(s,active,portrait){
  if(!s.tide?.arc||s.fight||s.tide.relaying||s.tide.city?.trial)return null;
  if(active&&!s.tide.turn&&!s.tide.pressure)return '';
  // A nearby question can outlast all three beats. Yield the line to
  // the live count as soon as the wheel starts its demonstration.
  if(s.toast?.pilot&&s.id===pendulaRoom&&reverseFrame(s)?.stage>=0)return null;
  if(s.toast?.pilot&&awake(s)){
    // With captions off a knock need not replace the request toast.
    // Keep the pilot visible but retire the old errand on that frame.
    const course=wellCourse(s);
    return course&&course.signal!=='answer'?course.task:s.toast.msg;
  }
  if(s.id==='Steps'&&!s.tide.route&&!s.pin&&s.p.floor>=0&&!s.tide.turn&&!s.tide.pressure){
    const modern=s.tide.chronicle?.modern;
    if(modern?askedPilot(s):awake(s))return '跟着纸船   ·   沿西阶下桥';
    if(portrait)return modern?deckLine(s,true):'向北直过赶市   ·   左边另有两条路';
  }
  return null;
}

// Interpolate along the traversed polyline, including the Z of a ramp.
// Do not follow a Euclidean heading straight across a canal.
export function lead(p,line,range) {
  range=nearCorner(p,line,range);
  let a=p,head=null;
  for(const b of line){
    const len=hypot(b.x-a.x,b.y-a.y);
    if(len>.001){
      const k=min(1,range/len);
      head={x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,
        floor:(a.floor||0)*(1-k)+(b.floor||0)*k,sign:b.x-a.x<-.06?-1:1};
      if(k<1)return head;
      range-=len;
    }
    a=b;
  }
  return head;
}

const paper='#ffe6ac',ink='#071724',red='#e74727',foam='#9bf3ec';
export function skiff(d,x,y,k,t,face=1) {
  d.group(()=>{
    d.glow(0,0,31,'#74ccb454');
    for(let i=0;i<2;i++) {
      const u=(t*.78+i*.5)%1;
      d.group(()=>{
        d.segment(-18-u*8,12,-5-u*6,12,foam,1.54);
        d.segment(1,12,14+u*6,12,foam,1.24);
      },0,u*4,0,1-u);
    }
    const f=(a,col,w=0)=>d.shape(a.map(([x,y])=>[x*face,y]),col,w?ink:null,w);
    f([[-23,-6],[-8,-3],[0,-19],[7,-4],[23,-9],[13,9],[-12,9]],paper,2.67);
    f([[-16,-4],[0,-19],[0,3]],'#ffc263');
    f([[0,-16],[10,-4],[0,3]],'#fffae8');
    f([[-21,-4],[13,7],[-11,7]],red);
    f([[-5,2],[19,-6],[12,7]],'#e38b39');
    f([[3,1],[7,0],[8,4],[4,5]],'#a4221b');
  },x,y+sin(t*2.35)*1.83,sin(t*1.86)*.072,1,k);
}

export function pilot(d,s,g,at,L,opts,active) {
  if(!g?.line?.length||active||s.banner||!awake(s))return;
  const {w,h,portrait,small}=L,t=opts.reduced?0:s.played;
  const f=lead(s.p,g.line,4.32+1.13*sin(1.93*t));
  if(!f||hypot(f.x-s.p.x,f.y-s.p.y)<1.38)return;
  const a=at(f,.69),v=at(s.p,1.61);
  if(a.x<29||a.x>w-29||a.y<(portrait?142:a.x<329?160:76)||a.y>h-(opts.touch?207:121))return;
  if(abs(a.x-v.x)<34&&abs(a.y-v.y)<46)return;
  const side=f.sign,k=portrait?1.218:small?.988:1.111;
  skiff(d,a.x,a.y,k,t,side);
  return true;
}

// The fork is marked in the world rather than in a modal prompt. The
// three choices have separate silhouettes, positions, and consequences.
export function fork(d,s,stair,at,L,opts,near) {
  const t=s.tide;
  if(!t?.arc||s.id!=='Steps'||s.pin||t.route||s.p.floor<-.25||s.fight||s.cut||near||(t.chronicle?.modern?askedPilot(s):awake(s))||
      s.death||t.turn||t.pressure||t.relaying||s.banner||s.p.y<33)return;
  const {w,h,portrait}=L,clock=opts.reduced?0:s.played;
  const v=at(stair,.26);
  if(v.x<48||v.x>w-48||v.y<140||v.y>h-104)return;
  d.shade(v.x,v.y-5,141,32,.91);
  d.text('下桥应声',v.x,v.y-5,17.4,foam,'center','serif',631,114,3.06);
  for(let i=0;i<2;i++){
    const a=clock%2.66-i*.517;
    const r=!clock||a<0||a>.945?3.3:3.4+sin(a*3.31)*3;
    d.diamond(v.x+(i-.5)*17,v.y+16,r,foam,ink,1.45);
  }
  if(!portrait&&s.p.x> -2.42&&!opts.touch){
    const n=at({x:0,y:35.41},.1);
    if(n.y>118&&n.y<h-176&&n.x>349&&n.x<w-170&&s.p.y>37.9) {
      d.shade(n.x,n.y,138,30,.825);
      d.text('↑  直过赶市',n.x,n.y,16.3,paper,'center','serif',592,118,2.9);
    }
  }
}
