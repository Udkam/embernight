import {objectiveKey,elite,kitchenBoons} from './districts.js';
import {translate,describe,routeHints} from './words.js';
import {areas,sites,spans,voices,dist,angle,clamp,pointOn,open,route,defaultGoal} from './world.js';
import {looms,difficulties,blessings,pairings} from './craft.js';
import {focus,directions,saveKey} from './journey.js';
import {frame} from './story.js';
import {strideCooldown,splice,perfect,handSweep} from './combat.js';
import {bank} from './soundbank.js';

const $=id=>document.getElementById(id);
const set=(id,value)=>{const el=$(id);if(el.textContent!==value)el.textContent=value;};
const markup=(id,value)=>{const el=$(id);if(el._markup!==value){el.innerHTML=value;el._markup=value;}};
const labels={decoy:'shuttle',chilli:'sun',swift:'recast',loom:'trap',hear:'ear',reprise:'shuttle',swallow:'dart',porcelain:'heart',glaze:'needle',cinder:'sun',breaker:'ear',
  Kitchen:'loom',Garden:'shuttle',Rain:'needle',Works:'sun',Atrium:'sun',Tower:'ear',Quay:'dart'};
const icon=k=>'<svg aria-hidden="true"><use href="#'+(labels[k]||k)+'"/></svg>';
const key=(k)=>'<kbd>'+k+'</kbd>';
const button=(action,label,main=false)=>'<button class="'+(main?'main-button':'link-button')+'" data-do="'+action+'">'+label+'</button>';
const clock=t=>Math.floor(t/60)+'′ '+String(Math.floor(t%60)).padStart(2,'0')+'″';
const line=(a,b,color,width=1.6,dash='')=>'<path d="M'+a.x+' '+a.y+'L'+b.x+' '+b.y+'" stroke="'+color+'" opacity=".89" fill="none" stroke-width="'+width+'" stroke-dasharray="'+dash+'"/>';
const completed=(s,k)=>s.voices.includes(k)||k==='Quay'&&s.ferry||k==='Tower'&&s.won;
const idFor=(s,ui)=>ui.orbit?'orbit':ui.panel||(ui.title?'title':s.mode);
const visible=(id,yes)=>{const el=$(id);if(el.hidden===yes)el.hidden=!yes;};
const inPanel=['setup','choice','pause','guide','log','map','settings','credits','down','end','rebind','recipe','erase'];

function paths(s,selected,mini){
  const highlight=route(s,selected).map(row=>row.id);
  const blob=spans.map(({a,b,from:f,to:g,id})=>{
    const c=highlight.includes(id)?'#49ffe1':b==='Tower'&&!open(s)?'#b95045':'#cfab72';
    return mini?line(areas[a],areas[b],c,1.561):line(pointOn(f,g,-.27),pointOn(g,f,-.27),c,1.644,'1 .4');
  }).join('');
  return blob+line(areas.Quay,areas.Tower,s.ferry?'#74d7eb':'#7291a2',mini?.78:.663,'1.04 1.07');
}
function minimap(s){
  let m=paths(s,s.pinTo||defaultGoal(s),true);
  for(const k of sites){
    const {x,y,color}=areas[k];
    const target=s.pinTo===k;
    const cleared=completed(s,k);
    const r=target?5.29:4.356;
    m+='<g transform="translate('+x+' '+y+')"><rect x="-'+r+'" y="-'+r+'" width="'+2*r+'" height="'+2*r+'" rx="1.2" fill="'+
      (s.zone===k?'#1c5f69':cleared?'#27c9ad':'#142630')+'" stroke="'+(cleared?'#72ffe4':color)+'" stroke-width="'+(target?1.65:1.13)+'"/>'+
      (cleared?'<path d="M-3 0 -1 2 3-2" stroke="#092a3b" stroke-width="1.5" fill="none"/>':voices.includes(k)?'<circle r="1.8" fill="'+color+'"/>':'')+'</g>';
  }
  return m+'<circle cx="'+s.p.x.toFixed(1)+'" cy="'+s.p.y.toFixed(1)+'" r="3.11" fill="#ff7424" stroke="#ffedc4" stroke-width="1.034"/>';
}
function chart(s,ui,tr,T){
  const selected=ui.selected||s.zone;
  const point=p=>'left:'+((p.x+58)/116*100)+'%;top:'+((p.y+44)/88*100)+'%;';
  const loc=areas[selected],disabled=selected==='Tower'&&!open(s);
  const wards=sites.map(k=>{
    const q=areas[k],v=completed(s,k);
    return '<button data-do="point-'+k+'" class="'+(k===selected?'selected':'')+'" style="'+point(q)+'--ward:'+q.color+'">'+
      icon(k)+tr(k)+(v?'<b>✓</b>':'')+'</button>';
  }).join('');
  const ribbons=sites.map(k=>{
    const q=areas[k];
    return '<path transform="translate('+q.x+' '+q.y+')" d="M-14 -7 -11 -10H11L14 -7V7L11 10H-11L-14 7Z" fill="'+(k===selected?'#264d54':'#102833')+'" stroke="'+q.color+'" stroke-width="'+(k===selected?.529:.228)+'"/>';
  }).join('');
  const done=completed(s,selected);
  return '<div class="chart"><div class="chart-map"><svg viewBox="-58 -44 116 88" aria-hidden="true">'+
    '<g fill="none" stroke="#f4c887" stroke-width=".2" opacity=".21"><circle r="34"/><circle r="24"/><circle r="38"/></g>'+
    paths(s,selected,false)+ribbons+'</svg>'+wards+'<i class="here" style="'+point(s.p)+'"></i></div>'+
    '<div class="chart-text"><span class="legend">'+T('已接回 ','Voices ')+s.voices.length+'/3　'+(open(s)?T('钟楼已开','Gate open'):T('需两声','Two required'))+'</span>'+
    '<h3 style="color:'+loc.color+'">'+tr(selected)+(done?' ✓':'')+'</h3><p>'+routeHints[selected][+ui.en]+'</p>'+
    (disabled?'<p>'+tr('closed')+'</p>':s.locked?'<p>'+tr('bossHow')+'</p>':button('mark',s.pinTo===selected?T('清除标记','Clear pin'):T('标记路线','Mark route'),true))+
    (s.won?button('recall',tr('home')):'')+'</div></div>';
}
function content(s,ui,state){
  const tr=k=>translate(k,ui.en),T=(zh,en)=>ui.en?en:zh;
  const close='<button class="close" data-do="back" aria-label="'+tr('back')+'">×</button>';
  const heading=(k,small='',canLeave=true)=>(canLeave?close:'')+'<div class="sup">'+(small||'A Seat for Tomorrow')+'</div><h2 id="panel-title">'+tr(k)+'</h2>';
  const lead=v=>'<p class="lead">'+v+'</p>',actions=v=>'<div class="actions">'+v+'</div>';
  const option=(k,i,action,pressed=false)=>'<button data-do="'+action+'" class="option" '+(state==='setup'?'aria-pressed="'+pressed+'"':'')+'>'+
    '<div class="glyph">'+icon(k)+'</div><strong>'+tr(k)+'</strong><small>'+describe(k,ui.en)+'</small><label>'+key(i+1)+'</label></button>';
  const menu=(a,b)=>'<button data-do="'+a+'">'+tr(b||a)+'</button>';
  const row=(a,b)=>'<div class="row"><span>'+a+'</span>'+b+'</div>';
  const note=(a,b)=>'<div><strong>'+a+'</strong><p>'+b+'</p></div>';
  const back=actions(button('back',tr('back')));
  const badge=tr(s.kit)+'　·　'+tr(s.difficulty);
  const options=looms.map((k,i)=>option(k,i,'kit-'+k,k===ui.kit)).join('');
  switch(state){
    case 'setup':return heading('setup','I　·　'+tr('subtitle'))+
      lead(T('三件织具都能牵线。随时可以在日晷坊换一件。','All tools cast a thread. Change tools at the Sun Court.'))+
      '<div class="choices">'+options+'</div><div class="tabs">'+difficulties.map(k=>'<button data-do="risk-'+k+'" aria-pressed="'+(ui.difficulty===k)+'">'+tr(k)+'</button>').join('')+
      '</div><p id="risk-text">'+describe(ui.difficulty,ui.en)+'</p>'+actions(button('begin',tr('begin'),true));
    case 'rebind':return heading('rebind',tr('Atrium'))+
      lead(T('选中一件织具立即换装，已缝入的纹样全部保留。','Change tools immediately. Keep all inlays.'))+
      '<div class="choices">'+options+'</div>'+actions(button('rehearse',tr('rehearse'),true)+button('back',tr('back')));
    case 'recipe':return heading('recipe',tr('Kitchen'))+
      lead(T('掌柜认出了纸上的字迹。用两封信换一道随行的手艺，选定后不能更换。','The keeper recognises the handwriting. Choose a permanent recipe for this journey.'))+
      '<div class="choices">'+kitchenBoons.map((k,i)=>option(k,i,'cook-'+k)).join('')+'</div>'+back;
    case 'choice':{
      const name=s.reward;
      const benefits=pairings({...s,voices:[...s.voices,name]}).filter(k=>!pairings(s).includes(k));
      return heading('choice',tr(name)+'　·　'+(s.voices.length+1)+'/3',false)+
        lead(T('选定后，这道纹样会跟着你走完序幕。','Your choice lasts until the end of the prelude.'))+
        '<div class="choices">'+blessings[name].map((k,i)=>option(k,i,'choose-'+i)).join('')+'</div>'+
        (benefits.length?benefits.map(k=>'<p class="note"><span class="legend">'+T('共鸣 · ','Harmony · ')+tr(k)+'</span>　'+describe(k,ui.en)+'</p>').join(''):lead(T('再接一声，纹样间会产生共鸣。','A second voice creates a harmony.')));
    }
    case 'pause':return heading('paused',tr(s.zone))+
      lead(badge+'　·　'+clock(s.stats.seconds))+
      actions(button('back',tr('continue'),true))+
      '<div class="pause-menu">'+menu('map')+menu('guide')+menu('log')+menu('settings')+menu('inspect','orbit')+menu('fullscreen')+
      menu('restart')+menu('returnTitle')+'</div>'+actions(button('credits',tr('credits')))+
      '<p class="note">'+tr(ui.store)+'</p>';
    case 'map':return heading('map',tr(s.zone))+
      chart(s,ui,tr,T)+actions(button('back',tr('done'))+button('log',tr('log')));
    case 'down':return heading('down',tr(s.zone),false)+
      lead(s.zone==='Tower'?tr('reflected'):s.zone==='Works'?tr('armor'):T('换影能穿过袭击。红圈靠近时，朝圈外踏过去。','Swap through danger. Step through the edge of a red ring.'))+
      actions(button('restart',tr('restart'),true)+button('guide',tr('guide'))+button('returnTitle',tr('returnTitle')));
    case 'end':return heading('end',tr(s.voices.length===3?'whole':'ending'),false)+
      lead(badge+'　·　'+s.voices.map(tr).join(' / '))+
      '<div class="tally">'+[[clock(s.stats.seconds),T('行程','Time')],[s.stats.perfects,T('反击','Parries')],[s.stats.loops,T('围捕','Catches')],[s.stats.fell,T('重来','Retries')]].map(([n,k])=>'<span><b>'+n+'</b>'+k+'</span>').join('')+'</div>'+
      actions(button('returnTitle',tr('returnTitle'),true)+button('again',tr('new'))+button('credits',tr('credits')));
    case 'erase':return heading('erase')+lead(tr('eraseText'))+actions(button('erase-ok',tr('new'),true)+button('back',tr('back')));
    case 'settings':{
      const slider=(k,value)=>'<input aria-label="'+k+'" type="range" min="0" max="100" step="1" data-level="'+k+'" value="'+Math.round(100*value)+'">';
      const toggle=(name,on)=>menu(name,on?T('开','On'):T('关','Off'));
      return heading('settings')+row(T('配乐','Music'),slider('volume',ui.volume)+toggle('music',ui.music))+
        row(T('音效','Effects'),slider('effects',ui.effects)+toggle('sfx',ui.sfx))+
        row(T('分辨率','Resolution'),menu('quality',{auto:T('自动','Auto'),high:T('精细','Fine'),lite:T('流畅','Lite')}[ui.quality]))+
        row(T('视野','Field of view'),slider('zoom',(ui.zoom-.84)/.46))+
        row(T('减少动态','Reduce motion'),toggle('motion',ui.reduced))+
        row(T('触屏操作','Touch controls'),toggle('touch',ui.touch))+
        row(T('语言','Language'),menu('lang',T('English','中文')))+back;
    }

    case 'guide':{
      const bind=(kb,pad,tip)=>key(ui.touch?tip:ui.pad?pad:kb);
      return heading('guide',ui.title?tr('subtitle'):badge)+
        lead(T('影子落地后留在原处。绕着它移动，让线扫过敌人，松手剪断。','Your echo stays where it lands. Walk around it to catch foes on the thread. Release to cut.'))+
        '<div class="notes">'+
        note(bind('W A S D','L',T('左摇杆','Left stick'))+'　'+T('移动','Move'),T('开阔处按空格滑步。靠近物件按 Q 互动。','Glide with Space. Use Q near a landmark.'))+
        note(bind(T('左键 / 方向键','LMB / Arrows'),'R',T('右摇杆','Right stick'))+'　'+T('牵线','Cast'),T('按住并移动。青线拉至金色时松开，威力更强并补充线轴。','Hold and move. Pull to gold for a stronger cut and a spool.'))+
        note(bind('Space','A',tr('swap'))+'　'+tr('swap'),T('有线时和影子互换，切过沿途敌人。没线时滑步。两者都能穿过红色攻击。','Trade places with the echo and cut through enemies. Without a thread, glide. Both evade attacks.'))+
        note(bind('E','X',tr('pin'))+'　'+tr('pin'),T('牵线时在脚下留针，再向侧面移动。松手时剪断整片三角内的目标。','While holding, plant a pin and step sideways. Release to cut everything in the triangle.'))+
        note(bind(T('R / 右键','R / RMB'),'Y',tr('tech'))+'　'+tr(ui.title?ui.kit:s.kit),describe(ui.title?ui.kit:s.kit,ui.en))+
        note(T('金光反击','Gold counter'),T('按住让线穿过敌人，等它脚下出现金环再松手。打断出招、破甲并恢复换影。轻点只能短剪。','Hold through a foe. Release during the gold ring to interrupt, break guard and refresh swap. Tapping only cuts.'))+
        note(T('蓝菱与粉红线','Blue guard and pink echoes'),T('拉紧、绕后、换位和围捕能剥甲。遇到回击的蓝圈，等金光反制。','Pull taut, flank, swap or enclose to strip guard. During blue ripostes, wait for gold.'))+
        note(bind('Shift','LB',T('三拍','Verse'))+'　'+T('借明日','Borrow tomorrow'),T('三次变招命中点亮三拍。空手发动「归座」，回到四秒前，最多挽回两颗心。牵线时发动「同席」，另一个你会重演这四秒的步伐和剪线。','Vary three hits in a row. Empty hands rewind four seconds of movement and recover up to two lost hearts. Hold a thread to summon a partner who repeats those steps and cuts.'))+
        note(T('交替追击','Change your stitch'),T('趁破绽交替使用短剪、金线、三角围捕。同招连剪会被识破。街区机关能制造更长的破绽。','Alternate short, taut and triangle cuts during openings. Repeated cuts are weaker. Ward mechanisms buy more time.'))+
        note(T('反剪','Turn the echo'),T('在粉线合拢前，用金线或留过针的线横穿它。交点变青时松手，粉线就会反击守钟蛾。','Before a pink echo closes, cross it with a taut or pinned line. Release at the turquoise spark to turn it on the Regent.'))+
        note(T('钟针','Clock hand'),T('钟蛾破茧后，指针会扫过地面。在中央的青圈内安全，牵线留针会让钟停一会儿。','The dial sweeps after the cocoon opens. Its turquoise centre is safe. Pin there to stop the hand.'))+
        note(T('互动与地图','Explore'),ui.touch?T('点发光提示互动。点击右上角地图选点，暂停菜单里可环看场景。','Tap prompts or the chart at upper right. Inspect in pause.'):
          ui.pad?'B · '+tr('read')+'　View · '+tr('map')+'　Start · '+tr('pause'):'Q / Enter　·　Tab　·　Esc<br>H　·　V　·　F　·　M')+
        '</div>'+actions(button('back',tr('done'),true)+button('settings',tr('settings'))+button('credits',tr('credits')));
    }
    case 'log':return heading('log',badge)+lead(tr(s.zone)+'　·　'+s.voices.length+'/3　·　'+T('纸鹤来信 ','Letters ')+s.letters.length+'/5')+
      '<div class="notes">'+[s.kit,...s.patterns,...pairings(s),...(s.boon?[s.boon]:[])].map(k=>note(tr(k),describe(k,ui.en))).join('')+'</div>'+
      (s.letters.length?'<div class="notes">'+s.letters.map(k=>note(tr(k),tr('note'+k))).join('')+'</div>':'')+
      '<p class="note">'+T('在街角寻找纸鹤，带两封信回汤铺，可换得一门手艺。','Find paper cranes in the wards. Bring two letters to the soup shop for a recipe.')+'</p>'+
      '<span class="legend">'+T('重看过场','Replay a scene')+'</span><div class="replay-list">'+s.seen.map(k=>menu('film-'+k,k)).join('')+'</div>'+back;
    case 'credits':{
      const href=(src,text)=>'<a target="_blank" rel="noreferrer" href="'+src+'">'+text+'</a>';
      return heading('credits','A Seat for Tomorrow')+
        lead(T('实体建模与关节　Sculta　·　实时画面　Three.js','Modelling and joints · Sculta　/　Rendering · Three.js'))+
        '<span class="legend">PeriTune　/　むつき醒　·　Sei Mutsuki</span>'+
        '<p class="note">'+href('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0')+'　·　'+T('原版循环录音，游戏内调节音量与交叉淡化。','Original loops. Volume and crossfades adjusted in game.')+'</p>'+
        '<div class="notes">'+Object.values(bank).filter(v=>v.title).map(v=>'<div>'+href(v.source,v.title)+'</div>').join('')+'</div>'+
        '<p class="note">'+href('https://commons.wikimedia.org/wiki/File:Meditation_Gong.ogg','Meditation Gong')+'　·　Marble Toast　·　CC0<br>'+
        href('https://pixel-boy.itch.io/ninja-adventure-asset-pack','Ninja Adventure')+'　·　Pixel-boy & AAA　·　CC0</p>'+back;
    }
  }
  return '';
}

export function interfaceFor(command){
  let marker='',lang=null,stamp='',noticeTimer=0,mapTime=-1;
  const root=$('stage');
  const tools={lang:'lang','sound-button':'mute',orbit:'inspect',full:'fullscreen','pause-button':'pause',
    start:'start',new:'new',guide:'guide',skip:'skip',next:'next','open-map':'map','quit-inspect':'inspect'};
  for(const [id,action] of Object.entries(tools))$(id).dataset.do=action;
  root.addEventListener('click',e=>{
    const el=e.target.closest('[data-do]');
    if(el&&!el.disabled){e.preventDefault();command(el.dataset.do);}
    else if(e.target===$('movie')||$('movie').contains(e.target))command('next');
    else if(e.target===$('panel'))command('back');
  });
  $('paper').addEventListener('input',e=>{
    const k=e.target.dataset.level;
    if(k)command('level-'+k,+e.target.value/100);
  });
  function say(message){
    set('notice',message);$('notice').hidden=false;clearTimeout(noticeTimer);
    noticeTimer=setTimeout(()=>{$('notice').hidden=true;},3500);
  }
  function render(s,ui,stage,input){
    const tr=k=>translate(k,ui.en),T=(zh,en)=>ui.en?en:zh;
    const state=idFor(s,ui),panel=inPanel.includes(state),hud=state==='play',film=state==='film';
    const changed=stamp!==state||lang!==ui.en;
    if(changed){
      lang=ui.en;stamp=state;
      root.dataset.state=state;document.documentElement.lang=lang?'en':'zh-CN';
      for(const el of document.querySelectorAll('[data-copy]'))el.textContent=tr(el.dataset.copy);
      for(const el of document.querySelectorAll('[data-label]')){
        el.title=tr(el.dataset.label);el.setAttribute('aria-label',el.title);
      }
      $('open-map').setAttribute('aria-label',tr('map'));
      document.title=T('明日留座 · 钟声之前','A Seat for Tomorrow · Before the Bell');
      if(!panel)marker='';
      set('lang',lang?'中':'EN');set('skip',tr('skip')+'  ×');set('next',tr('next')+'  ›');
      $('inspect').querySelector('span').textContent=tr('inspect');
      $('drive-stick').querySelector('span').textContent=T('移动','Move');
      $('aim-stick').querySelector('span').textContent=T('掷影','Cast');
      mapTime=-1;
    }
    root.classList.toggle('touch',ui.touch);
    root.classList.toggle('audio-on',ui.music||ui.sfx);
    $('curtain').style.opacity=film?(frame(s,ui.reduced)?.veil||0):0;
    visible('opening',state==='title');visible('hud',hud);visible('movie',film);visible('inspect',state==='orbit');
    visible('tools',state==='title'||hud);
    for(const k of ['lang','orbit','full'])visible(k,state==='title');
    visible('pause-button',hud);
    visible('panel',panel);
    root.classList.toggle('aiming',hud&&!!input.cursor&&!ui.touch);
    if(panel){
      const sig=[state,ui.en,ui.selected,ui.kit,ui.difficulty,ui.quality,ui.touch,ui.sfx,ui.music,ui.reduced,ui.pad,s.revision,s.reward,s.kit].join('|');
      if(marker!==sig){
        marker=sig;
        const paper=$('paper');
        const old=document.activeElement?.dataset.do;
        paper.className=['settings','erase','pause','down','end'].includes(state)?'compact':'';
        paper.innerHTML=content(s,ui,state);
        const target=(!changed&&old?[...paper.querySelectorAll('[data-do]')].find(el=>el.dataset.do===old):null)||
          paper.querySelector('.main-button')||paper.querySelector('.option')||paper.querySelector('button');
        target?.focus({preventScroll:true});if(changed)paper.scrollTop=0;
      }
      return;
    }
    if(state==='title'){
      set('start',tr(ui.resume?'resume':'start'));visible('new',ui.resume);set('save-note',tr(ui.store));
    }else if(film){
      const shot=frame(s,ui.reduced);
      set('chapter',tr(shot.key));set('caption',shot.shot[ui.en?'en':'zh']);
      $('beat').style.setProperty('--u',(shot.i+shot.u)/shot.count);
    }
    if(!hud)return;
    const p=s.p;
    markup('hearts',Array.from({length:p.life},(_,j)=>'<svg class="'+(j<p.hp?'':'vacant')+'"><use href="#heart"/></svg>').join(''));
    $('hearts').setAttribute('aria-label',p.hp+' / '+p.life);
    markup('spools',Array.from({length:3},(_,j)=>'<i style="--amount:'+(j<s.silk?1:j===s.silk?s.recharge.toFixed(2):0)+'"></i>').join('')+'<span>'+tr(s.kit)+'</span>');
    const verse=$('invoke'),ready=s.stanza.length===3;
    const caption=s.partner?T('同席中','Duet'):!ready?T('借明日','Verse'):s.thread?T('同席','Duet'):T('归座','Recall');
    const symbols={cut:'M4 17L16 3',pull:'M4 15L14 3M7 18L17 6',loop:'M2 17L10 3L18 17Z',gold:'M10 2L13 8L18 10L13 12L10 18L7 12L2 10L7 8Z',cross:'M4 4L16 16M16 4L4 16',swap:'M2 7H16L12 3M18 13H4L8 17'};
    const glyphs=[0,1,2].map(i=>'<i'+(s.stanza[i]?' class="lit"':'')+'><svg viewBox="0 0 20 20"><path fill="none" stroke-width="2" stroke-linejoin="round" stroke="currentColor" d="'+(symbols[s.stanza[i]]||'M8 10H12')+'"/></svg></i>').join('');
    verse.classList.toggle('charged',ready);
    const title=(ui.touch?'':(ui.pad?'LB':'Shift')+' · ')+caption;
    verse.setAttribute('aria-label',title+' '+s.stanza.length+'/3');
    markup('invoke','<b>'+glyphs+'</b><span>'+title+'</span>');
    const boss=s.enemies.find(elite);
    let objective=s.won?T('尾声　回汤铺坐下','Coda · Take your seat'):open(s)?T('赴钟楼','Belfry'):T('接回任意两声','Find two voices');
    objective+='　'+s.voices.length+(open(s)?'/3':'/2');
    if(!s.voices.includes(s.zone)){
      if(s.zone==='Garden')objective=T('剪断红结','Cut kite knots')+'　'+s.kites.filter(Boolean).length+'/3';
      if(s.zone==='Works')objective=T('清空红窑','Clear the kiln')+'　× '+s.enemies.length;
      if(s.zone==='Rain')objective=T('一线串起双盏','Link both cups')+'　'+s.rainStep+'/2';
    }
    if(s.trial)objective=T('系缆','Moorings')+'　'+s.ropes.filter(Boolean).length+'/3　'+Math.ceil(s.trial)+' s';
    if(boss)objective=boss.action==='cocoon'?T('收线断金结','Free the bell')+' '+s.ties.filter(Boolean).length+'/2':T('金光时收线','Release on gold');
    if(boss&&boss.kind!=='Regent'){
      objective=boss.kind==='Crane'?T('换影 · 绕后剪尾','Flank or swap to the tail'):boss.kind==='Carp'?T('串起亮灯与瓷鲤','Link lit cup and fish'):T('诱它冲上炉盘','Bait a rush into a vent');
    }else if(!boss&&s.zone==='Garden'&&!s.voices.includes('Garden')){
      objective+=(s.kites[0]&&!s.kites[1]?T('　拉紧',' · Taut'):s.kites[0]&&s.kites[1]?T('　换影',' · Swap'):'');
    }
    const crossed=s.echoes.some(m=>splice(p,s.thread,m));
    if(boss){
      if(boss.action==='stun')objective=boss.lastShape==='cut'?T('拉紧或围捕追击','Pull taut or enclose'):T('交替招式追击','Vary your cuts');
      if(boss.riposte)objective=T('回击 · 等金光','Riposte · Wait for gold');
      if(perfect(boss))objective=T('金光 · 现在收线','Gold · Release now');
      if(s.echoes.length)objective=crossed?T('已交叉 · 松手反剪','Release to reverse'):T('留针交叉剪粉线','Pin across pink lines');
    }
    const hand=handSweep(s);
    if(hand&&!s.echoes.length&&!perfect(boss)){
      objective=dist(p,hand.pivot)<=hand.hub?T('牵线留针 · 停钟','Pin here to stop it'):T('闪过钟针或入钟心','Dodge or enter the dial');
    }
    if(s.lesson){
      const step=s.lesson.part,names=[['短剪','Cut'],['金线','Taut'],['三角围捕','Enclose'],['金光反击','Counter'],['反剪','Reverse'],['借明日','Verse'],['同席','Duet']];
      const shortcut={3:ui.pad?'X':'E',5:ui.pad?'X':'E',6:ui.pad?'LB':'Shift'}[step];
      objective=T('试织 ','Practice ')+Math.min(6,step)+'/6　'+names[step-1][+ui.en]+(shortcut&&!ui.touch?' · '+shortcut:'');
    }
    set('objective',objective);
    visible('area-sign',!boss&&!s.lesson);
    const num=s.won?'IV':s.zone==='Kitchen'&&!s.seen.includes('leaving')?'I':'II';
    markup('area-sign','<small>— '+num+' —</small>'+tr(s.zone));
    $('area-sign').style.opacity=s.visitTime<3.88&&!s.thread?1:0;
    visible('boss-health',!!boss);
    if(boss){
      markup('boss-health',tr(boss.kind)+'<small>'+(boss.kind==='Regent'?(boss.phase===1?'Ⅰ':'Ⅱ'):'')+'</small><i style="--left:'+boss.hp/boss.max+'"></i>'+
        '<b>'+(boss.action==='cocoon'?tr('split'):boss.riposte?T('回击','Riposte'):boss.armour?T('护甲 ','Guard ')+('◆'.repeat(boss.armour)):T('破绽','Exposed'))+'</b>');
    }
    const near=focus(s);
    visible('use',!!near);
    if(near)markup('use',(ui.touch?'':key(ui.pad?'B':'Q')+'　')+tr(near));
    const advice=objectiveKey(s);
    const help=s.lesson?tr('lesson'+s.lesson.part):s.toastTime>0?tr(s.toast):s.visitTime<3.25&&advice?tr(advice):'';
    set('callout',help);
    const text=ui.pad?T('左摇杆 移动　右摇杆 牵线　B 互动','L Move　R Cast　B Use'):
      s.thread?T('侧移拉紧　松手剪断　E 留针围捕','Strafe to tighten · Release to cut · E to enclose'):
      T('WASD 移动　按住左键牵线　H 手册','WASD move · Hold LMB to cast · H guide');
    const aux=s.thread&&s.thread.wind>=.98?T('已拉紧 · 收线可破甲','Taut · Release to break guard'):s.pinTo?T('前往 ','To ')+tr(s.pinTo):'';
    markup('tips',text+(aux?'<i>'+aux+'</i>':''));
    const label=(k,ready,txt,on=false)=>{
      const el=$(k);el.style.setProperty('--ready',Math.round(clamp(ready,0,1)*100)+'%');
      el.classList.toggle('spent',ready<=.048);el.classList.toggle('active',!!on);
      const title=ui.touch?tr(k):txt+' · '+tr(k);
      if(el.lastElementChild.textContent!==title)el.lastElementChild.textContent=title;
      el.setAttribute('aria-label',title);
    };
    label('swap',1-s.p.dashCD/(s.p.recovery||strideCooldown),ui.pad?'A':'Space');
    label('pin',s.thread?1:0,ui.pad?'X':'E',s.thread?.pin);
    label('tech',s.silk?1-s.techCD/.746:0,ui.pad?'Y':'R',s.parry);
    $('tech-icon').setAttribute('href','#'+labels[s.kit]);
    if(!ui.touch&&input.cursor){
      const {x,y}=input.cursor;$('reticle').style.left=x+'px';$('reticle').style.top=y+'px';
    }
    visible('reticle',!!input.cursor&&!ui.touch);
    if(Math.abs(s.time-mapTime)>.076||changed||mapTime===-1){
      mapTime=s.time;markup('mini-map',minimap(s));
      const w=innerWidth,h=innerHeight,small=w<710;
      const display=[];
      if(!s.trial&&!s.thread){
        for(const {name,p:q,final} of directions(s)){
          const a=stage.project(q.x,q.y,.27),rx=a.x-w*.5,ry=a.y-h*.5;
          if(final&&a.x>0&&a.x<w&&a.y>0&&a.y<h)continue;
          const xlim=Math.max(10,w*.5-(small?58:81)),ylim=h*(ui.touch?.279:.36);
          const ratio=Math.min(1,xlim/Math.abs(rx),ylim/Math.abs(ry));
          let x=w*.5+rx*ratio,y=h*.5+ry*ratio;
          if(x>w*.78&&y<Math.min(186,h*.38))y=Math.min(190,h*.39);
          if(x<w*.34&&y<Math.min(118,h*.27))y=Math.min(138,h*.28);
          display.push('<button tabindex="-1" data-do="way-'+name+'" style="--ward:'+areas[name].color+';left:'+Math.round(x)+'px;top:'+Math.round(y)+'px"><i style="transform:rotate('+Math.atan2(ry,rx).toFixed(3)+'rad)"></i>'+tr(name)+'</button>');
        }
      }
      markup('paths',display.join(''));
    }
  }
  return {render,say};
}
