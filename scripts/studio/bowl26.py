"""The true six-bridge bowl, low glaze samples and reed-bound rubbing slate."""
from pottery import *
GLAZE="73908a"
OUTER="536d6d"
WHITE="d9dcc3"
DARK="273d43"
OXIDE="956c4b"
PATINA="546c5e"
BRASS="c49d67"
SLATE="5a6d6e"

def bowl():
    r=Group('UnderBasin')
    b=Batch('UnderBasinClay',r)
    b.solid('revolve([(0,0.23),(0.63,0.23),(0.733,0.29),(0.717,0.403),(0.951,0.542),(1.20,0.762),(1.425,1.066),(1.587,1.317),(1.618,1.434),(1.577,1.456),(1.514,1.395),(1.501,1.311),(1.327,1.056),(1.093,0.775),(0.832,0.569),(0.608,0.46),(0,0.405)],segs=48) | smooth(44)',GLAZE,ZERO)
    for i,(z,a) in enumerate([(.384,.679),(.531,.923),(.793,1.224),(1.121,1.477)]):
        b.hoop((0,0,z),a,.017+(.009 if i==1 else 0),[SLATE,OXIDE,OUTER,BRASS][i],46,8)
    b.sector(ZERO,1.509,1.594,-.32,5.78,1.416,1.447,WHITE,46)
    b.sector(ZERO,1.439,1.533,-.294,5.73,1.307,1.331,OUTER,42)
    b.hoop((0,0,.477),.587,.022,BRASS,40,8)
    # One unbroken ear, on the side facing the shore. The opposite corner
    # retains the worn spot where its matching join sheared away.
    h=Batch('UnderBasinLug',b.node,(1.29,.026,.828))
    h.tube([(0,0,.234),(.319,0,.401),(.609,.006,.374),(.707,.018,.205),(.614,.022,-.052),(.403,.019,-.16),(.111,.005,-.081)],.074,OUTER,12)
    h.rod((.503,.048,-.105),(.706,.06,.17),.022,WHITE,10,.018)
    h.rod((-.386,-.061,.304),(-.813,-.246,.551),.019,BRASS,8,.013)
    g=Batch('UnderBasinFoot',r)
    g.solid('revolve([(0,0),(0.97,0),(1.085,0.066),(1.051,0.183),(0.863,0.289),(0.771,0.278),(0,0.267)],segs=31) | smooth(45)',DARK,ZERO)
    g.hoop((0,0,.167),1.036,.018,OXIDE,38,8)
    return r

def slate():
    r=Group('UnderRubbingSlate')
    a=Batch('RubbingSlateFrame',r)
    pol=[(-.794,-.404),(.714,-.438),(.887,-.295),(.843,.299),(.675,.434),(-.65,.408),(-.89,.241)]
    a.plate(pol,0,.143,SLATE)
    a.plate(pol,.143,.177,GLAZE)
    a.rod((-.817,-.184,.189),(.797,-.232,.188),.033,PATINA,8,.022)
    a.rod((-.634,.327,.191),(.658,.336,.191),.023,BRASS,8,.019)
    c=Batch('RubbingPaper',r,(.031,.031,.178))
    c.plate([(-.48,-.199),(.48,-.204),(.589,.22),(.433,.262),(-.42,.228),(-.552,.127)],0,.014,WHITE)
    for i,(x,y,w) in enumerate([(-.448,-.141,.62),(-.391,-.064,.283),(-.299,.019,.579),(-.32,.083,.41),(-.28,.133,.622)]):
        c.rod((x,y,.017),(x+w,y+.028,.018),.011,[DARK,PATINA,OXIDE][i%3],8,.007)
    for x in [-.718,.676]:
        a.tube([(x,-.389,.076),(x-.035,-.352,.185),(x-.058,.077,.186),(x-.044,.303,.184),(x,.411,.069)],.027,BRASS,8)
    return r

def models():
    return [bowl(),slate()]
