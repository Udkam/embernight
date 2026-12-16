// Copperplate illustrations. Each plate is about 22 x 16 map metres with
// its baseline at (0,0). The large impression also appears in the margin.
const { PI,cos,sin }=Math;
const night='#091628', eave='#132835', reed='#599996', brass='#e6b871',
  wheat='#ffe7a3', flame='#ed8055', pool='#61dfd4', white='#e2eddb', rose='#fb93a2';
export function brush(c) {
  const fill=(p,f,l,w=.185)=>{
    if(f) {c.fillStyle=f;c.fill(p);}
    if(l) {c.lineWidth=w;c.strokeStyle=l;c.stroke(p);}
  };
  const path=(a,f,l,w)=>{
    let p;
    if(typeof a==='string')p=new Path2D(a);
    else {
      p=new Path2D();p.moveTo(a[0],a[1]);
      for(let i=2;i<a.length;i+=2)p.lineTo(a[i],a[i+1]);
      if(f)p.closePath();
    }
    fill(p,f,l,w);
  };
  const line=(a,col=brass,w=.19)=>path(a,null,col,w);
  const box=(x,y,w,h,f,l,d)=>path([x,y,x+w,y,x+w,y+h,x,y+h],f,l,d);
  const oval=(x,y,r,f,l,w,b=r)=>{
    const p=new Path2D();
    p.ellipse(x,y,r,b,0,0,2*PI);fill(p,f,l,w);
  };
  const cast=(x,y,k,draw,a=0,flip=1)=>{
    c.save();c.translate(x,y);c.rotate(a);c.scale(k*flip,k);draw();c.restore();
  };
  const fade=(x,y,r,lo,hi=lo.slice(0,7)+'00')=>{
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,lo);g.addColorStop(1,hi);
    c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
  };
  return {line,path,box,oval,cast,fade};
}
export function etching(c,id) {
  const {line,path,box,oval,cast,fade}=brush(c);
  const leaf='#89c3a9', roof='#33575a', steel='#9cbaac', lacquer='#91402e', saffron='#ffc568';
  const sun=(x,y,r,col=wheat)=>{
    fade(x,y,2.25*r,col+'40');
    oval(x,y,r,col,null);
    oval(x,y,r*1.21,null,col+'ca',.12);
  };
  const tiers=(x,y,w,k=1,col=brass)=>{
    const h=w*.437*k;
    path([x-w,y-.69,x-w*.59,y-.753,x-w*.333,y-h,x+w*.333,y-h,x+w*.59,y-.753,x+w,y-.69,
      x+w*.766,y+.286,x-w*.766,y+.286],eave,col,.233);
    path('M'+(x-w)+' '+(y-.69)+' Q'+x+' '+(y+.201)+' '+(x+w)+' '+(y-.69),null,col,.148);
    for(let i=-4;i<=4;i++)line([x+i*.0683*w,y-h+.14,x+i*.137*w,y-.452],col+'a3',.115);
    for(const u of [-1,1])oval(x+u*w*.344,y-h-.19,.194,col);
  };
  function hall(x,y,w,n=1,col=brass) {
    for (let i=0;i<n;i++) {
      const width=w*(1-i*.141);
      box(x-width*.618,y-2.89,width*1.236,2.86,lacquer,eave);
      for(let j=-3;j<=3;j++)box(x+(j-.27)*width*.154,y-2.452,width*.079,1.866,
        j%2 ? wheat : saffron,night,.12);
      box(x-.497,y-1.81,.994,1.811,eave,col,.113);
      for(const u of [-1,1]) {
        box(x+u*.646*width-.17,y-3.065,.34,3.066,col);
        line([x+u*.78*width,y-2.65,x+u*.78*width,y-1.23],col,.13);
        oval(x+u*.78*width,y-1.676,.29,flame,col,.092,.45);
      }
      tiers(x,y-2.614,width,.91,col);
      y-=3.638;
    }
  }
  function pine(x,y,k,col=leaf) {
    line([x,y-6.1*k,x,y],col,.23*k);
    for(let j=0;j<4;j++) {
      const v=y-k*(1.04+j*1.064), w=k*(2-j*.318);
      path([x-w,v,x-.431*w,v-1.043*k,x,v-2.735*k,x+.633*w,v-1.067*k,x+w,v,
        x+.225*w,v-.318*k,x,v,x-.363*w,v-.389*k],j%2?roof:eave,col,.141*k);
    }
  }
  function sail(x,y,k,canvas=white) {
    cast(x,y,k,()=>{
      path('M-7 -2.9 Q-3 -.77 7 -3 L5.4 -.87 Q1 .12 -5.5 -.6Z',lacquer,brass,.246);
      line([-1.82,-2.384,-1.82,-12.06],brass,.32);
      for(let j=0;j<4;j++) {
        const l=-1.467+j*.067,r=1.694+j*1.189,v=-11.55+j*1.87;
        path([l,v,r,v-.29,r+.776,v+1.263,l,v+1.765],canvas,eave,.187);
      }
      line([-6.153,-2.87,-1.851,-11.541,-2.23,-2.664,6.743,-3.211],wheat,.172);
      oval(-5.1,-3.921,.477,flame,wheat);
      line([-1.78,-12.217,1.167,-13.11,.614,-12.221,2.464,-11.89,-1.78,-11.361],flame,.319);
    });
  }
  function bird(x,y,k) {
    cast(x,y,k,()=>path('M-4 0 Q-1.6 -1 0 .8 Q1.4 -1.7 4 -1.5 Q1.4 -.67 0 2.09 Q-1 .38 -4 0',white,steel,.088));
  }
  function gear(x,y,r,col=brass,n=16) {
    oval(x,y,r,night,col,.32);
    oval(x,y,r*.794,null,col,.133);
    for (let i=0;i<n;i++) {
      const a=PI*2*i/n;
      const d=i%2===0 ? .413 : .839;
      line([x+cos(a)*r*d,y+sin(a)*r*d,x+cos(a)*r*1.16,y+sin(a)*r*1.16],col,.246);
    }
    oval(x,y,r*.294,eave,col,.212);
  }
  // Every silhouette is clear at travel scale. Closer in, the cargo,
  // cords, jewellery and window lights are cut with a much finer burin.
  oval(0,-.341,10.1,'#071623c2',null,0,1.56);
  for (let i=0;i<3;i++) {
    const yy=.442*i, w=10.487-i*2.31;
    line([-w,yy,w-1.641,yy],i?'#74d0c499':brass,.19);
    line([w-.61,yy,w+.26,yy],steel,.192);
  }
  switch (id) {
    case 'Grove':
    case 'Ink': {
      const grove=id==='Grove';
      sun(-.262,-7.568,grove?4.053:4.726,grove?'#e4b8a0':'#b3f2dd');
      if (grove) {
        oval(1.57,-8.428,3.82,eave);
        [-7.8,-5,-2,2.8,5,7.884].forEach((x,i)=>pine(x,0,[.92,1.617,.782,1.136,1.684,.846][i]));
        box(-.563,-2.467,1.126,2.33,eave,wheat);
        tiers(0,-2.45,2.095,.95,brass);
      } else {
        for(let i=0;i<5;i++) {
          const r=3.31+i*1.56;
          oval(0,-.574,r,null,i%2?pool:steel,.087,r*.119);
        }
        path('M-3 -.02L-2.7 -2.8Q-5 -5 -1 -5.4L1 -5.6L2 -9L4 -8.2L3 -7.34L2.4 -4L3 .48L2.07 -.24L.97 -3.71L-1.49 -3.28L-2.2 .2Z',night,steel,.226);
        for(const u of [-1,1])cast(2.668,-8.568,1,()=>{
          line([0,0,1.839,-2.073,2.274,-4.143],night,.328);
          line([1.84,-2.052,3.721,-2.443,4.395,-3.647],night,.307);
          line([1.84,-2.052,.8,-3.447],night,.332);
        },0,u);
        pine(-7,0,1.33);
      }
      break;
    }
    case 'Opera':
    case 'Haven':
    case 'School':
    case 'Scribe':
    case 'Pharmacy': {
      const theater=id==='Opera', market=id==='Haven', pharmacy=id==='Pharmacy';
      if (theater) {
        sun(0,-7.11,5.674,'#f69d56');
        for(const u of [-1,1]) {
          line([u*7.21,0,u*7.21,-10.242,u*5.42,-11.221,u*7.21,-12.389],brass,.282);
          box(u*7.21-.584,-8.87,1.169,4.364,lacquer,brass);
        }
      } else if (!market) {
        pine(-7.21,0,1.166,leaf);
        pine(6.817,0,1.22,leaf);
        if (id==='Scribe') {
          box(-4.476,-11.669,7.196,4.219,white,brass);
          line([-4.47,-11.669,-.877,-8.953,2.73,-11.669],night,.278);
        } else if (id==='School') {bird(-3.93,-9.6,.51);bird(1.67,-10.83,.62);}
        else {box(0,-13.564,.328,6.474,eave);oval(.149,-11.93,1.721,flame,brass,.284);}
      }
      hall(0,0,theater?8.46:market?6.6:7.37,(market||theater||pharmacy)?2:1,pharmacy?leaf:brass);
      if(market) for(const k of [-1,1])hall(k*6,.376,4.616);
      if(id==='School') for(let i=0;i<4;i++) box(-8.763+i*1.13,-1.111,.78,.74,wheat);
      if(theater)for(let j=0;j<7;j++)oval((j-3)*2.394,-.813,.47,flame,wheat,.182);
      break;
    }
    case 'Hunt':
      for(const u of [-1,1]) {
        cast(0,0,1,()=>{
          pine(8,-.2,1.481);
          path('M.1 -.58L3 -.3L6.87 -4L5 -7.6L5.99 -13.8L2 -10L0 -10.5Z',lacquer,brass,.34);
          path([1.065,-5.46,4.695,-7.497,3.486,-5.381,1.45,-4.951],wheat);
          path([1.68,-2.26,3.336,-3.119,2.02,.163],white);
          line([1.963,-9.072,3.316,-8.637,4.512,-10.734],saffron);
        },0,u);
      }
      path([0,-2,-1.724,-3.738,1.724,-3.738],night,wheat);
      break;
    case 'Docks':
      sail(2.1,-.1,.876);
      sail(-5.169,-.07,.548,saffron);
      break;
    case 'Ferry':
      sun(-2.93,-7.63,3.42,'#fcba79');
      sail(2.151,-.2,.742);
      for(let j=0;j<4;j++) {
        line([-8+j*1.415,-2.31,-8+j*1.415,0],wheat,.316);
        oval(-8+j*1.415,-3.041,.441,flame);
      }
      break;
    case 'Keel':
      gear(-1,-5.851,4.91);
      for(const u of [-1,1]) {
        line([u*6.874,0,u*7.273,-10.211,u*2.429,-13.182,u*2.429,-8.274],brass,.46);
        line([u*8.282,0,u*7.273,-7.521,u*1.751,-13.436],steel,.217);
      }
      path('M-9 -4 Q0 -3 9 -4 L6.5 -.54 L-5.8 -.25Z','#9b4d2c',wheat,.392);
      for(let i=-3;i<=3;i++)oval(i*1.7,-2.077,.45,wheat);
      break;
    case 'Steps':
      for (const u of [-1,1]) {
        box(u*6.44-.86,-5.3,1.72,5.3,roof,steel);
        tiers(u*6.44,-5.02,2.95);
      }
      path('M-10 -1Q0 -8 10 -1L10 0Q0 -4 -10 0Z',lacquer,brass,.311);
      gear(0,-6.582,3.43);
      break;
    case 'Bamboo':
      for(let j=0;j<6;j++) {
        const u=j%2?1:-1, h=7+5*sin(j*1.6+1)**2;
        cast((-6.544+j*2.528),0,1,()=>{
          for(let i=0;i<4;i++){
            const y=-h*i*.25;
            line([0,y,0,y-h*.25+.157],j%2?reed:leaf,.438);
            if(!i)continue;
            path([0,y,2.187*u,y-2.368,.978*u,y-1.918],leaf);
            path([0,y,-.81*u,y-2.57,-.95*u,y-.984],pool);
          }
        },.29*sin(j));
      }
      break;
    case 'Falls':
      path([-10,0,-6.374,-8.801,-5.817,-7.11,-3.176,-12.659,0,-6.99,3.86,-9.387,9,0],eave,leaf,.248);
      for(let j=0;j<7;j++){
        const x=-2+j*.726, h=8+2.1*cos(j*3.844);
        line([x,0,x+.768,-h*.61,x-.11,-h],j%2?pool:white,.353);
        oval(x+.09,-h-.91,.197,pool);
      }
      pine(-7,0,.88);pine(7,0,1.042);
      break;
    case 'ReedHall':
      for(let i=0;i<38;i++){
        const x=-8.47+i*.463;
        line([x,0,x+cos(i),-1.1-2.7*sin(i*1.216)**4],i%2?wheat:reed,.166);
      }
      bird(-1,-8,1.352);bird(4.747,-10.851,.621);bird(-6.58,-5,.617);
      break;
    case 'Beacon':
      path([-3.47,.27,-1.71,-8.62,1.72,-8.62,3.471,.27],white,brass,.19);
      for(let j=0;j<3;j++)line([-2.45+j*.282,-1.184-j*2,2.477-j*.276,-2.132-j*2],lacquer,.893);
      box(-2.414,-10.968,4.828,3.047,night,wheat);
      sun(0,-9.578,1.245,saffron);
      path([0,-9.578,10.512,-11.927,10.81,-8.426],wheat+'69');
      tiers(0,-10.55,3.716);
      for(let x=-9;x<9;x+=3.611)line([x,-1,x+1.616,-.382,x+3.53,-1],white,.179);
      break;
    case 'Kiln':
      for(const [x,h] of [[-5.8,8.6],[3.8,10.81]]) {
        box(x-.836,-h,1.672,h,lacquer,brass);
        for(let i=0;i<3;i++)oval(x+.199+i*.566,-h-1.12-i*.934,.774-i*.174,'#dfbe91a1');
      }
      path('M-8 0 Q-6 -10 0 -9 Q6 -10 8 0Z',lacquer,brass,.319);
      path('M-3 0 Q-3 -5.6 0 -5.6Q3 -5.6 3 0Z',night,wheat);
      path([0,0,-1.849,-1.258,-1.51,-2.79,-.583,-2.087,.142,-4.736,1.341,-2.683,2.055,-1.269,1.686,-.733],saffron,flame);
      line([-3,-7.598,-4,-5.441,-3.59,-3.05,-6.513,-1],wheat,.261);
      break;
    case 'Glass':
      for (let i=0;i<9;i++) {
        const x=7.931*cos(i*PI/8),y=-9.38*sin(i*PI/8);
        path([0,.124,x-1.547,y+.147,x,y-2.03,x+1.54,y-.043],i%2?'#468379':'#7d657e',pool,.19);
        line([x,y-.663,0,-.266],wheat,.124);
      }
      sun(0,-2.627,1.919,rose);
      break;
    case 'Tram':
      for(const k of [-1,1])line([-10,-11.311+k*.312,9.83,-7.882+k*.312],steel,.184);
      oval(-.859,-10.179,.753,night,brass,.381);
      line([-.859,-10,0,-8.617,3.12,-6.344],brass,.372);
      box(-5.921,-6.487,11.842,5.944,lacquer,rose,.311);
      for(let i=-2;i<=2;i++)box(i*2-.77,-5.46,1.6,2.568,i%2?pool:white);
      for (const u of [-1,1])oval(u*4.7,-1.894,.326,wheat);
      break;
    case 'Signs':
      for(let j=0;j<5;j++){
        const x=(j-2)*3.34,y=-[7,10,12,8,10][j];
        box(x-1.64,y,3.288,-y,night,reed);
        for(let i=0;i<4;i++) {
          const h=-y/4;
          box(x-1.025,y+i*h+.38,2.05,h-.753,j===1||j===3?rose:j===2?pool:'#68a5c2');
        }
        line([x+1.163,y+.226,x+1.163,-1],white,.136);
      }
      break;
    case 'Radio':
      for(const u of [-1,1]) {
        line([u*3.86,0,0,-11.856,0,-13.042],pool,.37);
        for(let i=0;i<3;i++)cast(0,-9,1,()=>{
          const h=1.46+i*.956,x=2.47+i*1.449;
          line('M'+x+' '+(-h)+' Q'+(x+2)+' 0 '+x+' '+h,rose,.322);
        },0,u);
      }
      line([-2.382,-1.128,1.921,-4.086,-1.58,-6.028,0,-8.13],steel,.315);
      sun(0,-9,1.212,pool);
      break;
    case 'Loom':
      path('M-9 -4.62 Q-5 -10 0 -11.841 Q6 -10 9 -4.62Q0 -2.98 -9 -4.62Z','#642f50',rose,.462);
      for(let j=-4;j<=4;j++) {
        const x=j*2.066;
        line([0,-11.741,x*.622,-8.772,x,-4.529],pool,.181);
        line([x,-4.415,x,-2+.936*sin(j)],j%2?pool:rose,.149);
        oval(x,-1.976+.948*sin(j),.344,j%2?white:rose);
      }
      line([0,-13.031,0,0],brass,.45);
      break;
    case 'Drums':
      line([-7,-12,6,-.24],wheat,.496);
      line([7,-12,-6,-.24],wheat,.496);
      for(const u of [-1,1])oval(u*7,-12,.705,flame,brass);
      oval(0,-5.396,5.243,lacquer,brass,.424);
      oval(0,-5.396,4.556,wheat,night,.248);
      for(let i=0;i<16;i++)oval(cos(i*PI/8)*4.87,-5.396+sin(i*PI/8)*4.87,.149,night);
      path([0,-9.145,1.152,-6.891,3.193,-5.397,.944,-4.281,0,-2.002,-1.142,-4.124,-3.287,-5.397,-1.212,-6.847],flame);
      break;
    case 'Sluices':
      for(const u of [-1,1]){
        box(u*6.86-.631,-8.243,1.262,8.119,roof,steel);
        gear(u*6.86,-9.085,2.193);
        line([u*4.912,-9.288,u*4.912,-2.316+u*1.862],saffron);
        cast(u*4.912,-2.624+u*1.847,.527,()=>hall(0,0,5.541));
      }
      line([-6.77,-11.57,6.77,-11.57],brass,.435);
      break;
  }
}
