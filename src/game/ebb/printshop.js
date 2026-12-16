// Three linked hand-printed leaves. The post master never drew the last
// feather; the same notch returns on the mirror and the mouth of the teapot.
import {at,arc,bez,PI,tau,sin,cos,pair,interp} from './artboard.js';

function swallow(b,x,y,spin,size,dark,warm,light){
  const {group,strokes,fill,line,oval}=b;
  group(x,y,spin,size,()=>{
    for(const side of [-1,1])group(0,0,0,side,()=>{
      const tip=[136,-77],base=[10,13];
      const wing=bez([4,-23],[39,-52],[98,-64],tip).concat(bez(tip,[105,-66],[73,-39],[54,-11]),[[59,-8],[47,-7],[43,-2],[36,-3]],bez([36,-3],[26,1],[28,9],base));
      fill(wing,dark);
      fill(bez([7,-21],[27,-36],[61,-51],[99,-61]).concat(bez([99,-61],[54,-41],[43,-36],[7,-1])),warm);
      for(let j=0;j<7;j++){
        const tail=[46-j*5,-10+j*2.41],end=[124-9.2*j,-72+2.5*j];
        strokes(bez(tail,[tail[0]+9,-22],[76-7*j,-54+3*j],end),1.98,light,.041);
      }
      strokes(bez([4,24],[20,52],[23,75],[61,104]),t=>17*(1-t),dark);
      line([[0,-39],[9,-38],[0,-48]],dark,2,true);
    },1);
    oval(0,2,14,43,dark);
    oval(0,-31,12,15,dark);
    oval(-5,-33,2,2,light);oval(5,-33,2,2,light);
    fill([[0,-26],[-9,-20],[0,-11],[9,-20]],warm);
    fill(bez([-9,-13],[-14,18],[0,31],[0,34]).concat(bez([0,34],[4,24],[15,-7],[11,-18]),[[1,-7]]),light);
    line([[-13,11],[0,22],[12,11]],dark,2);
  });
}

export function post(b){
  const {fill,rect,group,line,round,oval,strokes,range,grad,alpha}=b;
  const paper='#e1c697',fresh='#f9ecd0',red='#c4462e',ink='#182e35',blue='#246268';
  rect(0,0,1024,1024,grad(110,613,747,212,['#a3714c','#ddb37b',paper,'#f7e7bf']));
  // Crushed red earth at the top, then overlapping rows of hand-cut roofs.
  oval(720,242,123,123,red);
  for(let i=0;i<19;i++){
    const x=range(568,824),y=range(151,344),w=range(18,143);
    line([[x,y],[x+w,y-.023*w]],paper,range(.73,2.84));
  }
  function rooftops(y,near,shade){
    for(let i=-85;i<1100;i+=103){
      const h=y+range(-29,16)+22*sin(i*.014),w=range(73,121);
      fill([[i-38,h],[i+w*.43,h-14],[i+w,h-7],[i+w-11,h+17],[i,h+15]],shade);
      rect(i,h+1,w-13,38,shade);
      if(near){
        for(let k=0;k<4;k++)rect(i+k*16+4,h+17,9,10,k===1?red:paper);
        line([[i-18,h+4],[i+41,h-9],[i+w,h-6]],fresh,1.5);
      }
    }
  }
  rooftops(138,0,'#754735');rooftops(183,0,'#6e7864');rooftops(218,1,ink);
  for(let j=0;j<8;j++){
    const y=626+27*j;
    const r=bez([82,y+71],[239,y-162],[786,y+143],[980,y-122]);
    strokes(r,3.11,blue);line(r.map(([x,y])=>[x,y-4]),fresh,1);
  }
  const stamp=[[193,131],[867,151],[843,877],[167,849]];
  for(let j=0;j<4;j++){
    const a=stamp[j],z=stamp[(j+1)%4];
    line([a,z],red,7);
    for(let q=0;q<32;q++){
      const p=pair(a,z,q/32),r=pair(a,z,(q+.6)/32);
      line([p,r],fresh,4.54);
    }
  }
  for(const [x,y,a,s] of [[260,372,-2.43,.78],[447,220,1.95,.42],[728,360,.61,.84],[675,821,1.14,.59],[562,759,.64,.23],[195,619,-.37,.36]])
    swallow(b,x,y,a,s,ink,red,fresh);
  for(let k=0;k<7;k++){
    const p=at(486,519,328,2.44-.217*k);
    group(...p,.34-k*.264,1,()=>{
      rect(-34,-19,68,38,fresh);line([[-34,-19],[-34,19],[34,19],[34,-19],[-34,-19],[0,4],[34,-19]],blue,2);
      oval(0,4,6,6,red);
    });
  }
  alpha(.19,()=>{for(let j=0;j<7;j++)round(352,370,13+j*9,2.6,red);});
  group(506,501,-.333,1,()=>{
    for(const z of [151,155,182])round(0,0,z,z===155?1:3,'#9c3f2880');
    for(let q=0;q<40;q++)line([at(0,0,169,q*tau/40),at(0,0,183,q*tau/40)],'#94282170',2.2);
    fill([[-66,-84],[0,0],[66,-84],[0,120]],'#a7654233');
  });
}

function jewel(b,points,c){
  b.fill(points,c);b.line(points,'#122237',5,true);
  const center=points.reduce((p,q)=>[p[0]+q[0]/points.length,p[1]+q[1]/points.length],[0,0]);
  b.line(points.map(q=>pair(q,center,.092)),'#ffe59294',1.73,true);
}

export function glass(b){
  const {line,oval,rect,group,round,spot,grad,range,strokes}=b;
  const ink='#10182a',gold='#f5d177',vir=['#0a8f97','#125674','#1da29a','#6956a0','#cf7330','#eead47','#a63945'];
  rect(0,0,1024,1024,spot(509,511,534,['#232e44','#124054',ink,'#162243']));
  const dot=(r,a)=>at(512,512,r,a);
  for(let i=0;i<32;i++){
    const s=i*tau/32,t=s+tau/32,m=(s+t)*.5;
    const n=i%2?222:272;
    jewel(b,[dot(n,s),dot(318,m),dot(494,s),dot(367,s-.07)],vir[(i+3)%6]);
    jewel(b,[dot(318,m),dot(387,m),dot(494,t),dot(386,t+.06),dot(222,t)],vir[2-i%3]);
    jewel(b,[dot(363,m),dot(432,t),dot(578,t),dot(578,s),dot(434,s)],vir[i%2?1:3]);
    oval(...dot(376,m),7,7,gold);
    line([dot(39,s),dot(218,s)],'#a0a59431',1.9);
  }
  for(const r of [204,212,421,438]){
    round(512,512,r,9,ink);round(512,512,r,2,gold);
  }
  // A paired dragonfly rosette, long abdomen tangential to the rose.
  function fly(x,y,spin,scale){
    group(x,y,spin,scale,()=>{
      for(const side of [-1,1])group(0,0,0,side,()=>{
        for(const j of [0,1]){
          const tip=[j?164:209,j?54:-73];
          const back=bez([6,-13+j*17],[74,-39+j*66],[121,-105+j*127],tip);
          const rim=bez([6,-6+j*21],[76,3+j*47],[120,-4+j*114],tip);
          for(let n=0;n<6;n++){
            const u=n*4,v=u+4;
            const pts=[...back.slice(u,v+1),...rim.slice(u,v+1).reverse()];
            jewel(b,pts,grad(...back[u],...rim[v],[n===5?'#e24140':'#e2c376',n>2?'#ff9b37':'#5fb6a7',vir[1+j]]));
          }
        }
        strokes(bez([1,-19],[26,-69],[61,-36],[35,-43]),2.4,gold);
        oval(9,-17,9,10,ink);round(9,-17,6,3,gold);
      },1);
      oval(0,63,10,81,ink);for(let i=0;i<9;i++)oval(0,i*15,7-i*.37,5.67,i%3?gold:'#df603f');
    });
  }
  fly(493,238,-.15,.867);fly(530,787,PI-.235,.754);
  for(const side of [-1,1])group(512+292*side,503,.176,side,()=>{
    const stem=bez([18,169],[97,82],[-92,-127],[0,-158]);line(stem,ink,12);line(stem,gold,2.83);
    for(let k=4;k<23;k+=4){
      const point=stem[k];const end=at(...point,range(49,92),k%8?.531:2.817);
      const path=bez(point,at(...point,44,-1.1),at(...end,21,-.78),end).concat(bez(end,at(...end,38,1.42),at(...point,23,.39),point));
      jewel(b,path,k%8?'#b23549':'#62aa86');
      line([point,end],'#fff6c6',2);
    }
  },1);
}

