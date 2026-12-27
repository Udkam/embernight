import {hubY,lower,wheel} from './ground.js';
import {brake} from './pressure.js';
import {southLanding,eastLanding} from './survey.js';
import {townIndicator,townFoot,freightRoad} from './town-layout.js';

export const splitStage=Object.freeze({
  gong:{x:brake.x+.63,y:brake.y+1.48,floor:.031,scale:.87,angle:-.13,asset:'PierPracticeSeal93'},
  crank:{x:wheel.x-.54,y:wheel.y+.13,floor:.02,scale:1,angle:-.289,asset:'FerryKnotTag93'},
  down:{x:southLanding.x+.18,y:southLanding.y-.58,floor:.021,scale:1.21,angle:0,asset:'FerryReedStair93'},
  up:{x:3.22,y:29.63,floor:-3.583,scale:1.12,angle:Math.PI/2,asset:'FerryReedStair93'}
});
export const splitLive=s=>s.tide?.chronicle?.modern===true&&!!s.tide.arc;
export const onUndecidedDeck=s=>splitLive(s)&&s.id==='Steps'&&!s.tide.route&&s.p.floor>=0;

// A first choice fixes what happened to the children. It does not spend
// the knock. The lower gallery and the two *real* gradients are independent
// of that choice, even on the shallow last tread above lower()'s cutoff.
export function wellCourse(s){
  if(!splitLive(s)||(s.id!=='Steps'&&s.id!=='Docks')||s.pin||s.tide.relaying||s.tide.ledger.hunt)return null;
  const p=s.p;
  // A ramp is between districts. Keep its proper direction until
  // the foot leaves the grade, even past the bounds of the well.
  const freight=s.tide.signal&&p.freight&&p.x< -8.67&&townFoot(p);
  if(freight?.way===freightRoad&&(p.floor<0||s.id==='Steps')){
    // The room name can change at a wall recess. Follow the bearing of
    // the grade underfoot, even if a narrow turn changes that name early.
    const [x,y]=freightRoad.points[freight.branch-1],[u,v]=freightRoad.points[freight.branch];
    const along=((u-x)*Math.cos(p.a)+(v-y)*Math.sin(p.a))/Math.hypot(u-x,v-y);
    const returning=along<-.24||along<=.24&&s.id==='Docks';
    if(returning&&p.x< -9.64)
      return {signal:'freightIn',label:'转桥井底',task:'沿货道回井底'};
    if(!returning&&(p.x< -9.64||townIndicator(s)&&along>.24))
      return {signal:'freightOut',label:'沉舟埠',task:'西闸已开 · 沿货道回沉舟埠'};
  }
  if(s.id!=='Steps'||p.floor>=0)return null;
  const west=p.y>hubY+1.8&&p.y<southLanding.y&&Math.abs(p.x-southLanding.x)<=1.54;
  const east=p.y<hubY-1.8&&p.y>eastLanding.y&&Math.abs(p.x-eastLanding.x)<=1.54;
  if(!west&&!east&&!lower(p))return null;
  if(west&&Math.sin(p.a)>.24)
    return {signal:'westRiser',label:'西侧楼梯',task:'沿西阶回手轮旁'};
  if(!s.tide.signal&&!(east&&Math.sin(p.a)<-.24))
    return {signal:'answer',label:'桥下铜管',task:'到铜管回第三声'};
  const caught=p.x<.43&&p.x> -1.612&&p.y<hubY-.67;
  return {signal:'eastRiser',label:'东侧楼梯',task:caught?'绕到铜管下沿 · 向东上楼':'沿青灯走到东侧楼梯'};
}

export function afterWheel(p){
  if(p.bridge!=='ew')return '西去月葬林，北到无眠集';
  if(p.y>hubY+7.79&&p.x>-9.55&&p.x<5.08)return '过青灯 · 沿西岸石槽进林';
  if(p.y>hubY+2.6&&p.x<=-9.55&&p.x>=-12.46)return '沿石槽向北 · 桥头左转';
  if(p.x<=-9.55&&p.y<=hubY+2.6)return '沿西岸石槽去月葬林';
  return '西去月葬林，北到无眠集';
}

export function deckLine(s,portrait=false){
  const p=s.p;
  if(p.bridge!=='ns')return '西轮可转 · 青灯下桥';
  // Only the central crossing and its market neck lead straight to the
  // commitment. No prompt or timer can make a decision here.
  if(!s.pin&&p.floor===0&&Math.abs(p.x)<5.08&&p.y<=hubY+2.15)
    return '进市就错过救船 · 南岸仍可转轮';
  return portrait?'直行赶市 · 西轮放船 · 青灯下桥':'直行过桥 · 西轮放船 · 青灯下桥';
}
