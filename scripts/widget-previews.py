from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
root=Path(__file__).resolve().parent.parent
out=root/'android/app/src/main/res/drawable-nodpi';out.mkdir(exist_ok=True)
regular='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';bold='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
for name,w in [('streak',264),('tip',540),('progress',540)]:
 im=Image.new('RGBA',(w,238));d=ImageDraw.Draw(im);accent='#DB6A33';text='#FAF7F2';muted='#B7B0A6'
 d.rounded_rectangle((2,2,w-3,235),radius=30, fill='#2A2724',outline='#3A3631',width=3)
 def row(x,y,s,sz=25,color=text,em=False):d.text((x,y),s,fill=color,font=ImageFont.truetype(bold if em else regular,sz))
 if name=='tip':
  row(26,28,"Today's tip",28,accent,True); row(26,72,'A phrase can contain smaller',25);row(26,108,'phrases inside it.',25);row(26,158,'Practice now',26,accent,True)
 else:
  x=76 if name=='streak' else 32; y=22 if name=='streak' else 57; pct=60 if name=='streak' else 70
  d.ellipse((x,y,x+111,y+111),outline='#3A3631',width=11);d.arc((x,y,x+111,y+111),start=-90,end=-90+360*pct/100,fill=accent,width=11);row(x+25,y+36,f'{pct}%',27,text,True)
  if name=='streak':row(53,164,'5 day streak',23,text,True)
  else:row(173,67,'Level 4',31,text,True);row(173,114,'1,240 XP · 120 questions',24,muted)
 im.save(out/f'syntax_widget_preview_{name}.png')
