"""Render caption-first course clips from the exact Syntax trees and scene text."""
from pathlib import Path
import json
import math
import wave
import numpy as np
import os
import re
import subprocess
import shutil
from tempfile import TemporaryDirectory
from PIL import Image, ImageFont
from media_render_scale import HiDraw, px

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/lesson-videos'
OUT.mkdir(parents=True, exist_ok=True)
FONTS = Path(os.environ.get('SYNTAX_TUTORIAL_FONTS', '/usr/share/fonts/truetype/dejavu'))
LESSON_INDEX = ROOT/'src/content/lesson-videos.json'
LESSONS = json.loads(LESSON_INDEX.read_text())
VOICES = Path(os.environ['SYNTAX_NARRATION_WAVS'])
RATE=48000
AUDIO_ONLY=os.environ.get('SYNTAX_AUDIO_ONLY')=='1'
ONLY=set(os.environ.get('SYNTAX_ONLY_LESSONS','').split(','))-{''}
TREES = {t['id']:t for file in (ROOT/'src/content').glob('trees*.json') for t in json.loads(file.read_text())}
W,H = 720,900
INK='#302820'; PAPER='#fcf7ec'; MUTED='#674e3d'; ORANGE='#9e431c'; GOLD='#ffe0ca'; DARK='#201d1a'; CREAM='#fff5e5'; LIGHT='#e7d6c4'; CORAL='#ff9d6a'; SOFT='#9a7762'

def f(size, family='DejaVuSans'):
    return ImageFont.truetype(str(FONTS / (family+'.ttf')), px(size))

def parts(text):
    return re.findall(r"[A-Za-z]+(?:['’-][A-Za-z]+)*|\d+",text)

def root_of(value):
    tokens=iter(re.findall(r"\[|\]|[^\s\[\]]+",value))
    def one():
        tag=next(tokens); children=[]
        for t in tokens:
            if t==']': return tag,children
            children.append(one() if t=='[' else t)
        raise ValueError('Missing closing bracket')
    assert next(tokens)=='['
    tree=one();assert next(tokens,None) is None
    return tree

def lines(draw,text,font,limit):
    rows=[]; line=''
    for word in text.split():
        trial=f'{line} {word}'.strip()
        if line and draw.textlength(trial,font=font)>limit: rows.append(line);line=word
        else: line=trial
    return rows+[line]

def short_font(text,size,width,draw,name='DejaVuSans-Bold'):
    while size>15 and draw.textlength(text,font=f(size,name))>width: size-=1
    return f(size,name)

def graph(draw,scene,alpha):
    tree_data=TREES[scene['tree']] if 'tree' in scene else scene
    structure=root_of(tree_data['bracket']); sentence=tree_data['sentence']
    leaf_count=0; nodes={}
    def walk(n,name='',depth=0):
        nonlocal leaf_count
        if isinstance(n,str):
            k=leaf_count;leaf_count+=1;nodes[name]=(k,depth,n,True);return k
        label, kids=n
        assert kids
        xs=[walk(kid,f'{name}.{i}' if name else str(i),depth+1) for i,kid in enumerate(kids)]
        nodes[name]=((xs[0]+xs[-1])/2,depth,label,False)
        return (xs[0]+xs[-1])/2
    walk(structure)
    terminals=[n[2] for _,n in sorted(nodes.items(),key=lambda kv:kv[1][0]) if n[3]]
    assert [x.lower() for x in terminals]==[x.lower() for x in parts(sentence)],(sentence,terminals)
    focus=set(scene['focus']);assert focus<=set(nodes),(sentence,focus-set(nodes))
    top=458; tail=760; stride=min(92,(tail-top)/max(n[1] for n in nodes.values())); horizontal=630/leaf_count
    sentence_text=sentence if sentence.endswith(('.', '?','!')) else sentence+'.'
    draw.text((360,345),sentence_text,font=short_font(sentence_text,27,622,draw),fill=INK,anchor='mm')
    draw.line((61,373,659,373),fill='#d0bca5',width=2)
    if scene.get('cue'):
        cue=scene['cue'];draw.rounded_rectangle((61,387,659,426),16,fill=GOLD)
        draw.text((360,406),cue,font=short_font(cue,25,574,draw),fill=ORANGE,anchor='mm')
    def coords(key):
        x,depth,label,word=nodes[key];return 45+(x+.5)*horizontal,top+stride*depth,label,word
    def parent(key): return key.rpartition('.')[0]
    def show(key):
        stage=scene.get('stage');x,depth,tag,word=nodes[key];del x,depth,tag
        if stage=='words': return word or any(parent(k)==key and nodes[k][3] for k in nodes if k!=key)
        return bool(key) or stage!='phrases'
    for key in nodes:
        if not key or not show(key) or not show(parent(key)):continue
        x,y,_,word=coords(key);px,py,_,_=coords(parent(key))
        focused=key in focus or parent(key) in focus
        draw.line((px,py+15,x,y-(7 if word else 14)),fill=ORANGE if focused and alpha else SOFT,width=5 if focused and alpha else 2)
    for key in nodes:
        if not show(key):continue
        x,y,label,word=coords(key)
        if word:
            draw.text((x,y),label,anchor='mm',font=short_font(label,24,horizontal-2,draw),fill=INK)
        else:
            focused=key in focus and alpha
            font=short_font(label,22,46,draw)
            radius_x=max(18,(draw.textlength(label,font=font)/2+8))
            if focused:
                extra=4+alpha*3;draw.ellipse((x-radius_x-extra,y-15-extra,x+radius_x+extra,y+15+extra),fill=GOLD)
            draw.rounded_rectangle((x-radius_x,y-15,x+radius_x,y+15),12,fill=ORANGE if focused else PAPER,outline=ORANGE if focused else SOFT,width=2)
            draw.text((x,y+1),label,font=font,anchor='mm',fill=PAPER if focused else INK)

def comparison(draw):
    for y,title,detail in [(419,'I used the telescope','PP is a daughter of VP'),(588,'The man had the telescope','PP is inside the object NP')]:
        draw.rounded_rectangle((79,y,641,y+126),24,fill=GOLD)
        draw.text((104,y+21),title,font=f(28,'DejaVuSans-Bold'),fill=INK)
        draw.text((104,y+74),detail,font=f(26),fill=ORANGE)

mark=Image.open(ROOT/'assets-provided/logo-mark-cream-1024.png').convert('RGBA');mark.thumbnail((px(45),px(45)),Image.Resampling.LANCZOS)

def picture(clip,scene,step,total,alpha):
    sheet=Image.new('RGB',(px(W),px(H)),DARK);draw=HiDraw(sheet)
    sheet.paste(mark,(px(35),px(24)),mark)
    draw.text((96,37),'SYNTAX  /  LESSON VIDEO',font=f(21,'DejaVuSans-Bold'),fill=CREAM)
    draw.text((650,43),f'{step}/{total}',font=f(21),fill=CORAL,anchor='rm')
    draw.line((36,83,684,83),fill='#635142',width=2)
    title=clip['title']; draw.text((36,101),title,font=short_font(title,43,648,draw,'DejaVuSerif'),fill=CREAM)
    font=f(29); rows=lines(draw,scene['caption'],font,648)
    if len(rows)>4:font=f(26);rows=lines(draw,scene['caption'],font,648)
    assert len(rows)<=4
    for i,line in enumerate(rows): draw.text((36,164+i*34),line,font=font,fill=LIGHT)
    draw.rounded_rectangle((36,312,684,811),28,fill=PAPER)
    if scene.get('compare'):
        caption=scene['sentence'];draw.text((360,358),caption,font=short_font(caption,27,615,draw),fill=INK,anchor='mm');comparison(draw)
        cue=scene.get('cue','');draw.text((360,761),cue,font=short_font(cue,25,599,draw),fill=ORANGE,anchor='mm')
    else: graph(draw,scene,alpha)
    tag=scene['tag'];draw.text((39,849),tag,font=short_font(tag,27,637,draw),fill=CORAL)
    return sheet

def wav_bytes(path):
    """Decode safely and trim unusually long silence, retaining room around the voice."""
    raw=subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-map','0:a:0','-ar',str(RATE),'-ac','1','-f','s16le','-'])
    samples=np.frombuffer(raw,dtype='<i2')
    assert 2*RATE<len(samples)<45*RATE,(path,len(samples))
    size=RATE//50
    windows=samples[:len(samples)//size*size].reshape(-1,size).astype(np.float64)
    active=np.flatnonzero(np.sqrt(np.mean(windows**2,axis=1))>165)
    assert len(active)>50,(path,'No sufficient audible narration')
    left=max(0,int(active[0])*size-int(.12*RATE));right=min(len(samples),(int(active[-1])+1)*size+int(.26*RATE))
    return samples[left:right]

def voice_file(lesson,language,i):
    candidates=[f'{lesson}-{language}-{i}.wav',f'{lesson}-{i}-{language}.wav',f'{lesson}-{i}-{"english" if language=="en" else "urdu"}.wav']
    for name in candidates:
        if (VOICES/name).is_file():return VOICES/name
    raise FileNotFoundError(f'No {lesson}, scene {i}, language {language} WAV in {VOICES}')

for clip in LESSONS:
    if ONLY and clip['lesson'] not in ONLY:continue
    with TemporaryDirectory(prefix='syntax-lesson-') as td:
        work=Path(td);entries=[];total=len(clip['scenes']);lesson=clip['lesson']
        audio={'en':[],'ur':[]}
        for i,scene in enumerate(clip['scenes'],1):
            voices={lang:wav_bytes(voice_file(lesson,lang,i)) for lang in audio}
            # Both languages share scene boundaries and seek points; never cut long speech.
            live_seconds=max(len(samples)/RATE for samples in voices.values())
            duration=max(scene['seconds'],math.ceil(live_seconds+.7));scene['seconds']=duration
            for lang,samples in voices.items():
                gap=duration*RATE-len(samples)-int(.19*RATE)
                assert gap>0,(lesson,lang,i)
                audio[lang].append(np.pad(samples,(int(.19*RATE),gap),constant_values=0))
            if not AUDIO_ONLY:
                for j,alpha in enumerate((0,.6,1)):
                    step=work/f'step-{i}-{j}.png';sheet=picture(clip,scene,i,total,alpha);sheet.save(step)
                    entries.append((step,.12 if j<2 else duration-.24))
                if i==1: sheet.save(OUT/f'{lesson}.jpg',quality=90,optimize=True)
        duration=sum(s['seconds'] for s in clip['scenes']); base=work/'video.mp4'
        if AUDIO_ONLY:
            shutil.copyfile(OUT/f'{lesson}-en.mp4',base)
        else:
            listing=work/'frames.txt';listing.write_text(''.join(f"file '{p.name}'\nduration {duration:.2f}\n" for p,duration in entries)+f"file '{entries[-1][0].name}'\n")
            process=['ffmpeg','-hide_banner','-loglevel','error','-y','-f','concat','-safe','1','-i',str(listing),'-vf','fps=24,setsar=1,format=yuv420p','-t',str(duration),'-c:v','libx264','-profile:v','baseline','-level:v','4.0','-tune','stillimage','-crf','18','-threads','2','-an',str(base)]
            subprocess.run(process,check=True)
        for lang,chunks in audio.items():
            joined=work/f'{lang}.wav'
            with wave.open(str(joined),'wb') as output:
                output.setnchannels(1);output.setsampwidth(2);output.setframerate(RATE)
                output.writeframes(np.concatenate(chunks).astype('<i2').tobytes())
            level_filter='loudnorm=I=-16:TP=-2.7:LRA=7,alimiter=limit=0.74:level=0:attack=5:release=35:latency=1'
            # This clip exhibited a small AAC reconstruction overshoot; leave extra headroom.
            if lesson=='u3l2' and lang=='en':level_filter+=',volume=-1.1dB'
            mux=['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(base),'-i',str(joined),'-map','0:v:0','-map','1:a:0','-c:v','copy','-af',level_filter,'-ac','1','-ar',str(RATE),'-c:a','aac','-b:a','96k','-metadata:s:a:0',f'language={"eng" if lang=="en" else "urd"}','-movflags','+faststart',str(OUT/f'{lesson}-{lang}.mp4')]
            subprocess.run(mux,check=True)
        (OUT/f'{lesson}.mp4').unlink(missing_ok=True)
        print(f'{lesson}: {duration}s with both narration languages')
LESSON_INDEX.write_text(json.dumps(LESSONS,ensure_ascii=False,indent=2)+'\n')
