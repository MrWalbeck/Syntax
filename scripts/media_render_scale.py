"""Draw at true 4/3 pixel density while retaining the layout's 720x900 grid."""
from PIL import ImageDraw

SCALE=4/3

def px(value):
    return round(value*SCALE)

class HiDraw:
    def __init__(self,image):self.draw=ImageDraw.Draw(image)
    def text(self,point,*args,**kwargs):return self.draw.text(tuple(map(px,point)),*args,**kwargs)
    def textlength(self,*args,**kwargs):return self.draw.textlength(*args,**kwargs)/SCALE
    def ellipse(self,points,**kwargs):return self.draw.ellipse(tuple(map(px,points)),**kwargs)
    def line(self,points,width=1,**kwargs):return self.draw.line(tuple(map(px,points)),width=px(width),**kwargs)
    def rounded_rectangle(self,points,radius=0,width=1,**kwargs):return self.draw.rounded_rectangle(tuple(map(px,points)),radius=px(radius),width=px(width),**kwargs)
