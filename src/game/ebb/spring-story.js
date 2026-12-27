import {rootReady} from './nursery-way.js';

// Read a scene for this visit only. The ordinary journey and the old
// garden tour can be alive at the same time and share the original atlas.
const scenes={
  Mayfly:{
    letter:'灯架下压着阿缺的画',
    story:'灯架下压着一张画。阿缺画了山上的老树，给每根枝条都添了一朵白花。',
    note:'那年阿缺从山上摔下来，老树伸出一根枝，接住了它。左耳磕掉的那一小片白瓷，还嵌在树皮里。'
  },
  Petals:{
    arrival:'第七瓣上刻着一行小字。「七瓣向阳，花心就能落脚。」',
    story:'第七瓣上沾着一点白瓷屑。阿缺伸爪去够，两旁的花瓣也跟着转了。',
    solution:'第七颗露珠里，一根树枝弯下来，正好接住一只小瓷貂。阿缺摸了摸左耳的豁口。'
  },
  Dewfall:{
    letter:'沿雨沟找折枝人的字帖',
    arrival:'沿着雨沟往北，就是映花庭。水里的阿缺也踮起脚，朝它伸出爪子。',
    story:'水珠落在字帖上，洇开了一个「回」字。阿缺用爪尖补上最后一横。',
    note:'折枝人的字帖只剩最后一页。大大小小的「回」字里，藏着一枚小爪印。'
  },
  Aurora:{
    title:'折枝人',
    // The actual route determines whether the heart is safe. Keep the
    // flower lesson and the unturned two-petal opening distinct.
    action:'走进倒影',
    letter:'信在庭北，根桥通往雨沟',
    arrival:'枝上无花。水里的枝头却开满了白花。阿缺悄悄把尾巴藏到身后。',
    challenge:'折枝人横钩拦路。「水里怎么少了一朵？」阿缺摇摇头，摊开空爪。尾巴一翘，身后的白花探了出来。',
    after:'阿缺把白花放回水里。它往家走了一步，倒影里的花也跟了一步。',
    turn:'去庭北捡信，再上西边的晾种坡。沿根桥下雨沟，向东去墨坊。',
    story:'阿缺停下脚步。等水纹散了，白花就开在倒影里，挨着它左耳的豁口。',
    note:'折枝人画了一棵老树。最低的枝上睡着一只小瓷貂。纸一沾水，白花里浮出半枚爪印。背面只写着「墨坊，断印台，等你来按另一半。」',
    introduction:'今年老树没开花。阿缺想送它一朵。',
    dispatches:[
      ['寄一张水边的星图','望仔把信纸铺在水边。星星一颗颗落在白花旁边。'],
      ['捎一张老树的画','信纸翻了过来。老树底下，多了两枚小小的脚印。']
    ]
  }
};

export const springSites=Object.freeze(Object.keys(scenes));

// A second leaf unfolds as the player discovers it. Keep the four garden
// sites immutable for landscape culling and the original visit.
const press={
  Registry:{
    title:'朱批使',
    action:'上前按印',
    meeting:'站进两印间的白槽。朱印追来时，向两侧闪。',
    turn:'西边的旧笔架上，露出了一角画纸。',
    arrival:'木架上晾着许多「回」字。咔嗒一响，正中的大印落下，白纸上留了一条窄缝。',
    story:'大印缺了一角。阿缺把爪子贴上去，大小刚好。',
    challenge:'印官翻过旧木版。「上回，你只按了一半就跑了。」阿缺低头一看，版上的小爪印比它的爪子小了一圈。',
    after:'大印抬起，压住的那张画露了出来。印官朝西边的笔架努了努嘴。',
    note:'画角留着三个字。给老树。'
  },
  NameEaves:{
    arrival:'纸檐下挂着两只木夹。一只朝着老树，一只朝着水车。',
    story:'风把信纸一张张翻过去。最矮的木夹上，系着一截眼熟的黄布。',
    note:'阿缺踮起脚，终于够得着那只木夹了。'
  },
  Landscape:{
    title:'水墨大师',
    action:'给船开一条河',
    meeting:'迎着墨线挥刀，拾起余墨。蓄满重击能搭纸桥。',
    arrival:'卷桥尽头，纸背传来水声。走近按 E 入画。',
    story:'画师画完了两岸，搁下笔。阿缺歪着头看了半天，河呢？',
    challenge:'「我一画水，船就过不去了。」画师抬起笔。阿缺看了看自己的爪子，又看了看河中间的白。',
    after:'画师留了一笔没画。小舟还靠在岸边，船头空着，刚好够放一只爪子。',
    turn:'回到小舟旁，按下最后一印。',
    note:'船底写着「给老树」。字太小，阿缺把鼻尖都蹭黑了。'
  }
};
const east=Object.freeze([...springSites,'Registry']);
const home=Object.freeze([...east,'NameEaves']);
const scroll=Object.freeze([...east,'Landscape']);
const unfolded=Object.freeze([...home,'Landscape']);
export function springMapSites(s){
  if(!s?.spring)return springSites;
  const mail=s.tide?.chronicle,invited=mail?.paperInvite||s.id==='NameEaves';
  // Walking ahead reveals only the actual bank. Never reveal the letter
  // court or its gated bridges on the strength of a visit to the scroll.
  if(mail?.paperHanded||s.seen?.Landscape||s.id==='Landscape')return invited?unfolded:scroll;
  if(invited)return home;
  const onBridge=s.id==='Dewfall'&&s.p.x>=279&&Math.abs(s.p.y+100)<3;
  return springLetter(s)||s.seen?.Registry||s.id==='Registry'||onBridge?east:springSites;
}
export const isSpringAtlasSite=(s,id)=>springMapSites(s).includes(id);
export const springScene=(s,id=s.id)=>s.spring===true?scenes[id]??press[id]:undefined;

// Only the original drawing taken from the north bank serves as the
// printmaker's invitation. A victory, map preview or replay cannot forge it.
export const springLetter=s=>s.spring===true&&rootReady(s)&&s.tide.arc.readings?.includes('Aurora')===true;

export const recipients=Object.freeze({
  return:{
    name:'雨沟边的小爪印',verb:'把原画挂上归家灯',
    next:'过了断印台，去找船头那枚小爪印。它旁边还空着。',
    route:'灯架朝水车转过去。阿缺从窗里探出头，画上的小家伙也探出头。一串湿爪印往垂露亭去了。',
    answer:'水车慢了一拍。小时候的阿缺趴在水里，伸爪按上了空白的那半边。两只爪子隔着水面，合成一朵花。',
    last:'垂露亭的水车旁，两个「回」字一大一小。'
  },
  archive:{
    name:'老树的晴窗',verb:'把拓印夹在朝山的窗上',
    next:'老树把枝梢伸向山下。过了断印台，去找船上的那朵瓷花。',
    route:'印纸透着光，能看见纸背的年轮。风翻过一页，映花庭的老树也弯下一根枝。沿金色的桥回去。',
    answer:'阿缺把半枚爪印贴上树皮。那块磕掉的白瓷刚好补齐最后一瓣。枝头轻轻抬了抬，和当年接住它的时候一样。',
    last:'映花庭的老树上，嵌着一朵小小的瓷花。'
  }
});

// Derive the errand from the actual gates. It has no save slot or parallel
// quest flags, and never overrides a map pin or a battle instruction.
export function springErrand(s){
  if(!s.spring||!isSpringAtlasSite(s,s.id)||!s.tide?.chronicle?.modern||s.fight||s.cut||s.death)return null;
  const c=s.tide.chronicle;
  if(c.paperHanded){
    const next=s.id==='Landscape'?'在卷桥尽头入画，或沿西南的桥回断印台':
      s.id==='Registry'?(s.done?.Landscape?'到台心试印，或向西回水车旁':'向东北上无边卷，或到台心试印'):
      !s.done?.Landscape?'从断印台往东北，去找画里的纸船':recipients[c.paperHanded].last;
    return {done:true,clue:next};
  }
  if(c.paperHome){
    const id=c.paperHome==='return'?'Dewfall':'Aurora';
    return {id,stamp:'归信',clue:s.id===id?'走近'+recipients[c.paperHome].name+'，按下爪印':
      id==='Aurora'?'沿晴窗外的桥去映花庭':'沿灯架下的桥回垂露亭'};
  }
  if(c.paperInvite)return {id:'NameEaves',stamp:'挂画',clue:s.id==='NameEaves'?'走到檐下，找系黄布的木夹':'穿过月门，带画去藏名檐'};
  if(s.tide.ledger?.undertowRegistry==='won')
    return {id:'Registry',stamp:'落印',desk:true,clue:s.id!=='Registry'?'返回断印台西边的笔架':c.docket?'再按一次互动，取画过月门':'大印已经抬起，去西边的笔架找画'};
  if(springLetter(s))return {id:'Registry',stamp:'赴约',clue:s.id==='Registry'?'到印台正中，把信交给印官':
    s.id==='Dewfall'?'从水车东面过桥，去断印台':'带画过雨沟，从垂露亭东去断印台'};
  if(rootReady(s))return {id:'Aurora',stamp:'取信',clue:s.id==='Aurora'?'庭北取信，过根桥下雨沟':'去映花庭北岸取信'};
  return null;
}
