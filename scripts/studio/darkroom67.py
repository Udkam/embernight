"""Three half-metre optical props with semantic joint roots.
Everything is built in Sculta from handwritten profiles (metres, Z up).
"""
from pottery import *
HORN='cda265'
OXIDE='805747'
DARK='1b2532'
JADE='487d79'
PAPER='d8d7a2'
MILK='ffe3a3'
TEAL='91d8c2'
ROSE='c76155'
IRON='6d7878'


def shutter():
    g=Group('DarkroomShutter67')
    stand=Batch('DarkroomLensBrace67',g)
    for a in [.271,2.41,4.51]:
        end=xy(a,.438,.021)
        stand.tube([end,xy(a,.319,.201),xy(a,.179,.448)],.052,OXIDE,11)
        stand.rod(end,xy(a,.40,.079),.062,IRON,9,.035)
    stand.turn((0,0,0),[(.356,.183),(.414,.224),(.482,.224),(.522,.142)],HORN,18)
    body=Batch('DarkroomBellowsCase67',g,(0,0,.693))
    # Extruded dark bellows with tapering brass edges, not a painted panel.
    bellows=[(-.419+i*.109,.286-i*.014+(.031 if i%2==0 else 0)) for i in range(7)]
    with body.at((0,0,0),(0,pi/2,0)):
        body.turn((0,0,0),bellows,DARK,8)
    for v in [-.393,-.04,.239]:
        path=[(v,y,z) for y,z in [(-.248,-.205),(.248,-.2),(.248,.224),
                     (-.248,.218),(-.248,-.205)]]
        for a,b in zip(path,path[1:]):body.rod(a,b,.021,HORN,9)
    with body.at((.292,0,0),(0,pi/2,0)):
        body.turn((0,0,0),[(0,.224),(.07,.255),(.122,.222),(.24,.225),
                       (.264,.211),(.278,.187)],OXIDE,28)
        body.hoop((0,0,.274),.197,.025,HORN,30,8)
        body.hoop((0,0,.106),.237,.018,IRON,29,8)
        body.disk((0,0,.278),.175,.011,JADE,28)
    glow=Batch('DarkroomAperture67',g,(.575,0,.693))
    with glow.at((0,0,0),(0,pi/2,0)):
        glow.disk((0,0,0),.125,.01,MILK,23,glow=.81)
        glow.hoop((0,0,.024),.134,.021,TEAL,26,8,glow=.37)
    for sign in [-1,1]:
        blade=Batch('DarkroomShutterLeaf'+('Near' if sign<0 else 'Far')+'67',g,(.59,0,.693+sign*.157))
        with blade.at((0,0,0),(0,pi/2,0)):
            blade.plate([(-.16,-.146*sign),(.16,-.145*sign),(.197,-.028*sign),
                      (.159,.081*sign),(-.137,.089*sign),(-.197,0)],-.008,.023,OXIDE)
            blade.rod((-.116,.05*sign,.025),(.113,.047*sign,.025),.013,HORN,9)
    return g


def plate():
    g=Group('DarkroomTracePlate67')
    f=Batch('DarkroomVellumBorder67',g)
    border=[(-.419,-.26),(-.291,-.389),(.328,-.379),(.433,-.263),
                (.435,.239),(.319,.367),(-.303,.367),(-.43,.237)]
    f.plate(border,.013,.052,DARK)
    border3=[(x,y,.069) for x,y in border+[border[0]]]
    for a,b in zip(border3,border3[1:]):f.rod(a,b,.022,HORN,9)
    f.plate([(-.366,-.238),(-.28,-.321),(.31,-.316),(.371,-.22),(.359,.252),
             (.276,.307),(-.284,.304),(-.366,.214)],.054,.065,JADE)
    pose=Batch('DarkroomImprintSilhouette67',g)
    # Cut outline of the same journeyer's scarf, one trace rather than a double actor.
    pose.plate([(-.235,-.042),(-.093,-.192),(.047,-.182),(.084,-.095),
                (.156,-.007),(.167,.085),(.076,.149),(-.032,.134),
                (-.156,.238),(-.309,.161),(-.134,.08),(-.267,.06)],.066,.078,PAPER)
    pose.ball((.136,.097,.076),(.08,.062,.012),PAPER,12,8)
    for sign in [-1,1]:
        f.rod((- .36,.29*sign,.076),(-.23,.29*sign,.081),.02,ROSE,8)
        f.rod((.238,.283*sign,.077),(.364,.277*sign,.08),.02,IRON,8)
    return g


def lip():
    g=Group('DarkroomFilmLip67')
    trim=Batch('DarkroomFilmPressureRail67',g)
    trim.plate([(-.462,-.217),(-.354,-.328),(.309,-.328),(.463,-.194),
                 (.437,.247),(.279,.334),(-.319,.333),(-.438,.244)],.009,.038,DARK)
    # Clean chamfered lip in the exact safe direction; the dark strips are not collision.
    trim.tube([(-.411,.245,.055),(-.259,.302,.074),(.236,.302,.074),(.401,.233,.055)],.029,TEAL,9,glow=.29)
    for x in [-.276,.278]:
        trim.rod((x,-.20,.062),(x,.302,.063),.032,HORN,12,.028)
        trim.ball((x,.284,.094),(.07,.048,.047),PAPER,10,7)
    for y in [-.209,-.078,.053,.184]:
        for x in [-.434,.417]:
            trim.plate([(x-.029,y-.029),(x+.029,y-.027),(x+.021,y+.029),(x-.028,y+.021)],
                        .034,.078,IRON)
    return g


def models():
    return [shutter(),plate(),lip()]
