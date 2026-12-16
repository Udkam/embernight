// Two inks meet on a folded blank. Wide, quiet composition under the eyes.
export function foldPrint(b){
  const {rect,grad,line,fill,round,oval,rand,range}=b;
  rect(0,0,1024,1024,grad(0,0,0,1024,['#27363e','#344953','#343d46','#392b37','#1c2d37']));
  const seam=[[636,0],[582,197],[515,390],[471,594],[408,811],[331,1024]];
  fill([[0,0],...seam,[0,1024]],'#526064bd');
  for(let k=0;k<6;k++){
    const off=(k-2)*3.21;
    line(seam.map(([x,y])=>[x+off,y]),k===3?'#c7b38f69':'#dfd8b644',k===3?2.83:1.37);
  }
  for(const [row,start] of [[0,87],[1,211],[2,774],[3,884]]){
    for(let i=0;i<77;i++){
      const x=range(147,884),y=start+range(-24,28),w=range(1.15,17.8);
      const c=(row+i)%13?'#a6b3a737':'#e6d0a274';
      line([[x,y],[x+w,y+range(-4,4)]],c,range(.51,1.31));
    }
  }
  for(const side of [0,1]){
    const cx=side?798:229, cy=side?179:303;
    for(let i=0;i<4;i++){
      const r=44+i*13.8;
      round(cx,cy,r,i%2?1.97:3.31,side?'#d69d702b':'#d4d4b34e',.38+i*.14,5.66-i*.25);
    }
    oval(cx,cy,4.11,4.14,side?'#d58a5d84':'#efdeb278');
  }
  for(let n=0;n<437;n++){
    const x=range(0,1024),y=range(0,1024),w=range(2,36);
    if(x>300&&x<732&&y>347&&y<694&&rand()<.66)continue;
    line([[x,y],[x+w,y+range(-2.1,2.1)]],n%7?'#c9d3c32c':'#93786d4c',range(.39,1.15));
  }
  line([[105,223],[105,127],[239,127]],'#d3d7bd65',3.56);
  line([[914,784],[914,896],[779,896]],'#d6a57871',3.56);
}
