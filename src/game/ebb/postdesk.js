import {option,panel} from '../libretto.js';
import {books,ribbons,heart,last,islands,finished} from './delta.js';
import {voice,ring,hint,word} from '../contact.js';
import {testimony,dispatches,memory,familiar,closing} from './testimony.js';
import {springScene,springLetter} from './spring-story.js';
import {canWake,wakeChoices} from './farewell.js';
import {addressee,canPost,envelopes,complete,invite,redirect,stampCount,handed,bells,postSeek} from './postmark.js';

const back=()=>option('resume','收好信');
const stamp=k=>books[k].scion;
const ready=k=>'mail/address/'+ribbons[k].id;
const letters=(s,i)=>springScene(s,ribbons[i].rows[2][0])?.dispatches??dispatches[i];
const open=(j,paint,title,line,buttons,label)=>{
  const m=panel('talk',title,buttons,line,label);
  m.leaf=paint;j.show(m);
};
export function addDesk(s,items){
  const a=s.tide.arc;
  if(a.readings.length)items.splice(items.length-1,0,option('mail/archive','夹在碗底的信',
    a.readings.length+' 封可重读   ·   已投 '+stampCount(a)+' / 6'));
  return items;
}
function stillWaiting(a){
  const ns=envelopes(a),missing=ns.findIndex(n=>n===0),second=ns.findIndex(n=>n===2);
  if(complete(a))return '一人一封。带齐六印、六件信物，在钟室问第七个名字。';
  if(second>=0)return stamp(second)+'有两封，'+stamp(missing)+'还没收到。可以改投。';
  return '每封信只能寄给一个人。六个人，一人一封才好。';
}

export function recognition(j){
  const s=j.s,o=islands[s.id],i=o.book;
  const t=memory(o),scene=springScene(s);
  const turn=scene&&o.id==='Landscape'&&s.tide.arc.inkFerry?
    '给小舟按印送行。墨岸东南另有一艘逆流渡船。':scene?.turn??t.turn;
  const loose=scene&&o.id==='Landscape';
  open(j,{scene:'recognition',id:o.id,actor:i,ack:true},scene?.title??t.title,scene?.after??t.line,[
    option('mail/close',loose?'回到船边':o.outer?'去找那封信':'记下这句话',turn),
  ],loose?'无边卷　/　还差一印':t.label);
}
export function collect(j,progress){
  const s=j.s,o=islands[s.id],a=s.tide.arc,id=o.id,k=o.book;
  const receipt=testimony(id);
  const rate=progress.raised?'四封信作护符，生命上限 +'+progress.bonus+'。':!progress.available?'护符已满。这封信留在碗底。':'再找回 '+progress.next+' 封信，生命上限增加 '+progress.bonus+'。';
  const travel=id==='Aurora'&&springLetter(s)&&!finished(s,'Registry');
  const options=[travel?option('resume','带画去断印台','沿根桥下到雨沟，从垂露亭向东过桥。'):option('resume','夹入航簿',rate)];
  if(o.slot===8&&canPost(s,k))options.push(option(ready(k),'立刻投信','两岸只能选一岸，收信人会在画境里回灯。'));
  if(o.slot===8&&!canPost(s,k))options.push(option('mail/seek/'+ribbons[k].id,'去'+ribbons[k].rows[1][1],'修好工坊，这封信才能寄出。'));
  open(j,{scene:'letter',id,actor:k,travel},travel?'半枚爪印':receipt.label,springScene(s,id)?.note??receipt.line,options,
    receipt.name+'   ·   '+o.zh+'   /   已收 '+a.readings.length+' 封');
}
export function workshopPost(s,items){
  const k=islands[s.id].book,run=ribbons[k];
  const readyToPost=canPost(s,k),step=postSeek(s,k);
  const key=readyToPost?ready(k):'mail/seek/'+run.id;
  const tip=step.kind==='entry'?step.gate+'，再到'+islands[step.court].zh+'取信。':'庭主身后的寄笺还等着被带回来。';
  items.push(option(key,readyToPost?'替他们投信':'找信：'+run.rows[2][1],readyToPost?stillWaiting(s.tide.arc):tip));
  return items;
}
function readAgain(j,i){
  const s=j.s,a=s.tide.arc,all=a.readings;
  if(!all.length)return j.show(null);
  const page=(i+all.length)%all.length,id=all[page],o=islands[id],k=o.book;
  const receipt=testimony(id),options=[];
  if(all.length>1){
    options.push(option('mail/page/'+(page+1),'下一封',islands[all[(page+1)%all.length]].zh),
      option('mail/page/'+(page-1),'上一封',islands[all[(page+all.length-1)%all.length]].zh));
  }
  if(canPost(s,k))options.push(option(ready(k),'投递'+ribbons[k].name+'的信',stillWaiting(a)));
  options.push(option('mail/index','六岸回邮',stampCount(a)+' / 6   ·   选一岸改投或寻找寄笺'),back());
  open(j,{scene:'letter',id,actor:k},receipt.label,springScene(s,id)?.note??receipt.line,options,
    (page+1)+' / '+all.length+'    ·    '+o.zh+'   /   '+receipt.name);
}
function addressBook(j,k=0){
  const s=j.s,a=s.tide.arc,idx=(k+6)%6,run=ribbons[idx],sent=a.posts[run.id];
  const room=run.rows[2][0],desk=run.rows[1][0];
  const received=canPost(s,idx);
  const step=postSeek(s,idx),id=step.id;
  const instruction=step.kind==='desk'?'修好'+islands[desk].zh+'，就能借到一枚印。':
    step.kind==='entry'?step.gate+'，再去'+islands[room].zh+'取信。':'取走'+islands[room].zh+'里庭主守着的信。';
  const scene=springScene(s,room);
  const msg=received?(scene?.after??run.after):instruction+(scene?.introduction??run.introduction);
  const options=[option('mail/index/'+(idx+1),'下一岸',ribbons[(idx+1)%6].name),
    option('mail/index/'+(idx-1),'上一岸',ribbons[(idx+5)%6].name)];
  if(received)options.unshift(option(ready(idx),sent==null?'写上名字':'已寄给'+stamp(addressee(idx,sent))+' · 改投',stillWaiting(a)));
  else if(islands[s.id])options.unshift(option('mail/seek/'+run.id,'标出'+islands[id].zh,'回到夜图沿金线走。'));
  options.push(option('mail/archive','回看寄笺'),back());
  open(j,{scene:'address',id:room,actor:idx},run.name,msg,options,
    '两岸回邮   /   '+(idx+1)+' · 六   /   已寄 '+stampCount(a)+' 封');
}
function address(j,i){
  const s=j.s,a=s.tide.arc,run=ribbons[i],sent=a.posts[run.id],slots=envelopes(a);
  const buttons=letters(s,i).map(([name],side)=>{
    const n=addressee(i,side);
    return option('mail/send/'+run.id+'/'+side,'寄给'+stamp(n)+'   ·   '+name,
      sent===side?'当前收信人':slots[n]?'已收一封，画境可再点一盏灯。':'尚未收到，在画境里为你指一次落脚处。');
  });
  buttons.push(option('mail/index/'+i,'先不寄','换一岸看看。'),back());
  open(j,{scene:'send',id:run.rows[2][0],actor:i},'写谁的名字？',
    springScene(s,run.rows[2][0])?
    '一封信只能寄给一个人。收信人会在画境里为你标出一次落脚处。改投，灯也跟着走。':
    '一封信，两条路。收到信的人能在自己的画境或钟室中，为你标出一次落脚处。改投也会把灯挪走。',
    buttons,run.name+'   /   '+stamp(i)+' 与 '+stamp((i+1)%6));
}
function receipt(j,i,side){
  const s=j.s,a=s.tide.arc,run=ribbons[i],target=addressee(i,side);
  const [name,msg]=letters(s,i)[side];
  const close=complete(a)?'六盏都亮了':stamp(target)+'收到了';
  voice(s,'pipe',.502,.77+.077*target,s.p,.228);voice(s,'homecall',.467,1.18,s.p,.813);
  open(j,{scene:'sent',id:run.rows[2][0],actor:target,side},close,msg,[
    option('resume','把回信捂热',stillWaiting(a)),
    option('mail/index/'+i,'翻开六岸回邮',name),
  ],'六岸已投 '+stampCount(a)+' / 6    ·    '+envelopes(a).filter(Boolean).length+' 人收到');
}
export function showHomeVerdict(j){
 const a=j.s.tide.arc;
 open(j,{scene:'ending',id:heart,actor:0,home:true},'第七只碗',closing(a),[
   option('surface','回摊边吃饭','热汤摊留了第七个座位。'),option('resume','再听一会儿'),
   option('mail/index','把信寄回另一岸','可以改投，但不抹掉今晚这顿饭。')
 ],a.home===1?'顺水   /   第四种回答':'逆水   /   第四种回答');
}
export function ringHome(j,bell){
  const s=j.s,a=s.tide.arc;
  if(!bell.now){hint(s,bell.done?'这只碗响过了。':'听一听，是谁在应你？',2.61);return;}
  a.chorus++;word(s,bell,bell.name,'mint',2.129);ring(s,bell,2.63,'gold',.73);
  const pitch=[.75,.84,.943,1,1.123,1.26][bell.n];
  voice(s,'pipe',.621,pitch,bell);voice(s,'bell',.359,pitch,bell,.263);
  hint(s,bell.name+'：「'+familiar[bell.n]+'」',5.231);
  if(a.chorus===6){
    a.chorus=null;a.home=handed(a);a.epilogue='home';
    if(!a.decisions.includes('home'))a.decisions.push('home');
    if(canWake(s,'home'))j.movie(wakeChoices.home);
    else{showHomeVerdict(j);voice(s,'homecall',.821,1,bell,.731);}
  }
  j.save(true);
}

export function handleMail(j,key){
  const s=j.s,a=s.tide.arc,parts=key.split('/'),cmd=parts[1],arg=parts[2];
  if(cmd==='close'){a.narration=null;j.show(null);j.save(true);return;}
  if(cmd==='photo'&&s.id===last&&finished(s,last)&&a.epilogue){
    const print=a.echoes.find(q=>q.id===last);
    const labels={letgo:'渡口又开船了。',remember:'名字写在相片背后。',answer:'六件东西，一件也没落下。',home:'第七只碗里还冒着热气。'};
    const line=print?labels[a.epilogue]+' 孩子们叫掌镜的人也挤进来。快门线交给了你。':
      '六张小凳前，掌镜的人撩起黑布，指一指自己的位置：「劳驾。替我也留个影吧。」';
    open(j,{scene:print?'photo':'negative',id:last},print?'第七张脸':'月照暗房',line,[
      option('encore',print?'再洗一张':'接过快门线','移到旧影身后，在胶片缺口中穿行。'),
      option('hub','回退潮台','丢开镜头，去找那几个人。'),option('resume','掩上黑布')
    ],print?'无名钟室   /   洗印 '+print.count+' 次    ·    最快 '+print.best+' 秒':'无名钟室   /   幕后三场   ·   不改变结局');
    return;
  }
  if(cmd==='archive')return readAgain(j,a.readings.length-1);
  if(cmd==='page')return readAgain(j,+arg);
  if(cmd==='index')return addressBook(j,Number(arg||0));
  if(cmd==='home'&&invite(s)){
    a.chorus=0;a.verdictPending=false;
    j.travel(heart);
    hint(s,'六只碗落在退潮台的桥头。先答阿釜，跟着亮起的那一只走。',6.231);return;
  }
  const k=ribbons.findIndex(q=>q.id===arg);if(k<0)return;
  if(cmd==='seek'){
    const step=postSeek(s,k);
    s.pin=step.kind==='desk'?step.id:step.court;
    j.show(null);hint(s,step.kind==='entry'?step.gate+'，然后到'+islands[step.court].zh+'取信。':
      '沿金线去'+islands[step.id].zh+'。',4.787);j.save(true);return;
  }
  if(!canPost(s,k))return;
  if(cmd==='address')return address(j,k);
  if(cmd==='send'&&redirect(s,k,+parts[3])){
    receipt(j,k,+parts[3]);j.save(true);
  }
}

