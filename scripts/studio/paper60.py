"""Paper tableau that contrasts painted banks with a passable unpainted channel."""
from pottery import *

CREAM="e0d4b5"
WARM="f2e4bd"
FIBRE="b9986f"
LATE="936b55"
MULBERRY="a74f3a"
LICHEN="466c61"
TINT="768179"
INK="273837"
SABLE="202c32"
CLOTH="6b6b4c"

def xy(u,v):
    # +Y is north in Sculta; this diagonal follows the toy's same walkable court.
    return (-2.551+6.781*u+.7407*v,1.06-7.47*u+.6720*v)

def plate(b,outline,z0,z1,color):
    b.plate([xy(u,v) for u,v in outline],z0,z1,color)

def court_sheet():
    g=Group("InkOpenSheet60")
    b=Batch("InkDryDeckle60",g)
    plate(b,[(-.2,-1.13),(-.095,-1.44),(.044,-1.5),(.25,-1.47),(.433,-1.51),(.624,-1.18),
      (.811,-1.03),(.986,-.76),(1.051,-.55),(1.045,.579),(.919,.932),(.741,1.201),(.506,1.501),
      (.25,1.603),(.069,1.547),(-.131,1.411),(-.21,.969)],.026,.096,CREAM)
    for side in [-1,1]:
       seam=[(-.181,side*.97),(-.119,side*1.261),(.038,side*1.23),(.153,side*1.399),(.337,side*1.228),
          (.52,side*.996),(.723,side*.897),(.977,side*.621)]
       b.tube([(*xy(u,v),.105) for u,v in seam],.025,FIBRE,8)
       for j in range(11):
          k=j*.089-.14
          edge=1.1-.57*max(k,0)
          start=(*xy(k,side*(edge+.075*sin(7*j))),.103)
          end=(*xy(k+.061+.019*sin(j*5),side*(edge-.13+.039*cos(j*3))),.104)
          b.rod(start,end,.009,TINT if j%3 else WARM,8)
    # Two built-in end rods give the pale area readable paper thickness.
    p=Batch("InkBreathingEnds60",g)
    for u,left,right in [(-.16,-1.045,.97),(1.021,-.456,.522)]:
      p.rod((*xy(u,left),.133),(*xy(u,right),.133),.065,LATE,12)
      p.rod((*xy(u,left-.068),.133),(*xy(u,left+.073),.133),.078,LICHEN,12)
      p.rod((*xy(u,right-.071),.133),(*xy(u,right+.068),.133),.078,LICHEN,12)
    return g

def brush_leaves():
    g=Group("InkAcrossTheFold60")
    for k in [-1,1]:
      at=(*xy(.259,k*.58),.122)
      fx=Batch("InkFoldLip"+("Near" if k<0 else "Far")+"60",g,at)
      crop=[(-.117,-.714),(.051,-.694),(.199,-.582),(.305,-.17),(.325,.451),
        (.182,.682),(-.072,.771),(-.207,.649),(-.281,.299),(-.265,-.153),(-.159,-.49)]
      outline=[(x*.7+y*.675*k,-x*.675+y*.74*k) for x,y in crop]
      fx.plate(outline,-.035,.046,INK)
      fx.tube([(x,y,.062) for x,y in outline[2:7]],.018,SABLE,9)
      for j in range(5):
        v=j*.166-.38
        fx.tube([(.175*v,v,.062),(-.19+.107*cos(j),v+.081,.065),(-.247,v+.139,.057)],.012,TINT,8)
    return g

def witness():
    g=Group("InkUnlistedWitness60")
    hem=Batch("FoldedWaitingCoat60",g)
    # Deliberate mulberry crease with the scale of a paper doll, not a new NPC.
    ribs=[
      [(-.29,-.17,.031),(.217,-.19,.031),(.235,.209,.031),(-.285,.169,.031)],
      [(-.191,-.157,.379),(.217,-.123,.379),(.161,.109,.379),(-.167,.131,.379)],
      [(-.119,-.123,.624),(.139,-.102,.624),(.169,.103,.624),(-.141,.117,.624)]]
    hem.loft(ribs,WARM)
    hem.plate([(-.188,-.084),(-.306,.015),(-.365,.283),(-.244,.276),(-.161,.179)],.41,.446,MULBERRY)
    hem.tube([(.042,-.184,.034),(.029,-.129,.282),(-.048,-.12,.544)],.026,MULBERRY,10)
    hem.tube([(-.19,-.014,.549),(-.221,-.107,.377),(-.144,-.171,.302)],.05,LATE,10)
    hem.tube([(.149,-.008,.526),(.222,-.117,.392),(.161,-.18,.316)],.048,CREAM,10)
    face=Batch("FoldedWaitingHead60",g,(.004,-.012,.653))
    face.ball((0,-.011,.036),(.138,.124,.146),FIBRE,12,8)
    face.plate([(-.181,-.103),(-.059,-.184),(.11,-.119),(.17,.019),(.072,.144),(-.109,.123)],.103,.167,SABLE)
    return g

def empty_pass():
    g=Group("InkBlankPass60")
    b=Batch("InkBlankGingerFrame60",g)
    place=[(-.392,-.234),(.243,-.253),(.373,-.139),(.357,.139),(.198,.206),(-.356,.183)]
    b.plate(place,.018,.069,LICHEN)
    b.plate([(x*.85,y*.79) for x,y in place],.069,.104,WARM)
    # Folded ginger paper, left margin separate from the intentionally unmarked centre.
    b.plate([(-.349,-.193),(-.122,-.194),(-.148,-.061),(-.313,.02)],.092,.115,LATE)
    b.rod((-.288,-.157,.121),(-.156,-.161,.121),.016,MULBERRY,9)
    b.rod((-.271,-.109,.117),(-.176,-.113,.117),.014,MULBERRY,9)
    return g

def models():
    return [court_sheet(),brush_leaves(),witness(),empty_pass()]
