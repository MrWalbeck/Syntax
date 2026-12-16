from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
import os, sys
root=Path(__file__).resolve().parent.parent
output=Path(sys.argv[1]).resolve()
output.parent.mkdir(parents=True,exist_ok=True)
exclude={'node_modules','dist','.gradle','build','.git','capacitor-cordova-android-plugins'}
with ZipFile(output,'w',ZIP_DEFLATED,compresslevel=8) as archive:
    for current, dirs, files in os.walk(root):
        d=Path(current); dirs[:]=sorted(s for s in dirs if s not in exclude and not (d.relative_to(root).parts==('android','app','src','main','assets') and s=='public'))
        for name in sorted(files):
            f=d/name; rel=f.relative_to(root)
            if f.is_symlink() or f==output or name in {'local.properties','capacitor.config.json','capacitor.plugins.json'} or name.startswith('.env') or name.endswith(('.tsbuildinfo','.jks','.keystore','.apk','.aab')):continue
            archive.write(f,Path('Syntax')/rel)
