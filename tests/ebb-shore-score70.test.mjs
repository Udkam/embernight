import test from 'node:test';
import assert from 'node:assert/strict';
import {passage} from './ebb-pilot.mjs';
import {movement} from '../src/game/tide/music.js';
import {dockPrompt} from '../src/game/ebb/ferry.js';

test('the same real charter route mixes around the authentic quay, puzzle and board point without changing endings',()=>{
 const heard={};
 const path=passage({seed:214,route:'reply',routeChoice:'letters',firstFerry:4,order:[],collect:false,finish:false,
  snap:['hub','route-picked','bridge4-approach','clock-zero','bridge4-end','ferry4-land'],
  sideTrip({s,walk,command,menu,mark}){
   assert.equal(movement(s),'bankChoose');
   heard.back=s.id;
   command('interact');menu('chart');menu('course/free');mark('free');
   assert.ok(s.tide.arc.ferries.includes('cog'));
   assert.equal(movement(s),'bankOpen');
   heard.free=s.tide.arc.chartRoute;
  }});
 const a=Object.fromEntries(path.images);
 for(const [name,theme] of Object.entries({hub:'bankOpen','route-picked':'bankChoose',
   'bridge4-approach':'bankChoose','clock-zero':'bankListen','bridge4-end':'bankListen',
   'ferry4-land':'cogWay'})){
  assert.equal(movement(a[name].state),theme,name);
 }
 assert.equal(dockPrompt(a['bridge4-end'].state).id,'ferry');
 assert.equal(dockPrompt(a['clock-zero'].state).id,'ratchet');
 assert.equal(heard.back,'Sounding');assert.equal(heard.free,null);
 const end=structuredClone(a.hub.state);
 for(const epilogue of ['seal','fold','letgo']) {
   end.tide.arc.epilogue=epilogue;
   assert.equal(movement(end),'vowWay');
 }
 end.tide.arc.epilogue='home';
 assert.equal(movement(end),'bowlPouring');
 end.tide.arc.chorus=0;
 assert.equal(movement(end),'bowlWay');
 end.tide.arc.chorus=3;
 assert.match(movement(end),/^bowl(?:UnderEaves|ByStove)$/);
});
