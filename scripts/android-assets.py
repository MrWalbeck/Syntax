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
# Android's no-background splash masks a 288 dp drawable to a 192 dp circle.
# Leave at least 4 px of radial clearance for resampling at different densities.
splash_size = 288
safe_radius = 92
mark = Image.open(assets/'logo-mark-1024.png').convert('RGBA')
mark = mark.crop(mark.getchannel('A').getbbox())
mark.thumbnail((136, 136), canvas)
back = Image.new('RGBA', (splash_size, splash_size))
back.alpha_composite(mark, ((splash_size - mark.width)//2, (splash_size - mark.height)//2))
alpha = back.getchannel('A')
center = splash_size / 2
if not alpha.getbbox() or any(
    (x + 0.5 - center)**2 + (y + 0.5 - center)**2 > safe_radius**2
    for y in range(splash_size) for x in range(splash_size) if alpha.getpixel((x, y))
):
    raise ValueError('Splash artwork exceeds the safe circle or is empty')
back.save(draw/'syntax_splash_mark.png')
