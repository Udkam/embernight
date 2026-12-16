// The bell room painted on a silver plate. The same negative is later
// printed in a small gilt folio, with a place for the person behind the lens.
import {at,bez,tau} from './artboard.js';
import {die} from '../tide/woodcut.js';
import {child} from './children.js';
const {cos,sin,PI,min,max}=Math;
const soot='#10151f',brass='#be824d',vellum='#f2d6a6',navy='#192632',blue='#86d3ca';

export function silver(b){
  const {rect,fill,line,rand,group,round,oval,grad,spot,range}=b;
  rect(0,0,1024,1024,grad(0,0,0,1024,['#161420','#643f35','#182333','#0f232d','#362824','#151624']));
  rect(45,18,946,590,spot(463,282,361,['#ffda8aba','#c9844760','#bb693900']));
  for(let n=0;n<328;n++){
    const x=range(31,987),y=range(0,387);
    oval(x,y,.73+rand(),rand()*.53+.54,n%7?'#fcdda052':'#fbf3c8eb');
  }
  const lens=(x,y,r,colour)=>{
    round(x,y,r,2.733,colour);
    round(x,y,r-7,1.32,colour);
    for(let i=0;i<96;i++){
      const a=i*tau/96;
      line([at(x,y,r+5,a),at(x,y,r+(i%8===0?22:i%2?9:12),a)],colour,i%8?1.4:3.16);
    }
  };
  lens(476,247,105,'#ffeca890');
  oval(476,247,92,92,grad(391,172,565,353,['#fff6c1','#eab36f','#e27847']));
  oval(443,230,84,84,'#654043');
  oval(435,228,75,77,spot(426,184,146,['#432d37','#82503f']));
  for(let j=0;j<4;j++){
    const y=296+j*31;
    const color=['#c68a5d','#895345','#3c3341','#16232f'][j];
    const inst=[[-10,486]];
    for(let i=0;i<124;i++){
      const x=i*8.57,height=33*rand()+23*sin(x*.023+j)+56*cos(x*.008+j*2)+17*rand();
      inst.push([x,y-height],[x+5,y-height]);
    }
    inst.push([1030,533]);fill(inst,color);
  }
  for(const side of [-1,1])group(side===-1?901:123,403,.014,side,()=>{
    for(let i=0;i<10;i++){
      const x=-34+i*28,y=-84+sin(i*2.71)*28+rand()*39;
      rect(x,y,33,-y,navy);
      fill([[x-7,y],[x+13,y-14],[x+43,y]],soot);
      for(let j=0;j<3;j++)rect(x+7*j+5,y+7,4,13,rand()<.5?'#ac7048':'#fbd9a0');
      if(i%3===1)line([[x+6,y],[x+6,y-37],[x+9,y-19],[x+21,y-25]],'#2e2232',2);
    }
    group(92,-143,0,1.32,()=>{
      rect(-24,-23,48,159,soot);
      for(let j=0;j<3;j++)group(0,-46+j*35,0,.83+j*.18,()=>{
        rect(-18,-21,36,26,soot);rect(-12,-14,24,16,'#eab169');
        for(let k=-1;k<2;k++)rect(k*6-1,-17,3,21,navy);
        fill([[-47,-23],[-25,-27],[0,-45],[26,-28],[45,-23],[31,-14],[-30,-14]],soot);
        line([[-47,-25],[-28,-24],[0,-42],[28,-24],[45,-25]],'#dda25c',1.8);
      });
      line([[0,-81],[0,-116]],soot,3);oval(0,-111,4,4,brass);
    });
  },1);
  for(let k=0;k<2;k++){
    const arch=bez([261,409+k*21],[351,323+k*21],[646,329+k*21],[765,413+k*21]);
    line(arch,k?soot:'#d7996e',k?33:9);
    for(let n=0;n<arch.length;n+=2)rect(arch[n][0],arch[n][1]-17,4,21,soot);
  }
  rect(48,412,932,597,grad(0,412,0,1010,['#1c2833','#172632','#2a2228','#693c31']));
  for(let j=0;j<380;j++){
    const x=range(47,915),y=range(409,993),w=range(2,88);
    line([[x,y],[x+w,y+.74],[x+w+8,y+1.73]],Math.abs(x-465)<107?'#fcc17225':'#887f7134',range(.31,2.52));
  }
  lens(512,533,293,'#deb27540');lens(512,533,356,'#ffe7b52d');
  for(let j=0;j<9;j++){
    const a=j*tau/9;
    fill([at(512,533,293,a),at(512,533,293,a+.696),at(512,533,131,a+1.637),at(512,533,131,a+.996)],'#c0e1d508');
    line([at(512,533,290,a),at(512,533,131,a+1.637)],'#ffd7942e',2.6);
  }
  for(const side of [-1,1])group(512+338*side,512,side*.077,1,()=>{
    rect(-36,-575,72,1150,'#0a111abe');
    for(const n of [-1,1]){
      rect(n*33,-574,2,1150,brass);
      for(let h=-530;h<530;h+=19)rect(n*26-3,h,6,7,'#fcc87aaf');
    }
    for(let i=-8;i<9;i++){
      rect(-19,i*73-14,38,65,'#91674d52');
      oval(0,i*73+7,7+i%5,7+i%5,'#f3d69568');
      line([[-17,i*73+44],[0,i*73+18],[17,i*73+32]],'#e0ba896a',2);
    }
  });
  for(let i=0;i<116;i++){
    const x=range(26,980),y=range(67,930);
    line([[x,y],[x+.41,y+range(3,118)]],'#f9e5aa1b',range(.2,.8));
  }
}
function photographer(d,t,sitting){
  const {dot,set,path:p}=die(d.c);
  set(0,0,1,.027*sin(t*.742),()=>{
    p('M-30 2L-23-34L-12-42L10-41L28-25L37 35L19 44L-39 39Z',navy,soot,2.39);
    for(const side of [-1,1])set(0,0,1,0,()=>{
      p('M17 33L34 74H28L7 36ZM13 3L23 7L15 42L13 22L3 27Z',brass,soot,1.2);
      dot(19,-30,18,soot);dot(19,-30,16,brass);
      for(let j=0;j<6;j++)dot(19+10*cos(j*PI/3),-30+10*sin(j*PI/3),3.53,navy);
      dot(19,-30,3.17,vellum);
    },side);
    p('M-30-24H31V19H-30Z','#4f3326',vellum,1.93);
    p('M-29-18L-46 18L-31 45L-20 24ZM30-18L42 18L37 38L22 23Z','#111c37',soot,2);
    dot(0,-2,24,soot);dot(0,-2,21,brass);dot(0,-2,17,navy);
    if(!sitting){dot(0,-2,12,blue);dot(4,-7,4.74,vellum);dot(-5,0,4,soot);}
    else{
      dot(0,-2,14,'#edb480');
      p('M-13-7L-7-15L7-15L13-8L8-9L3-7L-2-11L-3-7Z',soot);
      p('M-10-2Q-7-5-4-2M4-2Q7-5 10-2M-4 5Q0 9 5 5',null,navy,1.71);
      p('M-9 26L-51 10L-63-2L-69 3L-59 20L-21 41Z','#c73929',soot,1.56);
      dot(-65,-3,5.36,'#efad72');
    }
  });
}
export function proofPrint(d,plate,exposed,t){
  const {c,rect}=d,{set,path:p,dot}=die(c);
  const k=min(1,t*1.68);
  set(-2,9+14*(1-k),.935,-.043+(1-k)*.083,()=>{
    rect(-184,-132,373,271,soot);
    rect(-186,-137,372,270,vellum);
    rect(-179,-131,359,226,soot);
    c.save();c.beginPath();c.rect(-173,-126,346,215);c.clip();
    c.drawImage(plate,125,98,1030,806,-173,-126,346,266);
    if(exposed){
      photographer(d,1.18,true);
      for(const [i,k] of [2,3,1,4,0,5].entries()){
        const x=(i%2?-1:1)*[74,124,46][i>>1],y=[-39,4,36][i>>1];
        child(d,k,x,y,.524,1.18+.613*k,true,x<0?1:-1);
      }
    }else{
      set(0,-7,1.46,0,()=>photographer(d,t,false));
      for(let j=0;j<6;j++)set(-136+j*54,61,.92,0,()=>{
        p('M-14 4L-17 22L-13 22L-6 3ZM12 4L16 22H12L6 3Z',soot);
        p('M-19-1L-15-8H17L20 1L17 6H-17Z',brass,soot,1.24);
        p('M-12-4H11L8-1H-12Z',vellum);
      });
    }
    rect(-175,-127,352,220,'#eaa4581c');
    rect(-175,-127,352,220,'rgba(24,14,21,'+(1-k)+')');
    c.restore();
    for(let i=-2;i<3;i++){
      dot(39*i,113,1.84,brass);
      if(i)rect(39*i+(i<0?-56:6),112,50,.83,brass);
    }
    set(0,110,.813,0,()=>{
      p('M-22-2H24L7 10L-7 10Z',soot);
      p('M-13-4L0-19L14-3ZM-16-2H18L4 4Z',brass,soot,1.5);
    });
    p('M135 99L161 102L158 125L133 121Z','#aa3825');
    p('M140 105L153 106L151 118L137 116L139 109L149 110L145 114',null,vellum,1.59);
  });
}
