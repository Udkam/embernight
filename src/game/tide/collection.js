// A folio sheet is always open on one item. Its illustration and the
// smaller index both follow the actual cabinet, including temporary clues.
import { forms } from '../catalog.js';
import { primary } from '../layout.js';
import { emblem } from '../emblems.js';
import { printScene, tones } from './talismans.js';
import { stroke, mark } from './woodcut.js';
import { paper, muted, gold, stanza, penline, seal, ease } from './printing.js';
const { min,max,floor,ceil,PI }=Math;

// Referring to action names here keeps the labels correct after a rebind.
const gestures={
  flurry:['art','light'],tide:['art','light','light','heavy'],veil:['art','dash','light'],
  undertow:['guard','art'],variant:['dash','art'],summon:['interact'],
  current:['dash'],rivet:['light','wait','heavy'],wake:['light','light','light'],
  step:['dash'],rim:['guard'],braid:['dash','light'],sip:['break','heavy'],gild:['guard'],
  frost:['art'],ink:['art'],flare:['charge'],whirl:['light','light','heavy'],
  lift:['light','heavy','light'],plunge:['dash','light'],west:['guard','art'],
};
const labels={dash:'冲',light:'轻',heavy:'重',guard:'反',art:'武技',interact:'食灯'};
export function technique(id,opts,form='flurry') {
  return (gestures[id]||[]).map(k=>{
    if(k==='wait')return '停半拍';
    if(k==='break')return '破势';
    if(k==='charge')return '长按 '+(opts.touch?'重':primary('heavy',opts.pad));
    if(opts.touch)return k==='art'?forms[form].name:labels[k];
    return primary(k,opts.pad);
  }).join('  →  ');
}

export function layoutIndex(L,m,left,right,top) {
  const {h,small,portrait,u}=L;
  const w=right-left,cx=(left+right)/2;
  const count=m.items.length;
  const index=Math.min(count-1,m.scroll||0);
  const foot=h-(small?31:portrait?38:46);
  const space=foot-top;
  // Balance pages before rows so the last item is never stranded alone.
  const pitch=max(62,min(78,44/u+11));
  const across=max(3,min(8,floor(w/pitch)));
  const height=min(75,pitch);
  const fit=min(3,max(1,floor((space-345)/height)));
  const pages=ceil(count/(fit*across));
  const each=ceil(count/pages),page=floor(index*pages/count);
  const start=ceil(page*count/pages),end=ceil((page+1)*count/pages);
  const rows=ceil(each/across),columns=ceil(each/rows);
  const grid=foot-height*rows-(small?29:34);
  const cells=[];
  for (let r=0; r<rows;r++) {
    const first=start+r*columns,n=min(columns,end-first);
    const width=min(w/columns,height*1.294);
    for(let j=0;j<n;j++){
      cells.push({ i:first+j,x:cx+(j-(n-1)*.5)*width,y:grid+(r+.5)*height,width,height });
    }
  }
  return {cells,cx,grid,foot,index,width:w};
}

function title(d,item,x,y,fs,width) {
  const span=min(width-41,fs*item.title.length);
  stroke(d,x-9,y+2,span+63,fs*1.294,'#080d19',-.052,.953);
  d.text(item.title,x-12,y,fs,paper,'center','title',534,span+4,2.1);
  seal(d,item.tag,x+span*.5+6,y,min(15.781,fs*.445));
}
function picture(d,id,m,opts,x,y,k) {
  const t=m.elapsed||0;
  const v=opts.reduced?1:ease((t-(m.leafAt??-.26))/.213);
  d.glow(x,y,198*k,tones(id)[1]+'65');
  if(id.startsWith('fitting/')||id.startsWith('keepsake/')||id.startsWith('stamp/'))
    return emblem(d,id,x,y+6,93*k,true);
  d.group(()=>printScene(d,id,opts.reduced?.314:t,true),x,y+7*(1-v),0,.64+.36*v,k*(.968+.032*v));
}
function balance(d,s,x,y,width) {
  const gap=min(width*.219,94);
  for(const [key,n,k] of [['cash',s.cash,-1],['oil',s.p.flasks+' / '+s.p.maxFlasks,1]]) {
    mark(d,key,x+k*gap-31,y,15.82);
    d.text(n,x+k*gap-11,y,18.317,paper,'left','latin',692,gap*.91);
  }
  penline(d,x,y+20,width*.846,'#a47c58af',1.441);
}
const face=(a,s)=>a.key==='summon'?(s.seals.length===2?'both':s.seals[0]):a.key;
export function collection(d,s,L,opts,left,right,top) {
  const m=s.panel, n=m.items.length;
  const {cells,cx,grid,foot,index,width:w}=layoutIndex(L,m,left,right,top);
  const a=m.items[index],id=face(a,s);
  const alt=id==='variant'?'borrow-'+s.form:id;
  const tint=tones(alt)[2];
  const {text,region,icon}=d;
  const input=technique(a.key,opts,s.form)||
    (a.key.startsWith('fitting/')?({
      brine:['guard','heavy'],shuttle:['dash','light'],stone:['heavy'],kiln:['heal','art']
    }[a.key.slice(8)]||[]).map(k=>opts.touch?labels[k]||(k==='heal'?'油':k):primary(k,opts.pad)).join(' → '):'');
  const span=grid-top;
  const tight=L.portrait&&L.h<806;
  const short=tight||span<292;
  const fs=L.small?17.48:19.62;
  if(short) {
    const offset=tight?0:24, space=span-offset;
    const width=min(space*1.345,w*.39),col=left+width+9,tx=(col+right)*.5;
    const mini=space<142 && !!input;
    const mid=top+offset+space*.5-(mini?9:0);
    if(!tight)balance(d,s,cx,top-4,w);
    const il=min(width/318,(space-(mini?26:8))/219);
    picture(d,alt,m,opts,left+width*.5,mid+4,il);
    const shortTitle=space<151;
    const font=shortTitle?24.31:31.47;
    const ty=top+offset+max(17.7,min(space*.311-(input&&!mini?10:1),space*.51-37));
    title(d,a,tx,ty,font,right-col);
    const end=grid-(input&&!mini?29:7);
    const phrase=ty+font*.583+(mini?9:12);
    const room=end-phrase;
    const rows=room>46?3:2;
    stanza(d,a.text,tx,phrase,right-col+4,min(fs,17.676,Math.max(14.771,room/(rows*1.014))),muted,'center',rows,'body',1.182);
    if(input)text(input,mini?left+width*.5:tx,grid-(mini?12:18),16.36,tint,'center','body',641,mini?width:right-col);
  } else {
    balance(d,s,cx,top,w);
    const measure=input?span-164:span-134;
    const k=min(1.277,w/314,measure/197);
    const cy=top+33+k*111+(measure-197*k)*.384;
    picture(d,alt,m,opts,cx,cy,k);
    const name=cy+k*87;
    const size=min(45,max(31,k*40));
    title(d,a,cx,name,size,w);
    const sy=name+size*.67+15;
    const wide=min(w-14,475);
    stanza(d,a.text,cx,sy,wide,fs,muted,'center',2,'body',1.351);
    if(input) {
      stroke(d,cx,grid-26,min(w*.876,max(121,input.length*10.51+48)),31,'#18323e',-.026,.741);
      text(input,cx,grid-26,17.69,tint,'center','body',663,w-13);
    }
  }

  penline(d,cx,grid,w*.942,'#76999c73',1.15);
  for(const {i,x,y,width,height} of cells) {
    const it=m.items[i],name='leaf/'+i;
    const live=i===index, hover=name===opts.hover;
    const r=min(width,height)*.398;
    if(live||hover){
      stroke(d,x,y,r*2.39,r*1.763,live?'#ad351f':'#376263',-.21,.974);
      penline(d,x,y+r*1.063,r*1.849,live?gold:muted,2.244);
    }
    emblem(d,face(it,s),x,y-1.72,live?r:r*.832,live||hover);
    region(name,x-width*.5+.75,y-height*.5+.75,width-1.5,height-1.5,it.title+'，'+it.tag+'。'+it.text);
  }
  const step=min(w*.351,144);
  for(const k of [-1,1]){
    const x=cx+k*step, key=k<0?'scroll-':'scroll+';
    const active=k<0?index>0:index<n-1;
    icon('arrow',x,foot,14,active?opts.hover===key?paper:gold:'#4d5967',k<0?-PI*.5:PI*.5);
    if(active)region(key,x-36,foot-29,72,58,k<0?'上一件':'下一件');
  }
  const note=opts.touch?'':opts.pad?'上下翻阅':'↑ ↓   翻阅';
  text((note?note+'　 ':'')+(index+1)+'  /  '+n,cx,foot,16.68,muted,'center','body',541,step*2-66);
}
