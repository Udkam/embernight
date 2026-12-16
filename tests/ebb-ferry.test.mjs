import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {books} from '../src/game/ebb/delta.js';
import {canFerry} from '../src/game/ebb/ferry.js';
import {touched} from '../src/game/ebb/paint.js';
import {profile,through} from '../src/game/ebb/quill.js';
import {islands} from '../src/game/ebb/delta.js';
import {checkpoint,validCheckpoint} from '../src/game/tide/record.js';
import {passage} from './ebb-pilot.mjs';

test('All six small lessons pay out a real crossing; neither the prize nor battle victory is given away',()=>{
  for(const [k,b] of books.entries()){
    const {j,error}=passage({charter:k,debug:true});
    assert.ifError(error);
    const s=j.s,target=b.rows[4][0];
    assert.equal(s.id,target);
    assert.deepEqual(s.tide.arc.ferries,[b.id]);
    assert.ok(canFerry(s,target));
    assert.ok(!canFerry(s,b.rows[3][0])&&!canFerry(s,books[(k+1)%6].rows[4][0]));
    assert.ok(!s.tide.arc.secrets.includes(b.id)&&!s.tide.arc.cleared.includes(target));
    assert.ok(validCheckpoint(checkpoint(s)));
    for(const fake of [[b.id,b.id],['wrong-bank'],[2],{}]){
      const bad=structuredClone(s);bad.tide.arc.ferries=fake;
      assert.ok(!validCheckpoint(checkpoint(bad)));
    }
    const old=structuredClone(s);delete old.tide.arc.ferries;
    assert.ok(validCheckpoint(checkpoint(old)));
  }
});

test('Ink and brush gaps agree at all bearings, curls, free edges and tips',()=>{
  const padding=.084;
  for(let brush=0;brush<4;brush++)for(let k=0;k<8;k++){
    const a=k*Math.PI/4;
    const z={x:1,y:-.281,shape:'lane',kind:'ink',reach:20.868,r:1.216,aperture:1.36,margin:13.117,brush,
       a,t:1.2,spin:0,wind:1};
    function point(x,y){
      return {x:z.x+Math.cos(a)*x-Math.sin(a)*y,y:z.y+Math.cos(a)*y+Math.sin(a)*x};
    }
    for(let n=0;n<96;n++){
      const x=n*z.reach/96,{c,r}=profile(z,x);
      assert.equal(touched(z,point(x,c),padding),!through(z,x,c,padding));
      assert.ok(!touched(z,point(x,c+r+padding+.001),padding));
      assert.ok(!touched(z,point(x,c-r-padding-.001),padding));
    }
    for(const side of [-1,1]){
      const edge=z.margin+side*(z.aperture-padding),x=edge+.001*side;
      assert.ok(touched(z,point(x,profile(z,x).c),padding));
      assert.ok(!touched(z,point(edge-.001*side,profile(z,edge).c),padding));
    }
  }
});

test('Old landings remain on their island; bolted-on quays cannot cut another street',()=>{
  const archive=JSON.parse(readFileSync(new URL('./ebb-old-banks.json',import.meta.url),'utf8'));
  for(const [id,points] of Object.entries(archive)){
    const o=islands[id];
    const edges=p=>p.edge.map(([x,y],i)=>{
      const [u,v]=p.edge[(i+1)%p.edge.length];
      return ([a,b])=>(u-x)*(b-y)-(v-y)*(a-x);
    });
    for(const keep of edges(o))for(const pt of points)assert.ok(keep(pt)>-.001,id+' contracted');
    for(const p of Object.values(islands)){
      if(p===o)continue;
      const apart=(a,b)=>edges(a).some(test=>b.edge.every(([u,v])=>test([u+b.x-a.x,v+b.y-a.y])<0));
      assert.ok(apart(o,p)||apart(p,o),id+' overlaps '+p.id);
    }
  }
});

test('The physical waterfront is packed, not a background pasted on the map',()=>{
  const bytes=readFileSync(new URL('../src/game/ebb/city.glb',import.meta.url));
  const {nodes}=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)).toString());
  for(const name of ['PaperQuay','LyricQuay','LoamQuay','NetQuay','CanalQuay','MoonQuay','SoupQuay','ReedFerry']){
    const roots=nodes.filter(o=>o.name===name);
    assert.equal(roots.length,1,name);assert.ok(roots[0].children.length>0);
  }
});
