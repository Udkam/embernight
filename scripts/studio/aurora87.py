"""A pinned dawn bud: separated folded sails, bark, dew and shoot bones.

Short enough for close encounters. Runtime duplicates this authored cluster
at the lobes' actual bearings, never as a collider or an indicator of safety.
"""
from pottery import *

def stalk():
    root=Group('AuroraBud87')
    stem=Batch('AuroraBudStem87',root)
    stem.turn((0,0,.061),[(0,.248),(.022,.254),(.063,.186),(.132,.094)],'353f3f',12)
    stem.rod((0,0,.071),(.034,.013,.41),.048,'3d5454',8,.025)
    stem.rod((.034,.013,.399),(.066,-.019,.614),.029,'5c6552',8,.015)
    for k,t in enumerate([-.622,1.056,2.449]):
        with stem.at((0,0,.081),(0,0,t)):
            stem.plate([(0,0),(.193,.082),(.298,.054),(.371,.003),(.268,-.068),(.114,-.058)],.009+k*.011,.042+k*.011,
                       ['485c49','567561','435849'][k])
            stem.rod((.04,0,.026+k*.011),(.271,.002,.027+k*.011),.008,'7e8773',6)
    open=Batch('AuroraBudBlades87',stem.node,(.066,-.019,.558))
    for i,a in enumerate(ring(5)):
        with open.at(ZERO,(.16,-.24,a)):
            open.loft([
               [(-.024,-.018,.006),(.044,-.056,.006),(.131,-.014,.006),(.118,.021,.006),(.004,.038,.006)],
               [(-.043,-.019,.112),(.055,-.104,.112),(.212,-.039,.112),(.191,.052,.112),(-.021,.047,.112)],
               [(-.006,-.003,.227),(.054,-.054,.227),(.141,-.02,.227),(.119,.044,.227),(.007,.039,.227)]
            ],['9e5c7c','bd7089','d798a7','a8759b','ce8599'][i],rough=.75)
            open.rod((.042,-.058,.081),(.087,-.049,.214),.007,'eed2cb',6)
    stem.ball((.132,.018,.518),(.041,.045,.072),'b6d6cc',8,5,glow=.1)
    return root

def models():
    yield stalk()
