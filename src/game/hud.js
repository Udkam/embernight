import { strokeLayer } from './ebb/brush.js';
import {inSpring,springSight} from './ebb/spring-season.js';
import {fieldRadar,fieldName} from './ebb/spring-field-ink.js';
import {wickHUD} from './ebb/spring-wick-view-hud.js';
import {fishHint} from './ebb/spring-scroll-fish-hint.js';
import {fieldMoment} from './ebb/spring-field-moment.js';
import {scrollState,signing,scrollListening} from './ebb/spring-scroll-space.js';
import {springScene} from './ebb/spring-story.js';
import {offeredSeal} from './ebb/ink-outlet.js';
import {dustCue} from './ebb/fallen-cue.js';
import {obsoleteLockNotice} from './ebb/catch-cue.js';
import {floeCaption} from './ebb/floe-street.js';
import {oldFloeTip} from './ebb/floe-cue.js';
import {oldSummitTip} from './ebb/summit-cue.js';
import {rites} from './ebb/lantern-rite.js';
import { drumRoom,lampReach } from './ebb/hour-drum.js';
import {expiredFlueTip} from './ebb/flue-floor.js';
import {expiredGroveTip} from './tide/grove-read.js';
import { phaseNames } from './tide/bills.js';
import { tell, bossNote } from './ebb/signs.js';
import {oldWolfRule} from './ebb/wolf-cairn-read.js';
import {wordOf} from './ebb/oath.js';
import {pairMeters} from './ebb/pair-sight.js';
import {lockMeters} from './ebb/lock-sight.js';
import {chapterInk,landingInk} from './tide/firstbell-stage.js';
import {bowlSigns} from './ebb/bowl-sight.js';
import {paperSigns} from './ebb/paper-sight.js';
import {paperHomeSigns} from './ebb/paper-home-sight.js';
import { primary } from './layout.js';
import { coach } from './training.js';
import * as W from './land.js';
import { moves, styleNames } from './catalog.js';
import { topLayout, promptCentre, gauge, portraitHUD, keysHUD, touchHUD, messageBox } from './tide/ribbon.js';
import { stroke } from './tide/woodcut.js';
import { limit } from './tide/keeper.js';
import { names as deepPlaces, isDelta, islands } from './ebb/delta.js';
import {drawStreets,routeMarker,throughLine,guideOffer} from './ebb/river-map.js';
import {drawCoasts,plotTitle} from './ebb/shore-chart.js';
import { spans, southLanding } from './tide/survey.js';
import { fork,pilot,awake,pilotLine } from './ebb/skiff.js';
import { streets, lanes } from './tide/ground.js';
import {drawWell,withinWell} from './tide/well-chart.js';
import {marketNotice} from './ebb/market-advice.js';
import { guidance, nearby, spot, objective } from './libretto.js';
import { ink, bone, gold, edge, pale, silver, mint, rose, shadow } from './ink.js';
const { min, max, sin, cos, clamp, dist, local, PI, TAU, abs, areas } = W;
// Discard expired instruction copies without mutating a signed checkpoint.
// Keep the accessibility description and the text drawn in combat in sync.
export function displayedNotice(s){
  const arrival=marketNotice(s);
  if(arrival!==undefined)return arrival;
  if(obsoleteLockNotice(s))return null;
  if(oldFloeTip(s))return null;
  if(oldSummitTip(s))return null;
  if(s.spring&&s.id==='Aurora'&&s.fight&&s.toast?.msg===islands.Aurora.rule)return null;
  if(s.id==='Arcade'&&s.toast?.msg===rites[5]&&offeredSeal(s))return null;
  if(s.id==='Moonpool'&&s.fight&&s.toast?.msg==='穿过月环，再往里绕')return null;
  if(s.id==='Dust'&&s.fight&&s.toast?.msg===islands.Dust.rule){
    const msg=dustCue(s);
    return objective(s)===msg?null:{...s.toast,msg};
  }
  if(s.locked&&s.toast?.msg==='靠近敌人再锁定')return null;
  if(expiredFlueTip(s))return null;
  if(expiredGroveTip(s))return null;
  if(s.tide?.arc&&s.fight?.key==='watch'&&s.fight.index===1&&s.toast?.msg===wordOf.watch[1]&&
    s.enemies.some(e=>e.hp&&e.model==='Twins'))return null;
  if((s.id==='Judges'||s.id==='GlassShed')&&s.fight&&s.toast?.msg===islands[s.id].rule)return null;
  if((s.id==='Silt'||s.id==='Spin')&&s.fight&&s.toast?.msg===islands[s.id].rule)return null;
  if(s.id==='Turret'&&s.fight?.rookRails===1&&s.toast?.msg===islands[s.id].rule)return null;
  if(s.id==='Washbank'&&s.fight&&s.toast?.msg===islands.Washbank.rule)return null;
  if((s.id==='Blotter'||s.id==='Album')&&s.fight&&s.toast?.msg===islands[s.id].rule)return null;
  if(s.id==='Proof'&&s.fight&&s.toast?.msg===islands.Proof.rule)return null;
  if(s.fight&&(s.id==='StarExchange'||s.id==='ReedWeir')&&
    (s.toast?.msg===islands[s.id].rule||s.id==='StarExchange'&&s.toast?.msg==='实心星槽才落脚。脚落后才定斩向，见金缺口可弹。'))return null;
  if((s.id==='Umbra'||s.id==='Epicycle')&&s.fight&&s.toast?.msg===islands[s.id].rule&&
    bossNote(s,s.enemies.find(e=>e.boss&&e.hp)))return null;
  if(s.id==='Muzzle'&&s.fight&&(s.toast?.msg===oldWolfRule||s.toast?.msg===islands[s.id].rule)&&
    bossNote(s,s.enemies.find(e=>e.boss&&e.hp)))return null;
  return s.toast;
}

// On stages that frame both fighters, the plan only repeats the silhouettes
// already in view. Keep a tab for the folio and unfold on hover. In fights
// with other threats the compass keeps tracking them even off screen.
export function foldedRadar(s,opts){
  return !!s.fight&&opts.hover!=='map'&&
    (s.spring&&s.id==='Aurora'||['Judges','HourDrum','Vitrify','Flue','Apron'].includes(s.id))&&
    s.enemies.filter(e=>e.hp>0&&e.targetable!==false).length===1;
}
function mapTab(d,s,L,opts){
  const x=L.w-(L.portrait?73:92),y=L.portrait?41:47;
  const key=opts.touch?'':primary('map',opts.pad).replace('十字键 ','');
  const k=key.length>1?41:24,place=scrollState(s)?'无边卷':plotTitle(s)||'夜图';
  const left=x-(key?k*.5+36:0),w=key?138:98;
  stroke(d,x,y,w,30,'#07141e',-.064,.73);
  if(key){
    stroke(d,left,y,k,22,'#8c3523',-.08,.93);
    d.text(key,left,y,16,bone,'center','latin',630,k-1,1.53);
  }else{
    d.shape([[x-41,y+7],[x-41,y-7],[x-34,y-10],[x-27,y-6],[x-20,y-9],[x-20,y+6],[x-27,y+9],[x-34,y+5]],null,gold,1.4);
    d.segment(x-34,y-10,x-34,y+5,gold,1.27);
    d.segment(x-27,y-6,x-27,y+9,gold,1.27);
  }
  d.text(place,x+(key?k*.5:14),y,L.portrait?16.8:17.8,bone,'center','serif',570,key?78:65,2.31);
  d.region('map',x-w*.5,y-32,w,64,springScene(s)?'山图、行囊与设置':'夜图、行囊与设置');
}
// The combat map holds the entire arena still. In the streets the paper
// window follows the player, with gaps at the river's edge for raised bridges.
function needle(d,s,L,opts,g) {
  if(scrollState(s)||foldedRadar(s,opts))return mapTab(d,s,L,opts);
  const {group,c,shape,circle,glow,text,region}=d;
  const {w,small,portrait}=L;
  const r=portrait?46:small?51:59, x=w-(portrait?76:small?92:111),y=r+(portrait?10:16);
  const p=s.p, room=areas[s.id], arena=!!s.fight;
  const origin=arena?room:p;
  let k=r/32;
  if(arena) {
    const dx=max(...room.edge.map(q=>abs(q.x-room.x)));
    const dy=max(...room.edge.map(q=>abs(q.y-room.y)));
    k=min(r*1.153/dx,r*.813/dy);
  }
  const co=q=>[(q.x-origin.x)*k,(q.y-origin.y)*k];
  group(()=>{
    glow(0,0,r*1.887,'#030b15df');
    stroke(d,0,0,r*2.55,r*1.72,'#09131c',-.137,.538);
    group(()=>{
      shape([[-1.4,-.5],[-.77,-.91],[.34,-.87],[1.06,-.98],[1.41,-.69],[1.32,-.25],[1.526,.35],
        [.9,.81],[.18,.95],[-1.16,.77],[-1.37,.34],[-1.29,.16],[-1.48,-.1]].map(([a,b])=>[a*r,b*r]));
      c.clip();
      const districts=!arena&&s.tide?drawCoasts(d,s,(x,y)=>co({x,y}),k,p,1.59*r/k,1.09*r/k):null;
      if(springScene(s)&&!arena)fieldRadar(d,p,co,k);
      for(const id of arena?[s.id]:isDelta(s.id)?deepPlaces:s.tide?streets:W.names) {
        const area=areas[id];
        if(!arena&&s.tide&&id==='Steps')continue;
        if(!arena&&(abs(area.x-p.x)>1.59*r/k+39||abs(area.y-p.y)>1.09*r/k+39))continue;
        const active=id===s.id;
        const coast=area.edge.map(co);
        if (arena) {
          // The outline follows each walkable vertex, including the dock cutouts.
          const outline=(factor,drop=0)=>coast.map(([u,v])=>[u*factor,v*factor+drop]);
          shape(outline(1.086,1.9),null,'#aad6d546',.91);
          shape(outline(1,3.47),'#112935','#07111d',1.77);
          shape(coast,'#153441ed','#d5d3b8',1.826);
          group(()=>{
            c.clip();
            for(let n=-4;n<=4;n++) {
              const a=r*n*.331;
              d.segment(a,-r,a,r,'#bde1ce17',1.15);
              d.segment(-r*1.4,a,r*1.4,a,'#c0e0ca14',1);
            }
            for(let n=0;n<2;n++) {
              shape(outline(n?.865:.926),null,n?'#dcb58037':'#e9c5917e',n?.89:1.34);
            }
            const gate=s.id==='Hunt' ? 0 : 1;
            const [a,b]=co(area);
            circle(a,b,r*.363,null,'#81bdcf43',1.18);
            for(let i=0;i<8;i++){
              const t=i*PI*.25;
              const long=i%2===gate;
              d.segment(a+r*.23*cos(t),b+r*.23*sin(t),a+r*(long?.44:.33)*cos(t),b+r*(long?.44:.33)*sin(t),'#8cc8c761',1.2);
            }
            // Projectiles and persistent hot spots share the fight's exact world scale.
            for(const hot of s.fields) if (hot.hostile)
              circle(...co(hot),max(1.77,(hot.r||.5)*k),'#fa632633','#ff8b4f8f',1);
            for(const shot of s.shots) if(!shot.ally)
              circle(...co(shot),1.91,'#ffad76');
          });
        } else if(!districts?.has(id))shape(coast,active?'#51919389':'#60959a38',active?'#ecddbb':'#aeb9ab9e',active?1.738:1.02);
        if(active) {
          let post=0;
          for(const q of area.walls) {
            const [a,b]=co(q);
            const lamp=arena && q.type==='post' && s.fight.lamps?.[post++];
            if(lamp)glow(a,b,9.27,'#ffbd4992');
            circle(a,b,max(k*q.r,1.47),lamp?'#ffd67e':'#091118eb',lamp?'#fff0cf':'#daceabac',1.13);
            if(lamp)d.segment(a,b-.9,a,b-5.58,'#ffc967',1.81);
          }
        }
        if(!arena&&!active) {
          const [a,b]=co(area);
          circle(a,b,2.76,s.pin===id?'#f87e4a':s.done[id]?mint:bone,ink,1);
        }
      }
      if(!arena) {
        if(s.tide&&isDelta(s.id))drawStreets(d,s,k,r,co);
        else if(s.tide){
          for(const line of spans(p)){
            if(withinWell(line))continue;
            const points=line.map(([x,y])=>co({x,y}));
            shape(points,null,'#0c1622',4.2,false);
            shape(points,null,line.some(q=>q[2]<0)?'#6afff5':'#c4d2c2b6',2.61,false);
          }
          drawWell(d,s,k,co,r);
        }
        else for(const q of W.roads)
          if(q.id!==W.lift.id||W.raised(s))d.segment(...co(areas[q.a]),...co(areas[q.b]),silver,1.73);
        if(g?.line) {
          c.setLineDash([3,4.7]);
          shape([p,...g.line].map(co),null,'#ffda77',2.39,false);
          c.setLineDash([]);
        }
      }
      for(const e of s.enemies)if(e.hp&&e.targetable!==false){
        const [a,b]=co(e);
        circle(a,b,e.boss?5.6:4,'#fa6249',shadow,1.343);
        if(e.boss)circle(a,b,1.9,bone);
      }
      const [a,b]=co(p);
      glow(a,b,15,'#6ef8df90');
      group(()=>shape([[-7,-6],[11,0],[-7,6],[-4,0]],'#f9ffe4',shadow,1.64),a,b,p.a);
    });
    const hot=opts.hover==='map';
    const key=primary('map',opts.pad).replace('十字键 ','');
    const yy=portrait?r+2:r+5;
    const wide=key.length>1;
    const shift=opts.touch?0:wide?25:16;
    const place=fieldName(s)||plotTitle(s)||room.zh;
    const span=min(79,place.length*(portrait?16.12:18.2));
    if(!opts.touch) {
      const a=-span*.5-5;
      stroke(d,a,yy,wide?53:25,23,hot?'#ed5432':'#a63427',-.09,.98);
      text(key,a,yy,wide?14.3:17.3,'#fff2d7','center','latin',690,wide?48:22);
    }
    text(place,shift,yy,portrait?16.17:18.1,hot?mint:'#f1ecda','center','serif',590,span,2.63);
  },x,y);
  region('map',x-1.44*r,y-r,2.88*r,r*2+21,springScene(s)?'山图、行囊与设置':'夜图、行囊与设置');
}
function boss(d, s, L, e) {
  const { w, portrait, small, cozy } = L;
  const { text, diamond, glow, shade, group } = d;
  const {width:span,bossX:x,bossY:y}=topLayout(L);
  const phase = e.phase >= 2;
  shade(x,y-1,span*1.364,77,.606);
  const title=small?21.27:25.075;
  const padding=phase?title*1.34:0;
  const extent=min(span*.629,title*e.zh.length+padding);
  // The former center banner covered the body during the entire Umbra
  // turn. Keep its name as a brief annotation of the same boss sash.
  const turnTitle=phase&&s.formShift>0?
    s.spring&&(e.model==='Orchardist'||e.model==='NailSeal'||e.model==='Shanshui')?e.second:
    e.model==='Eclipse'&&s.id==='Umbra'?e.second||phaseNames.Eclipse||'半轮反面':null:null;
  const markWidth=turnTitle?min(span*.31,(small?14.3:16.1)*turnTitle.length+3):0;
  const titleX=x-(markWidth?markWidth*.5+5:0),cx=titleX+padding*.5;
  if(phase) {
    const left=titleX-extent*.5+title*.412;
    stroke(d,left,y-14,title*1.231,title*1.16,'#a63122',-.117,.98);
    text(e.phase===3?'叁':'贰',left,y-14,title*.801,'#fff1d1','center','serif',645,title*.92,1.72);
  }
  text(e.zh,cx,y-14,title,'#f7e4c2','center','serif',650,extent-padding,3.69);
  if(turnTitle)group(()=>text(turnTitle,titleX+extent*.5+10+markWidth*.5,y-14,
    small?13.9:15.3,'#c9e0dd','center','serif',608,markWidth,1.88),0,0,0,clamp(s.formShift*2.346));
  const a=x-span*.5;
  stroke(d,x,y+11,span*1.088,16,'#070d16',-.003,.931);
  gauge(d,a,y+10,span,13.91,e.hp/e.maxHp,phase?'#f35d33':'#de4031','#411d25',phase?4:2);
  gauge(d,x-span*.473,y+23,span*.946,4.38,1-e.poise/e.maxPoise,'#f8cc7b','#362b2c');
  if (e.mirror && e.script.length) {
    const textGap = portrait ? 79 : 91;
    const live = e.attack ? e.quote : null;
    for (let i = 0; i < e.script.length; i++) {
      const q = x + (i - (e.script.length - 1) * 0.5) * textGap,
        active = live === e.script[i],
        v = active ? pale : '#f7c8ee';
      shade(q, y + 46, 114, 26, 0.783);
      text(moves[e.script[i]].name, q + 5, y + 46, 17, v, 'center', 'serif', 635, null, 2.736);
      diamond(q - 22, y + 46, 4.07, active ? pale : '#b85197', shadow, 1.36);
    }
  }
  if (e.chimes) {
    for (let j = 0; j < 3; j++) {
      const cx = x + (j - 1) * 39,
        cy = y + 46.5,
        active = e.chimes === 3 - j;
      const color = j === 1 ? rose : pale;
      group(
        () => {
          if (active) glow(cx, cy, 22, color + '6d');
          diamond(cx, cy, active ? 10.29 : 7.01, ink, color, 1.421);
          diamond(cx, cy, active ? 6.54 : 3.686, color);
        },
        0,
        0,
        0,
        j < 3 - e.chimes ? 0.256 : 1,
      );
    }
  }
  const beast = s.tide?.voyage && e.model === 'Hound';
  if (beast && phase) {
    for (let side=-1;side<2;side+=2) {
      const px = x+side*min(98,span*.427), active = e.collar >= (side<0 ? 1 : 2);
      if (active) glow(px,y-13,21,'#f5bb6854');
      group(()=>{
        d.shape([[-8,7],[-5,-3],[4,-9],[8,-6],[5,4],[-4,10]],active?'#edb657':'#281f23',active?'#ffedc2':'#90725d',1.33);
        d.segment(-2,4,3,-4,active?'#6f2d1b':'#867767',1.68);
      },px,y-14,side*.241);
    }
  }
  if (s.formShift > 0 && !beast && !turnTitle) {
    group(
      () => {
        shade(x, L.h * 0.334, 532, 97);
        text(
          e.second || phaseNames[e.model] || (e.phase === 3 ? '最 后 三 响' : '日　蚀'),
          x,
          L.h * 0.334,
          48,
          pale,
          'center',
          'title',
          500,
          null,
          3,
        );
      },
      0,
      0,
      0,
      clamp(s.formShift * 2.346),
    );
  }
}
function guide(d, s, view, L, opts, g) {
  if(view.viewport.letterHold>.08&&!opts.touch)return;
  const { p } = s,
    { w, h, u, mx, portrait } = L;
  const { group, text, shade, diamond, icon, region, medallion, circle, segment, glow } = d;
  const interact = nearby(s);
  // The first sightline runs from the child's ears to the paper prow.
  // The threshold stays usable while the opening hint is on screen.
  const sheet=scrollState(s);
  if(sheet&&(scrollListening(s)||interact?.id==='leaveScroll'&&s.now-sheet.entry<3.75))return;
  const offer = guideOffer(s,g,interact,interact?null:nearby(s,true));
  const letterRoute=!interact&&g?.signal==='letter'&&(!offer||offer.id==='letter');
  const target=letterRoute?null:offer;
  const px = view.viewport.scaleX / u,
    low = h - (opts.touch ? 222 : 118);
  const project = (q, z = 0) => {
    const a = view.project(q.x, q.y, z + (q.floor || 0));
    return { x: a.x / u, y: a.y / u };
  };
  if (!s.fight) {
    const from = areas[s.id],
      road = W.atRoad(p);
    fork(d,s,southLanding,project,L,opts,interact);
    const following=pilot(d,s,g,project,L,opts,interact);
    const traced=s.tide&&g?.line?.length;
    let destinationShown = false;
    for (const link of sheet?[]:from.paths) {
      if (s.tide && (s.tide.turn || s.tide.pressure || p.floor < -0.1 || !lanes.includes(link.id) || (s.id === 'Steps' && !s.tide.route))) continue;
      if (road && road.id !== link.id) continue;
      const next = link.to,
        a = road ? W.ahead(link.end, link.yaw, 1.042) : W.ahead(link.start, link.yaw, 0.446);
      // A street can wind around the back of its old bridge mouth. A
      // second, projected compass here can point back into a closed wall.
      if(traced&&(W.roadOpen(s,link)||dist(p,a)>5.22||g.to===next))continue;
      if (dist(a, p) < 2.476 || (g?.to === next && road && dist(g.pos, p) < 3.376)) continue;
      const v = project(a, 0.14),
        selected = g?.to === next;
      if (v.x < 34 || v.x > w - 36 || v.y < (portrait ? 137 : v.x<434?166:74) || v.y > low + 71) continue;
      if (
        s.banner &&
        !interact &&
        abs(v.x - mx) < 173 &&
        abs(v.y - (portrait ? 198 : L.small ? 121 : 137)) < 70
      )
        continue;
      const locked = !W.roadOpen(s, link);
      const tone = locked ? '#eba16a' : selected ? pale : '#bdced3';
      const angle = Math.atan2(sin(link.yaw) * sin(view.viewport.tilt), cos(link.yaw));
      const dy = selected ? sin(s.now * 3.142) * 2.96 : 0;
      if (selected) {
        destinationShown = true;
        glow(v.x, v.y, 38, '#ffe49767');
      }
      diamond(v.x, v.y + dy, 11.182, '#06101ce8', tone, 1.282);
      if (locked) icon(link.id === W.lift.id ? 'oil' : 'bell', v.x, v.y + dy, 7.147, tone);
      else icon('arrow', v.x, v.y + dy, 7.53, tone, angle);
      if (dist(p, a) < 10.78 || selected) {
        const x = clamp(v.x, 59, w - 59),
          y = v.y + 24.5;
        shade(x, y, 137, 25.32, 0.711);
        text(
          locked ? (link.id === W.lift.id ? '沉桥' : '需兽印') : areas[next].zh,
          x,
          y,
          15.872,
          tone,
          'center',
          'body',
          550,
          106,
          3.217,
        );
      }
    }
    if(g&&(traced||isDelta(s.id))&&!following&&!interact&&!s.banner&&!s.tide?.turn&&!s.tide?.pressure){
      const v=routeMarker(p,g,project,L,low);
      if(v?.seal&&letterRoute){
        diamond(v.x,v.y,6.12,ink,pale,1.46);
        text(g.label,v.x,v.y-18,14.73,bone,'center','serif',590,112,3.29);
      }else if(v&&(!g.local||s.pin||g.road||!isDelta(s.id)||letterRoute)){
        glow(v.x,v.y,22,'#ffcf6741');
        icon('arrow',v.x,v.y,11.21,gold,v.a);
        if(v.showLabel&&!g.road)text(g.label,v.x,v.y+20,14.73,pale,'center','body',590,112,3.29);
      }
    }else if (g && !traced && !isDelta(s.id) && !following && !s.tide?.turn && !s.tide?.pressure && (g.to !== s.id || g.local) && !destinationShown) {
      const actual = project(g.pos),
        a = project(p),
        dx = actual.x - a.x,
        dy = actual.y - a.y;
      const off = actual.x < 42 || actual.x > w - 42 || actual.y < (portrait ? 135 : 100) || actual.y > low;
      if ((off || s.tide && s.pin && (!target || g.local && target.id !== g.signal)) &&
          !interact && !s.banner && abs(dx)+abs(dy)>0.01) {
        const f = min((w * 0.371) / (abs(dx) + 0.01), (h * 0.292) / (abs(dy) + 0.01));
        const x = clamp(a.x + dx * f, 62, w - 62),
          y = clamp(a.y + dy * f, 154, h - 177);
        group(
          () => {
            glow(0, 0, 24, '#fbd47245');
            icon('arrow', 0, 0, 13, pale, Math.atan2(dy, dx));
            text(g.label, 0, 20.5, 14.73, bone, 'center', 'body', 550, null, 3.29);
          },
          x,
          y,
          0,
          0.913,
        );
      }
    }
    if (target) {
      const stern=target.id==='driftStory'&&!interact;
      const a = stern?project({...target.pos,y:target.pos.y+1.88},1.39):
        target.id==='letter'&&!interact?project(target.pos,1.04):
        project(target.pos, target.id === 'stall' ? 4.68 : 2.744);
      const atProw=sheet&&(target.id==='seal'||target.id==='replySeal');
      let marked=false;
      if(atProw&&!interact){
        // The empty mark lies flat on the starboard fold. A floating
        // label at shoulder height bisects the visitor's face on approach.
        const rim=project({x:target.pos.x+.43,y:target.pos.y-.53},.34);
        const brow=project(p,(p.z||0)+1.61);
        const side=rim.x>w-152||brow.x>rim.x+px*.74&&rim.x>152?-1:1;
        const tuck=clamp(13+.44*px,29,60);
        const tx=rim.x+side*tuck,ty=rim.y-11;
        if(tx>=18&&tx<=w-18&&ty>107&&ty<low-16){
          segment(rim.x+side*.28*tuck,rim.y-2,tx-side*9,ty,'#d6ac68b8',1.35);
          diamond(tx,ty,7.41,ink,gold,1.53,1.17);
          diamond(tx,ty,3.31,pale);
          text(target.name,tx+side*15,ty,16.164,pale,side>0?'left':'right','serif',600,null,3.48);
          marked=true;
        }
      }
      // The passengers step in behind the handwheel. Place the whole
      // label, including its touch region, above their landing.
      if(target.id==='turn'&&s.id==='Steps'&&interact){
        const dock=project(target.pos,4.81);
        a.y=clamp(min(a.y-(portrait?48:65),dock.y),portrait?176:145,h-104);
        if(!s.tide.route){
          const pivot=project(target.pos,1.49);
          if(w>=696&&pivot.x+303<w){
            a.x=pivot.x+185;
            a.y=clamp(pivot.y-31,175,h-151);
            segment(pivot.x+54,pivot.y-9,a.x-79,a.y-12,'#edc580bd',1.53);
          }else a.y=clamp(a.y-68,portrait?197:141,h-131);
        }
      }
      // The north light occupies the old interaction label at both camera scales.
      // Lift the touch region with its label, and leave the drum visible on return.
      if(s.id===drumRoom&&(target.id==='craft'||target.id==='recall')){
        const north=project({x:target.pos.x,y:target.pos.y-lampReach},.082);
        const brow=project({x:target.pos.x,y:target.pos.y-10.5},.082);
        a.y=clamp(min(north.y-58,brow.y-23),105,h-96);
      }
      if (interact && a.y > 61 && a.y < h - 61) {
        const feet=project(p,p.z||0);
        // In the tall view the flowers and the carpenter's hands are
        // directly above the player. Keep the touch and label together.
        const under=sheet||s.id==='Sounding'||(s.spring&&s.id==='Aurora'&&target.id==='challenge')||
          s.spring&&['paperInvite','paperRelay','paperReceiver','docketProof'].includes(target.id)||
          (s.id==='Spin'&&target.id==='bankCache')||
          (s.id==='Proof'&&['recall','rune','drySheet'].includes(target.id))||
          (s.id==='Dewfall'&&['letter','bankCache'].includes(target.id))||
          portrait&&(target.id==='keelFit'||
          (s.id==='Aurora'&&['challenge','recall','letter'].includes(target.id)));
        const below=feet.y+43+.28*px+(sheet&&target.id==='inkboat'?54:0);
        const sternPoint=atProw?project({...target.pos,y:target.pos.y+1.28},.02):null;
        const berthY=atProw?max(below,sternPoint.y+40):below;
        const anchor=under&&berthY<=low-28?{x:feet.x,y:berthY+13}:a;
        const label=promptCentre(anchor,feet,project(p,(p.z||0)+1.916),px,L,low);
        const {x,y}=s.id==='Float'&&label.y<feet.y?floeCaption(islands.Float,target.id,label,project,topLayout(L).captionY+34):label;
        const key=s.tide?.city?.trial?.id==='Radio'?'guard':'interact';
        shade(x, y, 274, 44, 0.957);
        text(
          (opts.touch ? '✦  ' : primary(key, opts.pad) + '   ') + interact.action,
          x,
          y,
          19.417,
          pale,
          'center',
          'body',
          600,
          202,
          3.54,
        );
        region(key, x - 103, y - 26, 206, 52, interact.action);
      } else if (stern){
        // The yellow arrow is for the new shore. Leave a quiet static
        // seal just over the letter itself, never over the nearer roof.
        if(a.x>=57&&a.x<=w-57&&a.y>135&&a.y<min(low,h-113)){
          diamond(a.x,a.y,5.11,ink,'#cbbaa0',1.41);
          text(target.name,a.x,a.y-17,14.12,'#dbcaaa','center','serif',520,105,2.81);
        }
      } else if (!interact&&!marked&&a.x>=22&&a.x<=w-22&&!(target.id==='turn'&&awake(s))&&
          !(s.id==='Spin'&&target.id==='bankCache')&&
          !(s.id==='Proof'&&target.id==='rune')&&
          !(s.id===drumRoom&&target.id==='craft')) {
        const k = 4.67 * sin(s.now * 2.77);
        diamond(a.x, a.y + k, 8.62, ink, gold, 1.691, 1.233);
        diamond(a.x, a.y + k, 3.92, pale);
        const label=target.id==='turn'&&s.tide?.arc&&!s.tide.route?'手轮放船':target.name;
        if(target.id==='turn')shade(a.x,a.y-21,117,28,.747);
        text(label, clamp(a.x,42,w-42), a.y - 21, 16.164, pale, 'center', 'serif', 600, null, 3.48);
      }
    }
    for (const j of s.jars) {
      if (j.cracked || !j.hot || dist(p, j) > 10) continue;
      const q = project(j, 1.418);
      icon('fire', q.x, q.y, 7, rose);
    }
  }
  if (s.banner && !s.fight?.duel && (!interact || (s.spring && s.banner.id==='Mayfly')) && s.played > 0.134) {
    const b = s.banner,
      area = areas[b.id];
    const a = clamp(min(b.t * 4.722, (b.duration - b.t) * 2.181));
    const y = portrait ? 198 : L.small ? 121 : 137;
    group(
      () => {
        shade(mx, y, 407, 88, 0.732);
        d.spaced(area.zh, mx, y - 10, portrait ? 31.41 : 33.716, bone, 4.376, 'serif', 650);
        const line=s.spring&&({
          Mayfly:'那年阿缺摔下山，老树接住了它。',
          Petals:'它想给那根枯枝别上一朵花。',
          Dewfall:'花藏在身后。尾巴却翘了起来。',
          Aurora:'折枝人把钩尖轻轻搁在水面。'
        })[b.id];
        if(line)d.spaced(line,mx,y+24,portrait?14:16,gold,1.08);
        else d.spaced(area.en.toUpperCase(), mx, y + 25, 12.193, gold, 3.55);
      },
      0,
      (1 - a) * -9,
      0,
      a,
    );
  }
}
function lessonRibbon(d, s, L, opts) {
  const { mx, portrait, small } = L;
  const { name, keys, focus, correct } = coach(s, opts);
  const pitch = portrait ? 101 : small ? 99 : 119;
  const cx = mx,
    y = portrait ? 188 : small ? 64 : 80;
  const x = cx - (keys.length - 1) * pitch * 0.5;
  d.shade(cx, y - 16, pitch * keys.length + 188, 93, 0.884);
  d.text(
    correct ? '习得 · ' + name : name,
    cx,
    y - 30,
    22.15,
    correct ? mint : pale,
    'center',
    'kai',
    650,
    null,
    3.29,
  );
  for (let i = 0; i < keys.length; i++) {
    const px = x + i * pitch,
      lit = i === focus,
      col = lit ? pale : i < focus ? mint : silver;
    if (lit) {
      d.glow(px, y, 48, '#ed9a463c');
      d.segment(px - 27, y + 15, px + 27, y + 15, gold, 1.926);
    }
    d.text(keys[i], px, y, lit ? 18.07 : 16.31, col, 'center', 'body', lit ? 650 : 550, pitch - 18, 3.14);
    if (i < keys.length - 1) d.icon('arrow', px + pitch * 0.5, y, 7.85, i < focus ? mint : edge);
  }
}
// A single line in the normal hint area. It never intercepts movement or attacks.
function openingLine(d, s, L, opts) {
  const { w, h, mx, portrait, small } = L;
  const timed=!!s.toast?.tip;
  const { total, left } = timed?s.toast:{total:1,left:.5};
  const box = messageBox(s,L,opts);
  const only=opts.tips.length===1;
  const width = clamp(box.width,188,only?276:544);
  const stacked = !only && width < 355;
  const y = box.y-(opts.touch&&portrait&&stacked?19:0), x = box.x;
  const size = portrait ? 18.2 : small ? 17.7 : 19;
  const alpha = opts.reduced||!timed ? 1 : clamp(min(left * 4.4, (total - left) * 5));
  d.group(() => {
    d.shade(0, 0, width * 1.32, stacked ? 80 : 51, 0.97);
    d.rule(0, stacked ? 38 : 25, width * 0.95, edge, 0.86);
    if (!stacked&&!only) d.diamond(0, 0, 3.4, gold);
    for (const [i, item] of opts.tips.entries()) {
      const cx = (stacked||only) ? 0 : (i ? 1 : -1) * width * 0.25;
      const cy = stacked ? (i ? 15 : -15) : 0;
      const col = item.icon === 'guard' ? pale : item.icon === 'fire' ? '#ff987c' : i ? bone : mint;
      const cap = ((stacked||only) ? width : width * 0.5) - 42;
      d.type(size, 'body', 600);
      const span = min(cap, d.c.measureText(item.text).width);
      d.icon(item.icon, cx - span * 0.5 - 12, cy, 11.38, col);
      d.text(item.text, cx + 14, cy, size, col, 'center', 'body', 600, cap, 2.5);
    }
  }, x, y, 0, alpha);
}
function lookout(d,L,opts,sight,pano){
  const x=L.w-(L.portrait?60:100),y=pano?L.h-(L.portrait?104:58):L.portrait?183:L.small?166:212;
  const title=sight.playing?'收势':'望春',hot=opts.hover==='springSight';
  d.shade(x,y,151,43,.845);
  const key=opts.sightKey&&!opts.touch&&!opts.pad;
  if(key){
    stroke(d,x-29,y,23,23,hot?'#e96042':'#a23823',-.1);
    d.text('V',x-29,y,17.2,bone,'center','latin',640);
  }
  d.text(title,x+(key?12:0),y,18.55,hot?mint:pale,'center','serif',610,64,2.9);
  d.region('springSight',x-54,y-23,108,46,title);
}
// Give the landing its own quiet beat. A movement, menu or action ends it.
// The touch controls never disappear behind a cinematic.
function landingView(d,L,opts,sight){
  const {w,h,portrait}=L;
  const x=portrait?27:Math.max(42,w*.043),y=opts.touch?(portrait?90:58):h-(portrait?165:L.small?82:104);
  d.group(()=>{
    if(opts.touch)d.rect(0,0,w,y+116,d.linear(0,0,0,y+116,[[0,'#030d19d9'],[.54,'#0713238c'],[1,'#05101b00']]));
    else d.rect(0,y-115,w,h-y+116,d.linear(0,y-115,0,h,[[0,'#05101b00'],[.67,'#0713239c'],[1,'#030d19d9']]));
    d.text('流 萤 渡',x,y-17,portrait?32:38,bone,'left','serif',640,228,3);
    d.segment(x,y+16,x+134,y+16,'#dfb56c',1.1);
    d.diamond(x+144,y+16,3.3,gold);
    d.text('那年阿缺摔下山，老树接住了它。',x,y+42,portrait?16.5:18.8,'#efdfbf','left','serif',510,w-2*x,2.5);
  },0,0,0,clamp(sight.intro*1.63));
  lookout(d,L,opts,sight,!opts.touch);
}
export function hud(d, s, view, L, opts) {
  if(wickHUD(d,s,L,opts))return;
  const { p } = s,
    { touch } = opts,
    { w, h, u, mx, my, portrait, small, cozy } = L;
  const { group, text, linear, rect, icon, circle, medallion, region, shade, diamond } = d;
  const e = s.enemies.find((o) => (o.boss || o.mirror) && o.hp > 0);
  const head=topLayout(L);
  const {margin,top,scale:size,objectiveY}=head;
  const sight=inSpring(s)&&springSight(s,opts.reduced);
  if(signing(s))return;
  if(sight&&sight.vision>.19&&!s.p.speed&&!s.p.swing&&!s.p.dodge){
    if(touch)touchHUD(d,s,L,opts);
    lookout(d,L,opts,sight,!touch);
    return;
  }
  if(sight&&sight.intro>.14&&!sight.playing&&!s.p.speed&&!s.p.swing&&!s.p.dodge){
    landingView(d,L,opts,sight);
    if(touch)touchHUD(d,s,L,opts);
    return;
  }
  const vanish = s.death ? clamp(1 - s.death * 4) : 1;
  const route=s.fight?null:guidance(s);
  group(
    () => {
      strokeLayer(d,s,view,L,opts,route);
      guide(d, s, view, L, opts,route);
      landingInk(d,s,view,L);
      bowlSigns(d,s,view,L);
      paperSigns(d,s,view,L);
      paperHomeSigns(d,s,view,L);
      rect(
        0,
        0,
        w,
        125,
        linear(0, 0, 0, 125, [
          [0, '#030c19ae'],
          [1, '#050b1700'],
        ]),
      );
      if (s.tide?.relaying) {
        const r = s.tide.relaying, w = portrait ? 184 : 261;
        const left = 1 - r.tick / limit;
        const x = margin + 6, y = top + 43;
        const c = left < .26 ? '#ff946b' : mint;
        shade(x+w*.5,y-4,w+87,93,.763);
        text('阿釜',x,y-21,22,pale,'left','serif',620);
        text(r.tick ? Math.ceil(left*limit/120)+' 秒' : '起步计时',x+w,y-21,17,c,'right','body',570);
        d.segment(x,y,x+w,y,'#514739',6);
        d.segment(x,y,x+w*left,y,c,4);
        for (let i=0;i<2;i++) {
          const a = i === 0 && r.primed;
          const xx = x+i*w*.5;
          diamond(xx+6,y+21,5.2,a?gold:ink,gold,1.4);
          text(i ? '开闸' : '拧铜管',xx+19,y+21,15,a?gold:bone,'left','body',500);
        }
      } else group(() => portraitHUD(d,s,opts), margin, top, 0, 1, size);
      needle(d,s,L,opts,route);
      if (e&&!lockMeters(d,s,L,head,gauge)&&!pairMeters(d,s,L,head,gauge)) boss(d, s, L, e);
      if (s.tide?.arc) tell(d,s,view,L,opts,head);
      if (s.fight?.lesson) lessonRibbon(d, s, L, opts);
      chapterInk(d,s,L,opts);
      const interaction=nearby(s);
      const cue = fishHint(s,opts,interaction)??fieldMoment(s,opts,interaction)?.text??pilotLine(s,interaction,portrait);
      if (!e && !s.tide?.relaying && cue!=='') {
        const line = cue??(s.fight?.practice
          ? objective(s).replace(
              '交互可离开',
              opts.touch ? '点「交互」离开' : '按 ' + primary('interact', opts.pad) + ' 离开',
            )
          : throughLine(s,route,objective(s)));
        const x = portrait ? mx : margin + 9;
        // The map seal extends below its compass rose on narrow canvases.
        const y = portrait ? s.tide?.arc&&s.fight?head.captionY:max(135,objectiveY) : objectiveY;
        if (portrait) shade(x, y, 471, 30, 0.754);
        if (!portrait) stroke(d,x+2,y,5,19,'#f4553d',.21);
        text(
          line,
          portrait ? x : x + 16.512,
          y,
          portrait ? (cue?19.3:17.72) : 18.287,
          cue?mint:'#ece7d7',
          portrait ? 'center' : 'left',
          'serif',
          575,
          portrait ? w - 31 : w * 0.49,
          3.53,
        );
      }
      if (p.combo >= 2 && p.chain > 0.001) {
        const x = portrait ? w - 40 : w - 71,
          y = portrait ? h * 0.283 : small ? 164 : 223;
        const q = clamp(p.chain * 1.938),
          tone = p.rank > 3 ? pale : bone;
        group(
          () => {
            d.glow(0, 0, 66, '#071124bd');
            text(
              p.combo,
              -0.01,
              0,
              46 + clamp((p.chain - 2) * 5) * 6,
              tone,
              'center',
              'latin',
              700,
              null,
              3.67,
            );
            d.rule(0, 26, 92, tone);
            text(
              p.phraseT ? p.phrase : styleNames[p.rank],
              0,
              44.728,
              18.67,
              tone,
              'center',
              'serif',
              600,
              89,
              2.63,
            );
          },
          x,
          y,
          0,
          q,
        );
      }
      const toast = displayedNotice(s);
      if (opts.tips) openingLine(d, s, L, opts);
      else if (toast && !toast.pilot && (e || !s.fight || toast.msg!==objective(s)) && toast.msg!==bossNote(s,e)) {
        const msg = toast.msg;
        const size = portrait ? 16.72 : 18.168;
        const box = messageBox(s,L,opts);
        const {width} = box;
        const rows = d.lines(msg, width, size);
        const height = rows.length * size * 1.401 + 22;
        // The Counter victory line stays the same; keep its backing out of
        // the south fork on the viewport families checked at that fork.
        const counterLine=s.id==='Counter'&&!s.fight&&!s.panel&&!opts.touch&&msg===islands.Counter.story;
        const aspect=w/h;
        const counterShelf=counterLine&&(portrait&&aspect>=.43&&aspect<=.50&&height<h*.105
          ? {x:mx,y:h*.174}
          : !portrait&&aspect>=1.95&&aspect<=2.15&&width*1.24<w*.41&&h*.243-height*.5>=h*.201&&h*.243+height*.5<=h*.287
          ? {x:w*.654,y:h*.243}:null);
        const inCourt=s.spring&&s.id==='NameEaves'&&!s.fight&&!portrait;
        const {x,y}=inCourt?{x:mx+w*.066,y:h*.836}:counterShelf||box;
        group(
          () => {
            shade(x, y, width * 1.24, height, 0.973);
            d.paragraph(
              msg,
              x,
              y - (rows.length - 1) * size * 0.713,
              width,
              size,
              bone,
              'center',
              'body',
              1.413,
              500,
            );
          },
          0,
          0,
          0,
          clamp(min(toast.left * 3.715, 1 - (toast.left - toast.total) * 5)),
        );
      }
      if (!s.tide?.turn) (touch ? touchHUD : keysHUD)(d,s,L,opts);
      if(sight)lookout(d,L,opts,sight,false);
    },
    0,
    0,
    0,
    vanish,
  );
  if (s.death) {
    rect(0, 0, w, h, 'rgba(6,9,21,' + clamp(s.death * 0.87) + ')');
    d.spaced('灯火将尽', mx, my, 42.13, pale, 8, 'serif', 600);
  }
  if (opts.muted) text('静音', mx, portrait?10.8:25, portrait?11.8:14.705, silver, 'center', 'body', 500, null, 3);
}
