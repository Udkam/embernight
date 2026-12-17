import {counterRoom,receiptKnots} from './foil-layout.js';
import {ledgerPress} from './foil-gesture.js';
const bench=.59,offset=-.024;
export function mountLedger(o,put,batch,group,mat){
  if(o.id!==counterRoom)return ()=>{};
  // Ink-dark slate and hand-set gold corners belong to the printer's
  // worktables. They give each tied-down press a permanent spatial home.
  const inlay=batch();
  for(const c of receiptKnots){
    const floor=(x,y)=>[c.x+x,c.y+y];
    inlay.cap([floor(-1.27,-.694),floor(1.31,-.65),floor(1.19,.83),floor(-1.17,.906)],.041,'302d36',.019);
    for(const side of [-1,1]){
      const x=side*.99;
      inlay.line(floor(x,-.63),floor(x-.048*side,.694),.051,.051,'be965d',.136);
      inlay.line(floor(x-.048*side,.694),floor(x-.386*side,.724),.054,.051,'be965d',.136);
      inlay.cap([floor(x-.152*side,-.619),floor(x-.281*side,-.466),floor(x-.062*side,-.48)],
        .062,'ddb372',.107);
    }
  }
  const footing=inlay.bake(mat);footing.name='Ledger slate and copper inlay';group.add(footing);
  const all=receiptKnots.map((c,i)=>{
    const b=put('ReceiptCounter',c.x,c.y,bench,.05*(i-1),offset);
    return ['Clamp','Ticket','LeafL','LeafR'].map(k=>b.getObjectByName('ReceiptCounter'+k));
  });
  return (s,frame)=>{
    const b=s.id===o.id?s.fight:null;
    for(const [i,[clamp,ticket,left,right]] of all.entries()){
      const p=ledgerPress(b,i,frame?.reduced);
      clamp.rotation.x=-.63*p.lift+.37*p.ripped;
      clamp.position.y=1.04+.37*p.lift;
      ticket.visible=p.key!=='blank'||p.cut;
      ticket.position.y=(p.h-offset)/bench;
      ticket.rotation.x=-.06-p.lift*.342;
      ticket.scale.setScalar(p.active?1.22:1);
      for(const [side,leaf] of [[-1,left],[1,right]]){
        leaf.position.x=side*(.008+.196*p.ripped);
        leaf.rotation.y=side*p.ripped*.81;
        leaf.rotation.z=side*(.731*p.ripped+.046*p.lift);
      }
    }
  };
}
