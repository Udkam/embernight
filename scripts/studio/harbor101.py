"""Anchored 1 m-scale working dock articles. No decorative tower array."""
from pottery import *

OAK='685140'
BARK='826347'
TAR='333e3f'
STONE='645f52'
BRASS='9a8255'
CORD='b8a37c'
RUST='84604c'
PARCH='c9ba93'
HARD='a99372'

def at_world(x,y,h=0):return (x,-y,h)

def hoist():
    g=Group('HarborDerrick101')
    b=Batch('HarborDerrickFootings101',g)
    posts=[(-1.79,69.53,4.21),(2.28,68.97,4.04)]
    for i,(x,y,z) in enumerate(posts):
        p=at_world(x,y)
        with b.at(p):
            b.loft([[(-.51,-.416,-.061),(.48,-.45,-.061),(.468,.447,-.061),(-.497,.441,-.061)],
                    [(-.38,-.37,.264),(.389,-.328,.264),(.367,.391,.264),(-.41,.337,.264)]],STONE)
            b.rod((0,0,.21),(-.14*(i-.5),.024,z),.233,OAK,8,.164)
            b.hoop((0,0,.551),.218,.034,TAR,10,7)
            b.hoop((0,.02,z-.29),.18,.024,TAR,10,7)
            b.tube([(-.098,-.187,1.04),(-.121,-.15,1.92),(-.132,-.133,3.55)],.021,BARK,6)
    for z in [3.91,3.63]:
        b.rod(at_world(-2.26,69.56,z),at_world(2.75,68.91,z+.052),.187,OAK,7,.134)
    b.rod(at_world(-1.80,69.53,2.01),at_world(-.71,69.38,3.85),.112,BARK,8)
    b.rod(at_world(2.28,68.97,1.91),at_world(1.09,69.13,3.86),.114,BARK,8)
    b.rod(at_world(.52,68.94,3.935),at_world(4.16,74.23,3.30),.201,OAK,8,.149)
    b.rod(at_world(.34,69.00,4.163),at_world(4.15,74.229,3.36),.063,TAR,9)
    b.rod(at_world(.47,69.11,2.63),at_world(2.69,72.04,3.61),.12,BARK,8,.084)
    p=at_world(4.16,74.23,3.26)
    q=Group('HarborLoadLine101',g,loc=p)
    d=Batch('HarborLoadCable101',q)
    d.tube([(0,0,-.128),(.009,.018,-.67),(.036,.007,-1.47),(.034,-.01,-2.27)],.034,CORD,9)
    d.tube([(.06,-.04,-2.168),(.112,-.084,-2.275),(.048,-.08,-2.40),(-.041,-.019,-2.516),
            (-.104,.057,-2.433),(-.081,.076,-2.342)],.037,BRASS,9)
    b.hoop(at_world(4.13,74.20,3.303),.195,.048,TAR,16,8)
    return g

def tally():
    g=Group('HarborTally101')
    b=Batch('HarborTallyAndWeights101',g)
    p=at_world(3.7,74.56,-1.28)
    with b.at(p,(0,0,-.18)):
        b.rod((0,0,-.044),(0,0,1.041),.12,TAR,8,.084)
        b.plate([(-.36,-.17),(.313,-.198),(.32,.15),(-.345,.182)],.653,.738,OAK)
        with b.at((-.071,.006,.938),rot=(pi*.23,.028,-.09)):
            b.plate([(-.226,-.13),(.244,-.15),(.249,.146),(-.236,.133)],-.052,.042,BARK)
            b.plate([(-.186,-.102),(.206,-.102),(.201,.093),(-.168,.107)],.043,.052,PARCH)
            for i,d in enumerate([-.061,-.014,.037,.072]):
                b.tube([(-.137,d,.058),(-.076,d+.004,.059),(.024+i*.034,d-.009,.06)],.012,TAR,7)
        b.turn((.177,.026,.733),[(0,.123),(.081,.139),(.225,.082),(.267,.072),(.269,.028)],BRASS,18)
    return g

def punt():
    g=Group('HarborPunt101')
    b=Batch('HarborPuntWood101',g)
    with b.at(at_world(5.98,75.66,-4.15)):
        low=[(-1.61,0),(-.91,-.28),(.98,-.263),(1.68,-.011),(1.06,.263),(-.94,.269)]
        lip=[(-2.17,-.03),(-.97,-.56),(.88,-.583),(2.12,-.124),(2.17,.133),(1.12,.55),(-.93,.525)]
        b.loft([[(*i,.05) for i in low],[(*i,.541) for i in lip]],OAK)
        b.plate([(.96*x,.89*y) for x,y in lip],.541,.570,TAR)
        b.tube([(*p,.576) for p in lip],.057,BARK,8,closed=True)
        for x,z in [(-.88,.646),(-.28,.621),(.84,.635)]:
            b.rod((x,-.39,z),(x,.39,z),.084,HARD,8)
        b.rod((-1.96,.09,.653),(-.65,.15,.71),.045,TAR,7)
        b.tube([(1.76,.204,.668),(1.66,.611,1.19),(1.55,.911,1.66),(1.08,1.27,2.25)],.028,CORD,8)
    return g

def models():return [hoist(),tally(),punt()]
