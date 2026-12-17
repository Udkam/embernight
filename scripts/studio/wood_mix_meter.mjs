import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {parts} from '../../src/game/tide/music.js';
const root=fileURLToPath(new URL('../../src/assets/audio/tide/',import.meta.url));
const peaks={};
for(const key of ['fordTurning','woodWalk','woodBell','woodRidge','woodGate']){
 const rows=Object.entries(parts[key]);
 const args=rows.flatMap(([name])=>['-stream_loop','-1','-i',root+name+'.mp3']);
 const channels=rows.map(([_ ,gain],i)=>`[${i}:a]volume=${gain}[mix${i}]`).join(';');
 const filter=channels+';'+rows.map((q,i)=>`[mix${i}]`).join('')+
  `amix=inputs=${rows.length}:normalize=0,atrim=0:64,astats=metadata=0:reset=0[played]`;
 const r=spawnSync('ffmpeg',['-hide_banner','-nostats',...args,'-filter_complex',filter,'-map','[played]','-f','null','-'],{encoding:'utf8'});
 if(r.error||r.status!==0)throw Error((r.error||r.stderr).toString());
 const get=k=>+r.stderr.match(new RegExp(k+' level dB: (-?[0-9.]+)','g')).at(-1).split(': ').at(-1);
 peaks[key]={peakDBFS:get('Peak'),rmsDBFS:get('RMS'),stems:Object.fromEntries(rows)};
}
if(Object.values(peaks).some(q=>q.peakDBFS>-.8)||peaks.woodWalk.rmsDBFS-peaks.woodBell.rmsDBFS<9)
 throw Error('unexpected mix headroom or ineffective bell pocket '+JSON.stringify(peaks));
console.log(JSON.stringify({kind:'offline exact aligned acoustic stem sum, no FX or device chain',seconds:64,peaks},null,2));
