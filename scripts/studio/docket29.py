"""One carved ink-press and the unclaimed receipt at the Registry."""
from pottery import *
BASALT="36404a"
BASALT_WET="50706d"
BAMBOO="877057"
INK_DARK="30283a"
INK_RED="853c34"
BRONZE="b3895c"
RAG="d2c89e"
MARROW="cccaaa"

def press():
    r=Group('DocketPrintingPress')
    base=Batch('DocketFoot',r)
    edge=[(-.996,-.709),(.716,-.795),(.894,-.563),(.932,.561),(.691,.734),(-.833,.687),(-.988,.361)]
    base.plate(edge,0,.202,BASALT)
    base.plate([(x*.934,y*.932) for x,y in edge],.202,.334,BASALT_WET)
    for x in [-.623,.613]:
        base.tube([(x,.122,.277),(x*.92,.176,.658),(x*.859,.198,1.022),(x*.968,.145,1.581),(x*.89,.027,1.874)],.086,BAMBOO,12)
        base.hoop((x,.153,.559),.092,.017,BRONZE,16,8)
        base.rod((x,-.566,.34),(x*.88,.151,.491),.049,BRONZE,10,.034)
    timbers=Batch('DocketBeam',r,(0,.05,1.803))
    timbers.tube([(-.741,-.043,-.091),(-.445,-.05,.083),(-.041,-.069,.109),(.476,-.089,.081),(.793,-.143,-.119)],.098,INK_DARK,13)
    h=Batch('DocketPointer',r,(.081,-.068,1.742))
    h.turn((0,0,0),[(0,.089),(.058,.115),(.124,.091),(.179,.083),(.217,.059)],BRONZE,20)
    h.rod((-.096,0,.087),(.646,-.359,.021),.038,BAMBOO,10)
    h.ball((.632,-.351,.023),(.071,.039,.064),INK_RED)
    block=Batch('DocketMovingSeal',r,(0,-.069,.898))
    block.rod((0,-.018,.061),(0,-.018,.84),.045,BRONZE,12)
    block.plate([(-.3,-.293),(.258,-.262),(.276,.216),(-.234,.261)],-.02,.206,INK_RED)
    for xx in [-.194,.177]:
        block.rod((xx,-.223,-.025),(xx,.19,-.024),.02,BRONZE,8,.012)
    o=Batch('DocketHolds',r)
    for x in [-.668,.601]:
        o.tube([(x,.449,.498),(x*.972,.546,.681),(x*.914,.512,.798)],.036,INK_RED,10)
        o.rod((x,.32,.338),(x*.938,.537,.422),.038,BRONZE,8)
    return r

def wound():
    root=Group('DocketReceipt')
    a=Batch('DocketReceiptSlate',root)
    p=[(-.697,-.439),(.673,-.519),(.797,-.268),(.786,.281),(.447,.447),(-.617,.425),(-.814,.186)]
    a.plate(p,0,.139,BASALT)
    a.plate([(x*.93,y*.914) for x,y in p],.139,.174,BASALT_WET)
    leaf=Batch('DocketProofPaper',root,(.024,-.037,.175))
    leaf.plate([(-.54,-.27),(.482,-.313),(.511,.214),(.168,.247),(.084,.194),(-.086,.246),(-.481,.296)],0,.035,RAG)
    for i in range(6):
        col=INK_RED if i==4 else [INK_DARK,BRONZE,INK_DARK][i%3]
        xx=-.375+i*.119
        l=.211+.08*(i%3)
        leaf.rod((xx,-.175,.038),(xx+.029,l,.039),.015,col,8,.012)
    leaf.rod((-.412,-.157,.04),(.413,-.168,.041),.014,MARROW,10,.009)
    return root

def models():
    return [press(),wound()]
