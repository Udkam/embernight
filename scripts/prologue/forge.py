"""Emit self-contained .sculta sources or build them with Sculta 0.4.6.

    python -B forge.py --out ABSOLUTE_DIR [--cli ABSOLUTE_SCULTA] [--only Tower]

The CLI runs with --no-fs and --strict. No mesh is created or imported in Python.
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path
from time import perf_counter
sys.dont_write_bytecode=True
from pottery import Group, R
from city import layouts, foundations, engrave
from cast import traveler, cook, crawler, moth
from guardians import kite, carp, cauldron, courier

def assemblies():
    for name,layout in layouts.items():
        root=Group(name)
        if name != "Bridges": foundations(root)
        layout(root)
        if name != "Bridges": engrave(root)
        yield name,root
    for name,build,props in [('Pilgrim',traveler,()),('Keeper',cook,()),
                              ('Beetle',crawler,('Beetle',True)),('Pot',crawler,('Pot',False)),
                              ('Moth',moth,('Moth',)),('Regent',moth,('Regent',True)),
                              ('Crane',kite,()),('Carp',carp,()),('Kiln',cauldron,()),('Courier',courier,())]:
        yield name,build(None,*props)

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
    R.seed(14211)
    summary={}
    for name,root in assemblies():
        if args.only and name not in args.only: continue
        src=out/(name+'.sculta')
        root.pipe.write(src)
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
    if not summary or set(args.only)-set(summary): p.error('Unknown assembly name')
    (out/'sculta-build.json').write_text(json.dumps(summary,indent=2)+'\n',encoding='utf-8')

if __name__=='__main__': main()
