// Outer roads. Paired entries have distinct combat roles and actual anatomy.
import {mob,boss,arc,lunge,blast,fan} from './scorebook.js';
export const farCast={
  Forktail:mob('回信燕',162,58,.536,6.802,7.68,1.307,6,0,'scissorwing',{fly:true}),
  Radical:mob('拆字匠',251,87,.681,3.897,4.294,1.418,8,0,'linotype',{sentry:true}),
  Postmistress:boss('燕尾夫人','把没说完的那句寄回去',2334,239,1.129,4.778,6.434,1.53,0,'courier','合起水面'),
  Gecko:mob('镀银守宫',203,57,.61,5.747,9.156,1.37,7,1,'lizardeau'),
  Bead:mob('采珠仙',216,74,.632,3.494,5.826,1.29,7,1,'jeweller',{fly:true,ranged:true}),
  MirrorMoth:boss('千面蛾','镜子背后还有一个我',2216,208,1.229,5.056,6.482,1.411,1,'mirrorwing','打碎双影'),
  LeafFrog:mob('叶背青蛙',192,67,.566,4.465,7.018,1.37,6,2,'paddler'),
  TeaLady:mob('抱壶茶婆',255,81,.686,3.775,5.82,1.457,9,2,'steep',{ranged:true}),
  Brewer:boss('煮雪翁','一盏茶，三十年',2441,244,1.324,3.78,4.146,1.449,2,'kettle','倾尽雪山',{armor:true}),
  CaseCrab:mob('背匣蟹',339,113,.797,4.63,4.214,1.367,9,3,'porter',{armor:true}),
  GlowShark:mob('磷光鲨',232,69,.68,6.83,8.821,1.431,8,3,'shark',{fly:true}),
  BrassWhale:boss('铜肺鲸','整座城共用一口气',2625,269,1.433,4.579,3.572,1.492,3,'whale','深海换气'),
  Firecoat:mob('跑火袄',168,56,.531,6.68,7.89,1.393,6,4,'fuse'),
  Clapper:mob('夜梆手',270,94,.714,3.428,5.287,1.397,9,4,'drum',{ranged:true}),
  YearLion:boss('守岁狮','不让今夜再来一遍',2568,239,1.311,5.416,6.547,1.511,4,'lion','子时将尽'),
  Mantis:mob('挽叶螳',213,78,.616,5.612,8.16,1.478,8,5,'mantis'),
  Seedling:mob('风里子',172,61,.576,3.394,5.533,1.442,7,5,'dandelion',{ranged:true,fly:true}),
  Orchardist:boss('折枝人','最后一朵花开在水下',2367,257,1.203,4.828,5.642,1.453,5,'orchard','万花朝日'),
};
export const farMoves={
  swiftV:lunge('衔风',.726,.731,9.567,.567,13,{release:.387,lock:.457}),
  splitWing:arc('分尾',.533,.792,3.18,1.422,11,{slide:.357}),
  sortType:blast('印偏旁',1.213,.946,1.642,13,{target:true}),
  lockCase:arc('合字',.798,.923,4.433,1.139,16,{slide:.414}),
  arrivePost:lunge('寄风',.872,.813,12.167,.911,21,{lock:.552,next:'answerPost',release:.429}),
  answerPost:arc('来函',.729,.981,5.175,1.673,18,{red:true,slide:.61}),
  snowMail:fan('退信',1.133,1.189,7,.293,8.516,14),
  wrapPost:arc('封缄',.774,.543,5.345,1.422,20,{slide:.638}),
  silverTongue:lunge('衔银',.834,.812,6.665,.632,13,{lock:.447}),
  silverTail:arc('断尾',.593,.978,3.193,2.263,14,{red:true}),
  lobBead:fan('滚珠',.966,1.257,3,.417,7.98,11),
  mirrorCast:fan('重像',.974,.934,6,.232,9.79,14),
  mirrorLand:blast('剥银',1.327,.947,4.294,22),
  rubGlass:arc('磨镜',.773,.371,4.79,1.638,19,{slide:.621,next:'rubAcross'}),
  rubAcross:arc('镜里',.546,.878,5.382,1.218,19,{slide:.725}),
  mirrorRush:lunge('返照',1.011,.736,11.919,.888,20,{lock:.488,red:true}),
  pondKick:lunge('跃水',.778,.845,6.021,.65,12,{release:.487,lock:.456}),
  pondRest:blast('鼓腮',.95,.898,2.778,16),
  steepTea:fan('斟茶',1.016,.961,4,.308,8.16,11),
  splashTea:arc('泼茶',.717,.991,3.45,1.897,14),
  kettlePour:fan('白毫',1.103,.808,5,.411,7.27,14),
  kettleScald:blast('沸井',1.24,1.112,4.238,24),
  kettleArm:arc('舀汤',.893,.368,5.141,1.764,21,{slide:.773,next:'kettleDrop'}),
  kettleDrop:blast('倾雪',.918,.892,2.349,18,{target:true}),
  clawHold:arc('扣匣',.848,.847,3.331,1.042,17,{slide:.64}),
  clawRun:lunge('横扫',.827,.964,6.07,.934,15,{lock:.417,red:true}),
  finUp:lunge('冒鳍',.749,.346,9.146,.654,14,{next:'finBack',lock:.414}),
  finBack:lunge('潜回',.743,1.026,7.364,.813,15,{lock:.467,red:true}),
  baleen:lunge('开航',1.074,1.163,13.615,1.354,26,{red:true,lock:.643,release:.784}),
  rudder:arc('拍水',.994,.957,5.654,2.471,21,{slide:.437}),
  bubbles:fan('呼气',1.211,.941,9,.292,7.213,13),
  kindleTrail:lunge('送年',.843,.949,8.642,.61,13,{release:.538,lock:.441}),
  bangCap:blast('惊蛰',.879,.87,2.614,13),
  knockWatch:fan('走更',1.05,1.061,3,.689,6.329,11),
  tinyDrum:arc('错锤',.74,1.021,3.117,1.27,13),
  tiltLion:lunge('采青',.862,.247,8.761,1.043,21,{next:'bowLion',lock:.456,release:.432}),
  bowLion:blast('吐彩',1.07,.965,3.877,21),
  leapLion:lunge('跨桩',1.012,.924,12.774,1.014,24,{red:true,lock:.512,release:.556}),
  shakeLion:arc('抖鬃',.763,.343,5.163,1.256,18,{next:'tossLion',slide:.471}),
  tossLion:arc('回首',.571,.791,5.176,1.983,20,{slide:.249}),
  mantisIn:arc('摘叶',.687,.141,3.401,1.023,12,{next:'mantisOut',slide:.529}),
  mantisOut:arc('割藤',.435,.92,3.667,1.568,14,{slide:.411}),
  mantisLeap:lunge('伏茎',.811,.912,7.284,.696,15,{lock:.46}),
  dropSeed:blast('吹絮',1.273,.961,1.241,12,{target:true}),
  prune:arc('修枝',.743,.247,4.94,1.343,18,{next:'bough',slide:.742}),
  bough:arc('还春',.667,.892,5.42,1.873,21,{slide:.496}),
  sow:fan('撒种',1.03,.867,7,.423,7.166,13),
  gild:lunge('花朝',.894,.931,10.981,.887,22,{red:true,release:.448,lock:.511}),
};
export function request(e,d){
  const n=e.cycle,late=e.phase>1;
  switch(e.model){
    case 'Forktail':return d<3.113?'splitWing':'swiftV';
    case 'Radical':return d>4.119||n%3===0?'sortType':'lockCase';
    case 'Postmistress':return d>5.31?(n%2?'snowMail':'arrivePost'):late&&n%3?'arrivePost':'wrapPost';
    case 'Gecko':return d<3.07?'silverTail':'silverTongue';
    case 'Bead':return 'lobBead';
    case 'MirrorMoth':return d>4.57?(n%2?'mirrorCast':'mirrorRush'):n%3?'rubGlass':'mirrorLand';
    case 'LeafFrog':return d>2.6||n%2?'pondKick':'pondRest';
    case 'TeaLady':return d<3.212?'splashTea':'steepTea';
    case 'Brewer':return d>5.18||n%4===2?'kettlePour':late&&n%3===1?'kettleScald':'kettleArm';
    case 'CaseCrab':return d>3.18?'clawRun':'clawHold';
    case 'GlowShark':return 'finUp';
    case 'BrassWhale':return d>6.231?(n%2?'bubbles':'baleen'):n%3===1?'baleen':'rudder';
    case 'Firecoat':return d<2.54?'bangCap':'kindleTrail';
    case 'Clapper':return d<3?'tinyDrum':'knockWatch';
    case 'YearLion':return d>5.27?(n%2?'tiltLion':'leapLion'):n%3===1?'tiltLion':'shakeLion';
    case 'Mantis':return d>3.3?'mantisLeap':'mantisIn';
    case 'Seedling':return 'dropSeed';
    case 'Orchardist':return d>4.823||n%3===0?late&&n%3===1?'gild':'sow':'prune';
  }
  return null;
}
