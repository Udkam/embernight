// Original fabric/court study for the Year Watch. Danger lives in the
 // brush layer; the floor never borrows its red edge or number shapes.
import {bez,cos,sin,PI} from './artboard.js';

export function yearWatchMat(b){
 const {rect,fill,line,oval,strokes,group,grad,spot,range,rand}=b;
 const blued='#273242',ink='#302b38',well='#252834',dry='#4d3f49',warm='#5c4244';
 rect(0,0,1024,1024,grad(0,97,0,923,['#383444','#4b3a45','#514047','#343645','#232b37']));
 rect(0,0,1024,1024,spot(474,461,614,['#7a53401e','#4a3a3810','#17273126','#151c2b78']));
 // Offset woven stripes. Irregular lengths, width, rhythm and small
 // broken joins read as fabric/wood, not a grid of coordinate cues.
 for(let j=0;j<32;j++){
   const y=25+j*29.7+1.18*sin(j*1.73),offset=j*170%430;
   if(j%5===0)rect(0,y-12,1024,21,j%2?'#46354169':'#2b304731');
   rect(0,y,1024,1.34,j%4===1?'#a37d6943':'#21192a56');
   rect(0,y+1.99,1024,.83,'#d2a88f2a');
   for(let k=-1;k<4;k++){
     const x=k*368+offset+(k%2===0?8*rand():42*rand());
     line([[x-6,y+1],[x,y+5.5],[x+1.12,y+25.3]],j%3===0?'#211d2a91':'#32253674',1.26);
     if((k+j)%3===0)for(let i=0;i<6;i++)
        line([[x-4.2,y+5.9+i*3.05],[x+4.5,y+7.6+i*3.05]],'#916f6038',.88);
   }
 }
 // Hand-cut lengths of burgundy cloth: a warmer frame at the outer
 // third, not a new rectangle or sparkling route across the fight field.
 for(const [x,y,k,first] of [[61,454,1,'#623942'],[949,554,-1,'#74434c']])group(x,y,0,k,()=>{
   const twists=bez([104,-322],[42,-142],[110,78],[63,303],34);
   const hem=bez([85,-303],[19,-137],[86,126],[49,297],30);
   fill([[-72,-322],...twists,[-81,328]],grad(-54,9,117,9,[first,'#68404e','#51404e','#4b3d4910']));
   strokes(hem,12.58,'#683d49');
   strokes(hem,3.018,'#9773606b');
   for(let j=1;j<30;j+=2){
      const [x,y]=hem[j];
      line([[x-9,y-3],[x-4,y+5]],'#a1847578',2.121);
   }
   if(k>0){
      const oldTurn=bez([-38,-51],[-18,-86],[34,-63],[57,-98],17);
      strokes(oldTurn,t=>3.04-1.887*t,'#9b725e90');
      for(let i=2;i<14;i+=3)oval(oldTurn[i][0]-11,oldTurn[i][1]+6,2.337,1.633,'#9c766486');
   }
 },1);
 // Patina follows the sill and paths taken while carrying the costume.
 // The central yielding space has no large lion head, spot or fireworks.
 for(let i=0;i<106;i++){
    const x=range(227,796),y=range(407,717);
    if(rand()>.59)group(x,y,.04*rand(),1,()=>{
      strokes(bez([-3,0],[35,-1],[44,2],[range(49,72),2],12),range(.53,2.33),'#b38b7c18');
      if(rand()>.81)oval(range(-4,9),range(-1,1),1.4,.77,'#ceb19732');
    });
 }
 for(const [x,y,side] of [[114,446,-1],[919,557,1],[829,136,1]]){
    // Repair wedges, not decorative corner boxes with hazard-like borders.
    group(x,y,side*.12,side,()=>{
       fill([[-109,-41],[49,-28],[63,-6],[61,42],[27,64],[-98,55]],
            grad(-29,-61,90,60,['#302c3a','#50404d','#503645']));
       line([[-106,-43],[-67,-40],[-11,-32],[49,-28],[63,-6]],'#91776c60',2.4);
       for(let j=0;j<15;j++){
          const x=-93+j*10.2;
          line([[x,-40+j*.84],[x+3.5,-32+j*.84]],'#b68c7352',1.56);
       }
    },1);
 }
 // Residual pigment only at the edges. The gold now belongs to a
 // physical hanging cloth on the stage, not a diagram on the middle mat.
 for(const [x,y,a] of [[507,118,0],[133,820,-.334],[910,886,.371]])group(x,y,a,1,()=>{
    const curl=bez([-107,4],[-52,48],[-32,-35],[32,5],25);
    const tip=bez([30,4],[59,39],[76,34],[106,3],22);
    strokes(curl,12,warm);strokes(tip,7,dry);
    strokes(curl,3.273,'#9b6d4b93');
    for(let i=0;i<11;i++){
       const u=PI*i/10,q=[76*cos(u),25*sin(u)];
       if(i%3!==1)fill([[q[0]-6,q[1]],[q[0],q[1]-3],[q[0]+5,q[1]],[q[0],q[1]+2]],'#a475574e');
    }
 });
 rect(0,1001,1024,23,ink);rect(0,1002,1024,1.94,'#a572548f');rect(0,23,1024,4.9,blued);
 for(let x=21;x<1024;x+=11)
   line([[x,993],[x-8+(x%5),1019]],x%4?'#8e6e6252':well,1.22);
}
