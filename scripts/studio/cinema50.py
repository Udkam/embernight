"""Cast brass perforated frames at the two actual edges of the cinema slit."""
from pottery import *

WOOD='70523e'; IRON='36404c'; BRONZE='be9160'; MASK='445e63'; CREAM='dfd3aa'
COAL='222e38'; GRAIN='504847'; LIGHT='ffd092'
def models():
 r=Group('CinemaFoldGate')
 base=Batch('CinemaFoldGateJamb',r)
 base.plate([(-.449,-.233),(-.298,-.369),(.245,-.331),(.436,-.224),(.485,.102),(.313,.299),(-.374,.298)],.006,.085,GRAIN)
 base.rod((-.24,-.062,.062),(-.251,.064,.539),.069,IRON,12,.046)
 base.rod((.256,-.051,.062),(.293,.057,.519),.06,IRON,11,.043)
 base.tube([(-.35,.032,.467),(-.3,.025,.748),(-.235,.048,.901),(-.114,.087,.934)],.041,BRONZE,11)
 base.tube([(.364,.039,.452),(.348,.041,.73),(.262,.05,.885),(.141,.081,.929)],.044,BRONZE,11)
 for x in [-.311,.318]:
    base.hoop((x,.03,.514),.084,.017,BRONZE,15,7)
    base.ball((x,-.103,.095),.069,COAL,12,7)
    base.rod((x,-.131,.121),(x,-.074,.187),.023,BRONZE,9,.015)
 leaf=Batch('CinemaFoldGateLeaf',r,(0,.086,.578))
 for k in range(3):
    y=.038*k
    deck=[(-.275,-.126+y),(-.192,-.171+y),(.206,-.156+y),(.293,-.067+y),(.25,.098+y),(-.192,.121+y)]
    leaf.plate(deck,.119*k,.112+.118*k,CREAM if k==2 else MASK)
 for x in [-.283,.299]:
    leaf.tube([(x,-.037,.002),(x*.977,-.048,.165),(x*.85,-.024,.298)],.029,BRONZE,10)
    for i in range(3):
       leaf.rod((x*.91,-.153+.033*i,.076+i*.091),(x*.77,-.095+.027*i,.104+i*.081),.017,COAL,8,.014)
 leaf.hoop((.012,-.087,.318),.124,.021,BRONZE,20,7)
 leaf.ball((.022,-.069,.346),.063,LIGHT,13,8)
 leaf.rod((-.213,-.038,.285),(.23,-.027,.286),.019,IRON,10,.014)
 return [r]
