// Engraved handoff plans have to stay quieter than a live tide sign.
// Cold slate, oxidised red iron, and white pencil reserved for the safe blocks.
export function sluicePrint(b){
  const {rect,line,fill,round,grad,range,oval}=b;
  rect(0,0,1024,1024,grad(100,120,900,930,['#253039','#3c4d53','#262f34','#434e51','#262b31']));
  for(let i=0;i<399;i++){
    const x=range(0,1024),y=range(0,1024),w=range(9,59);
    line([[x,y],[x+w,y+range(-1.8,1.8)]],i%7?'#cbb89d28':'#181f3234',range(.35,1.02));
  }
  for(const y of [247,789]){
    fill([[94,y-24],[930,y-24],[922,y+28],[102,y+28]],'#361f21a0');
    line([[101,y-18],[924,y-18]],'#b07b5a81',2.4);
    for(let q=126;q<923;q+=18)line([[q,y-6],[q,y+(q%3===0?17:9)]],'#c4a96b93',1.46);
  }
  for(const [dir,x] of [[1,245],[-1,783]]){
    for(let i=0;i<5;i++){
      const y=379+i*52;
      line([[x,y],[x+81*dir,y-31],[x+81*dir,y+31],[x,y]],'#78918c5d',2.14);
      line([[x+85*dir,y],[x+134*dir,y]],'#a1987329',2.31);
    }
    round(x-64*dir,510,51,2.37,'#c6a16b71');
    round(x-64*dir,510,36,1.06,'#aebdaf58');
    for(let i=0;i<6;i++){
      const y=459+i*18;
      oval(x-106*dir,y,2.1,2.1,'#e4be8279');
    }
  }
  // The centre deliberately has no bright compass, text or faux hurt areas.
  for(let i=0;i<4;i++){
    const y=461+i*29;
    line([[405,y],[622,y]],'#a6ad8c21',1.39);
  }
}
