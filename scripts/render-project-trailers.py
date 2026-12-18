#!/usr/bin/env python3
"""Render six silent, evidence-led portfolio trailers using Pillow and FFmpeg.

Run from the repository root with Python 3, Pillow, ffmpeg, ffprobe and
Space Grotesk / DejaVu Sans Mono fonts:
  python scripts/render-project-trailers.py
The two original MP4 recordings are inputs, not replaced.
"""
import argparse
import math
import os
import subprocess
from functools import lru_cache
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H, FPS = 1280, 720, 24
PALETTE = {
    'sales': ('Blohsh Sales', '#39ff14', 'CONCEITO / CONCEPT', 'Data · Automation', 'MAP → VALIDATE → PROSPECT'),
    'opslens': ('OpsLens', '#59ff7c', 'DEMO REAL / REAL DEMO', 'Python · FastAPI · SQLite', 'Synthetic event processing'),
    'blast': ('BlohshBlast', '#bfb9fa', 'DEMO REAL / REAL DEMO', 'JavaScript · TypeScript · PWA', '8 × 8 / local progression'),
    'salinha': ('Salinha Linux', '#a5f178', 'CÓDIGO / SOURCE', 'Bash · KDE · Wayland', 'AppImage / compatibility kit'),
    'blohshos': ('BlohshOS', '#a8d8ff', 'CONCEITO / CONCEPT', 'Fedora · Bash · Linux', 'Personal Linux workflow'),
    'replica': ('Replica', '#ffd4b4', 'CÓDIGO / SOURCE', 'Rust · CI · Clippy', 'Development bootstrap'),
}
# On-screen words are bilingual or established technical identifiers.
# Full localized descriptions are provided by WebVTT files.
FONT_PATHS = [
    os.environ.get('TRAILER_FONT_BOLD', '/usr/share/fonts/truetype/artifacts/space-grotesk/SpaceGrotesk_700Bold.ttf'),
    os.environ.get('TRAILER_FONT_REGULAR', '/usr/share/fonts/truetype/artifacts/space-grotesk/SpaceGrotesk_400Regular.ttf'),
    os.environ.get('TRAILER_FONT_MONO', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'),
]
@lru_cache(maxsize=None)
def font(size, kind=0):
    path=FONT_PATHS[kind]
    if not Path(path).exists():
        path='/usr/share/fonts/truetype/dejavu/DejaVuSans' + ('-Bold.ttf' if kind==0 else 'Mono.ttf' if kind==2 else '.ttf')
    return ImageFont.truetype(path, size)

def rgb(s):
    return tuple(int(s[i:i+2],16) for i in (1,3,5))

def mix(a,b,u):
    return tuple(round(x+(y-x)*u) for x,y in zip(a,b))

def text(d,xy,s,size=28,fill='#eaf1ea',kind=0,anchor=None):
    d.text(xy,s,font=font(size,kind),fill=fill,anchor=anchor)

def line(d,xy,fill,width=1):
    d.line(xy, fill=fill, width=width)

def panel(d,box,accent,highlight=False):
    d.rounded_rectangle(box,radius=16,fill='#0a100d',outline=accent if highlight else '#364439',width=2)

def ease(t):
    u=max(0,min(1,t));return u*u*(3-2*u)

@lru_cache(maxsize=6)
def background(accent):
    # Subtle ambient color, dark matte and fine editorial grid.
    im=Image.new('RGB',(W,H),'#050807')
    glow=Image.new('RGB',(W,H));d=ImageDraw.Draw(glow)
    d.ellipse((620,-200,1580,800),fill=mix((0,0,0),rgb(accent),.13))
    glow=glow.filter(ImageFilter.GaussianBlur(130))
    im=Image.blend(im,glow,.78)
    d=ImageDraw.Draw(im)
    for x in range(0,W,48):line(d,[(x,0),(x,H)],'#121a16')
    for y in range(0,H,48):line(d,[(0,y),(W,y)],'#121a16')
    return im

def base(id,t,duration):
    name,accent,kind,stack,tag=PALETTE[id]
    im=background(accent).copy()
    d=ImageDraw.Draw(im)
    text(d,(52,37),'GM_ / BLOHSH',22,accent,2)
    text(d,(1228,40),kind,18,'#e1e8de',2,'ra')
    line(d,[(52,79),(1228,79)],'#334037')
    line(d,[(52,669),(1228,669)],'#334037')
    text(d,(52,684),name,18,'#d3ded2',2)
    text(d,(1228,684),stack,18,'#a6b6aa',2,'ra')
    d.rectangle((52,667,52+1176*min(1,t/duration),669),fill=accent)
    return im,d

def motif(d,cx,cy,accent,t,kind):
    # Different abstract marks, rendered from geometry. No product mockups.
    dim=mix((32,45,40),rgb(accent),.35)
    lit=mix((45,65,53),rgb(accent),.8)
    def path(points,color=dim,width=2):
        line(d,[(cx+x,cy+y) for x,y in points],color,width)
    def dot(x,y,r=6,color=accent):
        d.ellipse((cx+x-r,cy+y-r,cx+x+r,cy+y+r),fill=color)
    if kind=='sales':
        nodes=[(-185,-65),(-100,-143),(0,-80),(123,-134),(182,-36),(-155,90),(-28,22),(104,108),(20,168)]
        edges=[(0,1),(0,5),(0,6),(1,2),(2,3),(2,6),(3,4),(4,7),(5,6),(6,7),(6,8),(7,8)]
        for a,b in edges:
            x1,y1=nodes[a]; x2,y2=nodes[b]
            path([(x1,y1),(x2,y2)])
            u=(t*.45+a*.23)%1
            dot(x1+(x2-x1)*u,y1+(y2-y1)*u,3)
        for i,(x,y) in enumerate(nodes):dot(x,y,9 if i==6 else 5,accent if i==6 else lit)
    elif kind=='opslens':
        for y in [-130,-65,0,65,130]:path([(-205,y),(205,y)],dim,1)
        points=[(-205,95),(-145,62),(-98,86),(-35,-14),(16,12),(78,-98),(131,-48),(205,-123)]
        path(points,lit,4)
        for x,y in points:dot(x,y,5)
        x,y=points[int(t*2)%len(points)];dot(x,y,10)
    elif kind=='blast':
        def iso(x,y,z=0):return ((x-y)*39,(x+y)*20-z*35)
        def tile(i,j,h,active):
            a,b,c,e=[iso(*q,h) for q in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]]
            a0,b0,c0,e0=[iso(*q,0) for q in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]]
            f=lambda q:(cx+q[0],cy+q[1]-90)
            if h:
                d.polygon([f(b),f(c),f(c0),f(b0)],fill=mix((10,11,18),rgb(accent),.3),outline=dim)
                d.polygon([f(c),f(e),f(e0),f(c0)],fill=mix((10,11,18),rgb(accent),.14),outline=dim)
            d.polygon([f(a),f(b),f(c),f(e)],fill=mix((9,13,14),rgb(accent),.7 if active else .09),outline=lit if active else dim)
        occupied={(0,1),(1,1),(2,1),(2,2),(3,3),(3,4),(4,3)}
        for i in range(5):
            for j in range(5):
                active=(i,j) in occupied
                tile(i,j,1.1+.15*math.sin(t*3+i+j) if active else 0,active)
    elif kind=='salinha':
        # Abstract terminal frame plus branching paths, without simulated output.
        d.rounded_rectangle((cx-194,cy-146,cx+194,cy+146),18,outline=lit,width=3)
        path([(-194,-98),(194,-98)])
        for i in range(3):dot(-167+i*19,-122,4)
        path([(-146,-46),(-102,-6),(-146,34)],accent,6)
        path([(-82,38),(-10,38)],accent,5)
        for j in range(3):
            x=24+j*42; y=-61+j*58
            path([(x,y),(142,y)],lit,4)
            dot(143,y,5)
    elif kind=='blohshos':
        for i in reversed(range(4)):
            y=(i-1.5)*66+7*math.sin(t*2-i)
            points=[(-186,y),(0,y-72),(186,y),(0,y+72),(-186,y)]
            d.polygon([(cx+x,cy+z) for x,z in points],fill=mix((9,14,20),rgb(accent),.08*(4-i)),outline=lit,width=2)
        dot(0,-99,7)
    else:
        # Audio-related abstract mark only; does not claim playback is working.
        for i in range(32):
            x=-190+i*12
            h=17+100*abs(math.sin(i*.44+t*.6))*math.exp(-((i-15.5)/15)**2)
            path([(x,-h),(x,h)],lit if i%4 else accent,4)
        path([(-205,0),(205,0)],dim)

def intro(id,t,duration):
    name,accent,kind,stack,tag=PALETTE[id]
    im,d=base(id,t,duration)
    motif(d,970,350,accent,t,id)
    y=198+int(35*(1-ease(t/.65)))
    text(d,(64,y),name,83 if len(name)<13 else 66)
    text(d,(66,y+112),tag,31,accent,1)
    text(d,(68,y+164),stack,23,'#becdc0',2)
    return im

def end(id,t,duration):
    name,accent,kind,stack,tag=PALETTE[id]
    im,d=base(id,t,duration)
    status={'sales':'EM DESENVOLVIMENTO / IN DEVELOPMENT','opslens':'DADOS SINTÉTICOS / SYNTHETIC DATA','blast':'DEMO LOCAL / LOCAL DEMO','salinha':'KIT COMUNITÁRIO / COMMUNITY KIT','blohshos':'EXPERIMENTAL / EXPERIMENTAL','replica':'SEM ÁUDIO AINDA / NO AUDIO YET'}[id]
    motif(d,640,335,accent,t,id)
    # Dark title plate preserves readability above the moving wireframe.
    d.rounded_rectangle((178,235,1102,438),24,fill='#050807',outline='#334037',width=2)
    text(d,(640,293),name,64,'#eaf1ea',0,'ma')
    text(d,(640,390),status,24,accent,2,'ma')
    text(d,(640,588),'gustavormartins.vercel.app',22,'#bdcbbf',2,'ma')
    return im

def sales(t,d,accent):
    # Abstract project map: no actual business pins, metrics, or invented dashboard.
    text(d,(64,108),'Prospecção / Prospecting',40)
    text(d,(64,166),'Modelo conceitual / Concept model',24,'#bac9bc',1)
    nodes=[(165,354,'MAP'),(640,354,'VALIDATE'),(1115,354,'PROSPECT')]
    for i in range(2):
        x1=nodes[i][0]+98;x2=nodes[i+1][0]-98
        line(d,[(x1,354),(x2,354)],'#48614e',3)
        u=(t*.4+i*.5)%1;x=x1+(x2-x1)*u
        d.ellipse((x-6,348,x+6,360),fill=accent)
    active=int(t/2.5)%3
    for i,(x,y,label) in enumerate(nodes):
        r=78 if i==active else 69
        d.ellipse((x-r,y-r,x+r,y+r),fill='#0c160e',outline=accent if i==active else '#51765b',width=3)
        text(d,(x,y),label,24,accent if i==active else '#c9d7cb',2,'mm')
    text(d,(640,534),'Integrações em desenvolvimento / Integrations in development',25,'#bac9bc',1,'ma')

def blohshos(t,d,accent):
    text(d,(64,108),'Fedora / Linux',46)
    text(d,(64,166),'Fluxo pessoal / Personal workflow',25,'#bac9bc',1)
    layers=[('Fedora','BASE'),('Terminal · Bash','SHELL'),('Git · Dev tools','WORKFLOW')]
    for i,(label,sub) in enumerate(layers):
        x=210+i*96; y=230+i*103+int(7*math.sin(t*2-i))
        p=[(x,y),(x+590,y),(x+688,y+70),(x+98,y+70)]
        d.polygon(p,fill=mix((13,23,27),rgb(accent),.035*(i+1)),outline=accent if int(t/2.5)%3==i else '#476472',width=2)
        text(d,(x+28,y+15),label,29,'#e9f3fa')
        text(d,(x+510,y+42),sub,19,accent,2,'ra')
    text(d,(640,580),'Sem distribuição pública / No public distribution',24,'#bac9bc',1,'ma')

def code_panel(d,accent,title,lines,active):
    panel(d,(64,208,1216,535),accent)
    text(d,(90,228),title,22,accent,2)
    line(d,[(90,263),(1190,263)],'#30443a')
    for i,s in enumerate(lines):
        y=284+i*36
        if i==active:d.rounded_rectangle((85,y-4,1195,y+30),6,fill='#17261d')
        text(d,(98,y),str(i+1).rjust(2),20,'#78947e',2)
        text(d,(152,y),s,23,accent if i==active else '#dce9de',2)

def salinha(t,d,accent):
    text(d,(64,106),'AppImage / Linux',45)
    text(d,(64,164),'Trecho do launcher / Launcher excerpt',25,'#bac9bc',1)
    # Exact noncontiguous excerpt of the Bash source; ellipsis marks omitted lines.
    lines=['BACKEND="${SALINHA_BACKEND:-auto}"','case "$BACKEND" in',
           '  x11) ARGS+=(--ozone-platform=x11) ;;','  wayland) ARGS+=(--ozone-platform=wayland) ;;','  auto)','    # …']
    code_panel(d,accent,'salinha-kde-compat.sh',lines,min(5,int(t*0.75)))
    text(d,(640,577),'XWayland · FUSE fallback · Logs locais / Local logs',24,'#bac9bc',1,'ma')

def replica(t,d,accent):
    text(d,(64,106),'Rust / CI',45)
    text(d,(64,164),'Bootstrap existente / Existing bootstrap',25,'#bac9bc',1)
    # Actual source file; no simulated successful build or GTK UI.
    if t<4.2:
        lines=['fn main() {','    println!("Replica Audio Player — development bootstrap");','}']
        code_panel(d,accent,'src/main.rs',lines,min(2,int(t*.8)))
    else:
        lines=['cargo fmt --all -- --check','cargo clippy --all-targets --all-features -- -D warnings','cargo audit','cargo test --all-targets --all-features --locked']
        code_panel(d,accent,'.github/workflows/ci.yml · commands',lines,min(3,int((t-4.2)*1.1)))
    text(d,(640,577),'GTK / reprodução planejados · GTK / playback planned',24,'#bac9bc',1,'ma')

def render(id,indir,outdir):
    name,accent,kind,stack,tag=PALETTE[id]
    src=indir/(id+'.mp4')
    # Use entire actual source footage, in its original aspect ratio.
    real=id in ('opslens','blast')
    if real:
        length=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(src)]).decode())
        middle=round(length*FPS)/FPS
        dw,dh=864,566
        decode=subprocess.Popen(['ffmpeg','-v','error','-i',str(src),'-vf',f'fps={FPS},scale={dw}:{dh}:force_original_aspect_ratio=decrease,pad={dw}:{dh}:(ow-iw)/2:(oh-ih)/2:black','-pix_fmt','rgb24','-f','rawvideo','-an','-'],stdout=subprocess.PIPE)
    else:
        middle=8.5;decode=None
    duration=1.5+middle+2.5
    mp4=outdir/(id+'-trailer.mp4')
    enc=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-an','-c:v','libx264','-preset','fast','-crf','24','-pix_fmt','yuv420p','-movflags','+faststart',str(mp4)],stdin=subprocess.PIPE)
    last=None
    try:
        for n in range(round(duration*FPS)):
            t=n/FPS
            if t<1.5:im=intro(id,t,duration)
            elif t<1.5+middle:
                local=t-1.5
                im,d=base(id,t,duration)
                if real:
                    data=decode.stdout.read(dw*dh*3)
                    if len(data)==dw*dh*3:last=Image.frombytes('RGB',(dw,dh),data)
                    if last is None:raise RuntimeError('Missing recording frames')
                    # Center the uncropped source in the frame.
                    im.paste(last,((W-dw)//2,91))
                    d.rectangle(((W-dw)//2-2,89,(W+dw)//2+1,658),outline='#455448',width=2)
                else:
                    {'sales':sales,'salinha':salinha,'blohshos':blohshos,'replica':replica}[id](local,d,accent)
            else:im=end(id,t,duration)
            if n==round((4.5 if real else 1.0)*FPS):im.save(outdir/(id+'-trailer.webp'),'WEBP',quality=82,method=6)
            enc.stdin.write(im.tobytes())
    finally:
        enc.stdin.close()
        if decode:
            decode.stdout.close()
            decode.wait()
    if enc.wait()!=0:raise RuntimeError('ffmpeg encoding failed')
    print(id,round(duration,2),mp4.stat().st_size,flush=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--input',type=Path,default=Path('public/filmes'))
    parser.add_argument('--output',type=Path,default=Path('public/filmes'))
    parser.add_argument('--projects',nargs='+',choices=list(PALETTE),default=list(PALETTE))
    args=parser.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    for project in args.projects:render(project,args.input,args.output)
