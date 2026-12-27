// Each line is a hand-authored silhouette, mass, turning speed, reach plan
// and chapter. The spatial verbs live with the bestiary, not in drop data.
import {mob,boss,arc,lunge,blast,fan} from './scorebook.js';
import {farCast,farMoves,request} from './rimcast.js';
export const lowerCast={
  Rulekeeper:boss('回廊掌尺','量不到的夜',1280,180,1.04,3.95,5.7,1.28,4,'foldRule','两扇对尺'),
  SiltWarden:boss('伏芦守汊人','把夜潮认进脚底',1390,193,.99,4.56,6.04,1.32,3,'reedPunt','洗去脚痕'),
  StarSurveyor:boss('校星人','辨出放错的星',1480,197,1.05,4.44,6.9,1.36,5,'brassFork','实星错位'),
  ...farCast,
  Pinhole:mob('见光兔',318,87,.531,5.47,8.2,1.46,0,6,'shutter',{ranged:true}),
  Reelrunner:mob('片盘蜈',469,107,.792,4.641,6.242,1.29,0,6,'celluloid'),
  Apparitor:boss('留影师','负昼之人',2516,227,1.214,4.879,6.453,1.517,6,'bellows','二次曝光',{reward:0}),
  MountBinder:mob('装裱匠',203,80,.647,3.78,5.112,1.39,9,0,'paperwright'),
  ShadeTailor:mob('缝影娘',222,77,.61,4.83,7.13,1.418,9,1,'stitch'),
  Lampcutter:boss('剪灯师','没人离场，灯却灭了',2297,230,1.174,4.652,7.31,1.535,1,'clipper','失帧'),
  BackCityTurtle:boss('背城龟','三间灯房，也不能掉一间',2450,265,1.828,3.21,4.87,1.139,3,'drifter','浮屋露脊'),
  GateWeight:boss('提闸更夫','砣声 · 担水不过更',1584,222,1.29,3.644,5.33,1.48,3,'gateweight','放开制动'),
  TideGaugeKeeper:boss('巡埠测潮人','浮尺 · 没有人在夜里签名',1462,196,1.06,5.3,7.68,1.487,3,'gaugewalker','反拨水线'),
  DebtGuest:boss('赊时客','都说改日，哪一日是改日',2540,241,1.256,4.315,6.77,1.423,4,'creditor','撕去旧账'),
  Tadpole:mob('游墨',114,45,.473,5.87,9.137,1.27,4,0,'swim'),
  Kite:mob('纸鸢',151,57,.556,4.61,8.2,1.23,6,0,'glide',{fly:true,ranged:true}),
  Stamp:mob('朱印童',235,87,.644,2.46,5.27,1.43,8,0,'stamp',{sentry:true,ranged:true}),
  Inkstone:mob('抱砚龟',336,114,.823,3.41,4.03,1.42,10,0,'backplate',{armor:true}),
  NailSeal:boss('朱批使','凡过此门，须留一字',1380,166,1.141,3.773,5.891,1.426,0,'wrath','双印覆判',{armor:true}),
  Shanshui:boss('水墨大师','一笔不渡',2056,213,1.139,4.26,6.611,1.542,0,'brush','一纸千山'),
  Stilt:mob('高跷鬼',205,62,.53,6.237,4.11,1.329,6,1,'stride'),
  Tassel:mob('长穗灯',167,61,.531,4.115,6.47,1.237,6,1,'lantern',{fly:true,ranged:true}),
  Drifter:mob('走影童',186,58,.517,5.011,8.6,1.238,7,1,'shade'),
  Dancer:mob('双面扇',254,84,.664,4.781,6.14,1.37,8,1,'fan',{armor:true}),
  ShadowCourt:boss('判影官','台上只准有一人',1486,168,1.159,4.032,5.152,1.459,1,'judge','反照'),
  Strings:boss('千丝主','掌上百偶',1901,186,1.187,4.12,6.19,1.388,1,'marionette','断幕'),
  Shard:mob('碎釉虫',103,39,.493,5.271,8.612,1.211,5,2,'brittle'),
  Bellow:mob('炉风囊',196,64,.651,3.12,5.715,1.379,7,2,'puff',{ranged:true}),
  Brick:mob('窑门卫',359,120,.84,3.23,3.691,1.439,10,2,'mason',{armor:true}),
  Wheel:mob('疯陶车',229,81,.66,6.011,4.061,1.373,8,2,'wheel'),
  KilnOx:boss('负火青牛','过炉不回头',1633,228,1.357,5.121,3.771,1.538,2,'ox','贯窑',{armor:true}),
  Glazier:boss('金缮婆','以火缝天',2109,217,1.194,3.561,5.484,1.459,2,'potter','流火重烧'),
  Otter:mob('白水獭',153,49,.461,6.678,7.557,1.291,5,3,'otter'),
  Icicle:mob('悬冰鸟',148,59,.557,3.871,5.473,1.296,7,3,'frostwing',{fly:true,ranged:true}),
  Musk:mob('冰角麝',322,99,.76,4.196,3.48,1.327,9,3,'musk'),
  Fox:mob('履霜狐',216,69,.574,5.395,9.791,1.351,7,3,'fox'),
  WhiteWolf:boss('曳星白狼','衔绳渡雪',1593,185,1.173,5.261,5.589,1.463,3,'wolf','群迹'),
  SnowBride:boss('冰娘','把冬天织成鱼网',2044,212,1.219,3.71,5.56,1.46,3,'bride','埋灯雪'),
  Cog:mob('小啮轮',147,51,.548,6.316,8.73,1.31,5,4,'saw'),
  Spring:mob('铜簧雀',193,61,.577,5.141,6.31,1.35,6,4,'windup'),
  Magnet:mob('司南螺',237,86,.687,2.91,4.48,1.44,9,4,'magnet',{ranged:true,armor:true}),
  Pendulum:mob('摇摆人',267,91,.644,3.617,3.776,1.421,9,4,'pendulum'),
  GearRook:boss('走城车','无斜路可循',1711,216,1.27,4.221,4.417,1.421,4,'tower','纵横换轨',{armor:true}),
  Carillon:boss('十二音师','缺掉的一刻',2188,232,1.184,4.111,6.222,1.427,4,'chimes','十三簧'),
  Comet:mob('赤尾星',151,48,.478,6.913,7.654,1.213,5,5,'comet',{fly:true}),
  Lune:mob('月牙妖',204,81,.589,4.268,6.148,1.357,8,5,'moon',{ranged:true}),
  Lens:mob('窥星镜',193,64,.616,3.871,4.171,1.39,7,5,'glass',{ranged:true,fly:true}),
  Prism:mob('裂光棱',258,87,.708,3.66,5.792,1.382,9,5,'prism',{sentry:true,ranged:true}),
  Eclipse:boss('蚀月人','不肯落山',1620,201,1.184,4.71,6.246,1.49,5,'crescent','半轮反面'),
  Orrery:boss('巡天使','众星泊岸',2190,227,1.216,3.971,5.4,1.445,5,'armillary','群星坠海'),
  Anchorite:boss('掌钟人','河心的第七个孩子',2891,264,1.278,4.261,6.481,1.493,6,'relic','河声倒流'),
};
export const lowerMoves={
  ruleShoulder:arc('折尺横敲',.84,.91,4.8,1.16,18,{lock:.49,slide:.66}),
  gateSurvey:lunge('贴地通尺',1.12,1.13,12.6,.63,23,{release:.31,lock:.73,red:true}),
  doubleGauge:arc('回尺两寸',.62,.94,5.15,1.79,21,{lock:.32,slide:1.09}),
  poleCut:arc('撑篙拨汊',.78,.89,4.21,1.33,19,{lock:.44,slide:.81}),
  pocketSlide:lunge('斜篙划水',.99,1.09,10.44,.739,24,{release:.34,lock:.63,red:true}),
  compassHook:arc('掰星钩',.77,.83,4.69,1.19,20,{lock:.38,slide:.81}),
  tallyTrace:lunge('描斜轨',1.047,1.14,10.52,.71,22,{release:.31,lock:.63,red:true}),
  rabbitPrint:fan('针孔',2.15,.529,2,1.427,8.711,9,{lock:1.481}),
  rabbitFold:lunge('叠耳',.717,.746,6.147,.688,13,{release:.321,lock:.391}),
  feedRoll:fan('上片',2.573,.618,3,.874,7.857,11,{lock:.521}),
  scissorLeg:arc('咬边',.534,.313,3.953,1.298,15),
  crawlRoll:lunge('倒片',.914,.556,11.741,.876,16,{red:true,release:.531}),
  magnesium:fan('三点镁光',.847,.512,3,.718,11.371,16,{lock:.427}),
  wetPlate:arc('定影',.742,.456,4.183,2.381,21,{lock:.378}),
  longCape:lunge('退幕',1.031,.717,12.776,1.253,25,{lock:.539,release:.437,red:true}),
  withering:arc('红灯',.562,.632,3.881,1.731,20,{lock:.274}),
  ...farMoves,
  bindRoll:arc('紧纸',.792,.418,3.72,1.686,15,{slide:.69,lock:.39}),
  bindBridge:lunge('卸卷',.966,.631,7.282,.892,18,{red:true,lock:.578,release:.423}),
  sewShadow:arc('缝影',.851,.367,3.694,1.259,16,{lock:.507}),
  unthread:lunge('倒针',.977,.917,8.23,.622,17,{lock:.546,release:.375,red:true}),
  snipCorner:arc('裁角',.872,.521,4.89,1.736,21,{lock:.543,slide:.67}),
  floatStamp:blast('压舷',1.017,.44,3.98,22,{red:true}),
  bowPush:lunge('踏潮',.91,.55,5.89,1.17,23,{lock:.54,slide:1.17}),
  copperTurn:arc('铜舵回抡',.727,.499,5.71,1.878,23,{lock:.493,slide:.311}),
  redSeal:arc('落红印',.821,.573,4.78,1.68,22,{lock:.47,slide:.819}),
  rushTill:lunge('扑柜',.913,.524,6.97,1.134,24,{lock:.635,slide:1.03}),
  lockShoulder:arc('靠砣',.904,.541,4.767,1.611,22,{lock:.58,slide:.791}),
  lowPendulum:blast('沉杠',1.191,.741,4.13,24,{red:true,lock:.71}),
  driftMeasure:lunge('量浅',.821,.646,7.988,.817,20,{lock:.462,release:.421,slide:.81}),
  pivotFloat:arc('泊尺钩',.677,.391,4.377,1.442,19,{lock:.493,slide:.598}),
  tallySeal:fan('拨算盘',1.029,.62,3,.495,7.31,18,{lock:.734}),
  lanternRun:lunge('移灯',1.032,.739,9.844,.877,24,{lock:.699,release:.57,red:true}),
  emptyShot:fan('空镜',1.168,.724,4,.641,7.132,13,{lock:.821}),
  dip:lunge('点墨',.661,.81,5.96,.512,11),
  flipInk:arc('甩尾',.56,.66,2.78,1.71,9,{slide:.42}),
  reedFall:fan('落简',.941,.823,3,.291,8.564,9),
  paperDive:lunge('穿页',.863,1.18,9.691,.617,14,{red:true,lock:.438}),
  pressMark:blast('落款',1.14,.712,1.871,14,{target:true,lock:.756}),
  inkGuard:arc('翻砚',.996,.759,3.73,1.682,17,{slide:.711}),
  grind:lunge('磨墨',1.124,1.291,7.456,.938,19,{red:true,lock:.639,release:.517}),
  readDocket:arc('驳回',.786,.415,4.71,1.493,19,{slide:.568,next:'redDocket'}),
  redDocket:arc('重审',.638,.993,5.192,1.776,22,{red:true,lock:.372}),
  edict:blast('敕令',1.39,.752,2.421,19,{target:true,lock:.889}),
  stampRush:lunge('呈案',.992,.832,9.677,1.162,18),
  strokeHook:arc('藏锋',.826,.334,5.68,1.464,19,{slide:.511,next:'brushUp'}),
  brushUp:arc('飞白',.584,.826,5.974,1.758,21,{slide:.627}),
  flyingInk:fan('泼墨',1.023,.643,7,.259,8.473,14),
  brushDive:lunge('悬针',.879,.991,12.774,.916,24,{red:true,lock:.524,release:.477}),
  brushWash:blast('截水',1.249,1.066,4.166,21,{lock:.613}),
  highStep:lunge('高步',.789,.517,8.716,.714,14,{release:.46}),
  highToe:arc('踩街',.746,.627,3.775,1.018,16,{slide:.482}),
  longSilk:fan('提灯',1.162,.792,2,.299,8.318,12),
  fadeSlip:lunge('抢镜',.714,.744,6.218,.62,12),
  followMe:arc('借脸',.61,.691,2.97,1.643,13,{slide:.437}),
  splitFan:arc('开屏',.831,.634,3.917,1.906,14),
  foldFan:arc('收扇',.682,.842,3.294,.773,17,{red:true,slide:1.184}),
  shadowGavel:arc('判词',.978,1.099,5.694,2.03,22,{red:true}),
  verdict:lunge('升堂',.786,.711,10.714,1.223,21,{release:.383}),
  chiaroscuro:fan('提讯',.971,.672,4,.341,9.13,15),
  puppetCut:arc('回丝',.78,.593,5.35,1.772,19,{slide:.749}),
  puppetRing:blast('线团',1.214,.881,4.61,22),
  puppetBow:arc('拜台',1.163,.895,5.67,1.367,21,{red:true,slide:.843,lock:.635}),
  silkRain:fan('牵星',1.26,.894,5,.321,7.617,13),
  silkTwist:lunge('换偶',.891,.696,10.58,.972,19),
  shardSkip:lunge('跳盏',.717,.578,6.893,.579,12,{lock:.46,release:.373}),
  shardTip:arc('敲瓷',.517,.54,2.74,1.188,11,{slide:.647}),
  shardDrop:blast('裂盏',1.123,1.281,2.263,16),
  gustAsh:fan('扬灰',.942,1.062,5,.237,7.28,9),
  clayRock:lunge('起墙',1.053,1.331,8.247,.864,19,{red:true,lock:.561}),
  clayPalm:arc('夯泥',.882,.663,3.38,1.244,15,{slide:.641}),
  throwPot:lunge('飞车',.824,.848,10.18,.871,13,{release:.419}),
  potTurn:arc('转坯',.65,.799,3.225,2.681,15),
  oxrun:lunge('过窑',1.673,.863,14.45,1.372,23,{red:true,lock:.636,release:.638}),
  oxHorns:arc('举火',.811,.655,4.91,1.205,22,{slide:.667}),
  oxRear:blast('蹬地',1.113,.797,4.137,20),
  glazeSpill:fan('挂釉',1.084,.748,6,.315,8.024,13),
  glazeRepair:arc('接缝',.867,.66,4.97,1.61,20,{slide:.878}),
  glazeBlast:blast('塌炉',1.481,1.117,3.391,26,{target:true,lock:1.079}),
  glazeShunt:lunge('抽薪',.819,.799,8.912,.976,18),
  slideOtter:lunge('潜泳',.759,.831,6.671,.559,11,{release:.316}),
  biteOtter:arc('攀冰',.569,.591,2.81,1.132,12),
  frostBeak:fan('吹雪',1.11,.674,3,.271,7.713,11),
  muskRam:lunge('撬冰',1.02,1.047,9.45,.84,19,{lock:.59,red:true}),
  muskHook:arc('掘霜',.791,.683,3.837,1.376,16),
  foxStep:lunge('踏印',.739,.683,7.582,.629,15),
  foxFeint:arc('卷尾',.723,.821,3.16,2.226,14,{red:true}),
  wolfOne:lunge('叼月',.82,.27,10.181,1.109,18,{next:'wolfTwo',release:.411}),
  wolfTwo:lunge('衔人',.707,.982,7.723,.984,21,{red:true,lock:.408}),
  wolfClaws:arc('足痕',.71,.589,4.463,1.217,17,{slide:1.104}),
  wolfHowl:blast('长嗥',1.12,1.029,4.292,22),
  snowNet:fan('撒网',1.219,.771,6,.286,8.147,13),
  snowLace:arc('霜结',.859,.735,5.524,1.607,19),
  snowfall:blast('白夜',1.327,1.114,3.006,22,{target:true,lock:.921}),
  snowSlip:lunge('碎步',.761,.791,9.453,.936,18),
  sawBite:arc('啮轮',.57,.611,2.711,1.13,12,{slide:.479}),
  sawRide:lunge('滑齿',.661,.832,7.55,.622,13),
  springLoad:lunge('起跳',.94,.23,6.32,.677,13,{next:'springBack'}),
  springBack:lunge('二弹',.612,.937,5.183,.561,14,{red:true,lock:.381}),
  coilWave:fan('引砂',1.181,.85,3,.222,7.618,11),
  coilPull:burstPull(),
  pendLeft:arc('左刻',.861,.23,4.771,1.47,14,{next:'pendRight'}),
  pendRight:arc('右刻',.73,.981,4.371,1.451,19,{red:true}),
  turretShot:fan('出城',.997,.753,3,.181,11.129,14),
  turretHit:arc('封角',.853,.842,5.157,1.177,23),
  turretMarch:lunge('横车',1.036,1.113,11.643,1.143,23,{red:true,release:.538,lock:.678}),
  tuneHarp:arc('试音',.834,.547,4.83,1.617,18,{slide:.569}),
  tuneStrike:blast('落簧',1.184,.884,3.907,22),
  tuneFall:fan('颤音',.948,.86,5,.334,8.813,13),
  tuneSeat:fan('一程簧',.948,.86,0,0,0,13),
  tuneChase:lunge('强拍',.739,.742,10.824,.994,19),
  cometStreak:lunge('拖芒',.913,.722,9.43,.537,13,{release:.284}),
  flareFall:blast('陨火',1.003,.933,2.422,15),
  silverEdge:fan('掷月',.974,.731,1,.089,8.643,13,{back:true}),
  silverSlice:arc('缺口',.647,.831,3.853,1.584,15),
  glassLine:fan('凝光',1.175,.714,1,.074,12.023,14),
  scatterLight:fan('折射',1.344,.771,4,.227,8.91,12),
  cornerMoon:arc('食相',.897,.721,5.273,2.026,21),
  lunarRush:lunge('食既',.933,1.141,11.574,1.072,25,{red:true,lock:.533}),
  lunarBlast:blast('生光',1.116,.798,4.271,21),
  skyDust:fan('星沙',1.112,.83,7,.284,8.014,13),
  skyFall:blast('落宿',1.457,.874,2.611,22,{target:true,lock:1.13}),
  skyChord:arc('天轴',.781,.783,5.31,1.758,21,{slide:.803}),
  skyPath:lunge('过天河',.971,.871,10.292,1.067,19),
  finalCall:arc('问名',.81,.173,5.322,1.729,21,{slide:.581,next:'finalReply'}),
  finalReply:arc('抵名',.576,.856,5.628,1.629,23,{slide:.667}),
  finalBell:blast('失声',1.131,1.017,4.082,24),
  finalSky:fan('摆渡',1.181,.839,6,.261,9.218,14),
  finalPass:lunge('抹去',.871,.826,12.662,1.193,26,{red:true,lock:.46,release:.492}),
};
function burstPull(){return blast('合极',1.152,.973,3.113,16,{lock:.647});}

// Approach is chosen once a frame, launch direction freezes during the tell.
// Follow-up attacks retain their own timing and independent guard windows.
export function call(e,d){
  const n=e.cycle,k=e.phase>1,h=e.hp/e.maxHp;
  switch(e.model){
    case 'Rulekeeper':return d>5.4||n%4===2?'gateSurvey':k&&n%3===1?'doubleGauge':'ruleShoulder';
    case 'SiltWarden':return d>4.84||k&&n%3===2?'pocketSlide':'poleCut';
    case 'StarSurveyor':return d>5.63?'tallyTrace':'compassHook';
    case 'Pinhole':return n%2&&d<5.636?'rabbitFold':'rabbitPrint';
    case 'Reelrunner':return n%3===0?'feedRoll':d>3.52?'crawlRoll':'scissorLeg';
    case 'Apparitor':return d>5.373?(n%2?'longCape':'magnesium'):k&&n%3===1?'withering':n%4===3?'magnesium':'wetPlate';
    case 'MountBinder':return e.loneCraft||d>5.18?'bindBridge':'bindRoll';
    case 'ShadeTailor':return e.loneCraft&&n%2===0||d>4.92?'unthread':'sewShadow';
    case 'Lampcutter':return k&&n%3===1?'emptyShot':d>5.4||n%4===2?'lanternRun':'snipCorner';
     case 'BackCityTurtle':return k&&n%3===1?'floatStamp':d>4.9?'bowPush':n%3?'copperTurn':'floatStamp';
     case 'GateWeight':return k&&n%3===1?'lowPendulum':'lockShoulder';
     case 'TideGaugeKeeper':return d>4.88||k&&n%3===2?'driftMeasure':'pivotFloat';
     case 'DebtGuest':return k&&n%3===2?'tallySeal':d>5.77?'rushTill':'redSeal';
    case 'Tadpole':return d>3.35?'dip':'flipInk';
    case 'Kite':return d<5||n%3===2?'paperDive':'reedFall';
    case 'Stamp':return 'pressMark';
    case 'Inkstone':return d>4.28?'grind':'inkGuard';
    case 'NailSeal':return n%3===0?'edict':d>5.37?'stampRush':'readDocket';
    case 'Shanshui':return n%4===0&&k?'brushWash':d>6.23?(n%2?'brushDive':'flyingInk'):n%5===3?'flyingInk':'strokeHook';
    case 'Stilt':return d>4.037?'highStep':'highToe';
    case 'Tassel':return 'longSilk';
    case 'Drifter':return d>3.282?'fadeSlip':'followMe';
    case 'Dancer':return n%2?'foldFan':'splitFan';
    case 'ShadowCourt':return !n||n%4===3?'chiaroscuro':d>5.84?'verdict':'shadowGavel';
    case 'Strings':return d>7?(n%3?'silkTwist':'silkRain'):(k?['puppetBow','puppetRing','silkTwist','puppetCut','silkRain']:['puppetRing','puppetCut','puppetBow','silkRain','silkTwist'])[n%5];
    case 'Shard':return h<.58||n%3===2?'shardDrop':d>3.23?'shardSkip':'shardTip';
    case 'Bellow':return 'gustAsh';
    case 'Brick':return d>4.89?'clayRock':'clayPalm';
    case 'Wheel':return d>3.3?'throwPot':'potTurn';
    case 'KilnOx':return d>5.176||n%4===0?'oxrun':n%3===1?'oxRear':'oxHorns';
    case 'Glazier':return !n||n%4===3?'glazeBlast':d>5.173?n%2?'glazeShunt':'glazeSpill':'glazeRepair';
    case 'Otter':return d>3.03?'slideOtter':'biteOtter';
    case 'Icicle':return 'frostBeak';
    case 'Musk':return d>3.83?'muskRam':'muskHook';
    case 'Fox':return d>3.27?'foxStep':'foxFeint';
    case 'WhiteWolf':return d>4.576||n%4===0?'wolfOne':n%4===2?'wolfClaws':'wolfHowl';
    case 'SnowBride':return n%4===0?'snowfall':d>5.92?n%3?'snowSlip':'snowNet':'snowLace';
    case 'Cog':return d>3.44?'sawRide':'sawBite';
    case 'Spring':return 'springLoad';
    case 'Magnet':return d>3.426?'coilWave':'coilPull';
    case 'Pendulum':return 'pendLeft';
    case 'GearRook':return n%3===0?'turretShot':d>5.343?'turretMarch':'turretHit';
    case 'Carillon':return n%3===2?'tuneFall':d>5.166?'tuneChase':n%4?'tuneHarp':'tuneStrike';
    case 'Comet':return d>2.721?'cometStreak':'flareFall';
    case 'Lune':return d>3.93||!n?'silverEdge':'silverSlice';
    case 'Lens':return 'glassLine';
    case 'Prism':return 'scatterLight';
    case 'Eclipse':return d>5.471?'lunarRush':n%3===1?'lunarBlast':'cornerMoon';
    case 'Orrery':return n%4===3?'skyFall':d>5.42?n%2?'skyPath':'skyDust':'skyChord';
    case 'Anchorite':return d>5.641?n%3?'finalPass':'finalSky':n%4?'finalCall':'finalBell';
    default:return request(e,d);
  }
}
