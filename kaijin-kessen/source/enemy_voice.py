from pathlib import Path
import sys,subprocess
import numpy as np
from scipy.io.wavfile import write
from scipy.signal import butter,sosfilt
R=44100
for kind,name,a,b,pitch in [('critical','くらえぃ！',.309,1.055,.725),('ultimate','必殺！',.335,1.145,1.19)]:
 path=Path(sys.argv[1])/(name+'.m4a')
 fx=f'atrim=start={a}:end={b},asetpts=PTS-STARTPTS,aresample=48000,highpass=f=125,equalizer=f=2850:t=q:w=1:g=3,asetrate={round(48000*pitch)},aresample={R},atempo={1/pitch}'
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-af',fx,'-ac','1','-f','f32le','-']),'<f4').astype(float)
 x[:240]*=np.linspace(0,1,240);x[-1400:]*=np.linspace(1,0,1400)
 x=np.tanh(x*.23/x.std());t=np.arange(len(x))
 x*=.86+.14*np.cos(2*np.pi*66*t/R)
 y=np.pad(x,(0,int(.44*R)))
 for d,gain,rate in [(.014,.32,.958),(.025,.19,1.026),(.082,.32,1),(.164,.17,1),(.246,.085,1),(.328,.04,1)]:
  z=np.interp(t*rate,t,x,right=0)
  i=int(d*R);y[i:i+len(z)]+=gain*sosfilt(butter(2,4700,fs=R,output='sos'),z)
 y=np.tanh(y*.21/y[:len(x)].std())
 write('dist/assets/voice-enemy-'+kind+'.wav',R,(y*30100).astype('int16'))
