"""Validate the bundled bilingual MP4s, including audio in every scene."""
from pathlib import Path
from hashlib import sha256
import json
import subprocess
import re
import sys
from zipfile import ZipFile
import numpy as np

ROOT=Path(__file__).resolve().parents[1]
clips=json.loads((ROOT/'src/content/lesson-videos.json').read_text())
media=ROOT/'public/lesson-videos'
actual={x.name for x in media.iterdir()}
expected={x['lesson']+s for x in clips for s in ('.jpg','-en.mp4','-ur.mp4')}
assert actual==expected,(actual-expected,expected-actual)


def fingerprint(p,selector):
    return subprocess.check_output(['ffmpeg','-hide_banner','-loglevel','error','-i',p,'-map',selector,'-c','copy','-f','hash','-hash','sha256','-'],text=True).strip()


def check_clip(clip):
    name=clip['lesson']; duration=sum(s['seconds'] for s in clip['scenes']);video=set();audio=set();levels={}
    for language, code in (('en','eng'),('ur','urd')):
        path=media/f'{name}-{language}.mp4'
        meta=json.loads(subprocess.check_output(['ffprobe','-v','error','-show_entries','stream=codec_name,codec_type,pix_fmt,width,height:stream_tags=language:format=duration','-of','json',path],text=True))
        streams={s['codec_type']:s for s in meta['streams']}
        assert set(streams)=={'video','audio'} and len(meta['streams'])==2,path
        v=streams['video'];a=streams['audio']
        assert v['codec_name']=='h264' and v['pix_fmt']=='yuv420p' and (v['width'],v['height'])==(960,1200),path
        assert a['codec_name']=='aac' and a['tags']['language']==code,path
        assert abs(float(meta['format']['duration'])-duration)<.12,(path,meta['format']['duration'],duration)
        video.add(fingerprint(path,'0:v:0'));audio.add(fingerprint(path,'0:a:0'))
        pcm=subprocess.check_output(['ffmpeg','-v','error','-i',path,'-map','0:a:0','-ac','1','-ar','16000','-f','s16le','-'])
        signal=np.frombuffer(pcm,dtype='<i2').astype(np.float32)
        assert .10<np.abs(signal).max()/32768<.98,(path,'level outside usable range')
        loud=subprocess.run(['ffmpeg','-hide_banner','-i',path,'-map','0:a:0','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True,check=True).stderr.rsplit('Summary:',1)[-1]
        integrated=float(re.search(r'I:\s*(-?[0-9.]+) LUFS',loud)[1]);peak=float(re.search(r'Peak:\s*(-?[0-9.]+) dBFS',loud)[1]);assert -19.5<integrated<-13.5 and peak<=-1.0,(path,integrated,peak)
        levels[language]={'integrated_lufs':integrated,'true_peak_dbfs':peak}
        start=0
        for step,scene in enumerate(clip['scenes'],1):
            end=start+scene['seconds']
            windows=signal[start*16000:end*16000].reshape(-1,320)
            active=np.count_nonzero(np.sqrt(np.mean(windows**2,axis=1))>190)
            assert .02*active>=3,(path,step,'insufficient speech in scene')
            start=end
        if len(sys.argv)>1:
            with ZipFile(sys.argv[1]) as apk:
                assert apk.read('assets/public/lesson-videos/'+path.name)==path.read_bytes(),path
    assert len(video)==1,(name,'caption frames differ across audio languages')
    assert len(audio)==2,(name,'audio tracks do not differ')
    assert abs(levels['en']['integrated_lufs']-levels['ur']['integrated_lufs'])<=2.0,(name,levels)
    return {'lesson':name,'duration':duration,'audio_level':levels,'en':sha256((media/f'{name}-en.mp4').read_bytes()).hexdigest(),'ur':sha256((media/f'{name}-ur.mp4').read_bytes()).hexdigest()}

print(json.dumps([check_clip(clip) for clip in clips],indent=2))
