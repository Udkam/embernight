"""Emit self-contained .sculta sources or build them with Sculta 0.4.6.

    python -B forge.py --out ABSOLUTE_DIR [--cli ABSOLUTE_SCULTA] [--only Docks]

The CLI runs with --no-fs and --strict. No mesh is created or imported in Python.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path
from time import perf_counter
sys.dont_write_bytecode=True
from city import R, areas, environment, ways, vista, relics

def assemblies(roads, actors=True):
    for name in areas:
        yield name,environment(name,roads)
    yield 'Crossings',ways(roads)
    yield 'Vista',vista()
    yield 'Keepsakes',relics()
    from scenes import house, evening, coffer, remembrance, engraving
    yield 'Threshold',house()
    yield 'Lamplighter',evening()
    yield 'KeepsakeChest',coffer()
    yield 'Testament',remembrance()
    yield 'Engraving',engraving()
    from panorama import panorama
    before=R.getstate()
    yield 'Nocturne',panorama()
    from scenes import looking_glass
    yield 'Palimpsest',looking_glass()
    R.setstate(before)
    if actors:
        from performers import cast
        yield from cast()

def run(cmd,log):
    started=perf_counter()
    proc=subprocess.run(cmd,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,encoding='utf-8',timeout=210)
    log.write_text(proc.stdout,encoding='utf-8')
    if proc.returncode:
        raise RuntimeError(f"Sculta failed ({proc.returncode}) {log}\n{proc.stdout[-1200:]}")
    return round(perf_counter()-started,3)

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--cli',type=Path)
    p.add_argument('--out',required=True,type=Path)
    p.add_argument('--only',nargs='+',default=[])
    p.add_argument('--size',type=int,default=960)
    args=p.parse_args()
    if not args.out.is_absolute() or (args.cli and not args.cli.is_absolute()):
        p.error('Use absolute paths.')
    out=args.out.resolve()
    out.mkdir(parents=True,exist_ok=True)
    R.seed(583921)
    roads=json.loads((out/'roads.json').read_text(encoding='utf-8'))
    report=out/'sculta-build.json'
    summary=json.loads(report.read_text(encoding='utf-8')) if args.only and report.exists() else {}
    for name,root in assemblies(roads,not args.only or bool(set(args.only)-set(areas)-{'Crossings','Vista','Keepsakes'})):
        if args.only and name not in args.only: continue
        src=out/(name+'.sculta')
        root.pipe.write(src)
        # Profiles are shared with the earlier prototype. Identify standalone
        # studio documents with this production's title without changing that library.
        text=src.read_text(encoding='utf-8')
        src.write_text(text.replace('# A Seat for Tomorrow  /  Before the Bell',
                                   '# Embernight  /  The Broken Bell',1),encoding='utf-8')
        info=summary[name]={'parts':len(root.pipe.parts),'joints':len(root.pipe.groups)}
        if args.cli:
            glb=out/(name+'.glb')
            preview=out/(name+'.png')
            info['buildSeconds']=run([args.cli,'eval','--strict','--no-fs','--scene','--pivot','origin',
                                      '--render',preview,'--size',str(args.size),'--view','quad',
                                      '--out',glb,src],out/(name+'-build.log'))
            info['inspectSeconds']=run([args.cli,'inspect','--unit','m','--json',glb],out/(name+'-inspect.json'))
            info['bytes']=glb.stat().st_size
            if not preview.exists(): raise RuntimeError('Missing preview')
        print(name,info,flush=True)
        report.write_text(json.dumps(summary,indent=2)+'\n',encoding='utf-8')
    if not summary or set(args.only)-set(summary): p.error('Unknown assembly name')
    (out/'sculta-build.json').write_text(json.dumps(summary,indent=2)+'\n',encoding='utf-8')

if __name__=='__main__': main()
