import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; DUR=6.2; N=int(SR*DUR)
rng=np.random.default_rng(7)
L=np.zeros(N); R=np.zeros(N)
def mf(m): return 440*2**((m-69)/12)
NOTE={'C':0,'C#':1,'D':2,'D#':3,'E':4,'F':5,'F#':6,'G':7,'G#':8,'A':9,'A#':10,'B':11}
def m(n):  # 'F#6'
    name=n[:-1]; o=int(n[-1]); return 12*(o+1)+NOTE[name]
def add(sig,t,pan=0.0,g=1.0):
    i=int(t*SR); 
    if i>=N: return
    s=sig[:N-i]*g
    l=np.cos((pan+1)*np.pi/4); r=np.sin((pan+1)*np.pi/4)
    L[i:i+len(s)]+=s*l*1.414/2*2; R[i:i+len(s)]+=s*r*1.414/2*2
def tt(d): return np.arange(int(d*SR))/SR
def lp(x,fc,o=2): return sosfilt(butter(o,fc,'low',fs=SR,output='sos'),x)
def hp(x,fc,o=2): return sosfilt(butter(o,fc,'high',fs=SR,output='sos'),x)
def bp(x,a,b,o=2): return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)

def celesta(f,d=1.6,v=1.0):
    t=tt(d); tau=max(0.35,1.1-(f-500)/2500)
    y=np.sin(2*np.pi*f*t)*np.exp(-t/tau)+0.25*np.sin(2*np.pi*2*f*t)*np.exp(-t/(tau*0.35))+0.08*np.sin(2*np.pi*4.02*f*t)*np.exp(-t/0.05)
    click=hp(rng.standard_normal(len(t)),3000)*np.exp(-t/0.004)*0.15
    a=np.minimum(1,t/0.002); return (y*a+click)*v
def glock(f,d=2.0,v=1.0):
    t=tt(d); y=0
    for ratio,amp,tau in [(1,1,1.3),(2.76,0.45,0.35),(5.40,0.22,0.12),(8.93,0.1,0.05)]:
        if f*ratio<19000: y=y+amp*np.sin(2*np.pi*f*ratio*t+rng.random()*6)*np.exp(-t/tau)
    a=np.minimum(1,t/0.001); return y*a*v
def strings(notes,d,att=0.6,rel=0.8,bright=3000,v=1.0):
    t=tt(d); out=np.zeros(len(t))
    for n in notes:
        f0=mf(n)
        for det in (-7,-2,3,8):
            f=f0*2**(det/1200)
            vib=1+0.0035*np.sin(2*np.pi*(5.2+rng.random()*0.6)*t+rng.random()*6)*np.minimum(1,t/0.5)
            ph=2*np.pi*np.cumsum(f*vib)/SR+rng.random()*6
            k=1
            while f*k<min(9000,SR/2-1000) and k<40:
                out+=np.sin(k*ph)/k; k+=1
    env=np.minimum(1,t/att)*np.minimum(1,(d-t)/rel)
    out=lp(out,bright,2)*env
    return out/ (len(notes)*4)*v
def timp(f,d=1.8,v=1.0):
    t=tt(d); fg=f*(1+0.04*np.exp(-t/0.05))
    ph=2*np.pi*np.cumsum(fg)/SR; y=0
    for ratio,amp,tau in [(1,1,0.9),(1.5,0.5,0.5),(1.99,0.35,0.35),(2.44,0.2,0.2)]:
        y=y+amp*np.sin(ratio*ph)*np.exp(-t/tau)
    thump=lp(rng.standard_normal(len(t)),400)*np.exp(-t/0.03)*1.5
    return (y+thump)*np.minimum(1,t/0.002)*v
def cymbal(d,v=1.0,tau=1.2,swell=False):
    t=tt(d); x=hp(rng.standard_normal(len(t)),5000,2)+0.5*bp(rng.standard_normal(len(t)),3000,7000)
    env=(t/d)**3 if swell else np.exp(-t/tau)*np.minimum(1,t/0.003)
    return x*env*v
def sleigh(v=1.0):
    d=0.25; t=tt(d); y=np.zeros(len(t))
    for k in range(3):
        o=int(rng.uniform(0,0.022)*SR); tk=t[:len(t)-o]
        part=sum(np.sin(2*np.pi*fq*tk+rng.random()*6) for fq in rng.uniform(4200,11000,6))/6
        y[o:]+= (part*np.exp(-tk/0.05)+0.6*hp(rng.standard_normal(len(tk)),7000)*np.exp(-tk/0.02))*(0.6+0.4*rng.random())
    return y*v
def pizz(f,d=1.2,v=1.0):
    n=int(SR/f); buf=rng.uniform(-1,1,n); buf=lp(buf,2500,1)
    out=np.zeros(int(d*SR)); idx=0
    for i in range(len(out)):
        out[i]=buf[idx]; nxt=(idx+1)%n; buf[idx]=0.4985*(buf[idx]+buf[nxt]); idx=nxt
    t=tt(d); return lp(out,1800)*np.exp(-t/0.5)*v

HIT=2.4
# ---------- Suspenso ----------
add(strings([m('B2'),m('D3'),m('F#3'),m('C#4')],1.5,att=0.9,rel=0.4,bright=900,v=0.55),0.0,-0.2)
add(strings([m('G2'),m('D3'),m('G3'),m('B3')],1.0,att=0.3,rel=0.2,bright=1400,v=0.6),1.2,0.2)
add(strings([m('A2'),m('D3'),m('E3'),m('A3'),m('E4')],0.75,att=0.5,rel=0.05,bright=2400,v=0.55),1.68,0)
arp=['A4','D5','E5','F#5','A5','B5','D6','E6','F#6','A6','B6','D7']
ts=[]; t=0.15; dt=0.30
for k in range(len(arp)): ts.append(t); t+=dt; dt*=0.84
sc=(HIT-0.12-0.15)/(ts[-1]-0.15)
for k,n in enumerate(arp):
    add(celesta(mf(m(n)),1.4,0.35+0.5*k/len(arp)),0.15+(ts[k]-0.15)*sc,(-0.6+1.2*k/len(arp)))
t=1.0; dt=0.10
while t<HIT-0.03:
    add(timp(mf(m('A2')),0.6,0.05+0.22*((t-1.0)/(HIT-1.0))**2),t,-0.1); t+=dt; dt=max(0.045,dt*0.93)
add(cymbal(1.25,0.16,swell=True),HIT-1.25,0.3)
# ---------- ¡Alegría! ----------
add(timp(mf(m('D2')),2.0,1.6),HIT,0); add(timp(mf(m('D3')),1.2,0.5),HIT,0.1)
add(pizz(mf(m('D2')),1.0,1.2),HIT,0)
add(cymbal(2.8,0.6,tau=1.1),HIT,0.25)
add(strings([m('D3'),m('A3'),m('D4'),m('F#4'),m('A4'),m('D5')],DUR-HIT-0.2,att=0.05,rel=1.4,bright=5200,v=1.25),HIT,0)
for k,n in enumerate(['D6','F#6','A6','D7']): add(glock(mf(m(n)),2.0,0.5),HIT+0.03*k,-0.3+0.2*k)
b=0.18; s=HIT+0.24
mel=[('F#6',1),('A6',1),('B6',1),('A6',2),('F#6',1),('D6',1),('E6',1),('F#6',1)]
tm=s
for n,d in mel:
    add(glock(mf(m(n)),1.6,0.75),tm,0.15); add(celesta(mf(m(n))/2,1.2,0.25),tm,-0.2); tm+=d*b
FIN=tm
for k,n in enumerate(['D6','A6','D7','F#7','A7']): add(glock(mf(m(n)),2.2,0.55 if k<3 else 0.3),FIN+0.04*k,-0.4+0.2*k)
add(timp(mf(m('D2')),1.6,0.6),FIN,0); add(pizz(mf(m('D2')),1.0,0.9),FIN,0); add(cymbal(2.0,0.2,tau=0.9),FIN,-0.2)
for tb,n in [(s+2*b,'A1'),(s+5*b,'D2'),(s+7*b,'A1')]: add(pizz(mf(m(n)),0.8,0.8),tb,0)
k=0; tb=HIT
while tb<FIN+0.5:
    add(sleigh(0.55 if k%2==0 else 0.3),tb+rng.uniform(-0.004,0.004),0.45); tb+=b; k+=1
# ---------- Reverb ----------
ir_t=tt(2.4)
def ir():
    x=rng.standard_normal(len(ir_t))*np.exp(-ir_t/0.55); x=lp(x,6000); x[:int(0.012*SR)]=0; return x
IRL,IRR=ir(),ir()
wet=0.22
Lw=fftconvolve(L,IRL)[:N]; Rw=fftconvolve(R,IRR)[:N]
Lw/=np.abs(Lw).max()+1e-9; Rw/=np.abs(Rw).max()+1e-9
pk=max(np.abs(L).max(),np.abs(R).max())
Lo=L/pk+wet*Lw; Ro=R/pk+wet*Rw
fade=np.ones(N); fi=int(5.4*SR); fade[fi:]=np.linspace(1,0,N-fi)**2
st=np.stack([Lo*fade,Ro*fade],1)
st=np.tanh(st*1.4)/np.tanh(1.4)
st*=0.89/np.abs(st).max()
from scipy.io import wavfile
wavfile.write('/home/claude/audio/intro.wav',SR,(st*32767).astype(np.int16))
print('ok', FIN)
