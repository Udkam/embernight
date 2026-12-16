"""Inhabited shorelines for six estuaries. Units: metres, +z up, storefront faces -Y.
Everything has a quay down to the water datum. Swivels and cloth hang from local pivots.
"""
from lacquer_streets import *

def base(b,w=7,d=4,style=JADE):
    b.box((0,0,-.35),(w,d,.568),style,.073)
    b.box((0,0,-1.776),(w-.146,d-.163,2.544),INK,.075)
    b.box((0,-d*.501,-.309),(w+.031,.134,.112),BRASS)
    for j in [-1,1]:
        for k in [-1,1]:
            x=j*(w*.5-.22);y=k*(d*.5-.12)
            b.disk((x,y,-.936),.194,2.371,WOOD,7)
            b.disk((x,y,.112),.202,.106,GOLD,7)

def pitched(b,z,w,d,h,face,lip,tiles=True):
    def ring(x,y,z):
        return [(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    # Four hips converge on the ridge. The return of the eaves is an actual rafter.
    b.loft([ring(w,d,z),ring(w+.027,d+.037,z+.111),ring(w*.817,d*.512,z+.367*h),
            ring(w*.643,.104,z+h)],face)
    b.box((0,0,z+h),(w*1.409,.254,.197),lip,.029)
    for k in [-1,1]:
        b.rod((-w,k*d,z+.04),(w,k*d,z+.04),.082,lip,7)
        for j in [-1,1]:
            b.rod((w*.643*j,.08*k,z+h),(w*.829*j,d*.512*k,z+.367*h),.073,lip,6)
            b.rod((w*.829*j,d*.512*k,z+.367*h),(w*1.055*j,d*1.13*k,z+.177),.081,lip,6)
            b.rod((w*j,d*k,z+.131),(w*1.127*j,d*1.121*k,z+.463),.1,lip,6,.039)
    if tiles:
        for j in range(-8,9):
            q=j/8
            b.rod((w*q*.651,-.105,z+h),(w*.809*q,-d*.49,z+.391*h),.031,lip if j%4==0 else IRON,6)
            b.rod((w*.809*q,-d*.49,z+.391*h),(w*q*.991,-d,z+.106),.039,lip if j%4==0 else IRON,6)

def windows(b,x,y,z,n,step,paint,light,wood):
    b.box((x,y,z),(step*n,.214,1.58),paint)
    for i in range(n):
        u=x+(i-n*.5+.5)*step
        b.box((u,y-.114,z+.047),(.844*step,.051,1.193),light,glow=.43)
        b.box((u,y-.168,z+.02),(.062,.056,1.231),wood)
    for k in [-1,1]:b.box((x,y-.171,z+.273*k),(step*n,.067,.071),wood)

def lit_silk(b,p,s,paper=RED):
    with b.at(p,scale=(s,s,s)):
        b.rod((0,0,.143),(0,0,.914),.024,BRASS,6)
        b.turn(ZERO,[(-.421,.143),(-.217,.312),(.157,.317),(.412,.157)],paper,10,glow=.751)
        for z in [-.421,.412]:band(b,(0,0,z),.171,.083,BRASS,8)
        b.rod((0,0,-.382),(0,0,-.881),.046,GOLD,6,.081)
        b.disk((0,0,.031),.324,.064,COAL,10)

def house(b,z,w,d,height,paint,Lamp,body):
    b.box((0,0,z+height*.5),(2*w,2*d,height),body,.054)
    for j in [-1,1]:
        b.box((0,0,z+height*(.491+j*.453)),(2*w+.267,d*2+.18,.173),paint)
        for k in [-1,1]:
            b.disk((w*k,d*j,z+height*.5),.135,height+.032,paint,8)
        with b.at((j*w,-.034,z+height*.528),(0,0,pi*j*.5),(.923,1,.841)):
            windows(b,0,0,0,3,d*.514,paint,Lamp,DARK)
    with b.at((0,-d,z+height*.559),scale=(1,1,height/3.27)):
        windows(b,0,0,0,6,w*.289,paint,Lamp,DARK)

def bookshop():
    r,b=stage('PaperQuay')
    base(b,8.52,4.979,SLATE)
    house(b,0,2.476,1.221,2.584,WOOD,'efb66e','cfcaac')
    pitched(b,2.678,3.137,1.733,1.287,'26393b','56716b')
    for i in [-1,1]:
        b.box((2.571*i,-1.919,1.197),(.114,.141,2.511),WOOD)
        b.rod((2.574*i,-1.928,.071),(2.574*i,-1.023,1.158),.062,INK,7)
        lit_silk(b,(1.892*i,-2.031,1.987),.676,'cc4017')
    b.box((0,-2.071,2.424),(5.568,.14,.167),INK)
    for j in range(-4,5):
        x=j*.353
        top=2.316;bottom=.823+cos(j*1.777)*.173
        b.box((x,-2.078,(top+bottom)/2),(.326,.067,top-bottom),PAPER,.011)
        b.box((x,-2.106,bottom+.026),(.351,.094,.063),BRASS)
        b.rod((x-.074,-2.139,bottom+.44),(x+.068,-2.139,1.931),.031,SOOT,5,.056)
    with b.at((3.571,.882,0)):cypress(b,ZERO,1.119,'325948')
    return r

def redHouse():
    r,b=stage('LyricQuay')
    base(b,8.82,5.83,'633246')
    house(b,0,3.072,1.551,3.024,RED,'fc983c',VELVET)
    pitched(b,3.126,3.853,2.27,1.453,'3d3142',BRASS,False)
    house(b,3.741,1.836,1.117,2.127,COAL,'f0b76c',RED)
    pitched(b,5.87,2.581,1.616,1.146,'1d1e31','b06a38')
    for k in [-1,1]:
        b.rod((3.611*k,-2.2,2.154),(3.71*k,-2.2,.21),.129,RED,8)
        b.rod((3.611*k,-2.2,2.154),(3.063*k,-2.2,3.172),.121,RED,8)
    for j in range(-4,5):
        lit_silk(b,(j*.768,-2.267,2.637-.446*cos(j*.393)),.73,'d93425' if j%2 else 'ffad47')
    b.box((0,-2.431,.424),(7.113,.339,.168),GOLD)
    for j in range(-5,6):b.box((j*.655,-2.431,.137),(.111,.148,.537),WOOD)
    return r

def bakery():
    r,b=stage('LoamQuay')
    base(b,8.911,5.678,'874734')
    for j in [-1,0,1]:
        x=2.354*j;h=5.775+j*.731
        b.turn((x,.714,0),[(0,1.178),(1.832,1.153),(2.644,.752),(2.976,.468),(h,.371),(h+.123,.469),(h+.365,.427)],'884132',12)
        for k in range(6):band(b,(x,.714,3.124+k*(h-3.264)/5),.482,.082,IRON,10)
        for k in range(7):band(b,(x,.714,.327+.281*k),1.167,.043,WOOD,12)
        b.disk((x,.714,h+.351),.294,.041,'ffc160',12,glow=.951)
        for dx in [-1,1]:b.box((x+.613*dx,-.491,.538),(.369,.46,1.16),COPPER,.066)
        for n in range(7):
            a=pi*n/6
            b.ball((x+.611*cos(a),-.467,.92+.581*sin(a)),(.265,.277,.238),'a85b3f',7,4)
        b.box((x,-.489,.588),(.912,.167,1.138),FIRE,.082,glow=.951)
        for k in [-1,0,1]:b.disk((x+.281*k,-.611,.569),.038,1.187,COAL,6)
    b.box((0,-1.603,.231),(7.866,.746,.486),BLUE,.081)
    for i in range(-4,5):vessel(b,(i*.933,-1.593,.496),.61+.414*abs(sin(i*2.14)),PAPER if i%3 else AZURE)
    return r

def iceHouse():
    r,b=stage('NetQuay')
    base(b,7.4,5.429,'7493a6')
    house(b,.21,1.917,1.434,2.563,'62473d','ff944c','355868')
    pitched(b,2.77,2.819,1.952,2.53,'d8ebed','bfd4e2',False)
    b.box((0,0,.037),(7.369,5.317,.216),ICE,.076)
    cypress(b,(-2.726,1.458,.114),1.077,'2d574d',INK,True)
    cypress(b,(2.822,1.247,.129),.835,'27514e',INK,True)
    for j in [-1,1]:
        b.rod((j*2.516,-2.341,.084),(j*2.508,-2.281,2.537),.126,INK,8)
        lit_silk(b,(j*2.508,-2.411,2.183),.641,'e84632')
        for i in range(10):
            b.rod((-2.307+i*.446,-2.317,.71),(-2.144+.224*j+i*.442,-2.271,1.832),.016,SALT,5)
    for j in range(6):b.rod((-2.46,-2.34,.716+j*.215),(2.46,-2.34,.718+j*.215),.017,CIN if j==5 else REED,5)
    return r

def lockHouse():
    r,b=stage('CanalQuay')
    base(b,8.7,5.163,PATINA)
    house(b,.02,3.617,1.563,4.851,IRON,'ee924b','376061')
    pitched(b,4.956,4.139,2.414,1.81,'344b49','ad7946',False)
    for k in [-1,1]:
        b.rod((k*2.628,-1.833,0),(k*2.628,-1.833,5.134),.434,BRASS,9)
        for j in [1,3.172,4.381]:band(b,(k*2.628,-1.833,j),.491,.176,INK,9)
        b.rod((k*3.986,-1.712,4.731),(0,-1.763,5.378),.211,IRON,8)
        b.box((3.292*k,-1.751,4.617),(.466,.252,1.617),LIGHT,.097,glow=.684)
    q=Batch('CanalQuayCog0',r,(0,-2.168,2.321))
    gear(q,ZERO,2.371,.29,22,GOLD,1)
    with q.at((0,-.208,0),(pi/2,0,0)):
        q.disk(ZERO,1.762,.153,DARK,18)
        q.hoop((0,0,.113),1.573,.072,BRASS,18)
        for j in ring(8):
            q.rod(xy(j,.36,.153),xy(j,1.621,.153),.082,BRASS,6)
        q.disk((0,0,.14),.396,.184,SEA,12,glow=.616)
    return r

def observatory():
    r,b=stage('MoonQuay')
    base(b,8.481,5.573,NIGHT)
    for i in [-1,1]:
        p=(i*2.359,.698,0)
        with b.at(p):
            b.turn(ZERO,[(0,1.474),(.365,1.377),(.779,1.134),(3.211,1.052),(3.645,1.031)],'2b304a',12)
            for j in range(3):band(b,(0,0,1.13+j*1.193),1.217,.089,BRASS,12)
            canopy(b,(0,0,3.617),1.687,2.316,NIGHT,GOLD)
            for a in ring(9):
                b.rod(xy(a,1.149,1.117),xy(a,1.103,3.494),.089,'65406f',6)
                b.rod(xy(a+.29,1.103,2.11),xy(a+.29,1.113,3.021),.123,SUN,6,glow=.661)
    b.box((0,-.91,1.813),(5.612,1.339,.298),IRIS,.071)
    b.disk((0,-.813,3.376),.192,3.072,GOLD,8)
    q=Batch('MoonQuayRing1',r,(0,-.864,5.178))
    for i in range(3):
        with q.at(ZERO,(pi*.317+i*.771,.166+i*.617,0)):q.hoop(ZERO,1.174+.411*i,.052,GOLD,32)
    q.ball(ZERO,.886,PEARL,18,10,glow=.751)
    return r

def market():
    r,b=stage('SoupQuay')
    base(b,7.231,4.261)
    house(b,.127,2.766,1.326,2.716,'805232','ffbf77','2d5548')
    pitched(b,2.921,3.237,1.751,1.47,'204742','428376')
    for j in [-1,1]:
        lit_silk(b,(2.74*j,-1.791,1.799),.941,'f56b2c')
        for i in range(4):
            x=(i*.535+.393)*j
            b.box((x,-1.672,2.074),(.481,.096,.937),'ad4931',.019)
            b.disk((x,-1.778,.7),.314,1.031,WOOD,9)
            band(b,(x,-1.778,.907),.337,.049,BRASS,9)
            b.turn((x,-1.778,1.202),[(0,.161),(.031,.172),(.162,.264),(.241,.272)],PEARL,9)
    return r

def craft():
    r,b=stage('ReedFerry')
    def hull(z,w,l):
        return [(-l,-.26*w,z),(-l*.477,-w,z),(l*.494,-w,z),(l,-.26*w,z),
                (l,.26*w,z),(l*.494,w,z),(-l*.477,w,z),(-l,-.26*w+.52*w,z)]
    b.loft([hull(0,.571,1.733),hull(.487,.867,2.694),hull(.714,.843,2.777)],WOOD)
    b.loft([hull(.679,.937,2.794),hull(.816,.917,2.816)],GOLD)
    b.loft([hull(.816,.826,2.696),hull(.827,.826,2.711)],DARK)
    for j in [-1,1]:
        for k in [-1,1]:
            b.rod((j*1.151,k*.59,.761),(j*1.151,k*.59,1.81),.065,WOOD,7)
        lit_silk(b,(j*1.411,-.338,1.471),.493,'fc6a39')
    pitched(b,1.801,1.371,.773,.496,PATINA,JADE,False)
    b.rod((.257,-.34,1.276),(2.472,-1.74,0),.076,BRASS,7,.133)
    b.box((.037,-.231,1.468),(1.76,.696,.497),'dc873c',.071,glow=.277)
    return r
def models():
    for factory in [bookshop,redHouse,bakery,iceHouse,lockHouse,observatory,market,craft]:yield factory()

