import {areas,local,pointOn,pi,clamp,copy} from './world.js';

// Camera keys are [local x, local south, eye line, horizontal metres, elevation, azimuth].
// Every shot is staged in the same physical world used by the combat simulation.
const shot=(site,from,to,seconds,zh,en)=>({site,from,to,seconds,zh,en});
const tower=(...args)=>shot('Tower',...args);
const kitchen=(...args)=>shot('Kitchen',...args);
const dawn=[-.22,-7.08,2.93,7.97,.231,-.247];
const stove=[.92,-5.31,1.595,10.172,.374,-.127];
const tables=[1.975,-4.471,1.698,6.953,.278,.133];
const start=[.82,-2.214,1.131,16.746,.642,.054];

export const films={
  first:[
    tower([3.76,-1.04,3.99,19.746,.383,.487],dawn,4.46,
      '地下城没有日出。每天早晨，瓷钟替我们敲亮天。','There is no sunrise below. Each morning the porcelain bell strikes the day alight.'),
    shot('Atrium',[-5.2,.32,1.13,29.173,.612,-.486],[.27,-.12,.973,12.369,.457,.17],4.073,
      '昨天它没响。于是，我们又过了一遍昨天。','Yesterday it fell silent. So we lived yesterday twice.'),
    kitchen(stove,start,4.31,
      '第三次醒来，桌上多了一碗汤。你的影子先坐下了。','On the third waking there was a second bowl. Your shadow had sat down first.'),
  ],
  meal:[
    kitchen([-.16,-5.285,1.858,11.096,.303,-.234],tables,3.29,
      '掌柜　「你每回都坐这儿。它倒是头一回肯吃。」','Keeper    “You always sit here. First time your shadow has eaten.”'),
    kitchen([2.46,-4.38,1.378,6.437,.27,.272],[1.67,-4.594,1.43,7.51,.353,-.146],3.67,
      '掌柜　「借你一根线。出去以后，别把它弄丢了。」','Keeper    “Here’s a thread. Don’t lose each other out there.”'),
  ],
  leaving:[
    shot('Garden',[-7.4,-3.7,2.18,14.618,.365,.281],[1.533,.521,1.424,22.973,.667,-.189],3.73,
      '风把话送远，水把话记住，火把话刻进瓷里。','Wind carries a wish. Water remembers it. Fire writes it in porcelain.'),
    shot('Rain',[-3.33,-5.61,1.455,17.992,.272,-.327],[.12,-1.012,1.813,13.711,.709,.114],3.04,
      '昨天，三个街区的声音全断了。','Yesterday the voices of all three wards were cut off.'),
    shot('Works',[4.04,-5.94,2.62,13.264,.416,.413],[-1.5,-5.62,1.678,18.46,.38,-.214],3.237,
      '接回任意两声，钟楼就会开门。第三声留给你决定。','Restore any two and the belfry opens. The last voice is yours to decide.'),
  ],
  Crane:[
    shot('Garden',[2.437,-2.441,2.831,16.972,.724,-.471],[1.433,-1.811,1.918,8.077,.297,.661],3.748,
      '纸鹤一翅翻开了所有的信。它把最后一个结，藏在身后。','The crane unfolds every letter. One last knot glints behind its tail.'),
  ],
  Carp:[
    shot('Rain',[-2.494,-2.172,1.388,14.27,.656,.466],[.176,-3.663,1.591,7.791,.362,-.763],3.656,
      '瓷鲤在空中游动。它的鳞，映着两盏水灯。','A carp swims in air. Two lamps shine in the glaze of its scales.'),
  ],
  Kiln:[
    shot('Works',[-1.981,-.312,2.146,16.676,.781,-.387],[0,-2.51,1.598,8.945,.29,.183],3.733,
      '炉公一步一步走下来。旧炉盘受不住它的分量。','The stoker descends. The old brass vents buckle beneath its weight.'),
  ],
  Garden:[
    shot('Garden',[-5.26,1.512,1.868,8.873,.357,-.498],[1.13,-.67,3.416,20.185,.448,.277],4.097,
      '「明早，给我留个靠窗的位子。」风里飘出你的声音。','“Save me a window seat tomorrow.” Your own voice drifts by.'),
  ],
  Rain:[
    shot('Rain',[1.305,.117,.991,8.086,.421,.348],[.2,-6.564,2.841,12.716,.423,-.181],4.063,
      '雨轮倒转。水面映出两个人，一前一后，穿着同一件红斗篷。','The mill turns backwards. Two reflections wear the same red cloak.'),
  ],
  Works:[
    shot('Works',[-4.865,-7.47,2.163,9.233,.279,-.401],[2.37,-5.414,1.564,15.991,.487,.274],4.059,
      '匣里有两只碗。底下刻着同一个名字，烧制的日期相差一天。','Two bowls bear the same name. Their firing dates are one day apart.'),
  ],
  sundial:[
    shot('Atrium',[.765,.743,1.142,8.27,.224,-.704],[-.071,-.658,1.133,10.716,.86,.187],3.155,
      '铜环里封着一段清晨。把影子投过去，试试它听不听话。','A morning is sealed in the brass rings. Cast your shadow through them.'),
  ],
  ticket:[
    shot('Quay',[6.932,.731,1.15,16.23,.585,.331],[16.632,.622,1.89,10.918,.319,.833],3.39,
      '船票的背面有人写着「别丢下另一个我」。','The back of the ticket reads “Don’t leave the other me behind.”'),
  ],
  boat:[
    shot('Boat',[-.18,.773,1.923,11.846,.293,1.145],[.31,.366,1.071,21.313,.683,.684],4.147,
      '旧渡船沿着昨天的水路，绕到了钟楼背面。','The ferry follows yesterday’s current to the south stair of the belfry.'),
  ],
  arrival:[
    tower([2.43,-7.61,2.13,10.14,.268,-.475],dawn,3.26,
      '第三幕　·　守钟人没有眼睑。它记得你划下的每一道线。','Act III    The keeper never blinks. It remembers every line you cut.'),
    tower([-.97,-2.71,1.953,8.84,.186,.531],[.35,-1,1.41,18.731,.594,-.235],3.671,
      '「门开了，你们两个，谁愿意留在昨天？」','“The gate is open. Which one of you will stay in yesterday?”'),
  ],
  split:[
    tower([.113,-1.411,1.611,11.083,.381,-.311],[0,.13,1.21,18.74,.843,.201],4.057,
      '两根线缝住了钟舌。另一端，系着你的影子。','Two threads hold the tongue of the bell. Both are tied to your shadow.'),
  ],
  ring:[
    tower([0,-.083,1.382,22.487,.819,.187],[.122,-7.328,2.319,9.173,.241,.003],3.572,
      '钟终于响了。先走进明天的，是那道没有脚步声的影子。','The bell rings. The first to step into tomorrow makes no sound.'),
    kitchen(tables,stove,3.056,
      '汤铺，第四个清晨。门上第一次挂出了「满座」。','At the fourth dawn the keeper hangs out a new sign. “All seats taken.”'),
  ],
  return:[
    kitchen([.6,1.385,1.172,19.67,.608,.242],tables,2.751,
      '掌柜　「你来得正好。有人替你占着座呢。」','Keeper    “Just in time. Someone saved you a seat.”'),
  ],
  ending:[
    kitchen([-.81,-3.62,1.231,10.023,.296,-.377],tables,4.147,
      '你掏出铜钱。掌柜把它推回来。「昨天的你，已经付过了。」','You reach for a coin. “Keep it,” says the keeper. “Yesterday’s you already paid.”'),
    kitchen(tables,[2.127,-4.44,1.71,5.846,.31,-.271],3.796,
      '第二只碗还冒着热气。窗外，有一个街区静悄悄的。','The second bowl is still warm. Outside, one ward is silent.'),
  ],
  whole:[
    kitchen([-.81,-3.62,1.231,10.023,.296,-.377],tables,4.147,
      '你掏出铜钱。掌柜把它推回来。「昨天的你，已经付过了。」','You reach for a coin. “Keep it,” says the keeper. “Yesterday’s you already paid.”'),
    kitchen(tables,[2.125,-4.43,1.53,6.71,.311,-.271],4.172,
      '窗外，三声交叠。对面那人拿起筷子说，「今天换我请。」','Three voices mingle. Across the counter someone lifts their chopsticks. “Today is on me.”'),
  ],
};
export const chapterOf={first:1,meal:1,leaving:2,arrival:3,ring:4,return:4,ending:4,whole:4};
export const easing=x=>x*x*(3-2*x);
export function boatPoint(f,reduced=false){
  const u=f?.key==='boat'?(reduced?.5:easing(clamp(f.t/films.boat[0].seconds,0,1))):0;
  const p=pointOn({x:17.92,y:30.62},{x:38,y:12.565},u);
  p.x+=Math.sin(u*pi)*4.641;
  return {...p,u};
}
export function frame(s,reduced=false){
  const f=s.film;
  if(!f)return null;
  const group=films[f.key],shot=group[f.i];
  const u=clamp(f.t/shot.seconds,0,1);
  const prop=shot.from.map((v,j)=>v+(shot.to[j]-v)*(reduced?.574:easing(u)));
  const origin=shot.site==='Boat'?boatPoint(f,reduced):areas[shot.site];
  const [x,z,y,w,phi,theta]=prop;
  return {key:f.key,shot,u,i:f.i,chapter:chapterOf[f.key],count:group.length,
    veil:reduced?0:clamp(1-Math.min(f.t,shot.seconds-f.t)/.265,0,1),
    camera:{x:origin.x+x,z:origin.y+z,y,w,phi,theta}};
}
