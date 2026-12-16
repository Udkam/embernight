"""Cue authoring for Embernight. Uses the recorded hashes in sources.json.
Supply the ten existing source files, PyAV, NumPy and SciPy. No network access.
The score and sound designs are separate banks. The game only decodes active cues.
"""
from pathlib import Path
import argparse
from zipfile import ZipFile
import io,json,hashlib
import av
import numpy as np
import scipy.signal as sig
from scipy.ndimage import uniform_filter1d

SR=44100
def read(source,rate=SR,layout='stereo'):
    with av.open(source) as f:
        re=av.AudioResampler('fltp',layout=layout,rate=rate)
        blocks=[out.to_ndarray() for frame in f.decode(audio=0) for out in re.resample(frame)]
        blocks.extend(out.to_ndarray() for out in re.resample(None))
        return np.concatenate(blocks,axis=1)
def db(a):
    return 20*np.log10(np.maximum(a,1e-7))
def rms(a,axis=-1):
    return np.sqrt(np.mean(a*a,axis=axis))


def samples(t):return round(SR*t)
def peak(x):return max(float(np.max(np.abs(x))),1.e-6)
def gain(d):return 10**(d/20)
def unit(x):return x/peak(x)
def butter(x,f,kind='lowpass',order=2):
    return sig.sosfilt(sig.butter(order,f,fs=SR,btype=kind,output='sos'),x,axis=-1).astype(np.float32)
def fade(x,ins,outs):
    x=x.copy()
    if ins:x[...,:samples(ins)]*=np.linspace(0,1,min(samples(ins),x.shape[-1]))**1.6
    if outs:x[...,-samples(outs):]*=np.linspace(1,0,min(samples(outs),x.shape[-1]))**1.6
    return x
def encode(path,x,kbps=160):
    if x.ndim==1:x=x.reshape(1,-1)
    layout='mono' if x.shape[0]==1 else 'stereo'
    with av.open(str(path),'w',format='mp3') as dest:
        st=dest.add_stream('libmp3lame',rate=SR)
        st.codec_context.layout=layout
        st.bit_rate=kbps*1000
        for i in range(0,x.shape[-1],1152*16):
            a=np.ascontiguousarray(x[:,i:i+1152*16],dtype=np.float32)
            frame=av.AudioFrame.from_ndarray(a,format='fltp',layout=layout)
            frame.sample_rate=SR
            frame.pts=i
            for packet in st.encode(frame):dest.mux(packet)
        for packet in st.encode(None):dest.mux(packet)
    check=read(path,layout=layout)
    if abs(check.shape[-1]-x.shape[-1])>48 or not np.isfinite(check).all() or peak(check)>1.009:
        raise ValueError((path,check.shape,x.shape,peak(check)))
    return dict(bytes=path.stat().st_size,seconds=round(x.shape[-1]/SR,6),tail=check.shape[-1]-x.shape[-1],
                rmsDB=round(float(db(rms(check,axis=None))),2),peakDB=round(float(db(peak(check))),2),
                sha256=hashlib.sha256(path.read_bytes()).hexdigest())

# cue, source, first upbeat, period, lead-in crossfade, RMS. Leave a short lead to drum transients.
# The Fury's first two sections have a 75/44 s beat group. Endurance uses a 7-beat pulse.
cues=[
    ('pier','distant-sun',19.81,78.42,4.55,-23.7),
    ('echo','encounter',70.93,73.125,3.7,-23.7),
    ('gold','encounter',208.447,45.,.505,-19.1),
    ('hunt','endurance',110.311,80.5,.637,-18.35),
    ('rush','fury',144.135,75/44*32,.337,-18.15),
    ('siege','fury',89.065,75/44*30,.483,-18.4),
    ('throne','fury',211.35,75/44*38,.73,-18.55),
    ('dawn','fury',280.336,90/44*40,.624,-17.76),
    ('rest','vision',58.13,92.32,5.96,-21.92),
]
def concert(src,out):
    previous=None
    data={}
    for name,theme,start,duration,blend,target in cues:
        if previous!=theme:
            x=read(src/('the-'+theme+'.mp3'))
            previous=theme
        i=samples(start); n=samples(duration); m=samples(blend)
        y=x[:,i:i+n].copy()
        # Cross into the lead-in, then start the next loop at an unmodified downbeat.
        u=np.linspace(0,np.pi/2,m,dtype=np.float32)
        y[:,-m:]=np.cos(u)*y[:,-m:]+np.sin(u)*x[:,i-m:i]
        # Reserve the clang of a deflection. Narrow dip only in the upper mids.
        y-=.189*butter(y,[1800,5000],'bandpass')
        y=butter(y,29,'highpass')
        y*=min(gain(target)/rms(y,axis=None),1.081/peak(y))
        y=np.tanh(y*1.094)*.998
        info=encode(out/(name+'.mp3'),y)
        info.update(theme=theme,start=start,blend=blend)
        data[name]=info
        print(name,info['seconds'],info['rmsDB'],info['peakDB'],flush=True)
    return data

def sourcebank(folder):
    voices={}
    for path in sorted(folder.glob('*.zip')):
        if path.name not in sources:continue
        with ZipFile(path) as z:
            for name in z.namelist():
                if name.lower().endswith(('.wav','.ogg','.mp3')) and not Path(name).name.startswith('.'):
                    voices[Path(name).stem]=(path.name,z.read(name))
    return voices

def effects(src,out):
    rng=np.random.default_rng(46839)
    bank=sourcebank(src)
    origin={}
    clips={}
    def part(k,speed=1,span=None,cut=0):
        archive,raw=bank[k]
        origin[k]=archive
        x=read(io.BytesIO(raw),layout='mono')[0]
        x=unit(x)
        start=max(0,int(np.argmax(abs(x)>.041))-samples(.002))+samples(cut)
        x=x[start:]
        if speed!=1:x=sig.resample_poly(x,100,round(speed*100))
        if span:x=x[:samples(span)]
        return fade(unit(x),.001,min(.055,len(x)*.26/SR))
    def air(band,d,decay):
        t=np.arange(samples(d))/SR
        x=unit(butter(rng.standard_normal(len(t)),band,'bandpass'))
        return fade(x*np.exp(-t*decay),.0006,d*.38)
    def body(hz,d=.214,force=2.51):
        t=np.arange(samples(d))/SR
        f=hz*(.786+force*np.exp(-t*66)+.338*np.exp(-t*17))
        return unit(fade(np.sin(np.cumsum(f)*2*np.pi/SR)*np.exp(-t*5.61/d),.0018,d*.33))
    def chime(hz,d=2.45,warm=False):
        t=np.arange(samples(d))/SR
        x=0
        for j,(r,a) in enumerate([(.501,.42),(1,.836),(1.194,.263),(1.522,.222),(2,.39),(2.671,.204),(3.239,.161),(4.07,.099)]):
            tail=np.exp(-t*(3.88+j*1.217)/d)
            x+=a*np.cos(t*2*np.pi*hz*r)*tail*(.781+.219*np.cos(t*(6.1+j*1.18)))
        return unit(fade(x,.014 if warm else .0019,.37*d))
    def make(key,*layers,space=.164,roll=16900):
        y=np.zeros(max(samples(a)+len(x) for a,g,x in layers))
        for a,g,x in layers:
            j=samples(a); y[j:j+len(x)]+=g*x
        # Comb-free, short stone-room response. Transients remain dry.
        y=butter(y,roll)
        if space:
            n=samples(.418)
            impulse=butter(rng.standard_normal(n),5070)*np.exp(-np.arange(n)*7/n)
            impulse[:samples(.027)]=0
            y=np.pad(y,(0,n-1))+sig.fftconvolve(y,impulse/np.linalg.norm(impulse))*space
        y=.828*np.tanh(unit(y)*1.792)
        clips[key]=fade(y,.0005,.025)
    for i,(w,v,r) in enumerate([('swish-3','swing',.836),('swish-8','swing3',1.038),('swish-7','swish-10',.716)]):
        make('air'+str(i),(0,.898,part(w,r)),(.011,.382,part(v,r)),(.004,.245,air([680,6480],.149,16)),(.009,.37,body(148+i*37,.12)),space=.098)
    for i in range(3):
        make('cut'+str(i),(0,.854,body([92,116,81][i],.208)), (0,.839,part('chop',.69+i*.08,.157)),
             (.004,.483,air([391,9107],.115,28)),(.021,.57,part('armor-light',.887+i*.094,.22)),
             (.004,.57,part('sword_clash.'+str([2,5,8][i]),[.632,.819,.592][i],.219)),
             (.017,.277,part('swish-2',.594)),space=.214,roll=11720)
    make('split',(0,1.06,body(69,.425,3.883)),(0,.886,part('chop',.543)),(.008,.661,part('sword_clash.4',.557,.336)),(.038,.473,part('chainmail1',.749)),(.012,.474,air([114,2719],.287,13)),(.053,.427,body(52,.365)),space=.278)
    make('plate',(0,.741,part('metalPot3',.596,.393)),(0,.714,body(134,.241)),(.003,.572,part('sword_clash.7',.786)),(.022,.473,part('chainmail2',.863,.22)),space=.151,roll=8894)
    make('ready',(0,.48,part('sword.3',1.32,.186)),(.008,.951,chime(713,.32)),space=.129)
    make('alarm',(0,.48,part('metalLatch',.69,.256)),(0,.73,part('sword.9',.564,.362)),(.027,.8,body(89,.347)),(.041,.37,chime(229,.49)),space=.128)
    make('guard',(0,.649,part('sword.1',1.116,.194)),(.007,.996,part('swish-12',.827)),space=.09)
    make('perfect',(0,1.18,part('sword_clash.9',1.04)),(0,.752,part('sword_clash.6',.642)),(.022,.51,part('metal-ringing',.814)),(.006,.817,body(90,.333)),(.009,.441,chime(1056,1.062)),(.049,.37,chime(1584,.89)),space=.35)
    make('break',(0,.907,part('metalPot2',.517,.45)),(.017,.689,part('armor-light',.582)),(0,.854,body(79,.469)),(.033,.43,part('chainmail1',1.46)),(.044,.638,air([324,6711],.462,14)),space=.281)
    make('dash',(0,.667,part('cloth2',.864,.235)),(.007,.711,part('swish-7',.671)),(.011,.6,air([265,1231],.266,10)),(.009,.367,body(136,.211)),space=.16)
    make('evade',(0,.87,part('swish-9',.382)),(.034,.657,part('sword.9',.689,.569)),(.023,.283,chime(694,.664)),space=.337)
    make('launch',(0,1,part('sword.10',.711,.376)),(.022,.52,part('swing2',.631)),(.013,.595,body(88,.29)),space=.31)
    make('roar',(0,.6,part('doorClose_2',.583)),(.096,.559,part('mnstr7',.482)),(.107,.497,part('ogre2',.364)),(.116,.49,air([118,591],1.15,2)),(.15,.48,body(51,.561)),space=.55,roll=4802)
    make('loss',(0,.99,body(86,.351)),(0,.51,part('armor-light',.536)),(.032,.499,part('chainmail2',.615)),(.018,.342,air([210,2532],.327,9)),space=.175)
    make('fall',(0,.774,part('dropLeather',.776)),(.013,1,part('chainmail1',.777)),(.029,.716,body(73,.385)),space=.233)
    make('note',(0,.81,part('coin2',1.22)),(.004,.4,chime(1320,.423)),space=.197)
    make('pick',(0,.44,part('handleCoins',1.1)),(0,.87,chime(660,1.04)),(.102,.698,chime(990,1.18)),(.204,.45,chime(1320,.813)),space=.392)
    make('click',(0,.743,part('metalClick',1.028)),(.011,.529,part('bookClose',1.14,.226)),space=.078)
    make('rise',(0,.876,part('sword-unsheathe2',.464)),(.011,.516,air([381,2791],.644,4)),(.027,.657,chime(330,1.28)),(.211,.44,chime(660,1.017)),space=.53)
    make('boom',(0,.821,part('doorClose_1',.439)),(0,1.247,body(67,.714)),(.016,.69,air([37,632],.919,7)),(.04,.54,air([211,4560],.335,12)),(.079,.41,part('metalPot1',.426)),space=.43)
    make('bell',(0,.49,part('metal-ringing',.33)),(.003,1.13,chime(196,4.63,True)),(.028,.42,chime(392.8,3.7,True)),(.006,.341,body(76,.512)),space=.62)
    make('gong',(0,.432,part('metalPot2',.356)),(0,1.17,chime(146.83,3.73)),(.022,.456,chime(219,2.294)),(.016,.641,body(77,.679)),space=.53)
    for j,i in enumerate(['00','03','05','09']):
        make('foot'+str(j),(0,1,part('footstep'+i,.847)),(.003,.289,part('cloth1',1.19,.164)),space=.169)
    # Distinct transients for the airborne, revolving and terminating beats.
    # Sidebands from real leather, iron, ceramic and paper carry the high end.
    make('rising',(0,.917,part('armor-light',1.15,.147)),(.003,.677,part('knifeSlice2',.714,.14)),
         (.008,.711,body(119,.182)),(.031,.84,part('swish-5',.569,.246)),
         (.066,.335,part('sword_clash.3',1.29,.268)),space=.13,roll=10542)
    make('glide',(0,.668,part('drawKnife3',.867,.176)),(.013,.691,part('knifeSlice',1.42,.143)),
         (.004,.811,body(143,.137)),(.011,.464,air([934,7320],.155,18)),
         (.008,.463,part('sword_clash.1',1.393,.225)),space=.186,roll=12400)
    make('iron',(0,.832,part('metal-small1',.634,.177)),(.003,.912,part('sword_clash.5',.791,.351)),
         (.006,.876,body(99,.264)),(.014,.644,part('cloth-heavy',.879,.142)),space=.19,roll=9610)
    make('plume',(0,.963,part('bookFlip1',.626,.189)),(.002,.72,part('knifeSlice2',.932,.17)),
         (.006,.71,air([133,5134],.177,20)),(.016,.691,body(105,.136)),
         (.027,.414,part('beads',1.734,.234)),space=.29,roll=11730)
    make('return',(0,1.211,part('chop',.934,.167)),(.004,.592,body(155,.247)),(.014,.764,part('sword_clash.10',.833,.344)),
         (.04,.377,part('swish-4',.678,.251)),(.055,.301,chime(792,.374)),space=.173,roll=12400)
    make('crush',(0,1.126,part('doorClose_3',.675,.251)),(.003,.872,part('chop',.576,.171)),
         (.001,1.116,body(71,.357,4.147)),(.034,.449,air([122,2315],.281,10)),
         (.076,.632,part('armor-light',.592,.257)),(.109,.459,part('chainmail1',.498,.311)),space=.253,roll=9822)
    make('finish',(0,1.05,part('sword_clash.6',.777,.224)),(.007,.756,part('drawKnife2',.945,.224)),
         (.002,.867,body(86,.272)),(.027,.67,part('chop',.683,.321)),(.068,.383,part('swish-6',.582,.278)),space=.177,roll=10868)
    make('fracture',(0,.688,part('bottle',1.453,.226)),(.003,.591,part('metal-small2',1.11,.269)),
         (.009,.927,air([728,8937],.291,12)),(.043,.547,part('beads',1.32,.31)),
         (.062,.506,part('chainmail2',1.52,.194)),(.004,.819,body(114,.144)),space=.309,roll=10980)
    make('tide',(0,.797,part('swish-12',.476,.447)),(.014,.375,chime(261.63,.831)),
         (.033,.928,part('swish-4',.51,.409)),(.039,.451,air([546,3328],.433,6)),space=.312)
    make('veil',(0,.616,part('sword-unsheathe4',.579,.46)),(.062,.375,chime(523.25,1.6)),
         (.157,.32,chime(783.99,1.4)),(.238,.26,chime(1046.5,1.35)),(.054,.416,part('swish-7',.48)),space=.418)
    make('oil',(0,.636,part('bottle',.937,.283)),(.054,.517,part('bubble2',.734,.389)),
         (.12,.445,chime(440,.997)),(.241,.246,chime(658.87,.764)),space=.279)
    make('ink',(0,.691,part('bookOpen',.817,.379)),(.147,.476,part('bookFlip3',.741,.361)),
         (.19,.3,chime(494,1.15)),(.442,.266,chime(739.86,1.37)),space=.275)
    make('latch',(0,.739,part('metalLatch',.801,.329)),(.047,.608,part('doorOpen_1',.759,.72)),
         (.029,.47,part('creak3',.526,.821)),(.262,.328,part('footstep06',.667,.299)),space=.251,roll=7179)
    # Gap between voices prevents adjacent transients from leaking into one-shot playback.
    data={}; chunks=[];offset=0
    for k,v in clips.items():
        pad=np.zeros(samples(.083))
        chunks.extend([pad,v]);offset+=len(pad)
        data[k]=[offset/SR,len(v)/SR]
        offset+=len(v)
    info=encode(out/'voices.mp3',np.concatenate(chunks),128)
    info.update(cuts=data,sources=origin)
    print('voices',len(clips),info['seconds'],info['peakDB'],flush=True)
    return info

sources=json.loads(Path(__file__).with_name('sources.json').read_text(encoding='utf-8'))
if __name__=='__main__':
    ap=argparse.ArgumentParser()
    ap.add_argument('source',type=Path)
    ap.add_argument('destination',type=Path)
    ap.add_argument('--fx-only',action='store_true')
    args=ap.parse_args()
    if not (args.source.is_absolute() and args.destination.is_absolute()):ap.error('Use absolute paths.')
    out=args.destination
    out.mkdir(parents=True,exist_ok=True)
    for name,row in sources.items():
        if not (args.source/name).is_file() or hashlib.sha256((args.source/name).read_bytes()).hexdigest()!=row['sha256']:
            raise ValueError('Different source '+name)
    log=out/'recordings.json'
    meta=json.loads(log.read_text(encoding='utf-8')) if args.fx_only else {}
    meta['voices']=effects(args.source,out)
    if not args.fx_only: meta['score']=concert(args.source,out)
    log.write_text(json.dumps(meta,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    code=out.parent.parent/'game'
    code.mkdir(parents=True,exist_ok=True)
    (code/'cues.js').write_text('// Generated by scripts/studio/score.py. Times are in seconds.\nexport const cuts = '+json.dumps({k:[round(t,6) for t in v] for k,v in meta['voices']['cuts'].items()},indent=1).replace('  [\n','  [')+';\nexport const music = '+json.dumps({k:v['seconds'] for k,v in meta['score'].items()})+';\n',encoding='utf-8')
