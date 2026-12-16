"""Leaves III and IV: an uneven kitchen dance, a submerged brass chorale."""
from river_scores import ensemble,tune,series,toll


def tea():
    """七盏茶. Eight seven-beat measures, grouped 2+2+3 when tea is poured,
    3+2+2 when the three-set kettle answers. The tune loses one pickup.
    """
    a,b,c=ensemble('tea',112,14,'七盏茶')
    oboe=a.stave('OboeSusVib',-24.3,-.147,.159,178,7235)
    harp=a.stave('Harp',-25,.214,.209,68,8524)
    short=a.stave('SViolinPizz',-27.1,-.244,.128,172,7355)
    bass=a.stave('ContrabassPizz',-26.4,.045,.147,41,4347)
    rhythm=b.stave('Marimba',-26.7,.289,.153,106,5991)
    play=b.stave('BassoonStac',-25.1,-.203,.167,76,6540)
    basket=b.stave('GM-StylePerc',-26.3,.143,.092,43,6823)
    foot=b.stave('ViolaEnsSpic',-27.2,-.144,.121,131,6570)
    chase=c.stave('FluteStac',-27.1,.249,.174,236,7419)
    archer=c.stave('ViolinEnsSusVib',-25.7,-.194,.163,147,7928)
    spine=c.stave('CelloEnsSpic',-24.7,-.037,.132,59,5793)
    stamp=c.stave('Timpani',-26,.093,.118,40,3268)
    rows=[
      (31,55,[67,69,71,74,71,69,67,62,64]),(35,59,[62,64,67,69,71,74,71,67,69]),
      (36,60,[72,76,79,76,74,72,69,67,64]),(38,57,[69,74,76,74,71,69,67,66,62]),
      (40,59,[71,74,76,79,81,79,76,74,71]),(36,55,[67,69,72,76,79,76,74,69,67]),
      (33,57,[69,72,74,76,67,69,71,72,74]),(38,57,[74,71,69,67,66,62,69,67,66])]
    for i,(r,k,mel) in enumerate(rows):
        z=i*7;group=[0,2,4] if i<4 else [0,3,5];resp=[0,3,5] if i<4 else [0,2,4]
        lengths=([.516,.467,.991,1.01,.483,.564,.952,.528,1.348] if i%2==0 else
           [1.152,.34,.54,.864,.582,.496,1.353,.545,.913])
        tune(oboe,z+.094,list(zip(mel,lengths)),.619 if i<4 else .707)
        series(harp,z+.037,[r+12,k,k+7,k+12,mel[2],k+7],.338,.612,.023,.982)
        if i!=3:series(harp,z+3.263,[k+7,k+12,mel[-4],mel[-2],k+7],.667,.547,.014,.91)
        for j,at in enumerate(group):
            short(z+at+.587,mel[j*3]+(7 if j==1 else 0),.418,.586)
            bass(z+at+.027,r+(7 if j==1 else 0),.77,.634-j*.044)
            play(z+at+.041,r+12,.579,.684-j*.023)
            play(z+at+.748,k,.412,.586)
            stamp(z+at,r+12,.871,.68 if j==0 else .507)
        for j,at in enumerate(resp):
            rhythm(z+at,k,.468,.599);rhythm(z+at+.466,k+7,.334,.54)
            toll(basket,z+at,[(0,36 if j!=1 else 77,.867),(.761,76,.48),(1.482,75,.61)],.721)
        if i in (1,3,6,7):toll(basket,z,[(5.863,54,.727),(6.216,40,.567),(6.691,40,.706)],.669)
        series(foot,z+.172,[k,k+7,-1,k+12,k+7,k,-1,k,k+7,k+12,-1,k+7,k],.508,.642,.003,.56)
        if i!=7:series(chase,z+.469,[n+12 for n in mel[:6]],.494,.635,.016,.53)
        for j in range(7):
            n=[r+12,r+19,k,r+12][(j+i)%4]
            spine(z+j,n,.499,.714 if j in resp else .568)
            if j not in group:spine(z+j+.514,n+7,.389,.493)
        tune(archer,z+.049,[(mel[0]+5,1.478),(mel[2]+5,.682),(mel[3],1.389),
             (mel[5],.781),(mel[6]+5,.824),(mel[-1]+5,1.55)],.594 if i<4 else .702)
    return a,b,c


def whale():
    """鲸骨回廊. Low strings carry the hour in four twelve-beat breaths.
    The front of every breath is empty above the waterline. A long horn
    becomes three close answers; the shipwright answers on hammered steel.
    """
    a,b,c=ensemble('lung',80,12,'鲸骨回廊')
    bow=a.stave('CelloEnsSusVib',-23.8,.033,.279,49,5486)
    abyss=a.stave('ContrabassSusNV',-27.2,-.178,.28,32,2291)
    echo=a.stave('ClarinetSus',-26.2,.242,.309,123,5929)
    drop=a.stave('Harp',-27.4,-.312,.31,168,7243)
    fin=b.stave('CelloEnsTrem',-27.6,.201,.216,74,4978)
    heart=b.stave('Timpani',-24.8,.021,.184,36,2458)
    ship=b.stave('GM-StylePerc',-28.2,-.248,.227,43,6286)
    teeth=b.stave('TromboneStac',-25.5,.212,.186,57,4760)
    tide=c.stave('FHornSus',-24.6,-.206,.209,55,5853)
    tenor=c.stave('ViolaEnsSusVib',-26.7,.322,.243,117,5966)
    mast=c.stave('ContrabassSpic',-24.5,.072,.177,43,2817)
    edge=c.stave('ViolinEnsTrem',-26.1,-.096,.263,227,7623)
    rows=[
      (33,[45,52,57,59,60,59,57],[64,69,71,72,69,64,62]),
      (29,[41,48,53,57,55,52,48],[60,65,69,72,71,69,64]),
      (26,[38,45,50,52,53,57,60],[62,65,69,77,76,72,69]),
      (28,[40,47,52,56,59,57,52],[59,64,68,71,76,71,68])]
    for i,(r,line,p) in enumerate(rows):
        z=i*12
        abyss(z+.084,r,6.16,.459);abyss(z+6.494,r+7,4.91,.527)
        tune(bow,z+.029,list(zip(line,[2.637,1.477,2.114,.786,.816,1.261,2.607])),.603 if i<2 else .691)
        tune(echo,z+2.417,list(zip(p,[1.66,.611,1.091,2.46,.767,.838,1.881])),.562)
        for j,t in enumerate([1.511,3.281,5.737,6.219,9.917,10.742]):
            drop(z+t,p[j],1.74,.421+.062*(j%3))
        for j,t in enumerate([0,2.413,6,8.682]):
            fin(z+t,line[j+2],2.037,.524+.076*j)
            edge(z+t+.149,p[j+2]+(7 if i>1 else 0),1.884,.413+.067*j)
        for j,t in enumerate([0,.727,3.05,4.468,6.019,6.733,9.08,10.919]):
            heart(z+t,r+12+(7 if j%4==3 else 0),.951,.747 if not j%4 else .437)
            teeth(z+t+.089,line[(j+1)%6],.748,.641 if j%3==0 else .52)
            mast(z+t+.037,r,.849,.678)
        toll(ship,z,[(.031,36,.931),(2.43,77,.67),(3.58,68,.449),(5.913,36,.832),(8.19,77,.478),(9.55,67,.518)],.664)
        if i in (1,3):toll(ship,z,[(10.261,40,.473),(10.861,40,.641),(11.248,40,.743)],.583)
        tune(tide,z+.367,[(line[1],2.996),(line[2],1.447),(line[4],1.672),(line[3],1.642),
              (line[5],1.198),(line[6],2.378)],.641 if i<2 else .738)
        tune(tenor,z+1.433,[(p[0],3.217),(p[1],1.423),(p[3],2.316),(p[5],1.24),(p[6],1.902)],.579)
    return a,b,c
