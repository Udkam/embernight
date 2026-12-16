"""Medicine landing: lacquered local hardwood, patched cloth, and open joins."""
from pottery import *

WOOD='6e4934'
WORN='b99262'
COAL='222f37'
MOSS='67796c'
COPPER='b88a53'
TAR='263b44'
AMBER='ddb077'
CLOTH='986e4f'
PARCH='ddcba0'
ROPE='937d68'

def medicine():
    r=Group('EastMedicineAwning')
    b=Batch('EastMedicineAwningFrame',r)
    for x,y in [(-1.56,.49),(1.48,.52)]:
        b.turn((x,y,0),[(0,.163),(.15,.174),(.211,.153),(1.787,.142),(2.17,.116),(2.54,.12)],WOOD,11)
        b.turn((x,y,0),[(.019,.203),(.112,.187),(.25,.177)],COAL,8)
        for i in range(3): b.hoop((x,y,1.64+i*.037),.133,.013,ROPE,14,7)
        b.rod((x,y,1.75),(x+(x<0)*.46-(x>0)*.51,.088,2.39),.093,WORN,9,.067)
        b.rod((x+.036,y,2.10),(x,y-.522,2.44),.099,WORN,12)
    b.rod((-2.06,.49,2.465),(1.964,.49,2.587),.101,WOOD,12)
    b.rod((-2.13,-.608,2.34),(2.08,-.593,2.36),.073,WORN,10)
    b.rod((-2.03,.499,2.77),(1.99,.50,2.837),.067,COAL,10)
    # Asymmetrical curved roofing built from an actual smooth seam, not
    # a rectangular cap. Lower front corners leave a line of sight under it.
    ridge=[(-2.09,-.13),(-1.625,.012),(-1.11,.139),(-.511,.243),(.048,.273),(.64,.213),(1.31,.132),(1.911,-.012),(2.19,-.12)]
    for i,(lo,hi) in enumerate([(-.864,-.67),(-.655,-.431),(-.411,-.124),(-.112,.211),(.226,.496),(.514,.724),(.742,.937)]):
        ripple=(i%3-1)*.061
        prof=[(x,y+ripple) for x,y in ridge]+[(x,y+ripple-.108) for x,y in reversed(ridge)]
        with b.at((0,0,2.677-.119*(lo+hi)/2),(pi/2,0,0)):
            b.plate(prof,lo,hi,[CLOTH,'7d563f','a36f45','875f4b'][i%4])
    for k in [0,2,5,7]:
        x,y=ridge[k]
        b.rod((x,-.891,2.673+y+.032),(x,.883,2.66+y-.121),.021,COPPER,8)
    for x in [-1.87,-1.35,.68,1.27]:
        b.rod((x,-.619,2.476),(x,-.659,2.63),.013,ROPE,7)
    cloth=Batch('EastMedicineFlap',r,(.91,-.566,2.506))
    with cloth.at(ZERO,(-pi/2,0,0)):
        cloth.plate([(-.428,0),(.424,-.016),(.372,.57),(.165,.663),(-.117,.634),(-.44,.528)],-.018,.024,'7e4b3c')
        cloth.rod((-.317,.491,.024),(.241,.515,.026),.026,PARCH,8)
        cloth.rod((-.276,.331,.022),(.234,.347,.024),.013,COPPER,8)
    lamp=Batch('EastMedicineHood',r,(-.963,-.572,1.936))
    lamp.rod((0,0,.541),(0,0,.219),.026,COPPER,10)
    lamp.turn(ZERO,[(-.316,.131),(-.217,.205),(.084,.213),(.165,.151)],AMBER,12)
    lamp.turn(ZERO,[(.148,.22),(.225,.308),(.291,.157),(.307,.064)],COPPER,14)
    lamp.hoop(ZERO,.221,.024,COAL,19,8)
    for side in [-1,1]:
        lamp.rod((side*.202,0,.151),(side*.155,0,-.227),.011,COAL,8)
    shelf=Batch('EastMedicineShelf',r,(.43,.394,.593))
    shelf.box((0,0,0),(1.605,.51,.117),WOOD,b=.038)
    shelf.rod((.95,.127,-.437),(.607,-.082,-.069),.055,WOOD,10,.047)
    shelf.rod((-.662,-.004,-.06),(.979,.124,-.062),.059,WORN,11,.051)
    shelf.rod((-.828,.107,-.535),(-.623,-.09,-.051),.049,WOOD,9,.041)
    for i,(x,sc,dy) in enumerate([(-.55,.91,-.075),(-.1,.75,.027),(.305,1.08,-.057)]):
        with shelf.at((x,dy,.035),ZERO,(sc,sc,sc)):
            shelf.turn(ZERO,[(.019,.146),(.052,.154),(.153,.198),(.348,.185),(.433,.104),(.464,.125)],['786657','91735a','59685e'][i],13)
            shelf.turn(ZERO,[(.447,.131),(.5,.109),(.524,.095)],WORN,10)
            shelf.hoop((0,0,.403),.124,.014,ROPE,17,7)
    return r

def coping():
    r=Group('MedicineCoping')
    g=Batch('MedicineCopingStone',r)
    for i,(x,y,w,d,h,c) in enumerate([(-2.18,-.37,.94,.58,.38,'5e726c'),(-1.37,-.41,.66,.65,.42,'607673'),(-.59,-.33,.87,.5,.483,'657572'),
        (.31,-.26,.85,.53,.454,'546d69'),(1.32,-.08,1.03,.48,.42,'62756e'),(2.164,.11,.61,.53,.368,'586b72')]):
        with g.at((x,y,-.108),(0,0,(-.016+i*.029))):
            g.plate([[-w*.5,-d*.41],[w*.379,-d*.528],[w*.516,-d*.241],[w*.451,d*.44],[-w*.369,d*.53],[-w*.537,d*.151]],0,h,c)
            g.rod((-w*.43,-d*.384,h-.076),(w*.427,-d*.388,h-.113),.024,WORN,8,.012)
            g.rod((-w*.47,-d*.419,.061),(w*.401,-d*.502,.074),.032,MOSS,9,.021)
    for x,h in [(-1.91,.751),(1.83,.693)]:
        g.turn((x,-.37,0),[(.147,.104),(.374,.106),(.61,.073),(h,.076)],WOOD,10)
        g.hoop((x,-.37,.473),.107,.017,ROPE,17,8)
    path=[(-1.91,-.412,.529),(-.85,-.397,.376),(.31,-.289,.351),(1.83,-.29,.516)]
    g.tube(path,.041,ROPE,8)
    return r

def models():
    return [medicine(),coping()]
