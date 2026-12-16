// Hand-built scenery for "一纸千山". An upper bank in five washes; most
// strokes run across the current rather than round an abstract circle.
// References and exclusions in docs/六桥图志.md. No external images/fonts.
import {abs,cos,sin,PI,at,tau,interp,min,max,floor,sqrt,pow,arc,bez,pine,gable} from './artboard.js';
function cliff(b,x,y,w,h,pigment,shade,wet,fall=false){
  const {diff,rand,range,group,grad,strokes,fill,line,oval}=b;
  group(x,y,0,w,()=>{
    const peaks=[[-1,.12],[-.86,.23],[-.76,.174],[-.62,.32],[-.57,.417],[-.429,.576],
      [-.372,.569],[-.31,.726],[-.233,.793],[-.194,.852],[-.144,.832],[-.073,.976],[0,1],
      [.111,.914],[.165,.957],[.249,.806],[.277,.746],[.316,.761],[.418,.561],[.484,.367],[.592,.429],
      [.627,.338],[.713,.321],[.746,.231],[.883,.144],[1,.081]];
    const edge=[];
    let prev;
    for(let i=0;i<peaks.length;i++){
      const [u,v]=peaks[i],current=[u,-(v+diff()*.049)*(1-u*u*.51)];
      if(prev)for(let j=0;j<7;j++)edge.push([interp(prev[0],current[0],j/7)+.006*diff(),interp(prev[1],current[1],j/7)+.018*diff()]);
      prev=current;
    }
    const ramp=grad(0,-.86,0,.08,[pigment,shade,wet]);
    fill([[-1,.06],...edge,[1,.06]],ramp);
    strokes(edge,t=>.009+.014*rand(),pigment);
    for(let i=6;i<edge.length-6;i+=2){
      const [u,v]=edge[i];
      const slope=u*.253+diff()*.112,extent=-v*range(.21,.976);
      if(rand()>.818){
        oval(u+.011,v+.039,.044+rand()*.124,.021,shade,.414*slope);
      }
      for(let j=0;j<2;j++){
        const path=bez([u,v],[u+slope*.151,v+extent*.14],
          [u+slope*.116,v+extent*.42],[u+slope*extent,v+extent],9);
        const dry=path.map(([x,y])=>[x+diff()*.01,y+diff()*.015]);
        strokes(dry,.008+rand()*.026,j?shade:wet,.276);
      }
      if(rand()>.37)for(let j=0;j<5;j++){
        oval(u+diff()*.037,v+diff()*.032+.02,.002+rand()*.013,.005+rand()*.018,pigment);
      }
    }
    if(fall){
      for(let i=0;i<4;i++){
        const t=.176+.016*i;
        const curve=bez([t,-.651],[t+.084,-.603],[t-.112,-.361],[t-.052,-.139],18);
        strokes(curve.map(([x,y])=>[x+diff()*.008,y]),i%2?.012:.025,i===2?'#fffaedba':'#e7e2d38e');
      }
      for(let i=0;i<46;i++)oval(.151+diff()*.109,-.123+diff()*.042,.007+rand()*.044,.012,'#f8f5e47c');
    }
  },h);
}
function wave(b,x,y,size,angle,a){
  const {group,line,strokes,fill,oval,diff,rand,alpha}=b;
  alpha(a,()=>group(x,y,angle,size,()=>{
    for(let j=0;j<10;j++){
      const r=.92+j*.038;
      const start=[-128+j*4,18+2.65*j],p0=[27-j*4.36,-48+j*2.82];
      const pts=bez(start,[-43+2*j,7+2*j],[-20-j*3.15,-61+1.96*j],p0)
        .concat(bez(p0,[52-j*5.2,-44+j*.73],[31-j*4.63,-14+j*2.73],[21-j*3.61,-31+3.03*j]));
      strokes(pts,(j===0?3.76:1.496)*r,j%3===2?'#f8efdc':'#1a393d',.19);
    }
    const crest=bez([17,-55],[29,-57],[43,-47],[48,-42]);
    strokes(crest,5.51,'#243e3e');
    for(let j=0;j<27;j++){
      const [u,v]=crest[floor(rand()*crest.length)];
      oval(u+diff()*21,v-2-rand()*14,rand()*1.35+.74,rand()*1.73+.64,'#214044');
    }
    for(let j=0;j<9;j++){
      const start=[40+j*3,-46+j*4.2];
      strokes(bez(start,[71+j*3,31-j*.681],[91+j*3,-21+j*2.1],[137+j*2,1.52*j]),j===0?2.452:1.28,j%2?'#f8ecd8':'#17343b');
    }
  }));
}
function sampan(b,x,y,k){
  b.group(x,y,-.067,k,()=>{
    const fascia=bez([-85,-6],[-44,5],[52,6],[83,-8]);
    b.fill([...fascia,[63,6],[-59,7]],'#182c2d');b.strokes(fascia,2.9,'#101e20');
    b.fill([[-33,1],[-22,-17],[15,-17],[24,1]],'#45534e');
    b.line([[-32,0],[-23,-16],[16,-16],[24,1]],'#101d1e',2.671);
    for(let i=0;i<6;i++)b.line([[-22+i*7,-15],[-27+i*7,2]],'#e6ddbc82',.987);
    b.line([[32,-16],[68,20]],'#193337',1.31);
    b.oval(39,-18,3,4,'#253536');b.fill([[32,-16],[39,-18],[45,-1],[32,-1]],'#162627');
    b.strokes(bez([27,-18],[32,-20],[41,-21],[50,-18]),4,'#213436');
    b.oval(-42,-12,3.91,5.473,'#b8321f');
    b.line([[-42,-8],[-42,0]],'#203437',1.37);
    for(let i=0;i<11;i++)b.strokes([[8+b.diff()*107,10+i*3.2],[-36+b.diff()*21,10+i*3.2],[b.rand()*70,11+i*3.217]],2,'#1a373d66');
  });
}
function duck(b,x,y,k,v){
  b.group(x,y,v,k,()=>{
    b.strokes(bez([-15,-9],[-9,-6],[-5,-7],[0,0]),2.93,'#15282b');
    b.strokes(bez([0,0],[7,-12],[14,-6],[21,-16]),2.42,'#263534');
    b.oval(0,0,2.8,1.29,'#182a2b');
  });
}
function stamp(b,x,y,size) {
  const {group,line,rect,oval}=b;
  group(x,y,.042,size,()=>{
    const cinnabar='#a92d19';
    line([[0,0],[36,0],[36,41],[0,41]],cinnabar,2.51,true);
    line([[3,3],[33,3],[33,38],[3,38]],cinnabar,1.411,true);
    for(const j of [-1,1])group(18,20,0,j,()=>{
      line([[1,-13],[12,-13],[12,-7],[3,-7],[3,1],[12,1],[12,13],[4,13],[4,6]],cinnabar,2.331);
    },1);
    for(let j=0;j<114;j++)oval(b.rand()*36,b.rand()*41,b.rand()*.823,b.rand()*.88,'#e8e1c8a7');
  });
}
export function landscape(b){
  const {grad,spot,rect,fill,oval,round,group,line,strokes,rand,diff,range}=b;
  rect(0,0,1024,1024,grad(0,0,0,1024,['#9cac9b','#eee2c8','#f2ead2','#e5dfc7','#aabbad']));
  for(let i=0;i<84;i++)oval(rand()*1024,range(87,739),range(48,211),range(2,29),i%2?'#fff6d910':'#7b8b8014',diff()*.117);
  for(const [x,y,w,h] of [[101,377,368,241],[342,364,216,173],[441,336,159,114],[591,353,269,119],
       [749,379,194,95],[976,394,263,234]])cliff(b,x,y,w,h,'#526c6b77','#687e7753','#f1e7cb18');
  const sun=spot(679,296,103,['#c43218','#dc4a2a','#e7b57d03']);
  oval(679,296,103,103,sun);oval(679,296,49,49,'#c84021');
  for(let j=0;j<21;j++)oval(679+diff()*39,300+j*5.51,20+rand()*44,.681+rand()*1.416,'#ede1c86b');
  for(let j=0;j<56;j++)oval(679+diff()*(21+j*.87),353+j*3.2,rand()*(20-j*.21)+1,.4+rand()*1.2,'#be4f283b');
  cliff(b,815,407,183,102,'#203d40aa','#385c5881','#e8dfc330');
  cliff(b,389,405,197,117,'#294a4ba1','#3d605e72','#eae0ca26');
  cliff(b,241,451,216,249,'#142e2ff1','#2142459e','#e2dfc834',true);
  cliff(b,97,451,194,183,'#1e3c3bea','#2851509d','#e2dfc82c');
  for(let i=0;i<27;i++){
    const y=range(334,464);
    strokes(bez([-3,y],[279,y-9+diff()*21],[370,y+diff()*17],[684,y+diff()*9]),range(1.28,31.61),'#f6efda30');
  }
  for(let j=0;j<12;j++)pine(b,111+rand()*107,341+range(9,65),diff()*.422,range(.133,.387),'#173436bc','#f2e5c433');
  gable(b,342,367,.65,'#102d2e','#345454','#e3c195');gable(b,389,364,.422,'#1e3533','#395451','#cd8a4d');
  strokes(bez([274,366],[312,358],[383,375],[481,356]),7.131,'#1b3735b8');
  for(let j=0;j<592;j++){
    const v=range(341,922),u=range(18,970),s=range(8,57)*(v/750);
    if(Math.hypot((u-512)*.76,v-534)<132&&rand()>.21)continue;
    const ink=v<432?'#21434547':v<651?'#25434026':'#243d3f47';
    const a=bez([u-s,v+1],[u-s*.27,v-1-rand()*3.181],[u+s*.2,v+diff()*2.561],[u+s,v],9);
    strokes(a,range(.6,1.56),ink,.164);
  }
  sampan(b,745,641,.771);
  for(const [x,y,k,r] of [[493,276,.476,.21],[521,262,.611,.053],[523,291,.536,.083],[575,274,.838,-.111],[600,252,.367,-.092],
       [570,261,.419,-.199],[616,242,.34,-.044]])duck(b,x,y,k,r);
  for(const [x,y,k,a] of [[889,432,.981,.637],[907,644,.741,.328],[758,795,.703,.553],[680,835,.846,.494],[502,814,.563,.337],
    [282,803,.937,.554],[133,601,.734,.472],[377,741,.466,.172],[615,699,.381,.133],[842,725,.765,.422]]){
    wave(b,x,y,k,diff()*.39,a);
  }
  // Counterweight to the far sun: a dark oblique bank close to the viewer.
  cliff(b,97,898,292,193,'#0b292d','#203937ca','#52696387');
  cliff(b,179,868,209,118,'#142e30ee','#273e3ae7','#405a4fab');
  for(let i=0;i<44;i++){
    const x=range(38,370),y=814+(x-169)*.141+diff()*66;
    oval(x,y,10+rand()*42,rand()*14,'#132b2bbb',-.18+diff()*.123);
  }
  for(let k=0;k<8;k++)pine(b,range(91,214),range(714,819),range(.097,1.104),range(.619,1.377),'#10292cdb','#d8d3bdb8');
  pine(b,189,747,.719,1.541,'#0e2425','#829287');
  pine(b,882,773,-.437,1.171,'#1b3c3fc9','#c5cbb79a');
  for(let j=0;j<55;j++)strokes(bez([98+diff()*39,792],[131,743],[189,634],[235+diff()*152,543+diff()*41]),
       rand()*1.861+.444,'#122d3264');
  stamp(b,814,471,.758);stamp(b,825,512,.429);
}
