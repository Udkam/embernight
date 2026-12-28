import {sealCuts,sealRadius} from './spring-seal-cut.js';

const {min,max,sin,cos,PI}=Math;
const cinnabar=[.52,.034,.018],dried=[.162,.03,.025],ochre=[.98,.51,.134],rice=[1,.86,.51];
const life=.616;

// A lunge ends against the bank as well as in open ground. In both cases
// the hand hits when recovery begins. Remote hazard tiles use another clock.
export function stampAge(a){
  if(!a)return -1;
  const settle=a.stage==='recover'?max(0,a.recovery-a.left):0;
  if(a.id==='stampRush')return a.stage==='recover'?settle:-1;
  if(a.id!=='edict'&&a.id!=='redDocket'&&a.id!=='readDocket')return -1;
  return a.stage==='live'||a.stage==='recover'?a.live+settle:-1;
}

function strike(tip,arm,side,floor){
  if(!tip||!arm||![tip.x,tip.y,tip.z].every(Number.isFinite)||Math.abs(tip.z-floor)>.1)return null;
  const [ux,,uy,,,,,,vx,,vy]=arm.matrixWorld.elements;
  const {x:cx,y:cy}=tip;
  // Capture the two actual horizontal axes, including character scale.
  // Do not let the paper follow the wrist when the fist is lifted again.
  const point=(x,y,z,colour,alpha)=>[
    cx+x*ux+y*vx,cy+x*uy+y*vy,floor+z,colour,alpha
  ];
  return {side,point};
}
export function bindSealPrint(socket,place){
  const prints=new WeakMap();
  return (s,e,item)=>{
    const a=e.attack,t=stampAge(a);
    if(!(t>=0&&t<life)||!s.spring||s.id!=='Registry'||!s.fight||s.fight.waiting||
      !s.run||s.cut||s.death||s.ending||!e.hp||e.model!=='NailSeal')return null;
    let mark=prints.get(a);
    if(mark===undefined){
      if(t>.08)return null;
      item.root.updateMatrixWorld(true);
      const pose=socket(e,item.parts,place);
      if(!pose)return null;
      const side=e.flank>0?1:-1;
      const pin=(tip,d)=>strike(tip,item.parts[d>0?'NailSealArmR':'NailSealArmL'],d,e.floor||0);
      const hits=[pin(pose.tip,side)];
      if(a.id==='edict')hits.push(pin(pose.accents?.[0],-side));
      mark=hits.filter(Boolean);
      prints.set(a,mark);
    }
    return mark.length?{t,hits:mark,red:a.id==='redDocket'}:null;
  };
}

// Restrict the dislodged ink to the foot of the seal. The pale rim is the
// instant of contact. The darker impression lasts just into the hand lift.
export function drawSealPrint(mark,dye,trace,reduced=false){
  const k=min(1,max(0,mark.t/life)),sink=1-k;
  if(k>=1)return;
  const press=1-(1-min(1,k*3.5))**3;
  const hold=min(1,sink*2.36),flash=(reduced?0:1)*max(0,1-5.8*k);
  const r=sealRadius;
  dye.base(0);trace.base(0);
  for(const {side,point} of mark.hits){
    const colour=mark.red?cinnabar:dried;
    const line=(x,y)=>point(x,y,.044,colour,hold*.94);
    sealCuts(side,(x,y,w,h)=>{
      dye.ribbon(line(x-w,y-h),line(x+w,y-h),line(x-w,y+h),line(x+w,y+h));
    });
    for(let j=0;j<4;j++){
      const a=j*PI*.5,dx=cos(a),dy=sin(a);
      const edge=(x,y,z,c,o)=>point(x*dx-y*dy,x*dy+y*dx,z,c,o);
      // Wet fibres beyond the cut, with dry corners and a varying
      // capillary fringe. The die itself stays on its true two axes.
      const band=(x,y,alpha)=>edge(x,y,.047,cinnabar,alpha*hold);
      const width=r+.051+(reduced?0:.055*press);
      let last;
      for(let i=0;i<=8;i++){
        const t=i/8,l=sin(PI*t),y=(t*2-1)*r;
        const rag=sin(7*j+3.97*i+side*.97);
        const row=[band(r,y,.71*l+.19),band(width+.069*rag*l,y,.021),
          edge(r-.079,y,.041,colour,hold*l*.41),edge(.026,y*.093,.041,dried,.023)];
        if(last){
          dye.ribbon(last[0],last[1],row[0],row[1]);
          dye.ribbon(last[2],last[3],row[2],row[3]);
        }
        last=row;
      }
      if(reduced)continue;
      const glint=(x,y,alpha)=>edge(x,y,.052,rice,alpha*flash);
      trace.ribbon(glint(.366,-.37,.96),glint(.416,-.378,.03),
                   glint(.366,.37,.86),glint(.438,.377,0));
      for(let n=0;n<3;n++){
        const seed=sin(7.75*j+11.3*n+side*.81),t=(n-1)*.29+.042*seed;
        const radius=width+press*(.15+.074*seed);
        const ground=(x,y,o)=>edge(x,y,.048,colour,o*sink);
        const w=.014+.019*(1-k);
        dye.ribbon(ground(width-.026,t-w,.79),ground(width,t+w,.89),
          ground(radius,t*1.3,.42),ground(radius+.023,t*1.3+w,0));
        if(n===1)continue;
        if(k>.51)continue;
        const z=.075+(.186+.114*seed)*sin(PI*min(1,k*2.16));
        const drop=(x,h,o)=>edge(radius+x,t*1.33,z+h,ochre,sink*o);
        const bead=(x,h,o)=>edge(radius+x,t*1.33,z+h,cinnabar,sink*o);
        dye.ribbon(bead(-.042,-.052,.26),bead(-.044,.005,.96),
                   bead(.025,.004,.87),bead(.016,.071,.1));
        trace.ribbon(drop(-.078,-.041,0),drop(-.024,.007,.94),
                     drop(.015,.014,.94),drop(.053,.054,0));
      }
    }
  }
}
