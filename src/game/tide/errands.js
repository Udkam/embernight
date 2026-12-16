// What a room lets the player do, and what can be learned on a second visit.
import { bills, invitation } from './bills.js';
import { wards } from './wards.js';
import { inlets } from './inlets.js';
import { dist } from '../land.js';
import { deflect, heal, ring, voice, shards, hint } from '../contact.js';

export const addresses = {
  Bamboo:['风铃','拨响竹铃','一只纸雁从竹梢坠下。翅下写着「寄书院，退回」。','note'],
  Scribe:['抄信人','接下退信','「收信人就在纸背面。找点往上流的水。」','crock'],
  Falls:['倒流阀','倒转水势','水珠爬回纸上。收信人写着「雁归台第七只雁」。','swell'],
  ReedHall:['放雁人','松开雁线','纸雁衔着空信封飞走了。第七只却往水里飞。','rise'],
  Beacon:['星盘','校准星轨','光束停在水下。那里也有一座倒挂的灯塔。','bell'],
  Kiln:['瓷炉','封窑','裂纹长成一条水路。炉边放着一只缺口碗。','keel'],
  School:['留堂的孩子','翻开点名簿','两个乳名被圈了出来。纸页还湿着。','crock'],
  Ferry:['摆渡人','验船票','「你看清了？这两张都是回程的票。」','hatch'],
  Signs:['灯箱','合上电闸','一街霓虹同时亮起。玻璃上的字从内侧写来。','rise'],
  Tram:['雨线车站','乘车去击鼓坊','雨线横穿两岸。到站后可以搭车回来。','hatch'],
  Glass:['夜昙','折射月光','一滴雨照出了七个太阳。花冠指向听雷台。','note'],
  Radio:['引雷针','引雷','雷声响过，远处有人模仿你报站。','boom'],
  Drums:['鼓槌','跟着鼓点敲','鼓皮下面有人用掌心回了一下。','pad'],
  Pharmacy:['药师','取第二包药','「这包给孩子。钱？压在我这儿的灯还亮着呢。」','crock'],
  Sluices:['分流栓','换上配重','秤杆低下去，另一岸的窗户回到了水面。','hatch'],
  Opera:['提线人','开戏','屋檐沉进了水里。那边还没有散场。','plate'],
};
export const districtNames = { west:'墨泽', south:'舟乡', east:'霓川', north:'灯城' };
export const gifts = {
  west:['寄不出的信','回澜命中，多回 12 点刀意。'],
  south:['水纹白瓷','灯油上限加一，补满灯油。'],
  east:['雨线月票','出战护身。潜水时若穿蛹衣，回应两次才补第二层。'],
  north:['灯下的药','生命上限增加十八点。'],
};
const outposts = {
  Keel:['船钲','敲响船钲'], Loom:['雨轮','拨动雨轮'], Ink:['石砚','点醒墨池'],
};
export const wardFor = (id)=>wards[id]?.ward;
export const newCity=()=>({visited:[],granted:[],pulse:null,trial:null,trips:0});
export const knownPlace=(s,id)=>s.tide?.city?.visited.includes(id);
export const earned=(s,key)=>s.tide?.city?.granted.includes(key);
export function districtNote(s,id) {
  const row=addresses[id] || outposts[id];
  if(!row) return null;
  const o=wards[id]||inlets[id], past=knownPlace(s,id);
  const key=invitation(s,id);
  if(key) {
    const who=bills[key][2];
    return {key:'ward',name:who,pos:o,action:'邀战 · '+who,icon:'bell'};
  }
  if(inlets[id])return null;
  let action=past?'再看一眼':row[1];
  if(id==='Tram'||id==='Opera') action=row[1];
  if(id==='Drums'&&past) action='乘车去雨线车站';
  if(s.tide.city?.trial && s.id===id) action=id==='Drums' ? '击鼓' : '闪金弹反';
  return { key:'ward',name:row[0],pos:o,action,icon:'star' };
}
export function cityTask(s) {
  const trial=s.tide.city?.trial;
  if(trial) return trial.id==='Drums' ? '鼓心闪金时敲响   ·   '+trial.hits+' / 3' : '闪金时弹反，接住雷光';
  if (s.id==='Drums'&&knownPlace(s,'Drums'))return '乘车去东岸，或向西去夜药铺';
  const item=districtNote(s,s.id);
  if (!item) return '';
  if(item.icon==='bell')return '可选   ·   '+item.action;
  return knownPlace(s,s.id) ? '夜图可追踪下一处' : '走近'+item.name+'   ·   '+item.action;
}
export function readOut(s,id) {
  if (id==='School') {
    if(knownPlace(s,'Pharmacy')) return '孩子把药分成两包。一包吞下，一包放进倒扣的碗里。';
    if(s.tide.route==='turn') return '两张凳子还空着。「他们上岸了。药呢？」';
  }
  if(id==='ReedHall'&&knownPlace(s,'Falls')&&knownPlace(s,'Scribe'))
    return '纸雁衔了那封退信。这一次，水底有人签收。';
  if(id==='Pharmacy'&&s.tide.route!=='turn')return '药师拆开一包药。「绳没断，那两个孩子还在船上。」';
  if(id==='Ferry'&&knownPlace(s,'School'))return '船夫把点名簿按在灯上。两张票的背面，各有一个小小的指印。';
  return addresses[id]?.[2] || '';
}

function finish(j,id) {
  const s=j.s, t=s.tide, city=t.city, o=wards[id], key=o.ward;
  city.trial=null;
  if(city.visited.includes(id)) return;
  city.visited.push(id);
  city.pulse={id,at:s.now};
  s.done[id]=true;
  if(s.pin===id)s.pin=null;
  t.revision++;
  ring(s,o,3.312,key==='west'||key==='east'?'mint':'gold',.722);
  shards(s,o,'gold',14);
  voice(s,addresses[id][3],.684,1.081,o);
  const region=city.visited.filter(k=>wardFor(k)===key);
  if(region.length===4&&!city.granted.includes(key)) {
    city.granted.push(key);
    if(key==='south') s.p.flasks=++s.p.maxFlasks;
    if(key==='north') {s.p.maxHp+=18;heal(s,18);}
    hint(s,districtNames[key]+'   ·   '+gifts[key][0]+' 入囊',4.613);
    voice(s,'bell',.711,1.268,o,.211);
  } else {
    if(id==='Pharmacy'||id==='School'&&knownPlace(s,'Pharmacy'))heal(s,32);
    hint(s,readOut(s,id),4.681);
  }
}

// Small, optional skill tests. No damage or failure reset. The bar of
// light grows on the same fixed clock as the accepted input window.
export function echoTime(trial) {
  const drum=trial.id==='Drums';
  const span=drum ? [139,113,171][trial.hits] : 205;
  const remain=span-trial.tick%span;
  return {span,remain,u:1-remain/span,flash:remain<=(drum ? 34 : 27)};
}

export function stepCity(j) {
  const s=j.s, city=s.tide.city, trial=city?.trial;
  if (!trial) return;
  const o=wards[trial.id];
  if (s.id!==trial.id || s.fight || s.cut || dist(s.p,o)>6.3) { city.trial=null;return; }
  trial.tick++;
  const {remain,span}=echoTime(trial);
  if(remain===64)voice(s,'plate',.34,.811,o);
  const drum=trial.id==='Drums';
  if(remain===(drum ? 34 : 27))voice(s,drum?'pad':'alarm',.711,1.28,o);
  if(!drum && remain===1) {
    if (s.p.guard>0) {
      deflect(s,null);
      finish(j,'Radio');j.save(true);
    } else hint(s,'听到第二声，闪金时弹反。',1.371);
  }
  if(trial.tick>span*12)trial.tick=0;
}
export function districtAction(j) {
  const s=j.s, id=s.id;
  const key=invitation(s,id);
  if(key)return j.encounter(key);
  if(!wards[id]) return false;
  const city=s.tide.city ||= newCity();
  if (city.trial && city.trial.id===id) {
    if(id==='Radio') {hint(s,'看到金光，按弹反接雷。',1.272);return true;}
    const check=city.trial;
    if(id==='Drums' && echoTime(check).flash) {
      const n=++check.hits;
      check.tick=0;
      if (n===3) finish(j,id);
      else {
        voice(s,'pad',.924,.66+n*.19,wards[id]);
        ring(s,wards[id],2+n*.93,'gold',.376);
      }
    } else {
      voice(s,'click',.318,1.24,wards[id]);
      if (id==='Drums') hint(s,'等鼓心亮金，再敲一下。',1.153);
    }
  } else if (id==='Drums' && knownPlace(s,id)) {
    city.trips++;
    j.movie('downline');
  } else if (!knownPlace(s,id)&&['Drums','Radio'].includes(id)) {
    city.trial={id,tick:0,hits:0};
    voice(s,'plate',.707,.74,wards[id]);
    s.toast=null;
  } else {
    if (knownPlace(s,id)) {
      hint(s,readOut(s,id),4.584);
      if (['ReedHall','Glass','Beacon','Kiln','School'].includes(id)) city.pulse={id,at:s.now};
    }
    else finish(j,id);
    if (id==='Tram') {
      city.trips++;
      j.movie('upline');
    } else if(id==='Opera') j.movie('silk');
    else if(id==='Sluices') {city.pulse={id,at:s.now};j.movie('counterweight');}
  }
  j.save(true);
  return true;
}
