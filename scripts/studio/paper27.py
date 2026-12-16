"""Build originals for the paper crossing: sprung weir and folding demonstration."""
from pottery import *
PAPER="eee5ca"
RIM="b79776"
WET="304f4d"
WOOD="534036"
BRONZE="967257"
SEAL="a55d49"
INKGREEN="283e41"

def weir():
    g=Group('RiverPaperWeir')
    y=Batch('WeirTimbers',g)
    # Bowed reed bows lap into visible copper saddle shoes; ropes sag.
    for x in [-1.91,1.79]:
        y.turn((x,.52,0),[(0,.389),(.056,.5),(.145,.472),(.208,.317)],WET,24)
        y.tube([(x,.52,.17),(x*.984,.509,.548),(x*.936,.432,1.04),(x*.871,.388,1.503)],.133,WOOD,12)
        y.hoop((x,.513,.248),.213,.023,BRONZE,20,8)
    y.tube([(-2.041,.38,1.396),(-1.518,.423,1.619),(-.631,.464,1.704),(.311,.42,1.685),(1.139,.334,1.604),(1.961,.28,1.393)],.106,WOOD,14)
    y.tube([(-1.818,.504,1.21),(-1.173,.552,1.051),(-.235,.609,.965),(.785,.55,1.025),(1.702,.482,1.249)],.032,BRONZE,10)
    for x in [-1.412,-.689,.021,.695,1.371]:
        y.rod((x,.445,1.562-.083*abs(x)),(x,.426,.993+.111*abs(x)),.011,RIM,8,.007)
    blades=[(-1.276,-.617,1.47,.23),(-.299,-.544,1.566,.272),(.687,-.622,1.526,.212)]
    for i,(x,yy,z,w) in enumerate(blades):
        leaf=Batch('WeirSheet'+str(i),g,(x,yy+.99,z))
        leaf.plate([(-w,-.027),(w,-.031),(w-.011,.044),(.088,.068),(-w+.04,.029)],-.52+i*.052,0,PAPER)
        leaf.rod((-w+.044,-.036,-.042),(w-.018,-.028,-.077),.014,RIM,8,.007)
        for j in range(i+1):
            leaf.rod((-.165+j*.061,-.044,-.161-j*.029),(-.098+j*.079,-.043,-.337+j*.021),.014,INKGREEN,8,.009)
    return g

def fold():
    g=Group('RiverFoldLesson')
    rock=Batch('PaperLessonSlate',g)
    stone=[(-2.29,-.744),(-1.675,-1.029),(.477,-.992),(2.273,-.748),(2.363,.521),(1.874,.752),(-.733,.768),(-2.08,.633)]
    rock.plate(stone,0,.118,WET)
    rock.plate([(x*.977,y*.947) for x,y in stone],.118,.181,INKGREEN)
    t=Batch('PaperLessonGuide',g)
    for side in [-1,1]:
        for i in range(3):
            x=(i*.508+.633)*side
            t.plate([(x-.125,-.541+.053*i),(x+.191,-.498+.05*i),(x+.23,.394-i*.064),(x+.044,.517-i*.018),(x-.145,.369-i*.027)],.18,.197,["547572","8f977f","7c8b7b"][i])
    shim=[(-.736,-.281),(.703,-.276),(.786,.248),(.343,.303),(-.685,.227)]
    p=Batch('RiverLessonLeaf',g,(0,0,.207))
    p.plate(shim,0,.029,PAPER)
    p.rod((-.665,-.186,.027),(.622,-.178,.029),.012,RIM,10)
    p.rod((-.621,.083,.031),(-.114,.154,.031),.011,INKGREEN,8)
    for yy in [-.058,.075]:
        c=Batch('RiverShoreFold'+str(yy>0),p.node,(0,yy,.013))
        c.plate([(-.682,-.03),(.737,-.025),(.693,.041),(-.684,.039)],0,.012,SEAL)
    return g

def models():
    return [weir(),fold()]
