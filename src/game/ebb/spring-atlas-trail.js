import {tideLand} from '../land.js';
import {streetRoute,walkLine} from '../street-route.js';
import {rootGate,rootReady} from './nursery-way.js';
import {springFields,springFieldAt} from './spring-fields.js';
import {isSpringFoot} from './spring-paths.js';
import {surveyFoot} from './spring-paths-guide.js';
import {springScene} from './spring-story.js';
import {surveyRoute} from './spring-survey-route.js';
import {kiteProgress} from './spring-kite.js';
import {driftSite,driftView} from './spring-petal-drift.js';

// Field names belong to this sheet only. They are never islands, pins,
// ferry destinations or entries in the player's journey.
const ids=['WindField','DyeFlat'];
export const trailNumber=id=>ids.indexOf(id)+1;
export const trailField=id=>springFields.find(q=>q.id===id);
export const canReadTrails=s=>!!(springScene(s)&&s.run&&isSpringFoot(s.p)&&
  !s.fight&&!s.cut&&!s.death&&!s.wick&&!s.ending&&!s.tide?.arc?.scroll?.inside);

export function pressSpringTrail(j,key){
  const s=j.s,m=s.panel;
  if(m?.type!=='folio'||m.page||m.world||!canReadTrails(s))return false;
  const active=trailNumber(m.cursor);
  if(active&&key==='warp')return true;
  const home=m.cursor===s.id&&!s.pin;
  const id=key==='#0'?ids[0]:key==='#1'?ids[1]:key.startsWith('trail/')?key.slice(6):
    key==='accept'&&(home||active)?ids[active]||'home':null;
  const leave=active&&(key==='springWorld'||key.startsWith('page/'));
  if(!leave&&!(active&&id==='home')&&!trailNumber(id))return false;
  if(leave||id==='home'||id===m.cursor){
    m.cursor=m.trailFrom||s.id;
    delete m.trailFrom;
    if(leave)return false;
  }else{
    if(!active)m.trailFrom=m.cursor;
    m.cursor=id;
  }
  j.sound('click',.27);
  return true;
}

export function trailStory(s,id){
  if(id==='WindField'){
    const kite=kiteProgress(s);
    const lines=kite?.choice==='cut'?['线断了，纸燕飞过北坡。','下一个迷路的孩子有了向导。']:
      kite?.choice==='dash'?['草松了，线还留在花下。','下一个孩子，接着放吧。']:
      ['轻斩红结，放纸燕去引路。','也可从西往东闪过，留住线。'];
    return {title:'借一阵风',lines,done:!!kite?.done,stamp:kite?.choice==='cut'?'放飞':'留线',back:'西坡、北坡都回七瓣圃'};
  }
  const flower=driftView(s);
  const carrying=flower?.phase==='follow'||flower?.phase==='lift';
  const lines=carrying?['花下的旧绢写着「等我长大……」','向西北入靛水，或向东入朱水。']:
    flower?.dye==='blue'?['靛绢上浮出一叶白舟。','「我来撑船接你。」']:
    flower?.dye==='red'?['朱绢上亮起一盏小灯。','「我来点灯等你。」']:
    ['在滩心停下，捧起一朵白花。','引它去西北的靛水或东边的朱水。'];
  const canLift=!carrying&&!flower?.done&&Math.hypot(s.p.x-driftSite.x,s.p.y-driftSite.z)<=driftSite.r;
  return {title:'一朵白花',lines,carrying,canLift,done:!!flower?.done,
    stamp:flower?.dye==='blue'?'白舟':'小灯',back:'西回流萤渡，东往垂露亭'};
}

export function trailClue(id,route,note){
  if(!route)return '先回到岸上，再展开山图';
  if(!route.landing&&(note.carrying||note.done||route.distance<1))
    return note.carrying?'沿浅水走，让花跟上来':note.back;
  const from=id==='WindField'?route.first?'从七瓣圃西坡上山':'从七瓣圃北坡上山':
    route.first?'从流萤渡东南下滩':'从垂露亭往南下滩';
  const to=id==='WindField'?'到坪心找红结':'到滩心找白花';
  return (route.landing?from:to)+' · 步行约'+Math.round(route.distance)+'米';
}

function walkBank(s,field,landing,bank){
  const p=surveyFoot(s.p);
  if(!rootReady(s))p.openRoutes&=~rootGate;
  let points=[[p.x,p.y,p.floor]],stops=[];
  if(landing){
    if(p.floor===0&&tideLand.site(p,.394)===landing)stops.push(landing);
    else{
      // A standing pin must not redirect a survey back to its old goal.
      const route=surveyRoute({...s,pin:null},landing);
      if(!route.points.length)return null;
      ({points,stops}=route);
      [p.x,p.y,p.floor]=points.at(-1);
    }
  }
  for(const [x,y] of bank){
    if(Math.hypot(x-p.x,y-p.y)<1e-6)continue;
    const goal={x,y};
    const line=walkLine(p,[goal])||streetRoute({...s,p,pin:null},goal,field.id);
    if(!line?.length)return null;
    for(const q of line)points.push([q.x,q.y,q.floor]);
    Object.assign(p,line.at(-1));
  }
  const distance=points.reduce((d,[x,y],i)=>i?d+Math.hypot(x-points[i-1][0],y-points[i-1][1]):0,0);
  return {points,stops,landing,distance};
}

// Follow the published island survey to a reachable bank, then the lifted
// field's own centreline. A traveller already on a slope joins it in place.
export function surveyTrail(s,id){
  const field=trailField(id);
  if(!field||!canReadTrails(s)||!tideLand.support({x:s.p.x,y:s.p.y},s.p.r,s.p))return null;
  const {points,center,street,end}=field;
  const middle=points.findIndex(([x,y])=>x===center[0]&&y===center[1]);
  const on=springFieldAt(s.p.x,s.p.y,s.p.r);
  if(on?.field===field){
    const i=on.branch;
    const bank=i<=middle?points.slice(i,middle+1):points.slice(middle,i).reverse();
    return walkBank(s,field,null,bank);
  }
  const first=walkBank(s,field,street,points.slice(0,middle+1));
  const last=walkBank(s,field,end,points.slice(middle).reverse());
  if(!last||first&&first.distance<=last.distance)return first&&{...first,first:true};
  return {...last,first:false};
}

// Hover and zoom redraw the frozen sheet. Keep the two collision surveys
// only as long as that sheet, never on the actor or in the save.
const previews=new WeakMap();
export function trailPreview(s){
  const m=s.panel,field=trailField(m?.cursor);
  if(!field||m.type!=='folio'||m.page||m.world||!canReadTrails(s))return;
  let cache=previews.get(m);
  if(!cache){cache=new Map();previews.set(m,cache);}
  if(!cache.has(field))cache.set(field,surveyTrail(s,field.id));
  return {field,route:cache.get(field),note:trailStory(s,field.id)};
}
