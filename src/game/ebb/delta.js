import {reedReturn,reedHeadGate,reedGateReady,reedReturnWay} from './reed-return.js';
import {outerBank} from './outer-bank.js';
import {measureReturn,measureGate,measureReady,measurePass} from './measure-return.js';
import {arcadeWay} from './lantern-arcade-way.js';
import {freightGate,fairDoors} from './festival-yard.js';
import {shadowWingGate,shadowRaised} from './theater-yard.js';
import {silverGate,silverRoad,silverReady,silverWay} from './silver-return.js';
import {kilnRun} from './kiln-way.js';
import {axleBends,axleRim,lungWay} from './iron-lung-way.js';
import {teaKilnWay} from './tea-kiln-way.js';
import {clockBackchannel,clockBackGate,clockBackReady,clockBackWay} from './clock-backchannel.js';
import {inkWay} from './ink-waterways.js';
import {springLetter} from './spring-story.js';
import {backstageWay} from './backstage.js';
import {nurseryWay,seedTerrace,rainTerrace,rootSpan,rootReady,rootGate} from './nursery-way.js';
import {observatoryWay} from './observatory-way.js';
import {netWalk,netGate,netBends,netOpen,netRise} from './mayfly-net.js';
import {machineWay,serviceGate,serviceSlug,serviceOpen,serviceEnd,serviceHome} from './machine-cut.js';
import {spillSlug,spillGate,spillEnd,spillBends,spillReady} from './warm-tail.js';
import {potsRoom,potsProps} from './pots-layout.js';
import {winterGate,winterOpen,winterWay} from './winter-banks.js';
import {allowDraft,kilnDraftGate} from './kiln-spine.js';
// 六个退潮层。The playable floor, bridges, stage dressing, atlas and navigation
// all read this survey. Dimensions in metres, +Y south, before Sculta's axis flip.
import {bend,mergeEdges} from './survey.js';
import {courts,floorFor,bellPlan} from './courts.js';
import {ribbons} from './tributaries.js';
import {mooringId,driftId,mooringPos,driftPos,driftGates,deckName,deckBoundary} from './drift-layout.js';
import {counterEntry,counterRoom,entryAt,stallAt,foilGate} from './foil-layout.js';
import {doubleId,doubleAt,doubleGate,doubles} from './pair-layout.js';
import {lockAt,lockCourt,lockHarbor,watch as lockWatch} from './lock-layout.js';
import {paperHomeRoom,paperHomeAt,paperGates,paperCourtyard} from './paper-home-layout.js';
import {foldRoom,foldBoss} from './folded-measure.js';
import {huntRoom,huntBoss,huntEntry,huntAt} from './reed-hunt.js';
import {exchangeRoom,exchangeBoss,exchangeEntry,exchangeAt} from './star-exchange.js';
export {ribbons};
export const heart = 'Sounding', last = 'DryHeart';
export const books = [
 { id:'reed',name:'墨坊',scion:'阿釜',colour:'#9adbbc',mark:'舟',gift:'淡墨',
   blessing:'碎印后多借一响',reveal:'码头刻着「阿釜」。木牌背后却是同样的两个字，笔迹小了一半。',
   clue:'纸会起皱，墨要等干。先看它停笔的地方。',reply:'「这才是他写的。阿釜的釜，最后一点总要多点一次。」',
   rows:[
    ['Washbank','漂书汀','The Rinsing', [['Tadpole','Tadpole'],['Kite','Tadpole']], '看墨尾，横切细线','小楷沿着河岸往上爬。最先干的是两个字：「等我」。'],
    ['Blotter','砚脊桥','Stone Ink', [['Inkstone','Tadpole'],['Stamp','Inkstone']], '骗砚转身，背后重击','「船钱已结。」最底下的押印被刮去了，石粉还粘在指腹。'],
    ['Album','百扇洄','Folded Fans', [['Kite','Kite','Stamp']], '红印落下前离开脚印','一柄扇子打开，是桥底的两人。折上，只剩了一个。'],
    ['Registry','断印台','The Docket', [['NailSeal']], '印方落、印角空，贴侧拆印','印官把印柄交给你。木柄上，奶牙咬出两道小小的凹口。'],
    ['Proof','白页渡','The Margin', [['Stamp','Kite'],['Inkstone','Nib','Tadpole']], '跟着未染的纸边走','册页间有个空格，恰够写一个名字。旁边夹着一小片干姜。'],
    ['Landscape','无边卷','The White River', [['Shanshui']], '墨线落定再走，朱印追最后一步','画师拢起长卷，倒出一艘干干的纸船。他一直没有画水。'],
   ]},
 { id:'silk',name:'灯戏',scion:'小满',colour:'#fa95ac',mark:'灯',gift:'散戏',
   blessing:'断线后硬直更长',reveal:'灯影里，小满把自己的名字唱了两遍。第二遍的声音在河对岸。',
   clue:'薄幕没有厚度。脚印和提线却都在地上。',reply:'「她教过我，唱错了千万不要停。灯后面总有人接下一句。」',
   rows:[
    ['Wick','灯芯巷','Rushlights', [['Stilt','Tassel'],['Dancer','Stilt']], '打断高跷，别追扇尖','戏单背面画了两层观众席。底下一层没有楼梯。'],
    ['Wings','侧台','The Wings', [['Drifter','Stilt','Dancer']], '假影落后半拍，先离开原地','红绳一头打在梁上，另一头系着一双没穿过的鞋。'],
    ['Tint','染纱池','Dye Vat', [['Tassel','Koi'],['Dancer','Tassel']], '贴金线横穿，别沿线跑','引水渠里浮着粉色的水。捞起来，原来是褪了色的桃花纸。'],
    ['Judges','判影关','Court of Masks', [['ShadowCourt']], '灯向外照，站到面具的背后','面具歪下来。两只眼洞，一只看河，一只看人。'],
    ['Props','藏戏仓','Prop Room', [['Drifter','Drifter'],['Stilt','Dancer','Tassel']], '长影时收步，短影时反压','几百把扇骨中，只有一把包着棉花。扇动时一点声音也没有。'],
    ['Apron','百偶戏楼','Hundred Dolls', [['Strings']], '看一、二落幕。冲断青线，掀开一侧','木偶谢幕，提线人还在鞠躬。你剪下最后一根线，她才叹了一口气。'],
   ]},
 { id:'fire',name:'瓷窑',scion:'六斤',colour:'#ffad64',mark:'窑',gift:'退火',
   blessing:'碎瓷后熄灭同场火痕',reveal:'窑里没有烧童子，只有一千只碗。六斤在每一只碗底都按了指印。',
   clue:'一处先裂，一处随后。别跟着瓷声跑。',reply:'「这只碗是给我的。只有这只，左耳朵歪了一点。」',
   rows:[
    ['Silt','淘泥沟','The Slip', [['Shard','Brick'],['Shard','Shard','Bellow']], '先退开碎瓷，抢风箱的气口','一双脚印钻进泥里。前脚掌印出六个指头。'],
    ['Spin','拉坯房','The Wheel', [['Wheel','Bellow'],['Wheel','Shard']], '从侧面切过轮迹','旧木轮转动，墙上的身高刻度线一圈一圈地掠过去。'],
    ['Biscuit','素烧间','The Bisque', [['Brick','Brick','Shears']], '引两块砖在同一直线上冲来','素胎还没挂釉。小手印一圈围着碗沿，像一朵肥花。'],
    ['Flue','牛尾炉','Furnace Ox', [['KilnOx']], '引牛穿过炉口，白角一亮便向侧面冲','窑牛低下头。半只破碗从它的两角之间掉下来。'],
    ['Shardgate','金缮阶','Gold Seams', [['Wheel','Shard','Puffer'],['Brick','Bellow']], '碎片先炸，等吹尽再近身','匠人用薄金把破碗补在一起。缺口永远留在同一个位置。'],
    ['Vitrify','流釉庭','Running Glaze', [['Glazier']], '裂纹之间有冷釉，别沿金线退','窑主两手空空。她把最后一筐碗递下水，往自己掌心里倒了一勺汤。'],
   ]},
 { id:'ice',name:'冰渡',scion:'细雪',colour:'#aee9ff',mark:'雪',gift:'温襟',
   blessing:'化解一次结霜后的迟滞',reveal:'河上结过整整三天冰。细雪把一排人牵到对岸，再折回去拿自己的手套。',
   clue:'冰上有两套足迹，三趾朝前，五趾往回。',reply:'「她说总得有人把绳子从那一头拉紧。她就是那个人。」',
   rows:[
    ['Crust','初霜湾','First Frost', [['Otter','Icicle'],['Fox','Otter']], '冰棱锁步后再横闪','窄窄的冰辙里躺着一根红毛线。你把它拴在手腕上。'],
    ['Moraine','逐雪峰','The Moraine', [['Musk','Icicle'],['Icicle','Fox']], '把鹿引向冰鸟，角低再闪','桦树上刻着两行相反的箭头。向下那行矮得出奇。'],
    ['Float','漂灯湖','Lesser Floes', [['Fox','Otter','Otter']], '两道爪印要躲，狐扑可弹','冰下数得清七盏灯。踩到第八块冰，水里亮了一下。'],
    ['Muzzle','狼烟塔','Wolf Cairn', [['WhiteWolf']], '引开两扑，避过冰上爪痕再追','狼把绳头吐给你，鼻尖在绳结上拱了一下。'],
    ['Snowdrift','盐雪台','Salt Snow', [['Musk','Puffer'],['Fox','Musk','Icicle']], '别把霜痕铺在回头路上','松软的雪堆里埋着一个孤零零的手套。内侧绣着一只鱼。'],
    ['Crystal','葬雪礼堂','White Chapel', [['SnowBride']], '暖灯能解霜，避开合拢的冰花','冰娘取下盖头，那是一整面缀着鱼骨的网。网底已经空了。'],
   ]},
 { id:'cog',name:'机渠',scion:'乌豆',colour:'#d6cd76',mark:'机',gift:'逆轮',
   blessing:'回钟可消去地上齿轨',reveal:'乌豆抄下每次开闸的时辰。最后一栏用红笔圈着同一粒更漏。',
   clue:'别听最大的那口钟。数一数小齿卡住了几次。',reply:'「就是那一夜，钟走了两次。下半城的人却只过了一夜。」',
   rows:[
    ['Catch','倒擒闸','Escapement', [['Cog','Spring'],['Magnet','Cog']], '横让滑齿，提防回扫','门轴上挂着一串黑豆。每开一次闸，就落下一颗。'],
    ['Winder','发条井','Wound Spring', [['Spring','Spring','Pendulum']], '发条弹两次，横走不要回头','每一层楼都写着二更。最下一层用炭写了一句「又来啦」。'],
    ['Counter','配重塘','Counterweights', [['Magnet','Pendulum'],['Cog','Magnet']], '趁摆锤转向，贴近磁芯','秤盘这头是千斤砣。另一头压着一张薄薄的户籍纸。'],
    ['Turret','转轮堡','Rotary Fort', [['GearRook']], '棋车只走直角，沿对角逼近','齿尖留有撬动的痕迹。你用指甲剔下一小片竹筷。'],
    ['Pendula','摆渡渠','The Pendula', [['Spring','Cog','Hauler'],['Magnet','Pendulum']], '先剪开拉力，等钟摆过肩','沟底有口倒扣的小钟，里面整整齐齐排着二十六粒豆子。乌豆给晚归的渡船留了一齿。'],
    ['Bells','十二簧','The Twelve', [['Carillon']], '三声一组，最后一声留在钟圈内','钟师把十二根簧片摊在手里。第十三根悬在空中，微微发亮。'],
   ]},
 { id:'sky',name:'星台',scion:'望仔',colour:'#bca4fc',mark:'星',gift:'辨极',
   blessing:'星轨空隙拓宽一尺',reveal:'望仔把下城的灯描成了星图。沿河一笔，竟能接回你手里的灯。',
   clue:'星是地上的灯。看它的倒影，别抬头。',reply:'「这不是天河，是逃生的路。他在每根栏杆上留了一颗星。」',
   rows:[
    ['Dust','落星滩','Fallen Stars', [['Comet','Lune'],['Lens','Comet']], '月刃会折返，别站回原处','一盏坏掉的小灯把星星投在你的鞋尖。方向恰好向南。'],
    ['Sight','窥管室','Spyglass', [['Lens','Prism'],['Comet','Prism']], '光束收窄时切到镜后','铜镜背面划满刻痕，三十七道，每道恰好一指宽。'],
    ['Moonpool','缺月池','Broken Moon', [['Lune','Lune','Lens']], '侧让回刃，从月环缺口进','月亮少了一小块。挪开身子，你才发现那是自己的影子。'],
    ['Umbra','半蚀崖','The Umbra', [['Eclipse']], '月蚀换边，提前看亮边在哪','半面黑月坠入池中，剩下半面照见水底一条从未亮过的街。'],
    ['Arcade','星轨廊','Ephemeris', [['Lens','Prism','Kite'],['Comet','Lune','Prism']], '先侧步让过地线，再迎金针弹反','走廊尽头钉着一张缩尺的河图。河心的墨团里嵌着一颗白扣。'],
    ['Epicycle','天船仪','The Orrery', [['Orrery']], '跟着缺口转，留一步穿过合星','小小的天船停在你手里。它没有桨，只有几十双并列的鞋。'],
   ]},
];
const { PI,sin,cos,hypot }=Math;
const round=n=>Math.round(n*1e3)/1e3;
// Each survey has one landmark, two feeders, a closer, an optional treasury,
// and the outer court. Their causeways overlap differently once the tide drops.
const layout=[
 [[36,0],[68,-18],[68,18],[103,-16],[104,20],[137,-2]],
 [[36,0],[70,-18],[65,18],[107,0],[90,41],[141,13]],
 [[37,0],[71,-21],[69,17],[104,-17],[108,27],[139,3]],
 [[36,0],[66,-21],[70,16],[103,12],[99,-25],[134,-2]],
 [[36,0],[72,-17],[72,17],[108,-17],[108,17],[144,0]],
 [[37,0],[68,-23],[66,19],[96,-34],[102,4],[136,-20]],
];
const lanes=[
 [[0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[3,5],[4,5]],
 [[0,1],[0,2],[1,3],[2,3],[2,4],[3,4],[3,5],[4,5]],
 [[0,1],[0,2],[1,3],[1,2],[2,4],[2,3],[3,5],[4,5]],
 [[0,1],[0,2],[2,3],[1,4],[1,2],[3,4],[3,5],[4,5]],
 [[0,1],[0,2],[1,2],[1,3],[2,4],[3,4],[3,5],[4,5]],
 [[0,1],[0,2],[1,3],[2,4],[1,4],[3,4],[3,5],[4,5]],
];
const centre=[321,0];
export const islands={},crossings={}, names=[], creeks={}, keys={}, deltaWaves={}, bills={};
function ground(id,x,y,zh,en,book,slot,waves=[],rule='',story='',annex=null){
  const outer=slot>=6&&id!==last,quiet=outer&&slot===7||['lobby','mooring','till','paperhome'].includes(annex);
  const boss=slot===3||slot===5||outer&&slot===8||id===last||[foldRoom,huntRoom,exchangeRoom].includes(id)||['cinema','drift','debt','pair','nightlock'].includes(annex);
  const variant=book>=0?(book*5+slot*3)%7:0;
  const rx=id===last?bellPlan.rx:id===heart?15:outer?(boss?14.1:quiet?10.58:11.52):boss?15.2:[12.6,11.75,13.8,12.65,12.1,13.31,12.7][variant];
  const ry=id===last?bellPlan.ry:id===heart?14:outer?(boss?12.37:quiet?10.48:11.64):boss?13:[10.7,13.03,10.8,11.84,12.6,10.83,11.2][variant];
  const count=outer?[8,12,14,10,8,12][book]:book===4?8:book===1?12:8+variant%3*2;
  const start=outer?PI/count+variant*.047:book===4?PI/8:variant*.173;
  // Superellipse under the masonry; convex even around eccentric shrines.
  const prior=bend(id,Array.from({length:count},(_,j)=>{
    const a=start+2*j*PI/count,t=2/(book===1?2.48:book===4?3:1.9+.242*variant);
    const project=q=>Math.sign(q)*Math.abs(q)**t;
    return [round(rx*project(cos(a))),round(ry*project(sin(a)))];
  }));
  const draft=floorFor(id,rx,ry,count,start,round);
  const edge=id===driftId?deckBoundary:draft?mergeEdges(prior,draft):prior;
  // Keep the landing filters, the mid-line and the arena centre open.
  const posts=[[[6,-4],[-6,4]],[[5,5],[-5,5],[-6,-5]],[[7,0],[-6,-4]],
    [[7,-5],[-7,-5]],[[5,-5],[-5,5],[6,4]],[[7,4],[-7,-4]],[[-7,2],[7,2],[-5,-5]]];
  const props=(id===paperHomeRoom?paperCourtyard:id===potsRoom?potsProps:quiet||['Catch','Winder','Clappers','Firetrail'].includes(id)?[]:id===heart?[[-6.7,-6.7],[-6.7,6.7]]:
    (courts[id]?.props||posts[variant])).map(([u,v,r])=>[u,v,r||.811,'obelisk']);
  const node={id,x:round(x),y:round(y),zh,en,role:'submerged',tone:Math.max(0,book%4),
    book,slot,boss,variant,outer,quiet,annex,delta:true,design:courts[id]?.style,edge,props,spot:[0,0],jars:[],rule,story,key:'undertow'+id};
  islands[id]=node; names.push(id);creeks[id]=[];keys[node.key]=node;
  if(waves.length) {
    bills[node.key]=[id,waves[0],zh,rule];
    deltaWaves[node.key]=waves;
    if(id!==last) {
      const rematch='encore'+id;
      const memory=waves.slice().reverse().map(row=>row.slice().reverse());
      bills[rematch]=[id,memory[0],'追战 · '+zh,rule];deltaWaves[rematch]=memory;
    }
  }
  return node;
}
function road(A,B,width,offset=0,alias=null,gate=0,landings=[0,0]) {
  const a=islands[A],b=islands[B],dx=b.x-a.x,dy=b.y-a.y,l=hypot(dx,dy);
  const uv=[dx/l,dy/l],pt=(dist,k)=>[round(a.x+uv[0]*dist-uv[1]*k),round(a.y+uv[1]*dist+uv[0]*k)];
  // Centre lines extend a few metres onto land to avoid a hole at the seam.
  // The turning quay follows the old crossings at both banks but arcs out to
  // a load-bearing landing instead of dividing the approaches into planks.
  const turnQuay=(A==='Umbra'&&B==='Epicycle')||(A==='Epicycle'&&B==='Umbra');
  const bends=turnQuay?[pt(l*.32,-.57),pt(l*.44,-1.28),pt(l*.56,-1.25),pt(l*.69,-.55)]:Array.isArray(offset)?offset:[pt(l/2,offset)];
  const points=[pt(7.6,landings[0]),...bends,pt(l-7.6,landings[1])];
  const slug=alias||A+'To'+B;
  const kiln=kilnRun(slug,points,width),supply=teaKilnWay(slug,points,width),clock=clockBackWay(slug,points,width),lung=lungWay(slug,points,width);
  const ink=inkWay(slug,points,width);
  const silk=backstageWay(slug,points,width);
  const winter=winterWay(slug,points,width),machine=machineWay(slug,points,width),observatory=observatoryWay(slug,points,width)||netRise(slug,points,width);
  const nursery=nurseryWay(slug,points,width),silver=silverWay(slug,points,width),lantern=arcadeWay(slug,points,width),measure=measurePass(slug,points,width),reed=reedReturnWay(slug,points,width);
  const path=crossings[slug]={width,street:A,end:B,points,slug,...(gate?{gate}:{}),...(kiln?{kiln}:{}),...(ink?{ink}:{}),...(silk?{silk}:{}),...(winter?{winter}:{}),...(machine?{machine}:{}),...(observatory?{observatory}:{}),...(nursery?{nursery}:{}),...(silver?{silver}:{}),...(lantern?{lantern}:{}),...(measure?{measure}:{}),...(reed?{reed}:{}),...(supply?{supply}:{}),...(clock?{clock}:{}),...(lung?{lung}:{})};
  const bank=outerBank(slug,points,width);
  if(bank)path.bank=bank;
  creeks[A].push({to:B,path});creeks[B].push({to:A,path:{...path,points:points.slice().reverse()}});
}
ground(heart,...centre,'退潮台','The Sounding',-1,-1);
for(let b=0;b<books.length;b++){
  const angle=b*PI/3-PI/2;
  const {rows}=books[b],id=i=>rows[i][0];
  for(let i=0;i<rows.length;i++){
    const [name,zh,en,...rest]=rows[i],[u,v]=layout[b][i];
    ground(name,centre[0]+u*cos(angle)-v*sin(angle),centre[1]+u*sin(angle)+v*cos(angle),zh,en,b,i,...rest);
  }
  road(heart,id(0),5.83);
  for(const [i,j] of lanes[b])road(id(i),id(j),i+j===3?3.71:4.68,b===4?0:((i*5+j+b)%3-1)*2.17);
}
for(let b=0;b<books.length;b++){
  const n=(b+1)%books.length;
  road(books[b].rows[2][0],books[n].rows[1][0],3.74,(b%2?1:-1)*2.37);
}
// Rings are entered from either side. The quiet workshop gives a local
// advantage but is optional: a traveller may skip it or come back later.
for(const [b,run] of ribbons.entries()){
  for(const [i,[id,zh,en,x,y,waves,rule,story,note]] of run.rows.entries()){
    const obj=ground(id,centre[0]+x,y,zh,en,b,6+i,waves,rule,story);
    obj.note=note;
  }
  const [left,garden,court,right]=run.rows.map(row=>row[0]);
  road(run.from,left,4.416,b%2?1.69:-1.282);
  road(run.extra,b%3===1||b===2?left:garden,3.986,b%2?-1.283:1.362);
  road(left,garden,4.788,b%2?1:-1);
  road(garden,court,4.162,(b%3-1)*1.557);
  road(right,court,4.862,b%2?-1.391:1.389);
  road(right,run.to,4.243,b%2?.721:-1.767);
  road(left,right,b%2?3.448:4.124,b%2?-1.808:2.358);
  if(b===1||b===3||b===5)road(right,garden,3.716,b%3?2.322:-2.45);
}
export const gardenRoot=rootSpan(crossings[seedTerrace],crossings[rainTerrace]);
ground('ReelFoyer',478.22,-84.37,'回片廊','The Rewinding Landing',1,10,[],
  '从东侧绞柄放开封幕','门背后还夹着一张从未寄出的戏票。','lobby');
ground('LampCinema',468.13,-116.48,'丢帧戏院','The Missing Frame',1,11,[['Lampcutter']],
  '影子不挡路，缺口才是门','散场后，还留着一张无人认领的家书。','cinema');
road('Apron','ReelFoyer',4.04,-1.47);
road('ReelFoyer','LampCinema',4.13,.78,'UnrolledCinema',4);
road('Wings','Tint',4.67,[[373.53,-36.8],[376.28,-34.49],[380.67,-31.71]],'WingWashLane',4);
road('LampCinema','Cutcloud',3.821,3.88,'LetterReturn',8);
ground(mooringId,...mooringPos,'挂灯栈桥','Lamplighters’ Trestle',3,12,[],
  '从东边把泊船绳绞上来','三家窗子都亮着。有人压着灯结，等船头从水下冒出来。','mooring');
ground(driftId,...driftPos,deckName,'Night-Drift Dock',3,13,[['BackCityTurtle']],
  '踩向压低的一侧松缆；浪起时上屋顶','每间屋子的灯都装在碗里。顺水漂走时，看得见人在窗前。','drift');
road('Airlock',mooringId,4.316,-2.69);
road(mooringId,driftId,4.129,2.674,'DriftMooring',driftGates.rig,[0,-2.53]);
road(driftId,'Crystal',3.482,5.67,'RoofLanding',driftGates.lights);
road(driftId,'Simmer',3.691,axleBends,axleRim,driftGates.fast);
ground(counterEntry,...entryAt,'封灯票亭','The Hooded Ticket Booth',4,14,[],
  '趁街灯还没亮，在票窗盖一记早到章','纸上盖了一个空圈，明天才该写时辰。','till');
ground(counterRoom,...stallAt,'未开市','Before the Market Opens',4,15,[['DebtGuest']],
  '等撕开收据才会定方向，别三次都用同一招','第一声更还没敲，柜台上已经有三张昨夜的收据。','debt');
road('Firetrail',counterEntry,4.311,3.244);
road(counterEntry,counterRoom,3.944,-2.482,'EarlyMarket',foilGate.toll);
road(counterRoom,'LongWatch',3.411,[[168.9,59.7],[208.5,44.2]],'PaidLanternRoad',foilGate.reopened,[2.34,2.81]);
ground(doubleId,...doubleAt,'墨幕渡场','The Ink and Lantern Crossing',0,16,[doubles],
  '认出两人的换手。从留白穿过，或切断一半配合','一面旧白幕，两把剪刀各让半寸。有人把墨沿背面递了过来。','pair');
road('LampCinema',doubleId,4.411,3.116,'FoldedStageWalk',doubleGate,[1.89,-.32]);
ground(lockCourt,...lockAt,'夜闸值房','The Night Lock',3,17,[lockWatch],
  '砣先下，水后到；看盐白护石，或断开交班','下游还有人在等药。更夫要留水，测潮人要放人。旧账写着「照办」，无人肯先签。','nightlock');
road(lockHarbor,lockCourt,4.1,[[318.4,169.8],[336.8,160.82]],'WatchHandoffWalk');
ground(paperHomeRoom,...paperHomeAt,'藏名檐','Names Beneath the Eaves',0,18,[],
  '顺竹檐找那架木夹','把字交给谁，决定哪座板桥有人替你留灯。','paperhome');
road('Registry',paperHomeRoom,3.912,1.72,'ShadeRegistration',paperGates.reaching,[2.183,0]);
road(paperHomeRoom,'Dewfall',3.441,-2.057,'PaperGoesHome',paperGates.returning);
road(paperHomeRoom,'Aurora',3.667,1.603,'PaperInDawn',paperGates.keeping);
ground(foldRoom,181,129,'量夜回廊','Hall of the Night Rule',4,19,[[foldBoss]],
  '同一道划痕不能朝两个方向。认两扇门槛，再折回。','有人接班时改短了尺。老人把旧尺上的双划留在西门，把缺口留在东门，给赶夜路的人。','measure');
road('DebtStall',foldRoom,4.13,[[166.2,97.8],[164.62,102.2],[167.72,108.77],[174.5,114.47]],measureReturn,measureGate);
road('Bells',foldRoom,4.45,[[196.2,94.2],[194.7,107.2],[185.1,113.8]],'Rulewalk');
road('Pendula','Clappers',4.39,[[219.10,27.365],[220.72,24.15],[222.30,20.11]],clockBackchannel,clockBackGate,[-.73,1.5]);
ground(huntRoom,...huntAt,'伏芦堰','The Reed Weir',3,19,[[huntBoss]],
  '贴近新水痕逼他回身，或借留影引他去听；入芦后只看水。','他不守药，只守夜潮下的归渡。没握船桨的人要听脚步；熟悉的脚步他也会认错。','reedHunt');
road('Airlock',huntRoom,4.86,[[270.1,149.5],[265.9,154.14],[257.82,161.91],[254.19,168.64],[253.77,174.55]],reedReturn,reedHeadGate);
road(huntEntry,huntRoom,4.83,[[287.4,178.2],[277.2,181.1]],'ReedTowpath');
ground(exchangeRoom,...exchangeAt,'错星台','The Errant Chart',5,19,[[exchangeBoss]],
  '金星落脚，纸星遮眼。脚落才定斩向，见金缺口可弹。','三个槽，都是校星人一凿一凿留下的。早潮前，他往袖中藏了一叠星样的剪纸。','exchange');
road(exchangeEntry,exchangeRoom,4.71,[[190.5,-71.3],[184.5,-81.4]],'CalibrationWalk');
ground(last,bellPlan.x,bellPlan.y,'无名钟室','A Bell Without A Name',-1,7,[['Anchorite']],
  '每换一层，先辨墨、霜、星的缺口','掌钟人摘下脸上的碗。没有脸，也没有人在里面。只有你小时候的声音，问了一句：「还走不走？」');
// These are additional roads, not renamed regions. Their old-bank endpoints
// use the same floor support and can be walked in both directions.
road('Album','Eaves',3.4,9.16,'PaperBackWalk',1,[0,2.45]);
road('Landscape','Proof',3.66,-9.32,'DrownedReturn',2);
road(serviceEnd,serviceHome,3.81,[[247.18,35.33],[251.53,40.4],[253.49,45.17]],serviceSlug,serviceGate,[7.93,8.92]);
road('Float','Snowdrift',4.65,[[318.91,77.16],[325.56,80.64],[328.72,86.62],[332.70,91.98]],'BehindIceWeir',winterGate);
road('Sight','Arcade',3.31,-8.22,'UnlitConstellation',16);
road('GlassShed','Manyfaces',4.07,.012,silverRoad,silverGate);
road('Arcade','Mayfly',3.36,netBends,netWalk,netGate,[5.20,5.04]);
road(potsRoom,spillEnd,4.48,spillBends,spillSlug,spillGate);
// The same physical bell room after an ending: no duplicate atlas node, no
// extra seal. Its rematch replaces an encore of the original final boss.
export const reel='encore'+last;
deltaWaves[reel]=[['Pinhole'],['Reelrunner'],['Apparitor']];
bills[reel]=[last,deltaWaves[reel][0],'月照暗房','躲到旧影后面。走胶片上的缺口。'];
// A landing is measured along the actual last segment of each bridge.
// Offset a prop toward a free bank rather than spawning it on the centreline.
// The player, seekers, stage, journal and guide all use the same final point.
function dressBank(o){
  const posts=[];
  const free=(x,y,r)=>{
    if(posts.some(([a,b,t])=>hypot(x-a,y-b)<r+t+.781))return false;
    return !creeks[o.id].some(({path})=>{
      if(path.gate)return false;
      const [a,b]=path.points;
      const px=x+o.x,py=y+o.y;
      const dx=b[0]-a[0],dy=b[1]-a[1];
      const u=Math.max(-.26,Math.min(1,((px-a[0])*dx+(py-a[1])*dy)/(dx*dx+dy*dy)));
      return hypot(px-a[0]-u*dx,py-a[1]-u*dy)<r+1.124;
    });
  };
  for(const [x,y,r,name] of o.props) {
    let found=false;
    for(let j=0;j<32&&!found;j++){
      const z=(j%2?-1:1)*Math.ceil(j/2)*.116;
      const u=round(x*cos(z)-y*sin(z)),v=round(x*sin(z)+y*cos(z));
      if(free(u,v,r)){posts.push([u,v,r,name]);found=true;}
    }
    if(!found)throw Error('No berth '+o.id);
  }
  o.props=posts;
}
for(const id of names)dressBank(islands[id]);
export const spans=Object.values(crossings).map(v=>v.points);
export const isDelta=id=>typeof id==='string'&&Object.hasOwn(islands,id);
export const finished=(s,id)=>id===paperHomeRoom?!!s.tide.chronicle?.paperHome:id===mooringId?!!s.tide.arc?.driftRig:id===counterEntry?!!s.tide.arc?.marketOpen:
  islands[id]?.annex==='lobby'?!!s.tide.arc?.reelCurtain:
  islands[id]?.quiet?!!s.tide.arc?.workshops?.includes(id):!!s.tide.ledger[islands[id]?.key];
export const keepsake=(s,k)=>!!s.tide.arc?.workshops?.includes(ribbons[k]?.rows[1][0]);
export const emblems=s=>books.filter(q=>finished(s,q.rows[5][0]));
export const crossWays=s=>{
  const a=s.tide?.arc;
  if(!a)return 0;
  const proof=finished(s,'Proof');
  return (a.fanImprint&&proof&&finished(s,'Album')?1:0)|(a.inkFerry&&proof?2:0)|
    (a.reelCurtain&&finished(s,'Apron')?4:0)|(a.reelStory==='restore'&&finished(s,'LampCinema')?8:0)|
    (a.openedBanks?.includes('Sight')&&finished(s,'Sight')&&finished(s,'Moonpool')?16:0)|
    (a.driftRig&&finished(s,'Keelbone')?driftGates.rig:0)|
    (a.driftResult==='lights'&&finished(s,driftId)?driftGates.lights:0)|
    (a.driftResult==='fast'&&finished(s,driftId)?driftGates.fast:0)|
    (a.marketOpen&&finished(s,'Firetrail')?foilGate.toll:0)|
    (fairDoors(s)?freightGate:0)|
    (shadowRaised(s)?shadowWingGate:0)|
    (rootReady(s)?rootGate:0)|
    (a.marketReceipt&&finished(s,counterRoom)?foilGate.reopened:0)|
    (finished(s,'LampCinema')&&finished(s,'Landscape')?doubleGate:0)|
    (s.tide.chronicle?.paperInvite&&finished(s,'Registry')?paperGates.reaching:0)|
    (s.tide.chronicle?.paperHome==='return'?paperGates.returning:0)|
    (s.tide.chronicle?.paperHome==='archive'?paperGates.keeping:0)|(allowDraft(s)?kilnDraftGate:0)|
    (finished(s,'Moraine')&&winterOpen(s)?winterGate:0)|
    (finished(s,serviceEnd)&&serviceOpen(s)?serviceGate:0)|(spillReady(s)?spillGate:0)|(netOpen(s)?netGate:0)|(silverReady(s)?silverGate:0)|(measureReady(s)?measureGate:0)|(reedGateReady(s)?reedHeadGate:0)|(clockBackReady(s)?clockBackGate:0);
};
export const roadAllowed=(s,way)=>!way.gate||!!(s&&crossWays(s)&way.gate);
export const cache=(s,b)=>s.tide.arc?.secrets.includes(books[b]?.id);
export function keyhole(s,id) {
  if(id===last)return emblems(s).length>=4?'':'集齐四枚河印';
  if(!isDelta(id)||id===heart)return '';
  if(id==='ReelFoyer')return finished(s,'Apron')?'':'先从卸幕廊拿到旧戏票';
  if(id==='LampCinema')return crossWays(s)&4?'':'先在回片廊放开封幕';
  if(id===mooringId)return finished(s,'Keelbone')?'':'先扫清鲸骨滩，找回挂灯绳';
  if(id===driftId)return crossWays(s)&driftGates.rig?'':'先在挂灯栈桥绞起泊绳';
  if(id===counterEntry)return finished(s,'Firetrail')?'':'先过逐火巷，取值更纸';
  if(id===counterRoom)return crossWays(s)&foilGate.toll?'':'先在票窗盖早到章';
  if(id===doubleId)return crossWays(s)&doubleGate?'':'分别过无边卷与丢帧戏院，再走上墨幕渡场';
  if(id===lockCourt)return '';
  if(id==='Registry'&&springLetter(s))return '';
  if(id===paperHomeRoom)return crossWays(s)&paperGates.reaching?'':'从断印台西侧带一页纸来';
  const {book,slot}=islands[id],nodes=books[book].rows,done=i=>finished(s,nodes[i][0]);
  if(islands[id].outer){
    const [a,,,b]=ribbons[book].rows;
    return slot===8&&!finished(s,a[0])&&!finished(s,b[0])?'先过'+a[1]+'或'+b[1]:'';
  }
  if(slot===5&&!done(3))return '先取'+nodes[3][1]+'的钥';
  if(slot===3&&!(done(1)||done(2)))return '先清'+nodes[1][1]+'或'+nodes[2][1];
  return '';
}
export function hintTarget(s){
  if(s.id===last)return last;
  if(s.pin&&isDelta(s.pin))return s.pin;
  const here=islands[s.id];
  if(!here)return heart;
  if (s.id!==heart&&!finished(s,s.id)&&!keyhole(s,s.id))return s.id;
  if(here.id===paperHomeRoom)return finished(s,here.id)?(s.tide.chronicle.paperHome==='return'?'Dewfall':'Aurora'):'Registry';
  if(here.outer){
    const run=ribbons[here.book];
    const candidates=[0,3,1,2].map(i=>run.rows[i][0]).filter(id=>!finished(s,id));
    if(candidates.length)return candidates.find(id=>creeks[here.id].some(q=>q.to===id)&&!keyhole(s,id))||candidates[0];
    return run.to;
  }
  const ward=books[here.book],n=i=>ward?.rows[i][0];
  if(ward&&!finished(s,n(5))){
    if(!finished(s,n(1))&&!finished(s,n(2)))return n(1);
    return finished(s,n(3))?n(5):n(3);
  }
  if (s.id!==heart)return heart;
  return emblems(s).length>=4?heart:books.find(q=>!finished(s,q.rows[5][0])).rows[0][0];
}
// Both walking and surveying traverse the same directional bridge list. A
// closed survey is only a way to describe a blocked mouth, never floor support.
function channelSearch(from,to,open){
  if(from===to||!isDelta(from)||!isDelta(to))return [];
  const todo=[[from,[]]],closed=new Set([from]);
  for(const [p,line] of todo){
    for(const {to:next,path} of creeks[p])if(!closed.has(next)&&open(path)){
      const v=[...line,{to:next,path}];
      if(next===to)return v;
      closed.add(next);todo.push([next,v]);
    }
  }
  return [];
}
export function routeTo(from,to,s=null){
  const mask=s?crossWays(s):0;
  return channelSearch(from,to,path=>!path.gate||!!(mask&path.gate));
}
export function closedMouth(from,to,s){
  const line=channelSearch(from,to,()=>true);
  const i=line.findIndex(q=>!roadAllowed(s,q.path));
  if(i<0)return null;
  return {from:i?line[i-1].to:from,to:line[i].to,path:line[i].path};
}
