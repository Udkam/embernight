import {voice,hint} from '../contact.js';
import {scrollNodes,scrollChoice} from './spring-scroll-chapter.js';
import {rallyTarget} from './rally.js';
import {inkLanding} from './ink-borrow.js';
import {lampSite,passClue} from './spring-scroll-pass.js';
import {markMartenLeaf} from './spring-marten-interact-cue.js';
import {scrollState,unfolded,inWindow,onMasterPage,doorway,signing,
  enterScroll,leaveScroll,startSeal,sendLateLetter,setScrollFocus,wakeShadow,shadowReady,
  perchBeast,scrollFrame,offerLamp} from './spring-scroll-space.js';

const {hypot}=Math;
export const paintedRoom=s=>s.spring===true&&s.id==='Landscape';
const distance=(p,q)=>hypot(p.x-q.x,p.y-q.y);
const facing=(id,name,action,pos,d,node)=>({id,name,action,pos,d,node});
const quiet=(s,far)=>s.fight||s.cut||s.death||s.countdown||signing(s)||(!far&&s.tide.arc.fallen);

export function scrollSignal(s,far=false){
  if(!paintedRoom(s)||quiet(s,far))return null;
  const p=s.p,a=scrollState(s);
  if(!a){
    const centre={x:319,y:-137};
    const d=distance(p,doorway),e=distance(p,centre);
    if(d<=2.16||e<=3.417||far&&Math.min(d,e)<=12)
      return facing('unfold','纸背的水声','入画',d<e?doorway:centre,Math.min(d,e));
    return null;
  }
  const {x,z}=unfolded(a,p);
  const list=[];
  const offer=(id,name,action,pos,r,node)=>{
    const d=distance(p,pos);
    if(d<=(far?Math.max(r,10):r))list.push(facing(id,name,action,pos,d,node));
  };
  if(onMasterPage(a)){
    const post={x:319,y:-137},centered=distance(p,post)<=3.417;
    const again=rallyTarget(s,far||centered);
    if(again)return {...again,action:again.retry?'再战':'在墨岸整备',
      ...(centered&&again.d>2.57?{pos:post,d:distance(p,post)}:{})};
    if(!s.done.Landscape){
      // Keep both the original place and the central invitation usable.
      const held=s.tide.arc.rallies?.undertowLandscape;
      if(!held?.held)offer('challenge','候笔的画师','赴约',post,3.417);
    }else{
      if(!a.signed||a.reply)offer(a.reply?'replySeal':'seal',a.reply?'纸背的旧折痕':'船头的空印',
        a.reply?'捎上回信':'按印送舟',post,2.48);
      const dock=inkLanding(s);
      if(dock)offer('inkboat','卷边逆渡','登船回退潮台',dock,1.912);
    }
  }
  for(const q of scrollNodes(a,x,z)){
    if(q.kind==='shadow'&&!shadowReady(s))continue;
    if(q.kind==='home')offer('leaveScroll','白渡','回到卷桥',inWindow(a,q),2.26);
    else{
      const choice=scrollChoice(a,q);
      if(choice)offer('leafScroll',q.name,choice.label,inWindow(a,q),2.03,q);
    }
  }
  if(list.length)return list.sort((u,v)=>u.d-v.d)[0];
  if(Math.hypot(x,z)>49){
    const pass=scrollFrame(s).pass;
    const here=lampSite(pass,x,z);
    if(here&&!pass.offer){
      const pos=inWindow(a,here);
      return facing('heronLamp','石上的白鹭','举灯',pos,distance(p,pos));
    }
  }
  return null;
}

export function touchScroll(s,q){
  if(!q||quiet(s,false))return false;
  if(q.id==='unfold')return enterScroll(s);
  const a=scrollState(s);
  if(!a)return false;
  if(q.id==='heronLamp')return offerLamp(s);
  if(q.id==='leaveScroll')return leaveScroll(s);
  if(q.id==='seal')return startSeal(s);
  if(q.id==='replySeal'&&a.reply){
    sendLateLetter(s);
    voice(s,'plume',.51,.94);voice(s,'keel',.41,1.12,s.p,.33);
    hint(s,a.home==='return'?'两枚爪印一大一小，沿着旧河漂了出去。':'一朵瓷花跟上了远去的船影。',5.8);
    setScrollFocus(s,null);return true;
  }
  if(q.id!=='leafScroll')return false;
  if(q.node.kind==='shadow'&&!shadowReady(s))return false;
  const note=scrollChoice(a,q.node);
  if(!note)return false;
  a.marks=note.marks;
  markMartenLeaf(s,q.node);
  if(q.node.kind==='bough')perchBeast(s);
  if(q.node.kind==='shadow')wakeShadow(s);
  setScrollFocus(s,null);
  const sounds={reverse:['plume','foot2'],shelter:['hatch','plume'],ford:['keel','foot3'],
    bough:['plume','peg'],echo:['plume','pad'],shadow:['foot1','foot3']};
  const [first,last]=sounds[q.node.kind];
  voice(s,first,.44,1.04,q.pos);
  if(q.node.kind!=='shadow')voice(s,last,.27,1.22,q.pos,.28);
  hint(s,note.text,7.2);
  return true;
}
export function scrollClue(s){
  const a=scrollState(s);
  if(!a)return '卷桥尽头按 E 入画　·　西南回断印台';
  if(signing(s))return '';
  const {x,z}=unfolded(a,s.p);
  const distance=Math.hypot(x,z),pass=distance>49&&scrollFrame(s).pass;
  if(pass?.offer&&pass.sides!==3)return passClue(pass);
  if(a.reply)return '带着回信，去画师搁笔的地方';
  if(distance>56){
    if(pass&&!pass.crossed){
      const d=Math.hypot(x-pass.x,z-pass.z);
      if(d<12)return passClue(pass);
      if((pass.sides===1||pass.sides===2)&&d<31)return '在任一岸举灯　·　V 听水　·　M 看卷';
    }
    if(distance>81)return '循回声找路　·　V 听水　·　M 看卷或折回白渡';
  }
  if(s.done.Landscape&&!a.signed)return '回到墨岸，亲手给小舟按上最后一印';
  if((a.marks&7)&&!(a.marks&8)){
    if(!(a.marks&2))return '爪尖倒着走　·　往东找会动的纸角';
    if(!(a.marks&4))return '越过东北的墨汊，在对岸等一等它';
    return '向西北走　·　有根枝条垂了下来';
  }
  if(a.signed&&!(a.marks&8192))return '往墨岸东北走　·　看看逆水而来的影子';
  if(a.signed)return s.tide.arc.inkFerry?'墨岸东南可登逆渡，沿干纹回白渡':'沿干纹回白渡，或往更远的地方走';
  if(s.tide.arc.rallies?.undertowLandscape?.held)return '画师在北岸等你　·　回到原处再战';
  return z< -35?'到画师身边赴约　·　也可以继续往远处走':'北去见画师　·　V 听水　·　M 展卷';
}
