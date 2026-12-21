"""Original arena scores. Render with python arenas.py dam|tunnel|roof|boss."""
import ctypes as c, numpy as np, random, subprocess
from scipy import signal
from scipy.io.wavfile import write
from pathlib import Path
D=Path(__file__).resolve().parent.parent/'dist/assets'
R=44100
random.seed(71)
lib=c.CDLL('libfluidsynth.so.3')
P=c.c_void_p
def fn(name,ret,*args):
 f=getattr(lib,name);f.argtypes=args;f.restype=ret;return f
cfg=fn('new_fluid_settings',P)()
fn('fluid_settings_setnum',c.c_int,P,c.c_char_p,c.c_double)(cfg,b'synth.sample-rate',R)
s=fn('new_fluid_synth',P,P)(cfg)
assert fn('fluid_synth_sfload',c.c_int,P,c.c_char_p,c.c_int)(s,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)>=0
def synth(name,n):return fn('fluid_synth_'+name,c.c_int,P,*([c.c_int]*n))
on,off,pc,cc=synth('noteon',3),synth('noteoff',2),synth('program_change',2),synth('cc',3)
render=fn('fluid_synth_write_float',c.c_int,P,c.c_int,P,c.c_int,c.c_int,P,c.c_int,c.c_int)
import sys
name=sys.argv[1]
# Tempo, tonic, solo, answer, rhythmic comping, bass, harmonic sequence and phrases.
tempo,root,lead,echo,rhythm,bass,chords,riffs={
 'hero':(150,52,56,29,27,34,'icbVibcVfbvcbviVicbVvbiV',[
 [(0,0,1.5),(2,7,1.5),(4,12,3),(8,12,1.5),(10,15,1.5),(12,14,3)],
 [(0,12,5),(6,7,2),(9,5,2),(12,3,3)],
 [(0,7,2),(3,12,3),(7,15,2),(10,19,5)],
 [(0,14,3),(4,12,2),(6,10,2),(8,7,6)]]),
 'dam':(150,50,56,60,27,34,'iibVibcViivcbcvVvciibcvV',[
 [(0,0,2),(3,7,2),(6,12,3),(10,10,2),(13,7,2)],[(0,3,5),(6,7,2),(10,5,4)],
 [(0,12,4),(4,15,3),(8,14,2),(11,12,4)],[(0,10,2),(3,7,2),(6,5,2),(8,7,6)]]),
 'tunnel':(128,52,67,27,17,33,'iixiixVViixivViiivxVivxV',[
 [(0,0,2),(3,3,1),(6,7,2),(10,6,1),(12,5,2)],[(2,3,1),(4,0,4),(11,-2,2)],
 [(0,7,2),(3,10,2),(6,12,4),(12,7,2)],[(2,3,2),(6,5,1),(8,6,1),(10,7,4)]]),
 'roof':(144,48,29,65,4,34,'ibcfvbcVibcfvciVfbvciibV',[
 [(0,7,5),(6,10,2),(8,12,4),(13,15,2)],[(0,14,3),(4,12,3),(8,10,6)],
 [(0,3,3),(4,5,2),(7,7,5),(13,10,2)],[(0,7,2),(2,5,2),(4,3,3),(8,0,7)]]),
 'boss':(160,50,61,19,30,38,'ixixiibVixbVixbVvbxiixVV',[
 [(0,0,2),(3,0,1),(4,7,3),(8,6,2),(11,3,4)],[(0,1,3),(4,0,6),(12,-5,3)],
 [(0,12,2),(3,13,1),(4,12,2),(7,10,2),(10,7,5)],[(0,6,3),(4,7,2),(6,10,2),(8,7,6)]])
}[name]
for i,(program,volume,pan) in enumerate([(lead,101,60),(echo,89,81),(bass,112,64),(rhythm,80,38),(48,75,89),(57,84,56),(47,96,70),(0,80,64),(0,80,64),(0,110,64)]):
 if i!=9:pc(s,i,program)
 for ctrl,val in [(7,volume),(10,pan),(91,52 if name=='tunnel' and i in [0,1] else 17)]:cc(s,i,ctrl,val)
events=[]
def note(i,x,n,d,v):
 a=bar*16+x+random.uniform(.005,.052)
 events.extend([(a,i,n,min(126,v+random.randint(-4,4))),(a+d,i,n,0)])
for bar,k in enumerate(chords):
 offset,third={'i':(0,3),'x':(1,4),'v':(5,3),'b':(-4,4),'V':(-5,4),'c':(-2,4),'f':(3,4)}[k]
 r=root+offset
 bridge=8<=bar<16
 fill=bar%4==3
 for x in range(0,16,2):note(9,x,46 if x==14 and not fill else 42,.65,77 if x%4==0 else 55)
 for x in ([0,3,8,10,14] if name=='boss' else [0,6,8,11] if name=='tunnel' else [0,3,8,10]):note(9,x,36,.8,109)
 for x in [4,12]:note(9,x,38,.7,105)
 if bar%4==0:note(9,0,49,4,93)
 if fill:
  for x,n in enumerate([47,45,43,41]):note(9,12+x,n,.8,89+x*6)
 pattern={'hero':[0,7,12,7,0,0,7,12],'dam':[0,0,7,12,0,7,12,7],'tunnel':[0,12,0,7,0,12],'roof':[0,7,12,7,0,third,7,12],'boss':[0,0,12,0,7,0,12,0]}[name]
 for x,n in zip([0,3,6,8,11,14] if name=='tunnel' else range(0,16,2),pattern):note(2,x,r-12+n,1.65,100)
 for x in {'hero':[0,3,6,10,14],'dam':[2,6,10,14],'tunnel':[3,9,14],'roof':[0,6,10],'boss':[0,3,6,8,11,14]}[name]:
  for n in [0,7,12 if name=='boss' else third]:note(3,x,r+n,1.25 if name!='roof' else 3,72)
 if bridge or name in ('roof','boss'):
  for n in [0,third,7]:note(4,0,r+12+n,15.75,62 if not bridge else 78)
 if name in ('boss','hero'):
  for x in [0,6,8,14]:note(6,x,r-12,1.5,98)
 if bar%4 in (1,3):
  for x in [10,13]:
   for n in [0,third,7]:note(5,x,r+n,1.6,76)
 for x,n,d in riffs[(bar+(2 if bridge else 0))%4]:
  if n in (3,15) and third==4:n+=1
  i=1 if bridge or (name=='tunnel' and bar%2) else 0
  note(i,x,r+n+(0 if name=='boss' and not bridge else 12),d-.12,103)
  if bar>=16 or name=='hero' and bar<4:note(1-i,x,r+n,d-.17,69)
stepSize=R*15/tempo
end=len(chords)*16
L=round(end*stepSize)
out=np.zeros((L*2,2),np.float32)
prev=0
for j in range(2):
 for step,i,n,v in sorted(events+[(end,0,0,0)]):
  pos=min(L*2,j*L+round(step*stepSize))
  if pos>prev:
   ptr=out[prev:].ctypes.data;render(s,pos-prev,ptr,0,2,ptr,1,2);prev=pos
  if v:on(s,i,n,v)
  else:off(s,i,n)
a=out[L:].astype(float)
a=signal.sosfilt(signal.butter(2,[50,12300],fs=R,btype='band',output='sos'),a,axis=0)
a=.81*a+.19*a[:,::-1]
a=np.tanh(a*.215/np.std(a));a*=.84/np.max(abs(a))
def save(name,arr):
 path='/tmp/'+name+'.wav';write(path,R,(arr*32767).astype('int16'))
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i',path,'-b:a','128k',str(D/(name+'.mp3'))],check=True)
save(name,a)
