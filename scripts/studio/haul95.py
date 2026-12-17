"""A split tide stump, wedge and two splice bands inside the original collider."""
from pottery import *

END='876959'
SAP='a68568'
GRAIN='594748'
WET='495455'
OXIDE='656057'
TAN='c0a17a'
PALE='b48e65'
THREAD='af986e'
COP='83755e'

def models():
    root=Group('GroveSnagPost95')
    b=Batch('GroveSnagTimber95',root)
    n=14
    rings=[[(cos(a)*r*(1+.13*cos(3*a+.74)),sin(a)*r*(1+.095*sin(5*a)),h)
            for a in ring(n)] for r,h in [(.98,.013),(.745,.243),(.65,.732),(.606,.842)]]
    b.loft(rings,WET)
    # Radial ribs break irregularly and draw toward the old split.
    for i,a in enumerate(ring(n)):
        d=.664+.057*cos(a*3)
        x,y=cos(a),sin(a)
        end=.795+.136*sin(a*2.7-.3)
        b.tube([(x*.92,y*1.01,.058),(x*(d+.053)+.037,y*d,.293),
                (x*(d-.039)-.011,y*(d-.071),.491),(x*(d-.04),y*(d-.058),end)],
                .071+(i%4)*.007,GRAIN if i%3 else SAP,7)
    b.plate([(-.566,.05),(-.468,-.38),(-.165,-.527),(.119,-.47),(.26,-.238),(.234,-.064),
             (.372,.122),(.177,.447),(-.21,.522),(-.584,.292)],.819,.894,END)
    b.plate([(.29,-.423),(.51,-.238),(.612,.059),(.516,.334),(.24,.523),(.347,.188),(.273,.027),(.347,-.199)],
             .832,.921,SAP)
    split=[(.274,-.374,.923),(.156,-.194,.929),(.24,-.087,.931),(.142,.069,.916),(.266,.191,.914),(.179,.342,.91)]
    b.tube(split,.019,GRAIN,7)
    for r,q in [(.23,.394),(.34,.51),(.45,.62)]:
        b.tube([(-.071+r*cos(v),.061+r*.9*sin(v),.901) for v in [q+j*.408 for j in range(11)]],.015,TAN,6)
    for a in [-2.483,-1.043,1.92]:
        b.rod((.64*cos(a),.64*sin(a),.06),(.965*cos(a),.963*sin(a),.026),.085,GRAIN,8,.047)
    # Repairs left a real collar that a taut snare could catch on.
    for j,k in enumerate([.371,.412,.488]):
        b.tube([(.715*cos(a),.682*sin(a),k+.042*sin(a-.37*j)) for a in ring(24)],
                .032 if j==1 else .024,THREAD if j!=1 else COP,7,closed=True)
    b.tube([(.661,-.302,.471),(.729,-.442,.457),(.8,-.539,.316),(.778,-.581,.178)],.046,TAN,8)
    b.tube([(.643,-.265,.414),(.602,-.263,.64),(.615,-.206,.736)],.056,OXIDE,8)
    b.ball((.635,-.231,.615),(.082,.091,.073),COP,9,5)
    yield root
