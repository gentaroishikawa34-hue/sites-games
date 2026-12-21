"""Japanese callout, HTS Voice Mei (MMDAgent Project Team, CC BY 3.0)."""
import pyopenjtalk as j, numpy as np
from scipy.signal import resample, butter,sosfilt
from scipy.io.wavfile import write
from pathlib import Path
R=24000
def line(text,seconds,pitch):
 y,h=j.tts(text,speed=1.08,half_tone=pitch)
 nz=np.flatnonzero(abs(y)>max(abs(y))*.028)
 y=resample(y[max(0,nz[0]-900):nz[-1]+1300],round(R*seconds))
 return np.tanh(y/np.std(y)*.42)
for kind,w in [('hero',np.r_[line('おまえたちの、',1.07,-5),np.zeros(2200),line('おもうようには、させないっ！',1.96,-4)]),('leap',line('トーーゥッ！',.71,0))]:
 w=np.pad(w,(0,int(.72*R)))
 w=sosfilt(butter(2,[85,5800],fs=R,btype='bandpass',output='sos'),w)
 a=w.copy()
 for dt,g in [(.018,.28),(.083,.17),(.161,.24),(.30,.14),(.43,.07)]:
  a+=np.roll(w,int(dt*R))*g
 write(Path(__file__).resolve().parents[1]/'dist/assets'/('voice-'+kind+'.wav'),R,(30200*a/max(abs(a))).astype('int16'))
