"""Counterweights cut above a pocket for a single sheet of household paper."""
from pottery import *
RUST='8b5541'
TEAK='5b4242'
COPPER='b58658'
FINE='e8be85'
STONE='394957'
GLAZE='467179'
PAPER='e3d7ac'
DARK='1e2b35'
LIME='9cbabb'
def balance():
    root=Group('CounterPaperScale')
    a=Batch('ScaleRiversill',root)
    a.plate([(-1.63,-.52),(-1.4,-.72),(1.51,-.72),(1.69,-.37),(1.59,.52),(1.06,.69),(-1.34,.61),(-1.66,.38)],-.04,.08,STONE)
    a.tube([(-1.58,-.49,.06),(-1.02,-.608,.072),(.84,-.61,.066),(1.42,-.568,.07)],.049,COPPER,9)
    a.turn((0,.096,0),[(.04,.264),(.184,.336),(.248,.29),(.489,.254),(.67,.177),(.84,.126),(1.103,.187)],STONE,17)
    a.rod((-.32,.405,.104),(-.098,.113,.83),.057,RUST,10)
    a.rod((.32,.405,.104),(.098,.113,.83),.053,RUST,10)
    a.hoop((0,.096,.75),.151,.029,FINE,19,7)
    bar=Batch('ScaleLiftingBeam',root,(0,.096,1.01))
    bar.tube([(-1.234,-.012,-.089),(-.84,0,-.012),(-.451,0,.078),(0,0,.144),(.447,0,.122),(.821,.027,.005),(1.24,.005,-.084)],.067,COPPER,12)
    bar.ball((0,0,.067),.14,FINE,15,10)
    latch=Batch('ScaleTiller',root,(0,-.458,.328))
    latch.turn(ZERO,[(-.08,.154),(-.01,.188),(.107,.15),(.335,.09),(.43,.068)],TEAK,15)
    latch.tube([(0,0,.356),(0,-.168,.54),(0,-.231,.754)],.039,COPPER,9)
    latch.ball((0,-.234,.754),.078,LIME,12,9)
    for sign in [-1,1]:
        cargo=Batch('ScaleCounterBowl'+('Paper' if sign<0 else 'Metal'),bar.node,(sign*1.1,0,0))
        for spin in [(.14,0),(-.14,0),(0,.144)]:
            cargo.rod((spin[0]*.3,spin[1]*.3,-.075),(spin[0],spin[1],-.59),.012,FINE,7)
        cargo.turn(ZERO,[(-.655,.096),(-.603,.188),(-.574,.25),(-.542,.253),(-.563,.203)],RUST,17)
        cargo.hoop((0,0,-.546),.239,.02,COPPER,20,7)
        if sign<0:
            cargo.plate([(-.148,-.105),(.144,-.096),(.144,.147),(-.126,.144),(-.157,.1)],-.554,-.538,PAPER)
            for j in range(3):
                x=-.1+j*.074;cargo.rod((x,-.076,-.529),(x+.013,.099,-.528),.006,RUST,7)
        else:
            cargo.turn(ZERO,[(-.556,.122),(-.522,.138),(-.385,.108),(-.353,.09)],DARK,16)
            cargo.hoop((0,0,-.365),.062,.017,FINE,17,7)
    return root
def models():
    return [balance()]
