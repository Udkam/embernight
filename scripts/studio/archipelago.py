"""Tidebone: reproducible solid modelling, metre scale. No raster textures.
Run from the project root with --cli <sculta.exe> --out <absolute build dir>.
Original designs; handwritten profiles and motion pivots.
"""
from pottery import *
import argparse, json, subprocess, sys
from time import perf_counter
from hashlib import sha256
import importlib

def compile_one(cli, out, root, preview):
    name=root.name
    src=out/(name+'.sculta')
    glb=out/(name+'.glb')
    older=sha256(src.read_bytes()).hexdigest() if src.exists() else None
    root.pipe.write(src)
    digest=sha256(src.read_bytes()).hexdigest()
    scan=out/(name+'-inspect.json')
    if older!=digest or not glb.exists() or not scan.exists() or preview:
        flags=['--render',str(out/(name+'.png')),'--size','780','--view','quad'] if preview else []
        for cmd,path in [(['eval','--strict','--no-fs','--scene','--pivot','origin',*flags,
                              '--out',str(glb),str(src)],out/(name+'-build.log')),
                         (['inspect','--unit','m','--json',str(glb)],scan)]:
            proc=subprocess.run([str(cli),*cmd],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,timeout=180)
            path.write_bytes(proc.stdout)
            if proc.returncode:
                raise RuntimeError(f'{name} failed. ' + proc.stdout.decode('utf8','replace')[-900:])
    facts=json.loads(scan.read_bytes())
    if not facts['ok'] or not facts['invariants']['watertight']:
        raise ValueError('Surface failed: '+name)
    return {'name':name,'parts':len(root.pipe.parts),'joints':len(root.pipe.groups),
        'triangles':facts['invariants']['tris'],'source':digest,'size':glb.stat().st_size}

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--cli',required=True,type=Path)
    p.add_argument('--out',required=True,type=Path)
    p.add_argument('--preview',nargs='*',default=[])
    p.add_argument('--only',nargs='*',default=[])
    p.add_argument('--modules',nargs='+',default=['lacquer_actors','lacquer_streets','lacquer_festival','lacquer_hearth',
        'lacquer_rime','lacquer_clock','lacquer_planets','lacquer_quays','rim_paper','rim_water','rim_morning','rim_places','rim_margins','rim_signs','dock_props','negative_cast','bellcourts','ink_workshop','ink19_cast','wharf20','counterfoil21','nightlock24','firstbell25','bowl26','paper27','wake28','docket29','nameeaves31','nightlock33','skyglass35','ice_hearth36','threshold37','paper_scale38','receipt41','lock_signal42','pierwatch45','eaveslanes46','basinwitness47','marketdawn48','driftbeacons49','cinema50','shade51','reel53','backwash55','ravine58','wake59','paper60','flue62','seam65','glaze66','darkroom67','shores69','pendula71','eastdyke74','ice_knot75','namehand76','whale80','airlock81','lung_letter82','year_watch85','aurora87','petals88','dew_copy89','mayfly91','first_fork93','pipe_echo94','haul95','wharf97','kiln99','kiln100','harbor101'])
    a=p.parse_args()
    if not (a.cli.is_file() and a.cli.is_absolute() and a.out.is_absolute()):
        p.error('Use absolute paths.')
    a.out.mkdir(exist_ok=True,parents=True)
    rows=[]
    for section in a.modules:
        for root in importlib.import_module(section).models():
            if a.only and root.name not in a.only: continue
            row=compile_one(a.cli,a.out,root,root.name in a.preview)
            print(row['name'],row['parts'],'solids',row['triangles'],'tris',flush=True)
            rows.append(row)
    if not rows: raise ValueError('Empty cast')
    if a.only: return
    (a.out/'archipelago.json').write_text(json.dumps(rows,indent=2),encoding='utf8')
    subprocess.run(['node','scripts/studio/assemble.mjs',str(a.out),'ebb',*[q['name'] for q in rows]],check=True)

if __name__=='__main__': main()
