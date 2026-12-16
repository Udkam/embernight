"""Cache missing CC0 audio data into work only, checking 1.1.0 git blob IDs.
No downloads at runtime. The destination must be an explicit staging directory.
"""
import argparse,hashlib,json,sys,urllib.request,urllib.parse,time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from re import search
NAMES=['OboeSusVib','OboeStac','BassoonStac','FHornStac','TrumpetSus','TromboneStac','FHornSus','ClarinetSus']
BASE='https://raw.githubusercontent.com/sgossner/VSCO-2-CE/1.1.0/'
def sha(data):
    return hashlib.sha1(('blob '+str(len(data))+'\0').encode()+data).hexdigest()
def main():
    parser=argparse.ArgumentParser()
    parser.add_argument('--bank',type=Path,required=True)
    parser.add_argument('--work',type=Path,required=True)
    args=parser.parse_args()
    bank=args.bank.resolve(strict=True);work=args.work.resolve(strict=True)
    if not work.is_relative_to((Path.cwd()/'work').resolve()): raise ValueError('Not a work directory')
    index=json.loads((bank/'tree-1.1.0.full.json').read_bytes())
    tree={e['path']:e for e in index if e['type']=='blob'}
    if sha((bank/'LICENSE').read_bytes())!=tree['LICENSE']['sha'] or not (bank/'LICENSE').read_text(encoding='utf8').startswith('CC0 1.0'):raise ValueError('License mismatch')
    def cache(rel):
        dest=(work/rel).resolve()
        if not dest.is_relative_to(work) or not rel.startswith(('Woodwinds/','Brass/')) or not rel.endswith('.wav'):raise ValueError('Bad path')
        spec=tree[rel]
        if spec['size']>8000000:raise ValueError('Unexpected size')
        if dest.is_file():
            if sha(dest.read_bytes())!=spec['sha']:raise ValueError('Unrelated local file: '+rel)
            return 'present'
        if (bank/rel).is_file():
            data=(bank/rel).read_bytes()
        else:
            req=urllib.request.Request(BASE+urllib.parse.quote(rel),headers={'User-Agent':'Embernight-SFZ-Cache/1.0'})
            for i in range(4):
                try:
                    with urllib.request.urlopen(req,timeout=18) as response:data=response.read(spec['size']+1)
                    if sha(data)!=spec['sha']:
                        # A proxy can serve a truncated response without a transport error.
                        # Request the immutable blob ID once; never accept unexpected bytes.
                        if not search(r'^[0-9a-f]{40}$',spec['sha']):raise ValueError('Bad blob ID')
                        blob=urllib.request.Request('https://api.github.com/repos/sgossner/VSCO-2-CE/git/blobs/'+spec['sha'],
                              headers={'User-Agent':'Embernight-SFZ-Cache/1.0','Accept':'application/vnd.github.raw+json'})
                        with urllib.request.urlopen(blob,timeout=35) as response:data=response.read(spec['size']+1)
                        if sha(data)!=spec['sha']:raise ValueError('Hash mismatch '+rel)
                    break
                except OSError as error:
                    if i==3:raise
                    time.sleep(1+.671*i)
        if sha(data)!=spec['sha'] or data[:4]!=b'RIFF' or data[8:12]!=b'WAVE': raise ValueError('Not the expected PCM file: '+rel)
        dest.parent.mkdir(exist_ok=True,parents=True)
        with dest.open('xb') as stream:stream.write(data)
        return 'cached'
    for name in NAMES:
        profile=name+'.sfz';sfz=(bank/profile).read_bytes()
        if sha(sfz)!=tree[profile]['sha']:raise ValueError('Local SFZ mismatch '+profile)
        root=search(r'default_path=([^\r\n]+)',sfz.decode('utf8')).group(1).replace('\\','/')
        files=[r for r in tree if r.startswith(root) and r.endswith('.wav')]
        if not files:raise ValueError('No matching samples')
        with ThreadPoolExecutor(4) as pool:count=list(pool.map(cache,files))
        out=work/profile
        if not out.is_file():out.write_bytes(sfz)
        print(name,len(files),'checked',count.count('cached'),'added',flush=True)
if __name__=='__main__':main()
