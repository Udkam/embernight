"""Three playable neighbourhoods. Notes run in quarter beats from beat zero.
Each district has one continuous transport. Its second and third parts can
enter at any beat, including halfway through a held chord.
"""
from functools import partial

PORT = '百舟过顶'
EAST = '穿针雨'
WEST = '影在水先'
THEMES = [PORT, EAST, WEST]

# A falling fourth, then the off-balance second swing of a loading crane.
# C minor with the Db of the harbour bell. Columns: bass, fifth, third,
# lead, answer. The last four bars revoice the first call over an open G.
LOAD = [
    (36,43,51,60,55), (36,43,51,61,60), (32,39,48,63,60), (31,38,47,62,59),
    (36,43,51,67,63), (34,41,50,65,62), (29,36,44,60,56), (31,38,47,62,59),
    (32,39,48,63,60), (34,41,50,65,62), (36,43,51,67,63), (36,43,51,72,67),
    (29,36,44,68,65), (25,44,53,65,61), (31,38,48,63,60), (31,38,47,62,59),
]


def harbor(part):
    p = part('harbor',128,16,PORT)
    drone = p.stave('ContrabassSusNV',-28,.06,.263,39,3110)
    voice = p.stave('FHornSus',-26,-.14,.267,127,5260)
    port = p.stave('CelloEnsSusVib-Quiet',-28,.22,.273,82,5830)
    weight = p.stave('TubularBells',-35,-.28,.324,213,5510)
    rope = p.stave('Harp',-29,.29,.17,104,6870)
    for i,(root,low,mid,call,answer) in enumerate(LOAD):
        t = i*4
        drone(t,root,3.81,.52+.04*(i//4))
        port(t+.062,low,3.394,.566)
        if i%4!=1:
            port(t+1.53,mid,2.26,.416)
        for j,n in enumerate((low,mid,call)):
            if i%4!=3 or j!=2:
                rope(t+(0,1.5,2.5)[j],n,.924,.603-.062*j)
        if i in (0,3,7,8,13,15):
            weight(t+.089,call if call<66 else answer,1.971,.39)
        if i in (0,2,4,8,10,12,14):
            voice(t+.183,call,1.992,.564+.062*(i>=8))
            voice(t+2.485,answer,2.701 if i<14 else 1.163,.578)
        elif i in (7,11,15):
            voice(t+1.478,call,1.125,.637)
            voice(t+2.801,answer,1.06,.524)
    return p


def capstan(part):
    p = part('capstan',128,16,PORT)
    keel = p.stave('ContrabassSpic',-24,.05,.118,44,4980)
    engine = p.stave('CelloEnsSpic',-23,.198,.142,89,7210)
    stops = p.stave('TromboneStac',-27,-.23,.236,92,6890)
    skin = p.stave('Timpani',-23,.105,.167,43,6180)
    kick = p.stave('GM-StylePerc',-25,0,.119,39,6580)
    wood = p.stave('GM-StylePerc',-32,-.211,.19,197,8810)
    for i,(root,low,mid,call,answer) in enumerate(LOAD):
        t = 4*i
        accents = [(0,3,5),(0,3,6),(0,2,5),(0,3,5,7)][i%4]
        for j,n in enumerate([root+12,low,root+12,mid,low,answer,mid,low]):
            if i%4==3 and j==6:
                continue
            a = t+j*.5
            if j in accents:
                keel(a,root,.49,.871,.008)
                engine(a+.018,n,.426,.84,.011)
                skin(a+.017,low if j else root+12,.552,.83-.047*(j%3),.009)
                if j==0 or (j>=5 and i%2):
                    kick(a,36,.39,.919 if j==0 else .749,.003)
                if j==0 or i%4==3:
                    stops(a+.039,root if root>=34 else low,.618,.622)
            elif j in (2,7) or i>=8:
                engine(a+.033,low,.201,.514)
        for j in (1.258,2.233,3.792):
            if i%2 or j<3:
                wood(t+j,76 if j<2 else 77,.151,.49)
        if i in (3,7,11,15):
            kick(t+2.04,40,.21,.6)
            kick(t+3.261,40,.24,.752)
    return p


def ballast(part):
    p = part('ballast',128,16,PORT)
    high = p.stave('ViolinEnsTrem',-27,-.287,.236,255,7740)
    blade = p.stave('ViolaEnsSpic',-25,.146,.161,165,8550)
    alarm = p.stave('FHornSus',-27,.254,.28,146,6540)
    rim = p.stave('GM-StylePerc',-27,-.132,.152,82,9360)
    for i,(root,low,mid,call,answer) in enumerate(LOAD):
        t = 4*i
        if i%4!=2:
            high(t+.043,answer+12,2.17,.564)
            high(t+2.491,call+12,1.427,.617)
        if i in (1,3,5,6,9,10,13,15):
            alarm(t+.109,mid+12,1.18,.687)
            alarm(t+1.501,call,2.217,.74)
        for j,n in enumerate([call,mid,answer,call,answer,mid,low+12,mid]):
            if i%4!=3 or j<5:
                blade(t+.5*j+.022,n,.346 if j in (0,3,5) else .222,.75 if j%3==0 else .588,.009)
        for j,k in enumerate((0,1.5,2,3.25) if i%4!=3 else (0,1,2,2.5,3,3.25,3.5,3.75)):
            rim(t+k,47 if not j else 40,.184,.842 if not j else .479+.042*j,.009)
        if i in (0,8,14):
            rim(t+.003,49,1.54,.521)
    return p

# Interlocking timbres. The first run of eight bars sends the high notes
# across the stereo field. At the return the second hand steals the tune.
# E minor, Cmaj7, A9 and B7. The paired notes are alternates, not chords.
RAIN = [
    (28,47,55,64,71,78),(28,47,55,67,71,76),
    (24,43,52,64,71,79),(31,50,59,62,71,78),
    (33,52,55,64,69,76),(33,52,57,67,72,76),
    (35,54,57,66,71,81),(35,54,57,63,71,78),
    (28,47,55,64,71,79),(31,50,59,67,74,78),
    (24,43,52,64,72,79),(26,45,54,62,69,78),
    (33,52,55,64,72,76),(28,47,55,67,71,78),
    (35,54,57,64,71,78),(35,54,57,63,71,75),
]


def shuttle(part):
    p = part('shuttle',160,16,EAST)
    body = p.stave('ViolaEnsSusVib-Quiet',-30,-.028,.289,136,6220)
    electric = p.stave('Wire',-27.6)
    line = p.stave('CelloEnsPizz',-26,.112,.121,63,6290)
    left = p.stave('Marimba',-28,-.42,.173,153,7650)
    right = p.stave('Harp',-27,.39,.23,233,9870)
    drops = p.stave('Glockenspiel',-40.2,.189,.246,508,8670)
    for i,(root,fifth,mid,first,second,top) in enumerate(RAIN):
        t = i*4
        body(t+.037,mid,3.81,.538)
        electric(t,root+12,1.03,.72,.003)
        electric(t+1.487,fifth,.669,.621,.006)
        if i%4!=3:
            electric(t+2.984,mid,.486,.58,.005)
        line(t,root+12,.754,.697)
        line(t+1.487,fifth,.662,.511)
        if i%4 not in (1,3):
            line(t+3.005,root+12,.616,.69)
        hand = (left,right) if i<8 else (right,left)
        for j,n in enumerate([first,second,top,first,mid+12,second,top,second]):
            if (j==5 and i%2) or (i in (3,7,15) and j>3) or (i<4 and j in (1,4)):
                continue
            hand[j%2](t+.5*j+.011,n,.631,.693 if j in (0,3,6) else .417,.007)
        if i in (0,2,4,6,9,12,14,15):
            drops(t+.081,top,.991,.41)
            drops(t+2.974,second,1.261,.36)
    return p


def lattice(part):
    p = part('lattice',160,16,EAST)
    live = p.stave('Wire',-26.8)
    thump = p.stave('ContrabassSpic',-23,.026,.119,36,4840)
    bow = p.stave('ViolaEnsSpic',-24,-.176,.117,128,9720)
    needle = p.stave('ViolinEnsSpic',-26,.217,.152,255,9150)
    wheel = p.stave('GM-StylePerc',-24,-.018,.103,43,9300)
    metal = p.stave('GM-StylePerc',-33,.233,.177,312,11070)
    for i,(root,fifth,mid,first,second,top) in enumerate(RAIN):
        t = i*4
        pulse = (0,3,6) if i%4<3 else (0,3,5,7)
        for j,n in enumerate([first,mid,fifth+12,first,mid,second,first,mid]):
            accent = j in pulse
            a = t+.5*j
            bow(a+.013,n,.355 if accent else .184,.781 if accent else .534,.006)
            if accent:
                thump(a,root,.461,.871,.006)
                if j!=3 or i%2:
                    wheel(a,36,.423,.884 if j==0 else .703,.002)
                needle(a+.021,second if j!=3 else top,.381,.693)
            elif j in (1,4) or i>7:
                metal(a+.034,42,.112,.426 if i%2 else .521)
            if i in (2,3,6,10,11,14) and j in (2,5):
                needle(a+.267,first,.195,.482,.007)
        live(t+.225,root,.641,.81,.006)
        live(t+2.212,root,.356,.64,.006)
        if i%2:
            live(t+3.467,root+12,.39,.542,.006)
        wheel(t+2.022,40,.286,.758)
        if i%4==3:
            for j in range(3):
                wheel(t+3.24+j*.25,40,.161,.422+.127*j,.007)
    return p


def filament(part):
    p = part('filament',160,16,EAST)
    strand = p.stave('ViolinEnsSusVib',-25,-.174,.257,172,9590)
    pull = p.stave('CelloEnsTrem',-25,.177,.217,74,6730)
    foley = p.stave('GM-StylePerc',-31.8,-.245,.177,123,9960)
    signal = p.stave('Marimba',-25,.357,.181,192,8100)
    for i,(root,fifth,mid,first,second,top) in enumerate(RAIN):
        t = i*4
        pull(t+.024,fifth if i%4<2 else mid,3.756,.712)
        start, end = (top,second) if i%4<2 else (second,first)
        if i==15:
            start, end = 78, 75
        strand(t+.019,start,1.326 if i%2 else 2.786,.71)
        strand(t+(1.509 if i%2 else 3),end,2.295 if i%2 else .936,.593)
        for j,n in enumerate([first,second,first,mid,first,top]):
            if i%4!=2 or j<3:
                signal(t+(.231,.738,1.231,1.735,2.238,3.254)[j],n,.36,.551-.022*j,.007)
        for k in (.5,1,1.75,2.5,3.5):
            foley(t+k,76 if k in (1,2.5) else 77,.132,.584,.006)
        if i in (0,4,12):
            foley(t+.032,49,1.184,.51)
    return p

# The reflection in the pool. Reverse both the harmony and a single line
# of flute at the midpoint. Leave either side of the seam almost breathless.
OUT = [
    (26,45,53,62,69),(31,43,53,62,70),(34,41,50,65,70),(33,40,55,64,69),
    (26,45,53,62,69),(29,48,57,65,72),(31,50,58,67,74),(33,40,55,64,69),
]
POOL = OUT + OUT[::-1]
BRANCH = [
    (.48,74,1.882),(2.93,69,.82),(4.06,67,1.414),(5.59,70,1.934),
    (8.01,74,2.197),(10.51,77,.91),(12.04,76,2.81),(15,69,.8),
    (16.21,74,1.138),(17.537,77,1.791),(19.53,76,.454),
    (20.03,72,2.442),(23.163,69,.685),(24.096,70,1.146),
    (25.392,74,.556),(26.03,79,1.785),(28.064,76,2.785),
]


def mirror(part):
    p = part('mirror',96,16,WEST)
    solo = p.stave('FluteSusNV',-28,-.179,.313,277,9350)
    answer = p.stave('ClarinetSus',-28,.231,.318,165,7640)
    bed = p.stave('CelloEnsSusVib-Quiet',-27,.031,.308,69,5540)
    water = p.stave('Harp',-27,-.269,.296,81,7930)
    light = p.stave('Glockenspiel',-39,.31,.337,454,7440)
    for i,(t,n,d) in enumerate(BRANCH):
        solo(t,n,d,.53+.043*(i%3))
        answer(64-t-d,n-12,d,.54+.037*(i%3))
    for i,(root,low,mid,first,second) in enumerate(POOL):
        t = i*4
        bed(t+.023,low,3.868,.427 if i in (7,8) else .581)
        if i not in (7,8):
            bed(t+.817,mid,2.877,.377)
        notes = [root+12,mid,first,second] if i<8 else [root+12,second,first,mid]
        for j,n in enumerate(notes):
            if i in (7,8) and j>1:
                break
            water(t+[0,.676,1.333,3.35][j],n,1.357,.633-.068*j)
        if i%4 in (0,3):
            light(t+.127,second+(12 if second<72 else 0),1.523,.29)
    return p


def hooves(part):
    p = part('hooves',96,16,WEST)
    leg = p.stave('CelloEnsSpic',-25,.198,.167,76,7480)
    front = p.stave('ViolaEnsSpic',-25,-.23,.172,153,8350)
    horse = p.stave('GM-StylePerc',-30,-.127,.23,229,9140)
    heart = p.stave('Timpani',-24,.047,.198,36,5710)
    bass = p.stave('ContrabassSpic',-25,-.074,.183,37,4330)
    for i,(root,low,mid,first,second) in enumerate(POOL):
        t = i*4
        groups = (0,2,3) if i%4<2 else (0,1,3)
        for beat in groups:
            a = t+beat
            leg(a+.023,low if beat!=3 else mid,.351,.76,.007)
            leg(a+.682,root+12,.168,.583,.009)
            if i%4!=3 or beat<2:
                front(a+.352,first if beat==0 else mid,.23,.613,.007)
                front(a+.684,second,.201,.536,.008)
            horse(a+.043,76,.207,.586)
            horse(a+.692,77,.131,.434)
            if beat!=3 or i%2:
                heart(a,root+12 if beat==0 else low,.782,.81 if beat==0 else .689,.009)
                bass(a+.041,root,.586,.736,.012)
    return p


def shadow(part):
    p = part('shadow',96,16,WEST)
    mist = p.stave('ViolinEnsTrem',-27,-.19,.24,231,8670)
    copy = p.stave('ViolinEnsSpic',-26,.317,.197,275,9390)
    echo = p.stave('ViolaEnsSusVib',-27,.13,.223,152,8710)
    drum = p.stave('GM-StylePerc',-25,-.056,.164,46,7510)
    for i,(root,low,mid,first,second) in enumerate(POOL):
        t = i*4
        mist(t+.083,first+12,2.448,.593)
        mist(t+2.654,second,1.226,.582)
        echo(t+.049,mid,3.853,.692)
        for j,n in enumerate([first,second,first+12,second,first,mid+12]):
            if i%4!=3 or j%2==0:
                copy(t+.317+j*2/3,n,.291,.581+.078*(j%3==1),.011)
        drum(t,36,.416,.892)
        drum(t+1.346,47,.381,.673)
        drum(t+2.019,40,.232,.664)
        drum(t+3.658,36,.271,.709)
        if i%4==3:
            for j in range(5):
                drum(t+2.333+j/3,40,.191,.461+.088*j,.009)
    return p


def wire(stave,bpm,sr):
    """An original, slightly inharmonic string. Feed its two early reflections
    into opposite channels, at a dotted eighth and an eighth after that.
    """
    import numpy as np
    beat = 60/bpm
    track = np.zeros((2,round(sr*(beat*64+4.65))),np.float32)
    for i,event in enumerate(stave['notes']):
        v = event['velocity']
        duration = beat*event['duration_beats']
        time = np.arange(round((duration+.425)*sr),dtype=np.float32)/sr
        freq = 440*2**((event['note']-69)/12)
        # The attack is pulled into tune, then the pickup rings off centre.
        phase = 2*np.pi*freq*(time-.0014*np.exp(-48*time))
        strike = 1.27*v*np.exp(-19*time)*np.sin(phase*3.017)
        voice = np.sin(phase+strike)+.49*np.sin(phase*2.002+strike*.5)
        voice += .22*np.sin(phase*4.013)*np.exp(-12*time)
        voice *= (1-np.exp(-604*time))*np.exp(-2.7*time-21*np.maximum(0,time-duration))
        voice = np.tanh(1.16*voice)*v
        stereo = (1,.826) if i%2 else (.826,1)
        for delay,pan in [(0,stereo),(.75,(.018,.271)),(1.25,(.153,.011)),(2,(.033,.051))]:
            start = round(sr*beat*(event['beat']+delay))
            track[:,start:start+len(time)] += voice*np.array(pan,dtype=np.float32)[:,None]
    return track


def scores(part):
    return {fn.__name__: partial(fn,part) for fn in
            (harbor, capstan, ballast, shuttle, lattice, filament, mirror, hooves, shadow)}


LEVELS = dict(harbor=-23, capstan=-21, ballast=-23, shuttle=-23, lattice=-21,
              filament=-23, mirror=-23, hooves=-21, shadow=-23)
