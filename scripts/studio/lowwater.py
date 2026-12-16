"""Embernight · Water and Ember. Original adaptive music, composed in quarter beats.
Run in the audio toolchain's Python. See README.md for offline build instructions.
The concert uses real, sample-aligned loops, never the wall clock of the game.
"""
from argparse import ArgumentParser
from hashlib import sha256
from pathlib import Path
from random import Random
import json
import inlet_score
import sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000
DRAFT = '水下第三声'
BEAST = '熄灯以前'
# 8 bars in D. The flattened second sounds like a warning until the final
# answer on A, then the harp brings back the unresolved D–A–Eb question.
# Each row gives bass, tenor, inner voice, and possible higher pitches.
WATER = [
    (26,45,53,62,65,69,74),(26,45,53,63,65,69,75),
    (34,41,50,62,65,69,74),(31,43,53,58,62,67,69),
    (27,46,55,62,63,70,74),(26,45,53,57,62,65,69),
    (31,50,58,62,65,67,70),(33,40,57,61,64,70,73),
]
FIRE = [
    (26,38,53,57,62,65,69),(26,38,51,58,63,67,70),
    (34,46,53,57,62,65,74),(33,45,52,55,61,64,69),
    (31,43,50,58,62,67,70),(27,39,51,55,62,67,74),
    (26,38,53,57,62,69,74),(33,45,52,58,61,64,73),
    (26,38,53,57,62,65,69),(29,41,53,60,65,69,72),
    (24,36,51,55,60,63,67),(31,43,50,58,62,65,70),
    (34,46,53,57,62,65,69),(27,39,55,58,63,67,70),
    (28,40,55,58,62,67,70),(33,45,52,57,61,64,69),
    (26,38,53,57,62,65,74),(27,39,55,58,63,67,75),
    (26,38,53,57,62,69,74),(33,45,57,61,64,69,76),
    (34,46,53,58,62,65,70),(31,43,50,58,62,67,74),
    (33,45,52,58,61,64,73),(33,45,55,57,61,64,69),
]


class Part:
    def __init__(self, name, bpm, bars, theme):
        self.name, self.bpm, self.bars, self.theme = name, bpm, bars, theme
        self.staves = []
        self.rng = Random(7619 + sum(map(ord,name)))

    def stave(self, instrument, level, pan=0, hall=.19, low=36, high=14700):
        track = dict(name=f'{self.name}-{len(self.staves):02}', sfz=instrument+'.sfz',
                     db=level, pan=pan, fx=dict(highpass_hz=low, lowpass_hz=high,
                     reverb=dict(room_size=.82,wet_level=hall,dry_level=.94,damping=.49,width=.956)),
                     notes=[])
        self.staves.append(track)

        def hit(t, key, length, strength, spread=.019):
            when = max(.002,t+self.rng.uniform(-spread,spread))
            v = min(.99,max(.18,strength+self.rng.uniform(-.038,.038)))
            assert when < self.bars*4 and length > 0
            track['notes'].append(dict(beat=round(when,5),note=key,duration_beats=length,velocity=round(v,3)))
        return hit

    def data(self):
        return dict(theme=self.theme, name=self.name, bpm=self.bpm, bars=self.bars, tracks=self.staves)


def canal():
    """Anchor. Bow pressure changes under each return of the 8-bar bass."""
    p=Part('canal',120,32,DRAFT)
    bass=p.stave('ContrabassSusNV',-28,.071,.209,38,2820)
    viol=p.stave('CelloEnsSusVib-Quiet',-27,.269,.219,67,5360)
    inside=p.stave('ViolaEnsSusVib-Quiet',-29,-.163,.217,128,6780)
    harp=p.stave('Harp',-28,.174,.263,87,8970)
    for i in range(32):
        b=i*4
        bar=i%8
        r,l,m,h,k,u,a=WATER[bar]
        part=i//8
        amp=[.51,.57,.48,.62][part]
        if not bar:
            bass(b+.49,r,7.32,amp)
            viol(b+1.29,l,6.51,amp-.05)
            inside(b+3.99,m,3.863,amp-.093)
            # Leave space for the three real copper taps of the opening.
            for offset,n in zip((.34,1.84,3.34),(50,45,51)):
                harp(b+offset,n,1.37,.537)
            continue
        if bar>1:
            bass(b,r,3.853,amp-.018)
            viol(b+.08,l if part!=2 else r+12,3.788,amp)
            if bar==7:
                inside(b+.09,57,1.78,.43)
                inside(b+2.07,61,1.81,.51)
            elif part!=2 or bar%2:
                inside(b+.059,m,3.848,amp-.071)
        if not bar==1 or part in (1,3):
            notes = [[r+12,l+12,h,k],[l,h,m+12,u],[m,k,l+12,h],[r+12,m,h,u]][part]
            for j,n in enumerate(notes):
                if part==2 and j==2:continue
                harp(b+([.08,.629,1.132,2.577] if bar%2==0 else [.13,1.551,2.282,3.531])[j],
                     n,1.727 if j<3 else 1.136,amp+.105-.077*j)
    return p


def lamplit():
    """On the other bank the question moves from glass to reeds to violin."""
    p=Part('lamplit',120,32,DRAFT)
    bell=p.stave('TubularBells',-34,-.24,.302,148,7820)
    glass=p.stave('Glockenspiel',-38.2,.231,.333,408,6920)
    reed=p.stave('ClarinetSus',-28,.098,.253,163,9160)
    lead=p.stave('ViolinEnsSusVib',-28,-.256,.242,189,9020)
    for base in (0,32,64,96):
        bell(base+.175,62 if base<64 else 69,1.983,.401)
        if base!=32:bell(base+12.14,62,1.857,.322)
        for j,key in enumerate([74,69,75] if base in (0,64) else [74,81,75]):
            glass(base+4.49+1.5*j,key,1.538,.433 if base!=64 else .325)
    main=[(10.13,69,1.79),(12.08,67,2.79),(15,65,.828),(16.09,62,2.835),
          (19.04,63,.853),(20.02,62,2.937),(23.08,64,.81),(24.08,65,1.341),
          (25.49,67,1.42),(27,69,.936),(28.05,70,1.649),(29.85,69,1.88)]
    call=[(1.84,62,2.092),(4,57,1.923),(6.33,63,1.492),(8.081,62,2.454),
          (11,65,.953),(12.058,67,3.762),(16.453,70,2.317),(19,67,.851),
          (20.073,69,3.862),(24.054,65,1.353),(25.57,62,.514),(26.35,58,.639),
          (27,55,.889),(28.3,57,3.456)]
    for base,phrase,voice,amp in [(0,main,lead,.392),(32,call,reed,.523),(64,main,reed,.395),(96,call,lead,.54)]:
        for i,(t,key,d) in enumerate(phrase):
            voice(base+t,key+(12 if base==96 and key<=62 else 0),d,amp+.074*(i%3==1))
    for i in (0,2,4,7,8,9,12,13,17,21,24,27,28,29):
        if i in (0,):continue
        glass(i*4+.134,WATER[i%8][6]+(12 if i>19 else 0),1.373,.358)
    return p


def saffron():
    # Alternate tune at the cook's table. D and Bb are unchanged but the
    # accents move to beats two and four. No low drum competes with crockery.
    p=Part('saffron',120,16,DRAFT)
    pluck=p.stave('CelloEnsPizz',-29,-.198,.157,84,7430)
    marimba=p.stave('Marimba',-33,.216,.236,136,6680)
    solo=p.stave('FluteSusNV',-28,-.077,.208,303,9740)
    for i in range(16):
        r,l,m,h,k,u,a=WATER[i%8]
        t=i*4
        pluck(t+1.031,r+12,.65,.56)
        pluck(t+3.04,m,.537,.51)
        for j,key in enumerate([k,h,m+12,u]):
            if (j+2*i)%5:marimba(t+[.006,.785,1.509,2.499][j],key,.744,.512-j*.041)
    for i,(t,key,d) in enumerate([(2.5,74,1.313),(4.16,75,1.783),(6.06,69,1.817),
        (8,70,3.412),(12.19,67,2.493),(15,65,.911),(16.09,67,2.786),(19.05,70,.694),
        (20,69,3.517),(24.35,65,1.53),(26,62,1.886),(28.1,64,3.636),
        (38.523,69,1.332),(40,74,3.775),(44.17,72,1.553),(46,70,1.871),(48.1,67,2.769),
        (51.091,65,.83),(52.076,62,3.756),(56.17,70,1.583),(58.085,67,1.693),
        (60.43,64,1.332),(62,61,1.643)]):
        solo(t,key,d,.516+.1*(i%4==0))
    return p


def running():
    p=Part('current',120,16,DRAFT)
    low=p.stave('CelloEnsSpic',-23,.211,.128,64,8580)
    mid=p.stave('ViolaEnsSpic',-25,-.172,.132,145)
    high=p.stave('ViolinEnsSpic',-26,-.349,.178,253)
    bow=p.stave('ViolinEnsSusVib',-25,.096,.205,172,9930)
    for i in range(16):
        r,l,m,h,k,u,a=WATER[i%8]
        t=i*4
        accent=(0,3,6) if i<8 else (0,2,5)
        figure = [r+12,l,r+12,m,r+12,l,m,l]
        for j,key in enumerate(figure):
            at=t+.5*j
            strong=j in accent
            low(at,key,.33 if strong else .241,.846 if strong else .549,.011)
            if strong:
                high(at+.026,a if j<5 else k,.356,.731)
                mid(at+.016,m,.33,.758)
            elif i%4!=3 or j<4:mid(at+.061,h if j%2 else l+12,.267,.513)
        if i in (0,2,3,5,7,9,10,12,13,14,15):
            bow(t+.091,[74,74,69,67,63,62,65,64,62,63,65,67,70,69,70,69][i],2.625,.61)
            bow(t+2.922,u,.839,.531)
    return p


def chain():
    p=Part('chain',120,16,DRAFT)
    tim=p.stave('Timpani',-23,-.054,.187,42,5190)
    drums=p.stave('GM-StylePerc',-23,.051,.126,33,8680)
    wood=p.stave('GM-StylePerc',-33,-.252,.183,275,9140)
    for i in range(16):
        r,l,*other=WATER[i%8]
        t=i*4
        for j,b in enumerate((0,1.5,3) if i<8 else (0,1,2.5)):
            tim(t+b,r+12 if j!=1 else l,.741,.812-j*.077,.013)
            if j!=1:drums(t+b,36,.454,.882 if j==0 else .721,.012)
            if i%4 in (1,2):wood(t+b+.239,77 if j%2 else 76,.294,.726-j*.088)
        if i%2:drums(t+1.021,40,.288,.584)
        if i%4==3:
            for j in range(4):drums(t+3+.25*j,40,.145,.521+.121*j)
        if i in (3,11,15):wood(t+2.447,68,.856,.396)
    return p
# The hound runs at 144 bpm. Same pitch family as the river, but its answer
# rises from A through Eb *before* landing on D. The last eight bars narrow
# the breaks between the calls. All three parts share one transport.
def fang():
    p=Part('fang',144,24,BEAST)
    bass=p.stave('ContrabassSusNV',-24,.072,.191,37,4230)
    mid=p.stave('CelloEnsSusVib',-25,.189,.182,83,7320)
    horn=p.stave('FHornSus',-27,-.109,.228,98,6470)
    choir=p.stave('ViolaEnsSusVib',-28,-.142,.241,165,8890)
    swells=p.stave('ViolinEnsTrem',-29,-.294,.312,276,7410)
    for i,(r,l,m,h,k,u,a) in enumerate(FIRE):
        t=i*4
        vel=.61+.073*(i//8)
        bass(t,r,3.798,vel)
        mid(t+.016,l if i%4!=3 else m,2.577,vel)
        mid(t+2.72,l+7 if i%4!=3 else 49,1.032,vel-.075)
        if i in (0,1,5,10,11,12,14,18,20,21,22,23):
            choir(t+.151,m,3.332,vel-.125)
        if i in (1,5,7,10,14,15,19,21,22):
            swells(t+.24,k,3.14,.446+.055*(i//8))
        if i%8 in (0,5):
            horn(t+.032,l,1.377,vel)
            horn(t+1.552,h,2.189,vel+.13)
        elif i%8 in (1,6):
            horn(t+.027,k,2.533,vel+.019)
            horn(t+2.845,m,1.016,vel-.048)
        elif i%8 in (2,7):horn(t+.07,m,3.651,vel)
    return p


def claws():
    p=Part('claws',144,24,BEAST)
    bass=p.stave('ContrabassSpic',-24,.03,.157,38,6640)
    short=p.stave('CelloEnsSpic',-23,.189,.142,78,8490)
    bow=p.stave('ViolaEnsSpic',-25,-.146,.179,156,11610)
    brass=p.stave('TromboneStac',-28,-.19,.283,90,7400)
    tim=p.stave('Timpani',-24,.09,.181,40,6190)
    floor=p.stave('GM-StylePerc',-24,0,.154,33,7090)
    rattle=p.stave('GM-StylePerc',-32,.29,.218,251,9310)
    for i,(r,l,m,h,k,u,a) in enumerate(FIRE):
        t=i*4
        accent=[(0,3,6),(0,2,5),(0,2,4,7),(0,3,5)][(i//2)%4]
        for j,n in enumerate([l,m,l,l,m,l+7,h,l+7]):
            at=t+j*.5
            if i%4==3 and j==7:continue
            strong=j in accent
            short(at,n,.328 if strong else .197,.865 if strong else .539,.01)
            if strong:
                bass(at+.013,r,.449,.823,.007)
                bow(at+.027,h if j else m,.456,.823,.011)
                tim(at+.017,r+12 if j!=accent[1] else l+7,.672,.898-.022*j,.011)
                if j==0 or (j==accent[2] and i%3):floor(at,36,.446,.91 if j==0 else .754,.007)
                if (j==0 and i%4==0) or i in (3,7,15,23):brass(at+.024,l,.467,.69)
            elif i%2:bow(at+.053,h,.27,.551)
        if i%4 in (1,3):
            for j,at in enumerate([1,2.751,3.733]):
                floor(t+at,40,.161,.62-j*.086)
        if i in (2,6,10,16,21):rattle(t+2.382,68,.435,.528)
        if i in (0,8,16):rattle(t+.117,47,.912,.451)
        if i in (7,15,23):
            for j in range(5):floor(t+2.75+j*.25,40,.186,.461+j*.109)
    return p


def hollow():
    p=Part('hollow',144,24,BEAST)
    scrapes=p.stave('ViolinEnsSpic',-25,-.346,.213,220,10720)
    flight=p.stave('ViolinEnsSusVib',-24,-.14,.237,232,9640)
    alto=p.stave('ViolaEnsSpic',-25,.194,.216,159,8820)
    cello=p.stave('CelloEnsTrem',-27,.303,.211,84,8860)
    gong=p.stave('GM-StylePerc',-32,-.078,.243,99,6270)
    # A climbing answer over displaced triplets. One bar in four is left
    # mostly to the lower strings for a breath, including the return seam.
    melody=[69,75,74,73,70,67,69,73,74,77,75,74,69,70,74,76,77,79,81,82,81,79,76,73]
    for i,(r,l,m,h,k,u,a) in enumerate(FIRE):
        t=i*4
        if i%4!=3:
            for j,n in enumerate((m,h,k,u,k,h,m,h,k,u,a,u)):
                at=t+j/3
                pitch=n+12 if n<60 else n
                scrapes(at,pitch,.24,.77 if j%3==0 else .535,.009)
                if j%3==2:alto(at,m if j<6 else h,.271,.734)
        if i%4!=2:cello(t+.21,l,3.336,.637)
        lead=melody[i]
        if i%4<2:
            flight(t+.083,lead,2.431,.779)
            flight(t+2.698,lead-1 if lead in (70,74,75) else u,1.155,.643)
        elif i%4==2:
            for j,n in enumerate((lead,k+12,u,a)):
                flight(t+(0,1.53,2.379,3.068)[j],n,(1.493,.728,.617,.79)[j],.664+.051*j)
        else:flight(t+.07,lead,2.872,.798)
        if i in (0,16):gong(t+.131,46,1.744,.66)
        if i in (5,10,21):gong(t+.011,51,.879,.539)
        if i in (7,15,23):gong(t+2.128,39,1.676,.578)
    return p


PARTS = dict(canal=canal,lamplit=lamplit,current=running,chain=chain,saffron=saffron,
             fang=fang,claws=claws,hollow=hollow, **inlet_score.scores(Part))
# The targets describe each isolated stem, leaving summation headroom.
TARGET = dict(canal=-23,lamplit=-26,current=-22,chain=-24,saffron=-25,fang=-22,claws=-21,hollow=-22, **inlet_score.LEVELS)


def db(v):
    return 20*np.log10(max(float(v),1e-9))


def peak_db(a):
    return db(np.abs(a).max())


def rms_db(a):
    return db(np.sqrt(np.mean(a*a,dtype=np.float64)))


def level(a, target, ceiling):
    gain = min(target-rms_db(a),ceiling-peak_db(a))
    return a*np.float32(10**(gain/20))


def render(part, folder, sfz, verify=False):
    frames = round(60*part.bars*4*SR/part.bpm)
    mix = np.zeros((2,frames),np.float32)
    for stave in part.staves:
        cache=folder/(stave['name']+'.npy')
        sign=folder/(stave['name']+'.sha')
        fingerprint=sha256(json.dumps([part.bpm,frames,stave],sort_keys=True).encode('utf-8')).hexdigest()
        custom=stave['sfz']=='Wire.sfz'
        if not custom and not verify and cache.exists() and sign.exists() and sign.read_text(encoding='utf-8')==fingerprint:
            stem=np.load(cache,allow_pickle=False)
        else:
            local=folder/'VSCO-2-CE'/stave['sfz']
            voice={**stave,'sfz':str(local)} if local.is_file() else stave
            raw=(inlet_score.wire(stave,part.bpm,SR) if custom else
                 sfz.render_track(voice,part.bpm,4.65,folder))
            if peak_db(raw)<-70:raise RuntimeError(stave['name']+' silent SFZ')
            # Fold real decay through the seam. A chord is allowed to carry
            # across beat zero, but the new attack itself must never repeat.
            raw[:,-6600:]*=np.linspace(1,0,6600,dtype=np.float32)
            raw[:,:58]*=np.linspace(0,1,58,dtype=np.float32)
            stem=np.zeros_like(mix)
            for i in range(0,raw.shape[1],frames):
                seq=raw[:,i:i+frames]
                stem[:,:seq.shape[1]]+=seq
            stem=sfz.place(stem,0,stave['pan']).astype(np.float32)
            stem=level(stem,stave['db'],-8.52)
            if not custom:
                np.save(cache,stem,allow_pickle=False)
                sign.write_text(fingerprint,encoding='utf-8')
        if getattr(part,'room_send',False):
            from room_sound import reinforce
            stem=reinforce(part.name,stave['sfz'],stem)
        mix+=stem
    # Soft peaks before lossy encoding, with over 3 dB of headroom on any
    # exposed stem. Preserve the quieter space between bow changes.
    normal=level(mix,TARGET[part.name],-3.1)
    return (.947*np.tanh(normal/.947)).T.copy()


def encode(file,data,compression=.52):
    with sf.SoundFile(file,'w',samplerate=SR,channels=1 if data.ndim==1 else data.shape[1],
                      subtype='MPEG_LAYER_III', bitrate_mode='VARIABLE',compression_level=compression) as stream:
        for pos in range(0,len(data),4096):stream.write(data[pos:pos+4096])
    dec,sr=sf.read(file,dtype='float32',always_2d=True)
    if sr!=SR or len(dec)!=len(data) or peak_db(dec)>-.89:
        raise ValueError((file,sr,len(dec),len(data),peak_db(dec)))
    return dict(seconds=round(len(dec)/SR,6),frames=len(dec),channels=dec.shape[1],
                rmsDB=round(rms_db(dec),2),peakDB=round(peak_db(dec),2),
                bytes=file.stat().st_size,sha256=sha256(file.read_bytes()).hexdigest())
# Original files are required only for the studio command, never at runtime.
INPUTS = {
    'clink1_0.wav':'0d439cd2b1f36f501b94c39661e39f91d160affe25c79f77dff7a2cd0ed7eadd',
    'thud2.wav':'5fb5c1b37a95cb6716d0bb529a0b9fe1ae9f3e2228b8f30c5c3dcbb1b570a3af',
    'bong1.wav':'a6558d186f2843aefa212d567963b0ad79a6f78614bcf650f519620fc1549a6d',
    'VistulaShort_0.mp3':'8c24607e41edd6f018ec3582a07e5a8dbc57347276339cb68440951a0fb4cfb1',
}


def foley(folder,out):
    def read(name,at=0,duration=None):
        file=folder/name
        if sha256(file.read_bytes()).hexdigest()!=INPUTS[name]:raise ValueError(name)
        with sf.SoundFile(file) as source:
            rate=source.samplerate
            source.seek(round(at*rate))
            x=source.read(round(duration*rate) if duration else -1,dtype='float32')
        return resample_poly(x,SR,rate,axis=0)

    def band(x,lo,hi):
        return sosfilt(butter(2,[lo,hi],btype='band',fs=SR,output='sos'),x,axis=0).astype(np.float32)

    # Bright, close water goes on an independent ambience bus. A short
    # isolated splash of the same river lives in the gameplay cue bank.
    river=band(read('VistulaShort_0.mp3',62,26),78,9500)
    seam=np.linspace(0,np.pi/2,2*SR,dtype=np.float32)[:,None]
    river[:2*SR]=river[:2*SR]*np.sin(seam)+river[24*SR:26*SR]*np.cos(seam)
    river=level(river[:24*SR],-21,-3)
    sheet=encode(out/'estuary.mp3',river,.561)
    clink=read('clink1_0.wav',.028)
    thump=read('thud2.wav',.028)
    bell=read('bong1.wav',.022)
    mono=river.mean(axis=1)
    high=band(mono,351,5178)
    twice=resample_poly(bell,4,3)
    hinge=band(np.concatenate([clink,np.zeros(2400),thump]),122,7400)
    rush=high[SR*11:SR*13].copy()
    rush*=np.concatenate([np.linspace(.14,1,40060),np.linspace(1,0,len(rush)-40060)])
    # Tail overlap at the end of a cue is part of that sound, never part
    # of the following one. Each event can be pitched and panned separately.
    def vault(clip,wet):
        # First reflections from stone and brass, no reverb on warning attacks.
        damp=band(clip,133,3127)
        out=np.pad(clip,(0,round(SR*.323)))
        for seconds,amount in ((.061,.48),(.093,-.32),(.138,.215),(.217,-.13),(.31,.089)):
            at=round(SR*seconds)
            out[at:at+len(damp)]+=wet*amount*damp
        return out

    blocks=[]
    cursor=0
    clips={}
    for key,v,target,tail in [
        ('crock',vault(clink,.52),-20,.171),('pad',vault(thump,.763),-18,.239),('pipe',vault(band(bell,180,6760),.71),-20,.515),
        ('hatch',vault(hinge,.613),-19,.219),('swell',rush,-21,.328),
        ('breach',high[4*SR:5*SR],-22,.498),('keel',twice,-21,.639),
    ]:
        v=level(v,target,-2.903)
        v[:70]*=np.linspace(0,1,70)
        n=round(SR*tail)
        v[-n:]*=np.linspace(1,0,n)
        blocks.append(np.zeros(4320,np.float32))
        cursor+=4320
        clips[key]=[round(cursor/SR,6),round(len(v)/SR,6)]
        blocks.append(v)
        cursor+=len(v)
    blocks.append(np.zeros(4320,np.float32))
    cues=encode(out/'ironwork.mp3',np.concatenate(blocks),.473)
    cues['cuts']=clips
    return sheet,cues


def main():
    parser=ArgumentParser()
    for k in ('studio','input','work','out'):
        parser.add_argument('--'+k,type=Path,required=True)
    parser.add_argument('--fresh',action='store_true')
    parser.add_argument('--only',nargs='+',choices=list(PARTS))
    args=parser.parse_args()
    if not all(x.is_absolute() for x in (args.studio,args.input,args.work,args.out)):
        parser.error('Pass absolute paths to the renderer.')
    args.work.mkdir(exist_ok=True,parents=True)
    args.out.mkdir(exist_ok=True,parents=True)
    sys.path.insert(0,str(args.studio))
    import render_sfz as sfz
    log=dict(sampleRate=SR,themes=[DRAFT,BEAST,*inlet_score.THEMES],sources=INPUTS,parts={})
    log['ambience'],log['fx']=foley(args.input,args.out)
    for name in (args.only or PARTS):
        part=PARTS[name]()
        notes=sum(len(t['notes']) for t in part.staves)
        score=json.dumps(part.data(),indent=2,ensure_ascii=False)
        (args.work/(name+'.score.json')).write_text(score,encoding='utf-8')
        music=render(part,args.work,sfz,args.fresh)
        meta=encode(args.out/(name+'.mp3'),music)
        meta.update(theme=part.theme, bpm=part.bpm, bars=part.bars, notes=notes, tracks=len(part.staves))
        log['parts'][name]=meta
        print(name,meta['seconds'],meta['rmsDB'],meta['peakDB'],meta['bytes'],notes,flush=True)
    if not args.only:
        (args.out/'ledger.json').write_text(json.dumps(log,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
        js='// Derived from the delivered MP3 files by scripts/studio/lowwater.py.\n'
        js+='export const cycles = '+json.dumps({k:v['seconds'] for k,v in log['parts'].items()})+';\n'
        js+='export const paces = '+json.dumps({k:v['bpm'] for k,v in log['parts'].items()})+';\n'
        js+='export const estuary = '+str(log['ambience']['seconds'])+';\n'
        js+='export const ironwork = '+json.dumps(log['fx']['cuts'],indent=2)+';\n'
        (args.work/'soundbank.js').write_text(js,encoding='utf-8')


if __name__=='__main__':
    main()
