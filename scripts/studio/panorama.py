"""River view of the prologue city. One near ferry and three separate
architectural depth planes beneath a mechanical eclipse."""
from city import *


def district(b, x, y, low, high, r, variant, dice):
    warm=variant%4!=0
    stone=['213347','17293e','1e3446','192943','212944'][variant%5]
    with b.at((x,y,0)):
        blocks=4 if variant%3==0 else 8
        b.turn(ZERO,[(low,r*1.14),(high-4.3,r),(high-3.7,1.08*r),(high-3.4,.88*r),
                     (high-.72,.87*r),(high-.18,1.03*r),(high,r*.96)],stone,blocks)
        b.disk((0,0,high-.28),r*1.096,.184,REED,blocks)
        b.disk((0,0,high-3.53),r*1.102,.221,BRICK,blocks)
        b.turn((0,0,high),[(0,r*1.31),(.23,r*1.218),(.48*r,r*.722),
                             (r,r*.396),(r*2.167,.141), (r*2.832,.032)],'152437',8)
        b.ball((0,0,high+2.393*r),(.18,.18,.286),BRASS,7,5)
        for u in range(-1,2):
            with b.at(rot=(0,0,u*.713)):
                b.box((0,-r*.853,high-1.926),(.37*r,.171,2.064),INK)
                c='ee9450' if warm else '64c9bd'
                b.box((0,-r*.946,high-1.822),(.121*r,.029,1.497),c,glow=dice.uniform(.591,.957))
                for k in range(3):
                    if high-5.813-2*k<=low:break
                    if dice.random()<.263:continue
                    b.box((0,-r,high-4.883-2*k),(.151*r,.129,.587),c,glow=dice.uniform(.264,.88))
        if variant%3==1:
            for s in (-1,1):
                h=high-1.261
                b.rod((r*s*.91,0,h-3.921),(r*s*.91,0,h),r*.286,BRICK,7)
                b.rod((r*s*.91,0,h),(r*s*.91,0,h+2.21),r*.318,INK,6,r2=.02)


def panorama():
    root=Group('Nocturne')
    b=Batch('HighCity',root)
    dice=Random(71064)
    # Far skyline and a second row of slate ridges.
    for layer in range(2):
        top=6.736-2*layer
        for i in range(-12,13):
            x=i*(3.971 if layer==0 else 3.662)+(1.41 if layer else 0)
            y=dice.uniform(23,27) if layer==0 else dice.uniform(15,21)
            h=top+dice.uniform(-4.727,4.528)+1.35*cos((i+.66)*1.124)
            if abs(x)<7.1:h-=4.218
            district(b,x,y,-19,h,dice.uniform(.87,1.916),i+layer,dice)
    # The sanctuary towers rest on the piers of a submerged viaduct.
    for side in (-1,1):
        for k in (0,1):
            x=side*(6.81+k*2.215)
            h=(13.231-3.81*k)
            district(b,x,10.75+k*1.679,-17,h,1.247+.182*k,2+k,dice)
            b.rod((x,10.413,h+2),(x,10.41,h+6-k),.153,BRASS,7,r2=.036)
        a=side*18.615
        district(b,a,7.03,-18,8.436+side,1.963,0,dice)
        district(b,a*1.282,8.734,-17,4.71,2.676,1,dice)
        arch=side*12.671
        with b.at((arch,9.782,-1.862)):
            arches(b,5.121,.82,SLATE)
            b.box((0,0,5.974),(12.61,1.364,.64),BRICK,.067)
            b.box((0,-.272,6.319),(12.61,1.552,.107),SEAM)
            for j in range(-4,5):
                b.rod((j*1.327,-.377,6.24),(j*1.327,-.377,6.857),.034,BRASS,5)
                b.ball((j*1.327,-.377,6.888),.099,'ffac49',6,4,glow=.95)
        # Hanging flags have split tails.
        for j in range(3):
            with b.at((side*(5.09+j*1.708),9.505,8.14-.473*j),(pi/2,.062*j,.131*side)):
                b.plate([(-.452,0),(-.441,-4.713),(.027,-3.612),(.47,-4.52),(.47,0)],-.047,.064,LACQUER)
                b.rod((0,-.26,.096),(0,-3.58,.096),.041,GOLD,6)
                b.hoop((0,-1.43,.118),.316,.037,GOLD,13)
        x=side*26.711
        b.rod((x,-8.21,-18),(x,-8.21,18),1.272,DARK,9)
        for height in [-2.598,1.526,8.49,14.239]:
            b.disk((x,-8.21,height),1.614,.603,SEAM,9,.09)
        b.rod((x,-8.26,8.74),(side*18.01,-8.01,10.623),.184,BRASS,7)
        b.rod((x,-8.26,6.734),(side*21.01,-8.21,10.08),.154,BRASS,7)
        lamp(b,(side*19.068,-8.172,4.831),1.841,2.591)
        # Pier-head truss, windlass and crown supporting the hanging chain.
        b.rod((side*19.068,-8.172,7.266),(side*19.068,-8.172,10.484),.051,GOLD,7)
        x=side*26.711
        b.turn((x,-8.21,17.319),[(0,1.426),(.414,1.663),(.723,1.401),(1.114,1.101),
                                (1.893,.664),(2.488,.143),(3.471,.075)],BRASS,12)
        b.disk((x,-8.21,18.021),1.471,.142,GOLD,11)
        b.rod((x,-8.411,17.59),(side*22.579,-8.411,17.59),.19,BRASS,8)
        b.rod((x,-8.411,14.31),(side*23.83,-8.411,17.59),.141,SEAM,8)
        with b.at((side*23.31,-8.418,17.596),(pi/2,0,0)):
            b.disk(ZERO,.831,.414,DARK,12)
            b.hoop((0,0,.236),.721,.127,BRASS,14)
            b.disk((0,0,.236),.322,.317,GOLD,9)
        chain(b,(side*23.31,-8.418,17.6),24,.374)
    cathedral(b,(0,10.874,-4.013),5.008,9.126,'nave')
    for i in range(11):
        x=(i-5)*6.832
        with b.at((x,3.241,-7.622)):
            arches(b,2.991,.38,BRICK)
            b.box((3.391,0,-3.419),(.906,1.93,14.018),DARK,.064)
            b.box((0,0,3.872),(6.989,1.65,1.066),DARK,.041)
            b.box((0,-.833,4.403),(6.952,.223,.148),SEAM)
            b.box((0,0,4.82),(6.955,.136,.062),BRASS)
            for j in (-1,0,1):
                b.box((2.269*j,-.22,4.664),(.132,.156,.873),SEAM)
                b.ball((2.269*j,-.22,5.091),(.109,.109,.172),'ffaf56',8,4,glow=.956)
    # Lotus-shaped paper lights float beside the ferry.
    for j in range(31):
        x=dice.uniform(-41,41)
        if abs(x)<10: continue
        with b.at((x,dice.uniform(-25,-3),-4.69)):
            w=dice.uniform(.198,.423)
            b.turn(ZERO,[(-.114,w*.6),(.091,w),(.183,w*.973)],'9b3e31',8)
            b.turn(ZERO,[(.164,.47*w),(.312,.188*w),(.491,.037*w)],'ffab58',6,glow=.978)
    b=Batch('Orrery',root,(0,24.946,9.172))
    with b.at(rot=(pi/2,0,0)):
        b.disk(ZERO,8.76,.152,'b46642',80,glow=.763)
        b.disk((.521,.221,.138),8.599,.136,'19283c',80)
        b.hoop(ZERO,8.789,.143,'ffd587',84,7,glow=.966)
        b.hoop(ZERO,9.314,.041,'ffb755',84,6,glow=.836)
        b.hoop(ZERO,10.524,.032,'9e693b',86)
        for j,a in enumerate(ring(72)):
            with b.at(rot=(0,0,a)):
                b.box((0,9.769,.07),(.089 if j%3==0 else .054,1.024 if j%3==0 else .36,.162),GOLD,glow=.671)
                if j%6==0:
                    b.plate([(-.317,11.08),(0,10.311),(.317,11.08),(0,12.785)],-.156,.139,BRASS,glow=.643)
    b=Batch('RiverBoat',root,(-4.873,-11.441,-3.823))
    with b.at(rot=(0,0,-.213),scale=(1.446,1.446,1.446)):
        ferry(b,ZERO)
    return root
