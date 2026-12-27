import {cos,sin,PI,abs,at,tau,min,max,pow,floor,arc,bez,moth} from './artboard.js';
function gear(b,x,y,r,n,angle,braise){
  const {fill,group,line,round,oval,rect,grad}=b;
  const edge=[];
  group(x,y,angle,r/100,()=>{
    const shadow='#12171c',lit=braise?'#d9a54f':'#91a597',dark=braise?'#5c3922':'#253639';
    const brass=grad(-60,-70,84,60,[lit,dark,lit,dark]);
    for(let i=0;i<n;i++){
      for(let [off,q] of [[0,87],[.311,87],[.416,99],[.784,99],[.91,87]])edge.push(at(0,0,q,(i+off)*tau/n));
    }
    fill(edge,brass);line(edge,shadow,2.571,true);
    line(edge.map(([u,v])=>[u-.546,v-.561]),lit,1.129,true);
    oval(0,0,74,74,shadow);round(0,0,79,3.37,lit);
    for(let i=0;i<6;i++)group(0,0,i*PI/3,1,()=>{
      fill([[-8,17],[-6,76],[6,76],[8,17]],brass);
      line([[-8,17],[-6,76]],lit,1.256);
      oval(0,82,3.312,3.31,dark);oval(-.27,81,2,2,lit);
    });
    oval(0,0,23,23,brass);round(0,0,21.51,2.316,lit);oval(0,0,11,11,dark);
    rect(-3,-12,6,8,shadow);round(0,0,11,1,lit);
  });
}
export function escapement(b,quietPerimeter=false){
  const {group,line,fill,oval,rect,round,grad,spot,rand,diff,range}=b;
  const gold='#d9ae6a',brown='#654838',dark='#101e27',lit='#fdde8f';
  rect(0,0,1024,1024,grad(120,65,981,822,['#101c25','#395050','#111b22','#624228','#1b241f']));
  for(let i=0;i<27;i++)if(!quietPerimeter||i%3===0)group(512,512,i*tau/27,1,()=>{
    rect(-4,270,8,297,'#141519');rect(-4,270,2,297,'#855d33');
    rect(0,282,4,219,'#433c34');oval(0,376,8,8,'#191919');
  });
  for(const [x,y,r,n,v] of [[192,317,121,23,1],[317,195,73,15,0],[356,310,64,13,0],[726,193,103,20,0],[826,325,82,17,1],
    [851,670,123,25,1],[710,756,65,14,0],[601,843,87,18,0],[259,719,139,28,1],[156,558,72,15,0]]){ const angle=rand()*PI;if(!quietPerimeter)gear(b,x,y,r,n,angle,v); }
  const metal=grad(271,296,662,809,[gold,brown,'#ce8c40','#845a32','#ebbf69','#664938']);
  oval(512,512,284,284,spot(529,508,314,['#556965','#28494d','#1e3d43','#0e2833']));
  for(let [r,w,c] of [[299,21,dark],[297,10,metal],[286,8,metal],[279,1,lit],[237,2,metal],[231,6,metal],
       [223,1,lit],[216,1.323,'#eec78986'],[158,1.3,'#ceb67276'],[151,3,'#b0965b98'],[49,3,'#ae8e43a7']])round(512,512,r,w,c);
  for(let j=0;j<120;j++)group(512,512,j*tau/120,1,()=>{
    const tall=j%10===0,half=j%5===0;
    line([[0,half?244:259],[0,275]],tall?lit:gold,half?2.37:1.32);
    if(half)oval(0,294,3,3,lit);
    if(tall){
      const f=[[0,226],[-13,240],[0,266],[13,240]];
      fill(f,metal);line(f,dark,2.35,true);
      oval(0,242,6,8,j===0?'#f65128':dark);
      for(let c=-1;c<=1;c++)rect(6*c-1,183-(j/10%3)*5,1.7,18+(j/10%3)*5,gold);
      line([[0,159],[0,211]],'#fbdd9468',.73);
      line([[0,134],[-15,161],[0,175],[15,161]],'#ab8a4ac2',1.74,true);
    }
  });
  const auxiliary=()=>{for(let k=0;k<3;k++){
    const [x,y]=at(512,512,89,-PI*.5+k*tau/3);
    round(x,y,51,1.73,'#d1bd8e8a');
    for(let i=0;i<10;i++)line([at(x,y,43,i*tau/10),at(x,y,51,i*tau/10)],'#dac09693',1.27);
    line([[x,y],at(x,y,39,k*2.2)],'#d78e327a',3.211);oval(x,y,4,4,'#c9944e81');
  }
  };if(quietPerimeter)b.alpha(.29,auxiliary);else auxiliary();
  for(let j=0;j<1038;j++){
    const x=rand()*1024,y=rand()*1024;
    line([[x,y],[x+range(.79,7.862),y+diff()*2.538]],'#ffd2811d',range(.347,1.331));
  }
  if(!quietPerimeter)moth(b,692,407,.831,.655,'#77a5959a','#ffeeca84','#fee788ac');
}
export const rookEscapement=b=>escapement(b,true);
function lantern(b,x,y,scale,angle,colour){
  const {group,round,fill,line,rect,oval,spot}=b;
  group(x,y,angle,scale,()=>{
    oval(0,0,52,52,spot(0,0,52,[colour+'87',colour+'41',colour+'00']));
    fill([[-12,13],[-15,-13],[0,-21],[16,-11],[12,13],[0,20]],colour);
    fill([[0,-21],[16,-11],[12,13],[0,20]],'#ec682f85');
    fill([[-12,13],[0,20],[12,13],[0,8]],'#a54928');
    oval(0,13,5,2.42,'#ffeab9');line([[-12,13],[0,20],[12,13]],colour,1.91);
  });
}
function star(b,x,y,k,col){
  b.group(x,y,0,k,()=>{
    const points=Array.from({length:8},(_,j)=>at(0,0,j%2?2.481:10.271,j*PI/4));
    b.fill(points,col);b.oval(0,0,15,15,b.spot(0,0,15,[col+'b3',col+'31',col+'00']));
  });
}
export function observatory(b){
  const {group,line,rect,round,oval,spot,rand,range,diff,alpha}=b;
  rect(0,0,1024,1024,spot(572,499,594,['#282543','#221c45','#142749','#0b101e']));
  for(let i=0;i<216;i++){
    const t=rand()*tau,a=244+54*cos(t*2)+diff()*86,[x,y]=at(509,511,a,t);
    oval(x,y,range(56,151),range(8,61),i%2?'#28cfc718':'#cb669718',t+1.75);
  }
  for(let i=0;i<1633;i++){
    const x=rand()*1024,y=rand()*1024;
    if(Math.hypot(x-512,y-512)<158&&rand()<.91)continue;
    const r=.346+pow(rand(),5)*1.678;
    oval(x,y,r,r,i%4?'#f5e0aa8c':'#c0f3ffb7');
  }
  for(let i=0;i<8;i++){
    const p=[];
    for(let j=0;j<149;j++){
      const a=j*tau/148+i*.306,r=234+61*cos(a*2+.554*i)+22*sin(3*a);
      p.push(at(512,512,r,a));
    }
    line(p,i%3?'#c998623d':'#8bd8db56',i%3?1.15:2.27);
  }
  for(let i=0;i<7;i++){
    const points=[];
    for(let k=0;k<8;k++)points.push(at(512,512,range(197,369),i*tau/7+k*.11));
    line(points,'#ddb88798',1.17);
    for(let j=0;j<points.length;j++)star(b,...points[j],range(.421,1.287),j%2?'#e6f8ff':'#fae098');
  }
  for(const [y,r,c] of [[444,291,'#dbb685af'],[497,287,'#b9956b79'],[524,291,'#8ac4bd7e']])
    round(512,y,r,1.76,c,2.953,6.478);
  for(let i=-3;i<=3;i++){
    const angle=-PI/2+i*.328;
    const [x,y]=at(512,550,287,angle),r=i===0?32:16;
    oval(x,y,r+5,r+5,'#0e1528');round(x,y,r+7,1.241,'#e3b572');
    oval(x,y,r,r,'#ffdda0');
    if(i!==0)oval(x+Math.sign(i)*(r-2.12*abs(i)),y,r,r,'#131e33');
    else {
      oval(x,y,r-5,r-5,'#131e33');star(b,x,y,1.51,'#fff4e5');
      for(let j=0;j<48;j++)line([at(x,y,45,j*PI/24),at(x,y,j%3?50:61,j*PI/24)],'#f9cf8c',1.71);
    }
  }
  const guide=bez([102,573],[413,893],[548,579],[876,726],42);
  line(guide,'#e59d7c61',2.1);
  for(let i=0;i<guide.length;i+=3)lantern(b,...guide[i],range(.281,.633),diff()*.461,'#ffe5a6');
}
function boat(b,x,y,k,a,col){
  b.group(x,y,a,k,()=>{
    b.fill([[-62,-8],[-7,-3],[34,-31],[67,-12],[38,16],[-35,13]],col);
    b.fill([[-32,-8],[-4,-45],[17,-12],[42,-28],[-1,11]],'#9fcfb4');
    b.fill([[0,11],[66,-12],[38,16],[-35,13]],'#975d3b');
    b.line([[-62,-8],[0,11],[67,-12]],'#fad890',2.1);
    b.line([[0,8],[34,-31],[34,-6]],'#775646',1.3);
    b.line([[-57,23],[23,28],[45,23]],'#c9e0c18b',1.94);
  });
}
export function drowned(b){
  const {rect,fill,round,oval,line,rand,diff,spot,group,bracket,strokes}=b;
  rect(0,0,1024,1024,spot(512,512,477,['#306467','#1c4851','#0e2b3a','#080f20']));
  for(let j=0;j<54;j++){
    const curve=[];
    for(let i=0;i<=192;i++){
      const a=i*tau/192,r=74+j*7.2+(5+j*.216)*cos(6*a-.61*j)+5.7*sin(4*a-.303*j);
      curve.push(at(512,512,r,a));
    }
    line(curve,j%4?'#51c4ba39':'#f7c2744c',j%5?1.318:2.813);
  }
  for(let i of [189,197,203,296,317,353,394])round(512,512,i,i===317?7:1.912,'#e2b3729c');
  for(let j=0;j<54;j++)group(512,512,j*tau/54,1,()=>{
    bracket(0,301,13,14,.914,'#d5ad70bf');
    if(j%3)line([[0,173],[0,206]],'#cfbc7887',1.63);
  });
  for(let j=0;j<6;j++){
    const a=tau*j/6-PI/2,[x,y]=at(512,512,253,a);
    oval(x,y,45,45,'#17333c');round(x,y,46,4,'#d4a96b');round(x,y,54,1,'#ca8e55');
    const k=['#f2e0af','#ef7776','#ffbb74','#bde6ff','#dbdd70','#bb99d7'][j];
    boat(b,x,y,.539,a+PI/2,k);
    star(b,...at(512,512,173,a),.91,k);
    for(let u=0;u<3;u++)strokes(arc(512,512,222+u*6,a+.212,a+.812),2.218,k);
  }
  for(let j=0;j<164;j++){
    const p=at(512,512,142+rand()*311,rand()*tau);
    oval(...p,rand()*3+.36,rand()*.916+.55,'#cdf7c69c');
  }
}
