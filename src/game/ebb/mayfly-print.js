// A damp quay mat rather than a second petal court. The western reed/rope
// brushwork belongs along the net rack, while enemy petals have the only firm
// shapes on the dry clear centre.
import {bez,sin,cos,PI} from './artboard.js';

export function mayflyMat(b){
  const {rect,grad,spot,range,rand,diff,strokes,line,oval,fill,alpha}=b;
  rect(0,0,1024,1024,grad(99,182,918,844,['#415563','#546779','#68777d','#6d746f','#8c7a62']));
  rect(0,0,1024,1024,spot(647,683,598,['#a985472a','#7a695010','#313a411a','#1a32475a']));
  // The rain has two broad drying edges and a small island of brighter stone,
  // not a diagram at the origin. Deliberately asymmetric reed/scum washes.
  const western=bez([221,54],[394,239],[169,563],[385,854],28);
  fill([[44,47],...western,[175,1001],[5,865]],grad(130,89,424,785,
    ['#243f56','#304f61','#4e6d6b','#6679698e']));
  const tide=bez([912,94],[772,310],[962,546],[729,859],25);
  fill([[1024,73],...tide,[936,923],[1024,913]],grad(901,112,949,906,
    ['#3e5968','#537577','#7f8067a9','#917a68']));
  for(const [i,w] of [western,tide].entries()){
    strokes(w,t=>.551+7.824*(1.-Math.abs(2*t-1.)),i?'#c2b58b6e':'#a6b4a772');
    line(w.map(([x,y],j)=>[x+4.63*sin(j*.63+i),y-1.824]),i?'#e6d59e38':'#aabfb34c',2.418);
  }
  const apron=bez([273,773],[361,702],[644,758],[797,790],25);
  fill([...apron,[962,1024],[201,962]],grad(493,737,517,927,
    ['#a3906a28','#a991655c','#7e6a5552']));
  for(let i=0;i<174;i++){
    const x=rand()*1024,y=rand()*1024,edge=Math.abs(x-512)+.46*Math.abs(y-512);
    oval(x,y,range(8,53),range(1.3,9.0),edge>230?'#839c8614':'#37494b15',diff()*.29);
  }
  // Rope stains hug the pier edge. They never point at a nonexistent bridge.
  for(const [i,x,y,a] of [[0,205,278,.08],[1,188,609,-.15],[2,229,739,.28],[3,826,736,-.47]]){
    alpha(i===3?.48:.74,()=>{
      for(let j=0;j<12;j++){
        const v=y+j*9-39,u=x+19*sin(j*.531+i),r=49+16*cos(j*.72);
        const pts=bez([u-r,v],[u-r*.36,v-14+i*2],[u+r*.72,v+7],[u+r,v-12+a*63]);
        line(pts,'#2d4d514a',1.34+j%3*.38);
        if(j%4===0)strokes(pts,1.22,'#9aab877a');
      }
      for(let j=0;j<7;j++){
        const a=-1.11+.216*j,u=x+13*sin(j*.47),v=y+34*cos(j*.83),r=25+j*5;
        const blade=bez([u,v],[u+9*cos(a),v-8],[u+r*.71*cos(a),v-r*.52],[u+r*cos(a),v-r]);
        line(blade,'#344e444e',1.31);if(j%3===0)oval(...blade.at(-1),2.48,5.82,'#a1997166',a+PI/2);
      }
    });
  }
}
