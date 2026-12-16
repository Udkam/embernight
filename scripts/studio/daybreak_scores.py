"""Leaves V–VII. No drum loops: accent and pitch are part of the score.
The two last parts of Supper answer the same call in opposite orders.
"""
from river_scores import ensemble,tune,series,toll


def lion():
    """醒狮要灯. In 2/4: question, two bows, a feint, clattering teeth.
    The bright reed and the two wooden drums are score colours, not attempts
    to pass off the orchestral library as a live regional troupe.
    """
    a,b,c=ensemble('lion',180,24,'醒狮要灯')
    reed=a.stave('OboeStac',-24.3,.125,.118,179,8114)
    breath=a.stave('FluteSusVib',-25.9,-.166,.186,185,7955)
    strings=a.stave('ViolaEnsPizz',-26.5,.259,.113,104,6867)
    box=a.stave('Marimba',-27.3,-.194,.12,117,6481)
    wood=b.stave('GM-StylePerc',-25.4,-.081,.099,33,6947)
    back=b.stave('Timpani',-26.1,.119,.208,41,3613)
    stamp=b.stave('CelloEnsSpic',-24.7,.223,.118,83,5537)
    cane=b.stave('ViolinEnsSpic',-26.3,-.23,.147,158,7710)
    blaze=c.stave('TrumpetSus',-26.4,.136,.167,133,6428)
    horn=c.stave('FHornStac',-25.7,-.226,.153,86,5841)
    plate=c.stave('GM-StylePerc',-28.8,.264,.18,151,8192)
    heart=c.stave('ContrabassSpic',-25.3,.009,.154,39,3264)
    phrase=[
      (38,[62,66,69,71,69,66,64,62]),(38,[69,71,74,76,74,71,69,66]),
      (43,[67,69,71,74,71,69,66,64]),(45,[69,74,76,81,76,74,71,69]),
      (38,[74,71,69,66,69,71,74,76]),(35,[71,74,78,81,78,74,71,69]),
      (36,[72,74,76,79,76,74,71,69]),(33,[69,66,64,62,64,66,69,64]),
      (38,[66,69,71,74,76,78,81,78]),(43,[67,69,71,76,79,76,74,71]),
      (40,[76,74,71,69,66,69,71,74]),(33,[69,71,74,76,74,71,69,64])]
    for i,(r,p) in enumerate(phrase):
        z=i*8;v=.619 if i<4 else .724 if i<8 else .784
        # Duck under the banner. Every fourth phrase waits an entire beat.
        if i%4!=3:
            series(reed,z+.012,p[:4],.495,v,.013,.71)
            reed(z+2.315,p[1],.426,.574)
        series(reed,z+4.469,p[4:],.523,v,.02,.78)
        tune(breath,z+1.163,[(p[0]+5,1.487),(p[1]+5,.561),(p[3]+5,1.242),
             (p[5],1.891),(p[6],.667),(p[7],.769)],v-.091)
        for k in range(4):
            u=z+2*k;n=r+12+(7 if k%2 else 0)
            strings(u+.98,r+24,1.01,v-.056)
            if k!=1:box(u+.013,n,.773,v-.031)
            if i not in (3,7) or k>0:
                heart(u+.034,r,.849,v);back(u+.01,r+12,.756,v-.077)
            stamp(u,n,.682,v);stamp(u+1.234,r+12,.572,.541)
            horn(u+(1 if k%2 else .497),r+19,.584,v-.061)
        series(cane,z+.01,[p[j] for j in [0,1,2,3,2,1,0,1,2,3,4,5,6,7]],.519,v,.006,.66)
        if i%4==0:toll(wood,z,[(0,36,1),(1,40,.721),(2.25,76,.767),(2.77,77,.531),(4,36,1),(4.92,77,.624),(6,40,.877),(7,76,.627)],v)
        if i%4==1:toll(wood,z,[(0,77,1),(.467,76,.756),(1,77,.867),(2,36,1),(3.16,40,.763),(4,77,.848),(4.471,76,.727),(6,36,.881),(7.497,77,.822)],v)
        if i%4==2:toll(wood,z,[(0,36,.971),(.491,40,.647),(1,40,.817),(1.429,76,.489),(2,77,.821),(3,36,1),(4.483,40,.637),(5,36,1),(6.487,40,.751),(7.219,77,.792)],v)
        if i%4==3:toll(wood,z,[(1.039,40,.837),(1.474,40,.627),(2,36,1),(3.015,77,.593),(4.019,40,.561),(4.553,40,.673),(5.216,40,.743),(5.641,40,.81),(6,36,1)],v)
        if i in (0,4,8):plate(z+.033,49,1.179,.656)
        toll(plate,z,[(1.246,54,.681),(3.462,75,.591),(4.048,56,.751),(5.544,54,.728),(6.627,75,.68)],v)
        tune(blaze,z+.041,[(p[0],1.25),(p[2],.83),(p[4],1.426),(-1,.5),(p[3],1.714),(p[-1],1.67)],v-.088)
    return a,b,c


def bloom():
    """天光入瓣. A held F with a raised fourth in the light. The left
    hand of the harp has a one-bar delay; the viola comes into focus first.
    """
    a,b,c=ensemble('seed',100,16,'天光入瓣')
    flower=a.stave('SViolinVib-Quiet',-24.1,-.127,.276,182,7901)
    earth=a.stave('CelloEnsSusVib-Quiet',-27,.181,.273,63,5240)
    drops=a.stave('Harp',-25.3,.028,.227,109,8834)
    grain=a.stave('SViolinPizz',-28.3,.297,.158,181,7994)
    root=b.stave('ContrabassPizz',-25.7,-.076,.151,44,4068)
    thorn=b.stave('ViolaEnsSpic',-25.6,.166,.147,109,7458)
    dance=b.stave('FluteExpVib',-25.3,-.223,.181,202,8518)
    shell=b.stave('GM-StylePerc',-28.1,.147,.167,54,6984)
    horizon=c.stave('ViolinEnsSusVib',-25.6,.243,.224,144,7928)
    beam=c.stave('FHornSus',-25.2,-.186,.259,87,5282)
    storm=c.stave('CelloEnsSpic',-24.8,.062,.14,63,5931)
    seed=c.stave('Timpani',-26.3,-.084,.211,43,3354)
    chords=[(29,57,60,65),(36,55,60,64),(38,57,62,65),(31,59,62,67),
      (33,57,60,64),(34,58,62,65),(31,55,59,62),(36,55,60,64),
      (41,57,60,65),(40,55,60,64),(38,57,62,65),(36,55,60,64),
      (34,58,62,65),(33,57,60,64),(31,55,59,62),(36,55,60,64)]
    for i,(r,v,f,h) in enumerate(chords):
        t=i*4;q=.59+.012*(i%7)
        earth(t+.067,r+12,3.741,q-.01)
        if i%4==1:series(drops,t+.164,[h+12,f+12,v+12,h,f,v],.511,.497,.008,.908)
        else:series(drops,t+.03,[r+12,v,f,h,v+12,f+12,h+12],.411,.579,.013,.99)
        grain(t+2.346,h+12,.683,q-.083);grain(t+3.176,v+12,.539,q-.126)
        root(t,r,.912,q);root(t+2.612,r+7,.634,.539)
        series(thorn,t+.033,[v,h,f,h+7,-1,v,h,f,h+7,v+12],.381,.662,.008,.581)
        toll(shell,t,[(0,36,.874),(.715,54,.438),(1.485,77,.795),(2.258,76,.624),(3.13,75,.626)],q)
        series(storm,t+.029,[r+12,f,h,r+12,f,v],.611,.711,.011,.746)
        beam(t+.142,v,3.483,q+.061)
        seed(t,r+12,.937,q);seed(t+2.451,r+12,.871,q-.067)
        if i%4!=3:
            tune(horizon,t+.114,[(f+12,1.717),(h+12,.497),(v+12,1.47)],q+.028)
    calls=[
      [69,72,76,77,76,72,71,74,76,74,72,67],
      [72,76,79,81,77,74,72,71,69,67,64,67],
      [69,71,72,76,81,84,83,79,77,76,72,69],
      [74,77,76,72,69,71,74,72,67,64,65,67]]
    for i,notes in enumerate(calls):
        t=i*16
        durations=[1.46,.65,1.41,2.531,.99,1.127,.738,.456,1.84,.676,1.473,1.755]
        tune(flower,t+.385,list(zip(notes,durations)),.587 if i==0 else .659,legato=.973)
        tune(dance,t+2.328,list(zip([notes[n]+5 for n in [0,2,4,3,6,7,4,5,7,9]],
           [1.84,1.103,.914,1.442,1.08,.538,.791,1.446,1.342,2.426])),.625)
    return a,b,c


def seventh():
    """一张圆桌. Six child-size answers in books of eight beats, then
    twelve beats for the seventh place. The two responses turn opposite
    ways round the table; neither depends on a synthesized choir.
    """
    a,b,c=ensemble('bowl',72,15,'一张圆桌')
    home=a.stave('UprightPiano',-24.7,-.042,.266,71,7433)
    host=a.stave('CelloEnsSusVib-Quiet',-27.1,-.216,.241,52,4967)
    laugh=a.stave('Harp',-28.1,.224,.213,102,8581)
    soft=a.stave('ViolaEnsSusVib-Quiet',-27.3,.119,.307,116,5860)
    west=b.stave('ClarinetSus',-24.4,-.188,.239,118,7135)
    westbow=b.stave('SViolinVib',-26.7,.215,.249,173,6839)
    westkeys=b.stave('CelloEnsPizz',-29.1,.046,.148,68,5120)
    east=c.stave('OboeSusVib',-25.5,.168,.226,161,6962)
    eastbow=c.stave('ViolinEnsSusVib-Quiet',-27.8,-.217,.213,155,7447)
    eastkeys=c.stave('ViolaEnsPizz',-28.2,-.038,.155,103,7203)
    # The third of the first two-bar call is deliberately absent until the
    # answer arrives. The last repetition resolves it to F-sharp.
    lines=[[62,69,74,75,74,69,65],[69,72,76,74,72,69,67],[65,69,74,76,77,74,72],
       [64,67,69,72,71,67,64],[62,67,71,74,72,71,69],[69,73,76,77,73,69,64]]
    chords=[(38,57,62),(36,55,60),(41,57,60),(40,55,59),(43,59,62),(33,57,61)]
    for j,(r,d,h) in enumerate(chords):
        t=j*8;v=.51+.019*j
        host(t+.057,r+12,4.912,v);host(t+5.134,r+19,2.637,v-.01)
        soft(t+.447,d,3.726,v-.041);soft(t+4.479,h,3.368,v-.026)
        for k,u in enumerate([.053,1.526,3.136,4.56,6.034]):
            laugh(t+u,[d,h,d+12,h+12,d+7][k],1.814,v-.092)
            westkeys(t+u,r+12+(7 if k%2 else 0),.81,v)
            eastkeys(t+u+.437,d+(7 if k%2 else 0),.723,v-.044)
        tune(home,t+.19,list(zip(lines[j],[.448,.562,1.783,.535,.831,1.038,2.143])),v+.093)
        home(t+.034,r+12,2.76,v);home(t+4.034,r+19,2.823,v-.013)
        # Rephrase contour into the harmony at this seat; reversing raw
        # simultaneous audio would obscure the downbeat of the next name.
        for player,other,n in [(west,westbow,j),(east,eastbow,(-j)%6)]:
            row=lines[n];pivot=[d,h,d+7,h+7,d+12,h+12,d+19]
            ranks={n:k for k,n in enumerate(sorted(set(row)))}
            sequence=[pivot[ranks[q]] for q in row]
            if player==east and min(sequence)<58:sequence=[x+12 for x in sequence]
            tune(player,t+.599,list(zip(sequence,[.896,.574,1.266,.792,1.426,.54,1.568])),v+.113)
            tune(other,t+1.171,[(h+7,2.364),(d+12,1.681),(h+12,2.519)],v-.036)
    coda=[(62,1.168),(69,.753),(74,1.441),(76,.512),(78,2.187),(74,1.421),(69,1.207),(66,2.87)]
    tune(home,48.079,coda,.624)
    tune(east,48.434,coda,.606);tune(west,48.434,coda,.583)
    for j,(r,h) in enumerate([(38,66),(35,62),(33,61)]):
        t=48+j*4;host(t,r+12,3.855,.603-j*.047);soft(t,h,3.761,.52)
        for k,step in enumerate([0,.793,1.519,2.339]):laugh(t+step,h+[0,7,12,19][k],1.784,.487)
        for bow in [eastbow,westbow]:bow(t+.268,h+7,3.533,.579)
    return a,b,c
