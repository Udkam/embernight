import test from 'node:test';
import assert from 'node:assert/strict';
import {extent, soundingSheet} from '../src/game/ebb/star-tide.js';
import {islands} from '../src/game/ebb/delta.js';

const stars=Object.values(islands).filter(o=>o.book===5);
const [x,y,width,height]=extent;
const sheet=soundingSheet();
function sample(a,b,field=sheet){
 const {data,w,h}=field;
 const i=Math.floor((a-x)*w/width),j=Math.floor((b-y)*h/height);
 assert(i>=0&&i<w&&j>=0&&j<h);
 const k=(j*w+i)*4;
 return {distance:data[k]*9/255,face:data[k+1]-128,silk:data[k+2],alpha:data[k+3]};
}

test('all eleven star coasts follow the playable outline, including bends between vertices',()=>{
 assert.equal(stars.length,11);
 for(const o of stars){
  for(const [k,[a,b]] of o.edge.entries()){
   const [c,d]=o.edge[(k+1)%o.edge.length];
   for(let i=0;i<11;i++){
    const found=sample(o.x+a+(c-a)*i/11,o.y+b+(d-b)*i/11);
    // Cell centre at most half a diagonal plus one quantisation step away.
    assert(found.distance<=Math.SQRT2/6+9/510,o.id+' edge '+k+' '+i);
    assert.equal(found.alpha,255);
   }
  }
 }
});
test('ink and facing are continuous in world coordinates across the ferry landing',()=>{
 const knot=[232.486,-73.079];
 const dock=sample(...knot);
 const fromBoth=sample(...knot,soundingSheet([islands.Arcade,islands.Mayfly]));
 const fromEast=sample(...knot,soundingSheet([islands.Mayfly,islands.Arcade]));
 assert.deepEqual(dock,fromBoth);
 assert.deepEqual(dock,fromEast);
 const one=sample(...knot,soundingSheet([islands.Arcade]));
 const two=sample(...knot,soundingSheet([islands.Mayfly]));
 assert.equal(dock.distance,Math.min(one.distance,two.distance));
 assert(dock.distance>2&&dock.distance<9);
});
test('bank contact, wind shadow and open water stay separate from the weave',()=>{
 const o={book:5,x:205,y:-110,edge:[[-7,-6],[7,-6],[7,6],[-7,6]]};
 const land=soundingSheet([o]);
 const north=sample(205,-118,land),south=sample(205,-102,land);
 assert(Math.abs(north.distance-2)<.19);
 assert(Math.abs(south.distance-2)<.19);
 assert(north.face<-75&&south.face>75);
 assert.equal(sample(205,-126,land).distance,9);
 const elsewhere=soundingSheet([{...o,book:4}]);
 const clear=sample(205,-118,elsewhere);
 assert.equal(clear.distance,9);
 assert.equal(clear.face,0);
 assert.equal(north.silk,clear.silk);
 assert.equal(land.data.byteLength,522*621*4);
});
