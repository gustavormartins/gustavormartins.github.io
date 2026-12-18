"""Denoise original Blender renders and make web-optimized WebP assets.
Example: python scripts/prepare-liquid-art.py ./renders public/filmes
"""
import subprocess,sys
from pathlib import Path
from PIL import Image
src,dst=map(Path,sys.argv[1:3]);dst.mkdir(parents=True,exist_ok=True)
for path in sorted(src.glob('*-liquid.png')):
    tmp=path.with_name(path.stem+'-denoised.png')
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(path),'-vf','format=yuv444p,nlmeans=s=12:p=5:r=13,format=rgb24','-frames:v','1',str(tmp)],check=True)
    with Image.open(tmp) as image:
        image.convert('RGB').save(dst/(path.stem+'.webp'),'WEBP',quality=86,method=6)
    tmp.unlink()
