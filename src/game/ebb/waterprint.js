// Opposite reaches of the barrel canal: plant pigments and a sun-exposed
// shipwright's vellum. The ribs are built around a spine, not a stock drawing.
import {at,arc,bez,tau,sin,cos,PI,atan2,pair} from './artboard.js';

function teaLeaf(b,p,d,k,colour,lite){
  b.group(...p,d,k,()=>{
    const mid=bez([0,0],[22,-5],[52,-5],[78,-21]);
    const lo=bez([0,0],[12,18],[42,10],[78,-21]);
    const hi=bez([0,0],[16,-22],[40,-21],[78,-21]);
    b.fill([...hi,...lo.slice().reverse()],colour);b.line(mid,lite,1.2);
    for(let i=3;i<17;i+=4){
      b.line([mid[i],hi[i+3]],lite,.87);
      b.line([mid[i],lo[i+4]],lite,.72);
    }
  });
}

export function harvest(b){
  const {rect,spot,oval,line,fill,grad,range,strokes,group}=b;
  const dark='#122e2f',blue='#154d48',plum='#7f3a36',gold='#dfba78',dust='#88ac7a',light='#fff0cd';
  rect(0,0,1024,1024,grad(600,146,508,811,['#ecd597','#769879','#154c48','#133c3e','#427766']));
  oval(364,173,64,64,'#f4c586');
  for(let j=0;j<3;j++){
    const h=143+j*43;
    const edge=Array.from({length:105},(_,i)=>[i*10,h+34*sin(i*.12+j*1.69)+17*cos(i*.28-j*1.2)+5*sin(i*.72+1.45)]);
    fill(edge.concat([[1024,h+200],[0,h+195]]),['#597c62','#215854',blue][j]);
    line(edge,'#b5b378',2);
  }
  for(let k=0;k<13;k++){
    const y=207+10*k;
    const lip=bez([30,y-98],[234,y-87],[330,y+32],[579,y-7]).concat(bez([578,y-7],[775,y-43],[862,y-62],[1090,y+12]));
    line(lip,k%3?dust:gold,3.31);
    for(let j=0;j<42;j+=4){
      const a=lip[j],z=lip[j+1];
      for(let u=0;u<5;u++)oval(...pair(a,z,u/5),1,3.81,'#efe4ab',range(-.83,.5));
    }
  }
  rect(0,243,1024,436,grad(0,250,0,534,['#19494609','#0e4348cc','#1a4b4c','#164541']));
  for(let k=0;k<19;k++){
    const y=541+19*k,n=68*sin(k*.37);
    const edge=bez([-97,y+51],[236,y-160],[595,y+n],[711,y+97]).concat(bez([711,y+97],[862,y+109],[968,y+75],[1068,y+9]));
    strokes(edge,range(2.35,9.83),k%3?'#78b59b66':'#c1d9ad5c');
    line(edge.map(([x,y])=>[x,y+11]),k>8?'#67a286':'#46887570',1.53);
  }
  const blossom=(x,y,spin,k)=>{
    group(x,y,spin,k,()=>{
      for(let n=0;n<6;n++)group(0,0,tau*n/6,1,()=>{
        oval(4,-24,20,23,n%2?light:'#ebc998',-.24);
        strokes(bez([6,-8],[9,-18],[-9,-22],[2,-43]),2,plum);
      });
      oval(0,0,13,13,gold);
      for(let j=0;j<27;j++){
        const p=at(0,0,range(9,23),tau*j/27);
        line([[0,0],p],plum,1);oval(...p,2.316,2.316,j%2?plum:gold);
      }
    });
  };
  for(const side of [-1,1])group(512+303*side,513,0,side,()=>{
    const branch=bez([86,337],[162,132],[-112,-72],[42,-267]);
    strokes(branch,t=>12*(1-t)+2,dark);
    strokes(branch.map(([x,y])=>[x+3,y]),2,gold);
    for(let n=2;n<24;n+=2){
      const p=branch[n],end=at(...p,77+13*sin(1.2*n),n%4?3.83:-.831);
      strokes([p,pair(p,end,.48),end],4.11,dark);
      for(const d of [0,1]){
        const a=atan2(end[1]-p[1],end[0]-p[0]);
        teaLeaf(b,pair(p,end,d?.5:.81),a+d*.881,.816+range(-.26,.26),d?dark:dust,d?dust:light);
      }
      if(n%6===0||n===4)blossom(...end,n,.64+range(-.17,.18));
    }
  },1);
  for(const [x,y,a] of [[302,303,.8],[466,819,1.7],[723,732,-1.22],[763,386,-.41]]){
    teaLeaf(b,[x,y],a,1.31,'#51764d','#e7d191');blossom(x,y,a,.73);
  }
  for(let n=0;n<69;n++){
    const a=range(0,tau),r=range(254,419),p=at(512,512,r,a);
    oval(...p,range(2,6),range(3,9),n%2?'#dcd5b6':'#ddad71',a);
  }
  rect(0,0,1024,1024,spot(518,512,411,['#001b253b','#1e454124','#1d211a0f']));
}

const shipwrightInk=Object.freeze({sea:'#0c354d',pale:'#c6ebd8',edge:'#71b2be',bay:'#17516a',copper:'#dd974f'});
export function shipwrightGrid(b,quiet=false){
  const {rect,line,spot}=b;
  rect(0,0,1024,1024,spot(574,501,602,['#0b2941','#0b3452','#135071','#0a213d']));
  for(let i=0;i<33;i++){
    const lineColor=quiet?(i%4?'#83b8c417':'#8dcada2e'):(i%4?'#83b8c429':'#8dcada66');
    line([[32*i,0],[32*i,1024]],lineColor,1);line([[0,32*i],[1024,32*i]],lineColor,1);
  }
}
export function shipwrightCompass(b,x,y,r){
  const {group,line,fill,oval,round}=b;
  const {pale,edge,bay,copper}=shipwrightInk;
    group(x,y,0,r/118,()=>{
      for(const w of [83,91,102,109])round(0,0,w,1.8,edge);
      for(let k=0;k<64;k++)line([at(0,0,k%4?95:87,k*tau/64),at(0,0,102,k*tau/64)],k%4?edge:pale,1.5);
      for(let j=0;j<8;j++)group(0,0,j*tau/8,1,()=>{
        const n=j%2?58:119;
        fill([[0,0],[0,-n],[14,-1]],j%2?edge:copper);
        line([[0,0],[-14,0],[0,-n],[15,0]],pale,1.7);
      });
      oval(0,0,14,14,bay);round(0,0,13,3,pale);
    });
  }

export function blueprint(b){
  const {rect,group,line,fill,oval,round,strokes}=b;
  const {sea,pale,edge,bay,copper}=shipwrightInk;
  shipwrightGrid(b);
  shipwrightCompass(b,741,747,83);shipwrightCompass(b,250,559,48);shipwrightCompass(b,302,255,89);
  // Flattened ventral section. The mandible encloses the first row of ribs.
  group(505,332,-.152,1,()=>{
    const spinal=bez([-231,6],[-51,-93],[213,-48],[342,67],33);
    const head=bez([-142,-21],[-148,113],[-291,191],[-348,136]).concat(bez([-348,136],[-369,23],[-255,-69],[-180,-61]));
    fill(head,bay);line(head,pale,4,true);
    strokes(bez([-340,144],[-258,141],[-251,73],[-166,-13]),12,pale);
    line(bez([-352,119],[-321,133],[-217,46],[-188,-36]),copper,2.6);
    for(let i=0;i<13;i++){
      const n=i/13;
      line([[-329+88*n,94-91*n],[-308+86*n,119-66*n]],edge,1.8);
    }
    oval(-222,12,28,19,sea,-.673);round(-222,13,14,2,pale);
    const tailFin=bez([306,36],[289,-24],[331,-86],[389,-89]).concat(bez([389,-89],[349,-47],[376,-24],[349,74]),bez([349,74],[308,118],[302,157],[229,171]),bez([229,171],[264,105],[257,68],[306,36]));
    fill(tailFin,bay);line(tailFin,edge,4,true);
    for(let i=0;i<10;i++)line([[324,50],[310+6*i,-21-6*i]],pale,1.6);
    for(let i=5;i<23;i++){
      const p=spinal[i],n=(i-5)/17,h=157-110*n;
      const rib=bez(p,[p[0]+21,p[1]+h*.27],[p[0]+26,p[1]+h*.82],[p[0]-17+42*n,p[1]+h]);
      strokes(rib,10-n*5,pale);line(rib,edge,1.66);
      line([p,[p[0]+12,p[1]-48+17*n]],pale,3);
    }
    for(let j=2;j<32;j++){
      const q=spinal[j],n=1.34-j/38;
      group(...q,-.44+.031*j,n,()=>{
        rect(-7,-9,15,18,bay);line([[-7,-8],[8,-8],[8,8],[-7,8],[-7,-8]],pale,3);
        oval(0,0,3.42,3.42,copper);
      });
    }
  });
  for(const side of [-1,1])group(512+280*side,562,0,side,()=>{
    for(let j=0;j<9;j++){
      const x=22+11*j,y=142+7*j;
      const r=bez([x+11,-143],[x+32,-61],[x+69,y-77],[-79-11*j,y+116]);
      line(r,edge,1.85);line([r[0],[-27,-172]],copper,1.31);
      oval(...r[17],2.5,2.5,pale);
    }
  },1);
  for(let i=0;i<5;i++)line([[188,802+7*i],[337,802+7*i]],pale,1.2);
  for(let i=0;i<8;i++)round(445,597,136+4*i,.92,'#d5faff57',.26*i,.69+.31*i);
}
