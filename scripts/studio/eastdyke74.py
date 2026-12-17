"""East dyke: cast wheel stand, old-order flap and a salt tally at the true turn."""
from pottery import *

STONE='575964'
EDGE='707982'
OLD='574734'
PINE='41383a'
BRONZE='ad8963'
PATINA='688378'
DEEP='324c49'
ROPE='8a6a52'
CHALK='f4e1b7'
WAX='a55c56'
WATER='536974'


def gate():
    g=Group('EastDykeWheelhouse74')
    foot=Batch('EastDykeSaltPier74',g)
    foot.plate([(-1.03,-.4),(-.74,-.71),(.58,-.71),(.95,-.41),
                (.87,.47),(.54,.694),(-.78,.6)],.02,.16,STONE)
    foot.plate([(-.82,-.32),(-.61,-.53),(.55,-.52),(.75,-.24),
                (.68,.322),(-.59,.459)],.16,.209,EDGE)
    # The grip from the previous tide set stays in its actual world position.
    # A narrow cast throat and a flared stone-to-metal seat carry the axle.
    foot.turn((0,.05,.21),[(0,.52),(.08,.533),(.183,.372),(.527,.312),
                         (.695,.362),(.846,.345),(1.04,.279)],DEEP,16)
    foot.turn((0,.051,.41),[(0,.388),(.076,.409),(.107,.382)],BRONZE,19)
    foot.rod((0,-.385,.89),(0,.488,.89),.148,PATINA,15)
    foot.disk((0,.048,1.267),.302,.072,BRONZE,16,.015)

    # Load line: two feet on the basin, neither post spans the walking lane.
    foot.tube([(.67,.31,.21),(.68,.288,.744),(.658,.253,1.42),
               (.59,.202,2.01),(.406,.121,2.29),(.044,.061,2.331)],.116,PINE,12)
    foot.rod((.678,.308,.279),(.34,.1,1.71),.047,BRONZE,9)
    foot.rod((.624,.245,.797),(.284,.104,1.627),.057,OLD,10)
    foot.rod((.593,.204,2.021),(.251,.062,2.343),.013,BRONZE,8)
    foot.rod((.068,.197,2.326),(.068,-.176,2.326),.081,BRONZE,14)
    with foot.at((.067,.028,2.327),(pi/2,0,0)):
        foot.hoop((0,0,0),.176,.046,PATINA,24,8)
        foot.hoop((0,0,.039),.109,.024,BRONZE,20,8)
    for x,y in [(-.59,-.27),(.57,-.325),(.61,.313)]:
        foot.turn((x,y,.186),[(0,.083),(.054,.081),(.093,.066)],BRONZE,9)
    for i in range(4):
        foot.rod((-.771+i*.061,-.316-i*.041,.23),(-.704+i*.034,-.279-i*.034,.276),
                 .011,EDGE,7)

    wire=Batch('EastDykeChain74',g,(.057,.03,2.243))
    wire.rod((0,0,-.67),(0,0,0),.027,ROPE,10)
    for i in range(5):
        z=-.07-i*.128
        with wire.at((0,0,z),(pi/2,0,pi*(i%2)/2)):
            wire.hoop((0,0,0),.043,.011,BRONZE,12,6)

    weight=Batch('EastDykePlummet74',g,(.057,.03,1.59))
    weight.turn((0,0,0),[(-.315,.114),(-.255,.159),(-.084,.156),
                          (-.014,.088),(.034,.05)],PATINA,12)
    weight.disk((0,0,-.24),.163,.047,BRONZE,14,.014)
    weight.rod((-.04,-.159,-.18),(.036,-.159,-.18),.017,CHALK,9)

    tag=Batch('EastDykeOrder74',g,(-.195,-.191,1.79))
    # The old closure face literally crosses the stamped white wayleave.
    # It is a hinged wooden cheek, not a sprite or a metal gate in the path.
    tag.rod((.006,0,0),(-.09,0,-.036),.063,OLD,11)
    with tag.at((-.24,-.002,-.32),(pi/2,0,0)):
        tag.plate([(-.22,-.24),(.193,-.238),(.232,-.181),(.203,.25),
                   (-.23,.236)],-.047,.052,PINE)
        tag.rod((-.172,-.155,.059),(.157,.172,.046),.031,BRONZE,10)
        tag.rod((.153,-.152,.056),(-.153,.161,.048),.026,WAX,10)
    tag.disk((-.104,.0,-.065),.052,.048,PATINA,12,.008)

    tally=Batch('EastDykePassTall74',g,(-.443,-.123,1.42))
    with tally.at((0,0,0),(pi/2,0,0)):
        tally.plate([(-.155,-.26),(.152,-.25),(.184,-.177),(.188,.188),
                     (.112,.296),(-.138,.276),(-.189,.173)],-.051,.043,CHALK)
        tally.rod((-.104,.108,.052),(.107,.111,.052),.021,'b29c76',9)
        for a in ring(12)[:7]:
            p=xy(a,.093,.053);q=xy(a+.43,.093,.053)
            tally.rod((p[0],p[1]-.127,p[2]),(q[0],q[1]-.127,q[2]),.016,WAX,9)
    tally.rod((0,0,.286),(0,.024,.468),.015,ROPE,8)
    return g


def marker():
    g=Group('EastDykeSaltTurn74')
    bed=Batch('EastDykeTurnCoping74',g)
    bed.plate([(-.64,-.984),(.32,-1.03),(.61,-.798),(.603,.67),
               (.43,.914),(-.556,.812),(-.648,.384)],.013,.081,STONE)
    # Split slip in the deck, long enough to still read in the low phone
    # camera. The same broad seam continues past the nose into the true turn.
    for plate in [
        [(-.276,-.884),(.01,-.944),(.337,-.651),(.305,-.485),(.116,-.444),(-.277,-.745)],
        [(.117,-.362),(.305,-.394),(.363,-.208),(.277,.039),(.096,.027),(.132,-.177)],
        [(-.026,.105),(.163,.118),(.066,.362),(-.251,.694),(-.453,.654),(-.364,.462)],
    ]:
        bed.plate(plate,.08,.111,CHALK)
    for i in range(4):
        y=-.53+i*.202
        bed.rod((-.595,y,.088),(-.484,y+.065,.09),.012,EDGE,8)
    bed.rod((.475,-.79,.092),(.55,-.703,.095),.016,BRONZE,8)
    pin=Batch('EastDykeTurnPin74',g,(-.527,.128,.121))
    pin.turn((0,0,0),[(0,.13),(.057,.165),(.132,.13),(.38,.085),(.47,.123)],DEEP,11)
    pin.hoop((0,0,.427),.118,.018,BRONZE,16,7)
    pin.rod((0,0,.409),(0,-.063,.669),.034,EDGE,11)
    pin.rod((-.033,-.066,.644),(.045,-.061,.647),.038,CHALK,10)
    return g

def models():
    return [gate(),marker()]
