"""Offline acoustic studio for Tidebone, built on the existing sfizz bridge.
Source: this project’s own note lists and the local VSCO 2 Community Edition
(CC0 1.0 Universal). The distribution contains performances, not the SFZ bank.
"""
import argparse,sys,json,re
from pathlib import Path
from functools import lru_cache
from hashlib import sha256
import numpy as np
import soundfile as sf
import lowwater as L

def dump(path,data):
    path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
def read(path):return json.loads(path.read_text(encoding='utf-8'))
def sql(track):
    # Do not stack a second bow while a note of the same pitch is still held.
    off={}
    for row in sorted(track['notes'],key=lambda q:q['beat']):
        n=row['note'];prev=off.get(n)
        if prev and prev['beat']+prev['duration_beats']>row['beat']-.008:
            prev['duration_beats']=round(max(.016,row['beat']-prev['beat']-.011),5)
        off[n]=row
def main():
    p=argparse.ArgumentParser()
    for k in ['studio','work','out']:
        p.add_argument('--'+k,type=Path,required=True)
    p.add_argument('--only',nargs='*')
    p.add_argument('--fresh',action='store_true')
    p.add_argument('--letters',action='store_true',help='Record just the last seven movements, retaining the checked prologue and six-bridge masters.')
    a=p.parse_args()
    if not all(x.is_absolute() for x in [a.studio,a.work,a.out]):p.error('Pass absolute directories.')
    a.work.mkdir(parents=True,exist_ok=True);a.out.mkdir(parents=True,exist_ok=True)
    sys.path.insert(0,str(a.studio))
    import render_sfz
    import river_scores
    root=a.studio/'VSCO-2-CE'
    license=(root/'LICENSE').read_text(encoding='utf-8')
    if 'CC0 1.0 Universal' not in license:raise ValueError('Unexpected source notice')
    @lru_cache(None)
    def span(id):
        text=(root/id).read_text(encoding='utf-8-sig')
        minset=[int(v) for v in re.findall(r'\blokey=(\d+)',text)]
        maxset=[int(v) for v in re.findall(r'\bhikey=(\d+)',text)]
        return (min(minset or [0]),max(maxset or [127]))
    summary={'library':'VSCO 2 Community Edition 1.1.0 / CC0 1.0 Universal',
      'url':'https://github.com/sgossner/VSCO-2-CE','parts':{},'program':[],'sfz':{}}
    import airmail_scores,harvest_scores,daybreak_scores
    additions=[airmail_scores.post,airmail_scores.glass,harvest_scores.tea,
       harvest_scores.whale,daybreak_scores.lion,daybreak_scores.bloom,daybreak_scores.seventh]
    for block in (additions if a.letters else river_scores.books+additions):
        tracks=block()
        info={'title':tracks[0].theme,'names':[]}
        for i,part in enumerate(tracks):
            name=part.name
            if a.only and name not in a.only:continue
            info['names'].append(name)
            for instrument in part.staves:
                sql(instrument)
                sfname=instrument['sfz']
                summary['sfz'][sfname]=sha256((root/sfname).read_bytes()).hexdigest()
                low,high=span(sfname)
                outliers=[n['note'] for n in instrument['notes'] if n['note']<low or n['note']>high]
                if outliers:raise ValueError((name,sfname,low,high,outliers))
                if not instrument['notes']:raise ValueError('No notes in '+name+' '+sfname)
            score=part.data()
            notes=sum(len(t['notes']) for t in part.staves)
            dump(a.work/(name+'.score.json'),score)
            L.TARGET[name]=getattr(part,'target',[-22.9,-22.7,-23.8][i])
            part.room_send=block in additions
            data=L.render(part,a.work,render_sfz,a.fresh)
            meta=L.encode(a.out/(name+'.mp3'),data,.569)
            meta.update(theme=part.theme,bpm=part.bpm,bars=part.bars,notes=notes,tracks=len(part.staves))
            if meta['frames']!=L.SR*60*4*part.bars/part.bpm:raise ValueError('unstable period '+name)
            if notes<46:raise ValueError('short score '+name)
            summary['parts'][name]=meta
            print(name,meta['seconds'],meta['rmsDB'],meta['peakDB'],notes,flush=True)
        if info['names']:summary['program'].append(info)
        dump(a.work/('letters.json' if a.letters else 'concert.json'),summary)
    if a.only:return
    # Rebuild the extension in isolation, retaining all old stems and exact hashes.
    ledger=read(a.out/'ledger.json')
    base=ledger['themes'][:13 if a.letters else 5]
    if a.letters:
        if len(base)!=13 or base[-1]!='代响':raise ValueError('First eight new movements have not been recorded.')
        for name,part in ledger['parts'].items():
            if part['theme'] not in base:continue
            if sha256((a.out/(name+'.mp3')).read_bytes()).hexdigest()!=part['sha256']:
                raise ValueError('Earlier performance has changed: '+name)
    ledger['parts']={k:v for k,v in ledger['parts'].items() if v['theme'] in base}
    ledger['themes']=base+[o['title'] for o in summary['program']]
    ledger['parts'].update(summary['parts'])
    if a.letters:
        prev=ledger['chamber']
        summary['program']=prev['program'][:8]+summary['program']
        summary['sfz']={**prev['sfz'],**summary['sfz']}
    ledger['chamber']={k:v for k,v in summary.items() if k!='parts'}
    dump(a.out/'ledger.json',ledger)
    js='// Offline acoustic performances. Commit only after the stem audit.\n'
    for obj,key in [('cycles','seconds'),('paces','bpm')]:
        js+='export const '+obj+' = '+json.dumps({k:v[key] for k,v in ledger['parts'].items()})+';\n'
    js+='export const estuary = '+str(ledger['ambience']['seconds'])+';\n'
    js+='export const ironwork = '+json.dumps(ledger['fx']['cuts'],indent=2)+';\n'
    (a.work/'soundbank.js').write_text(js,encoding='utf-8')
if __name__=='__main__':main()
