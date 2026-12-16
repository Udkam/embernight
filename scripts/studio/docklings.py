"""Little harbour machines. Z is up, faces are on -Y."""
from inlets import *

CARMINE='d04229'
RUST='873429'
SALT='f4d5a1'
WAVE='12606c'
GUN='302733'

def shoes(root,stem,height,width,length,steel=False):
    # Each knee is a child of its crank. Fold the pair in opposition to
    # plant the pointed end behind the leading hip on the return stroke.
    for j,y in enumerate([-.71,.01,.716]):
        for side in (-1,1):
            name=stem+('R' if side>0 else 'L')+str(j)
            w=(.675 if j!=1 else .806)*width*side
            b=Batch(name,root,(w,y*length,0))
            mid=(width*side*.655,.37*y*length,height*.17)
            b.rod(ZERO,mid,.114*height,GUN,9)
            b.rod(V(mid)*.14,V(mid)*.719,.227*height,BRASS if steel else CARMINE,7,.134*height)
            k=Batch(name+'Foot',b.node,mid)
            k.ball(ZERO,height*.173,GUN,8,5)
            k.rod((0,-height*.19,0),(0,-height*.117,0),height*.108,GOLD,7)
            s=width*side
            r=height
            p=(s*.36,y*length*.428,-r*.58)
            k.rod(ZERO,p,r*.146,RUST if steel else CARMINE,7,r*.207)
            k.rod(V(p)*.787,p,r*.206,GOLD if steel else SALT,7)
            k.rod(p,(s*.223,y*length*.581,-height*1.175),r*.172,GUN,7,r*.029)

def jewel(b,p,r,glow='ffe679'):
    b.ball(p,(r,r*.83,r),GUN,12,8)
    with b.at(p):
        b.facade((0,-r*.53,0),r*.798,r*.298,BRASS,13)
        b.ball((0,-r*.675,0),(r*.66,r*.231,r*.63),glow,11,7,glow=1.15)
        b.facade((0,-r*.889,0),r*.224,.015,WHITE,8,glow=.8)

def shears():
    root=Group('Shears')
    b=Batch('ShearsBell',root,(0,0,.516))
    shoes(b.node,'Shears',.516,.433,.377)
    b.ball(ZERO,(.466,.452,.337),GUN)
    b.turn((0,.035,0),[(-.06,.438),(.024,.522),(.143,.497),(.282,.334),(.365,.119)],CARMINE,13)
    b.disk((0,.035,.037),.532,.062,SALT,13)
    b.disk((0,.035,.308),.311,.043,BRASS,14)
    b.disk((0,.035,.343),.218,.068,GUN,14)
    b.hoop((0,.035,.415),.131,.035,GOLD,11)
    for i in range(6):
        with b.at((0,.035,.02),rot=(0,0,i*pi/3)):
            b.rod((.337,0,.248),(.61,0,.316),.091,RUST,6,.016)
    for i in (-1,1):
        b.rod((i*.14,-.28,0),(i*.178,-.456,.147),.062,INK)
        jewel(b,(i*.174,-.444,.138),.141,SEA)
        # Oversized blades, like the open halves of a pair of tailor's shears.
        claw=Batch('Scissor'+('R' if i>0 else 'L'),b.node,(i*.362,-.254,.031))
        claw.rod(ZERO,(i*.218,-.276,.089),.084,RUST)
        claw.disk((i*.214,-.268,.076),.177,.217,CARMINE,11,.017)
        claw.disk((i*.214,-.268,.202),.103,.052,GOLD,8)
        jaw=[(.078,-.251),(.302,-.299),(.38,-.469),(.361,-.591),(.212,-.762),(-.196,-.9),(.069,-.598)]
        claw.plate([(i*x,y) for x,y in jaw],-.036,.103,SALT)
        claw.plate([(i*x,y) for x,y in [(.115,-.274),(.308,-.285),(.376,-.487),(.262,-.676),(.139,-.475)]],.096,.143,RUST)
        claw.plate([(i*x,y) for x,y in [(.116,-.486),(.048,-.56),(-.058,-.472)]],.006,.078,GOLD)
    return root

def puffer():
    root=Group('Puffer')
    b=Batch('PufferSwim',root,(0,0,.885))
    b.ball((0,.06,-.057),(.482,.573,.441),SALT,16,11)
    with b.at(scale=(1,1.217,1)):
        b.turn(ZERO,[(-.019,.487),(.15,.469),(.34,.367),(.456,.218),(.493,.038)],'215775',18)
        b.hoop(ZERO,.473,.033,BRASS,22)
    for j in range(3):
        for a in ring([7,9,5][j]):
            a+=j*.965
            k=[.643,1.348,2.106][j]
            if sin(a)<-.46 and j>=1: continue
            u=V((cos(a)*sin(k),1.169*sin(a)*sin(k),cos(k)))
            b.rod(u*.428,u*.556,.089,'283042',7,.057)
            b.rod(u*.534,u*.693,.063,FIRE,7,.006,glow=.395)
    for side in [-1,1]:
        jewel(b,(side*.219,-.442,.088),.154)
        g=Batch('Fluke'+('L' if side<0 else 'R'),b.node,(.341*side,.068,-.038))
        with g.at(rot=(0,side*.412,0)):
            g.plate([(0,.047),(.215*side,-.063),(.433*side,.126),(.559*side,.468),(.201*side,.35)],-.016,.026,'ed742e')
            for i in range(4):
                g.rod((.064*side,.049,.038),((.332+i*.053)*side,.077+i*.12,.029),.017,SALT,6,.008)
    b.facade((0,-.54,-.091),.14,.208,'b84921')
    b.facade((0,-.645,-.091),.086,.056,GUN)
    f=Batch('PufferTail',b.node,(0,.475,0))
    f.rod(ZERO,(0,.168,0),.087,BRASS)
    with f.at((.032,0,0),(0,pi/2,0)):
        f.plate([(-.049,.081),(-.286,.464),(0,.403),(.263,.522),(.088,.111)],-.061,.006,'fa8d3c')
        for i in [-1,1]:
            f.rod((.05*i,.136,.018),(.189*i,.413,.016),.021,SALT,6,.007)
    return root

def gunwale(b):
    # Crosswise ferry, red-painted hull, gilt bulwarks and overlapping dark ribs.
    def shape(w,d):
        return [(-w,0),(-.813*w,-d*.678),(-.502*w,-d),(.594*w,-d),(.877*w,-.45*d),
                (w,0),(.877*w,.45*d),(.594*w,d),(-.502*w,d),(-.813*w,d*.678)]
    for i,(r,c) in enumerate([(.671,GUN),(.73,RUST),(.827,CARMINE),(.913,GOLD),(.962,WAVE),(1,GUN)]):
        b.plate(shape(2.194*r,1.021*r),i*.103-.061,i*.103+.062,c)
    b.plate(shape(2.075,.936),.552,.59,'ad6445')
    for i in range(-4,5):
        b.box((0,i*.161,.595),(3.51-.054*i*i,.017,.024),'663934')
    for i in (-1,1):
        # Gold gunwale rising towards both tips.
        for side in (-1,1):
            points=[(.918*i,.972*side,.592),(1.419*i,.877*side,.643),
                    (1.872*i,.49*side,.837),(2.194*i,0,1.056)]
            b.tube(points,.053,GOLD,7)
            for (x,y,z) in points[1:]:
                b.rod((x,y,z),(x*.86,y*.8,.261),.056,RUST,6)
        b.ball((i*2.197,0,1.109),.109,GLOW,10,6,glow=.71)
        b.rod((i*.991,.706,.276),(i*.991,.706,1.524),.064,GUN,7)
        # Raised life buoys.
        with b.at((1.36*i,-.712,.726),(pi*.526,0,0)):
            b.hoop(ZERO,.244,.061,SALT,18,7)
            for a in ring(4):
                b.sector(ZERO,.164,.318,a-.183,a+.183,-.068,.068,CARMINE,4)
    # Little weathered awning with two turned posts and a lacquer red sun.
    for i in (-1,1):
        b.rod((i*.907,-.265,.53),(i*.907,-.265,1.416),.054,RUST,8)
        for z in [.635,1.279]:
            b.disk((i*.907,-.265,z),.088,.087,GOLD,10)
        b.turn((i*.899,-.428,1.013),[(-.198,.084),(-.094,.144),(.101,.144),(.22,.082)],FIRE,12,glow=.885)
        for z in [.807,1.211]:
            b.disk((i*.899,-.428,z),.082,.087,GUN,10)
    # Vaulted roof, high at its centre.
    for i in range(-5,6):
        a=-i*.246
        p=(0,.271+.717*sin(a),1.115+.702*cos(a))
        with b.at(p,(-a,0,0)):
            b.box(ZERO,(2.438,.194,.071),'24495f' if i%2 else WAVE)
            for x in [-1.193,-.542,.542,1.193]:
                b.box((x,0,.031),(.065,.19,.064),GOLD if abs(x)>1 else GUN)
    b.disk((0,.23,1.806),.357,.072,SALT,18)
    b.disk((0,.23,1.857),.251,.043,CARMINE,18)
    for i in range(4):
        b.rod((i*.068-.111,.23,1.91),(i*.068-.111,.23,2.035),.021,BRASS,7)

def ark():
    root=Group('Ark')
    b=Batch('ArkGear',root,(0,0,1.037))
    shoes(b.node,'Ark',1.037,1.414,1.209,True)
    b.ball((0,0,.025),(1.462,1.156,.683),'534250',18,11)
    with b.at(scale=(1,.843,1)):
        b.turn(ZERO,[(-.354,1.069),(-.144,1.427),(.048,1.541),(.361,1.327),(.498,.969)],'185960',16)
        b.disk((0,0,.051),1.561,.082,BRASS,16)
        b.disk((0,0,.364),1.341,.089,GOLD,16)
    mouth=Batch('ArkBellows',b.node,(0,-1.081,-.042))
    mouth.box(ZERO,(1.447,.436,.543),GUN,.088)
    for j in range(-3,4):
        mouth.box((j*.19,-.232,0),(.116,.088,.348),FIRE if j%2 else GLOW,.036,glow=1)
    for i in [-1,1]:
        b.rod((i*.64,-.858,-.129),(i*.887,-1.203,.337),.143,RUST)
        jewel(b,(i*.872,-1.226,.313),.324,FIRE)
        with b.at((i*.892,-1.274,.562),(0,-.236*i,0)):
            b.box(ZERO,(.767,.329,.112),GOLD,.031)
        v=Batch('ArkSaw'+('R' if i>0 else 'L'),b.node,(i*1.001,-.463,.043))
        v.rod(ZERO,(i*.626,-.69,-.384),.227,WAVE,9,.116)
        v.disk((i*.623,-.687,-.329),.343,.396,RUST,10,.068)
        v.disk((i*.623,-.687,-.066),.207,.208,GOLD,9)
        v.plate([(i*x,y) for x,y in [(.341,-.581),(.682,-.614),(.979,-.981),(.781,-1.468),(.068,-1.613),(.286,-1.136)]],-.596,-.267,'a2522a')
        v.plate([(i*x,y) for x,y in [(.679,-.776),(.914,-.988),(.742,-1.409),(.176,-1.573),(.531,-1.146)]],-.286,-.206,SALT)
    barge=Batch('ArkBarge',b.node,(0,.187,.448))
    gunwale(barge)
    for i in (-1,1):
        # Two tear-away paper pennants unfurl in the second movement.
        side='R' if i>0 else 'L'
        barge.rod((i*1.432,.384,.494),(i*1.432,.384,1.989),.035,BRASS)
        f=Batch('Windward'+side,barge.node,(i*1.432,.384,1.96))
        with f.at(rot=(pi/2,0,.416*i)):
            f.plate([(0,0),(.861*i,.219),(.662*i,-.042),(.922*i,-.23),(.374*i,-.33),(0,-.41)],-.017,.015,CARMINE)
            f.disk((.379*i,-.105,0),.105,.051,GOLD,11)
    # The swinging chain is assembled in three dimensions at the two physical pins.
    crane=Batch('ArkBoom',barge.node,(0,-.604,.537))
    crane.disk(ZERO,.379,.118,GUN,11)
    for side in [-1,1]:
        x=side*.225
        crane.rod((x,0,0),(x,-1.625,1.98),.088,GOLD)
        crane.rod((x,.923,.067),(x,-1.625,1.98),.028,GUN,6)
    for j in range(7):
        u=j/7
        x=.225*(-1)**j
        crane.rod((x,-1.625*u,u*1.98),(-x,-1.625*(u+1/7),(u+1/7)*1.98),.057,RUST,7)
    crane.rod((-.355,-1.625,1.98),(.355,-1.625,1.98),.189,GUN,12)
    for i in [-1,1]:
        crane.rod((i*.33,-1.625,1.98),(i*.39,-1.625,1.98),.156,GOLD,12)
    cargo=Batch('ArkLoad',root,(0,-2.086,1.346))
    box_cargo(cargo,(0,0,-.582),1.206,'974428')
    for side in [-1,1]:
        cargo.rod((.421*side,0,.486),(0,0,.851),.041,GUN)
    cargo.ball((0,0,.859),.097,GOLD,9,6,glow=.437)
    return root

def raft():
    root=Group('Raft')
    b=Batch('Planking',root)
    # A raft of driftwood in a life buoy, floats on either side.
    b.disk((0,0,.028),2.053,.054,GUN,28)
    for i in range(-5,6):
        x=i*.363
        h=sqrt(2.079**2-x*x)
        b.box((x,0,.071),(.351,1.89*h,.065),['346567','20575e','316367'][i%3])
        for k in [-1,1]:
            b.disk((x,k*h*.816,.118),.036,.023,BRASS,6)
    for j,a in enumerate(ring(12)):
        b.sector(ZERO,1.922,2.076,a-.251,a+.25,.082,.141,JADE if j%3 else GOLD,5,glow=.886)
    b.hoop((0,0,.112),1.677,.036,'a3fff4',30,5,glow=.613)
    for i in [-1,1]:
        with b.at((1.851*i,0,.123)):
            b.disk((0,0,.109),.218,.204,BRASS,9)
            b.turn((0,0,.161),[(0,.169),(.2,.231),(.391,.143),(.53,.077)],SEA,9,glow=1.279)
            b.disk((0,0,.588),.202,.087,GUN,10)
            b.ball((0,0,.664),.071,GOLD,9,4)
            for j in range(4):
                a=j*pi*.5
                b.rod((.187*sin(a),.187*cos(a),.153),(.187*sin(a),.187*cos(a),.604),.013,GUN,6)
    # A tiny cutout ship. Players can follow the white sail without colour.
    for i in range(-1,2):
        x=i*.483
        b.plate([(x-.332,.744),(x-.134,.78),(x+.041,.674),(x+.327,.826),(x-.079,.891)],
                .107,.126,'a3fff4',glow=.5)
    b.box((-.057,-.31,.128),(.038,1.646,.042),GOLD)
    b.plate([(-.081,-1.15),(.497,-.97),(-.079,-.924)],.106,.124,GOLD)
    b.plate([(-.957,.232),(-.612,.624),(.478,.611),(.974,.227)],.106,.127,'a3fff4',glow=.676)
    b.plate([(-.122,-1.101),(-.776,.106),(-.148,.112)],.106,.127,SALT,glow=.621)
    b.plate([(.023,-.919),(.023,.118),(.66,.129)],.106,.127,'a3fff4',glow=.871)
    return root

def tun():
    root=Group('Tun')
    b=Batch('FishBarrel',root)
    b.turn(ZERO,[(-.687,.451),(-.502,.496),(0,.561),(.527,.496),(.68,.453)],WAVE,14)
    b.disk((0,0,.681),.451,.041,'a87044',14)
    for a in ring(7):
        b.rod(xy(a,.45,-.68),xy(a,.571,0),.018,GUN,6)
        b.rod(xy(a,.571,0),xy(a,.45,.68),.018,GUN,6)
    for z in [-.61,-.394,.394,.61]:
        b.disk((0,0,z),.533 if abs(z)<.5 else .497,.111,BRASS,14,.017)
    b.hoop((0,0,.713),.241,.029,GUN,11)
    b.box((0,0,.727),(.419,.102,.027),SALT)
    return root
