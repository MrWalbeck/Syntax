"""Derive the first-launch line animation from the supplied logo geometry, unchanged."""
from pathlib import Path
from xml.etree import ElementTree as ET
root=Path(__file__).resolve().parent.parent
ns='http://www.w3.org/2000/svg';q=lambda name:f'{{{ns}}}{name}'
ET.register_namespace('',ns)
source=ET.parse(root/'assets-provided/logo-mark.svg').getroot()
assert source.tag==q('svg')
mark=source.find(q('g'))
assert mark is not None and [x.tag for x in mark]==[q('line')]*4+[q('circle')]*5
safe=ET.Element(q('svg'),{key:source.attrib[key] for key in ['viewBox','width','height']})
style=ET.SubElement(safe,q('style'))
style.text='''
line { stroke-dasharray:1;stroke-dashoffset:1;animation:branch .37s ease-out forwards;animation-delay:var(--delay); }
circle { opacity:0;animation:node .17s ease-out forwards;animation-delay:var(--delay); }
@keyframes branch { to { stroke-dashoffset:0; } }
@keyframes node { to { opacity:1; } }
@media(prefers-reduced-motion:reduce) {line { animation:none;stroke-dashoffset:0; } circle { animation:none;opacity:1; }}
'''
copy=ET.SubElement(safe,q('g'),{key:mark.attrib[key] for key in ['transform','fill']})
for i,el in enumerate(mark):
    is_line=i<4
    allowed=['x1','y1','x2','y2','stroke','stroke-width','stroke-linecap'] if is_line else ['cx','cy','r']
    delay=(.15,.36,.72,.86, .04,.46,.68,1.03,1.18)[i]
    a={key:el.attrib[key] for key in allowed};a['style']=f'--delay:{delay}s'
    if is_line:a['pathLength']='1'
    ET.SubElement(copy,el.tag,a)
ET.ElementTree(safe).write(root/'public/syntax-logo-draw.svg',encoding='utf-8',xml_declaration=True)
