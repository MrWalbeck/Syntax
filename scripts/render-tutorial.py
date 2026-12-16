"""Build a local caption-led H.264 tutorial from captured Syntax frames."""
from pathlib import Path
import json
import os
import subprocess
from PIL import Image, ImageDraw, ImageFont, ImageOps
from media_render_scale import HiDraw, px

ROOT = Path(__file__).resolve().parents[1]
FRAMES = Path(os.environ.get('SYNTAX_TUTORIAL_FRAMES', '/tmp/syntax-tutorial-frames'))
OUT = ROOT / 'public/tutorial'
OUT.mkdir(parents=True, exist_ok=True)
W, H = 720, 900
BG, TEXT, MUTED, ACCENT = '#201d1a', '#fbf4e8', '#e6d6c4', '#ff9a64'
FONT = Path(os.environ.get('SYNTAX_TUTORIAL_FONTS', '/usr/share/fonts/truetype/dejavu'))
sections = json.loads((ROOT / 'src/content/tutorial.json').read_text())

def font(name, size):
    return ImageFont.truetype(str(FONT / (name + '.ttf')), px(size))

def text_rows(draw, text, face, width):
    lines, line = [], ''
    for word in text.split():
        maybe = f'{line} {word}'.strip()
        if line and draw.textlength(maybe, font=face) > width:
            lines.append(line)
            line = word
        else:
            line = maybe
    return lines + [line]

def slate(chapter, title, body, label, capture):
    frame = Image.new('RGB', (px(W), px(H)), BG)
    draw = HiDraw(frame)
    mark = Image.open(ROOT / 'assets-provided/logo-mark-cream-1024.png').convert('RGBA'); mark.thumbnail((px(47),px(47)),Image.Resampling.LANCZOS)
    frame.paste(mark,(px(36),px(25)),mark)
    draw.text((98,34),'SYNTAX',font=font('DejaVuSans-Bold',21),fill=TEXT)
    draw.text((596,34),f'{chapter:02d} / 04',font=font('DejaVuSans',19),fill=ACCENT)
    draw.line((36,82,684,82),fill='#55463b',width=2)
    heading=font('DejaVuSerif',41)
    draw.text((36,100),title,font=heading,fill=TEXT)
    face=font('DejaVuSans',28)
    lines=text_rows(draw,body,face,646)
    if len(lines)>3: raise ValueError(f'Caption too long: {body}')
    for i,line in enumerate(lines):draw.text((36,160+i*35),line,font=face,fill=MUTED)
    draw.rounded_rectangle((52,273,668,844),26,fill='#342b25',outline='#b16a47',width=2)
    draw.text((75,288),label,font=font('DejaVuSans-Bold',19),fill=ACCENT)
    sample=Image.open(capture).convert('RGB')
    # Crop vertically to the actual controls of the phone-width screenshot.
    focus={
        'learn-1':65,'learn-2':22,'tree-1':45,'tree-2':200,
        'practice-1':155,'practice-2':46,'backup-1':230,'backup-2':45,
    }[capture.stem]
    scale=sample.width/393
    y=int(focus*scale)
    image=ImageOps.fit(sample.crop((0,y,sample.width,min(sample.height,y+int(430*scale)))), (px(570),px(499)), Image.Resampling.LANCZOS, centering=(.5,.07))
    mask=Image.new('L',image.size); ImageDraw.Draw(mask).rounded_rectangle((0,0,*image.size),px(18),fill=255)
    frame.paste(image,(px(75),px(324)),mask)
    for i in range(4):
        x=255+54*i;draw.rounded_rectangle((x,867,x+43,873),3,fill=ACCENT if i==chapter-1 else '#695548')
    return frame

labels=[('LEARNING PATH','INSIDE THE LESSON'),('TYPE YOUR SENTENCE','READ THE TREE'),('PRACTICE OPTIONS','QUICK QUIZ'),('PROFILE','BACKUP AND RESTORE')]
images=[]
for i,item in enumerate(sections):
    for j in (1,2):
        src=FRAMES / f"{item['id']}-{j}.png"
        slide=slate(i+1,item['title'],item['caption'],labels[i][j-1],src)
        slide.save(FRAMES/f'slate-{i+1}-{j}.png'); images.append(FRAMES/f'slate-{i+1}-{j}.png')
Image.open(images[0]).save(OUT/'quick-start-poster.jpg',quality=90,optimize=True)
clips=[]
for i,slide in enumerate(images):
    duration=(3 if i%2==0 else sections[i//2]['seconds']-3)
    clip=FRAMES/f'clip-{i:02d}.mp4'
    cmd=['ffmpeg','-hide_banner','-loglevel','error','-y','-loop','1','-framerate','24','-i',str(slide),'-t',str(duration)]
    cmd+=['-vf','setsar=1,format=yuv420p','-c:v','libx264','-profile:v','baseline','-level:v','4.0','-tune','stillimage','-crf','18','-threads','2','-an',str(clip)]
    subprocess.run(cmd,check=True);clips.append(clip)
listing=FRAMES/'clips.txt'; listing.write_text(''.join(f"file '{p.name}'\n" for p in clips))
subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','1','-i',str(listing),'-c','copy','-movflags','+faststart',str(OUT/'quick-start.mp4')],check=True)
