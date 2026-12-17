"""Two independent ice jaws over a bronze pin: a low reusable combat cue."""
from pottery import *

FLOOR='364953'
OLD='4e676a'
METAL='a38568'
COLD='5483a6'
CRUST='a8c6d3'
SALT='e5eef0'
FIRE='d09866'


def knot():
    g=Group('IceFurnaceKnot75')
    seat=Batch('IceFurnaceBed75',g)
    seat.plate([(-.56,-.32),(-.427,-.47),(.37,-.471),(.566,-.32),(.509,.376),
                (.3,.518),(-.339,.474),(-.55,.274)],.017,.106,FLOOR)
    seat.tube([(-.413,-.22,.114),(-.42,-.014,.192),(-.254,.16,.288)],
              .052,OLD,12)
    seat.tube([(.42,-.132,.116),(.403,.021,.18),(.27,.22,.28)],.052,OLD,12)
    seat.rod((-.425,.041,.178),(.437,.041,.178),.047,METAL,14)
    for sign in [-1,1]:
        seat.turn((.35*sign,-.25,.104),[(0,.068),(.036,.071),(.057,.05)],METAL,11)
        seat.rod((.425*sign,.04,.18),(.381*sign,.102,.218),.022,SALT,9)
    seat.plate([(-.25,-.324),(-.109,-.379),(.178,-.37),(.24,-.27),
                (.124,-.199),(-.154,-.198)],.108,.134,COLD)
    for i in range(3):
        x=-.128+i*.096
        seat.rod((x,-.299,.138),(x+.023,-.267,.141),.016,SALT,8)

    collar=Batch('IceFurnacePin75',g,(0,-.05,.322))
    collar.turn((0,0,0),[(-.194,.115),(-.13,.154),(.112,.123),(.162,.148),(.228,.073)],METAL,13)
    collar.hoop((0,0,.114),.136,.022,SALT,20,8)
    collar.rod((-.118,-.084,.152),(.137,-.09,.154),.035,SALT,9)
    collar.ball((0,-.109,.25),(.089,.054,.067),FIRE,12,8,glow=.49)

    for side,name in [(-1,'Left'),(1,'Right')]:
        jaw=Batch('IceFurnaceJaw'+name+'75',g,(side*.29,.025,.203))
        # Solid tapered frost follows a cast, hooked iron leg from the hinge.
        jaw.tube([(0,.01,.014),(side*.053,.021,.249),
                  (side*.022,.001,.428),(-side*.157,-.04,.599)],
                  .099,COLD,11)
        jaw.rod((side*.077,-.033,.22),(side*.024,-.055,.468),.075,CRUST,10,.048)
        jaw.loft([[(side*x,y,z) for x,y in ring] for z,ring in [
           (.21,[(-.07,-.13),(.093,-.118),(.122,.03),(.031,.115),(-.108,.041)]),
           (.476,[(-.112,-.112),(.109,-.066),(.121,.067),(.034,.133),(-.13,.065)]),
           (.696,[(-.259,-.055),(-.125,-.095),(-.073,-.027),(-.168,.051),(-.258,.021)]),
        ]],CRUST)
        jaw.rod((-side*.174,-.09,.615),(-side*.072,-.08,.497),.031,SALT,10)
        jaw.rod((-side*.093,-.102,.513),(side*.04,-.11,.421),.022,'e2f5f4',9)
        jaw.hoop((0,0,.065),.125,.019,METAL,16,7)

    spent=Batch('IceFurnaceExposed75',g)
    # A small grounded coal-shaped wick, never an extra refuge. The warmth
    # belonging to this choice remains at the actual first brazier.
    spent.turn((0,-.051,.076),[(0,.145),(.057,.177),(.073,.118)],METAL,17)
    spent.hoop((0,-.051,.158),.116,.021,FIRE,21,7,glow=.4)
    return g


def models():
    return [knot()]
