"""Generate Android raster assets from the supplied layer PNGs (requires Pillow)."""
from pathlib import Path
from PIL import Image
root=Path(__file__).resolve().parent.parent
assets=root/'assets-provided'; res=root/'android/app/src/main/res'; canvas=Image.Resampling.LANCZOS
for density, px, layerpx in [('mdpi',48,108),('hdpi',72,162),('xhdpi',96,216),('xxhdpi',144,324),('xxxhdpi',192,432)]:
    target=res/f'mipmap-{density}'; target.mkdir(exist_ok=True)
    src=Image.open(assets/'logo-icon-1024.png').convert('RGBA')
    src.resize((px,px),canvas).save(target/'ic_launcher.png')
    from PIL import ImageDraw
    mask=Image.new('L', (px*3,px*3)); ImageDraw.Draw(mask).ellipse((0,0,px*3-1,px*3-1),fill=255)
    r=src.resize((px,px),canvas); from PIL import ImageChops
    r.putalpha(ImageChops.multiply(r.getchannel('A'),mask.resize((px,px),canvas))); r.save(target/'ic_launcher_round.png')
    for layer in ['foreground','background','monochrome']:
        Image.open(assets/f'android-{layer}-432.png').convert('RGBA').resize((layerpx,layerpx),canvas).save(target/f'ic_launcher_{layer}.png')
for version in [26,33]:
    d=res/f'mipmap-anydpi-v{version}'; d.mkdir(exist_ok=True)
    for icon in ['ic_launcher','ic_launcher_round']:
        mono='\n    <monochrome android:drawable="@mipmap/ic_launcher_monochrome" />' if version>=33 else ''
        (d/f'{icon}.xml').write_text('''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@mipmap/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />'''+mono+'\n</adaptive-icon>\n')
draw=res/'drawable-nodpi'; draw.mkdir(exist_ok=True)
mark=Image.open(assets/'logo-mark-1024.png').convert('RGBA'); mark=mark.crop(mark.getbbox()); mark.thumbnail((168,168),canvas)
back=Image.new('RGBA',(288,288)); back.alpha_composite(mark,((288-mark.width)//2,(288-mark.height)//2)); back.save(draw/'syntax_splash_mark.png')
