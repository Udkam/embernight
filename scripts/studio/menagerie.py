"""An ink landscape stage for the fitted silhouette and jointed street cast."""
from inlets import *
from docklings import shears, puffer, ark, raft, tun
from silkplayers import brolly, koi, weaver
from inksouls import nib, leaf, hart

def display():
    root=Group('Vitrine')
    b=Batch('Inkwell',root)
    black='131923'
    b.box((0,4.35,2.78),(34,.198,14),'10202c')
    b.box((0,0,-.522),(29,11,.29),black)
    b.turn(ZERO,[(-.558,1.71),(-.278,1.802),(-.215,1.932),(-.113,1.89),(-.052,2.017),(-.018,1.977)],'162b39',68)
    for z,r,h in [(-.257,1.88,.033),(-.189,1.939,.012),(-.067,2.018,.013)]:
        b.disk((0,0,z),r,h,'ac7546',68)
    b.disk((0,0,-.014),1.945,.018,'244752',64)
    for r in [1.252,1.708,1.842]:
        b.hoop((0,0,-.004),r,.009,'bd9257',68,5)
    for j,a in enumerate(ring(36)):
        with b.at(rot=(0,0,a)):
            b.box((1.778,0,0),(.139 if j%3==0 else .039,.017,.006),'cf935b')
            b.plate([(1.456,0),(1.5,-.09),(1.57,.012),(1.5,.074)],-.006,.002,'3c6570')
            if j%3==0:
                b.rod((1.917,0,-.176),(1.955,0,-.176),.034,'cda972',7)
    # Accordion screen. Indigo hills, reeds and two white birds on the gilt edges.
    for j in range(-7,8):
        with b.at((j*1.187,3.42,0),(0,0,(-1)**j*.147)):
            b.box((0,0,2.883),(1.203,.08,6.68),['193642','193543','152c39'][j%3])
            for x in [-.582,.582]:
                b.box((x,-.066,2.76),(.015,.033,6.361),'35535d')
            with b.at((0,-.065,0),(pi/2,0,0)):
                for i in range(3):
                    v=.375+.183*i+.513*abs(sin(j*.478+i*1.657))+.151*abs(j)
                    b.plate([(-.57,-.541),(.57,-.541),(.57,v*.684),(.123,v*.56),(-.281,v),(-.46,v*.829),(-.57,v*.897)],
                            -.01*i,.06-.015*i,['112431','17313e','1e3c4b'][i])
                if abs(j)==2:
                    for i in range(7):
                        x=-.412+i*.126
                        h=.621+i*.133+.163*cos(i*4.69)
                        b.plate([(x,.067),(x-.028,h*.656),(x+.173,h),(x+.014,h*.664),(x+.025,.093)],
                                .083,.088,'48747c')
                        b.rod((x+.127,h-.073,.093),(x+.19,h+.064,.093),.011,FLAX,6)
    for j in [-1,1]:
        x=j*2.303
        b.rod((x,1.51,-.52),(x,1.51,.66),.052,black)
        for z,r in [(.46,.106),(.58,.182),(.923,.197),(.984,.127)]:
            b.disk((x,1.51,z),r,.035,'795337',14)
        b.turn((x,1.51,.577),[(0,.091),(.096,.144),(.25,.141),(.33,.086)],'ffb566',14,glow=.65)
        for a in ring(6):
            b.rod((x+.152*cos(a),1.51+.152*sin(a),.58),(x+.152*cos(a),1.51+.152*sin(a),.929),.011,black)
    # Two suspended fabric tails with eyelets, kept outside the turntable.
    for i in [-3,-2,2,3]:
        x=i*1.31
        h=1.321 if abs(i)==2 else .461
        with b.at((x,1.91,h),(pi/2,0,0)):
            b.plate([(-.319,4.36),(-.329,0),(0,.27),(.33,0),(.315,4.376)],-.02,.015,'5f2025')
            b.plate([(-.322,.209),(0,.512),(.322,.209),(.312,.17),(0,.451),(-.312,.17)],.021,.028,FLAX)
    return root

if __name__=='__main__':
    run({
        'Vitrine':display, 'Raft':raft, 'Tun':tun,
        'Shears':shears, 'Puffer':puffer, 'Ark':ark,
        'Brolly':brolly, 'Koi':koi, 'Weaver':weaver,
        'Nib':nib, 'Leaf':leaf, 'Hart':hart,
    })
