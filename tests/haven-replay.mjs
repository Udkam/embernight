import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {Crossing} from '../src/game/ebb/crossing.js';
import {voyage} from './tidal-pilot.mjs';

// The first free bowl, both post-hunt approaches and a full circuit of the
// same square. No scripted arrival, inventory injection or hidden warp.
export function havenReplay(route='rush'){
 assert.ok(['turn','reply','rush'].includes(route));
 const seed=214,early=route==='rush';
 const {j,tape,marks}=voyage({seed,journey:Crossing,route,letter:true,style:'arc',stop:early?'steps':'dyke'});
 const mark=k=>{marks[k]=tape.length;};
 const press=k=>{tape.push(k);j.press(k);};
 const choose=key=>{
  const i=j.s.panel?.items.findIndex(x=>x.key===key&&!x.disabled);
  assert.ok(i>=0,key);press('#'+i);
 };
 const stick=(n,x=0,y=0)=>{
  tape.push([n,x,y,0]);for(let i=0;i<n;i++)j.step({x,y});
 };
 function walk(...pts){
  for(const [x,y,k] of pts){
   const p=j.s.p;
   for(let n=0;n<100;n++){
    const d=Math.hypot(x-p.x,y-p.y);
    if(d<.148)break;
    stick(Math.max(1,Math.min(13,Math.floor(d*10))),(x-p.x)/d,(y-p.y)/d);
   }
   assert.ok(Math.hypot(x-p.x,y-p.y)<.148,JSON.stringify({route,x,y,blocked:[p.x,p.y]}));
   if(k)mark(k);
  }
 }
 if(early){
  walk([0,29],[0,19.6,'bell'],[0,14,'street'],[0,9.38,'south'],[.7,5.27,'apron'],[1.74,.267,'first']);
 }else{
  walk([-14.73,-3.11,'levee'],[-10.84,-1.14,'west'],[-7,.6,'queue'],[0,.69,'market']);
 }
 assert.equal(j.s.id,'Haven');assert.equal(j.s.tide.route,route);
 stick(43);mark('stall');press('interact');mark('order');
 if(early){
  choose('meal');assert.ok(j.s.tide.meal);
 }else{
  choose('receipt');assert.ok(j.s.tide.receipt);
  choose('counter');
 }
 choose('resume');stick(48);mark('paid');
 walk([2.76,-.763,'cabinet'],[5.67,2.85,'hearth'],[6.47,5.271],[10.181,5.124,'loft'],
  [11.64,1.238,'east'],[10.13,-4.74,'rack'],[4.24,-6.22,'stores'],[0,-6.723,'north'],
  [-4.62,-6.197,'shade'],[-9.453,-5.617,'tree'],[-9.624,-1.135],[-6.241,.537],
  [-7.317,3.784,'shoulder'],[-10.27,5.587,'orchard']);
 if(!early){
  walk([-12.35,2.85,'unload'],[-13.307,2.576],[-16.78,2.79,'sling'],[-17.35,5.371,'portage'],
   [-16.6,7.13,'crossing'],[-14.105,6.15],[-12.411,4.026],[-13.51,3.232,'scales'],
   [-11.28,3.037],[-10.27,5.587,'back']);
 }
 walk([-5.713,4.728],[.315,3.634,'court'],[1.2,.327,'home']);
 assert.ok(j.s.tide.atFair&&!j.s.panel&&!j.s.fight);
 return {seed,tape,marks};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
 process.stdout.write(JSON.stringify(havenReplay(process.argv[2])),'utf8');
}
