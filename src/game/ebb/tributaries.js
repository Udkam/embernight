// Six smaller journeys between the older boroughs. Each is a way across
// the city rather than another dead-end corridor from the central hub.
// Rows: id, Chinese and English names, east / south relative to the kitchen,
// waves, readable advice, local object/story, optional testimony.
export const ribbons=[
  {id:'airmail',name:'纸燕驿',mark:'燕',colour:'#ef9162',stamp:'归信',
   from:'Proof',to:'Judges',extra:'Landscape',introduction:'这家驿站只寄回信。信封上先写收信人的名字，等一阵风，回邮那栏才会显出字。',
   boon:'纸门开得更宽，折翼间多一条路。',
   after:'第二十八封回信没有收件人。小满在封口画了个碗，那正是阿釜家挂在门上的招牌。',
   rows:[
   ['Eaves','衔书檐','Swallow Eaves',52,-94,[['Forktail','Forktail'],['Tadpole','Radical','Forktail']],'燕子要飞回来，先过叉口再转身','檐下每个窝都衔着一张纸。巢里最小的蛋写着一个安字。','阿釜写：饭煮多了。小满回：别热，我吃凉的。信封来来回回跑了九趟。'],
   ['KiteYard','风筝坞','Kite Mooring',48,-134,[],'把燕尾绳折进右边的红窗','孩子们用晒衣绳做了一条邮路。最后一截被人接反了。',''],
   ['Posthouse','失字楼','House of Missing Letters',90,-127,[['Postmistress']],'看地面哪边缺角，从折纸口穿过去','邮娘展开剪坏的一封信。一条条割开的称呼，原来都能重新合起。','邮娘说，那一夜不许往下城寄信。她就把孩子的名字剪作两半，藏在燕翅下面。'],
   ['Cutcloud','裁云闸','Cloud Shears',93,-89,[['Radical','Tassel'],['Forktail','Stamp','Radical']],'偏旁相连才会合字，从两字间断线','一半写着月，一半写着日。水面一晃，它们合成一个明字。','小满问我，天亮以后能不能再点一盏灯。原来她夜里看不清字，只认得燕尾。'],
   ]},
  {id:'kaleidoscope',name:'琉璃市',mark:'镜',colour:'#62e3da',stamp:'同照',
   from:'Props',to:'Flue',extra:'Apron',introduction:'琉璃市最贵的不是镜子，而是镜后那层可以刮掉的银。那里留着上一个照镜人的影子。',
   boon:'棱镜暂留一扇暗面，可以躲过折光。',
   after:'两个小影子同时坐上了凳子。小满把扇子借给了六斤，给汤里的烫嘴泡泡扇风。',
   rows:[
   ['GlassShed','吹珠棚','Bead Blower',130,-23,[['Gecko','Bead'],['Gecko','Dancer']],'珠光分裂再回弹，越过镜蜥的尾巴','屋顶挂着吹得不圆的珠子。每一粒里都有一张拼命鼓腮的脸。','六斤没钱，只换到一串扁珠子。他说这样好，扁珠子不会从桌子上滚下去。'],
   ['Lightwell','双影井','Well of Two',165,-28,[],'留一道影，自己去站另一道光','两个矮凳只剩一个人。镜后的人一直不肯坐下。',''],
   ['Manyfaces','千面窖','Kaleidoscope',166,12,[['MirrorMoth']],'镜窗落地前离开边框，提防晚一拍的折镜','镜主第一次没有学你敬礼。她转过身，弯下腰抱住了一个身影。','不是所有人都能等到船来。大人们把一面面镜搬上楼，借那点日光告诉对岸还有人。'],
   ['Frit','碎镜坊','Glass Chips',134,21,[['Bead','Wheel'],['Gecko','Gecko','Bead']],'折线碰边变向，别一直往后退','碎镜埋进窑土，是廉价的彩釉。碗口偶尔能照出后脑勺。','小满画了一张圆脸，镜子把它分成好几十个笑脸。数到第四十个，六斤也笑起来。'],
   ]},
  {id:'harvest',name:'夏雪汀',mark:'茶',colour:'#bed58c',stamp:'四合',
   from:'Shardgate',to:'Snowdrift',extra:'Vitrify',introduction:'夏天卖雪，冬天卖热茶。地窖里藏的那一点凉气，原来是上个冬天的。',
   boon:'壶口起雾前，先亮出下一块落脚的茶叶。',
   after:'窗内两只手扶着同一把壶。六斤一松手，细雪才知道他把烫的那边留给了自己。',
   rows:[
   ['TeaBarges','茶篓埠','Tea Barges',106,108,[['LeafFrog','LeafFrog'],['TeaLady','LeafFrog','Shard']],'蛙跃落水后有第二圈，向涟漪里面走','竹篓内垫着旧棉衣。最下面压着一张写着融冰价钱的收据。','船上谁都说雪没有味道。我吃到一小撮，有人偷偷放了桂花糖。'],
   ['TwinPots','悬壶泉','Hanging Pots',99,145,[],'用五合壶和三合壶分出四合水','老药师缺一柄量勺，却有两口容量不同的大壶。',''],
   ['Simmer','百汤井','Well of Steeping',59,143,[['Brewer']],'看壶嘴转动，趁蒸汽封井前走上浮叶','井底没有煤火。六条街的灶灰一起把泉水烘得温热。','山下那家汤铺从来不卖第二碗。掌柜怕有人舍不得钱，掀起壶盖就给续上。'],
   ['Wither','晒茶坪','Tea Drying Green',55,106,[['TeaLady','Fox'],['LeafFrog','Musk','TeaLady']],'先引开茶婆，再越过冰面采暖','压茶的石头上有一个小手掌印。掌心里嵌进了一枚细筛。','细雪拿热毛巾裹住手。六斤说，她捧起来的样子，像把一颗心端给人看。'],
   ]},
  {id:'ribcage',name:'鲸骨船厂',mark:'鲸',colour:'#75c0ea',stamp:'长息',
   from:'Muzzle',to:'Turret',extra:'Crystal',introduction:'船厂在冰层底下造一条能呼吸的鲸。没人能解释，为什么每到子时，它就往城外游一里。',
   boon:'鲸腹吐浪时，备用舱会一道挡浪。',
   after:'细雪绑的绳子系在风箱上。乌豆每拉一次，河对岸的地下室就换进一口新鲜空气。',
   rows:[
   ['Keelbone','鲸骨滩','Whalebone Strand',-47,99,[['CaseCrab','GlowShark'],['Otter','CaseCrab','CaseCrab']],'背箱蟹横走，退到它的箱盖后','雪里露出七根肋骨。每根上面都有一道不同颜色的漆线。','谁把庞然大物当成了山？细雪连忙画了只小鲸，提醒大家等它换完气再踩上去。'],
   ['Airlock','水密舱','Airlock',-47,141,[],'牵舱外四索，用舱肋把浮箱挡在封槽','木船肚皮破了一个洞。好在修船的人还没来得及把浮舱钉死。',''],
   ['Bronchus','铁肺船坞','The Iron Lung',-87,142,[['BrassWhale']],'吸气时横移，吐浪时在铜肋外侧找背水处','铁肺里面嵌着一台缝纫机。踩踏板的人已经走了，水流仍在替他踩。','乌豆拆了自家门上的铜合页，三天后把新门装上了船道。最后一针缝着张纸条：「沿北边的木桥去鳃轮井。听见人咳，就别放开绳。」'],
   ['Gills','鳃轮井','Gillrace',-90,107,[['GlowShark','Spring'],['CaseCrab','GlowShark','Pendulum']],'抬鳍会冲过去，贴地折返；泡沫稍后才涨','三条亮鱼挤在齿轮的间隙。它们每转一圈就要浮到水面透气。','冰渡传来一串短促的咳嗽。不是鲸。仓里的人活着，我们听见他们在笑。'],
   ]},
  {id:'lastfair',name:'守岁市',mark:'岁',colour:'#ffb05e',stamp:'合拍',
   from:'Pendula',to:'Umbra',extra:'Bells',introduction:'更夫说街坊们不爱守岁。他们只想听见午夜过去，证实今天不会再来一次。',
   boon:'听对更鼓，灯狮的火串会少亮一节。',
   after:'连着两个二更的钟声里，乌豆敲了三个短点。望仔的星图上，也正有一行三个紧挨的小洞。',
   rows:[
   ['Firetrail','逐火巷','Fire Runners',-132,30,[['Firecoat','Cog'],['Clapper','Firecoat','Cog']],'小袄跑过的地方会逐点亮起，横穿最短','墙头的春联被剪成短条，串在一根破旧的引线上。','乌豆替更夫抄完二更的账。回头一看，墨还没干，老师傅又递来一份二更的账。'],
   ['HourDrum','百灯廊','Lantern Arcade',-149,1,[],'四盏灯轮流打开，正亮时按交互','更鼓受了潮。耳朵听不见的拍子，油槽里看得清。',''],
   ['LongWatch','十二时集','Year Watch',-132,-21,[['YearLion']],'抬狮头留一步，绕开脚下未亮的火绳','狮子俯头吃掉一把生菜。头套下面，有两个大人和一个踮脚的小孩。','最后一面鼓停了。所有人都在等。过了很久，一个卖糖的婆婆轻轻说了句，明天见。'],
   ['Clappers','梆子桥','The Clappers',-100,9,[['Clapper','Lens'],['Firecoat','Lune','Clapper']],'梆声有两拍，双圈之间藏着缺口','桥板把梆声传到脚底。站在这里，耳朵听不见的人也能知道时辰。','望仔留了三个孔给乌豆。一孔穿一根线，往星星那边一拉，灯就会亮。'],
   ]},
  {id:'seedbed',name:'朝颜园',mark:'花',colour:'#ffb9c7',stamp:'初开',
   from:'Arcade',to:'Registry',extra:'Epicycle',introduction:'阿釜想看看天亮时的朝颜。你答应过他，回去时捎一朵。',
   arrivals:{
     Dewfall:'沿亭边的雨沟走，就到映花庭了。阿釜想看的朝颜开在那里。',
     Aurora:'枝上无花。倒影里，一朵白朝颜照亮了水底的路。',
   },
   challenge:'「我来替阿釜讨一朵花。」折枝人横杖拦住你。「水底就剩这一盏灯。摘了它，孩子们怎么回家？」',
   boon:'花心的空地宽了，能避开花瓣。水珠落下前仍要换脚。',
   after:'你舀起一碗清水。碗里开了一朵，水底那朵还亮着。折枝人放下杖，轻声问：「能再盛一碗吗？」',
   rows:[
   ['Mayfly','流萤渡','Firefly Ferry',-94,-91,[['Mantis','Seedling'],['Mantis','Comet','Seedling']],'螳螂双臂合拢前，抢到花茎一侧','灯架下压着阿釜的便条。「一朵就好。我把碗洗干净了。」','阿釜怕往河里一看，六盏星灯少了一盏。望仔在纸背画了条芦路。「最后一盏留在架上，回头的人才知道在哪儿上岸。」'],
   ['Petals','七瓣圃','Seven Petals',-98,-127,[],'转动花瓣，也会带动左右各一瓣','六瓣背后刻着孩子们的名字。第七瓣上，歪歪扭扭刻着一个「回」。',''],
   ['Aurora','映花庭','Morning Glories',-56,-139,[['Orchardist']],'穿两瓣间的空隙，水珠落下前再换脚','折枝人把枯枝递给你。「先别动。」水纹渐渐平了。枝上无花，绽开的花全在你的倒影里。','折枝人每年只留七粒种子，余下的都随水漂走。匣里六格刻着孩子们的名字。第七格上的「回」，是你小时候写的。'],
   ['Dewfall','垂露亭','Dew Pavilion',-50,-98,[['Seedling','Kite'],['Mantis','Radical','Seedling']],'花苞落地再开，别沿来路后退','栏边晾着阿釜的字帖。头一张写着「我」，末一张写着「回来」。墨还没干。','阿釜的「回」总写歪。望仔把字帖挪到水边。「照着对岸写最后一横。你瞧，这回平了。」'],
   ]},
];
export const landfall=ribbons.flatMap(book=>book.rows.map(q=>q[0]));

