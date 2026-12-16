"""六桥夜航. Single-take suite of the project's eight acoustic cues and a written coda.
Audition export only. No speech, game footage, borrowed tune or sample-bank assets.
The water and the small bell are the same licensed sources as in the game.
"""
import argparse,json,sys
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import butter,sosfilt,fftconvolve
import lowwater as L
from chamber import sql
from river_scores import tune,series
R=L.SR
def frames(seconds):return round(R*seconds)
def ramp(signal,a,b,fadeout=False):
    sl=slice(frames(a),frames(b))
    env=np.sin(np.linspace(0,np.pi/2,len(signal[sl]),dtype=np.float32))**2
    if fadeout:env=1-env
    signal[sl]*=env[:,None]
def timed(a,keys):
    # Smooth cubic phrase crescendi, no pumping or sudden changes at the beat.
    n=frames(a)
    x=np.linspace(0,1,n,dtype=np.float32)
    return np.interp(x,[k[0] for k in keys],[k[1] for k in keys]).astype(np.float32)
def coda(folder,sfz):
    # Bar 92 of the final loop is the dominant. Here it needn't turn back:
    # the unanswered D comes back an octave lower, then major, then a bare fifth.
    c=L.Part('seventh',90,7,'天光')
    breath=c.stave('OboeSusVib',-26.9,-.117,.276,137,6110)
    group=c.stave('ViolinEnsSusVib',-27.6,.237,.272,159,6596)
    viola=c.stave('ViolaEnsSusVib-Quiet',-30.4,-.222,.273,139,5143)
    root=c.stave('CelloEnsSusVib',-25.1,.118,.26,71,3687)
    bass=c.stave('ContrabassSusNV',-26.9,.015,.279,40,2838)
    horn=c.stave('FHornSus',-27.3,-.163,.314,63,3690)
    wave=c.stave('Harp',-27.1,.24,.303,102,7671)
    metal=c.stave('TubularBells',-30.2,.19,.418,142,6650)
    memory=c.stave('UprightPiano',-24.8,-.168,.316,110,5734)
    first=c.stave('Timpani',-29,.062,.243,37,2997)
    first(.014,38,2.77,.762)
    tune(breath,.041,[(74,2.38),(69,.778),(66,1.632),(67,.737),(69,1.754),(71,.775),
       (69,1.733),(64,.951),(66,1.617),(64,.808),(62,3.466)],.538)
    for i,(r,l,n,p,t) in enumerate([
      (26,38,54,69,74),(23,35,54,66,74),(31,43,55,71,76),
      (33,45,52,69,73),(26,38,54,69,74)]):
        z=i*4
        bass(z+.028,r,5.063 if i==4 else 3.95,.61-i*.038)
        root(z+.043,l,5.116 if i==4 else 3.832,.73-i*.051)
        group(z+.13,t,4.715 if i==4 else 3.617,.657-i*.048)
        horn(z+.021,n,4.194 if i==4 else 3.632,.613-i*.058)
        viola(z+.053,p,4.712 if i==4 else 3.748,.69-i*.053)
        if i==4:
            series(wave,z,[l,n,p,t,t+7,t+12],.186,.53,.032,7.281)
        else:series(wave,z+.016,[l,n,p,t,n+12,p,l+12],.459,.612,.034,3.243)
    for z,n,d in [(.011,62,2.64),(4.669,69,2.12),(16.173,62,4.185)]:metal(z,n,d,.561 if z<5 else .469)
    for z,n in [(6.903,62),(7.591,69),(8.686,76),(11.922,64),(12.515,69),(13.49,73),(15.178,64),
                (16.057,50),(16.679,62),(17.544,69),(18.812,74),(20.987,69),(22.445,62)]:memory(z,n,2.073,.553 if z<16 else .451 if z<19 else .337)
    for stave in c.staves:sql(stave)
    (folder/'seventh.score.json').write_text(json.dumps(c.data(),ensure_ascii=False,indent=2),encoding='utf8')
    L.TARGET[c.name]=-20.46
    out=L.render(c,folder,sfz)
    ramp(out,0,.023)
    ramp(out,14.83,len(out)/R,True)
    return out
def read(path):
    data,rate=sf.read(path,dtype='float32',always_2d=True)
    if rate!=R: raise ValueError('unexpected rate '+str(path))
    return data
# name, bank curve, oar curve, flood curve, scene trim
scripts=[
 ('ford',[(0,.95),(.42,1),(.58,.682),(.91,.815),(1,.888)],[(0,0),(.216,.044),(.248,.923),(.755,.936),(.99,.455)],[(0,0),(.451,0),(.497,.837),(.81,.954),(.964,.146),(1,.031)],1.02),
 ('wash',[(0,1),(.353,.954),(.667,.692),(.906,.871),(1,.927)],[(0,.013),(.199,.077),(.246,.94),(.753,.91),(.86,.16),(1,.034)],[(0,0),(.367,.088),(.452,.992),(.721,.98),(.871,.162),(.98,.072)],1.035),
 ('veil',[(0,1),(.381,.878),(.716,.683),(.913,.795),(1,.84)],[(0,.117),(.123,.936),(.392,.641),(.443,.147),(.491,.976),(.898,.935),(1,.23)],[(0,.029),(.357,.158),(.496,.936),(.887,.958),(.978,.046)],1),
 ('clay',[(0,.83),(.207,.975),(.431,.727),(.865,.714),(1,.625)],[(0,.78),(.381,.91),(.419,.22),(.469,.978),(.863,.939),(.955,.61),(1,.06)],[(0,.033),(.248,.995),(.372,.079),(.477,.026),(.496,.981),(.891,.973),(.978,.08)],.981),
 ('rope',[(0,1),(.27,1),(.7,.743),(.924,1),(1,1)],[(0,.005),(.31,.042),(.36,.675),(.663,.92),(.753,.88),(.863,.026)],[(0,0),(.441,0),(.547,.83),(.74,.94),(.933,.02)],1.02),
 ('cog',[(0,.97),(.313,.783),(.511,.817),(.862,.695),(1,.584)],[(0,.42),(.07,.933),(.416,.93),(.48,.04),(.518,.979),(.961,.942),(1,.119)],[(0,.07),(.232,.86),(.329,.908),(.414,.15),(.519,.915),(.837,.979),(.978,.159)],.971),
 ('sky',[(0,.965),(.276,.97),(.687,.767),(.91,.943),(1,.94)],[(0,.078),(.2,.17),(.248,.865),(.671,.94),(.752,.21),(.942,.11),(1,.038)],[(0,.08),(.321,.16),(.478,.916),(.711,.989),(.784,.931),(.902,.107)],1.011),
 ('vow',[(0,1),(.164,.921),(.359,.71),(.581,.943),(.723,.68),(1,.835)],[(0,.151),(.096,.643),(.168,.986),(.486,.961),(.633,.079),(.686,.957),(.985,.934),(1,.65)],[(0,.031),(.306,.032),(.362,.96),(.543,.977),(.631,0),(.684,.037),(.696,1),(.98,1),(1,.851)],1.024)
]
def bridge(pcm,seconds):
    # Re-excite a small, diffuse room with the last bow stroke rather than
    # copying attacks from the next pass of the loop. Stereo reflections are
    # different, but stay phase-neutral in the centre when collapsed to mono.
    rng=np.random.default_rng(847+len(pcm))
    t=np.arange(frames(seconds),dtype=np.float32)/R
    env=np.exp(-4.1*t/seconds)*np.minimum(1,np.maximum(0,(t-.019)*41))
    h=rng.normal(0,1,(len(t),2)).astype(np.float32)*env[:,None]
    h/=np.sqrt(np.sum(h*h,axis=0))
    prev=pcm[-frames(1.56):].copy();ramp(prev,0,.61)
    y=fftconvolve(prev,h,axes=0)
    y=sosfilt(butter(2,[143,3270],fs=R,btype='band',output='sos'),y,axis=0).astype(np.float32)
    y*=min(.611,float(.47*np.sqrt(np.mean(prev[-frames(.544):]**2)/max(1e-8,np.mean(y[frames(1.35):frames(1.73)]**2)))))
    return y
def main():
    u=argparse.ArgumentParser()
    for name in ['studio','work','audio','out']:u.add_argument('--'+name,type=Path,required=True)
    args=u.parse_args()
    sys.path.insert(0,str(args.studio));import render_sfz
    if not 'CC0 1.0 Universal' in (args.studio/'VSCO-2-CE/LICENSE').read_text(encoding='utf8'):raise ValueError('source license')
    manifest=json.loads((args.audio/'ledger.json').read_text(encoding='utf8'))
    stores=[]
    daybreak=coda(args.work,render_sfz)
    s=0
    for key,bank,oars,flood,gain in scripts:
        info=manifest['parts'][key+'Bank']
        length=info['seconds']
        mix=np.zeros((frames(length),2),dtype=np.float32)
        for name,line in [('Bank',bank),('Oars',oars),('Flood',flood)]:
            val=read(args.audio/(key+name+'.mp3'))
            mix+=val*timed(length,line)[:,None]*np.float32(gain)
        # Work on the isolated exports, never change the in-game loops.
        ramp(mix,0,.11 if key=='ford' else .036)
        ramp(mix,length-(.067 if key=='vow' else .191),length,True)
        stores.append((info['theme'],s,mix));s+=length
    stores.append(('天光',s,daybreak));s+=len(daybreak)/R
    x=np.zeros((frames(s),2),dtype=np.float32)
    bar=[]
    for title,t,pcm in stores:
        print(title,t,len(pcm)/R,flush=True)
        x[frames(t):frames(t)+len(pcm)]+=pcm
        if title!='天光':
            verb=bridge(pcm,2.21 if title in ['青火煮瓷','一灯引万舟','雪地里的红绳'] else 1.72)
            first=frames(t)+len(pcm)-frames(1.56)
            x[first:first+len(verb)]+=verb
        bar.append(dict(title=title,at=t,duration=round(len(pcm)/R,5)))
    # A short room over the entire performance allows a bell to ring across a scene.
    # Send only a bandlimited signal; bass and attack transients stay articulate.
    bus=sosfilt(butter(2,[224,3842],fs=R,btype='band',output='sos'),x,axis=0).astype(np.float32)
    for d,g,w in [(0.071,.072,0),(.871,.039,1),(.163,.058,1),(.417,.041,0),(.576,.038,1),(.964,.018,0),(1.391,.013,1)]:
        n=frames(d);x[n:]+=bus[:-n,::-1 if w else 1]*np.float32(g)
    x=L.level(x,-18.54,-.69)
    x=np.tanh(x/.917)*.917
    ramp(x,s-.264,s,True)
    output=L.encode(args.out,x,.715)
    output['tracks']=bar
    output['coda']=L.encode(args.work/'daybreak.mp3',daybreak,.629)
    args.out.with_suffix('.json').write_text(json.dumps(output,ensure_ascii=False,indent=2),encoding='utf8')
    print(output['seconds'],output['peakDB'],output['rmsDB'],output['sha256'])
if __name__=='__main__':main()
