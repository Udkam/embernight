"""The Iron Lung's water-driven stitch table, feed, and folded witness."""
from pottery import *
from math import sin, cos, pi
BASE='2c3b40'
DARK='324b4f'
PAINT='467776'
OXIDE='8a6e56'
COPPER='b0825d'
RIM='d9ba8d'
PAPER='e8ddbe'
THREAD='dac389'
WARM='9d5e4d'
INK='554a38'

def stitch():
    g=Group('LungStitch82')
    bench=Batch('LungStitchBed82',g)
    bench.plate([(-.81,-.53),(-.67,-.69),(.73,-.69),(.91,-.49),(.88,.53),(.69,.682),(-.713,.659),(-.846,.42)],.05,.113,BASE)
    for a in [-1,1]:
        x=a*.599
        bench.tube([(x,-.39,.11),(x,-.391,.22),(x,-.031,.559),(x,.29,.734),(x,.473,.773)],.056,DARK,11)
        bench.rod((x,-.43,.169),(x,.403,.17),.046,OXIDE,10)
    bench.plate([(-.78,-.38),(-.67,-.54),(.68,-.539),(.827,-.358),(.815,.386),(.661,.549),(-.714,.532),(-.806,.351)],.701,.787,OXIDE)
    bench.rod((-.663,-.417,.792),(.62,-.417,.792),.022,RIM,10)
    bench.rod((-.64,.416,.792),(.64,.416,.792),.025,RIM,10)
    # One continuous sprung neck above the paper bed, like a treadle
    # machine rather than a rectangular statue marker or hand-held tool.
    neck=Batch('LungStitchNeck82',g)
    neck.tube([(.52,0,.787),(.55,-.015,1.044),(.463,-.016,1.36),
               (.228,-.015,1.453),(-.081,-.016,1.462),(-.372,-.016,1.425),(-.511,-.021,1.349)],.102,DARK,14)
    neck.tube([(.601,-.054,.875),(.635,-.058,1.045),(.602,-.059,1.226),(.434,-.061,1.419),
               (.111,-.069,1.495),(-.116,-.076,1.503),(-.389,-.067,1.448)],.023,COPPER,10)
    neck.rod((-.523,-.008,.912),(-.519,-.008,1.297),.072,PAINT,12)
    neck.plate([(-.658,-.214),(-.266,-.214),(-.233,.175),(-.297,.219),(-.624,.201)],.787,.83,DARK)
    for side in [-1,1]:
        neck.rod((-.643,side*.181,.838),(-.295,side*.18,.839),.015,RIM,11)
    neck.turn((.19,-.046,1.502),[(0,.098),(.039,.109),(.073,.057),(.206,.05),(.244,.087),(.288,.067)],THREAD,16)
    neck.rod((.179,-.029,1.656),(-.481,-.074,1.368),.01,THREAD,8)

    wheel=Batch('LungStitchWheel82',g,(.69,.187,1.225))
    wheel.tube([(.294*cos(i*pi/16),0,.294*sin(i*pi/16)) for i in range(32)],.03,COPPER,9,closed=True)
    wheel.rod((0,-.172,0),(0,.06,0),.06,OXIDE,15)
    for j in range(5):
        a=j*2*pi/5
        wheel.rod((.035*cos(a),0,.035*sin(a)),(.286*cos(a),0,.286*sin(a)),.019,RIM,9)
    wheel.rod((.21,0,.161),(.21,.126,.161),.032,PAINT,13)

    treadle=Batch('LungStitchTreadle82',g,(.026,-.072,.179))
    treadle.plate([(-.31,-.374),(.33,-.379),(.382,-.247),(.291,.218),(-.263,.235),(-.346,-.014)],.014,.083,DARK)
    for j in range(5):
        x=(j-2)*.094;treadle.rod((x,-.302,.094),(x,.161,.095),.016,COPPER,9)
    treadle.rod((.295,.152,.061),(.463,.253,.308),.025,OXIDE,11)
    needle=Batch('LungStitchNeedle82',g,(-.517,.008,1.249))
    needle.rod((0,0,-.279),(0,0,.035),.021,RIM,9)
    needle.rod((-.005,0,-.295),(.073,0,-.315),.013,OXIDE,9)
    foot=Batch('LungSpareJoint82',g)
    foot.plate([(.221,.331),(.314,.255),(.614,.263),(.689,.411),(.49,.499),(.254,.483)],.793,.829,PAINT)
    foot.rod((.241,.376,.864),(.646,.379,.865),.032,RIM,11)
    foot.hoop((.518,.393,.905),.083,.019,COPPER,22,8)
    return g

def paper():
    g=Group('LungLetter82')
    b=Batch('LungLetterBody82',g)
    form=[(-.286,-.172),(-.137,-.181),(.267,-.169),(.289,.041),(.243,.15),(.083,.176),(-.277,.165)]
    b.plate(form,.011,.044,PAPER)
    b.plate([(-.228,-.136),(.026,-.102),(.253,-.141),(.147,-.019),(.013,.074),(-.198,-.01)],.048,.058,'b9a57e')
    b.rod((-.199,.106,.063),(.161,.127,.061),.009,INK,8)
    b.rod((-.143,.076,.064),(.14,.096,.068),.007,INK,8)
    b.turn((.026,-.021,.06),[(0,.046),(.018,.061),(.029,.048)],WARM,17)
    return g

def feed():
    g=Group('LungPaperFeed82')
    b=Batch('LungFeedBed82',g)
    b.plate([(-.127,.035),(.122,.043),(.116,.832),(.087,.968),(-.088,.97),(-.111,.807)],.013,.061,OXIDE)
    for x in [-.133,.133]:b.rod((x,.063,.072),(x,.957,.07),.018,THREAD,9)
    for k in range(4):
        y=.16+k*.235;b.rod((-.119,y,.092),(.119,y,.091),.024,PAINT,10)
    return g

def models():
    return [stitch(),paper(),feed()]
