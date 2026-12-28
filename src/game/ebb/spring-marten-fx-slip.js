import {chargeReady} from '../catalog.js';
import {martenMotion} from './marten-motion.js';
import {dashFloor} from './spring-marten-fx-water.js';

// The crossed foe, a successful graze and the choice to turn back are
// separate events. Only the marked graze replaces a radial effect.
export const slipRing=f=>f.kind==='ring'&&f.springSlip===true&&!f.enemy&&Number.isFinite(f.a);

const {sin,cos,PI,min,max,abs}=Math;
const paper=[1,.923,.713],shade=[.224,.094,.043],honey=[1,.579,.19];
function ease(t){
  const u=min(1,max(0,t));
  return u*u*(3-2*u);
}

// A gold seam unrolls from each heel. The outer curl lags along the
// actual sidestep. Drift is projected into that first tangent, never the
// camera or a later target lock. The return stroke consumes both at once.
export function slipPetals(p,choice,trace,dye,level,detail,quiet){
  const {a,span}=choice;
  const left=p.charge?min(choice.left,chargeReady-p.charge):choice.left;
  if(!(left>0&&span>0)||!Number.isFinite(a))return;
  const dx=cos(a),dy=sin(a),n=quiet?3:detail?6:4;
  const age=span-choice.left;
  const release=quiet?1:ease(age/.103);
  const open=quiet?1:ease(left/min(.18,span))*(.43+.57*release);
  const gain=level*ease(left/.052)*(quiet?.69:1);
  const sweep=quiet?0:sin(PI*min(1,age/.28));
  const last=quiet?null:martenMotion(p,min(.042,age));
  const lean=last?.tracked?max(-.18,min(.18,(p.y-last.y)*dx-(p.x-last.x)*dy)):0;
  for(const side of [-1,1]){
    let old;
    for(let i=0;i<=n;i++){
      const v=i/n,bend=sin(PI*v);
      const fold=(.73+.27*v)*bend;
      const back=.229+v*(side===1?.808:.613)*(.36+.64*open);
      const out=side*(.35+open*(.18+.263*bend+.128*v))-lean*v;
      const x=p.x-back*dx-out*dy,y=p.y-back*dy+out*dx;
      const floor=dashFloor(p,x,y,p.floor||0);
      const h=floor+.052+open*(.09*v+.091*bend)+sweep*(.06+.027*side)*bend;
      const width=fold*(.026+.056*open);
      const roll=side*(.29+1.97*v-1.27*release);
      const shine=quiet?.77:.61+.39*ease(1-abs(v-release)*2.41);
      const point=(r,z,c,k)=>{
        const offset=width*(r*cos(roll)-z*sin(roll));
        return [x-dy*offset,y+dx*offset,h+width*(r*sin(roll)+z*cos(roll)),c,gain*k];
      };
      const row=[point(-1,-.33,shade,.31),point(-.15,.49,honey,.87),
        point(.17,.58,paper,.97*shine),point(1,-.36,honey,.13)];
      if(old){
        dye.ribbon(old[0],old[1],row[0],row[1]);
        trace.ribbon(old[1],old[2],row[1],row[2]);
        if(detail)dye.ribbon(old[2],old[3],row[2],row[3]);
      }
      old=row;
    }
  }
}
