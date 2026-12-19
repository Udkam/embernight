import {clamp} from '../land.js';

// A side stage lives inside each of the two existing corner posts.
// All coordinates below are relative to the real post, facing downstage.
export function shadowPlayer(b,k,screen=true){
 const face=(p,tone,h=.145,lit=0)=>b.facet(p.map(([x,y])=>[x*k,-y,h]),tone,false,lit);
 const ink='0e0506',amber='ae6225';
 // The slit of an oil-paper screen behind each folded wing.
 if(screen)for(let i=-3;i<=3;i++){
  const x=i*.169,d=Math.abs(i);
  face([[x-.084,.03],[x+.084,.03],[x+.084,1.71],[x-.084,1.71]],d===3?'5c270c':d===2?'b86819':'ebb139',.08,.39);
 }
 // The singer turns towards the general across the acting space.
 face([[-.18,.53],[.14,.47],[.17,.66],[.24,.76],[.13,.81],[.09,.95],[-.09,.96],[-.16,.79]],ink);
 face([[-.17,.87],[.074,.88],[.29,1.24],[-.39,1.19]],ink);
 face([[-.29,1.13],[.14,1.03],[.35,1.57],[-.47,1.62]],ink);
 face([[-.1,.91],[.43,.98],[.37,1.16],[-.11,1.23]],ink,.151);
 face([[-.07,.93],[.106,1.05],[.13,1.36],[-.018,1.17]],amber,.164,.14);
 face([[.027,.625],[.149,.608],[.056,.666]],amber,.163,.26);
 if(k<0){
  face([[-.32,.18],[-.08,.135],[.12,.3],[.08,.6],[-.21,.67],[-.31,.51]],ink);
  face([[-.23,.376],[-.24,.68],[-.41,1.025],[-.447,.811]],ink);
  face([[-.18,.462],[.28,.382],[.165,.539],[-.12,.57]],ink,.155);
  face([[.34,.961],[.22,.704],[.37,.591],[.49,.743]],ink,.161);
  face([[-.168,.345],[-.1,.254],[-.021,.341],[-.097,.432]],amber,.166,.2);
 }else{
  face([[-.299,.33],[.272,.39],[.18,.586],[-.316,.558]],ink);
  face([[.06,.44],[-.152,.279],[-.49,.211],[-.26,.157],[.112,.324]],ink);
  face([[-.28,.45],[-.49,.319],[-.436,.491],[-.19,.63]],ink);
  face([[.029,.721],[.17,.802],[.21,1.09],[.077,.942]],ink,.158);
  face([[.397,.496],[.425,.496],[.416,1.65],[.381,1.65]],ink,.158);
  face([[.41,.117],[.505,.406],[.411,.527],[.333,.44]],ink,.157);
  face([[.034,.441],[.14,.408],[.104,.489]],amber,.169,.21);
 }
}

// Fluted velvet folds shade opposite faces differently. The drawn hem
// moves with the whole cloth, rather than remaining on the floor.
export function velvet(b,half,height,depth,n,k=1){
 const point=(j,y)=>{
  const u=j/n;
  return [k*(u*2-1)*half,-y,depth+(j%2?.104:0)+.082*Math.sin(u*Math.PI)];
 };
 const hem=j=>height*(.885+.094*Math.sin(Math.PI*j/n))+(j%2?.021:0);
 for(let i=0;i<n;i++){
  b.facet([point(i,0),point(i+1,0),point(i+1,hem(i+1)),point(i,hem(i))],i%2?'230806':'0d0305');
  const bar=(j,w)=>{const p=point(j,hem(j)-w);p[2]+=.008;return p;};
  b.facet([bar(i,.058),bar(i+1,.058),bar(i+1,.107),bar(i,.107)],i%2?'6e3612':'291008',false,.12);
 }
}

function column(b,x,y,r){
 const oct=(w,h)=>Array.from({length:8},(_,j)=>{
  const a=(j+.5)*Math.PI/4;
  return [x+w*r*Math.cos(a),h,y+w*r*Math.sin(a)];
 });
 const skirt=(a,bottom,w,top,c)=>{
  const foot=oct(a,bottom),end=oct(w,top);
  for(let i=0;i<8;i++){
   const k=(i+1)%8;
   b.facet([foot[i],foot[k],end[k],end[i]],c,false,0,.75+.074*(i%4));
  }
  b.facet(end,c,true,.11);
 };
 skirt(.96,.008,.91,.124,'1a0b07');skirt(.91,.124,.77,.233,'512609');
 for(const k of [-1,1]){
  const a=x+k*.659,u=a-.05,v=a+.05;
  const z=y-.093,q=y+.075;
  b.facet([[u,.215,z],[v,.215,z],[v,2.29,z],[u,2.29,z]],'48210a',false,.12);
  for(const i of [u,v])b.facet([[i,.215,z],[i,.215,q],[i,2.29,q],[i,2.29,z]],'2a1007');
  b.facet([[u,.215,q],[v,.215,q],[v,2.29,q],[u,2.29,q]],'401c08',false,.11);
 }
 for(const [w,h,c] of [[.815,2.06,'522309'],[.86,2.168,'9c5420'],[.8,.257,'40200a']]){
  b.facet([[x-w,h,y-.193],[x+w,h,y-.193],[x+w,h,y+.226],[x-w,h,y+.226]],c,true,.1);
  b.facet([[x-w,h,y+.226],[x+w,h,y+.226],[x+w,h-.081,y+.226],[x-w,h-.081,y+.226]],'251008');
 }
}

function pulley(b){
 const at=(n,r)=>[Math.cos(n*Math.PI/8)*r,Math.sin(n*Math.PI/8)*r,.025];
 for(let i=0;i<16;i++){
  b.facet([at(i,.284),at(i+1,.284),at(i+1,.224),at(i,.224)],i%3?'8c430c':'bd7519',false,.22);
  if(i%4===0)b.facet([at(i,.065),at(i+1,.066),at(i+.239,.26),at(i-.145,.26)],'652e0a',false,.14);
  b.facet([at(i,.078),at(i+1,.078),[0,0,.045]],'c57a29',false,.26);
 }
}

export function mountFly(o,group,batch,mat,gear){
 const k=gear.side;
 const post=o.props.find(([x,y])=>y<0&&x*k>0);
 if(!post)return ()=>{};
 const [x,y,r]=post,board=batch(),actor=batch(),cloth=batch(),spoke=batch();
 column(board,x,y,r);pulley(spoke);shadowPlayer(actor,-k);
 velvet(cloth,.627,1.773,.176,10,k);
 // The return rope sits under a narrow grating. It cannot be confused
 // with a line strung across the actor's feet, or cut by a light swing.
 const p=[x+.483*k,y+.37],q=[gear.x+.367*k,gear.y-.333];
 board.line(p,q,.174,.017,'100506');board.line(p,q,.044,.021,'683d18',.19);
 const n=Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/.54);
 for(let i=1;i<n;i++){
  const u=p[0]+(q[0]-p[0])*i/n,v=p[1]+(q[1]-p[1])*i/n;
  board.line([u-.109,v],[u+.109,v],.041,.023,'39160b');
 }
 // One rope runs down into the grating, the other takes up the hem.
 const spindle=x+k*.606;
 for(const t of [-1,1]){
  const u=spindle+k*t*.247,v=x+k*(t>0?.649:.514);
  board.facet([[v-.021,.236,y+.32],[v+.021,.236,y+.32],[u+.021,2.31,y+.402],[u-.021,2.31,y+.402]],'6d3a0b',false,.18);
 }
 const support=board.bake(mat),figure=actor.bake(mat),curtain=cloth.bake(mat),wheel=spoke.bake(mat);
 support.name='ApronFly'+gear.beat;figure.name='ApronShadow'+gear.beat;
 curtain.name='ApronVelvet'+gear.beat;wheel.name='ApronWheel'+gear.beat;
 curtain.position.set(x,2.024,y);figure.position.set(x,2.02,y);wheel.position.set(spindle,2.31,y+.391);
 group.add(support,figure,curtain,wheel);
 return (s,tension,event,reduced)=>{
  const t=event?clamp(event.t/event.time):0;
  const open=event?(reduced?1:Math.min(1,.25+t*3.9,(1-t)*3.7)):0;
  const resting=s.done?.Apron||s.tide?.ledger?.undertowApron==='won';
  // A cleared return leaves both actors facing one another.
  const lift=resting?.91:open?.85*open:0;
  curtain.scale.y=1-lift;
  wheel.rotation.z=k*(tension*3.76-lift*2.17);
  figure.rotation.z=reduced?0:k*open*(1-t)*.126;
 };
}

function rearStage(b){
 // A single oil-paper moon, seen between the parted velvet wings.
 // Keep the entire painted wall behind the timber on the north bank.
 const z=-13.44;
 const silk=(v,col,d,light=0)=>b.facet(v.map(([u,h])=>[u,h,z+d]),col,false,light);
 const beam=(u,v,h,end,w,c)=>{
  silk([[u,h],[v,h],[v,end],[u,end]],c,w,.14);
  b.cap([[u,z-w],[v,z-w],[v,z+w],[u,z+w]],end,'542409',.19);
 };
 const moon=(a,r)=>[-2.54+Math.cos(a)*r,1.756+Math.sin(a)*r];
 for(let i=0;i<25;i++){
  const x=-14.25+i*.896;
  silk([[x,0],[x+.889,0],[x+.889,3.942],[x,3.942]],i%2?'190607':'260e07',0,.08);
 }
 for(let i=0;i<48;i++){
  const a=Math.PI*i/24,q=Math.PI*(i+1)/24;
  silk([moon(a,1.417),moon(q,1.417),[-2.54,1.756]],'915627',.034,.219);
  silk([moon(a,1.425),moon(q,1.425),moon(q,1.491),moon(a,1.491)],'ab6a26',.051,.246);
 }
 // The cut-paper ridges are an image on the wall. Nothing leads
 // through the screen into the water behind it.
 const ridge=[[-7.52,1.962],[-6.14,1.186],[-5.12,1.563],[-4.74,1.321],[-4.14,1.848],
  [-3.107,.844],[-2.17,1.364],[-1.86,1.203],[-.677,2.18],[.581,1.2],[1.62,2.312],[2.76,1.583]];
 for(let i=1;i<ridge.length;i++){
  const [x,h]=ridge[i-1],[v,k]=ridge[i];
  silk([[x,.05],[v,.05],[v,k],[x,h]],'1a0809',.086,.09);
  silk([[x,h],[v,k],[v,k+.038],[x,h+.061]],'51200c',.102,.18);
 }
 for(const x of [-14,-10,-6,1.5,5,8.09]){
  beam(x-.138,x+.138,.003,4.41,.21,'160605');
  for(const h of [.31,3.19,3.57])beam(x-.187,x+.187,h,h+.123,.235,'682a0c');
 }
 for(const [a,h,c] of [[.14,.23,'341107'],[3.68,.397,'290b08'],[4.08,.083,'64250a']])
  beam(-14.25,8.36,a,a+h,.302,c);
 // Scalloped valance. Each gusset is taut at a timber joint and
 // gathers towards the low point, leaving the moon free of symbols.
 for(const [a,w] of [[-14,4],[-10,4],[-6,7.5],[1.5,3.5],[5,3.09]]){
  const point=(i,down=0)=>{
   const t=i/20;
   return [a+w*t,3.61-(w>5?.427:1.01)*Math.sin(Math.PI*t)**.67-down,z+.244+(i%2?.06:0)];
  };
  for(let i=0;i<20;i++){
   const p=point(i),q=point(i+1);
   b.facet([[p[0],3.764,p[2]],[q[0],3.764,q[2]],q,p],i%2?'2f0706':'140305',false,.08);
   b.facet([p,q,point(i+1,.07),point(i,.07)],'a65813',false,.168);
  }
 }
}

// The brocade border is inlaid flush with the stage. Stop each strip
// before a crossing and leave the central combat rectangle unmarked.
function brocade(b,k,a,z){
 const at=(x,t)=>[k*x,t];
 const lo=10.22,hi=14.61;
 b.cap([at(lo,a),at(hi,a),at(hi,z),at(lo,z)],.005,'110306',.085);
 for(const x of [lo,lo+.183,hi-.159,hi])b.line(at(x,a),at(x,z),.043,.008,'411409',.13);
 const n=Math.ceil((z-a)/.529);
 for(let i=0;i<n;i++){
  const t=a+(z-a)*i/n;
  b.line(at(lo+.2,t),at(hi-.2,t),.048,.007,'1b0609',.081);
 }
 if(k<0||a>0)return;
 // A single stitched fan catches just the edge of the lamplight.
 const pivot=at(12.34,z-.714);
 const tip=(i,r)=>at(12.34+Math.sin(i*.122)*r,pivot[1]-Math.cos(i*.122)*r);
 for(let i=-6;i<6;i++){
  const a=tip(i,2.603),v=tip(i+1,2.603);
  b.cap([pivot,a,v],.009,i%2?'230708':'341008',.058);
  b.cap([a,v,tip(i+1,2.523),tip(i,2.523)],.011,'71300c',.138);
  b.line(pivot,a,.022,.013,'421507',.091);
 }
}

// High wings continue off the acting floor. The west crossover and
// the paths into Props, GlassShed and ReelFoyer remain open.
export function mountProscenium(group,batch,mat){
 const wings=batch();
 rearStage(wings);
 for(const k of [-1,1]){
  brocade(wings,k,k<0?-11.76:-7.841,-2.17);
  brocade(wings,k,4.08,11.49);
  for(const [z,n,h] of k<0?[]:[[-7.72,4.07,3.62],[8.37,3.49,2.41]]){
   const drape=batch();
   velvet(drape,n,h,0,34,k);
   const cloth=drape.bake(mat);
   cloth.position.set(k*(15.58+n*.326),h-.015,z);cloth.rotation.y=-k*1.247;
   cloth.name='ApronWing';group.add(cloth);
   const x=15.58+n*.326,a=[x-n*.32,z-n*.948],b=[x+n*.32,z+n*.948];
   wings.side(a,b,-1.69,.087,'1f0b05');wings.line(a,b,.323,.103,'55220d',.13);
   for(const [u,v] of [a,b]){
    const post=[[u-.113,v-.091],[u+.113,v-.091],[u+.113,v+.091],[u-.113,v+.091]];
    for(let i=0;i<4;i++)wings.side(post[i],post[(i+1)%4],-.021,h+.042,'301107',1,.13);
    wings.cap(post,h+.042,'754217',.17);
   }
  }
  // Low bronze louvers at the forestage, with one line of oil paper.
  for(const [a,b] of k<0?[[-14.27,-10.62]]:[[4.72,14.26]]){
   const z=12.86;
   wings.side([a,z],[b,z],-.32,.186,'211009');
   wings.line([a,z],[b,z],.19,.19,'542309',.13);
   for(let x=a+.7;x<b-.4;x+=1.323){
    const u=[[x-.353,z],[x-.258,z-.296],[x+.249,z-.296],[x+.359,z]];
    wings.cap(u,.229,'160905');
    wings.line([x-.167,z-.221],[x+.183,z-.221],.047,.238,'af691a',.33);
   }
  }
 }
 const frame=wings.bake(mat);frame.name='ApronLip';group.add(frame);
}
