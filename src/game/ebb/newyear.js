// The last night and the morning after it. Paired scrolls share the same
// curling vine: here it is silk smoke, at dawn it puts out new shoots.
import {at,arc,bez,tau,sin,cos,PI,pair} from './artboard.js';

export function wake(b){
  const {rect,group,fill,strokes,line,oval,round,grad,spot,range}=b;
  const paper='#f9de94',ink='#281b27',smoke='#473039',lac='#99262b',lac2='#e95625',gold='#edab3c',light='#fff3be';
  rect(0,0,1024,1024,spot(512,520,482,['#411725','#671b28','#942624','#681421']));
  function flare(x,y,scale){
    group(x,y,0,scale,()=>{
      for(let j=0;j<33;j++){
        const a=j*tau/33,r=range(86,146);
        const tail=at(0,0,r,a);tail[1]+=32;
        const curve=bez(at(0,0,r*.32,a),at(0,0,r*.67,a),at(0,0,r*.9,a),tail);
        strokes(curve,range(1.67,3.58),j%2?gold:paper);
        oval(...tail,2.13,3.62,light,a);
        oval(...at(0,0,r*.41,a),3.46,1.9,lac2,a);
      }
    });
  }
  flare(726,253,1.12);flare(301,287,.75);flare(544,751,.61);
  for(const side of [-1,1])group(512+309*side,530,.123,side,()=>{
    const silk=bez([103,312],[-226,122],[192,-113],[47,-299]);
    line(silk,ink,39);line(silk,gold,34);line(silk,lac2,26);line(silk,lac,19);
    for(const n of [3,8,17,21]){
      const [x,y]=silk[n];
      for(const z of [32,25,18]){
        round(x+z,y,z,5,paper,.2,4.571);
        round(x-z,y+13,z,4,gold,-.58,4.37);
      }
    }
    function lantern(x,y,s){
      group(x,y,0,s,()=>{
        rect(-2,25,4,64,gold);
        for(let i=-2;i<=2;i++)line([[i,67],[i*3+6,132]],paper,2);
        rect(-26,-59,52,118,ink);
        oval(0,0,59,54,ink);oval(0,0,56,51,lac2);
        for(let i=-2;i<=2;i++)
          line(bez([9*i,-49],[31*i,-29],[31*i,29],[9*i,49]),paper,1.88);
        rect(-27,-58,54,7,gold);rect(-27,51,54,7,gold);round(0,0,32,3,light);
      });
    }
    lantern(35,-71,.91);lantern(8,158,.544);
  },1);
  // The carved head's arched brow shares the two staggered beat marks.
  group(502,246,-.08,.879,()=>{
    const knot=(x,y,w)=>{oval(x,y,w,w,ink);round(x,y,w-3,4,gold);oval(x,y,w*.4,w*.4,paper);};
    for(const side of [-1,1])group(0,0,0,side,()=>{
      fill([[-1,-84],[75,-72],[133,-104],[125,-39],[114,54],[64,102],[-1,97]],ink);
      for(let j=0;j<7;j++){
        const q=at(61,-3,60,-1.51+j*.441);
        oval(...q,28,32,j%2?gold:paper);
      }
      oval(60,-3,59,63,ink);oval(60,-3,49,53,lac2);knot(59,0,38);
      oval(47,11,16,16,ink);oval(43,4,6,6,light);
      const brow=bez([5,-18],[32,-83],[107,-31],[141,-89]);
      strokes(brow,28,lac);strokes(brow,7,paper);
      const lip=bez([0,30],[57,25],[117,58],[72,71]);
      strokes(lip,29,gold);strokes(lip,14,lac);
      for(let j=0;j<4;j++)line([[17*j+9,68],[17*j+11,87]],paper,9);
      for(let j=0;j<8;j++)strokes(bez([j*9,91],[11*j-19,107],[11*j+24,127],[11*j-8,154-5*j]),7,j%2?lac2:gold);
    },1);
    knot(0,-77,31);oval(0,24,32,17,lac2);line([[-16,24],[0,31],[16,24]],ink,4);
  });
  for(let i=0;i<68;i++){
    const a=range(0,tau),r=range(266,428);
    group(...at(512,512,r,a),a,1,()=>rect(-8,-3,16,6,i%3?gold:paper));
  }
  for(let i=0;i<21;i++){
    const x=92+i*41,y=799+11*sin(.746*i);
    round(x,y,51,2.3,gold,3.15,tau);round(x,y+6,51,2.3,smoke,3.15,tau);
    round(x+12,y+22,44,5,lac2,3.15,tau);
  }
}

export function daybreak(b){
  const {rect,group,strokes,line,fill,oval,range,spot,grad,alpha}=b;
  const sky='#334254',indigo='#312952',pine='#1b4a4b',leaf='#458466',gold='#e6b57c',pearl='#fbefd2',rose='#e87e7f';
  rect(0,0,1024,1024,grad(514,103,514,729,['#eca980','#b56576','#63436a','#393557','#262e4e']));
  oval(676,211,89,89,'#ffc084');
  for(let n=0;n<4;n++){
    const y=184+n*42;
    const hills=Array.from({length:118},(_,j)=>[j*9,y+39*sin(.09*j+n*.68)+9*sin(.43*j+n)]);
    fill([...hills,[1051,495],[0,495]],['#95516b','#72425e','#64415c',sky][n]);
    strokes(hills,3.15,'#ed9873');
  }
  rect(0,334,1024,489,grad(0,334,0,565,['#34245100','#2f2849','#2d3047']));
  function foliolate(x,y,a,s){
    group(x,y,a,s,()=>{
      const path=bez([0,0],[3,-33],[16,-48],[29,-21]).concat(bez([29,-21],[62,-44],[57,-13],[97,-2]),bez([97,-2],[75,6],[64,18],[47,14]),bez([47,14],[57,37],[20,31],[0,0]));
      fill(path,pine);line(path,leaf,2.78,true);
      line([[0,0],[44,-3],[92,-3]],gold,1.66);
      for(let j=0;j<4;j++){
        const p=[7+j*13,-3],z=8+j*13;
        line([[z+11,-22],p,[z+19,16]],leaf,2.43);
      }
    });
  }
  function glory(x,y,a,s,pink){
    group(x,y,a,s,()=>{
      for(let i=0;i<5;i++){
        const t=tau*i/5;
        group(0,0,t,1,()=>{
          const fan=bez([-4,3],[-14,-34],[-77,-52],[-48,-88]).concat(bez([-48,-88],[-24,-111],[19,-86],[47,-89]),bez([47,-89],[25,-54],[34,-24],[0,2]));
          fill(fan,grad(0,0,-22,-91,[indigo,pink?'#da6380':'#6a5fa0',pink?'#fb9b8f':'#939ade',pearl]));
          strokes(bez([-6,5],[7,-37],[-32,-67],[-37,-88]),8,pearl);
          for(let j=-3;j<4;j++){
            const p=[j*10,-89];
            strokes(bez([0,0],[j*.7,-38],[9*j+5,-77],p),1.94,pink?'#b95561':'#625082');
          }
        });
      }
      for(let j=0;j<5;j++){
        const p=at(0,0,30,tau*j/5);
        line([[0,0],p],pearl,5.5);oval(...p,5,3.2,gold,j*.73);
      }
      oval(0,0,13,14,pearl);
    });
  }
  for(const side of [-1,1])group(512+287*side,530,-.04,side,()=>{
    const stem=bez([-129,345],[132,155],[17,-156],[-121,-327]);
    strokes(stem,t=>8-6*t,leaf);line(stem,gold,1.51);
    for(let i=1;i<24;i+=2){
      const p=stem[i],turn=(i%4===1?-.52:3.68)+.08*sin(i);
      const end=at(...p,range(62,117),turn);
      const curl=bez(p,[p[0]+61,p[1]-25],[end[0]+39,end[1]+34],end);
      line(curl,leaf,4);line(curl,gold,1.37);
      foliolate(...p,turn-.25,range(.611,1.15));
      if((i+side)%6===0)glory(...end,.74*i,.46+.21*sin(i*.5),i%4===1);
    }
    glory(-16,side===1?107:-134,.34,.829,side===1);
  },1);
  glory(521,235,.261,.417,true);glory(342,783,.275,.573,false);
  for(let i=0;i<145;i++){
    const r=range(202,461),a=range(0,tau);
    const [x,y]=at(512,512,r,a);
    alpha(range(.14,.84),()=>oval(x,y,range(1,3),range(1.21,4.25),i%2?rose:pearl,a));
  }
}

