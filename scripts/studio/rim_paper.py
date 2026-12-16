"""Flight and reflection, both shaped from planes but only one has a back.
The foil surfaces and paper shares are local lofts, swept and folded by hand."""
from lacquer_actors import *
TURQUOISE='2dd4cc'; WINE='742b44'; SKY='4ab3e8'; LAPIS='214792'; LEAF='9bb941'
def feather(b,i,x,y,z,w,l,col,trim,thick=.039):
    p=[(x,y,z),(x+i*w*.43,y-l*.42,z+.163),(x+i*w,y-l,z+.213),
       (x+i*w*.711,y+l*.317,z+.082),(x+i*w*.24,y+l*.321,z+.013)]
    if i<0: p.reverse()
    b.loft([p,[(u,v,h+thick) for u,v,h in p]],col)
    b.rod((x,y,z+thick),(x+i*w,y-l,z+.217+thick),.018,trim,6,.009)
def foilmoth(large):
    r=Group('MirrorMoth' if large else 'Forktail')
    b=Batch(r.name+'Body',r,(0,0,.866 if large else .054))
    if large:
        b.turn(ZERO,[(-.679,.048),(-.142,.365),(.161,.418),(.531,.184)],LAPIS,10)
        for i in range(4):band(b,(0,0,-.529+.181*i),.089+.078*i,.057,GOLD,10)
        for a in ring(9):gem(b,xy(a,.406,.023),.053,TURQUOISE)
    else:
        b.ball(ZERO,(.153,.471,.151),INK,10,6)
        b.ball((0,-.12,-.058),(.141,.34,.097),PORCELAIN,10,6)
        b.rod((0,.14,0),(0,.541,.032),.116,RED,8,.03)
    head=Batch(r.name+'Head',b.node,(0,-.183 if large else -.374,.517 if large else .071))
    if large:
        head.ball(ZERO,(.331,.311,.356),WINE)
        head.facade((0,-.254,.016),.357,.069,GOLD,16)
        head.facade((0,-.296,.016),.29,.037,SKY,8,glow=.25)
        head.facade((0,-.327,.016),.17,.048,INK,6)
        gem(head,(0,-.372,.022),.096,WHITE)
    else:
        head.ball(ZERO,(.152,.184,.129),INK,10,6)
        head.rod((0,-.128,.013),(0,-.392,.017),.062,GOLD,6,.006)
    for i,k in pair():
        wing=Batch(r.name+'Wing'+k,b.node,(i*(.271 if large else .096),0,.199 if large else .04))
        if not large:
            for j in range(3):
                feather(wing,i,0,j*.146,0,.948-j*.188,.37-j*.113,[INK,PAPER,RED][j],LIGHT)
            gem(head,(i*.103,-.12,.03),.029)
            tail=Batch(r.name+'Tail'+k,b.node,(i*.046,.329,0))
            tail.rod(ZERO,(i*.281,.719,.163),.073,INK,5,.009)
            tail.rod((0,0,-.036),(i*.169,.51,.117),.041,CIN,5,.013)
            continue
        with wing.at(ZERO,(1.283,i*.08,0)):
            for j,(x,y,w,h) in enumerate(((.875,.383,.866,.946),(.641,-.643,.714,.628))):
                with wing.at((i*x,y,0),(0,0,i*(.592 if j else -.642))):
                    shape=[(w*cos(a)*(1+.12*sin(a)),h*sin(a)) for a in ring(9)]
                    wing.plate(shape,-.079,.021,INK)
                    for n,(u,v) in enumerate(shape):
                        X,Y=shape[(n+1)%9]
                        tri=[(.03,0),(.904*u,.904*v),(.904*X,.904*Y)]
                        wing.plate(tri,.016,.071,[TURQUOISE,LAPIS,SKY,WINE,PINK,SUN][(n+j)%6],glow=.122)
                        wing.rod((u,v,.072),(X,Y,.072),.037,GOLD,6)
                    wing.disk((0,0,.079),.286,.067,INK,9)
                    wing.disk((0,0,.129),.219,.048,WHITE,6,glow=.262)
                    wing.disk((0,0,.169),.132,.039,TURQUOISE,6,glow=.618)
        head.rod((i*.154,0,.29),(i*.591,-.04,.764),.034,BRASS,7,.019)
        gem(head,(i*.591,-.04,.764),.058)
        arm=Batch(r.name+'Arm'+k,b.node,(i*.167,-.167,-.073))
        arm.rod(ZERO,(i*.326,-.246,-.49),.072,BRASS,7,.031)
        gem(arm,(i*.326,-.246,-.49),.072)
    return r

def radical():
    r=Group('Radical')
    b=Batch(r.name+'Body',r,(0,0,.617))
    b.box(ZERO,(.676,.471,.637),WOOD,.055)
    b.box((0,-.24,0),(.62,.141,.6),PAPER,.024)
    for a,z,w in [(.34,.192,.309),(-.12,.047,.451),(.72,-.111,.313),(-.8,-.145,.337)]:
        with b.at((.02,-.339,z),(0,a,0)):b.box(ZERO,(w,.088,.071),INK,.01)
    h=Batch(r.name+'Head',b.node,(0,0,.483))
    h.box(ZERO,(.586,.459,.281),CIN,.066)
    h.box((0,-.238,.017),(.503,.068,.159),INK,.013)
    for i,k in pair():
        gem(h,(i*.119,-.272,.024),.05)
        leg=Batch(r.name+'Leg'+k,b.node,(i*.221,0,-.26))
        leg.box((0,0,-.141),(.171,.179,.318),BRASS,.018)
        leg.box((0,-.06,-.286),(.219,.337,.117),INK,.026)
        arm=Batch(r.name+'Arm'+k,b.node,(i*.345,0,.211))
        arm.box((i*.111,0,-.213),(.171,.237,.551),INK,.024)
        arm.box((i*.14,-.041,-.434),(.241,.277,.144),GOLD,.021)
        arm.box((i*.19,-.267,-.458),(.084,.621,.066),PAPER,.011)
    b.rod((0,0,.532),(.18,0,.926),.046,INK,7,.023)
    b.rod((.18,0,.926),(.34,0,1.053),.116,RED,8,.01)
    return r

def courier():
    r=Group('Postmistress')
    b=Batch(r.name+'Body',r,(0,0,1.017))
    b.turn(ZERO,[(-.824,.781),(-.599,.698),(-.067,.336),(.39,.553),(.527,.318)],WINE,12)
    for j in range(3):
        band(b,(0,0,-.781+j*.181),.791-.091*j,.053,[GOLD,RED,GOLD][j],12)
    for a in ring(12):
        b.rod(xy(a,.792,-.743),xy(a,.364,-.033),.027,BRASS,6,.017)
        gem(b,xy(a,.815,-.798),.036)
    b.box((0,.536,.045),(.78,.45,.913),WOOD,.091)
    for j in range(5):scroll(b,((j-2)*.154,.548,.495),.497+.105*cos(j*3))
    h=Batch(r.name+'Head',b.node,(0,-.136,.677))
    visor(h,ZERO,.316,WHITE,WINE,LIGHT)
    h.turn((0,0,.231),[(0,.728),(.041,.759),(.21,.401),(.446,.011)],INK,10)
    band(h,(0,0,.274),.764,.049,GOLD,10)
    for i,k in pair():
        w=Batch(r.name+'Wing'+k,b.node,(i*.376,.413,.219))
        with w.at(ZERO,(1.144,-i*.426,0)):
            for j in range(5):
                feather(w,i,0,-.245*j,0,1.251-.136*j,.153,[PAPER,CIN,PORCELAIN,WINE,GOLD][j],BRASS)
        a=Batch(r.name+'Arm'+k,b.node,(i*.409,-.033,.333))
        a.rod(ZERO,(i*.316,-.469,-.523),.193,CIN,10,.251)
        a.ball((i*.317,-.47,-.518),.203,PAPER,10,6)
        if i<0: scroll(a,(-.341,-.517,-.457),1.317)
        else:
            a.rod((.297,-.571,-1.129),(.419,-.699,.691),.059,INK)
            a.box((.419,-.699,.58),(.55,.166,.658),CIN,.027)
            a.box((.419,-.789,.58),(.481,.054,.563),PAPER,.021)
            for v in [-1,1]:a.rod((.411,-.834,.551),(.411+v*.188,-.834,.789),.012,RED,5)
        gem(h,(.462*i,-.496,.194),.064,CIN)
    return r

def gecko():
    r=Group('Gecko')
    b=Batch(r.name+'Body',r,(0,0,.296))
    b.ball(ZERO,(.319,.618,.226),TURQUOISE)
    h=Batch(r.name+'Head',b.node,(0,-.554,.02))
    h.ball(ZERO,(.319,.355,.178),LAPIS)
    for z in range(5):
        y=z*.184-.372
        b.rod((0,y,.161),(0,y+.048,.348+.062*cos(z)),.104,SKY,5,.012)
    for i,k in pair():
        h.ball((i*.214,-.189,.131),.111,GOLD,10,6)
        gem(h,(i*.236,-.269,.168),.067,INK)
        for name,y in [('Arm',-.335),('Leg',.239)]:
            a=Batch(r.name+name+k,b.node,(i*.182,y,.003))
            a.rod(ZERO,(i*.302,0,-.112),.089,LAPIS,7)
            a.rod((i*.302,0,-.112),(i*.273,-.129,-.213),.067,TURQUOISE,7)
            for f in [-1,0,1]:a.rod((i*.277,-.122,-.219),(i*(.285+.146*f),-.275,-.247),.031,GOLD,6,.019)
    t=Batch(r.name+'Tail',b.node,(0,.451,.024))
    for j in range(5):
        t.rod((j*j*.018,j*.174,-.074*sin(j)),((j+1)**2*.018,(j+1)*.174,-.074*sin(j+1)),.147-.024*j,
           [LAPIS,TURQUOISE][j%2],9,.129-.024*j)
    return r

def bead():
    r=Group('Bead')
    b=Batch(r.name+'Body',r,(0,0,.04))
    b.ball(ZERO,(.361,.356,.477),SKY,10,6)
    b.facade((0,-.327,.03),.225,.093,INK,8)
    gem(b,(0,-.411,.03),.129,WHITE)
    for i,k in pair():
        a=Batch(r.name+'Arm'+k,b.node,(i*.31,0,.143))
        a.rod(ZERO,(i*.17,0,-.362),.051,GOLD,7,.019)
        gem(a,(i*.175,0,-.374),.087,TURQUOISE)
    o=Batch(r.name+'Orbit',b.node)
    o.hoop(ZERO,.61,.024,GOLD,20,5)
    for j,a in enumerate(ring(6)):
        o.ball(xy(a,.617,.03),.112,[PINK,LAPIS,TURQUOISE][j%3],8,5)
        gem(o,xy(a,.59,.108),.037)
    b.rod((0,0,-.461),(0,0,-.873),.071,BRASS,8,.017)
    b.rod((0,0,.357),(0,0,.71),.129,TURQUOISE,6,.011)
    return r

def models():
    return [foilmoth(False),radical(),courier(),gecko(),bead(),foilmoth(True)]
