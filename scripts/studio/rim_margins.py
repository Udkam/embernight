"""The tide engine, the drum house, and the first open blossom."""
from lacquer_quays import *

def whale():
    r,b=stage('WhaleSlip')
    base(b,7.246,4.6,IRON)
    # Curved salvaged keel on trestles; spine supports an iron windlass.
    for i in range(-4,5):
        x=i*.742
        b.box((x,0,.321),(.188,3.95,.811),BRASS,.032)
        z=3.41-.049*i*i
        for side in [-1,1]:
            a=(x,side*1.855,.66)
            p=(x,side*1.381,z-.826)
            c=(x,0,z)
            b.rod(a,p,.122,BONE,8,.098)
            b.rod(p,c,.101,PAPER,8,.061)
            b.ball(p,.134,GOLD,8,5)
        b.disk((x,0,z+.11),.207,.394,'72b8bd',9,glow=.556)
        if i<4:b.rod((x,0,z),(x+.742,0,3.41-.049*(i+1)**2),.139,PEARL,8)
    with b.at((0,0,1.314),(0,pi/2,0)):
        b.turn(ZERO,[(-3.356,.138),(-2.712,.793),(-1.97,.944),(1.13,.861),(2.779,.365),(3.357,.331)],'30687a',16)
        for t in [-1.87,-1.11,-.33,.473,1.26]:
            band(b,(0,0,t),.946-max(t+1.87,0)*.032,.128,BRASS,16)
    for j in [-1,1]:
        pole(b,j*3.38,-1.724,2.167,EMERALD,BRASS,.214)
    for j in range(2):
        x=1.37-2.057*j
        b.disk((x,.231,3.679),.318,2.741,IRON,9)
        band(b,(x,.231,5.074),.396,.131,GOLD,9)
        band(b,(x,.231,4.683),.36,.127,RED,9)
    drive=Batch('WhaleSlipCog1',r,(-1.513,-1.925,1.518))
    gear(drive,ZERO,1.129,.173,12,BRASS,1)
    return r

def lion():
    r,b=stage('SpringGate')
    base(b,8.386,4.619,'6e3930')
    house(b,0,2.703,1.115,2.623,'9e311b','e19d49','754224')
    pitched(b,2.647,3.412,1.789,1.312,'291c28','d38a36')
    for i in [-1,1]:
        for j in range(3):
            x=i*(.711+.917*j)
            lit_silk(b,(x,-1.698,2.041-.181*(1-j%2)),.77,'ea2717')
            b.facade((x,-1.651,.78),.429,.623,CIN,12)
            b.facade((x,-1.969,.78),.389,.074,BONE,12)
            b.facade((x,-2.019,.78),.131,.054,CIN,12)
        b.disk((3.519*i,-.514,2.697),.093,5.37,BRASS,6)
        b.rod((3.525*i,-.512,5.253),(2.391*i,-.926,5.862),.063,GOLD,7)
        lit_silk(b,(2.716*i,-.873,5.021),.839,'e7341f')
    b.facade((0,-.289,4.663),1.36,1.73,CIN,22)
    b.facade((0,-1.171,4.663),1.376,.112,BRASS,22)
    b.facade((0,-1.256,4.663),1.212,.099,PAPER,22,glow=.255)
    b.facade((0,-1.334,4.663),.551,.061,'af1e16',18)
    for a in ring(14):gem(b,(cos(a)*1.261,-1.277,4.663+sin(a)*1.261),.076,GOLD)
    for side,label in pair():
        baton=Batch('SpringGateBaton'+label,r,(side*1.151,-1.811,3.17))
        baton.rod(ZERO,(-side*.936,.056,1.391),.066,BRASS,7,.093)
        baton.ball((-side*.936,.134,1.391),.187,CIN,10,7)
    return r

def vine(b,p,k,tint):
    with b.at(p,(-.34,.25,.23),(k,k,k)):
        b.turn(ZERO,[(-.073,.084),(.276,.137),(.43,.223),(.617,.646)],tint,10)
        for a in ring(5):
            with b.at(xy(a,.393,.614),(.051,.113,a)):
                b.ball(ZERO,(.341,.288,.072),tint,9,5)
                b.rod((-.311,0,.072),(.251,0,.082),.043,PEARL,5,.014)
        gem(b,(0,0,.691),.126,SUN)

def garden():
    r,b=stage('DawnBower')
    base(b,7.977,4.313,'4b4c56')
    for side in [-1,1]:
        for y in [-1.17,1.17]:
            x=side*2.133
            b.box((x,y,1.326),(.22,.214,2.932),JADE,.032)
            b.box((x,y,.421),(.74,.654,.949),INK,.054)
            b.box((x,y,.887),(.889,.748,.163),BRASS,.019)
            b.rod((x,y,2.677),(x*.709,y,4.214),.091,GOLD,7)
            b.rod((x*.709,y,4.214),(0,y,4.69),.096,GOLD,7)
        for i in range(4):
            x=side*(.662+.548*i)
            b.turn((x,-1.676,0),[(0,.152),(.571,.262),(.622,.252)],'835547',9)
            b.rod((x,-1.684,.561),(x+.071,-1.559,1.172),.031,JADE,6)
            vine(b,(x,-1.559,1.127),.415,[PLUM,PINK,IRIS,AZURE][i])
    for i in range(-2,3):
        z=4.692-.394*abs(i)-1.051*(abs(i)==2)
        b.rod((i*1.011,-1.544,z),(i*1.011,1.629,z),.078,JADE,6)
    for side in [-1,1]:
        for i in range(10):
            a=i*pi/20;x=side*2.163*cos(a);z=2.643+2.068*sin(a)
            with b.at((x,-1.157,z),(.662,.531*i,.366*i)):
                b.ball(ZERO,(.183,.611,.123),['246450','559359'][i%2],9,5)
            if i%2==0:vine(b,(x,-1.312,z),.763,[PINK,IRIS,PEARL,PLUM,AZURE][i//2])
    morning=Batch('DawnBowerVane',r,(0,-.317,4.371))
    vine(morning,ZERO,1.591,'c55b80')
    return r

def models():
    for build in [whale,lion,garden]:yield build()

