"""Folded kite. The neutral face looks south (-Y)."""
from fittings import *

def eyes(b,x,y,z,r,iris=FIRE):
    for sign in (-1,1):
        with b.at((x*sign,y,z),(pi/2,0,.473*sign)):
            b.ball(ZERO,(r,r*1.083,r*.617),INK,14,8)
            b.hoop(ZERO,r,.15*r,GOLD,20,6)
            b.ball((0,0,r*.424),(r*.624,r*.685,r*.337),iris,12,6,glow=.819)
            b.ball((-.119*r,.156*r,.728*r),(.269*r,)*3,WHITE,8,5,glow=.91)

def fan_leaf(b,pts,col,ink=BRASS):
    b.plate(pts,-.023,.023,col)
    b.tube([(x,y,0) for x,y in pts],.024,ink,5,True)

def kite(parent):
    # Folded crane in lacquered red. V-shaped, articulated paper fans carry a poem.
    root=Group('Crane',parent)
    b=Batch('CraneBody',root)
    with b.at(rot=(pi/2,0,0)):
        b.turn((0,0,0),[(-.735,.086),(-.38,.287),(.032,.364),(.421,.226),(.52,.185)],PORCELAIN,8)
        for z,r in [(-.546,.202),(-.355,.307),(-.051,.371),(.159,.348),(.42,.239)]: b.hoop((0,0,z),r,.024,GOLD,12)
    b.tube([(0,-.389,.074),(0,-.568,.328),(0,-.623,.682),(0,-.768,.764)],.172,RED,8)
    b.ball((0,-.768,.787),(.291,.339,.291),WHITE,10,6)
    b.ball((0,-.759,1.045),(.194,.243,.072),RED,10,5)
    b.rod((0,-1.001,.714),(0,-1.737,.516),.173,INK,6,r2=.008)
    eyes(b,.21,-.913,.815,.119)
    for sign in (-1,1):
        for j in range(3):
            b.rod((sign*.069,-.682,.965),(sign*(.17+j*.104),-.146,1.349-j*.1),.079,GOLD,5,r2=.009)
        b.tube([(sign*.142,.213,-.291),(sign*.144,.422,-.522),(sign*.268,.732,-.61)],.037,INK)
        b.rod((sign*.266,.712,-.601),(sign*.254,.996,-.534),.051,BRASS,6,r2=.011)
        with b.at((0,.613,.027),(.346,0,0)):
            b.plate([(0,-.236),(.411*sign,.392),(.35*sign,1.367),(0,.712)],-.039,.056,RED)
            b.rod((0,-.236,.061),(.35*sign,1.367,.062),.027,GOLD)
    b.finish()
    for side,sign in [('L',-1),('R',1)]:
        wing=Batch('CraneWing'+side,root,(.212*sign,-.083,.131))
        with wing.at(rot=(.297,-sign*.165,0)):
            for i in range(8):
                a=(i-2.8)*.221
                r=2.268-.129*abs(i-2)
                pts=[(0,0),(.77*sign*r*cos(a-.134),.77*r*sin(a-.134)),
                     (sign*r*cos(a),r*sin(a)),(.862*sign*r*cos(a+.126),.862*r*sin(a+.126))]
                with wing.at((0,0,-i*.043),rot=(.04*i,0,0)):
                    fan_leaf(wing,pts,WHITE if i%2 else 'f9c690',COPPER)
                    wing.plate([(xx,yy) for xx,yy in pts[1:]],.029,.051,RED if i!=6 else BLUE)
                    wing.rod(ZERO,(pts[2][0],pts[2][1],.068),.026,BRASS,5)
            wing.ball((sign*.34,0,.177),(.366,.523,.177),RED,9,5)
            wing.hoop((sign*.341,0,.347),.217,.027,GOLD,12)
        wing.finish()
    tail=Batch('CraneRibbon',root,(0,1.563,.296))
    with tail.at(rot=(.6,0,0)):
        tail.hoop(ZERO,.371,.052,GOLD,20)
        tail.ball(ZERO,.191,LIGHT,12,6,glow=.88)
        for sign in (-1,1):
            with tail.at((sign*.312,.167,0),rot=(0,0,-sign*.314)):
                tail.plate([(-.086,0),(.097,0),(.146,1.117),(-.189,.826)],-.024,.021,RED)
    tail.finish()
    return root
