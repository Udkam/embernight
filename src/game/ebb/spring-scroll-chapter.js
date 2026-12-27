// Distances are metres on the unfolded sheet. A change of render origin must
// never move a clue, complete a leg of the walk or pick a different story.
const stops=[
 ['reverse',6.2,-12.7,'倒着走的小爪印','蹲下看爪印'],
 ['shelter',17.5,-7.2,'会动的纸角','掀开纸角'],
 ['ford',33,-14.2,'留白汊','回身等它'],
 ['bough',19,-27.5,'候舟枝','看它上枝']
];

// Bits 0..3 are the walk. Bit 4 belongs to the actual wet-to-dry crossing.
// The ink is optional. A dry detour should never claim to have left wet prints.
function answer(state,k){
 const child=state.home==='return',tree=state.home==='archive';
 switch(k){
  case 0:return child?'爪尖朝着来路，脚跟却往东去了。小时候的阿缺怕人看见，倒着走也是这样。':
   tree?'小爪印旁有一星白瓷。爪尖朝西，纸屑却一路落在东边。':
   '奇怪，爪尖朝西，脚印却一步比一步往东。东边有个纸角在动。';
  case 1:return '纸角里蜷着一只小纸兽，也缺了半边耳朵。阿缺迈一步，它才敢跟一步。去东北的墨汊对岸等它。';
  case 2:return state.marks&16?'阿缺回过头。刚才踩出的白脚印旁，多了一行小小的爪印。西北岸有根枝条垂了下来。':
   '小家伙沿着干纸边，一步一步绕过了墨汊。西北岸有根枝条垂了下来。';
  case 3:return child?'小家伙跳上树枝，蜷成小小的一团。「原来我小时候，才这么大呀。」':
   tree?'细枝稳稳托住小纸兽。阿缺想起，当年接住自己的那根枝，也这么细。':
   '小家伙跃上低枝，安安静静地趴下了。阿缺轻声说：「睡吧。」';
 }
}

// Far banks share impressions of the same objects. One bit remembers a
// motif wherever it drifts, not every page visited. Finding its other half
// gives a reply in either order, including on a return to an earlier bank.
const leaves=[
 ['缺角花笺','翻开花笺','画上的老树开满了花。纸背有个小小的洞，像被什么硌过。','把花笺凑近一看。白瓷抵过的地方，刚好是那朵花的花心。'],
 ['一星白瓷','对一对豁口','白瓷上沾着纸毛。阿缺摸了摸左耳，少的那一点还在。','白瓷上的纸毛沾了水，慢慢展开一朵花。'],
 ['两行脚印','比一比脚掌','一行脚印大，一行小。小的总在水边停住。','阿缺也停了一步。水面静下来，那个歪歪的「回」字正好摆平了。'],
 ['水边字帖','补上末笔','最后一个「回」字缺了一横。阿缺用爪尖补上，纸背轻轻响了一声。','字帖翻过来，背面密密麻麻，全是那双小爪子练过的横。'],
 ['没系绳的灯','扶起纸灯','灯底有个空眼。岸上有光，水里却空着一块。','把灯稍稍扶正，先前那只小船的影子，正从空眼里穿过去。'],
 ['船底的孔','往孔里看','一只扁扁的纸船，船底漏了一点光。','灯光穿过小孔，水底也多了一艘船。'],
 ['半张戏票','迎光照纸','戏票上只有一排空座。最矮的那个座位，慢慢压了下去。','那道迟了一拍的影子坐下了。幕上有只爪子，在招呼阿缺也坐。'],
 ['迟到的影子','停步等影子','阿缺早停了，纸上的影子才又跑了一步。远处有人挑亮了灯。','影子把另一半戏票递过来。两张一合，纸上透出三个字。「灯芯巷」。']
];
const page=48,span=page*3;
// Bits 5..12 are the eight echoes. Bit 13 belongs to the one shadow
// that stays behind at the landing, even if the player folds the sheet.
const shadow={kind:'shadow',x:4.4,z:-55.6},borrowed=1<<13;
const awaitingShadow=state=>state.signed&&!state.reply&&!(state.marks&borrowed);
function leafAt(state,i,j){
 if(i===0&&j===0)return null;
 // One dry page centre in a three-by-three neighbourhood. Adjacent
 // neighbourhoods have different motifs even when the seed is zero.
 let n=Math.imul(i,73856093)^Math.imul(j,19349663)^state.seed;
 n=Math.imul(n^(n>>>16),0x45d9f3b);
 const x=page*(3*i+(n>>>0)%3-1),z=page*(3*j+(n>>>9)%3-1);
 const motif=(3*i+5*j+(state.seed|0))&7,bit=1<<(5+motif);
 return {id:'echo/'+i+'/'+j,kind:'echo',x,z,motif,done:!!(state.marks&bit),name:leaves[motif][0]};
}

export function scrollNodes(state,x=0,z=0){
 const nodes=[
  {id:'home',kind:'home',x:0,z:8,name:'白渡',done:false},
  {id:'master',kind:'master',x:0,z:-48,name:'画师',done:!!state.signed},
  {id:'seal',kind:'seal',x:0,z:-48,name:'船头的空印',done:!!state.signed}
 ];
 if(awaitingShadow(state))nodes.push({...shadow,id:'shadow',name:'逆水的影子',done:false});
 for(const [k,[id,u,v,name]] of stops.entries()){
  const done=!!(state.marks&(1<<k));
  nodes.push({id,kind:id,x:u,z:v,name,done});
  if(!done)break;
 }
 // Evaluate a bounded window even very far from the entry. A clue on the
 // next page is already present before the player crosses the fold.
 const a=Math.round(x/span),b=Math.round(z/span);
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
  const q=leafAt(state,a+i,b+j);
  if(q&&Math.abs(q.x-x)<=84&&Math.abs(q.z-z)<=84)nodes.push(q);
 }
 return nodes;
}

export function scrollChoice(state,node){
 if(!node)return null;
 if(node.id==='shadow'){
  if(!awaitingShadow(state)||node.kind!==shadow.kind||node.x!==shadow.x||node.z!==shadow.z)return null;
  return {label:'借影同行',text:'阿缺轻声说：「踩着我的脚印，跟我走一步。」',marks:state.marks|borrowed};
 }
 const k=stops.findIndex(q=>q[0]===node.id);
 if(k>=0){
  const bit=1<<k;
  if((state.marks&(bit*2-1))!==bit-1)return null;
  return {label:stops[k][4],text:answer(state,k),marks:state.marks|bit};
 }
 if(node.kind!=='echo')return null;
 const q=leafAt(state,Math.round(node.x/span),Math.round(node.z/span));
 if(!q||node.id!==q.id||node.x!==q.x||node.z!==q.z)return null;
 const [,label,found,reply]=leaves[q.motif],other=1<<(5+(q.motif^1));
 return {label:q.done?'再看一眼':label,text:state.marks&other?reply:found,marks:state.marks|(1<<(5+q.motif))};
}

export function scrollGuide(state,x,z,won){
 // A visit to the first paw print opts in. Simply seeing it never diverts
 // the boat. The master still takes priority at the meeting itself.
 if(state.reply||won&&!state.signed)return {kind:'seal',x:0,z:-48};
 if(state.marks&1&&(state.signed||Math.hypot(x,z+48)>8)){
  const next=stops.findIndex((q,k)=>!(state.marks&(1<<k)));
  if(next>0){
   const [kind,u,v]=stops[next];
   return {kind,x:u,z:v};
  }
 }
 if(awaitingShadow(state))return {...shadow};
 if(state.signed)return {kind:'home',x:0,z:8};
 return {kind:'master',x:0,z:-48};
}
