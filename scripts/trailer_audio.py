"""Original stereo miniatures for Liquid Glass. Run directly to rescore existing trailers."""
from pathlib import Path
import subprocess
import numpy as np

RATE = 48000
# Tonic, pulse interval, melodic pattern, scene boundaries (seconds).
SCORES = {
    'sales': (38, .51, [0,7,14,16,11,7,4,14], [2,6.1,10.5]),
    'blast': (41, .375, [0,12,7,16,9,19,14,7], [2,6.5,10.5,14]),
    'opslens': (36, .5, [0,7,15,14,7,10,19,14], [2,7,15]),
    'salinha': (40, .41, [0,7,10,15,14,7,5,3], [2,6.1,10.5]),
    'blohshos': (34, .7, [0,7,16,14,19,11,7,4], [2,6.1,10.5]),
    'replica': (43, .525, [0,3,10,14,7,15,12,10], [2,6.2,10.5]),
}

def score(name, duration):
    key, beat, melody, cuts = SCORES[name]
    rng = np.random.default_rng(key)
    mix = np.zeros((round(duration*RATE),2))
    tau = 2*np.pi
    minor = 3 in melody or 15 in melody

    def layer(start, length, level, pan, sound):
        i = round(start*RATE)
        end = min(len(mix), i+round(length*RATE))
        if end <= i:
            return
        t = np.arange(end-i)/RATE
        fade = np.minimum(1, (len(t)-np.arange(len(t)))/(.04*RATE))
        mix[i:end] += (level*sound(t)*fade)[:,None]*np.sqrt([(1-pan)/2,(1+pan)/2])

    def note(at, midi, length, gain, pan=0, pad=False):
        f = 440*2**((midi-69)/12)
        def voice(t):
            x = tau*f*t
            if pad:
                return (1-np.exp(-6*t))*np.exp(-1.8*t/length)*(
                    .55*np.sin(x)+.35*np.sin(x*1.003)+.15*np.sin(2*x))
            return (1-np.exp(-450*t))*np.exp(-5*t/length)*(
                np.sin(x)+np.exp(-6*t)*(.32*np.sin(2.01*x)+.15*np.sin(3.98*x)))
        layer(at,length,gain,pan,voice)

    # Harmonic changes and filtered air swells follow the edit.
    for j,(a,b) in enumerate(zip([0]+cuts,cuts+[duration])):
        root = key + (0 if a==cuts[-1] else [0,-4 if minor else -3,5,7][j])
        for k,interval in enumerate([0,12,19,27 if minor and root==key else 28,38]):
            note(a,root+interval,b-a+1.2,[.29,.16,.13,.09,.045][k],
                 [0,.35,-.5,.6,-.65][k],True)
        if a:
            def sweep(t):
                noise = rng.normal(size=len(t))
                air = np.convolve(noise,np.ones(14)/14,'same')
                return air*np.exp(-((t-.47)/.19)**2)*np.sin(tau*(350*t+820*t*t))
            layer(a-.5,.98,.22,.12,sweep)
        for k,pitch in enumerate([12,19,26]):
            note(a+.045+k*.112,key+pitch,1.95,.175-.03*k,(k-1)*.38)
    for n,at in enumerate(np.arange(2.,cuts[-1]-.1,beat)):
        if n%8 not in (3,7) or name=='blast':
            note(at,key+24+melody[n%8],beat*2.8,.085 if n%2 else .125,
                 .45*np.sin(n*1.8))
        if n%(4 if name=='blohshos' else 2)==0:
            layer(at,.5,.27,0,lambda t: np.sin(tau*(54*t+2*(1-np.exp(-44*t))))*np.exp(-11*t))
        if name in ('blast','opslens','salinha','replica'):
            layer(at+beat*.5,.09,.048,(-1)**n*.35,
                  lambda t: np.diff(rng.normal(size=len(t)+1))*np.exp(-95*t))
    dry=mix.copy()
    for delay,amount in [(.169,.18),(.287,.12),(.423,.08),(.618,.055)]:
        d=round(delay*RATE)
        mix[d:] += dry[:-d,::-1]*amount
    mix[-RATE:] *= np.linspace(1,0,RATE)[:,None]**2
    return mix.astype('<f4').tobytes()

def attach(path, name):
    duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries',
        'format=duration','-of','csv=p=0',str(path)]))
    tmp=path.with_suffix('.mix.mp4')
    try:
        subprocess.run(['ffmpeg','-v','error','-y','-i',str(path),'-f','f32le','-ar',str(RATE),
            '-ac','2','-i','pipe:0','-map','0:v:0','-map','1:a:0','-c:v','copy',
            '-af','loudnorm=I=-17:TP=-2:LRA=7','-ar',str(RATE),'-c:a','aac','-b:a','128k',
            '-movflags','+faststart',str(tmp)],input=score(name,duration),check=True)
        tmp.replace(path)
    finally:
        tmp.unlink(missing_ok=True)

if __name__=='__main__':
    for name in SCORES:
        attach(Path('public/filmes')/(name+'-trailer.mp4'),name)
