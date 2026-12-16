// Two blue worlds: pigments fixed by a fire, orange scales sealed under winter.
import {sin,cos,PI,at,tau,interp,min,max,abs,pow,sqrt,floor,arc,bez,pine} from './artboard.js';

function flower(b,x,y,a,k,ink,pale,dust){
  const {line,fill,oval,round,group,strokes,diff}=b;
  group(x,y,a,k,()=>{
    for(let j=0;j<8;j++)group(0,0,j*tau/8,1,()=>{
      const edge=bez([0,-9],[23,-21],[11,-51],[0,-41]).concat(bez([0,-41],[-12,-54],[-24,-21],[0,-9]));
      fill(edge,pale);line(edge,ink,2.98,true);
      strokes(bez([0,-9],[1,-13],[9,-24],[3,-35]),3.173,ink);
      for(let t=0;t<4;t++)oval(4+diff()*4,-24+diff()*9,1.15,1.43,ink);
    });
    for(let k=0;k<5;k++)group(0,0,k*tau/5,1,()=>{
      oval(0,-11,7,14,ink,-.16);oval(2,-16,3,5,pale,-.16);oval(4,-9,2,4,dust,-.16);
    });
    round(0,0,6,3,ink);oval(0,0,5,5,dust);
  });
}
function fish(b,x,y,a,k,ink,spot,light){
  const {group,fill,oval,line,strokes,rand}=b;
  group(x,y,a,k,()=>{
    const belly=bez([-71,-22],[-76,12],[-31,25],[3,16]).concat(bez([3,16],[31,3],[33,-19],[51,-16]));
    const fin=bez([39,-13],[64,-5],[88,-21],[94,-12]).concat(bez([94,-12],[85,-31],[63,-18],[48,-19]),bez([48,-19],[75,-33],[61,-47],[82,-58]),bez([82,-58],[46,-51],[52,-32],[39,-13]));
    fill(fin,ink);line(fin,light,1.28,true);
    const spine=bez([51,-16],[33,-37],[14,-17],[-22,-31]).concat(bez([-22,-31],[-39,-37],[-65,-35],[-71,-22]));
    fill([...belly,...spine],ink);
    for(let i=0;i<13;i++){
      const u=-51+rand()*51;
      oval(u,-24+rand()*26,2+rand()*4,3+rand()*6,i%2?light:spot,rand());
    }
    strokes(spine,2.572,light);strokes(belly,2.283,light);
    for(let i=0;i<7;i++){
      line(bez([-27,8],[-22,25],[-35,44],[-4+i*4,45-i*3.84]),ink,2.791);
      line(bez([-28,-25],[-21,-51],[1,-47],[-6+i*3,-61+i*4]),ink,2.81);
    }
    oval(-59,-12,4.77,4.77,light);oval(-59,-12,2.98,2.98,ink);
    for(let i=0;i<3;i++)strokes(bez([-71,-19],[-77,-1],[-102,-17],[-104,3+i*6]),1.466,ink);
  });
}
function fissure(b,x,y,a,r,len,col,shine,w=2.38){
  const {line,range,strokes,diff}=b;
  const path=[];
  for(let i=0;i<=len;i++){
    path.push(at(x,y,r,a));r+=range(8,28);a+=diff()*.18;
    if(i%3===0&&i>0){
      const q=path.at(-1),angle=a+diff()*.739;
      const small=[q];for(let k=0;k<5;k++)small.push(at(...small[k],range(5,19),angle+.37*diff()));
      strokes(small,w*.79,shine);
    }
  }
  line(path,col,w*1.636);strokes(path,w,shine);
  line(path.map(([u,v])=>[u+1.65,v-1.13]),shine,.824);
}
export function porcelain(b){
  const {line,rand,diff,range,strokes,round,fill,oval,rect,group,spot,bracket}=b;
  const blue='#124572',glaze='#9dc6cf',shadow='#092d48',dawn='#fbce76';
  rect(0,0,1024,1024,spot(512,487,502,['#b5d6d4','#9bc6cb','#5b93ac','#174c78','#07182c']));
  for(let i=0;i<339;i++){
    const x=rand()*1024,y=rand()*1024;
    oval(x,y,range(6,43),range(1.61,12.46),i%2?'#d5f0dd13':'#13418b15',diff()*PI);
  }
  for(let i=0;i<9;i++)fissure(b,512,512,tau*i/9,range(39,135),21,'#244f6d33','#e3f8ea73',1.03);
  for(const [r,w,c] of [[222,1.5,blue],[230,6,blue],[240,1.6,blue],[246,1.2,blue],[311,3,shadow],[319,8,blue],
    [329,2,shadow],[340,4,glaze],[360,17,shadow],[360,12,blue],[380,3,dawn],[383,2,shadow],[407,11,glaze],[418,3,shadow]])
      round(512,512,r,w,c);
  for(let i=0;i<12;i++)group(512,512,i*PI/6,1,()=>{
    flower(b,0,278,PI/8+i*.08,.844,blue,'#cbe3de',dawn);
    for(let j of [-1,1])group(0,0,0,j,()=>{
      const p0=bez([31,284],[58,313],[72,271],[73,282]);
      line(p0,blue,3);
      const bud=bez([34,274],[38,247],[69,259],[72,246]).concat(bez([72,246],[65,271],[52,276],[34,274]));
      fill(bud,blue);line(bez([39,272],[53,262],[59,261],[68,254]),glaze,1.4);
      const second=bez([33,292],[40,303],[53,289],[62,305]).concat(bez([62,305],[40,310],[40,309],[33,292]));
      fill(second,blue);
    },1);
    for(let j=-2;j<=2;j++)group(0,0,j*PI/30,1,()=>{
      bracket(0,354,10,14,1,'#b9d3cd');
      line([[0,380],[0,407]],blue,3);oval(0,393,3.52,8,dawn);
    });
  });
  fish(b,391,355,-.46,.769,'#255b85a8','#8fe1d8','#dbede0');
  fish(b,633,667,2.751,.717,'#1d5386a4','#86c5c2','#d9eeee');
  b.alpha(.31,()=>flower(b,512,512,.34,1.247,blue,'#aaccce','#b7e7df'));
  for(const [theta,a] of [[.23,18],[2.48,16],[4.88,19],[3.517,12],[1.34,13]])fissure(b,512,512,theta,131+diff()*52,a,'#633e2d9c','#f2c575',3.086);
  for(let j=0;j<721;j++){
    const [x,y]=at(512,512,range(316,432),rand()*tau);
    oval(x,y,rand()*2.011,.425+rand()*1.953,j%2?'#ddebd577':'#e4b36587');
  }
}
function crystal(b,x,y,r,a){
  const {group,fill,oval,line,strokes,rand}=b;
  group(x,y,a,r,()=>{
    for(let j=0;j<6;j++)group(0,0,tau*j/6,1,()=>{
      line([[0,0],[0,73]],'#c6eefa90',2.319);
      for(let sign of [-1,1])
        for(let k=0;k<3;k++)line([[0,21+k*15],[sign*(15-k*2),40+k*15]],'#cceaf78b',1.79);
      fill([[-3,12],[0,21],[3,12],[0,3]],'#edf8ffb9');
    });
  });
}
export function winter(b){
  const {line,rect,oval,round,grad,spot,rand,range,diff,alpha,strokes,group,fill}=b;
  rect(0,0,1024,1024,grad(0,172,0,819,['#a8cad8','#38768c','#245778','#7398b1','#cee6ec']));
  for(let j=0;j<22;j++){
    const y=166+j*29;
    strokes(bez([0,y+diff()*78],[281,y-86],[553,y+116],[1024,y+diff()*77]),range(35,109),j%2?'#d9eefb16':'#3f98c523');
  }
  alpha(.367,()=>{
    for(const [x,y,a,k] of [[682,315,2.17,.69],[714,371,1.71,.479],[761,398,2.21,.531],[333,638,-.72,.621],[302,592,.073,.881]])
      fish(b,x,y,a,k,'#082f55','#db7351','#99e6e4');
  });
  for(let j=0;j<14;j++)fissure(b,512,520,j*.463+diff()*.21,range(94,209),15,'#0d486c6f','#ebfaff6b',1.347);
  for(let j=0;j<26;j++){
    const p=at(512,512,range(177,398),rand()*tau);
    crystal(b,...p,.073+rand()*.29,rand());
  }
  for(const side of [-1,1])group(512,512,side===1?0:PI,1,()=>{
    const lip=bez([-512,-214],[-86,-159],[-121,-427],[421,-241]).concat(bez([421,-241],[291,-321],[371,-232],[512,16]));
    fill([[-512,-512],...lip,[512,-512]],grad(0,-381,0,-172,['#a3c3d8','#bddcec','#e1eff5']));
    strokes(lip,8,'#9bc9df');
    for(let i=0;i<12;i++){
      const x=-453+i*43;
      pine(b,x,-197-(i%3)*23,-.114+diff()*.217,range(.314,.864),'#173e5eab','#d6f8ff',true);
    }
    for(let i=0;i<12;i++){
      const x=297+diff()*53,y=-267+i*19;
      const shape=[[-51,-14],[8,-34],[58,-2],[23,31],[-27,19]].map(([u,v])=>[u+x+diff()*12,v+y]);
      fill(shape,'#88b3ce7c');line(shape,'#d9f4ff8f',2.74,true);
    }
    for(let j=0;j<23;j++){
      const x=j*23-199;
      group(x,-251+32*sin(j*.159)+(j%2?6:-6),.817,.686,()=>{
        oval(0,0,5,8,'#40627c99');for(const k of [-1,0,1])oval(k*5,7,2.32,4.61,'#3459789d');
      });
    }
    const rope=bez([-413,-181],[-237,-351],[151,-112],[281,-237]).concat(bez([281,-237],[368,-278],[348,-191],[381,-81]));
    line(rope,'#3047596e',6.174);line(rope,'#b93338',3.722);
    for(let j=0;j<rope.length;j+=6)oval(...rope[j],3.72,3,'#fcce8a');
  });
  for(let j=0;j<434;j++){
    const p=at(512,512,range(131,445),rand()*tau);
    oval(...p,range(.571,2.873),range(.427,2.161),j%3?'#f1fbff59':'#effaffc3');
  }
}
