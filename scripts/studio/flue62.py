"""Pottery over the fixed air throats of the Flint Ox arena.

All footsteps can pass the flush grates. Their actuated shutters stay below
ankle height: positioning difficulty belongs to the bull, not fake collisions.
"""
from pottery import *
BISQUE="a47252"
RIM="bd8865"
GLAZE="5b6b62"
SOOT="29363b"
IRON="474341"
PATINA="77634d"
SAND="dcba8b"
HEAT="f2b76c"
CREAM="ffdda1"

def edge():
    g=Group('FlueMouth62')
    frame=Batch("FlueBowlTiles62",g)
    frame.turn((0,0,0),[(0,1.55),(.025,1.485),(.083,1.317),(.102,1.228)],BISQUE,50)
    frame.turn((0,0,.044),[(0,1.211),(.032,1.192),(.066,1.088),(.085,1.068)],SOOT,43)
    frame.hoop((0,0,.115),1.158,.043,PATINA,44,8)
    for i in range(10):
        a=i*2*pi/10
        n=(sin(i*4.7)*.012)
        frame.sector((0,0,.086),1.252,1.526+n,a+.035,a+.545,0,.077,
          [GLAZE,BISQUE,RIM,BISQUE,IRON][i%5],6)
        if i%2:
            frame.rod(xy(a+.177,1.291,.154),xy(a+.232,1.476,.144),.019,SAND,9,.008)
        for k in [.145,.43]:
            frame.ball(xy(a+k,1.295,.151),.027,IRON,8,5)
    ink=Batch("FlueClosedBars62",g)
    for i in range(-3,4):
        x=i*.266
        q=(.92**2-x*x)**.5
        ink.tube([(x,-q,.146),(x+.027,-.353*q,.159),(x-.023,.527*q,.157),(x,+q,.146)],.047,IRON,9)
    for side in [-1,1]:
        ink.tube([(-.851,side*.43,.148),(-.366,side*.522,.155),(.857,side*.451,.146)],.032,PATINA,9)
    coal=Batch("FluePressureLight62",g,(0,0,.123))
    for i in range(-2,3):
        x=i*.293
        q=(.811**2-x*x)**.5
        coal.tube([(x,-q,.0),(x+.021,.044,.007),(x-.011,+q,0)],.037,[HEAT,CREAM][i%2],8,glow=.31)
    for s in [-1,1]:
        # Pressed dark glazed shutters; a survivor can step across them.
        lid=Batch("FlueShutter"+("Near" if s<0 else "Far")+"62",g,(0,s*.675,.174))
        hull=[(-.72,-.175*s),(-.795,.102*s),(-.548,.32*s),(-.159,.423*s),(.308,.416*s),
          (.647,.309*s),(.806,.142*s),(.745,-.141*s),(.447,-.183*s),(-.255,-.188*s)]
        lid.plate(hull,-.021,.052,GLAZE)
        lid.tube([(x,y,.061) for x,y in hull[1:7]],.018,RIM,9)
        lid.rod((-.63,-.122*s,.078),(.639,-.115*s,.076),.026,IRON,11)
        for i in range(-2,3):
            x=i*.252
            lid.tube([(x-.069,.118*s,.061),(x,.169*s,.063),(x+.061,.128*s,.062)],.014,PATINA,8)
    return g

def models():
    return [edge()]
