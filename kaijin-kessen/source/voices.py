"""Build mono voice cues from the supplied recordings. Pass the recording directory."""
from pathlib import Path
import sys,subprocess
import numpy as np
from scipy.io.wavfile import write
from scipy.signal import butter,sosfilt,fftconvolve
R=44100
for key,pattern,start,end,pitch,speed,echo,depth,tail in [
 ('start','いく*',.625,1.16,.91,1.01,.087,.26,.34),
 ('critical','くらえ',.745,1.49,.96,1.15,.059,.2,.23),
 ('ultimate','必殺！',.353,1.224,.89,1.03,.126,.36,.49)]:
 path=next(Path(sys.argv[1]).glob(pattern+'.m4a'))
 filt=f'atrim=start={start}:end={end},asetpts=PTS-STARTPTS,highpass=f=90,equalizer=f=2500:t=q:w=1.4:g=3,asetrate={round(48000*pitch)},aresample={R},atempo={speed/pitch}'
 x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(path),'-af',filt,'-f','f32le','-']),'<f4').astype(float)
 x[:300]*=np.linspace(0,1,300);x[-1200:]*=np.linspace(1,0,1200)
 x=np.tanh(.16*x/np.sqrt(np.mean(x*x)))
 # Reinforce the voice with a quieter detuned double and filtered quarry reflections.
 delay=round(.018*R)
 y=np.pad(x,(0,round(tail*R)))
 double=np.interp(np.arange(len(x))*.977,np.arange(len(x)),x)
 y[delay:delay+len(x)]+=.24*double
 ir=np.random.default_rng(93).normal(size=round(R*tail))
 ir*=np.exp(-5*np.arange(len(ir))/len(ir))*.003
 for i in range(1,4):ir[round(echo*i*R)]+=depth**i
 y[:-1]+=sosfilt(butter(2,3900,fs=R,output='sos'),fftconvolve(x,ir)[:len(y)])
 y=np.tanh(y*.21/np.sqrt(np.mean(y[:len(x)]**2)))
 write('dist/assets/voice-'+key+'.wav',R,(y*30100).astype('int16'))
 print(key,round(len(y)/R,3),round(20*np.log10(max(abs(y)))),round(20*np.log10(np.std(y))))
