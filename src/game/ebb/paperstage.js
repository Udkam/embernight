// The field stroke and its letter are two stages of the same print. Use the
// existing drawing and one small jointed cast instead of shipping a movie.
import {proofPrint} from './filmprint.js';
import {die,martenLeaf} from '../tide/woodcut.js';
import {springScene} from './spring-story.js';
import {springBeat,springPage} from './spring-beat.js';
import {springPostPrint} from './spring-print.js';
import {rootReady} from './nursery-way.js';
import {child} from './children.js';
import {board} from './murals.js';
import {books,ribbons,islands,last,heart} from './delta.js';
import {envelopes} from './postmark.js';
import {lastShoe} from './last-shoe.js';
import {missingStreet} from './missing-street.js';
const {sin,cos,PI,min,max}=Math;
const dark='#11192a',paper='#f6dfa6',copper='#ac6638',sand='#dca967',mint='#a6eccb';
export function canIllustrate(m,s){
  return !!m.leaf||!!islands[s.id]&&m.type==='talk'||s.tide?.arc?.epilogue==='home'&&m.items.some(q=>q.key==='descend');
}
function fan(d,leaf,t){
  const {c,circle,segment}=d;
  const o=islands[leaf.id],pic=board(o.book>=0?o.book+(o.outer?7:0):6);
  const tint=(o.outer?ribbons[o.book]:books[o.book])?.colour||sand;
  const growth=min(1,t*2.477);
  d.glow(0,0,224,tint+'46');
  circle(0,-7,143,dark,'#ffd58c8a',1.158);
  circle(0,-7,131,null,tint,3.33);
  c.save();c.beginPath();c.arc(0,-7,126,0,PI*2);c.clip();
  c.globalAlpha=.843;
  c.drawImage(pic,pic.width*.113,pic.height*.108,pic.width*.777,pic.height*.777,-149,-132+3.24*cos(t*.952),299,297);
  const g=c.createLinearGradient(0,-134,0,119);
  g.addColorStop(0,'#13142218');g.addColorStop(.7,'#120a1a28');g.addColorStop(1,'#060e20d9');
  c.fillStyle=g;c.fillRect(-140,-143,280,270);
  for(let i=0;i<5;i++){
    const h=50*(1-growth);
    if(h>0)d.rect(-133,-132+i*52,266,h,dark);
  }
  c.restore();
  const tint2=tint+'ac';
  for(let i=0;i<72;i++){
    const angle=PI*(i/36+t*.013);
    const w=146+(i%6===0?13:i%2?3:6);
    segment(138*cos(angle),138*sin(angle)-7,w*cos(angle),w*sin(angle)-7,i%3?tint2:paper,i%6?1:2.281);
  }
}
function letter(d,t,hold){
  const {set,path:p,dot}=die(d.c);
  set(65,64+5*sin(t*1.783),.766,-.112+.048*sin(.732*t),()=>{
    p('M-93-45L84-54L102 33L-80 51Z',paper,dark,4.318);
    p('M-79 49L8-9L101 33Z','#c69965',copper,2.11);
    p('M-93-45L0 10L84-54Z','#f3d9a3',copper,2.78);
    p('M-73-31L-66 21M-63-24L-60-6M-54-20L-52 6',null,copper,2.19);
    dot(2,3,17,copper);dot(2,0,14,hold?'#22746c':'#b53226');
    p('M-9-6H9V8H-6V-6M0-6V5M-4 1H8',null,paper,2.28);
  });
}
function welcome(d,s,t){
  const {set,path:p,dot}=die(d.c);
  for(const k of [0,1,2,3,4,5]){
    const column=k<3?k:k-3;
    const right=k>=3;
    const x=(right?1:-1)*[57,98,142][column],y=[-71,-20,37][column];
    child(d,k,x,y,.52+column*.017,t+k*.118,true,right?-1:1);
  }
  set(0,88,1,0,()=>{
    p('M-143-11L137-18L177 17L142 43L-155 38L-184 12Z','#753927',dark,3.82);
    p('M-143-11L137-18L177 17L-184 12Z','#b86a3c','#df9358',1.498);
    for(let j=0;j<7;j++){
      const a=j*PI*2/7-PI/2,x=cos(a)*127,y=13.3*sin(a)-4;
      set(x,y,j===0?.92:.66,0,()=>{
        p('M-22-5Q-17 14 0 15Q19 11 22-6Z',j===0?mint:paper,dark,2.38);
        dot(0,-6,21,j===0?paper:copper,.23);
        d.segment(-19,0,20,0,'#29545d',2.157);
      });
    }
    for(let k=0;k<3;k++)set(-31+30*k,-27+3.67*sin(2.37*t+k),.711,.25*sin(t+k),()=>{
      p('M0 7Q-17-12 2-36Q12-53 0-67Q25-47 12-30Q-1-14 0 7','#f6e7c391');
    });
  });
}
function stamps(d,s,t){
  const slots=envelopes(s.tide.arc);
  for(let k=0;k<6;k++){
    const x=(k-2.5)*53,y=139+3.17*sin(t*1.71+k);
    const shade=slots[k]===1?mint:slots[k]===2?'#ffa075':'#97887a';
    d.circle(x,y,21.26,'#101925f0',shade,1.239);
    for(let i=0;i<slots[k];i++)d.diamond(x+(i*2+1-slots[k])*5.3,y-18,4.147,shade,dark,.811);
    d.text(books[k].scion,x,y+1,13.92,shade,'center','serif',661,41);
  }
}
export function paperStage(d,s,x,y,scale,t,hover){
  const m=s.panel;
  const leaf=m.leaf||{id:islands[s.id]?s.id:heart,scene:'ward',
    home:s.tide.arc.epilogue==='home'&&(s.id==='Haven'||s.id===heart)};
  const o=islands[leaf.id],k=leaf.actor??o.book;
  const {set,spark}=die(d.c);
  const stamp=['address','sent','send'].includes(leaf.scene);
  d.group(()=>{
    if(leaf.scene==='photo'||leaf.scene==='negative'){
      proofPrint(d,board(13),leaf.scene==='photo',t);
      return;
    }
    set(0,stamp?-19:0,stamp?.88:1,0,()=>{
      fan(d,leaf,t);
      if(springScene(s,leaf.id)){
        if(springPostPrint(d,s,leaf,t,hover))return;
        const returned=rootReady(s),page=springPage(s,returned);
        const note=leaf.scene==='letter'&&leaf.id==='Mayfly'?'Bough':
          leaf.scene==='letter'&&leaf.id==='Aurora'&&returned?'Nest':'Rest';
        martenLeaf(d,page??note,springBeat(page,t,returned));
        if(leaf.scene==='letter'||stamp)set(-116,69,.46,0,()=>letter(d,t,leaf.scene!=='send'));
      }else if(leaf.home)welcome(d,s,t);
      else if(leaf.scene==='send'||leaf.scene==='address'){
        child(d,k,-73,-14,.858,t,false,1);child(d,(k+1)%6,75,-17,.886,t+.856,true,-1);
        set(-31,45,.55,0,()=>letter(d,t,false));
      }else if(k>=0){
        const off=(1-min(1,t*2.32))**2;
        const carry=leaf.scene!=='letter'?null:o.id==='Epicycle'?lastShoe:o.id==='Umbra'?missingStreet:null;
        child(d,k,-29-43*off,-29+21*off,1.233,t,leaf.scene==='sent',1,carry);
        if(leaf.scene==='letter'&&!carry)letter(d,t,true);
      }else if(o.id===last){
        child(d,5,-67,-13,.951,t,false);child(d,0,66,-4,.911,t+.644,false,-1);
      }else if(stamp||s.tide.arc.readings.length)letter(d,t,true);
      for(let i=0;i<37;i++){
        const x=193.7*sin(3.914*i+t*.065),y=143-((i*27+t*(4.5+(i%6)*2.53))%277);
        const w=sin(2*t+i*17);
        if(w>0)spark(x,y,.107+w*(i%3?.098:.247),.35*t+i,i%2?paper:sand);
      }
    });
    if(stamp)stamps(d,s,t);
  },x,y,0,1,scale);
}

