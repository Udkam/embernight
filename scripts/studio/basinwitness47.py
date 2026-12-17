"""Three distinct, hand-worked reminders of the chosen upper-city passage."""
from pottery import *

WET="334444"
WOODS="735345"
LEAF="e3d5a8"
TICKET="cfab78"
FORGE="9d6349"
OLD="49736c"
GILT="c49a5e"
CLAY="394c63"
THREAD="b25743"

def tickets():
 r=Group('BasinWetTickets')
 crate=Batch('BasinTicketRack',r)
 # Three low slats and a high ash bar keep the white silhouettes legible.
 for side in [-1,1]:
    x=side*.593
    crate.box((x,.07,.059),(.30,.689,.118),WET,b=.047)
    crate.rod((x,-.057,.125),(x*.942,.095,.945),.074,WOODS,10,.029)
    crate.hoop((x*.981,.007,.435),.083,.023,FORGE,14,7)
    crate.rod((x,-.18,.18),(x*.91,.024,.666),.032,OLD,8,.012)
    crate.ball((x*.952,.099,.956),.093,GILT,10,7)
 crate.tube([(-.61,.073,.953),(-.37,.117,1.019),(0,.139,.995),(.361,.091,.975),(.606,.087,.956)],.043,WOODS,12)
 for y in [-.136,.012,.136]:
    crate.rod((-.607,y,.167),(.567,y+.039,.224),.042,WET,9,.016)
 for i,(x,pigment,tag) in enumerate([(-.298,LEAF,'A'),(.236,TICKET,'B')]):
    q=Batch('BasinTicketLeaf'+tag,r,(x,.104,.974))
    points=[(-.199,-.068),(.175,-.079),(.193,.046),(.094,.054),(.067,.101),(-.177,.067)]
    q.plate(points,-.658,-.055,pigment)
    q.tube([(-.063,.003,-.024),(-.067,.031,.028),(.079,.042,.018),(.084,-.004,-.118)],.024,THREAD,8)
    q.tube([(-.151,-.111,-.576),(.019,-.124,-.607),(.161,-.103,-.589)],.011,THREAD,8)
    for k in range(4):
        z=-.58+k*.127
        q.tube([(-.121,-.094,z),(-.041,-.099,z-.04),(.069,-.087,z-.014),(.131,-.083,z-.034)],.009,WET,7)
    q.rod((-.089,-.085,-.45),(-.092,-.093,-.26),.013,CLAY,9,.005)
    if i==0:
        q.ball((.137,-.093,-.521),.035,GILT,9,6)
    else:
        q.rod((.135,.059,-.564),(.287,.072,-.697),.024,THREAD,8,.009)
 return r

def horn():
 r=Group('BasinReplyHorn')
 stand=Batch('BasinReplyHornBench',r)
 stand.plate([(-.704,-.53),(.626,-.49),(.837,.063),(.642,.502),(-.587,.494),(-.818,.062)],0,.105,WET)
 for side in [-1,1]:
    x=side*.513
    stand.turn((x,.092,.103),[(0,.108),(.094,.149),(.251,.084),(.39,.097)],WOODS,14)
    stand.hoop((x,.103,.477),.109,.024,GILT,15,7)
 arm=Batch('BasinReplyHornCopper',r)
 arm.tube([(-.557,.114,.47),(-.52,.092,.698),(-.24,.026,.822),
    (.133,-.041,.814),(.432,-.093,.707),(.683,-.177,.741)],.173,OLD,18)
 for x,z,rim in [(-.434,.838,.141),(-.14,.96,.173),(.041,.982,.194)]:
    arm.rod((x,.015,z-.138),(x,-.037,z+.055),.071,FORGE,12,.018)
    arm.hoop((x,-.036,z+.068),rim*.54,.024,GILT,18,7)
 mouth=Batch('BasinPipePetal',r,(.638,-.186,.732))
 with mouth.at(ZERO,(pi/2,.154,pi*.452)):
    mouth.turn(ZERO,[(-.172,.112),(-.12,.157),(-.025,.184),(.079,.291),(.096,.339),(.158,.324),(.202,.264)],FORGE,24)
    mouth.hoop((0,0,.15),.329,.036,GILT,26,8)
    mouth.hoop((0,0,.115),.283,.024,WET,25,7)
 for x,y,z in [(.219,-.121,.901),(.206,-.198,1.008),(.254,-.173,1.115)]:
    arm.ball((x,y,z),.037,LEAF,10,6)
 return r

def seat():
 r=Group('BasinEmptySeat')
 stool=Batch('BasinSeatOldWood',r)
 for i,(x,y) in enumerate([(-.38,-.30),(.39,-.266),(.022,.439)]):
    stool.tube([(x*1.32,y*1.244,.049),(x*1.15,y*.201,.179),(x,y*.91,.54)],.082,WOODS if i!=2 else WET,10)
    stool.box((x*1.34,y*1.29,.044),(.225,.226,.083),CLAY,b=.031)
    stool.hoop((x*.99,y*.96,.521),.093,.017,GILT,16,8)
 stool.rod((-.33,-.24,.25),(.02,.16,.273),.027,FORGE,8,.012)
 stool.rod((.02,.16,.273),(.362,-.245,.271),.025,FORGE,8,.012)
 stool.rod((.362,-.245,.271),(-.34,-.28,.263),.026,FORGE,8,.012)
 pol=[(-.497,-.265),(-.478,-.374),(.146,-.412),(.538,-.223),(.495,.128),(.323,.356),(-.467,.383),(-.562,.096)]
 stool.plate(pol,.506,.627,WOODS)
 for a in [-.31,-.136,.09,.269]:
    stool.tube([(a,-.303,.632),(a+.033,-.109,.634),(a-.021,.111,.638),(a+.003,.307,.633)],.015,FORGE,8)
 cloth=Batch('BasinSeatCloth',r,(-.442,.134,.556))
 cloth.plate([(-.035,-.193),(.117,-.241),(.205,.034),(.114,.193),(-.069,.155)],-.37,-.034,CLAY)
 cloth.rod((-.061,-.178,-.031),(.09,.029,-.02),.024,THREAD,8)
 return r

def models():return [tickets(),horn(),seat()]
