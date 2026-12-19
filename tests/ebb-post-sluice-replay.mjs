import {passage} from './ebb-pilot.mjs';
import {creeks,islands} from '../src/game/ebb/delta.js';
import {beatAt} from '../src/game/ebb/workshops.js';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';

export const postFixture=process.env.EAVES_FIXTURE&&resolve(process.env.EAVES_FIXTURE,'243-lion-original-door.json');
export function postReplay(sample=()=>{}){
 const door=JSON.parse(readFileSync(postFixture,'utf8'));
 return passage({fromCheckpoint:door,sideTrip({s,walk,roam,wait,command,menu,mark,battle}){
  const show=k=>{mark(k);sample(k,s);};
  const home=islands.HourDrum;
  battle('LongWatch');
  roam(home.id,[creeks[s.id].find(q=>q.to===home.id)]);
  walk(home,.41);show('received');
  for(const n of [2,0,3,1]){
   let t=0;
   while(!(beatAt(s).open&&beatAt(s).n===n)&&++t<600)wait(1);
   if(t>=600)throw Error('unreachable beat '+n);
   if(n===0)show('north');
   command('interact');wait(8);
  }
  menu('resume');wait(22);show('latches');
  for(const [name,address] of [['unposted',null],['firstAddress',0],['redirected',1]]){
   if(address!==null){
    command('interact');menu('mail/address/lastfair');
    menu('mail/send/lastfair/'+address);menu('resume');wait(17);
   }
   walk({x:home.x+.72,y:-6.62},.21);wait(56);show(name);
   walk(home,.48);
  }
  show('returned');
 }});
}
