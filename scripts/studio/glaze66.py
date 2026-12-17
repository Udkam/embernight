"""One side of the joined kiln channel, authored on a metre-wide axis.
The game stretches the baked body to the surveyed length; walk collision is
unchanged. The missing cold stone part is modelled separately.
"""
from pottery import *
JADE='386f69'
WORN='91896d'
BLACK='293941'
BONE='c9c2a1'
IRON='6f5146'
GOLD='dea26c'
EMBER='ffc47c'


def canal():
    g=Group('KilnGlazeTrack66')
    # X from 0 to 1; Z-up. A hand-trimmed rim and inverted concave bed.
    dark=Batch('KilnRunnelWall66',g)
    dark.plate([(0,-.43),(.061,-.641),(.925,-.648),(1,-.421),(1,.439),
                (.934,.636),(.075,.644),(0,.423)],.002,.034,BLACK)
    for side in [-1,1]:
        body=Batch('KilnRunnelPorcelain'+('North' if side<0 else 'South')+'66',g)
        for i in range(5):
            x=.041+i*.187
            seam=.059+.011*sin(i*1.7)
            body.plate([(x,side*.347),(x+.147,side*.333),
                       (x+.182,side*.532),(x+.157,side*.696),
                       (x+seam,side*.699),(x+.019,side*.648)],
                        .013,.059+(i%2)*.011,JADE if i%3 else WORN)
        body.tube([(.068,.51*side,.071),(.378,.488*side,.075),
                   (.685,.521*side,.073),(.926,.497*side,.073)],.028,BONE,9)
        body.tube([(.061,.683*side,.072),(.516,.682*side,.079),
                   (.932,.683*side,.072)],.014,IRON,8)
    lips=Batch('KilnRunnelValve66',g)
    for x in [.052,.955]:
        lips.plate([(x-.04,-.53),(x+.014,-.475),(x+.042,-.248),
                    (x+.026,.486),(x-.025,.592)],.021,.072,IRON)
    ar=Batch('KilnAmberStage66',g)
    for x in [.215,.418,.622,.826]:
        ar.plate([(x-.045,-.273),(x+.036,-.263),(x+.106,0),
                  (x+.032,.259),(x-.045,.266),(x+.025,0)],.044,.059,GOLD,glow=.43)
    pulse=Batch('KilnGlazingHeat66',g)
    pulse.tube([(.044,-.115,.058),(.283,-.097,.057),(.477,-.119,.062),
                (.72,-.085,.051),(.947,-.111,.056)],.052,EMBER,9,glow=.72)
    pulse.tube([(.055,.144,.053),(.317,.158,.055),(.489,.122,.061),
                (.729,.136,.057),(.943,.126,.052)],.044,GOLD,9,glow=.76)
    return g


def quiet():
    g=Group('KilnColdStone66')
    body=Batch('KilnDryCrossing66',g)
    # Different silhouette and brighter mineral per piece, no heat texture.
    for x,v in [(-.8,-.035),(-.011,.057),(.78,-.112)]:
        body.plate([(x-.365,-.626+v),(x+.333,-.617-v),(x+.357,-.36),
                    (x+.363,.516),(x+.271,.611),(x-.351,.578),
                    (x-.371,.01)],.007,.05,BONE if x<-.2 else '9db3a1')
        body.tube([(x-.328,-.455,.064),(x-.147,-.395,.066),
                   (x+.212,-.451,.067),(x+.288,-.418,.062)],.013,JADE,8)
    for y in [-.529,.534]:
        body.rod((-.718,y,.05),(.726,y,.049),.019,WORN,9)
    inlay=Batch('KilnCrosswisePorcelain66',g)
    # Three broad crosswise chevrons interrupt the linear direction of the
    # heated grooves. The pale geometric break is legible without its tint.
    for y in [-.451,.004,.426]:
        inlay.plate([(-.385,y-.102),(0,y+.078),(.385,y-.101),
                     (.358,y-.019),(0,y+.184),(-.358,y-.018)],
                    .059,.076,'eace9e')
        inlay.tube([(-.354,y-.097,.079),(0,y+.065,.08),(.356,y-.092,.079)],.013,IRON,8)

    return g


def models():
    return [canal(),quiet()]
