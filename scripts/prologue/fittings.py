"""Small workshop details and mechanisms used in the three physical rooms."""
from pottery import *

def wheel(name,parent,loc,r,teeth=17,tilt=pi/2):
    axle = empty(name,parent,loc)
    b = Batch(name+'Rim',axle)
    with b.at(rot=(tilt,0,0),scale=(r,r,r)):
        b.solid(f'cog({teeth})',BRASS)
        for t in (-1,1):
            b.hoop((0,0,t*.122),.85,.034,GOLD,32,5)
            b.hoop((0,0,t*.122),.716,.036,BRASS,32,5)
        for a in ring(7):
            with b.at(rot=(0,0,a)):
                b.box((.455,0,0),(.535,.13,.15),BRASS,.02)
                b.disk((.778,0,.126),.036,.039,LIGHT,7)
        b.solid('wheel_hub()',BRASS)
        b.disk((0,0,.176),.14,.09,DARK,12)
        b.disk((0,0,.22),.109,.05,GOLD,6)
    b.finish()
    return axle

def sun(b,p,r,full=False,col=GOLD):
    with b.at(p,scale=(r,r,r)):
        b.sector((0,0,0),.055,.45,0,pi,.001,.016,col,20)
        b.sector((0,0,0),.45,.49,0,pi,.001,.018,INK,20)
        for k in range(11):
            a=(k+.5)*pi/11
            top = .97 if k%2 else .72
            b.plate([xy(a-.108,.52)[:2],xy(a,top)[:2],xy(a+.108,.52)[:2]],0,.023,col)
        b.box((0,0,.01),(1.9,.055,.024),col)
        if full:
            b.hoop((0,0,.01),1.1,.028,col,50,6)
            for k in range(12):
                a = k*pi/6
                b.sector((0,0,0),1.2,1.26,a+.04,a+.50,.002,.018,col,4)
                b.disk(xy(a+.01,1.23,.018),.027,.018,LIGHT,6)

def chain(b,top,length,r=.102):
    total = max(1,round(length/(r*2.3)))
    for i in range(total):
        with b.at((top[0],top[1],top[2]-i*length/total),(pi/2,0,(i%2)*1.25+.31),scale=(1,1.62,1)):
            b.hoop((0,0,0),r,r*.24,GOLD if i%4==0 else BRASS,10,5)

def lamp(b,p,s=1,drop=0):
    with b.at(p,scale=(s,s,s)):
        if drop>0: chain(b,(0,0,drop+.46),drop,.067)
        b.turn((0,0,0),[(-.41,.055),(-.25,.265),(.06,.254),(.29,.21),(.37,.07)],INK,10)
        b.solid('lantern()','ffb536',glow=.88)
        for a in ring(6):
            b.rod(xy(a,.308,-.256),xy(a,.308,.17),.026,BRASS,5)
        for z,r in [(-.29,.27),(.15,.302),(.26,.24),(.39,.074)]:
            b.disk((0,0,z),r+.043,.053,GOLD,12)
        b.ball((0,0,-.408),.062,GOLD,8,4)
        b.turn((0,0,0),[(.19,.26),(.25,.252),(.35,.12),(.4,.06)],BRASS,12)

def pipe(b,pts,r):
    b.tube(pts,r,COPPER,10)
    for a,e in zip(pts[:-1],pts[1:]):
        d=V(e)-V(a)
        if d.length<r*3: continue
        for t in (.16,.85):
            p=V(a)+t*d
            u=d.normalized()*r*.4
            b.rod(p-u,p+u,r*1.33,BRASS,10)
            b.rod(p-u,p-.62*u,r*1.39,GOLD,10)
            b.rod(p+.62*u,p+u,r*1.39,INK,10)

def column(parent,name,x,y,size=1):
    b=Batch(name,parent,(x,y,0))
    with b.at(scale=(size,)*3):
        b.turn((0,0,0),[(0,.735),(.14,.735),(.21,.62),(.37,.61),(.48,.51),(1.70,.50),(1.75,.60),(1.94,.61)],DARK,16)
        for z,r,h,c in [(.12,.74,.115,BRASS),(.24,.652,.08,GOLD),(.44,.535,.076,BRASS),
                        (1.72,.568,.083,BRASS),(1.83,.672,.12,GOLD),(1.98,.69,.17,BRASS),(2.066,.70,.064,LIGHT)]:
            b.disk((0,0,z),r,h,c,20,.024)
        for a in ring(12):
            with b.at(rot=(0,0,a)):
                b.box((0,.498,1.09),(.226,.079,1.18),'737e79',.026)
                b.ball((0,.622,.47),(.09,.06,.20),GOLD,6,4)
                b.ball((0,.659,1.983),.044,LIGHT,6,4)
        b.turn((0,0,2.1),[(0,.661),(.13,.57),(.25,.391),(.32,.15),(.34,.06)],BRASS,16,smooth=True)
        for a in ring(8):
            b.tube([xy(a,.663,2.1),xy(a,.57,2.24),xy(a,.387,2.36),xy(a,.12,2.44)],.024,GOLD,5)
        b.disk((0,0,2.46),.15,.086,GOLD,14,.025)
    return b.finish()

def blossom(b,p,r,col=BLUE):
    with b.at(p,scale=(r,r,r)):
        for k in ring(5):
            with b.at(rot=(0,0,k)):
                b.ball((.511,0,0),(.48,.277,.063),col,8,4)
        b.disk((0,0,.074),.157,.07,GOLD,9)

def bell(parent):
    mount = empty('Chime',parent,(0,4.72,5.16))
    b = Batch('BluePorcelain',mount)
    # Flaring hollow body with decorated bands and an interior rim.
    profile=[(-3.38,1.972),(-3.31,2.026),(-3.19,2.012),(-2.97,1.82),
             (-2.52,1.682),(-1.02,1.45),(-.51,1.24),(-.32,.84),(-.27,.39),(-.14,.28)]
    b.solid('ceramic_bell()',PORCELAIN)
    b.solid('bell_lip()',GOLD)
    b.hoop((0,0,-3.431),1.682,.051,FIRE,40,7,glow=1.)
    for z,r,bw,c in [(-3.28,2.024,.035,BRASS),(-3.16,1.996,.04,BLUE),(-3.06,1.915,.026,BLUE),
                     (-2.61,1.724,.034,BLUE),(-2.52,1.696,.016,BLUE),(-1.238,1.504,.027,BLUE),
                     (-1.178,1.498,.021,BLUE),(-.99,1.46,.039,BRASS),(-.50,1.25,.084,GOLD)]:
        b.hoop((0,0,z),r,bw,c,56,6)
    for a in ring(18):
        with b.at(rot=(0,0,a)):
            b.tube([xy(0,1.838,-2.956),xy(.078,1.787,-2.81),xy(.16,1.765,-2.736),xy(.24,1.787,-2.81),xy(.35,1.838,-2.956)],.039,BLUE,5)
    for a in ring(11):
        with b.at(xy(a,1.602,-1.901),(1.719,0,a+pi/2)):
            blossom(b,(0,0,.007),.401)
            b.tube([(-.31,-.22,.01),(-.144,-.413,0),(.05,-.474,.007),(.32,-.429,.01),(.45,-.265,.005)],.025,BLUE,5)
            for sign in (-1,1):
                with b.at((.30*sign,.31,0),(0,0,sign*.67)):
                    b.ball((0,0,.002),(.175,.062,.047),BLUE,9,4)
    def seam(along):
        path = []
        for z,a in along:
            for (h0,r0),(h1,r1) in zip(profile,profile[1:]):
                if h0<=z<=h1:
                    path.append(xy(a-pi/2,r0+(r1-r0)*(z-h0)/(h1-h0)+.048,z))
                    break
        b.tube(path,.049,BRASS,6)
        b.tube([p+V((0,-.036,0)) for p in path],.032,LIGHT,6,glow=.74)
    seam([(-3.37,.126),(-3.21,.154),(-3,.089),(-2.79,.155),(-2.52,.11),(-2.25,.011),(-1.96,.048),(-1.55,-.127),(-1.29,-.058),(-1.02,-.122),(-.71,-.23),(-.5,-.156)])
    seam([(-1.97,.052),(-1.75,.207),(-1.77,.32),(-1.67,.45)])
    b.disk((0,0,-.10),.46,.4,BRASS,16,.068)
    b.finish()
    b=Batch('Clapper',mount,(0,-1.279,-3.39))
    b.rod((0,0,.065),(0,-.452,-1.02),.087,BRASS)
    b.ball((0,-.456,-1.064),.337,GOLD,18,10)
    b.hoop((0,-.459,-1.081),.336,.028,BRASS,16,6)
    b.ball((0,-.46,-1.38),.09,LIGHT,8,4,glow=.44)
    b.finish()
    return mount
