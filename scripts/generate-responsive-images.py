"""Regenerate responsive image variants: python3 scripts/generate-responsive-images.py (requires Pillow)."""
from pathlib import Path
from PIL import Image
from urllib.parse import quote
import hashlib, io, json, re
root=Path(__file__).resolve().parent.parent;public=root/'public';out=public/'responsive';out.mkdir(exist_ok=True)
sources=[*sorted((public/'Course-pictures-updated').glob('*.webp')),public/'logos/hero-main.webp'];manifest={}
for source in sources:
 image=Image.open(source);width,height=image.size;variants=[]
 for size in ([240,400,640] if source.name=='hero-main.webp' else [480,800]):
  if size>=width:continue
  resized=image.resize((size,round(height*size/width)),Image.Resampling.LANCZOS)
  buffer=io.BytesIO();resized.save(buffer,format='WEBP',quality=90,method=6)
  data=buffer.getvalue()
  if len(data)>=source.stat().st_size:continue
  sha=hashlib.sha256(data).hexdigest()[:10]
  stem=re.sub('[^a-z0-9]+','-',source.stem.lower()).strip('-');name=f'{stem}-{size}-{sha}.webp';(out/name).write_bytes(data)
  variants.append({'src':'/responsive/'+name,'width':size,'height':resized.height,'bytes':len(data)})
 original='/'+quote(source.relative_to(public).as_posix(),safe='/')
 manifest[original]={'width':width,'height':height,'sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'variants':variants,'srcSet':', '.join([*(f"{v['src']} {v['width']}w" for v in variants),f'{original} {width}w'])}
(root/'src/data/responsiveImageManifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print(f'Generated variants for {len(manifest)} images. Original artwork and full-size files retained.')
