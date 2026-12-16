// Theatre: perforated silk over a lamp, mirrored timber joints and two
// separate sides of the same mask. A stage, not a red version of the quay.
import {abs,cos,sin,PI,at,tau,interp,min,max,floor,pow,arc,bez,pine,moth} from './artboard.js';
const black='#240f22',scarlet='#a6262d',amber='#f5ba59',wheat='#ffdb8e',wine='#530f28';
function silkLamp(b,x,y,k){
  const {group,line,round,fill,oval,spot,rect,strokes}=b;
  group(x,y,0,k,()=>{
    line([[0,-116],[0,63]],black,2);
    line([[0,27],[0,61]],amber,3);
    for(let j=-3;j<=3;j++)line([[j*.6,46],[j*1.58,94-(j%3)*5]],j%2?scarlet:amber,1.87);
    oval(0,0,65,65,spot(0,0,65,['#fff8a2b3','#ec6b2662','#ec4f2a02']));
    oval(0,0,28,37,spot(1,-1,36,['#ffdc84','#e85625','#9c1123']));
    for(let j=-3;j<=3;j++)line(bez([-11,j*10],[0,j*9.47],[0,j*9.53],[14,j*10]),'#3f11256b',1.37);
    for(let j of [-1,1])line(bez([0,-35],[29*j,-23],[29*j,22],[0,35]),'#562036aa',2.17);
    rect(-11,-39,22,7,black);rect(-12,32,24,6,black);rect(-9,-34,18,1.78,wheat);
  });
}
function paperMask(b,x,y,angle,side,k){
  const {group,fill,line,oval,round,strokes}=b;
  group(x,y,angle,side*k,()=>{
    const lobes=bez([0,-49],[26,-55],[53,-18],[38,18]).concat(bez([38,18],[32,74],[18,73],[0,77]));
    for(const q of [-1,1])group(0,0,0,q,()=>{
      const ink=q>0?wheat:black,silk=q>0?wine:amber;
      fill(lobes,silk);line(lobes,black,3);
      fill([[2,5],[12,-24],[52,-35],[27,-14],[13,4]],ink);
      fill(bez([6,18],[13,-4],[34,7],[37,-9]).concat(bez([37,-9],[38,9],[30,33],[6,18])),ink);
      oval(22,14,7,3.91,silk,-.334);oval(22,14,1.85,3.67,ink);
      strokes(bez([12,30],[53,15],[14,69],[7,66]),5.4,ink);
      round(26,33,6,1.67,ink,.15,4.612);
      fill([[0,38],[19,51],[0,46]],ink);line([[5,43],[11,48],[5,55]],scarlet,3.76);
      for(let i=0;i<5;i++){
        const t=i*.24-1.287,dx=cos(t)*124,dy=sin(t)*124;
        const leaf=bez([17,-43],[34,-72],[dx-27,dy-8],[dx,dy]).concat(bez([dx,dy],[dx-34,dy+18],[62,-23],[38,-19]));
        fill(leaf,black);line(leaf,amber,1.73,true);oval(dx-13,dy+5,7,3.3,scarlet,t);
      }
      line(bez([9,51],[81,59],[28,-61],[114,-125]),black,3.92);
    },1);
    oval(0,-42,31,22,black);oval(0,-42,21,13,scarlet);round(0,-42,13,2,wheat);
    line([[0,-61],[0,-26]],wheat,2.4);line([[-18,-42],[18,-42]],wheat,2.3);
  },k);
}
export function playhouse(b){
  const {rect,oval,fill,line,group,alpha,grad,spot,bracket,rand,diff,range,round,strokes}=b;
  rect(0,0,1024,1024,spot(500,476,524,['#b9532f','#8d3135','#56203b','#1c0d24']));
  for(let i=0;i<49;i++){
    const x=21*i;
    rect(x,0,20.3,1024,grad(x,0,x+21,0,['#400c2100','#ffc3800b','#210e2109']));
    for(let j=0;j<11;j++){
      const p=x+rand()*21,y=range(120,870);
      strokes(bez([p,y],[p+2,y+41],[p-3,y+84],[p,y+133]),range(.5,1.7),'#efbd7320');
    }
  }
  for(let r of [283,304,319,327,362,388,408]){
    const scallop=[];
    for(let i=0;i<=528;i++){
      const a=i*tau/528;
      scallop.push(at(512,512,r+17*cos(8*a)+7*cos(16*a),a));
    }
    line(scallop,r===319?'#ffe5a24f':'#eeab573e',r===319?5:1.8,true);
  }
  for(let i=0;i<32;i++)group(512,512,i*tau/32,1,()=>{
    const stem=bez([0,123],[16,193],[13,253],[0,309]);
    strokes(stem,i%2?1.51:2.68,'#fecf6839');
    for(let j of [-1,1])group(0,0,0,j,()=>{
      const curl=bez([0,302],[77,327],[21,175],[0,165]).concat(bez([0,165],[39,241],[7,279],[0,302]));
      fill(curl,i%2?'#42142627':'#ff9d6322');
      if(i%2===0)line(bez([0,339],[39,331],[31,378],[0,398]),amber,1.616);
    },1);
    oval(0,316+17*cos(8*i*tau/32),3.7,8,'#edb96e69');
  });
  for(const side of [-1,1])group(512,0,0,side,()=>{
    for(let j=0;j<9;j++){
      const inset=j*14,corner=[453-inset,102+j*32],p=[-11,65+j*8];
      const first=bez(p,[104,224+j*8],[306,224+j*17],corner);
      const last=bez(corner,[348+inset*.36,448],[401-inset*.36,754],[242+j*27,909]);
      const color=grad(0,110,357,672,[j%2?black:wine,j%2?wine:scarlet,j%2?'#390f21':'#712336']);
      fill([[0,0],...first,...last,[535,1024],[535,0]],color);
      line(first,j%2?black:'#f9ac5b99',j%2?7:2.23);
      for(let k=0;k<13;k++){
        const idx=floor(range(1,first.length-1)),[x,y]=first[idx];
        oval(x,y+6,1.61,4.78,amber,.074*side);
      }
    }
    // Vertical side screens frame the playable apron, not the stage centre.
    rect(336,152,9,678,'#18122ad2');rect(343,177,3,610,'#ce793d');
    for(let i=0;i<14;i++){
      bracket(376,200+i*43,27,20,.91,'#cb704f91');bracket(394,207+i*43,31,16,.82,'#c47d4b96');
    }
    for(let j of [219,305,726,812])silkLamp(b,312+(j%2?-2:47),j,.464+rand()*.214);
    for(let i=0;i<16;i++){
      const a=i*.58;
      line(bez([359,283],[282,345],[301,601],[358,705]),'#210f2812',i*.91);
      if(i%4===0)moth(b,245+38*sin(a),337+19*i,-.74+sin(a),.4+rand()*.277,'#d6733793','#572136bb',amber);
    }
  },1);
  for(let j=0;j<3;j++){
    const curve=bez([97,173-j*32],[343,278-j*47],[666,271-j*45],[951,158-j*31],72);
    line(curve,black,4.84);line(curve,wheat,1.11);
    for(let n=2;n<curve.length-5;n+=4){
      const [x,y]=curve[n];fill([[x-9,y],[x+6,y+1],[x+3,y+14]],j%2?amber:scarlet);
    }
  }
  for(let j=0;j<3;j++)silkLamp(b,397+121*j,231+(j%2?13:-4),j%2?.761:.447);
  paperMask(b,249,472,.158,1,.816);paperMask(b,775,472,-.158,-1,.816);
  for(let i=0;i<9;i++){
    const x=223+72*i;
    oval(x,798,41,17,'#260f22');oval(x,790,24,8,amber);
    oval(x,779,42,42,spot(x,779,42,['#ffeb9fbf','#f79e3817','#f38e2302']));
  }
  for(let i=0;i<284;i++)oval(range(201,826),range(172,831),range(.5,2.2),range(.7,1.4),i%4?'#e79c6553':'#ffff9e96',diff());
}
