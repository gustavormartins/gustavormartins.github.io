#!/usr/bin/env python3
"""Liquid Glass project films. Original optical-glass renders + verified evidence.
Run after render-liquid-art.py / prepare-liquid-art.py:
  python scripts/render-project-trailers.py
Dependencies: Python, Pillow, NumPy, ffmpeg/ffprobe, Space Grotesk or DejaVu.
The existing blast.mp4 and opslens.mp4 recordings are never overwritten.
"""
from trailer_audio import attach
import argparse
import json
import math
import os
import subprocess
from functools import lru_cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps

W, H, FPS = 1280, 720, 60
INTRO, OUTRO = 2.0, 2.5
PALETTE = {
    'sales': ('Blohsh Sales', '#39ff14', 'CONCEITO / CONCEPT', 'Data · Automation', 'Commercial intelligence', 'EM DESENVOLVIMENTO / IN DEVELOPMENT'),
    'opslens': ('OpsLens', '#59ff7c', 'DEMO REAL / REAL DEMO', 'Python · FastAPI · SQLite', 'Operational signals', 'DADOS SINTÉTICOS / SYNTHETIC DATA'),
    'blast': ('BlohshBlast', '#bfb9fa', 'DEMO REAL / REAL DEMO', 'JavaScript · TypeScript · PWA', '8 × 8 · Block puzzle', 'DEMO LOCAL / LOCAL DEMO'),
    'salinha': ('Salinha Linux', '#a5f178', 'CÓDIGO / SOURCE', 'Bash · KDE · Wayland', 'Linux compatibility', 'KIT COMUNITÁRIO / COMMUNITY KIT'),
    'blohshos': ('BlohshOS', '#a8d8ff', 'CONCEITO / CONCEPT', 'Fedora · Bash · Linux', 'Personal Linux workflow', 'EXPERIMENTAL / EXPERIMENTAL'),
    'replica': ('Replica', '#ffd4b4', 'CÓDIGO / SOURCE', 'Rust · CI · Clippy', 'Audio player bootstrap', 'SEM ÁUDIO AINDA / NO AUDIO YET'),
}
FONTS=[
    os.environ.get('TRAILER_FONT_BOLD','/usr/share/fonts/truetype/artifacts/space-grotesk/SpaceGrotesk_700Bold.ttf'),
    os.environ.get('TRAILER_FONT_REGULAR','/usr/share/fonts/truetype/artifacts/space-grotesk/SpaceGrotesk_400Regular.ttf'),
    os.environ.get('TRAILER_FONT_MONO','/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf')
]
@lru_cache(maxsize=None)
def font(size,k=0):
    path=FONTS[k]
    if not Path(path).exists():path='/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold.ttf' if k==0 else 'Mono.ttf' if k==2 else '.ttf')
    return ImageFont.truetype(path,size)

def text(d,xy,s,size=28,fill='#f2f7f3',k=0,anchor=None):
    d.text(xy,s,font=font(size,k),fill=fill,anchor=anchor)

def rgb(h):return tuple(int(h[i:i+2],16) for i in (1,3,5))
def blend(a,b,u):return tuple(round(x+(y-x)*u) for x,y in zip(a,b))
def ease(x):
    u=max(0,min(1,x));return u*u*(3-2*u)

def glass(im,box,r=24,opacity=.09,tint='#ffffff',dark=.38,highlight=False):
    """Blur the real underlying frame, add translucent material and specular rim."""
    x,y,x2,y2=map(int,box);w=x2-x;h=y2-y
    if w<=0 or h<=0:return
    # Blend matte into refracted underlying scene to maintain contrast.
    crop=im.crop((x,y,x2,y2)).filter(ImageFilter.GaussianBlur(14))
    crop=Image.blend(crop,Image.new('RGB',(w,h),'#050807'),dark)
    crop=Image.blend(crop,Image.new('RGB',(w,h),tint),opacity)
    mask=Image.new('L',(w,h));ImageDraw.Draw(mask).rounded_rectangle((0,0,w-1,h-1),r,fill=255)
    im.paste(crop,(x,y),mask)
    d=ImageDraw.Draw(im)
    d.rounded_rectangle((x,y,x2-1,y2-1),r,outline=blend((44,58,53),rgb(tint),.52 if highlight else .27),width=2)
    # A restrained specular top glint.
    d.line((x+r,y+2,x2-r,y+2),fill=blend((46,61,54),rgb(tint),.48 if highlight else .2),width=2)

@lru_cache(maxsize=6)
def artwork(artdir,id):
    return Image.open(Path(artdir)/(id+'-liquid.webp')).convert('RGB')

@lru_cache(maxsize=12)
def studio(artdir,id,mode='right'):
    """Slow cinematic camera drift across original ray-traced glass artwork."""
    accent=PALETTE[id][1];a=np.array(rgb(accent),dtype=float)
    yy,xx=np.mgrid[0:H,0:W]
    glow=np.exp(-(((xx-(950 if mode=='right' else 650))/520)**2+((yy-360)/560)**2))
    base=np.zeros((H,W,3),np.float32)+np.array([6,10,9]);base+=glow[...,None]*a*.055
    im=Image.fromarray(np.uint8(np.clip(base,0,255)),'RGB')
    # Square image merges into dark wide composition through feathered edges.
    size=790 if mode=='right' else 850
    source=artwork(artdir,id).resize((size,size),Image.Resampling.LANCZOS)
    placex=(535 if mode=='right' else (W-size)//2);placey=(H-size)//2
    ys,xs=np.mgrid[0:size,0:size]
    nx=(xs-size*.5)/(size*.5);ny=(ys-size*.5)/(size*.5)
    m=np.clip((1.15-np.sqrt((nx*.92)**2+(ny*.94)**2))*2.7,0,1)
    if mode=='right':m*=np.clip((xs-size*.035)/(size*.25),0,1)
    mask=Image.fromarray(np.uint8(m*255),'L')
    im.paste(source,(placex,placey),mask)
    # Vignette retains a deep charcoal bottom and left for subtitles and type.
    dark=np.clip(((xx-W*.56)/(W*.69))**2+((yy-H*.45)/(H*.86))**2,0,1)*.29
    im=Image.blend(im,Image.new('RGB',(W,H),'#050807'),.07)
    im.paste(Image.new('RGB',(W,H),'#050807'),(0,0),Image.fromarray(np.uint8(dark*255),'L'))
    return im

def frame(artdir,id,t,duration,mode='right'):
    name,accent,kind,stack,tag,status=PALETTE[id]
    # Evaluate camera position continuously, resampling from the original plate.
    plate=studio(artdir,id,mode)
    scale=1/(1+.014*t)
    cx=930 if mode=='right' else W/2
    dx=10*math.sin(.33*t)
    dy=9*math.cos(.27*t)
    im=plate.transform((W,H),Image.Transform.AFFINE,
        (scale,0,cx*(1-scale)-dx*scale,0,scale,H/2*(1-scale)-dy*scale),
        Image.Resampling.BILINEAR,fillcolor='#060a09')
    # Brand and evidence kind are useful context, not decorative fake telemetry.
    glass(im,(48,31,240,76),21,dark=.55)
    glass(im,(W-348,31,W-48,76),21,tint=accent,opacity=.035,dark=.68)
    d=ImageDraw.Draw(im)
    text(d,(65,44),'GM_ / BLOHSH',20,'#eff5ef',2)
    text(d,(W-70,44),kind,17,'#edf5ee',2,'ra')
    d.rounded_rectangle((48,681,1232,684),2,fill='#28342e')
    d.rounded_rectangle((48,681,48+1184*min(1,t/duration),684),2,fill=accent)
    return im

def intro(artdir,id,t,duration):
    name,accent,kind,stack,tag,status=PALETTE[id]
    im=frame(artdir,id,t,duration);d=ImageDraw.Draw(im)
    # Typography stays unoccluded against the left-side matte of the hero shot.
    y=218+int(24*(1-ease(t/.55)))
    size=77 if len(name)<13 else 64
    text(d,(53,y),name,size)
    tw=d.textlength(name,font=font(size))
    d.ellipse((58+tw,y+size-11,72+tw,y+size+3),fill=accent)
    text(d,(58,y+101),tag,29,accent,1)
    text(d,(59,y+149),stack,22,'#d0dcd4',1)
    return im

def ending(artdir,id,t,duration):
    name,accent,kind,stack,tag,status=PALETTE[id]
    im=frame(artdir,id,t,duration,'center')
    glass(im,(171,225,1109,465),32,tint=accent,opacity=.045,dark=.78,highlight=True)
    d=ImageDraw.Draw(im)
    text(d,(640,277),name,68,'#f3f8f3',0,'ma')
    text(d,(640,376),status,23,accent,2,'ma')
    text(d,(640,424),'gustavormartins.vercel.app',20,'#e0e9e0',1,'ma')
    return im

def header(d,title,subtitle,accent):
    text(d,(56,104),title,44)
    text(d,(58,165),subtitle,23,'#d2ded5',1)
    d.rounded_rectangle((58,199,112,202),2,fill=accent)

def concept(artdir,id,t,duration):
    name,accent,kind,stack,tag,status=PALETTE[id]
    im=frame(artdir,id,INTRO+t,duration)
    d=ImageDraw.Draw(im)
    if id=='sales':
        header(d,'Prospecção / Prospecting','Modelo conceitual / Concept model',accent)
        cards=[('Map / Mapear','Local businesses'),('Validate / Validar','Data coverage'),('Prospect / Prospectar','Opportunity mapping')]
    else:
        header(d,'Fedora / Linux','Fluxo pessoal / Personal workflow',accent)
        cards=[('Fedora Linux','Base'),('Terminal · Bash','Shell'),('Git · Dev tools','Workflow')]
    for i,(label,sub) in enumerate(cards):
        active=int(t/2.9)%3==i
        y=235+i*119+int(9*(1-ease((t-i*.11)/.5)))
        box=(54,y,610,y+99)
        glass(im,box,21,tint=accent if active else '#ffffff',opacity=.07 if active else .035,dark=.62,highlight=active)
        d=ImageDraw.Draw(im)
        text(d,(76,y+15),label,29,accent if active else '#edf4ef')
        text(d,(77,y+58),sub,20,'#c7d4cb',1)
        d.ellipse((564,y+39,578,y+53),fill=accent if active else '#536158')
    return im

def code(artdir,id,t,duration):
    name,accent,kind,stack,tag,status=PALETTE[id]
    im=frame(artdir,id,INTRO+t,duration)
    d=ImageDraw.Draw(im)
    if id=='salinha':
        header(d,'AppImage / Linux','Trecho do launcher / Launcher excerpt',accent)
        filename='salinha-kde-compat.sh'
        lines=['BACKEND="${SALINHA_BACKEND:-auto}"','case "$BACKEND" in',
                '  x11) ARGS+=(--ozone-platform=x11) ;;','  wayland) ARGS+=(--ozone-platform=wayland) ;;','  auto)','    # …']
        active=min(5,int(t*.75))
        footer='XWayland · FUSE fallback · Logs locais / Local logs'
    else:
        header(d,'Rust / CI','Bootstrap existente / Existing bootstrap',accent)
        if t<4.2:
            filename='src/main.rs'
            lines=['fn main() {','    println!("Replica Audio Player — development bootstrap");','}']
            active=min(2,int(t*.8))
        else:
            filename='.github/workflows/ci.yml · commands'
            lines=['cargo fmt --all -- --check','cargo clippy --all-targets --all-features -- -D warnings','cargo audit','cargo test --all-targets --all-features --locked']
            active=min(3,int((t-4.2)*1.1))
        footer='GTK / reprodução planejados · GTK / playback planned'
    glass(im,(54,228,1226,565),26,tint='#dbeae0',opacity=.05,dark=.83,highlight=True)
    d=ImageDraw.Draw(im)
    for j,c in enumerate(['#829d8a','#a1b6a8',accent]):d.ellipse((77+j*17,250,87+j*17,260),fill=c)
    text(d,(124,243),filename,22,'#e0ebe2',2)
    d.line((76,282,1202,282),fill='#415248',width=1)
    for i,s in enumerate(lines):
        y=300+i*38
        if i==active:d.rounded_rectangle((78,y-4,1201,y+33),9,fill=blend((15,28,20),rgb(accent),.13))
        text(d,(91,y),str(i+1).rjust(2),20,'#97ad9d',2)
        text(d,(143,y),s,24,accent if i==active else '#e7f0e8',2)
    text(d,(640,595),footer,23,'#d2dfd5',1,'ma')
    return im

def footage(artdir,id,t,duration,recorded):
    name,accent,kind,stack,tag,status=PALETTE[id]
    im=frame(artdir,id,INTRO+t,duration,'center')
    if id=='blast':
        glass(im,(55,120,560,617),28,tint=accent,opacity=.055,dark=.82,highlight=True)
        d=ImageDraw.Draw(im)
        text(d,(84,171),'BlohshBlast',51)
        text(d,(83,249),'8 × 8',126,accent)
        text(d,(91,400),'Encaixe / Fit',32)
        text(d,(91,451),'Pontuação local / Local score',23,'#d8e3db',1)
        x,y=659,92
        glass(im,(x-11,y-11,x+recorded.width+11,y+recorded.height+11),23,tint=accent,opacity=.07,dark=.60,highlight=True)
    else:
        # The entire dashboard recording is kept undistorted and legible.
        x,y=302,93
        glass(im,(46,161,284,529),23,tint=accent,opacity=.04,dark=.82,highlight=True)
        d=ImageDraw.Draw(im)
        text(d,(68,192),'OpsLens',44)
        text(d,(68,269),'Python',34,accent)
        text(d,(68,315),'FastAPI',34,'#e5eee7',1)
        text(d,(68,415),'Dados sintéticos',19,'#d8e5dc',1)
        text(d,(68,444),'Synthetic data',19,'#d8e5dc',1)
        glass(im,(x-9,y-9,x+recorded.width+9,y+recorded.height+9),17,tint=accent,opacity=.08,dark=.68,highlight=True)
    mask=Image.new('L',recorded.size);ImageDraw.Draw(mask).rounded_rectangle((0,0,recorded.width-1,recorded.height-1),11,fill=255)
    im.paste(recorded,(x,y),mask)
    return im

def render(id,indir,outdir,artdir):
    real=id in ('opslens','blast')
    decode=None
    if real:
        source=indir/(id+'.mp4')
        if id=='blast':
            # Original footage includes its own editorial wrapper; crop to the actual game view.
            middle=12.0;dw,dh=536,576
            read_args=['-ss','0.6','-i',str(source),'-t',str(middle)]
            vf=f'crop=600:644:484:39,scale={dw}:{dh}:force_original_aspect_ratio=decrease,pad={dw}:{dh}:(ow-iw)/2:(oh-ih)/2:black'
        else:
            middle=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(source)]).decode())
            dw,dh=900,590
            read_args=['-i',str(source)]
            vf=f'scale={dw}:{dh}:force_original_aspect_ratio=decrease,pad={dw}:{dh}:(ow-iw)/2:(oh-ih)/2:black'
        # Interpolate only the captured region. Keep cuts discrete and pad the tail
        # for the motion estimator's lookahead, then trim to the original duration.
        vf+=f',pad=iw:ceil(ih/2)*2,tpad=stop_mode=clone:stop_duration=0.5,minterpolate=fps={FPS}:mi_mode=mci:me_mode=bidir:me=epzs:mb_size=16:search_param=16:scd=fdiff:scd_threshold=5,format=rgb24,crop={dw}:{dh}:0:0,trim=duration={middle}'
        decode=subprocess.Popen(['ffmpeg','-v','error',*read_args,'-filter_threads','1','-vf',vf,'-pix_fmt','rgb24','-f','rawvideo','-an','-'],stdout=subprocess.PIPE)
    else:middle=8.5
    duration=INTRO+middle+OUTRO
    path=outdir/(id+'-trailer.mp4')
    enc=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-threads','2','-preset','fast','-crf','22','-pix_fmt','yuv420p','-movflags','+faststart',str(path)],stdin=subprocess.PIPE)
    previous=None;last_frame=None;previous_scene=None;transition=None;transition_start=0
    try:
        for n in range(round(duration*FPS)):
            t=n/FPS
            if t<INTRO:
                scene='intro';im=intro(artdir,id,t,duration)
            elif t<INTRO+middle:
                scene='main';local=t-INTRO
                if real:
                    data=decode.stdout.read(dw*dh*3)
                    if len(data)==dw*dh*3:last_frame=Image.frombytes('RGB',(dw,dh),data)
                    else:raise RuntimeError('Incomplete interpolated recording')
                    im=footage(artdir,id,local,duration,last_frame)
                elif id in ('sales','blohshos'):im=concept(artdir,id,local,duration)
                else:im=code(artdir,id,local,duration)
            else:
                scene='outro';im=ending(artdir,id,t,duration)
            # Soft, brief cuts; no flashes or invented UI.
            if previous_scene is not None and previous_scene!=scene:
                transition=previous;transition_start=t
            if transition is not None:
                u=ease((t-transition_start)/.25)
                if u<1:im=Image.blend(transition,im,ease((t-transition_start+1/FPS)/.25))
                else:transition=None
            if n==round(1.25*FPS):im.save(outdir/(id+'-trailer.webp'),'WEBP',quality=86,method=6)
            enc.stdin.write(im.tobytes())
            previous=im;previous_scene=scene
    finally:
        enc.stdin.close()
        if decode:
            decode.stdout.close()
            decode.wait()
    if enc.wait()!=0:raise RuntimeError('ffmpeg encoding failed')
    attach(path,id)
    streams=json.loads(subprocess.check_output([
        'ffprobe','-v','error','-show_streams','-of','json',str(path)
    ]))['streams']
    video,audio=streams
    if (video['avg_frame_rate']!=f'{FPS}/1' or video['r_frame_rate']!=f'{FPS}/1'
        or int(video['nb_frames'])!=round(duration*FPS)
        or abs(float(audio['duration'])-float(video['duration']))>1/FPS):
        raise RuntimeError(f'{id}: unexpected frame cadence or audio duration')
    print(id,round(duration,2),path.stat().st_size,flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--input',type=Path,default=Path('public/filmes'))
    parser.add_argument('--output',type=Path,default=Path('public/filmes'))
    parser.add_argument('--art',type=Path,default=Path('public/filmes'))
    parser.add_argument('--projects',nargs='+',choices=list(PALETTE),default=list(PALETTE))
    args=parser.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    for project in args.projects:
        render(project,args.input,args.output,str(args.art))
