import { mark, stroke } from './tide/woodcut.js';
// Fired enamel set into a brass bezel. All marks are vector outlines, also
// used at the smaller size in the shop. No sprite sheets or external fonts.
import { ink, bone, gold, pale, edge, mint } from './ink.js';

const paths = new Map();
const china = '#eddfc0',
  cobalt = '#29517b',
  teal = '#5bd7c4',
  wine = '#872f3a',
  clay = '#dc663b',
  orange = '#f6ae58',
  blue = '#72bddd';
function cached(contour) {
  if (!paths.has(contour)) paths.set(contour, new Path2D(contour));
  return paths.get(contour);
}
export function emblem(d, key, x, y, r, lit = true) {
  const { c, circle, segment, diamond, linear, group, arc } = d;
  const id = key.split('/').at(-1);
  if(key.startsWith('fitting/')||key.startsWith('keepsake/')||key.startsWith('stamp/')){
    const rows=['brine','shuttle','stone','white','reed','kiln'];
    const n=Math.max(0,key.startsWith('fitting/')?rows.indexOf(id):Number(id));
    const c=['#8ad6ba','#ffa985','#f0c180','#b8edee','#93d0df','#e39865'][n%6];
    group(()=>{
      circle(0,0,35,'#121e24','#a07d45',2);
      circle(0,0,30,'#273a39',c,1.2);
      for(let i=0;i<6;i++){
        const a=i*Math.PI/3;
        diamond(32*Math.cos(a),32*Math.sin(a),i===n?4:2.5,i===n?c:gold);
      }
      if(key.startsWith('stamp/')){
        d.shape([[-17,-17],[18,-17],[18,17],[-17,17]],'#733d35',c,1.6);
        d.text(['归','折','温','气','律','生'][n%6],0,1,25,'#ffd6a8','center','serif',680);
      }else if(key.startsWith('keepsake/')){
        d.shape([[-18,-3],[-6,-22],[13,-13],[18,8],[4,20],[-13,13]],'#1b4250',c,1.57);
        d.text(['墨','偶','釉','绳','刻','星'][n%6],0,1,25,c,'center','serif',680);
      }else if(n===0){
        arc(0,0,17,.15,Math.PI*1.27,c,5.4);arc(0,0,9,Math.PI,5.8,'#e8dba7',2.3);
        diamond(13,-9,5,c);
      }else if(n===1){
        d.shape([[-19,8],[6,-19],[20,-7],[-4,18]],'#6d4537',c,2.1);
        segment(-12,8,11,-9,'#ffeec7',2.2);
      }else if(n===2){
        d.shape([[-19,12],[-17,-12],[14,-16],[20,12],[10,17],[-11,17]],'#233343',c,2.3);
        circle(2,0,8,'#0d1a26',c,1.9);segment(-13,11,13,11,c,1.7);
      }else if(n===3){
        d.shape([[-12,-19],[17,-19],[12,13],[-6,20],[-19,5]],'#efe5c2',c,1.9);
        segment(-13,5,12,-9,'#253c41',2.9);diamond(7,6,3.1,'#c14b33');
      }else if(n===4){
        arc(-1,-2,14,Math.PI*.02,Math.PI*1.22,c,4.2);segment(12,-4,-14,20,'#f2d999',4.8);
      }else{
        d.shape([[-19,-3],[17,-3],[13,17],[-12,17]],'#8d4f3b',c,2.2);
        d.shape([[-7,-4],[-8,-13],[2,-23],[9,-12],[8,-4]],'#f3ab57',c,1.5);
      }
    },x,y,0,lit?1:.82,r/37);
    return;
  }
  if (['flurry','tide','veil','hound','undertow'].includes(id)) {
    return mark(d,id,x,y,r*1.122,lit?1:.827);
  }
  const path = (contour, fill, stroke = null, width = 1.55) => {
    const p = cached(contour);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p, 'evenodd');
    }
    if (stroke) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke(p);
    }
  };
  const line = (contour, col, w = 1.52) => path(contour, null, col, w);
  const petal = (x, y, scale = 1) =>
    group(
      () => {
        for (let i = 0; i < 5; i++)
          group(() => path('M0 0Q-6-2-3-8L0-7L3-8Q5-3 0 0', china), 0, 0, i * Math.PI * 0.4);
        circle(0, 0, 2, orange);
      },
      x,
      y,
      0,
      1,
      scale,
    );
  const mask = (x, y, size, fill, trim, eye) =>
    group(
      () => {
        path('M-19-5Q-17-22-2-23Q16-23 19-8L20 3Q17 18 1 21Q-18 17-20 2Z', fill, trim, 2);
        path('M-18-4Q0 3 18-5L16 5Q0 16-17 6Z', ink);
        diamond(5, 2, 3.69, eye, null, 0, 1.45);
        line('M-6-22L-10-14L-4-9L-7-4M-10-14L-17-13', trim, 2);
        circle(0, -26, 5, null, trim, 2.89);
      },
      x,
      y,
      0,
      1,
      size,
    );
  const wings = (x, y, a, s, tone) =>
    group(
      () => {
        path('M-19 17Q-18 0-6-9Q9-18 23-24L19-12L8-5L17-8Q11 6-8 10L-2 5Q-11 7-19 17Z', tone, pale, 1.649);
        line('M-23 22Q-8 2 12-13', ink, 2.548);
        line('M-24 22Q-9 3 11-12', pale, 1.387);
      },
      x,
      y,
      a,
      1,
      s,
    );
  const vessel = (top, base) => {
    path('M-10-21H10L9-15C11-10 25-6 23 9Q22 24 9 26H-9Q-25 22-23 6Q-23-6-10-15Z', top, pale, 1.847);
    path('M-23 6Q0 12 23 6Q22 22 10 25L-11 25Q-22 20-23 6Z', base);
    line('M-12-23L12-23M-12 26H12', gold, 3.85);
    line('M-13-13Q0-10 13-13', cobalt, 2.729);
  };
  group(
    () => {
      c.lineCap = 'round';
      c.lineJoin = 'round';
      stroke(d,0,4,88,54,'#05121c',-.35,.87);
      const metal = linear(-19, -13, 17, 24, [
        [0, '#fff1b8'],
        [0.476, gold],
        [1, '#9c4f29'],
      ]);
      const silk = linear(-11, -17, 19, 16, [
        [0, '#bbfff0'],
        [0.55, teal],
        [1, '#16899a'],
      ]);
      switch (id) {
        case 'variant':
          for (let i = 0; i < 3; i++)
            group(
              () => {
                path('M-25 3Q-3-4 0-29Q4-7 20-3Q4 2 1 19Q-2 5-25 3Z', i === 0 ? metal : teal, ink, 1.743);
              },
              0,
              0,
              (i * Math.PI) / 3,
              0.913,
              1 - i * 0.115,
            );
          diamond(0, -1, 7.471, pale, ink, 1.831, 1.411);
          break;
        case 'rivet':
          path('M-31 25L4-13L16-4L-1 13L-33 30ZM-3-16L8-28L34-5L23 6Z',metal,ink,2.1);
          line('M-22 20L6-7M7-23L27-5',bone,2.18);
          for(let j=0;j<3;j++)arc(-11,11,13+j*8,.38,1.423,j===1?mint:blue,3.19);
          break;
        case 'current':
          arc(0,-1,23,0,2*Math.PI,ink,16.1);
          arc(0,-1,23,0,2*Math.PI,metal,11.97);
          arc(0,-1,23,3.442,5.64,bone,2.781);
          path('M-38 24Q-5 21 1-9L4-2L17-17Q19 13-5 24L-13 21L-23 26Z',silk,ink,2);
          line('M-30 23Q-8 17 7 0',bone,1.95);break;
        case 'mantle':
          path('M-33 9L-24-18L-7-24L0-33L8-24L21-17L34 9L5 23Z',metal,ink,2.216);
          path('M-19 12L0-12L17 13L0 31Z',cobalt,ink,2.34);
          line('M-26 2L-7-19L1-16L13-23M0-16V20',bone,2.484);
          diamond(0,5,8,mint,bone,1.661,1.42);
          break;
        case 'letter':
        case 'receipt':
        case 'east':
          group(()=>{
            const mail=id==='letter',pass=id==='east';
            const edgeY=pass?19:31;
            path('M-22-31L16-31L22-25V30L10 26L2 31L-4 27L-12 30L-22 26Z',pass?'#80b8c4':china,ink,2);
            if(mail){
              circle(0,-22,4,ink,gold,1.5);
              line('M0-22Q-16-40 14-45L23-42',gold,3);
            }
            for(let j=0;j<3;j++)line('M'+(-13+10*j)+' -11v22',cobalt,2.625);
            if(pass)line('M-17-18H18M-17-23H18',ink,2.41);
            circle(10,edgeY-16,10,wine,bone,1.5);
            line('M7 11v9M13 11v9M5 16H16',bone,1.549);
          },0,0,id==='receipt'?.284:-.184);
          break;
        case 'west':
          path('M-32-18L32-18V19H-32Z',china,gold,2.2);
          line('M-32-18L0 4L32-18M-32 19L-5-1M32 19L7-1',cobalt,2);
          circle(1,2,8,wine,gold,2);petal(0,1,.739);break;
        case 'north':
          vessel(china,wine);petal(0,6,1.056);break;
        case 'south':
          path('M-36-17L34-17Q27 32-2 26Q-29 23-36-17Z',china,ink,2.4);
          line('M-30-8Q-6-22 29-7M-24 0Q-9-9 0 0Q12 8 25 0M-11 25H11',cobalt,4);
          break;
        case 'concord':
          path('M-26 16Q-16 3-19-12Q0-39 18-13Q18 8 28 17Z',metal,ink,2.41);
          line('M-22 10Q0 15 21 10M-3-23V-31',edge,3);
          circle(2,22,6,china);
          for(const i of [-1,1])line(i<0?'M-29-14Q-36-5-31 8':'M29-14Q36-5 31 8',mint,3.34);break;
        case 'heron':
          path('M-20 27Q-29 8-11-1L6-9L-12-3Q-8-19 26-30L20-7L6 3L19-1Q9 21-18 22Z', china, gold, 1.93);
          path('M-30 32L-11 9L23-27L3 2L-14 21Z', clay, wine, 1.772);
          line('M-8 18L8 11M-2 9L16 1', wine, 2.55);
          break;
        case 'both':
          path('M-28 3Q-24-24 9-24Q26-22 29-6Q-4-23-9 8L-17 4L-21 15Z', metal, orange, 1.416);
          path('M28-3Q24 24-9 24Q-26 22-29 6Q4 23 9-8L17-4L21-15Z', china, mint, 1.416);
          circle(0, 0, 6.8, wine, pale, 2.075);
          break;
        case 'wake':
          path(
            'M-34 9C-16 9-19-22 5-24Q26-27 28-6Q24-13 15-9L16-13Q4-14 4 0C4 10 21 19 31 10Q23 28-3 23Q-29 20-34 9Z',
            silk,
            china,
          );
          path('M-24 7Q-1-19 6-16Q-12-1-6 13L-13 8L-11 15Z', bone);
          line('M-29 19Q-1 33 20 24', gold, 2.773);
          for (const [x, y] of [
            [-15, -18],
            [-8, -25],
            [26, 1],
          ])
            circle(x, y, 2.5, mint);
          break;
        case 'braid':
          wings(-8, -3, -0.021, 1.088, silk);
          wings(6, 8, 0.16, 0.937, metal);
          line('M-26 15Q-18 7-24-7', bone, 1.833);
          break;
        case 'step':
          path('M5-28L27-19Q20-14 13-1L17 13Q4 24-19 22L-33 16L-28 8L-8 5Z', teal, gold, 2.37);
          path('M-33 15Q-9 23 18 10L17 16Q-13 33-33 18Z', metal);
          line('M2-20L17-13M-1-13L13-6M-4-6L11 1', bone, 2.71);
          wings(-9, -5, -1.44, 0.661, china);
          break;
        case 'rim':
          circle(0, 0, 27, metal, ink, 1.4);
          circle(0, 0, 22, '#157279', ink, 1.32);
          path('M-21-3Q-18-23 3-21L-20 4ZM-17 11L12-17L17-12L-11 18Z', mint);
          circle(0, 0, 18.5, null, bone, 1.1);
          diamond(9, 6, 6.06, bone, null, 0, 1.572);
          for (let k = 0; k < 4; k++)
            group(() => diamond(0, -27, 4.3, pale, ink, 1.14, 1.351), 0, 0, (k * Math.PI) / 2);
          break;
        case 'gild':
          vessel(china, cobalt);
          line('M-2-20L3-9L-8 4L3 11L-4 24M-8 4L-17 0M3 11L16 6L21 14', ink, 4.88);
          line('M-2-20L3-9L-8 4L3 11L-4 24M-8 4L-17 0M3 11L16 6L21 14', gold, 2.87);
          diamond(-8, 4, 4.187, bone);
          break;
        case 'frost':
          path('M-9-3L9-3L11 23L-11 23Z', china, pale);
          path('M0-4Q-14-11-5-24L-4-17L5-32C4-20 20-13 0-4Z', silk, bone);
          line('M-20 25H20M-15 20H15', orange, 3.746);
          for (let i = 0; i < 6; i++)
            group(() => line('M0 0V-18M-6-13L0-7L6-13', mint, 2.613), 0, 3, (i * Math.PI) / 3);
          break;
        case 'rift':
          path('M-26-11L-12-21L5-26L-4-8L5-4L-12 9L-13 19Z', china, gold);
          path('M18-19L30-4L21 18L0 26L12 9L4 3Z', blue, gold);
          line('M12-26L3-9L11-3L-4 5L-3 13L-11 26', bone, 3.31);
          diamond(-3, 5, 6.716, mint, null, 0, 1.485);
          break;
        case 'flare':
          path('M-23 15L-19-17L0-27L19-17L23 15L0 30Z', metal, pale);
          circle(0, 2, 18, wine, ink, 2.3);
          path('M0 18Q-16 16-12-4L-7 2L1-15L5 0L14-5Q15 12 0 18Z', orange, clay, 1.14);
          path('M0 16L-6 11L0 1L6 10Z', bone);
          for (const i of [-1, 1]) circle(i * 18, -13, 2.143, ink);
          break;
        case 'whirl':
          for (let i = 0; i < 3; i++)
            group(
              () => path('M-1-7C23-18 21-29 4-30C35-34 36-6 9-1L2 1L9-6Z', i === 1 ? metal : silk, pale),
              0,
              0,
              (i * Math.PI * 2) / 3,
            );
          circle(0, 0, 4, bone);
          break;
        case 'lift':
          path('M-28 18Q-11-2-9-19Q3-2 26-20Q20-4 15-2Q27 0 31 8Q2 4-2 20L-13 27L-11 14Z', silk, gold);
          line('M-17 16Q-7 1 16-7M-26 6L-18-9M-3 24L8 15', bone, 2.733);
          diamond(23, -21, 4.212, bone, null, 0, 1.616);
          break;
        case 'sip':
          path('M0-33C-2-21-19-13-19 4A19 19 0 1 0 19 4C19-9 6-23 0-33Z', silk, china, 2.12);
          path('M-29 9C-18 24 6 31 29 8L18 24L0 31L-20 23Z', metal, pale);
          line('M-11 2Q-9-5-5-9', bone, 3.471);
          diamond(4, 3, 6, bone, null, 0, 1.348);
          break;
        case 'ink':
          vessel(cobalt, ink);
          path('M-6 11Q-3-7 22-30L25-17L10 0L1 3Z', silk, gold);
          line('M-17 14L16-21', pale, 2.05);
          circle(-16, -13, 3, mint);
          circle(-22, -22, 2, teal);
          break;
        case 'briar':
          for (let i = 0; i < 5; i++)
            group(
              () => path('M-8-18L-11-28L-2-22L13-31L9-21L18-8L11-11L8 2L4-6Z', clay, gold),
              0,
              0,
              i * Math.PI * 0.4,
            );
          diamond(0, 0, 10, wine, orange, 2.43, 1.524);
          diamond(0, 0, 4, pale, null, 0, 1.628);
          break;
        case 'haste':
          circle(0, 1, 25, wine, gold, 3.176);
          circle(0, 1, 21, orange, china, 2.14);
          for (let i = 0; i < 8; i++) group(() => circle(0, -17, 1.72, wine), 0, 1, i * Math.PI * 0.25);
          for (const a of [-0.823, 0.823])
            group(
              () => {
                line('M0 31L0-21', ink, 5.26);
                line('M0 31L0-21', china, 2.457);
                circle(0, -23, 5.76, clay, pale);
              },
              0,
              0,
              a,
            );
          break;
        case 'plunge':
          path('M15 21C-5 36-24 11-12-3L-16-13L-6-10L-9-34L5-18L8-26L14 0L27-9Z', clay, orange, 2.21);
          path('M-8 8L-4-5L3 4L15-3L12 16L0 23Z', metal);
          circle(2, 12, 7, bone);
          line('M-21 3L-29-15M23-15L19-24', orange, 2.51);
          break;
        case 'shell':
          path('M-18 5Q-19-16 0-29Q20-17 18 6Q17 24 0 29Q-16 24-18 5Z', china, gold, 2.094);
          line('M-12-15L18 5M-17-5L10 19M-14 17L14-10M-14 6L4-19M-5 25L16 10', cobalt, 2.283);
          diamond(0, 1, 6, teal, gold, 1.722, 1.776);
          break;
        case 'strike':
          path('M-26 12Q-19 6-18-8Q-17-24 0-24Q18-22 18-8Q19 6 26 12Z', metal, bone);
          line('M-18-7Q0 0 18-7M-22 6Q0 13 22 6', wine, 2.337);
          circle(0, 19, 5, orange, pale);
          circle(0, -27, 4, null, gold, 2.79);
          break;
        case 'sever':
          for (const sign of [-1, 1])
            group(
              () => {
                const p = 'M-5-14C-14-15-15-3-6-3H6C16-4 14-15 5-14Z';
                line(p, metal, 4.79);
                line('M-3-18V-27Q0-34 4-27V-19', metal, 4.26);
              },
              0,
              0,
              sign === 1 ? 0.639 : Math.PI + 0.639,
            );
          path('M-28 0L0-3L9-13L5 4L30-1L4 11L-4 9L-1 5Z', mint, bone);
          break;
        case 'whisper':
          path('M-29-16H29V19H-29Z', china, gold, 2.71);
          line('M-27 17L0-6L27 17M-27-14L0 7L27-14', edge, 2.76);
          circle(0, 4, 11, wine, gold);
          petal(0, 4, 0.911);
          petal(24, -18, 0.796);
          break;
        default:
          diamond(0, 0, 19, metal, bone, 2.735, 1.468);
      }
    },
    x,
    y,
    0,
    lit ? 1 : 0.898,
    r / 38,
  );
}
