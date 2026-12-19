// Tiny Sculta fittings travel on the actual roll bowl, children, and
// cargo. The cutscene and the south landing share these same sockets.
import {mountMooring,mooringPose} from '../tide/mooring-cue.js';
const {sin,cos,min,max}=Math;
export function fitCrossing(scene,parts,mat) {
  const {Child0,Child1,Ointment,RollBowl}=parts;
  const mount=(name,host)=>{
    const raw=parts[name],object=raw.clone(true);
    object.visible=true;
    host.add(object);
    return object;
  };
  const cap=mount('CatCape',Child0),flower=mount('PlumCape',Child1);
  const seal=mount('MedicineSeal',Ointment),tag=seal.getObjectByName('MedicineTag');
  const thread=mount('WinchThread',scene);
  thread.position.set(-2.913,1.469,36.026);
  const toy=mount('PaperFerry',Child0),echo=mount('PaperFerry',RollBowl);
  const drawStay=mountMooring(scene,parts.Barge,Ointment,mat);
  echo.scale.setScalar(.732);
  toy.scale.setScalar(.819);
  return (s,t)=>{
    const q=s.tide,visible=!!(q?.arc&&s.run);
    cap.visible=flower.visible=seal.visible=toy.visible=visible;
    echo.visible=visible&&s.cut?.name==='kindle'&&s.cut.index===2;
    thread.visible=visible&&parts.Station.visible&&Ointment.visible&&
      (q.route!=='turn'||q.turns===1&&q.turn>0&&q.turn<139);
    const stay=drawStay(s);
    if(stay)thread.visible=false;
    if(!visible)return;
    const strand=stay?mooringPose(s):null;
    if(thread.visible){
      const strain=min(1,q.turn/123);
      thread.rotation.y=.044*sin(t*3.27)+.35*strain;
      thread.scale.x=1+strain*.384;
    }
    if(Ointment.visible){
      tag.rotation.x=.093*sin(t*2.91)-.09;
      tag.rotation.z=.118*cos(t*2.13)+.132-(strand?.strain||0)*.248;
    }
    if(echo.visible){
      echo.position.set(.024,.377+.012*sin(t*3.51),.001);
      echo.rotation.set(-1.34,-.141,.115);
    }
    if(!parts.Barge.visible)return;
    const answer=s.cut?.name==='kindle'&&s.cut.index===0;
    const knock=answer?Math.max(0,...[.461,1.159,2.094].map(k=>
      (1-Math.min(1,Math.abs(s.cut.t-k)/.174))**2)):0;
    const rock=.034*sin(t*2.28);
    toy.position.set(.098+rock,.433+rock+.041*knock,.288);
    toy.rotation.set(.042*cos(t*2),-.262,.147*sin(t*2.28)+knock*.37);
    if(q.voyage&&q.chronicle?.modern&&!s.cut&&q.route==='turn'&&q.atFair){
      // The ferry stays tucked inside the cape; their hands hold bowls now.
      toy.position.set(-.217,.433,.067);
      toy.rotation.set(-.323,-.616,.274);
      return;
    }
    if(q.voyage&&q.chronicle?.modern&&!s.cut&&!(q.route==='turn'&&q.atFair)){
      const hand=Child0.rotation.x;
      toy.position.set(.091,.46+hand*.21,.327+Math.max(0,hand)*.363);
      toy.rotation.set(-.167-hand*.512,-.262,Child0.rotation.z*.523);
      return;
    }
    Child0.rotation.x+=knock*.215;
    Child0.rotation.y+=.202*sin(t*2.058);
    Child1.rotation.x-=.081*sin(t*1.889)+(strand?.strain||0)*.172;
    Child1.rotation.y-=.36+.147*cos(t*1.911)+(strand?.strain||0)*.386;
  };
}
