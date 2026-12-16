// A regular, pausing menu rather than a hover-only catalogue. All leaves can
// be reached with touch, keyboard navigation, or the controller confirm key.
import {panel,option} from '../libretto.js';
import {indexRows,indexSubjects} from './chronicle.js';
const pageSize=6;
const item=(key,title,text='',icon='')=>option(key,title,text,'',icon);

export function openIndex(j,old=false){
 const s=j.s;
 const p=panel('talk','行旅志录',[
   ...Object.entries(indexSubjects).map(([id,title])=>
     item('chronicle/'+id+'/0',title,indexRows(s,id,old).length+' 条','bag')),
   ...(s.tide.chronicle?.recalled?[item(old?'chronicle':'chronicleOld',old?'只看本轮':'翻看上个夜晚')]:[]),
   item('chronicleBack','合上志录'),
 ],old?'沿用上次亲眼所见；新路仍要重新走。':'空白不算遗失：没遇见的人、没到过的地方、没选过的结局不会先写出来。',old?'旧夜印记':'本轮实见','chronicle');
 p.chronicle={old,level:'home'};
 j.show(p);return true;
}
export function getLeaf(j,key){
 const s=j.s,current=s.panel.chronicle,old=!!current?.old;
 if(key==='chronicle')return openIndex(j,false);
 if(key==='chronicleOld')return openIndex(j,true);
 if(key==='chronicleBack'){j.pause();return true;}
 const ids=key.split('/'),k=ids[1];
 if(!Object.hasOwn(indexSubjects,k))return false;
 const data=indexRows(s,k,old),max=Math.max(0,Math.ceil(data.length/pageSize)-1);
 if(ids[2]==='look'){
   const id=ids[3],row=data.find(x=>x[0]===id);
   if(!row)return false;
   const p=panel('talk',row[1],[item('chronicle/'+k+'/'+(current?.page||0),'回这一册')],row[2],indexSubjects[k],'chronicle');
   p.chronicle={old,level:'detail',id:k,page:current?.page||0};j.show(p);return true;
 }
 const p0=Number(ids[2]);
 if(!Number.isInteger(p0)||p0<0||p0>max)return false;
 const list=[
   ...data.slice(p0*pageSize,(p0+1)*pageSize).map(([id,t])=>item('chronicle/'+k+'/look/'+id,t)),
   ...(p0>0?[item('chronicle/'+k+'/'+(p0-1),'前一页')]:[]),
   ...(p0<max?[item('chronicle/'+k+'/'+(p0+1),'后一页')]:[]),
   item(old?'chronicleOld':'chronicle','回目录')
 ];
 const p=panel('talk',indexSubjects[k],list,data.length?'翻开一条看经历和办法。':'先亲自遇见，再续写。','第 '+(p0+1)+' 页 / '+(max+1),'chronicle');
 p.chronicle={old,level:'list',id:k,page:p0};j.show(p);return true;
}
export function closeIndex(j){
 const q=j.s.panel?.chronicle;
 if(!q)return false;
 if(q.level==='home'){j.pause();return true;}
 if(q.level==='detail')return getLeaf(j,'chronicle/'+q.id+'/'+q.page);
 return openIndex(j,q.old);
}
