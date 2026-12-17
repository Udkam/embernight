import test from 'node:test';
import a from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {backwashRun} from './backwash55-replay.mjs';
import {movement,parts,incoming,scoreClock,cycleLength,program} from '../src/game/tide/music.js';
import {cycles} from '../src/game/tide/soundbank.js';
import {albumPalette} from '../src/game/tide/records.js';

test('the west-ward input controls dynamic acoustic faders without putting any ear in charge of progression',()=>{
 const {stops}=backwashRun();
 const name=k=>movement(stops[k].state);
 a.equal(name('washer'),'runnelWay');
 a.equal(name('wet'),'runnelRest');
 a.equal(name('rising'),'runnelDraw');
 a.equal(name('receiver'),'runnelDraw');
 a.equal(name('read'),'runnelRest');
 a.equal(name('tie'),'runnelCarry');
 a.equal(name('sent'),'runnelRest');
 a.equal(name('drop'),'runnelReply');
 const replay=structuredClone(stops.drop.state);
 replay.now+=12;a.equal(movement(replay),'runnelHome');
 replay.fight={key:'thicket',enemies:[]};a.equal(movement(replay),'paper');
 for(const stop of Object.values(stops)){
  const k=movement(stop.state);
  a.equal(scoreClock(k),'paper-courier');
  a.equal(cycleLength(k),40);
 }
 a.notEqual(scoreClock('runnelDraw'),scoreClock('washWay'),'other 108 BPM work keeps its own clock');
 a.ok(parts.runnelRest.runnelBank<parts.runnelWay.runnelBank*.49);
 a.ok(!parts.runnelRest.runnelWing&&incoming(stops.wet.state,'runnelRest').includes('runnelWing'));
 for(const n of ['runnelBank','runnelEddy','runnelWing']){
  a.equal(cycles[n],40);
  a.ok(readFileSync(new URL('../src/assets/audio/tide/'+n+'.mp3',import.meta.url)).length>60000);
 }
});

test('the later record-sleeve page uses named pressings and never fails when program order moves',()=>{
 const known=program.map(song=>albumPalette(song.mixes[0]));
 a.equal(new Set(known).size,26,'all currently released local songs have a distinct pressing');
 a.deepEqual(known.slice(20,25).map(row=>row[2]),['light','lock','veil','runnel','sixQuay']);
 a.equal(known[25][2],'namelessFolio');
 a.deepEqual(albumPalette('future-piece'),albumPalette('shore'));
});
