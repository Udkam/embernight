// The six teams own creative decisions. The scanner owns byte counts,
// direct imports, preview availability, format facts and file hashes.
export const leads={
 '01':'关卡与通行','02':'场景美术','03':'角色与表演',
 '04':'主角动作','05':'战斗与声音','06':'镜头与集成',core:'主线'
};
export const families={
 actor:'角色与生灵',motion:'动作与兵器',effect:'特效与招式',audio:'声音与分轨',
 land:'地区与材质',story:'故事与交互',camera:'镜头与光照',studio:'制作工具',system:'程序与数据'
};
const e='src/game/ebb/',s='scripts/studio/',a='design-assets-archive/06-character-masters/';
const work='outputs/枝上无花-过招与借影-20261228/',gallery='outputs/新篇选景-20261227/';
const cues=(title,second)=>({title,second,path:work+'连续试玩.mp4'});
// 实机试玩.html timestamps use 120 Hz simulation steps, not encoded video frames.
const take=(title,tick)=>cues(title,tick/120);
// Mirror the canonical survey without importing the game in the indexer.
// Use a separate keyword for a local landmark which has no area of its own.
const sites={
 Docks:'沉舟埠',Steps:'百灯阶',Chapel:'守夜堂',Hollow:'葬金窟',Grove:'月葬林',
 Furnace:'焚风铸场',Haven:'无眠集',Hunt:'食灯兽穴',Spire:'赤羽台',Crypt:'灰王陵',
 Mirror:'倒悬廊',Bower:'听风庭',Crown:'不鸣圣堂',Keel:'泊潮坞',Ink:'洗月汀',
 Loom:'听雨楼',Bamboo:'苦竹坡',Scribe:'寄书院',Falls:'逆瀑潭',ReedHall:'雁归台',
 Beacon:'回潮灯塔',Kiln:'百瓷窑',School:'水上学堂',Ferry:'摆渡湾',Signs:'千招巷',
 Tram:'雨线车站',Glass:'玻璃温室',Radio:'听雷台',Drums:'击鼓坊',Pharmacy:'夜药铺',
 Sluices:'倒流闸',Opera:'天灯戏楼',Sounding:'退潮台',Washbank:'漂书汀',Blotter:'砚脊桥',
 Album:'百扇洄',Registry:'断印台',Proof:'白页渡',Landscape:'无边卷',Wick:'灯芯巷',
 Wings:'侧台',Tint:'染纱池',Judges:'判影关',Props:'藏戏仓',Apron:'百偶戏楼',
 Silt:'淘泥沟',Spin:'拉坯房',Biscuit:'素烧间',Flue:'牛尾炉',Shardgate:'金缮阶',
 Vitrify:'流釉庭',Crust:'初霜湾',Moraine:'逐雪峰',Float:'漂灯湖',Muzzle:'狼烟塔',
 Snowdrift:'盐雪台',Crystal:'葬雪礼堂',Catch:'倒擒闸',Winder:'发条井',Counter:'配重塘',
 Turret:'转轮堡',Pendula:'摆渡渠',Bells:'十二簧',Dust:'落星滩',Sight:'窥管室',
 Moonpool:'缺月池',Umbra:'半蚀崖',Arcade:'星轨廊',Epicycle:'天船仪',Eaves:'衔书檐',
 KiteYard:'风筝坞',Posthouse:'失字楼',Cutcloud:'裁云闸',GlassShed:'吹珠棚',Lightwell:'双影井',
 Manyfaces:'千面窖',Frit:'碎镜坊',TeaBarges:'茶篓埠',TwinPots:'悬壶泉',Simmer:'百汤井',
 Wither:'晒茶坪',Keelbone:'鲸骨滩',Airlock:'水密舱',Bronchus:'铁肺船坞',Gills:'鳃轮井',
 Firetrail:'逐火巷',HourDrum:'百灯廊',LongWatch:'十二时集',Clappers:'梆子桥',Mayfly:'流萤渡',
 Petals:'七瓣圃',Aurora:'映花庭',Dewfall:'垂露亭',ReelFoyer:'回片廊',LampCinema:'丢帧戏院',
 WharfTrestle:'挂灯栈桥',DriftDeck:'夜航浮坞',UnlitToll:'封灯票亭',DebtStall:'未开市',FoldStage:'墨幕渡场',
 FloodOffice:'夜闸值房',NameEaves:'藏名檐',MeasureHall:'量夜回廊',ReedWeir:'伏芦堰',StarExchange:'错星台',
 DryHeart:'无名钟室',
};
const words=text=>text.trim().split(/\s+/);
const files=names=>names.split(' ').map(x=>x.includes('/')?x:e+x+(/\./.test(x)?'':'.js'));
const spring=names=>files(names.split(' ').map(x=>'spring-'+x).join(' '));
const game=names=>words(names).map(x=>'src/game/'+x+(x.includes('.')?'':'.js'));
const tide=names=>game(words(names).map(x=>'tide/'+x).join(' '));
const studio=names=>words(names).map(x=>s+x);
const audio=names=>words(names).map(x=>'src/assets/audio/'+x+(x.includes('.')?'':'.mp3'));
const banks=names=>audio(words(names).map(x=>'tide/'+x).join(' '));
const layers=names=>banks(words(names).flatMap(key=>['Bank','Oars','Flood'].map(part=>key+part)).join(' '));
const archive='design-assets-archive/',models=archive+'02-3d-sculta-sources/';
const studies=(dir,names)=>words(names).map(x=>models+dir+'/'+x+'.sculta');
const original=names=>studies('20261215-renewed/renewed',names);
const upper=names=>studies('20261216-tide',names);
const stage=(revision,names,folder='Sculta-原创件')=>studies('outputs-stages/断钟长夜-潮骨-20261217-'+revision+'/'+folder,names);
const sound=archive+'03-audio-stems-scores/';
const scores=(folder,names)=>words(names).map(name=>sound+folder+'/'+name+'.score.json');
const arrangements=(revision,names)=>scores('outputs-arrangements/断钟长夜-潮骨-20261217-'+revision+'/验收',names);
const art=(dir,illustration)=>(name)=>({art:'outputs/'+dir+'/'+name+'.png',illustration});
const survey=art('美术与建模现状-20261226','潮骨 · 历史实机');
const model=art('美术与建模现状-20261226','潮骨 · 模型对照');
const shore=art('潮痕与灯火/实机','潮痕与灯火 · 实机');
const view=art('新篇选景-20261227','偷春 · 选景实机');
const movie=(title,name,second)=>({title,path:gallery+name+'.mp4',second});
const recipe=(id,title,group,owner,summary,parts,{places,keywords,...extra}={})=>({
 id,title,group,owner,summary,parts,...extra,
 ...(places?{places:Array.isArray(places)?places:words(places).map(id=>{
   if(!Object.hasOwn(sites,id))throw Error('Unknown area '+id);
   return {id,name:sites[id]};
 })}:{}),
 ...(keywords?{keywords:Array.isArray(keywords)?keywords:words(keywords)}:{})
});
// A topic's first part is its single owning entry point. Other parts can
// include shared runtime modules and authoring inputs in reading order.
const topic=(id,owner,title,places,summary,parts,tests,extra={})=>
 recipe(id,title,id.split('.')[0],owner,summary,parts,{places,tests:words(tests),...extra});
const cast='本项目角色制作记录见 ASSET-CREDITS.md。制作参考与导出物分别管理。';
const phase='部分前景可能被角色挡住。落点和招式时钟以游戏逻辑为准。';
export const entries=[
 recipe('actor.aque','阿缺','actor','03','瓷面、缺耳、钩刀和白尾。卷指围住短柄，换握时先松指再翻刃。',
   [...spring('marten.glb rig steel light'),s+'spring_marten.py',s+'spring-marten-pack.mjs'],{
   version:'CatJian',masters:['Aque/CatJian.blend','Aque/CatJian.source.glb','Aque/reference.png','Aque/CatPaw.blend','Aque/CatPaw.source.glb'].map(v=>a+v),
   prior:{version:'CatPaw',sha256:'1d144f217d54b85511bd0b8a3c4e37968dd4fce092d659a1dac9f85294a1365b'},
   keywords:['猫剑客','短兵','弯刃','前臂','掌指','青花','手臂','剑体','反握','正握'],
   art:a+'Aque/reference.png',illustration:'造型参考',proofs:[{title:'正握、反握与托花 · 实姿渲染',path:work+'阿缺-三姿.png'},cues('回身挑',82.75)],
   spec:'40 骨 · 7 个蒙皮部件 · 右手持钩',rights:cast,
   build:['在独立空目录 D 中用 Blender 运行 spring_marten.py，脚本参数为 D --name CatJian --cat-jian --export-only --rig-studio。',
     '已有未压缩原件可直接校验。用 node scripts/studio/spring-marten-pack.mjs --prefix D/CatJian --check src/game/ebb/spring-marten.glb。用绝对路径代替 D。原画用于造型对照。旧版 CatPaw 母版仅供回看。'],
   tests:['spring-marten','spring-marten-forms']}),
 recipe('actor.ting','回汀','actor','03','折鹭从迎灯低首、蹬岩展翅到滑翔。换模型时一起更新眼位和翼展样表。',
   [...spring('scroll-tern.glb scroll-tern-samples scroll-tern scroll-flight'),s+'spring_reed_heron.py',s+'tern_projection.mjs'],{
   version:'Ting3',places:'Landscape',keywords:'折鹭 山口 迎灯',masters:['Ting/Ting3.blend','Ting/Ting3.glb','Ting/reference.png'].map(v=>a+v),
   art:gallery+'折鹭-开翼实机.png',illustration:'双峰实机',proofs:[{title:'观羽 · 旋转与滑翔',path:gallery+'回汀-观羽.html'},{title:'折鹭过山',path:gallery+'折鹭过山-实机.mp4'}],
   spec:'52 骨 · ReedLift · 60 Hz 投影表',rights:cast,
   build:['Blender 运行 spring_reed_heron.py，传入空目录 D、Ting/reference.png 的路径和 --name Ting3 --no-stills。脚本需要原图采色。',
    '用 gltf-transform meshopt D/Ting3.glb D/Ting3-packed.glb --level medium 压缩。用 node scripts/studio/tern_projection.mjs --glb D/Ting3-packed.glb D/spring-scroll-tern-samples.js 重建样表。'],
   tests:['spring-scroll-tern']}),
 recipe('hero.grip','阿缺 · 正握与反握回身挑','motion','04','短柄在掌中滚转，前臂承担一部分翻腕角度。起跑时让刃离开右胯，擦身后反手上挑。换握中途仍能接挡。',
   [...spring('marten-grip marten-sword marten-forms marten-wheel performance marten-basis marten'),...files('marten-motion src/game/moonblade-trail.js')],{
   keywords:'偷春 CatJian 钩刀 弯刃 新剑 翻掌 撩剑 挑撩 握刀 握剑 持刀 剑柄 握心 右腕 借势',
   art:work+'阿缺-三姿.png',illustration:'三姿 · 按实机骨骼渲染',proofs:[take('正手切入',8949),take('反手回挑',9930)],tests:['spring-marten-forms','spring-hook-combat','spring-performance']}),
 recipe('hero.stride','起步、急停与甩尾','motion','04','收步、转髋、反闪和五节尾巴共享同一段位移历史。动作参考和游戏曲线分开登记。',
   [...spring('marten-phrases marten-rest marten-stride marten-tail marten-weight marten-slope marten-basis'),...files('hold-stride marten-paws marten-motion'),...studio('spring_motion_study.py hold_stride.py')],{
   rights:'HOLD 步态参考和 ACCAD 动捕的作者、用途与许可见 ASSET-CREDITS.md。原始动捕未随库分发。',
   keywords:'偷春 阿缺 跑步 转身 反闪 急停 重心 坡地',proofs:[cues('起步与制动',1.45),take('转身反闪',319)],tests:['spring-marten-stride','spring-marten-tail','spring-marten-slope','spring-marten-bearing','spring-marten-weight','spring-hold-shoulders']}),
 recipe('hero.lamp','左爪、灯与花','motion','04','移动扣灯与探花共用左腕，灯腹和穗端随步子避开坡面。',
   spring('marten-lamp marten-lamp-beat marten-lamp-model marten-petal'),{
   places:'Mayfly Dewfall Landscape',keywords:'偷春 阿缺 晒色滩 白山茶 提灯 举灯 左掌',
   art:work+'阿缺-捧花.png',illustration:'晒色滩实机',proofs:[take('探花',19111),take('左掌托花',19201)],tests:['spring-marten-lamp','spring-marten-petal']}),
 recipe('fx.orchard','映花庭 · 花池翻涌','effect','05','分枝预警贴地，杖头收束，水膜沿起跳和落脚两端扩开。花心保留落脚空隙。',
   [...spring('orchard-tide wet-brush water duel-ground vfx-seeds duel-ink'),...files('garden-vfx garden-vfx-pruner aurora-water')],{
   art:work+'花池-过水.png',illustration:'换招实机',places:'Aurora',proofs:[take('落种预警',9086),cues('跃过花池',101.48),take('水面回涌',12248)],spec:phase,
   keywords:'偷春 折枝人 花池 七瓣突刺 修枝 还春 杖头 预警',tests:['spring-vfx','spring-vfx-gesture','spring-orchard-tide','garden-vfx-pruner']}),
 recipe('fx.blade','刀光 · 借势与回锋','effect','05','手腕挥得越快，飞白越宽，换向时收窄。挥空时看刃尖，命中时看碰击点。击停、破势和擦过瓷面时的收墨各有条件。',
   [...spring('blade-ink marten-fx marten-fx-dash marten-fx-slip slip clash steel marten-grip'),...game('vapor moonblade-trail contact')],{
   places:'Aurora',keywords:'偷春 CatJian 阿缺 新剑 刀痕 刃光 剑光 刀气 剑气 拖尾 刀芒 飞白 借势 回身挑 击停 破势 实刃',
   proofs:[take('借势反击',9855),take('反握上挑',9930)],tests:['spring-blade-ink','moonblade-trail','spring-marten-fx','spring-marten-fx-dash','spring-duel-feedback']}),
 recipe('fx.dew','垂露亭 · 雨与纸','effect','05','落滴、断茎、翻纸和飞墨按真实落点推进。可在同一场看见多招重叠。',
   spring('dew-vfx dew-water dew-fiber'),{places:'Dewfall',keywords:'偷春 断茎 双芽 翻纸 飞墨',proofs:[take('垂露亭开场',15892),cues('双芽与翻纸',135.97)],tests:['spring-dew-vfx']}),
 recipe('fx.brush','朱批与水墨','effect','05','朱批使双印之间留出白槽。画师沿笔锋落墨，墨桥与留白各自收边。',spring('duel-writing seal-print writing-state writing-forms writing-fields writing-paper writing-pen scroll-wake-ink'),{
   places:'Registry Landscape',keywords:'偷春 朱批使 画师 双印 悬针 渡白 墨锋 朱印',spec:phase,...view('朱批使-双印齐落'),
   proofs:[{title:'墨线与朱印 · 画册取景',path:view('无边卷-朱印与墨线').art}],tests:['spring-duel-writing','spring-paper-sight','spring-scroll-wake-ink']}),
 recipe('actor.pruner','折枝人','actor','03','起杖、换脚、落空回身和还春追击。与阿缺由实刃接触确定弹反挂点。',
   [...files('aurora-pruner pruner-legs pruner-model pruner-skeleton'),...spring('pruner-acting pruner-opening boss-step')],{
   places:'Aurora',keywords:'偷春 Orchardist 修枝 还春 落空 追击',art:work+'近肩-对招.png',illustration:'近肩实机',proofs:[take('初战折枝人',8889),take('落败再战',10526),cues('交锋与再战',89.533)],tests:['spring-pruner-combat','spring-pruner-acting','spring-pruner-opening','spring-pruner-force','spring-pruner-motion']}),
 recipe('actor.writers','朱批使与画师','actor','03','呈案钉印与悬针走笔。印面及笔锋反馈由战斗组维护。',spring('nail-seal seal-model seal-acting seal-acting-joints seal-acting-recovery scribe-model scribe-acting scribe-acting-motion scribe-acting-rig'),{
   places:'Registry Landscape',keywords:'NailSeal Shanshui 水墨大师',...view('朱批使-双印举起'),
   proofs:[movie('朱批使','三场交锋-实机',17.4),movie('画师','三场交锋-实机',30.46)],tests:['spring-scribe-model','spring-scribe-acting','spring-seal-acting']}),
 recipe('story.wick','灯芯巷 · 借影','story','01','在《偷春》非战斗时从暂停菜单入巷。穿过灯圈往右上走，影子晚 1.2 秒踩回灯下托幕。错过可到幕前唤影，穿过后回到原地。',
   [...spring('wick wick-text wick-view wick-view-shadow wick-view-silk wick-view-ink wick-view-hud'),...files('garden-visit')],{
   places:'Wick',keywords:'偷春 借影 唤影 延时 延迟影子 托幕 红幕 开幕 演练 脚印 重试',
   art:work+'借影-托幕.png',illustration:'灯芯巷实机',proofs:[take('入巷',1952),cues('人影分开',18.6),take('落幕',2530),take('幕前唤影',2556),take('回灯托幕',2700)],tests:['spring-wick','spring-wick-view','spring-detour-text']}),
 recipe('story.kite','风骨坪 · 纸燕','story','01','从七瓣圃往高地走。斩开红结让纸燕认路，或顺风向东闪过，为下一人留线。',spring('kite kite-paper kite-view windfield wind-sample'),{
   places:'Petals',keywords:'偷春 借一阵风 风骨坪 红结 留线',...view('跑图-风骨坪'),proofs:[take('纸燕',6216)],tests:['spring-kite','spring-windfield-sites','spring-detour-text']}),
 recipe('story.petal','晒色滩 · 白山茶','story','01','捧起山茶，水珠沿掌面和绢边回到水里。',spring('petal-drift petal-drift-ink petal-drift-view'),{
   places:'Mayfly Dewfall',keywords:'偷春 一朵白花 晒色滩 靛水 朱水',art:work+'阿缺-捧花.png',illustration:'探花实机',proofs:[cues('绢边回水',160.267)],tests:['spring-petal-drift','spring-petal-drift-view','spring-detour-text']}),
 recipe('story.fish','白渡 · 鱼跃','story','01','斜闪惊鱼，等金珠亮起再格挡。失手可以重试。',spring('scroll-fish scroll-fish-view scroll-fish-ink scroll-fish-hint'),{places:'Landscape',tests:['spring-scroll-fish','spring-scroll-fish-view']}),
 recipe('land.bank','无边卷 · 双峰','land','02','山体、栖台、松根、远山和湿脚。白羽触发与通行几何由关卡组维护。',
   spring('scroll-land scroll-land-massif scroll-land-roots scroll-terrain scroll-paper-cliff scroll-paper-pines scroll-sky-gorge scroll-pass'),{
   places:'Landscape',art:gallery+'折鹭-远眺.png',illustration:'无边卷实机',tests:['spring-scroll-land-massif','spring-scroll-pass']}),
 recipe('land.dawn','朝颜园','land','02','水面、风场、昼色与返程沿用同一套地面。',spring('ground fields wind light season reeds dyetrace'),{places:'Mayfly Petals Aurora Dewfall',...view('山图-实景俯瞰'),tests:['spring-ground','spring-map-vale']}),
 recipe('audio.hand','脚步、刀锋与交手','audio','05','查看拟音触发、优先级和实采音库。乐曲与事件音分开管理。',
   [...spring('foley foley-actors foley-paws foley-blade foley-cast foley-hands boss-foley scroll-pass-audio'),...files('src/game/concert.js src/assets/audio/tide/ledger.json src/assets/audio/tide/earmarks.json src/assets/audio/recordings.json')],{
   tests:['spring-foley','spring-foley-bones','spring-foley-actors','spring-foley-blade','spring-boss-foley'],rights:'曲目与拟音来源查 ASSET-CREDITS.md 及各音库记录。试听限本地已有文件。'}),
 recipe('camera.duel','近肩与远观','camera','06','庭园内默认 C 切换近肩，方括号键转向。交锋时镜头侧移，给双方头顶和落脚留空。穿身闪避不追转，方向键始终按画面走。',[
   ...spring('rear lens season'),...files('garden-frame'),...game('theatre street-frame main')],{
   places:'Mayfly Petals Aurora Dewfall',keywords:'偷春 近肩 肩后镜 背后视角 摄像头 首领镜头 远观 切镜 转向 穿身 近战',
   art:work+'近肩-对招.png',illustration:'近肩实机',proofs:[take('转到肩后',8420),take('正面接战',8889),take('擦身反挑',9855),take('回到远观',14128)],tests:['spring-rear','spring-lens','spring-follow-vfx','spring-map-camera']}),
 recipe('actor.keeper','行山人','actor','03','庭园的原有行山人和制作输入。',files('seed-keeper.glb carrier-albedo.png carrier-portrait scripts/studio/carrier-face.obj scripts/studio/seed_keeper.py'),{
   places:'Mayfly',tests:['garden-visit','embernight-offline'],rights:'MakeHuman 原料、贴图及改作记录见 ASSET-CREDITS.md 行山人一节。'}),
 recipe('land.sets','旧城与潮骨','land','02','共用场景模型直接指向原运行文件。历史源文件按内容摘要检索。',files('city.glb src/game/embernight.glb src/game/tide/tide.glb'),{
   ...model('24-buildings'),tests:['world','tidal-world','ebb-journey']}),

 // 偷春 · from the first playable frame to the boat. Keep this route
 // separate from the ordinary campaign encounters that share these maps.
 topic('story.visit','01','偷春 · 流萤渡起行','Mayfly Petals Aurora Dewfall',
   '从渡边叩门，沿雨路入庭或上坡转花瓣。试行有自己的进度，借影结束回到出发处。',
   [...files('garden-visit'),...spring('start season story beat warm')],'garden-visit spring-launch spring-story',{
     ...view('07-流萤渡-实机'),keywords:'朝颜园 叩门 望春 雨路 高路'}),
 topic('story.atlas','01','山图 · 看路与找支线','Mayfly Petals Aurora Dewfall Registry NameEaves Landscape',
   '查看两条园路、断印台以东的卷桥和月门。风骨坪与晒色滩只画步行引路，沿途有高差。',
   [...spring('atlas atlas-trail survey-route survey-banks story'),...files('chart')],'spring-atlas-trail spring-atlas-route spring-survey-route',{
     ...view('山图-墨坊与归家灯'),keywords:'偷春 风骨坪 晒色滩 纸燕 白山茶'}),
 topic('land.spring-road','01','朝颜园 · 岭道和浅汊','Mayfly Petals Aurora Dewfall',
   '从渡口看北坡的木脊，过山峡下到低岸。改接缝时一并核对角色脚下的坡度和山图上的转弯。',
   spring('paths paths-banks paths-crossing paths-gorges paths-joints paths-ridge paths-rind paths-scarp paths-set fields field-high field-low'),
   'spring-map-ground spring-map-crossing spring-map-gorges spring-map-ridge spring-map-area spring-map-stage',{...view('跟拍-上桥'),keywords:'偷春 风骨坪 朝颜园 山路'}),
 topic('land.dyeworks','02','晒色滩 · 染缸与绢架','Mayfly Dewfall',
   '两岸晒绢之间可涉水。先找浅滩落脚处，再对照染缸水线、木架遮挡和从渡口望来的东岸。',
   spring('dyeworks dyeworks-bank dyeworks-bed dyeworks-finish dyeworks-frame dyeworks-pans dyeworks-silk dyeworks-vats field-set field-sill dyetrace'),
   'spring-map-dyeflat spring-dyeworks-geometry spring-dyetrace spring-map-sill',{...view('晒色滩-东岸复拍'),keywords:'偷春 晒色滩 靛水 朱水'}),
 topic('land.spring-pool','02','映花庭 · 树脊与倒影','Aurora',
   '古树的根脚在北岸，枝条和倒映的花沿同一条树脊弯下。战后从晴窗返回时再看树梢。',
   [...spring('elder bough aurora-bed aurora-shore aurora-wood'),...files('aurora-bough aurora-garden aurora-shore aurora-water')],
   'spring-elder spring-bough spring-aurora-wood spring-aurora-shore',{...view('13-水里的花-实机'),keywords:'偷春 折枝人 晴窗'}),
 topic('land.waterwheel','02','垂露亭 · 山隘与水车','Dewfall Registry',
   '沿水车看进山口。崖脚、水道和通向印台的坡道分别建面，归家灯送回来的爪印停在雨沟旁。',
   [...spring('headworks headworks-cliff headworks-water dew-canopy dawn-span wetstone'),...files('dew-pavilion dew-walkways dew-inlet')],
   'spring-headworks spring-headworks-geometry spring-dew-canopy',{...view('归家灯-水中爪印'),keywords:'偷春 水车 归家灯'}),
 topic('land.inkyard','02','断印台 · 晒纸和印床','Registry',
   '沿柜台找到西边的笔架。压杆、印木、样纸与信纸各有落点，换架子时保留战后的取画位置。',
   spring('inkyard inkyard-bank inkyard-boat inkyard-paint inkyard-print inkyard-rack inkyard-tools inkyard-window'),
   'spring-inkyard-geometry spring-map-ink-route',{...view('断印台-纸坊入口'),keywords:'偷春 墨坊 笔架'}),
 topic('story.stamp','01','试印 · 夹判与脱身','Registry',
   '打赢朱批使后回台心试印。读双手合拢的方向，躲开后转身追打。寄画和入卷都能单独继续。',
   [...spring('press-trial press-sight seal-grip seal-cut'),...files('docket docket-sight')],'spring-press-trial spring-nail-seal',{
     ...view('朱批使-迎夹'),keywords:'偷春 合押 朱批使 白槽'}),
 topic('story.post','01','归信 · 选哪一幅送回去','Registry NameEaves Dewfall Aurora',
   '西边的笔架让阿缺选收信人。原画挂归家灯，去水车边补上爪印。拓印夹在晴窗，回老树下补一瓣白瓷。',
   [...spring('story print keepsake marten-interact marten-interact-cue marten-interact-paw marten-interact-poses'),...files('postmark paper-home')],
   'spring-story spring-story-post spring-marten-interact',{...view('墨坊-半枚爪印'),keywords:'偷春 归家灯 老树的晴窗 雨沟边的小爪印 归信 寄信',
     proofs:[movie('两种寄法','偷春-墨坊归信'),movie('提灯与寄信','阿缺-提灯与寄信')]}),
 topic('land.eaves','02','藏名檐 · 岸柳与晾画院','NameEaves Registry',
   '从断印台穿过月门，找系黄布的木夹。檐下两盏灯照着不同高度的夹口，满树柳条留出看画的位置。',
   [...spring('letterhouse letterhouse-lamps letterhouse-press letterhouse-yard letter-frame eaves-bank eaves-light eaves-willow ink-sluice'),s+'spring_ledge.py'],
   'spring-letterhouse spring-story-post',{...view('藏名檐-石院与晾画'),keywords:'偷春 月门 晴窗 归家灯'}),
 topic('story.scroll','01','卷桥 · 入画、寻路与折回白渡','Registry Landscape',
   '在卷桥尽头入画。循声去候舟枝，或沿墨汊找画师。山图能折回白渡，过桥与退场保留来时的一岸。',
   spring('scroll-path scroll-space scroll-chart scroll-chapter scroll-compass scroll-foot scroll-relief ink-bridge'),
   'spring-scroll-space spring-scroll-chapter spring-scroll-bridge',{...view('无边卷-白渡'),keywords:'偷春 无边卷 白渡 候舟枝 卷内 M看卷 V听水'}),
 topic('story.lantern','01','折鹭过山 · 举灯接羽','Landscape',
   '靠近岩脚举灯，等折鹭低头，挪到羽毛下方接住。落空可在同岸重来，旧半翼路线还能绕到山背。',
   spring('scroll-pass scroll-bypass scroll-wake-offer scroll-wake-pass scroll-wake-plume scroll-wake-swifts scroll-tern-gaze scroll-launch scroll-pass-audio'),
   'spring-scroll-pass spring-scroll-bypass spring-scroll-wake-offer spring-scroll-wake-swifts',{
     ...view('折鹭-举灯'),keywords:'偷春 回汀 压在山下的白羽 白印 双峰',
     proofs:[movie('接羽','折鹭过山-实机',5.83),movie('穿口','折鹭过山-实机',9.83),movie('蹬岩慢放','折鹭-蹬岩慢放')]}),
 topic('story.boat','01','送舟 · 右舷最后一印','Landscape',
   '画师搁笔后由阿缺按印。核对空印、爪印和瓷花三种船面，回到船边不重复落下旧印。',
   spring('scroll-boat scroll-boat-brush scroll-boat-folds scroll-boat-shadow scroll-boat-ferry scroll-sign scroll-chapter'),
   'spring-scroll-boat spring-scroll-sign spring-scroll-print',{...view('无边卷-阿缺按印'),keywords:'偷春 送别 逆流渡船',
     proofs:[movie('给后来的人留一条河','无边卷-给后来的人留一条河')]}),
 topic('camera.spring','06','望春 · 跟行、远眺与落到水面','Mayfly Petals Aurora Dewfall',
   '跟随镜头在高地和低岸分别留出前路。望春时拉开远山，进入战斗再对齐角色与出招方向。',
   spring('lens lens-fields horizon surge season sun light field-moment'),'spring-lens-follow spring-lens-fields spring-horizon spring-surge',{
     ...view('流萤渡-横屏望春'),keywords:'偷春 水面 漫游 地平线'}),
 topic('camera.scroll','06','卷内镜头 · 贴崖、追鹭与换页','Landscape',
   '从近峰绕向山背，先检查阿缺的脚和提灯，再看展翼时的冠顶和翼尖。跨页后按新锚点接续视线。',
   spring('scroll-view scroll-boom scroll-sky scroll-sky-gorge scroll-sky-heron scroll-sky-ink scroll-sky-mist scroll-sky-pine scroll-sky-pool'),
   'spring-scroll-relay spring-scroll-sky spring-scroll-sky-gorge spring-scroll-sky-heron spring-camera-composition',{...view('折鹭-极宽屏'),keywords:'偷春 回汀 双峰 减动'}),
 topic('land.paper','02','卷内纸水 · 折页、羽路与湿岩','Landscape',
   '纸面承住脚印、折痕和浅水。石脚按临水高度转色，坡松落在岩缝上，山口保留羽路。',
   spring('scroll-paper scroll-sheet scroll-folds scroll-paper-quill scroll-paper-tracks scroll-paper-leaves scroll-paper-shore scroll-paper-strata scroll-paper-cliff scroll-paper-pines'),
   'spring-scroll-paper spring-scroll-paper-strata spring-scroll-paper-pines spring-scroll-paper-leaves spring-scroll-paper-quill',{...view('折鹭-山口'),keywords:'偷春 近松 墨岸'}),

 // Movement, visual effects and authored poses have different owners.
 // Keep the mesh shared, and point each investigation to the right reader.
 topic('actor.steel','03','阿缺的剑 · 刃面与青铜护手',null,
   '从握柄轴量出刃腹和刃尖。转腕时刃面映出园光，磨口更亮，柄尾和青铜护手各留自己的质感。伸刃时短柄仍贴掌。',
   [...spring('steel marten rig marten.glb light marten-grip marten-sword'),s+'spring_marten.py'],
   'spring-rig spring-marten spring-marten-forms spring-blade-ink',{
     art:work+'阿缺-三姿.png',illustration:'正握、反握和托花 · 独立渲染',
     keywords:'偷春 CatJian 新剑 剑身 刀锋 钩刀 钩刃 柄缠 钢刃 抛光 反光 PruningHook Moonblade'}),
 topic('motion.opening','04','借势 · 擦身后翻腕接招','Aurora Dewfall',
   '反闪沿按下时的方向完成。擦身后回身挑可以接挡，动作受理、握柄转向和击停各有时钟，发生断拍时按这个次序查。',
   [...spring('slip dash marten-forms marten-sword marten-grip marten-basis'),...files('marten-motion'),...game('swordsman intent contact')],
   'spring-input spring-duel-interrupt spring-marten-bearing spring-marten-forms spring-hook-combat',{
     keywords:'偷春 借势 回身挑 反手剑 反闪 取消 转挡 输入缓冲 连斩',proofs:[take('擦身',9855),take('反握回挑',9930)]}),
 topic('motion.rocks','04','斜坡与山口 · 抬刃、卷尾、落脚','Petals Landscape',
   '低扫遇到升坡，前臂先翻出刃腹。穿过实心山口时另一套贴壁动作收钩、卷尾。定位擦岩要同时看灯腹和两只脚各踩的坡面。',
   [...spring('hook-bank scroll-wall-pose scroll-sign marten-slope marten-lamp'),...files('marten-paws')],
   'spring-hook-combat spring-scroll-wall-pose spring-marten-slope spring-marten-lamp',{
     keywords:'偷春 阿缺 新剑 钩腹 白尾 贴壁 斜闪',...view('折鹭-过门')}),
 topic('actor.pruner-cloth','03','折枝人 · 叶领、蓑袖与钩杖','Aurora',
   '沿肩带查两层叶片如何搭接，再看杖头经过袖口时留下的间隙。肩、领与枝冠共同让出面部和铜扣。',
   [...spring('pruner-tailoring pruner-tailoring-finish'),...files('pruner-cloth pruner-carving pruner-model pruner-joints pruner-skeleton'),s+'garden-fit.mjs'],
   'spring-pruner-costume spring-pruner-rig spring-pruner-tailoring pruner-costume',{
     ...view('折枝人-接钩'),keywords:'偷春 Orchardist 接钩 肩叶 叶裙 衣摆 枝冠'}),
 topic('actor.small','03','纸鸢、风里子和拆字匠','Mayfly Dewfall',
   '垂露亭的两拨来客里，纸鸢受击后压低面具，风里子随动作收展，拆字匠先落尺再合字。从演员表查动作，再按关节名找到模型。',
   [...spring('critters critters-skin'),...files('kinetics cast rimcast tributaries city.glb')],'spring-critters spring-vfx-vapor',{
     keywords:'偷春 Kite Seedling Radical 合字 印偏旁 小怪 paperDive reedFall dropSeed sortType lockCase'}),
 topic('effect.step','05','闪身 · 残影、落水与震波','Mayfly Aurora Dewfall',
   '闪步先留下起脚姿势。踩水时从承重脚扬起水珠，落地留一圈薄潮痕，震波另起一线泡沫。中心让出刀尖和脚下预警。',
   [...spring('dash marten-fx-water water-step landing-ink peal marten-fx-dash marten-fx-slip'),...game('vapor')],
   'spring-marten-fx-dash spring-vfx-vapor spring-vfx-gesture spring-follow-vfx',{
     keywords:'偷春 阿缺 水花 错身双瓣 冲刺 刀光 回澜',proofs:[take('反闪落地',319),cues('跃过花池',101.48)]}),
 topic('effect.ink-step','05','画师 · 入墨与破隐','Landscape',
   '画师没入墨线后，水纹还指着他的位置。看石屏截在哪一段，瞄准落笔处打断。过了墨桥也要等悬针真正收笔。',
   [...spring('ink-step brush-sight paper-ink duel-writing writing-state'),...files('brush paint'),...game('intent')],
   'spring-ink-step spring-paper-sight spring-duel-writing',{...view('无边卷-读招'),keywords:'偷春 Shanshui 隐身 悬针 墨桥 现形'}),
 topic('effect.wake','05','白渡 · 听水回纹与崖燕','Landscape',
   '问路先显方向，再在纸面铺出回纹。薄线沿岩沿截断。开山后燕群从侧崖掠出，山响、羽风和穿口爪声按同一次起飞对时。',
   spring('scroll-wake scroll-wake-brush scroll-wake-rim scroll-wake-step scroll-wake-swifts scroll-wake-pass scroll-pass-audio'),
   'spring-scroll-wake spring-scroll-wake-pass spring-scroll-wake-flight spring-scroll-wake-swifts',{
     ...view('折鹭-越峰'),keywords:'偷春 听水 回声 白羽 折鹭 余波'}),
 topic('story.flower','01','花心、字帖与尾尖的白花','Petals Aurora Dewfall',
   '第七瓣刻着向阳的提示，字帖里少了「回」的最后一横。折枝人问水里少了什么，先看阿缺摊开的爪，再看尾尖。还花后去庭北取信。',
   [...spring('beat story keepsake print performance'),...files('paperstage petal-workbench dew-copy')],
   'spring-beat-contract spring-beat-paper spring-story spring-story-post',{
     art:gallery+'06b-阿缺-露馅.png',illustration:'早期造型 · 画册对照',keywords:'偷春 瓷貂 七瓣向阳 字帖 回字 尾花 露馅 还花',
     proofs:[take('调花心',4221),take('还花与取信',14307),take('字帖里的爪印',18276)]}),
 topic('story.fields','01','山图地标 · 风骨坪与晒色滩','Petals Mayfly Dewfall',
   '从园内山图切换高地和浅滩。两处只标步行路线，收起时恢复原选点。纸燕的去向与绢上浮出的船或灯，会改写对应说明。',
   spring('paths-guide atlas-trail field-ink fields survey-banks survey-route kite petal-drift'),
   'spring-map-guide spring-survey spring-survey-banks spring-atlas-trail spring-detour-text',{
     ...view('山图-朝颜园'),keywords:'偷春 WindField DyeFlat 寻路 旧标记 纸燕 白山茶'}),
 topic('land.grass','02','风口 · 芦苇、路标与衣角','Petals Mayfly',
   '高地的草浪按坡肩传过来。耳缘、衣角和尾尖响应同一阵风，刀尖和脚掌仍按原姿势落位。路标与水中倒影共用时钟。',
   spring('landmarks reeds wind windfield wind-sample marten-fields field-banks field-joins fields'),
   'spring-windfield spring-reeds spring-reeds-sites spring-wind spring-marten-fields spring-landmarks spring-landmarks-geometry spring-map-windfield',{
     ...view('斜俯-七瓣'),keywords:'偷春 风骨坪 风场 高地 芦苇'}),
 topic('land.dawn-water','02','渡口 · 晨光、树隙与水车飞沫','Mayfly Aurora Dewfall',
   '看渡口深水的颜色如何接上倒影，再看晨光穿过树隙。低路水车上方的瀑布越过实岩边缘、分股落水，岸上可见水雾。',
   spring('current caustic spill veins sun water season light warm survey-banks'),
   'spring-caustic spring-spill spring-estuary-air spring-season spring-warm spring-gesture',{
     ...view('08-望春-水浪与湿石'),proofs:[take('灯下望春',1045),take('回到流萤渡',20146)],keywords:'偷春 望春 晨光 雾色 焦散 瀑布'}),
 topic('land.ink-ridge','01','纸桥与双峰 · 峰脚如何打开','Landscape',
   '对照卷页交界的地高和山脚轮廓。开山先把中央折缝压入纸面，再错开两岸。检查高地、开口和绕行时，栖台始终留在原处。',
   spring('scroll-land-crease scroll-land-pages scroll-land-crags scroll-uplands scroll-land scroll-terrain scroll-bridge scroll-wash'),
   'spring-scroll-land spring-scroll-land-pass spring-scroll-land-crease spring-scroll-land-crags spring-scroll-terrain spring-scroll-uplands',{
     ...view('折鹭-回望'),keywords:'偷春 开山 折鹭 地形 栖台 山根 碰撞'}),

 // First city. The thirteen-room plan remains useful even where a later
 // mode has replaced a bridge, an encounter, or the way out of a room.
 topic('land.classic','01','旧城 · 十三处与二十座桥','Docks Steps Chapel Hollow Grove Furnace Haven Hunt Spire Crypt Mirror Bower Crown',
   '沿沉舟埠向北走到百灯阶，林地和铸场分列两翼。先查平面图的桥宽、地坑与喷口，再对照角色能走到的位置。',
   [...game('plan land terrain terrain-skin terrain-stage embernight.glb'),...studio('ground.py streets.py')],
   'world assets',{masters:original('Docks Steps Grove Furnace Haven Crossings'),version:'经典版',keywords:'初代 旧城 地图 区域'}),
 topic('story.vigil','01','守夜堂练刀与葬金窟血契','Chapel Hollow Docks',
   '一条支路在铜像前练接招，另一条在金匣前立血契。练习按实际命中记进度，换键后同步看招式说明。',
   game('training libretto journey bindings catalog'),'world combat control-teaching',{masters:original('Chapel Hollow'),keywords:'经典版 旧铜像 无主金匣'}),
 topic('actor.pilgrim','03','持刀旅人 · 旧城骨架','Docks Steps',
   '查旅人的原始轴心、握刀与衣摆，再对照潮骨的鞋跟、鞋尖和踏地采样。行山人与阿缺另有独立骨架。',
   [...game('rig pivots embernight.glb'),...tide('stride-contact stride-plant'),...studio('cast.py stage-model.mjs')],
   'assets stride-contact164 tide-stride-plant177',{...model('18-hero'),masters:original('Pilgrim'),keywords:'经典版 Pilgrim 旅人'}),
 topic('actor.classic','03','绯羽、镜中人与长夜司钟','Spire Mirror Crown Hunt',
   '赤羽台有飞回的纸羽，倒悬廊有镜中人。查首领出场顺序、出招尺度和第二阶段时，按模型键对照旧城转轴。',
   [...game('catalog opposition pivots anticipation'),...studio('guardians.py')],'assets combat telegraph',{
     masters:original('Spire Crane Mirror Warden Crown Hound Hunt'),keywords:'经典版 食灯獒 Hound Crane Glass Warden 长夜司钟'}),
 topic('story.crown','01','家书与碑名 · 旧城结局','Crypt Bower Mirror Crown',
   '灰王陵有并排的两个名字，听风庭留着一封没寄出的信。裂钟前的回答和黎明回信都从章节台词查起。',
   game('libretto journey menus catalog'),'world interface',{masters:original('Crypt Bower'),keywords:'经典版 晨钟 断索 还信 回音'}),
 topic('motion.technique','04','旅人刀谱 · 蓄力与回澜','Chapel Haven',
   '招式表给出受理与命中时点。先查旅人的动作切换，再查刀谱演示和练习提示是否指向同一击。',
   [...game('swordsman combat-stride catalog training'),...tide('techniques collection')],'combat combat-stride tidal-folio',{
     keywords:'经典版 潮骨 回澜 追斩 踏月'}),
 topic('effect.telegraph','05','共用预警 · 落点与弹反',null,
   '将敌方起势、受击方向和反击确认分开查。近距离重叠时比较判定轮廓、刀光与真实接触点。',
   game('warnings anticipation contact strike-read strike-mark combat-feedback vapor'),'telegraph combat-feedback readable-motion',{
     keywords:'弹反 受击 削韧 蓄力'}),
 topic('system.controls','04','输入与招式说明',null,
   '键名、手柄动作和改键界面共用布局。换绑后核对游戏提示、教学与离线按键表。',
   [...game('bindings layout remap controller intent menus'),s+'guide.mjs'],'controls control-editor control-handoff guide',{
     keywords:'键盘 手柄 改键'}),
 topic('camera.street','06','街道跟随与锁敌','Docks Steps Haven',
   '角色折返时从街道位置重算取景。手动锁定、切目标和放开锁定分别查，避免用旧目标纠正新方向。',
   [...game('street-frame street-route lock-memory target-relay theatre'),...tide('harbor-handoff')],
   'street-frame ebb-focus34 ebb-aim',{keywords:'上城 跟拍 镜头 锁敌'}),

 // Upper tide. Four correspondence routes, three inlet guardians and
 // the early rescue have independent world and performance entry points.
 topic('land.harbor','02','沉舟埠 · 卸货栈与低码头','Docks',
   '从开场栈桥走到低处的卸货台。查湿木、雨棚和吊架，再沿西侧门洞走向货道。屋顶隐去时仍保留真实墙脚。',
   [...tide('harbor-stage harbor-layout wharf-set wharf-survey wreck-bank wreck-lines wreck-hoist'),...studio('harbor101.py wharf97.py dock_props.py')],
   'harbor-workline101 wharf97 tide-harbor-handoff',{...survey('01-dock'),masters:upper('Wharf Harbor'),keywords:'潮骨 开场 西货道'}),
 topic('story.half-seal','01','半枚货签 · 从救船到汤摊','Docks Steps Haven Sounding',
   '码头东桩留下半枚印，西桩可练应声钟。到无眠集找热汤摊合签，再翻碗底去退潮台。',
   [...tide('first-fork first-fork-set firstbell-stage first-motion'),...files('receipt receipt-sill receipt-stroke under-ledger'),...studio('first_fork93.py receipt41.py firstbell25.py')],
   'first-fork93 first-motion98 ebb-homeward41 ebb-firstbell',{keywords:'潮骨 归潮半印 货签 救船 汤摊'}),
 topic('land.well','01','百灯阶 · 转桥和桥下货道','Docks Steps Haven',
   '手轮改变桥面朝向。沿桥脚下到铜管，敲响回声后再核下层通路与上层桥的回程。',
   [...tide('turning-well well-layout well-span well-chart well-quays well-throat well-runnel well-wear well-lock pipe-echo ground'),...studio('pipe_echo94.py')],
   'turning-well turning-well-guide pipe-echo94 tide',{...survey('02-bridge'),masters:upper('Tidemill Locks'),keywords:'潮骨 转井 潮枢 回敲'}),
 topic('land.port','01','半船巷 · 绳场与泊潮坞后门','Docks Keel',
   '沿绳场穿过有顶工棚，通往半船巷与泊潮坞。先核门闩和回头路，再找煨木、托木和船肋合榫处。',
   tide('port-quarter port-quarter-stage ropewalk-way ropewalk-bank ropewalk-court ropewalk ropewalk-curtain keel-yard-way keel-fit keel-fit-bench'),
   'port-quarter104 tide-ropewalk tide-keel-fit',{...shore('半船巷-倒退托木'),keywords:'潮骨 半船巷 煨木 绳场'}),
 topic('land.grove','02','月葬林 · 借桩卸索','Grove Ink',
   '曳索工出钩时，让湿绳绕到木桩背面。查树根、井沿和净空的关系，再核纸翼经过树冠时的视线。',
   [...tide('grove-land grove-arbor grove-clearance grove-bank grove-well-tone grove-read haul-set haul-cue foes'),s+'haul95.py'],
   'tide-grove-set tide-grove-read grove-well-tone160 haul95',{masters:upper('Hauler Leaf Snail'),keywords:'潮骨 Hauler Leaf Snail 背灯螺 折纸蝠 哑钟'}),
 topic('actor.hound','03','食灯獒 · 熄灯与撞柱','Hunt Grove',
   '进门先看双爪落地，熄灯后看它低头冲锋。提灯、撞柱和喘息各自有表演，兽门前的坡面另核。',
   tide('hound-motion hound-stage hound-arrival hound-cue hound-vent hound-frame beast-apron oil-works foes'),
   'hound-performance ebb-hound-paws121 tide-hound-vent tide-beast-apron132',{...survey('03-hound'),masters:upper('city/Hound city/Hunt'),keywords:'潮骨 Hound 食灯兽'}),
 topic('story.sluice','01','守闸双生与东堤退水','Hunt Haven',
   '看纸伞与扇面各自的落点。獒战取胜后沿干路回城，查堤上手轮、低岸水势和无眠集入口的先后。',
   [...tide('east-dyke east-dyke-set dyke-inspection dyke-grove-stand sluice-seat sluice-motion sluice-threads gate-strikes'),s+'eastdyke74.py'],
   'ebb-east-dyke74 ebb-gate-strikes78 ebb-sluice-stage ebb-sluice-combat',{...shore('守闸-先鱼'),masters:upper('Twins Koi Brolly'),keywords:'潮骨 Twins Brolly 巡雨伞 Koi 弦尾鲤'}),
 topic('land.market','02','无眠集 · 风炉、汤桌与回城路','Haven',
   '看摊边木凳和旧吊杆的位置。回到汤桌时，座边脚印、斜坡货门和天亮后的摊面有各自的场景入口。',
   [...tide('haven haven-hearth haven-supper haven-berth haven-paving haven-refit market-dawn-set town-stage town-layout'),s+'marketdawn48.py'],
   'haven town-link101',{...survey('04-market'),masters:upper('Market city/Haven'),keywords:'潮骨 热汤摊 天亮'}),
 topic('land.keel','02','泊潮坞 · 敲钲请负舟公','Keel',
   '船坞下有工作面，上有阁楼。摇响船钲后看船影横移和拖缆，两阶段共用这片泊位。',
   tide('keel-yard keel-yard-bank keel-yard-hull keel-yard-loft keel-yard-raft keel-yard-way inlets encore foes'),
   'tide-keel-yard tide-keel-raft tidal-rivals',{...model('19-beasts'),masters:upper('Keel Ark Barge Raft'),keywords:'潮骨 Ark 负舟公 船钲'}),
 topic('land.wash','02','洗月汀 · 寻找照水鹿','Ink Grove',
   '汀口点湿石砚，水面映出奔鹿。检查浅滩与倒影时分别看汀口变窄的位置、两块墨石和北面的出口。',
   tide('ink-wash-stage ink-wash-land ink-shore ink-threshold ink-wash ink-wash-read willow-bend inlets encore'),
   'tide-ink-wash tide-ink-pilot tide-ink-shore',{masters:upper('Ink Hart Nib'),keywords:'潮骨 Hart 照水鹿 鹿影 Nib 墨团狸'}),
 topic('story.inlets','01','三处邀战 · 雨轮、船钲与石砚','Loom Keel Ink',
   '从百灯阶向东拨雨轮，在听雨楼找织电伶。三处邀战各查最初的应答、第二幕和中途撤回后的结算。',
   tide('inlets bills errands encore foes threads playhouse'),'tidal-rivals tidal-journey',{masters:upper('Loom Weaver'),keywords:'潮骨 Weaver 织电伶 Ark Hart'}),
 topic('story.west','01','墨泽 · 寄不出的信','Bamboo Scribe Falls ReedHall',
   '苦竹坡的风铃摇落纸雁，寄书院交来退信。到逆瀑潭扳倒流阀，在雁归台松开雁线。',
   [...tide('backwash backwash-set falls-survey errands wards'),...studio('backwash55.py ravine58.py')],
   'city-walk tide-backwash55 tide-falls58',{masters:upper('Bamboo Scribe Falls ReedHall'),keywords:'潮骨 西岸 第七只雁'}),
 topic('story.south','01','舟乡 · 水纹白瓷','Beacon Kiln School Ferry',
   '校准回潮灯塔，再封百瓷窑。水上学堂有两个圈起来的乳名，摆渡人手里有两张回程票。',
   [...tide('wards errands town-threshold-stage town-layout'),s+'wards.py'],'city-walk tidal-world',{
     masters:upper('Beacon Kiln School Ferry'),keywords:'潮骨 南岸 摆渡人'}),
 topic('story.east','01','霓川 · 雨线月票','Signs Tram Glass Radio Drums',
   '沿千招巷合闸，在玻璃温室折射月光，去听雷台引雷。乘雨线到击鼓坊后还能搭回程车。',
   [...tide('errands wards route scenery'),...studio('wards.py tide/Station.sculta')],'city-walk tidal-journey',{
     masters:upper('Signs Tram Glass Radio Station'),keywords:'潮骨 东岸 车站 雨轮'}),
 topic('story.north','01','灯城 · 灯下的药','Drums Pharmacy Sluices Opera',
   '击鼓坊有回拍，夜药铺留了第二包药。倒流闸换配重，天灯戏楼看屋檐沉下去。药船的开口另查北栏。',
   tide('medicine-skiff errands wards town-clearance upper-procession upper-craft'),'city-walk medicine-skiff',{
     masters:upper('Drums Pharmacy Sluices Opera'),keywords:'潮骨 北岸 药师 药船'}),
 topic('system.tide-map','01','潮骨 · 上城夜图与同行章',null,
   '夜图按实测街道投影。缩放与点选只改变观察位置，同一页还能转到行囊看同行章、衣装和招式图。',
   tide('atlas cartography folio collection wardrobe chronicle-menu root-chart survey'),'tidal-folio pause96 city-walk',{
     keywords:'夜图 行囊 同行章 整备'}),

 // Lower tide. Place ids follow the route book rather than the name of a
 // texture or a model. The return leg and the associated optional visit
 // share their actual site with the main journey.
 topic('system.delta','01','退潮层 · 六岸夜图与支流','Sounding DryHeart',
   '从退潮台看六道出口。每条街的去路、回路和未通行的原因都在同一份地点表里，支流另列入口及回岸条件。',
   [...files('delta tributaries survey chart chart-markers crossing shore-chart river-map'),...studio('delta.py chart-book.mjs')],
   'ebb-atlas32 ebb-journey ebb-river-map ebb-guidance',{keywords:'潮骨 退潮层 六岸 地图 门槛 夜图'}),
 topic('land.sounding','02','退潮台 · 碗沿和鱼肚里的船','Sounding',
   '下行先看碗沿断口，再看码头台阶。鱼腹、船帆和摊棚共用这片潮地，两条西街从摊前分开。',
   [...files('sounding-market sounding-estuary sounding-lane sounding-sail sounding-carp sounding-paving river-inside.png market-shale.png bowl-director bowl-print bowl-sight'),...studio('bowl26.py marketdawn48.py')],
   'ebb-bowl ebb-sounding-market ebb-sounding-catch ebb-sounding-sand',{
     ...shore('退潮台-鱼肚里的船'),masters:stage('26-碗下潮图','UnderBasin UnderRubbingSlate'),keywords:'碗下潮图 市集 下行'}),
 topic('story.ferries','01','六岸 · 过桥与摆渡','Sounding Washbank Wick Silt Crust Catch Dust',
   '桥头的岸牌标出方位。各岸的短课决定能否摆渡，过岸后还得自己走完当地的路、应战和返回。',
   [...files('ferry skiff bank-layout bank-cues bank-sight shore-signs-set banks'),...studio('shores69.py shore70.py')],
   'ebb-ferry ebb-shore-signs69 ebb-skiff ebb-bank-pearl',{...survey('05-hub'),keywords:'退潮 过河 渡船 岸牌'}),
 topic('story.workshop','01','工坊 · 换件与刀意','Sounding',
   '留白签在避开墨迹后回气，落羽钩抢手断招，瓷炉盏把灯油接到下一次命中。购入、佩用和重读共用同一份库存。',
   files('armory workshops forge postdesk kinetics'),'ebb-armory ebb-crossplays',{keywords:'留白签 落羽钩 瓷炉盏 武具 信物'}),
 topic('story.letters','01','六封回信 · 退潮台家宴','Sounding',
   '在寄件桌核对写信人和收件的岸。取信、认出笔迹、送达是不同的进度，送齐六封信才能摆下家宴。',
   files('postdesk postmark parcel children hand-offer testimony market-advice'),'ebb-post ebb-hand-offer ebb-guide-offer',{
     ...shore('退潮台-泊船待客'),keywords:'寄信 取信 家人 饭桌'}),
 topic('actor.anchorite','03','掌钟人 · 第七只碗','DryHeart',
   '四岸归来便能叩门。掌钟人借已归岸的招式，归来顺序也写入应声。走外廊时看铜轨，收尾时看桌上留空的座。',
   [...files('seventh-score anchorite-pose belltower bell-threshold bell-threshold-set seventh-listening seventh-seat seventh-sights'),s+'threshold37.py'],
   'ebb-bell37 ebb-anchorite ebb-seventh ebb-seventh-seat165',{
     masters:stage('37-六响照名','SixBanksStoneLeads SixBanksWaterSlate'),keywords:'Anchorite 六响照名 借招 钟室'}),
 topic('story.reply','01','钟室 · 应声与留名','DryHeart Sounding',
   '按应声次序看铜件合拢，等钟舌落下再读答复。桌边的纸页由手移到笔下，笔尖走过才留下墨痕。',
   [...files('answer-set answer-score record-hand record-hand-set farewell farewell-set'),...studio('wake28.py namehand76.py')],
   'ebb-answer-assembly157 ebb-answer-gesture ebb-record-hand76 ebb-wake28',{
     masters:stage('28-末灯归位','WakeDesk WakeSkiff WakeTable'),keywords:'收尾 末灯归位 登记簿 结局'}),
 topic('actor.apparitor','03','留影师 · 幕后三场','DryHeart',
   '从钟室接过快门线进入暗房。绕到原影背后，在移动的胶片缺口里穿行。再洗一张会记录次数和用时，保留原结局。',
   [...files('filmstage photometry darkroom-cues darkroom-set filmprint postdesk'),...studio('darkroom67.py negative_cast.py')],
   'ebb-negative ebb-darkroom-edge67',{keywords:'Apparitor 暗房 快门 洗印 幕后 Pinhole 见光兔 Reelrunner 片盘蜈'}),

 // 墨坊、纸燕驿
 topic('land.ink-quay','02','墨坊 · 漂书和砚阵','Washbank Blotter Album',
   '漂书汀的湿纸能捞起来看。循两条岔路到砚脊桥和百扇洄，分清抱砚龟的壳与护住同伴的墨弧，再看脚下追来的红印。',
   [...files('ink-quay ink-quay-lanes ink-quay-read ink-quay-fan wash-shelf wash-landing wash-reading wash-soak ink-channel'),...studio('ink_workshop.py ink19_cast.py')],
   'ebb-wash-shelf124 ebb-ink-quay ebb-ink18 ebb-ink-channel',{
     masters:stage('18-墨坊','FanPress PaperDryer ScrollKeel'),keywords:'墨坊 游墨 Tadpole 纸鸢 Kite 朱印童 Stamp 抱砚龟 Inkstone'}),
 topic('story.docket','01','墨坊 · 被划掉的收据','Registry NameEaves',
   '朱批使第二印会转向，跟白槽换位。读过收据背面，可将原纸交还家人或登记那一字。带纸穿过笔架后的月门，在木夹边续读。',
   [...files('docket docket-sight paper-home paper-home-layout paper-home-set paper-home-sight'),...studio('docket29.py nameeaves31.py')],
   'ebb-docket29 ebb-name31 ebb-paper-silk125',{
     masters:[...stage('29-断印留名','DocketPrintingPress DocketReceipt'),...stage('31-藏名檐','NameEavesArch NameEavesMarker NameEavesRack')],keywords:'墨坊 NailSeal 朱批使 断印留名'}),
 topic('story.ink-road','01','墨坊 · 白页留路与借墨','Proof Landscape',
   '在白页渡用三道墨痕练习找留白。入卷后看水墨大师的笔路，借地上残墨过画中关口。这里收录潮骨原章。',
   [...files('paper-road proof-press proof-dye proof-stage paper-director paper-sight ink-borrow ink-sight ink-witness-set'),...studio('paper27.py paper60.py')],
   'ebb-proof-press ebb-ink-witness60 ebb-ink-natural61',{
     ...survey('06-ink'),masters:stage('27-白页无声','RiverFoldLesson RiverPaperWeir'),keywords:'墨坊 水墨大师 画师 Shanshui 白页无声 墨桥'}),
 topic('story.post-flight','01','纸燕驿 · 绳路与失字','Eaves KiteYard Posthouse Cutcloud',
   '避过回信燕的折返，在风筝坞把燕尾绳折进红窗。穿过缺角纸口去裁云闸，赶在燕尾夫人合字前剪断偏旁之间的线。',
   [...files('postflight postflight-set kite-yard-set post-sluice post-packet posthouse-letter-set swallow-actors swallow-duet swallow-letter swallow-letter-set'),s+'eaveslanes46.py'],
   'ebb-kite-yard ebb-postflight141 ebb-post-packet286 ebb-postal-cut179 ebb-swallow-letter189',{
     keywords:'纸燕驿 Postmistress 燕尾夫人 Forktail 回信燕 Radical 拆字匠'}),

 // 灯戏、琉璃市
 topic('land.wick','02','灯戏 · 灯芯巷到染纱池','Wick Wings Tint',
   '从巷里的灯架辨认高跷鬼，走到侧台留意慢半拍的影子。转灯能拦住牵人的线，抵达染纱池后横穿金线。',
   [...files('wick-yard wick-silk wick-trough wick-trip wick-company backstage backstage-set shade-lamp shade-lamp-set theater-shadow'),s+'shade51.py'],
   'ebb-wick-yard ebb-wick-company ebb-shade-lamp ebb-backstage-carrier210',{
     keywords:'灯戏 Stilt 高跷鬼 Tassel 长穗灯 Drifter 走影童 Dancer 双面扇'}),
 topic('actor.jury','03','判影官 · 灯背与面具','Judges',
   '第一盏灯照出面具后的掩护面。灯位属于场地，折影和换面跟随判影官的动作。查重入差异时，从入场短戏和首次判词分开看。',
   files('jury-director jury-lamp-set jury-set jury-mask jury-mask-set jury-fold jury-shift jury-sight jury-pose jury-coda'),
   'ebb-jury115 ebb-jury-masks ebb-jury-fold ebb-jury-shift122 ebb-jury-portrait',{
     ...survey('07-court'),keywords:'灯戏 ShadowCourt 面罩 披巾 判词'}),
 topic('land.apron','02','灯戏 · 藏戏仓和台下机关','Props Apron',
   '沿戏仓灯架找熄灯顺序，错拍后看哪盏重新亮起。戏楼两边有刹轮，幕布背后留了一条回程路。',
   files('prop-room-stage prop-room-lamps prop-room-rinse prop-room-terrace theater-yard theater-stoop apron-workboards apron-brake apron-brake-set apron-fly'),
   'ebb-prop-house ebb-prop-terrace ebb-theater-yard ebb-apron-brakes',{keywords:'灯戏 灯架 刹轮 幕后'}),
 topic('actor.strings','03','千丝主 · 二重落幕','Apron',
   '看千丝主左右手的起势，分清两次落幕。冲断青线能掀开一侧，机关朝向和帘布轮廓都从这一拍读取。',
   [...files('strings-pose duet duetstage working-curtain stage-weights theater-set'),s+'silkplayers.py'],
   'ebb-strings-combat-read ebb-working-curtain134 ebb-stage-weights212 ebb-duet',{
     keywords:'灯戏 Strings 剪线 青线 戏偶'}),
 topic('story.lightwell','01','琉璃市 · 熔珠与双影','GlassShed Lightwell',
   '在吹珠棚把回弹的亮珠带入槽内。到了双影井，让旧影留在一侧，自己站上另一束光。留下的影像沿用当时站位。',
   files('glass-runnel glass-sight glass-gesture glasshouse-set marquetry silver-return silver-return-set workshops'),
   'ebb-glasshouse-combat ebb-glass-freight ebb-lightwell-portrait297 ebb-silver-return148',{
     keywords:'琉璃市 镀银守宫 Gecko 采珠仙 Bead 留影'}),
 topic('actor.mirror-moth','05','千面蛾 · 一对折镜','Manyfaces Frit',
   '镜窗先合成一对，随后有单独落下的一扇。跟踪石柱反射出去的光，避开晚到的镜边，离窖去碎镜坊还会遇到折返线。',
   files('silver-pane silver-prism glasshouse-set glass-sight'),
   'ebb-mirror-panes79 ebb-silver-prism147 ebb-glasshouse-combat',{keywords:'琉璃市 MirrorMoth 折镜 反射'}),

 // 瓷窑、夏雪汀
 topic('land.porcelain','02','瓷窑 · 泥沟与六片干台','Silt Spin Biscuit',
   '淘泥沟的泥浆和干台沿同一条水渠铺开。沿干台避过轮迹，穿过中沟先看冷石落点。素烧间的砖卫能被引到同一直线上。',
   [...files('porcelain-yard porcelain-ground porcelain-headworks porcelain-launder porcelain-crossing porcelain-cue pottery-slip-paint potters-slip.png'),...studio('pottery.py kiln99.py kiln100.py')],
   'ebb-porcelain-yard ebb-porcelain-cue ebb-porcelain-floor ebb-potter-house',{
     keywords:'瓷窑 Shard 碎釉虫 Bellow 炉风囊 Wheel 疯陶车 Brick 窑门卫'}),
 topic('actor.kiln-ox','03','负火青牛 · 三道炉口','Flue',
   '北炉进气后，吊起的瓷件先松开。对准场中炉口引青牛穿行，等白角亮再侧闪。炉口位置和撞入结果可以一起追查。',
   [...files('flue-director flue-floor flue-floor-set flue-yard flue-performance duet duetstage'),s+'flue62.py'],
   'ebb-flue-arrival63 ebb-flue-floor62 ebb-duet',{keywords:'瓷窑 KilnOx 冲撞 白角'}),
 topic('actor.glazier','03','金缮婆 · 冷釉缺口','Shardgate Vitrify',
   '过金缮阶先等碎片吹尽。庭里的铜渠留有干口，第二阶段两道釉弧向内收时，从没有刷上金釉的两端走。',
   [...files('glaze-court glaze-court-set glaze-draw glaze-run kiln-trace kiln-trace-set kiln-way'),...studio('seam65.py glaze66.py')],
   'ebb-glaze-court66 ebb-glaze-draw162 ebb-glaze-run ebb-kiln-trace65',{
     ...survey('08-porcelain'),proofs:[{title:'金缮婆 · 模型对照',path:model('26-glazier').art}],keywords:'瓷窑 Glazier 铜渠 金线'}),
 topic('story.tea','01','夏雪汀 · 从茶篓到晒青匾','TeaBarges Wither TwinPots',
   '鲜叶要从竹匾一端走到另一端才能摊薄。沿坡上到悬壶泉，用五合壶和三合壶分出四合水。茶篮只跟着这次行程。',
   files('tea-service tea-atlas tea-field.png tea-hill tea-drying tea-saddle tea-kiln-way pots-layout pots-set workshops'),
   'ebb-tea-terrace ebb-tea-saddle127 ebb-tea-kiln163 ebb-pots129',{
     keywords:'夏雪汀 LeafFrog 叶背青蛙 TeaLady 抱壶茶婆 五合 三合 四合 量水'}),
 topic('actor.brewer','05','煮雪翁 · 蒸汽封井','Simmer',
   '铜壶口指向下一道蒸汽，脚下的浮叶能避过封井的一拍。井栏和灰架占着老位置，扩出的茶棚要给人留路。',
   files('simmer-service simmer-window simmer-course simmer-ladle tea-well kettle-yard well-steam-sight'),
   'ebb-simmer ebb-well-steam ebb-kettle-yard128',{keywords:'夏雪汀 Brewer 茶汤 浮叶'}),

 // 冰渡、鲸骨船厂
 topic('land.frost','02','冰渡 · 雪脊和漂灯','Crust Moraine Float',
   '从初霜湾沿脊上行，借坡错开冰角和悬冰。湖面的两道旧脚印会依次发作，第一道可能早于狐扑。',
   files('summit-road summit-pass summit-stage summit-snow summit-marks floe-road floe-stage floe-motion floe-sight winter-banks'),
   'ebb-summit-route ebb-floe-lake ebb-floe-combat',{...survey('09-ice'),keywords:'冰渡 Otter 白水獭 Icicle 悬冰鸟 Musk 冰角麝 Fox 履霜狐'}),
 topic('actor.wolf','03','曳星白狼 · 炉前爪印','Muzzle',
   '看低头的白狼连扑两次，沿冰面爪印判断延迟落点。塔台的炉座、滑索和爪痕分别在岩面、索具和出招画面里定位。',
   files('wolf-cairn wolf-cairn-pose wolf-cairn-furnace wolf-cairn-tackle wolf-cairn-track wolf-cairn-read wolf-sight'),
   'ebb-wolf-cairn-stage ebb-wolf-cairn ebb-wolf-sight',{keywords:'冰渡 WhiteWolf 冰上连扑'}),
 topic('actor.bride','03','冰娘 · 双炉回火','Snowdrift Crystal',
   '盐雪台的三组嵌纹对应地面的点。礼堂里先到实线暖炉，再跟着换炉的次序解霜，留意旧炉重新亮起。',
   [...files('ice-relay ice-sight ice-hearth-set salt-rite-set snow-chapel snow-chapel-veil snow-chapel-tracks winter-cable'),...studio('ice_hearth36.py ice_knot75.py')],
   'ebb-salt-rite ebb-ice36 ebb-snow-chapel ebb-winter-cable289',{
     masters:stage('36-双炉','SnowChapelHearth'),keywords:'冰渡 SnowBride 暖炉 冰花'}),
 topic('land.airlock','01','鲸骨船厂 · 四索移箱','Keelbone Airlock',
   '鲸骨滩的背匣蟹会横着走。到水密舱从舱外牵索，利用舱肋截停浮箱，把它留在封槽。查牵错一索时的导轮与去路。',
   [...files('airlock-haul airlock-layout airlock-jig airlock-set keel-strand keel-strand-crab keel-strand-paint'),s+'airlock81.py'],
   'ebb-keel-strand ebb-airlock-haul ebb-airlock-float81',{
     masters:stage('81-水密合页','AirlockCleat81 AirlockCradle81 AirlockFloat81 AirlockKeelStop81 AirlockTowline81','Sculta'),keywords:'鲸骨船厂 CaseCrab 背匣蟹 舱肋 浮箱'}),
 topic('actor.whale','03','铜肺鲸 · 铜肋藏潮','Bronchus',
   '吸气横移，吐浪时找铜肋的背水面。除正面扇浪，还有一道横着走的压力脊。阀旁的寄笺机沿旧进纸口送信。',
   [...files('whale-pressure whale-motion whale-crosswash whale-wake whale-slip whale-baffle-set lung-letter lung-letter-set'),...studio('whale80.py lung_letter82.py')],
   'ebb-whale-pressure80 ebb-whale-crosswash169 ebb-whale-slip ebb-lung-letter82',{
     ...survey('10-whale'),masters:[...stage('80-铜肋藏潮','WhaleBaffleOpen80 WhaleBaffleTight80','Sculta'),...stage('82-铁肺寄笺','LungLetter82 LungPaperFeed82 LungStitch82','Sculta')],keywords:'鲸骨船厂 BrassWhale 铁肺寄笺 背水'}),
 topic('land.gills','02','鲸骨船厂 · 鳃轮和鲨尾','Gills',
   '封住水密舱的浮箱才让鳃轮转动。穿过井边两座机脚，看磷光鲨拐弯时铺下的尾迹，泡沫会晚一步涨起。',
   [...files('gill-house gill-house-pump gill-house-wash gillwheel-geometry gillwheel-set gillrace-print shark-wake'),s+'gillwheel171.sculta'],
   'ebb-gillwheel171 ebb-gill-house ebb-shark-wake83 ebb-gillrace-print292',{
     keywords:'鲸骨船厂 GlowShark 磷光鲨 水轮'}),

 // 机渠、守岁市
 topic('land.machine','02','机渠 · 倒擒闸与配重塘','Catch Winder Counter',
   '错过棘轮还可以等它转回来。进井后提防发条的第二次弹起，到配重塘看磁芯提砣和摆锤扫过的实线。',
   files('catch-house catch-gate catch-motion catch-sill catch-cue machine-guide machine-set machine-cut counter-scale counter-scale-sight'),
   'ebb-catch-house ebb-catch-combat ebb-machine-guide ebb-machine-cut116',{...survey('11-machine'),keywords:'机渠 Cog 小啮轮 Spring 铜簧雀 Magnet 司南螺 Pendulum 摇摆人'}),
 topic('actor.rook','03','走城车 · 直角行棋','Turret',
   '车身沿直角线进退，沿对角接近时还要避开前后错落的两排轮齿。堡侧的修车台和排水槽能帮助定位转身点。',
   files('rook-pose rook-ratchet rook-rack-sight rook-bastion rook-bastion-drain rook-bastion-way rook-yard'),
   'ebb-rook117 ebb-rook-ratchet167 ebb-rook-bastion ebb-rook-rack-sight',{
     ...survey('12-rook'),proofs:[{title:'机渠 · 机关模型',path:model('20-gears').art}],keywords:'机渠 GearRook 棘轮 棋车'}),
 topic('story.pendula','01','摆渡渠 · 三次牵缆','Pendula',
   '先用倒转轮重放灯序。试转只收紧余缆，跟着灯序真牵三次才能把船拉回来。渠边齿轮和船缆各有落点。',
   [...files('pendula-rite pendula-rite-set pendula-pull pendula-apron pendula-bank pendula-gear'),s+'pendula71.py'],
   'ebb-pendula-rite71 ebb-pendula-ferry',{keywords:'机渠 钟摆 倒转轮 灯序'}),
 topic('actor.carillon','05','十二音师 · 反向回簧','Bells',
   '先听三声一组的节拍，最后一声留在钟圈内。反向回簧会从另一端重走先前的切线，留意风箱和簧片的动作。',
   files('carillon-reeds carillon-motion carillon-echo reed-hall reed-hall-bellows reed-hall-tone reed-hall-ways'),
   'ebb-countertone151 ebb-reed-hall ebb-reed-gallery',{...survey('13-bells'),keywords:'机渠 Carillon 回声 countertone'}),
 topic('land.watch','02','守岁市 · 四灯与两拍梆声','Firetrail HourDrum Clappers',
   '横穿跑火袄留下的火线。百灯廊里四盏灯轮番亮起，亮时才可拨动。梆子桥的双圈之间有一道能站稳的空隙。',
   [...files('lantern-arcade-way lantern-arcade-set hour-drum watchgong-set watchgong-geometry clapper-bridge clapper-fish clapper-deck clapper-shed'),s+'watchgong185.sculta'],
   'ebb-lantern150 ebb-hour-drum ebb-watchgong185 ebb-clapper-bridge ebb-clappers-watch',{
     ...survey('14-arcade'),proofs:[{title:'梆子桥 · 信后第一击',path:shore('梆子桥-读信后第一击').art}],
     masters:studies('outputs-stages/断钟长夜-潮骨-20261218-185-守岁挂锣','守岁挂锣'),keywords:'守岁市 Firecoat 跑火袄 Clapper 夜梆手 挂锣'}),
 topic('actor.lion','03','守岁狮 · 断结掀布','LongWatch',
   '狮头抬起时给自己留一步。盯住尚未点燃的火绳，用向前的轻刀打到卸货结，幕布随断结掀开。',
   [...files('lion-ensemble lion-actors lion-watch lion-rope lion-fuse-sight lion-rail year-watch-print'),...studio('lion84.py year_watch85.py')],
   'ebb-lion84 ebb-lion86 ebb-lion-rope ebb-lion-snipped291 ebb-lion-paper181',{
     ...survey('15-lion'),masters:[...stage('85-戏台留白','YearWatchDrum85 YearWatchStage85','验收'),...stage('86-前后两步','YearLion','验收')],keywords:'守岁市 YearLion 火绳 爆竹'}),

 // 星台、朝颜园
 topic('land.stars','02','星台 · 落星滩到缺月池','Dust Sight Moonpool',
   '滩头的月刃会沿回程再扫一次。穿过窥管室要辨光束的起点，再沿坡道走向缺月池。月池釉色和山脊上的石仪分开制作。',
   [...files('fallen-beach fallen-comet sight-inlet sight-mill sight-optics moon-pool moon-pool-glaze drowned-moon.png silver-basin-path moon-meridian-set moon-meridian-geometry'),...studio('skyglass35.py moon-meridian194.sculta')],
   'ebb-fallen-beach ebb-sight-mill ebb-lens-optical-cue215 ebb-moon-pool ebb-moon-instrument194',{
     masters:[...stage('35-折镜桥','SightMirrorSill SpyglassCrown StarRoofGallery StarTallyStand'),...studies('outputs-stages/断钟长夜-潮骨-20261218-195-藏影坡','缺月池石仪')],
     keywords:'星台 Comet 赤尾星 Lune 月牙妖 Lens 窥星镜 Prism 裂光棱'}),
 topic('actor.eclipse','03','蚀月人 · 明暗换边','Umbra',
   '月蚀会换边。前后两拍重叠时先看近处亮边，再辨远处的退路。归信时，纸从斜坡的模槽折起。',
   files('eclipse-pose eclipse-motion eclipse-tide eclipse-leaf-set under-moon'),
   'ebb-eclipse-double192 ebb-eclipse-pose219 ebb-eclipse-rubbing ebb-eclipse-sill218',{
     ...shore('半蚀崖-归信'),proofs:[{title:'半蚀崖 · 折信',path:shore('半蚀崖-折信').art}],keywords:'星台 Eclipse 月蚀 拓印'}),
 topic('land.sky','02','星轨廊 · 从池脊上天船','Moonpool Arcade Epicycle',
   '越过缺月池山脊，先让地线，再迎金针。走廊尽头看天船的甲板、绞盘和浸水尾鳍。青绢飞鱼与银色踏板各有独立画稿。',
   files('star-road star-road-set arcade-motion arcade-quills silver-basin-set sky-keel sky-winch sky-kite fly-away.png sky-nacre tread-silver.png'),
   'ebb-arcade-combat ebb-star-road136 ebb-moon-crest191 ebb-sky-keel',{
     ...shore('天船仪-青绢飞鱼'),proofs:[{title:'右舷绞盘',path:shore('天船仪-右舷绞盘').art},{title:'水下尾鳍',path:shore('天船仪-浸水的尾鳍').art}],keywords:'星台 船坞 飞鱼'}),
 topic('actor.orrery','03','巡天使 · 合星与外舷缆','Epicycle',
   '跟着缺口移动，给合星留一步。第二阶段靠近外舷会牵动缆桩，光圈收拢时要认清两处出口。望仔的信留在船上。',
   files('orrery-motion orrery-track orrery-shutter orrery-mooring orrery-harbor orrery-harbor-set last-shoe'),
   'ebb-orrery-harbor138 ebb-orrery-mooring139 ebb-orrery-shutter206',{
     ...shore('天船仪-望仔的信'),proofs:[{title:'四十八双鞋',path:shore('天船仪-四十八双鞋').art}],keywords:'星台 Orrery 望仔'}),
 topic('land.mayfly','02','朝颜园 · 流萤渡旧岸','Mayfly Petals',
   '沿萤灯上岸。旧渡的网架和两处门槛对应真实通道，往七瓣圃的土坡从岸边接起。翻签与东口留有实机对照。',
   [...files('mayfly-ferry mayfly-net mayfly-lamps mayfly-bank mayfly-strait mayfly-silt petal-landing'),s+'mayfly91.py'],
   'ebb-mayfly91 ebb-mayfly-net137 ebb-mayfly-ferry ebb-petal-garden',{
     ...shore('流萤渡-翻签'),proofs:[{title:'旧汀东口',path:shore('流萤渡-旧汀东口').art}],
     masters:stage('91-沿萤上岸','MayflyLampSlip91 MayflyNetRack91 MayflyPaperSill91 MayflyPetalSill91 MayflySixLamps91','验收'),
     keywords:'朝颜园 晓钟花园 挽叶螳 Mantis 风里子 Seedling'}),
 topic('story.seed','01','朝颜园 · 七瓣向阳与两岸抄字','Petals Aurora Dewfall',
   '每次转一瓣，两旁也会跟着变。映花庭的嫁接芽能从花茎斩断，边屋留有折枝人的刻字。到垂露亭看另一岸抄下的一横。',
   [...files('petal-workbench petal-workbench-set aurora-bloom grafted-bud seedhouse seedhouse-geometry dew-copy dew-copy-set'),...studio('aurora87.py petals88.py dew_copy89.py seedhouse146.sculta')],
   'ebb-petals88 ebb-aurora87 ebb-graft144 ebb-seedhouse146 ebb-dew89 ebb-seed-story',{
     ...survey('16-garden'),proofs:[{title:'晓钟花园 · 七颗金籽',path:shore('晓钟花园-七颗金籽').art}],
     masters:[...stage('87-花隙听露','AuroraBud87','验收'),...stage('88-七瓣向阳','PetalCollector88 PetalFrame88 PetalLastThread88','验收'),...stage('89-两岸一横','DewCopyDesk89 DewCopyGuide89 DewCopySheets89','验收'),...studies('outputs-stages/断钟长夜-潮骨-20261218-146-晒种边屋/模型','seedhouse146')],
     keywords:'朝颜园 晓钟花园 Orchardist 留种匣'}),

 // Side courts have their own admission conditions, not a second copy of
 // the main boss card. Keep both entrances on the joint encounter.
 topic('actor.lampcutter','03','剪灯师 · 丢帧戏院','ReelFoyer LampCinema',
   '在回片廊东边用绞柄放开封幕。进场看剪灯师留下的缺口，银版只记曝光时的位移。散场后还能去找无人认领的家书。',
   [...files('cinema film-aperture film-aperture-set film-aperture-sight silver-plate reel-warehouse reel-splice-set reel-tail reel-exit'),...studio('cinema50.py reel53.py reel176.py')],
   'ebb-reel-warehouse ebb-silver-plate172 ebb-reel-splice294 ebb-reel-tail188',{
     masters:stage('19-交岸','Lampcutter MountBinder ShadeTailor'),keywords:'灯戏 Lampcutter MountBinder 装裱匠 ShadeTailor 缝影娘 胶片 银版'}),
 topic('land.drift','02','夜航浮坞 · 三户窗灯','WharfTrestle DriftDeck',
   '从栈桥东头绞起泊船绳。船上有灯房、米铺和纸窗，三户窗灯与屋顶瓦片分层画在浮坞上，退路从船舷接回栈桥。',
   [...files('night-hull-plan night-hull-houses night-hull-ink third-watch.png patched-slates.png night-hull-route night-hull-tackle shipwright-quay haul-home.png lamplighters.png'),s+'wharf20.py'],
   'ebb-night-hull ebb-shipyard ebb-mooring59 ebb-saved-houses',{masters:stage('20-夜航浮坞','DriftDeckSolid TurtleCounterweight'),keywords:'夜航 泊船 浮屋'}),
 topic('actor.turtle','03','背城龟 · 松缆上屋','DriftDeck',
   '踩向压低的甲板松缆，浪起时借屋顶避水。龟首咬合前可以侧步让开。清场后只领一次签单，再原路回去。',
   files('drift drift-layout drift-jaw drift-refuge drift-stage drift-sight turtle-burden-pose turtle-burden-shell'),
   'ebb-drift ebb-drift-jaw113 ebb-drift-crest73 ebb-turtle-burden',{
     masters:stage('20-夜航浮坞','BackCityTurtle'),keywords:'BackCityTurtle 水淹 屋顶'}),
 topic('actor.creditor','03','赊时客 · 早到章','UnlitToll DebtStall',
   '赶在街灯点亮前到票窗盖章。赊时客撕开收据才决定进攻方向。留意柜台上的三张旧收据，交回真票再出街。',
   [...files('foil foil-layout foil-gesture foil-sight foil-stage creditor-pose ticket-furniture receipt'),s+'counterfoil21.py'],
   'ebb-foil ebb-creditor-combat-read ebb-ticket-furniture298',{
     masters:stage('21-未开市','DebtGuest NightTillParcels ReceiptCounter'),keywords:'DebtGuest 票亭 收据 作废 改账'}),
 topic('story.pair','01','墨幕渡场 · 两把剪刀','Landscape LampCinema FoldStage',
   '分别过无边卷与丢帧戏院才开门。认出两人递手的一拍，从留白穿过或断墨、剪帘。先击倒哪一人，会改变另一人的进攻。',
   files('pair pair-layout pair-sight ink-borrow cinema'),'ebb-pair ebb-crossplays',{
     keywords:'墨坊 灯戏 水墨大师 画师 剪灯师 双人 换手'}),
 topic('story.nightlock','01','夜闸 · 上游的灯与下游的药','FloodOffice',
   '提闸更夫要给上游留水，巡埠测潮人要给下游让路。锁砣先落，回水后到。盐白护石能挡水，也可以打断两人的交班。',
   [...files('lock-director lock-watch lock-layout lock-water lock-sight lock-desk lock-finish lock-yard lock-gear-seat'),...studio('nightlock24.py nightlock33.py lock_signal42.py')],
   'ebb-night-lock ebb-night-lock-yard ebb-lock-backwash249 ebb-lock-seats295 ebb-handoff33',{
     ...survey('17-duo'),proofs:[{title:'值房双人 · 模型对照',path:model('21-duo').art}],
     masters:[...stage('24-夜闸交班','GateWeight NightSluiceWorks TideGaugeKeeper'),...stage('33-夜闸值更','GateWeight LockShiftRegister TideGaugeKeeper')],
     keywords:'GateWeight TideGaugeKeeper 交班 制动 倒流'}),
 topic('actor.rulekeeper','03','回廊掌尺 · 两扇旧门槛','MeasureHall',
   '西门有双划，东门留缺口。认清旧尺朝向再折回去。回程要同时核对两处遭遇的记录，沿廊可找到留出的凹口。',
   files('folded-measure rulekeeper-pose rule-corridor folded-gallery folding-sill measure-return measure-return-set'),
   'folded-measure108 ebb-rulekeeper-combat-read ebb-folding-sill ebb-measure-return152',{keywords:'Rulekeeper 量尺 西门 东门'}),
 topic('actor.silt-warden','03','伏芦守汊人 · 听水认路','WharfTrestle ReedWeir',
   '从挂灯栈桥去伏芦堰。贴近新水痕逼守汊人回头，或用留影引他听错方向。入芦后看水，回堰时另查高架水门。',
   files('reed-hunt silt-weir reed-margin reed-set reed-return reed-return-set pole-star-tailor pole-star-motion pole-star-echo'),
   'reed-hunt110 ebb-pole-star ebb-reed-headgate155',{keywords:'SiltWarden 芦苇 留影 水痕'}),
 topic('actor.surveyor','03','校星人 · 三个星槽','Epicycle StarExchange',
   '从天船仪进入。金星指落脚处，纸星挡视线，等校星人踩实再读斩向。地面留出的金色缺口给出弹反时机。',
   files('star-exchange star-cut-floor sky-survey star-set pole-star-tailor pole-star-motion pole-star-echo'),
   'star-exchange112 ebb-star-floor293 ebb-pole-star ebb-star-tide',{keywords:'StarSurveyor 纸星 金星'}),

 // Older routes share actors and gates across districts.
 topic('actor.crypt','03','灰王陵 · 执烛人、负碑卫与咏夜者','Chapel Hollow Crypt Mirror',
   '守夜堂先见执烛人。到灰王陵看负碑卫与咏夜者并肩出场，下一拨引灯蛾和炉甲会同时逼近。',
   [...game('moth-volley catalog opposition rig'),s+'performers.py'],'world combat telegraph',{
     masters:original('Bastion Beetle Cantor Moth Shade'),keywords:'经典版 执烛人 Shade 负碑卫 Bastion 咏夜者 Cantor 炉甲 Beetle 引灯蛾 Moth'}),
 topic('actor.docklings','03','水边生灵 · 剪缆蟹与气鼓豚','Biscuit Shardgate Snowdrift',
   '剪缆蟹混在素烧间两只窑门卫中。气鼓豚在金缮阶和盐雪台都有出场，旧模型在码头机械脚本里。',
   [s+'docklings.py',s+'menagerie.py',...files('delta'),...game('catalog opposition')],'tidal-rivals ebb-journey assets',{
     masters:upper('Shears Puffer'),keywords:'潮骨 Shears 剪缆蟹 Puffer 气鼓豚'}),
 topic('story.scale','01','配重塘 · 一纸称重','Counter',
   '司南螺提砣时看摆锤扫过的实线，向侧面走或扳动铜秤卸砣。装配图里的托纸凹口与台面各有位置。',
   [...files('counter-scale counter-scale-sight machine-guide'),s+'paper_scale38.py'],'ebb-scale38 ebb-scales40',{
     masters:stage('38-一纸称重','CounterPaperScale'),keywords:'机渠 磁芯 卸砣 铜秤'}),
 topic('story.return','01','两道刻痕与三条回程路','DebtStall MeasureHall Airlock ReedWeir Lightwell GlassShed Manyfaces',
   '未开市和量夜回廊两场落定才接通低檐。水密舱合槽再过伏芦堰能上高架水门，双影井留影并过千面窖可从吹珠棚折返。',
   files('receipt measure-return measure-return-set reed-return reed-return-set silver-return silver-return-set graded-path delta'),
   'ebb-proof-aperture154 ebb-measure-return152 ebb-reed-headgate155 ebb-silver-return148',{keywords:'双面尺簿 捷径 ProofCounterReturn DoubledSilver ReedHeadgate'}),
 topic('story.clock','01','机渠 · 梆子桥下的回水道','Pendula Clappers',
   '找到机渠的秘密，并打赢摆渡渠和梆子桥两场战斗，才会打开桥下的回水道。两头旧门槛保留原高，中间的水槽向下沉。',
   files('clock-backchannel clock-backchannel-set machine-guide delta'),'ebb-clock-backchannel166 ebb-machine-guide',{keywords:'ClockBackchannel 守岁市 暗道 近路'}),

 // Route the sound desk by cue, event and score instead of treating an
 // isolated stem as an audition of the final in-game mix.
 topic('audio.contacts','05','共用拟音 · 碰击、河声与回应',null,
   '从发声事件查时间表，再回到四份录音。短碰击从声音切片取，水边环境与应答另走各自音库。查遮蔽时同时看触发优先级和现场空间。',
   [...game('concert cues readable-sound'),...tide('soundbank acoustic-space'),...files('earmarks waterline-sound'),...audio('voices recordings.json'),...banks('ironwork ledger.json estuary earmarks earmarks.json'),...studio('earmarks.py room_sound.py')],
   'assets tidal-score ebb-concert ebb-waterline-sound readable-sound tide-acoustic-space168',{
     masters:words('VistulaShort_0.mp3 bong1.wav clink1_0.wav thud2.wav').map(p=>sound+'tide-foley-wav/'+p),
     keywords:'共用音库 voices ironwork estuary earmarks 混音 静音',rights:'原始撞击、水声与游戏内切片的署名、出处和改编说明见 ASSET-CREDITS.md。'}),
 topic('audio.spring-route','05','偷春 · 问路、过山与同行','Mayfly Aurora Landscape',
   '找路、踏过纸面、举灯回应和开山各有发声时刻。对照脚爪、翼风和回声时，可沿事件追到混音入口。',
   [...spring('foley-route foley-paws foley-hands scroll-pass-audio scroll-tern'),...game('concert')],
   'spring-foley-route spring-foley-bones spring-foley',{keywords:'拟音 脚步 折鹭 纸水 回声'}),
 topic('audio.classic','05','经典版 · 原发行九段配乐',null,
   '旧版九个剪辑和共用音效的记录同在 recordings.json。核对旧录像时按文件名查曲源，当前潮骨的分轨另见上城与六岸。',
   [...audio('recordings.json dawn echo gold hunt pier rest rush siege throne'),...studio('score.py sources.json')],
   'assets',{keywords:'初版 原发行 Monomyth ScottBuckley pier echo gold hunt rush siege throne dawn rest',
     rights:'Music by Scott Buckley – released under CC-BY 4.0. www.scottbuckley.com.au。原录音、剪辑对应和许可详见 ASSET-CREDITS.md。'}),
 topic('audio.upper','05','潮骨 · 从沉舟埠到照水鹿','Docks Grove Hunt Keel Loom Ink',
   '上城五组配乐随行走、交战和蓄势切换。开场沿用水下第三声，兽穴换到熄灯以前。舟、针和鹿各有一组独立分轨。',
   [...tide('music soundbank forest-score'),...banks('canal lamplit current chain saffron fang claws hollow harbor capstan ballast shuttle lattice filament mirror hooves shadow'),...studio('chamber.py audition.py wood_mix_meter.mjs')],
   'tidal-score tide-wood-score133 grove-well-tone160',{
     masters:scores('tide-sfz-stems','canal lamplit current chain saffron fang claws hollow harbor capstan ballast shuttle lattice filament mirror hooves shadow'),
     keywords:'水下第三声 熄灯以前 百舟过顶 穿针雨 影在水先 六桥夜航'}),
 topic('audio.delta','05','退潮层 · 六岸与钟室','Sounding Washbank Wick Silt Crust Catch Dust DryHeart',
   '从小灯市到代响，八组曲目各有岸、桨、潮三条录音。行路先闻岸声，交手再叠入桨与潮，屏息由同组音量变化完成。',
   [...files('program'),...layers('ford wash veil clay rope cog sky vow'),...studio('river_scores.py listenback.py')],
   'tidal-score ebb-judges-sound ebb-concert',{
     keywords:'小灯市 山色入纸 倒影开台 青火煮瓷 雪地里的红绳 漏掉的一拍 一灯引万舟 代响 Bank Oars Flood'}),
 topic('audio.leaves','05','六条支流 · 从纸燕驿到家宴','Cutcloud Manyfaces Simmer Bronchus LongWatch Aurora DryHeart',
   '纸燕驿和琉璃市同册，茶井和铜肺鲸同册。守岁、朝颜与第七只碗收在末册。花茎斩断的刹那，三条录音为脆响让位。',
   [...studio('airmail_scores.py harvest_scores.py daybreak_scores.py'),...files('program grafted-bud'),...layers('post pane tea lung lion seed bowl')],
   'ebb-graft-score200 ebb-concert ebb-post',{keywords:'燕过四更 两扇窗 七盏茶 鲸骨回廊 醒狮要灯 天光入瓣 一张圆桌'}),
 topic('audio.paper','05','墨坊 · 第七声前一拍','Washbank Registry Landscape',
   '三条纸路分轨对应铺底、落笔和涌潮。按预警、交战、收束三个阶段查音量，转入留白时仍沿同一个拍点走。',
   [...studio('ink18_score.py ink18_take.json'),...files('program paper-director'),...banks('paperDrone paperQuill paperSurge')],
   'ebb-ink18 ebb-ink-natural61',{keywords:'墨坊 纸路 washPaper 笔锋'}),
 topic('audio.workbench','05','配重塘与侧台 · 卸砣和牵丝','Counter Wings',
   '配重塘的实线扫击让《两盘之间》暂歇。侧台发生牵引或剪线时，《侧台两针》切到不同回应。两处的机关状态都能追到曲目选择。',
   [...studio('scales40.py hem52.py'),...files('program counter-scale backstage'),...layers('scale'),...banks('hemBank hemPly hemWeight')],
   'ebb-scales40 ebb-hem52',{masters:[...arrangements('40-两盘之间','scaleBank scaleOars scaleFlood'),...arrangements('52-侧台两针','hemBank hemPly hemWeight')],keywords:'卸砣 两盘之间 侧台两针'}),
 topic('audio.reply','05','雁归台、退潮台、钟室 · 等人作答','ReedHall Sounding DryHeart',
   '纸翼逆行跟随西岸回水，六盏低灯在选路与听船时切换。一行迟到由刻名桌上真正的提笔与落笔推进。',
   [...studio('runnel56.py shore70.py book77.py'),...files('program record-hand'),...tide('backwash music'),...banks('runnelBank runnelEddy runnelWing shoreBank shoreReply bookBank bookInk')],
   'tide-runnel56 ebb-shore-score70 ebb-book-score77',{masters:[...arrangements('56-纸翼逆行','runnelBank runnelEddy runnelWing'),...arrangements('70-六盏低灯','shoreBank shoreReply'),...arrangements('77-一行迟到','bookBank bookInk')],keywords:'纸翼逆行 六盏低灯 一行迟到'}),
 topic('audio.theatre','05','戏院与守岁市 · 散场和止锣','LampCinema LongWatch',
   '散场后还信或留座会听到不同的回应。守岁狮另有一对踏步和应锣分轨，随攻击阶段与原簧声合用。',
   [...files('reel-sounding reel-tail lion-watch program'),...studio('reel176.py lion84.py'),...banks('filmLetter filmSeat lionAnswer lionTread')],
   'ebb-reel-sounding176 ebb-reel-tail188 ebb-lion84',{masters:arrangements('84-锣止一息','lionAnswer lionTread'),keywords:'两封散场信 锣止一息'}),

 // Production paintings, shared materials and the tooling that consumes
 // them. An illustration here can be the texture itself, not a screenshot.
 topic('land.ink-grain','02','共用岸色 · 纸纤、云母和湿根','Ink Washbank Blotter Moonpool',
   '岸边水纹取纸纤维，砚石和池脊用云母，芦根与板岩另有底图。追一处色差时先查看使用这张原画的材质，再找它铺到哪一段坡。',
   [...game('shore-pigment'),...files('drowned-fibres.png shale-glaze mica-crystals.png root-ink reed-roots.png river-crag sunken-slate.png wash-soak river-table')],
   'ebb-river-table ebb-ink-quay ebb-moon-pool tide-ink-shore',{
     art:e+'drowned-fibres.png',illustration:'纸纤维 · 运行贴图',
     proofs:[{title:'石面 · 云母结晶',path:e+'mica-crystals.png'},{title:'水边 · 芦根',path:e+'reed-roots.png'},{title:'岸坡 · 板岩',path:e+'sunken-slate.png'}],
     keywords:'潮骨 材质 贴图 纸纹 水线'}),
 topic('land.playhouse','02','灯戏 · 鹭屏的两种挂法','Judges Apron',
   '一张鹭图在判影关分片晾开，到百偶戏楼才装上台口。画幅沿屏面铺，灯影与幕布各自在场景里变化。',
   files('egret-screen egret-screen.png festival-joinery stage jury-set theater-yard'),
   'ebb-theater-yard ebb-theater-performance ebb-jury-pose ebb-set',{art:e+'egret-screen.png',illustration:'鹭屏 · 运行原画',keywords:'潮骨 灯戏 鹭图 幕布 鹭屏'}),
 topic('land.lion','02','守岁市 · 望更楼和地面年画','LongWatch Firetrail',
   '地面狮图与望更楼窗里的人群分开绘制。镜头移到狮头一侧，楼墙让开视线，观众仍在窗后等天亮。',
   [...files('waiting-hall last-night.png market-set festival-yard tide-lion.png year-watch-print'),...game('terrain-stage')],
   'ebb-audience-underwalk175 ebb-market-grounds ebb-yearwatch85 ebb-lion-rail182',{
     art:e+'last-night.png',illustration:'等明天的人 · 楼内原画',proofs:[{title:'地面狮图',path:e+'tide-lion.png'}],keywords:'潮骨 守岁市 狮头 观众 灯火'}),
 topic('land.print','02','六岸画板 · 木刻与地画',null,
   '墨坊山水、灯戏偶人、窑火、冰纹、擒纵轮与星仪都在画板上起稿。岸别决定用哪张画，光照、阴影和行人遮挡在场景中叠上去。',
   [...files('murals artboard wanli shadowplay underice afterhours printshop waterprint filmprint newyear ledger-print fold-print sluice-print bowl-print'),...tide('woodcut')],
   'woodcut-grain ebb-set ebb-light',{keywords:'潮骨 画稿 木刻 程序绘制 岸别 纸面'}),

 topic('studio.city','02','旧城 · 从实体到关节装配',null,
   '地面、街巷和远景先按旧城尺寸搭建，演员在各自关节上装配。合批按关节保留转轴，发布到场景前单独校验原点。',
   [...studio('forge.py city.py ground.py streets.py roads.mjs panorama.py performers.py scenes.py fittings.py pottery.py stoneware.sculta assemble.mjs stage-model.mjs'),...game('embernight.glb')],
   'assets world world-normals',{...model('25-props'),keywords:'经典版 Sculta GLB 装配 转轴 旧城'}),
 topic('studio.quays','02','潮骨 · 上城码头与入海口','Docks Keel Loom Ink',
   '码头、潮枢与浸水人家从一组建筑件搭起。三处入海口复用街道基准，机械与纸兽另从各自的模型脚本装进场景。',
   [...studio('tidemill.py inlets.py docklings.py inksouls.py menagerie.py pierwatch45.py tide/Harbor.sculta tide/Hauler.sculta tide/Snail.sculta tide/Twins.sculta'),...tide('tide.glb')],
   'tidal-world tidal-rivals ebb-pier-watch',{keywords:'Sculta GLB 潮枢 码头 渡船'}),
 topic('studio.lower','02','潮骨 · 退潮层布景与道具',null,
   '从群岛清单追到各区的立面、渡边、招牌和灯具。支流的舞台与六岸街坊分开建造，导入游戏后都接到下城场景。',
   [...studio('archipelago.py lacquer_quays.py lacquer_streets.py rim_places.py rim_margins.py rim_signs.py bellcourts.py basinwitness47.py driftbeacons49.py wake59.py'),...files('stage city.glb')],
   'ebb-set ebb-journey ebb-outer-bank ebb-berth-rig',{keywords:'Sculta 群岛 六岸 tide 退潮层'}),
 topic('studio.cast','03','潮骨 · 六岸戏偶与支流生灵',null,
   '按戏服、瓷件、霜兽、发条和星仪查找原件。纸燕、茶汀、鲸与花园角色在支流脚本里。装配后的造型可与下城小怪、长袍和机关模型对照。',
   [...studio('lacquer_actors.py lacquer_festival.py lacquer_hearth.py lacquer_rime.py lacquer_clock.py lacquer_planets.py rim_paper.py rim_water.py rim_morning.py'),...files('cast kinetics scorebook city.glb')],
   'ebb-set ebb-distinct-verbs140 ebb-strike30',{
     ...model('23-mobs'),proofs:[{title:'长袍与衣袖',path:model('22-robes').art}],keywords:'Sculta 小怪 模型 戏偶'}),
 topic('studio.inserts','02','局部装配 · 晒种屋、尺门、鳃轮、挂锣与月仪','Petals DebtStall MeasureHall Gills LongWatch Moonpool',
   '五份独立小模型各有一组允许保留的根节点。先对照源件名和装配预设，再查几何数据接到哪个台座，重做一件时可单独复核。',
   [...studio('seedhouse-pack.mjs seedhouse146.sculta receipt154.sculta gillwheel171.sculta watchgong185.sculta moon-meridian194.sculta'),
     ...files('seedhouse-geometry receipt-geometry gillwheel-geometry watchgong-geometry moon-meridian-geometry')],
   'ebb-seedhouse146 ebb-proof-aperture154 ebb-gillwheel171 ebb-watchgong185 ebb-moon-instrument194',{
     masters:studies('outputs-stages/断钟长夜-潮骨-20261218-154-北陆尺门/验收','receipt154'),keywords:'嵌入几何 局部烘焙 Sculta'}),
 topic('studio.sound','05','分轨制作 · 录音来源和回听',null,
   '上城的主街和三处入海口各有制作入口。下城回听工具检查已导出的分轨及混音总线。音符、采样出处和现场试听要分别核对。',
   studio('lowwater.py inlet_score.py brass-library.py room_sound.py river_scores.py listenback.py chamber.py audition.py'),
   'tidal-score ebb-concert',{keywords:'音库 录音 回听 混音 SFZ MIDI',rights:'原有采样、演奏与拟音许可见 ASSET-CREDITS.md，制作记录不替代授权。'}),
 topic('studio.guide','06','控制说明 · 离线按键表',null,
   '按键表与游戏界面都使用旅人图标。生成可打印说明之前，查默认键、手柄与改键覆盖，再核对战斗和菜单中的动作名。',
   [...studio('guide.mjs'),...game('bindings layout'), 'src/index.html','src/assets/pilgrim.svg'],
   'guide controls control-teaching',{art:'src/assets/pilgrim.svg',illustration:'旅人 · 游戏图标',keywords:'操作 图标 说明书 手柄 按键表'}),
 topic('studio.spring','06','偷春 · 本地试玩与专项选择',null,
   '本地入口从流萤渡进入。专项选择器读取变更路径和测试引用，默认只列相关文件。帧探针另看运行时采样，避免把清单数量当作通过数。',
   [...studio('try_spring.py spring-check.mjs'),...game('frame-probe main'),...files('garden-visit')],
   'spring-launch garden-visit frame-probe',{
     proofs:[{title:'过招与借影 · 连续试玩',path:work+'实机试玩.html'},{title:'新篇选景 · 画册',path:gallery+'实机对照.html'}],
     build:['在工程根目录先列出受影响的专项。node scripts/studio/spring-check.mjs src/game/ebb/spring-blade-ink.js','确认范围后以 --run 执行选中的测试。'],keywords:'试行 启动 录片 回放 帧率 测试'}),
 topic('studio.index','06','资产库 · 检索、换版和复核',null,
   '登记表管专题主责和关联，扫描器管文件与直接引用，版本表保留获准的摘要。查到同件异路径时先看消费方和原件，换版后再核对变化。',
   studio('asset-library.mjs asset-register.mjs asset-versions.json asset-inventory.mjs asset-shelf.html README.md'),
   'asset-inventory asset-library',{build:['npm run assets:check 核验源码。已有本地索引时用 npm run assets:diff 看差异。','确认版本后 npm run assets 刷新本地索引，再用 npm run assets:verify 比对。'],keywords:'资产库 登记表 版本锁 指纹 换版 对照'}),
 topic('studio.offline','06','离线场景依赖与旧版交接',null,
   '离线依赖构建与旧版交接检查是独立工具。前者用于图形组件，后者核对潮骨 12 的既有交付件，不会替团队打新包。',
   [...studio('bundle-three.mjs handoff-check.mjs'),...game('embedded theatre')],
   'embernight-offline embernight-release',{keywords:'Three.js 旧版 交接 离线依赖'}),
 topic('studio.advisor','core','制作组 · 文字评议入口',null,
   '美术构图或方案需要外部评议时，从离线文字预览开始。只交付当次选定的文字摘要，评议结果须由团队复核。',
   studio('neon-advisor.mjs README.md'),'neon-advisor',{keywords:'Carbon Neon 文字顾问 预览'}),
];
