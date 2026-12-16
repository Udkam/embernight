"""Render three matched metrical stems from the project's own 17 score.
Usage: python scripts/studio/ink18_score.py path/to/原声分轨.zip src/media/music
No downloaded music or synthetic percussion. Individual mix shapes are kept
shorter than the attack cues, with a real component fader left to the game.
"""
from pathlib import Path
import argparse,json,re,subprocess,tempfile,zipfile,hashlib
voices={
    "paperDrone":{"Bell":.18,"Reflection":.39,"Breath":.47,"Undertow":.44,"Name":.35},
    "paperQuill":{"Current":.41,"Ink":.48,"Blade":.37,"Tide":.23},
    "paperSurge":{"Sky":.59,"Tide":.38,"Blade":.25,"Bell":.12},
}
def filehash(p):
    return hashlib.sha256(p.read_bytes()).hexdigest()
def get(archive, dest):
    dest.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="embernight-paper-") as scratch:
        tmp=Path(scratch)
        with zipfile.ZipFile(archive) as z:
            stems={}
            for name in {k for weights in voices.values() for k in weights}:
                loc=tmp/(name+".flac")
                loc.write_bytes(z.read("tide."+name+".flac"))
                stems[name]=loc
        summary={}
        for theme,weights in voices.items():
            cmd=["ffmpeg","-hide_banner","-loglevel","error","-y"]
            lanes=[]
            for i,(name,gain) in enumerate(weights.items()):
                cmd+=["-i",str(stems[name])]
                lanes.append(f"[{i}:a]aresample=48000,volume={gain},highpass=f=41[x{i}]")
            joined="".join(f"[x{i}]" for i in range(len(lanes)))
            shape=f"{joined}amix=inputs={len(lanes)}:normalize=0,atrim=0:32,afade=in:d=0.22,afade=out:st=31.43:d=0.57,alimiter=limit=0.72:level=false[paper]"
            target=dest/(theme+".mp3")
            subprocess.run([*cmd,"-filter_complex",";".join([*lanes,shape]),"-map","[paper]","-ar","48000","-ac","2","-map_metadata","-1","-c:a","libmp3lame","-q:a","3",str(target)],check=True)
            summary[theme]={"mix":weights,"bytes":target.stat().st_size,"sha256":filehash(target)}
    return {"archive_sha256":filehash(archive),"tempo":120,"length":32,"stems":summary}
def register(receipt, dest, score, ledger):
    data=json.loads(score.read_text(encoding="utf8"))
    if data["bpm"]!=receipt["tempo"]:
        raise ValueError("The original cue is not at the recorded tempo")
    rows=json.loads(ledger.read_text(encoding="utf8"))
    if rows["sampleRate"]!=48000:
        raise ValueError("The production clock is not 48 kHz")
    title="第七声前一拍"
    if title not in rows["themes"]: rows["themes"].append(title)
    take={q["name"]:q["notes"] for q in data["tracks"]}
    for name,row in receipt["stems"].items():
        path=dest/(name+".mp3")
        test=subprocess.run(["ffmpeg","-hide_banner","-i",str(path),"-af","volumedetect","-f","null","-"],
            stdout=subprocess.DEVNULL,stderr=subprocess.PIPE,text=True,check=True).stderr
        mean=float(re.search(r"mean_volume: ([+-]?\d+(?:\.\d+)?) dB",test).group(1))
        peak=float(re.search(r"max_volume: ([+-]?\d+(?:\.\d+)?) dB",test).group(1))
        starts=sum(sum(0<=p["beat"]<64 for p in take[key]) for key in voices[name])
        rows["parts"][name]={"seconds":32,"frames":32*48000,"channels":2,"rmsDB":mean,"peakDB":peak,
            "bytes":row["bytes"],"sha256":row["sha256"],"theme":title,"bpm":120,"bars":16,
            "notes":starts,"tracks":len(voices[name])}
        row.update(notes=starts,peak=peak,rms=mean)
    ledger.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+"\n",encoding="utf8",newline="\r\n")
if __name__=="__main__":
    p=argparse.ArgumentParser();p.add_argument("archive",type=Path);p.add_argument("dest",type=Path)
    p.add_argument("--score",type=Path);p.add_argument("--ledger",type=Path);args=p.parse_args()
    receipt=get(args.archive,args.dest)
    if args.score and args.ledger: register(receipt,args.dest,args.score,args.ledger)
    elif args.score or args.ledger: p.error("Use both --score and --ledger.")
    print(json.dumps(receipt,indent=2))
