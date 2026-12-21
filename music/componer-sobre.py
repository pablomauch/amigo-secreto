import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; DUR=5.8; N=int(SR*DUR)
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


REV=0.75
def harp(f,d=1.4,v=1.0):
    n=int(SR/f); buf=rng.uniform(-1,1,n); buf=lp(buf,6000,1)
    out=np.zeros(int(d*SR)); idx=0
    for i in range(len(out)):
        out[i]=buf[idx]; nxt=(idx+1)%n; buf[idx]=0.4995*(buf[idx]+buf[nxt]); idx=nxt
    t=tt(d); return lp(out,5000)*np.exp(-t/0.9)*v
def choir(notes,d,att=0.25,rel=1.2,v=1.0):
    t=tt(d); out=np.zeros(len(t))
    for n in notes:
        for det in (-9,-3,4,10):
            f=mf(n)*2**(det/1200)
            vib=1+0.005*np.sin(2*np.pi*(5+rng.random())*t+rng.random()*6)
            ph=2*np.pi*np.cumsum(f*vib)/SR+rng.random()*6; k=1; y=np.zeros(len(t))
            while f*k<8000 and k<40: y+=np.sin(k*ph)/k; k+=1
            out+=y
    form=bp(out,650,850)*1.0+bp(out,1000,1200)*0.6+bp(out,2300,2600)*0.25
    env=np.minimum(1,t/att)*np.minimum(1,(d-t)/rel)
    return form*env/(len(notes)*4)*v
def whoosh(d,v=1.0):
    t=tt(d); x=rng.standard_normal(len(t)); out=np.zeros(len(t)); seg=1024
    for i in range(0,len(t),seg):
        fc=400+ (i/len(t))**1.5*6000
        out[i:i+seg]=bp(x[i:i+seg],fc*0.7,min(fc*1.4,20000))
    env=np.sin(np.pi*np.minimum(1,t/d))**1.5
    return out*env*v
def musicbox(f,d=1.5,v=1.0):
    t=tt(d); y=np.sin(2*np.pi*f*t)*np.exp(-t/0.9)+0.35*np.sin(2*np.pi*f*3.0*t)*np.exp(-t/0.25)+0.12*np.sin(2*np.pi*f*5.04*t)*np.exp(-t/0.08)
    return y*np.minimum(1,t/0.0015)*v

# --- apertura del sobre ---
add(whoosh(0.85,0.35),0.0,0.2)
gl=['G3','B3','D4','G4','B4','D5','G5','B5','D6','G6']
t=0.02; dt=0.11
for k,n in enumerate(gl):
    add(harp(mf(m(n)),1.6,0.45+0.04*k),t,-0.5+k*0.1); t+=dt; dt*=0.86
add(cymbal(0.7,0.12,swell=True),REV-0.7,0.3)
# --- ¡revelación! ---
for k,n in enumerate(['G6','B6','D7','G7']): add(glock(mf(m(n)),2.4,0.55),REV+0.035*k,-0.3+0.2*k)
add(choir([m('G3'),m('B3'),m('D4'),m('G4'),m('B4')],DUR-REV-0.3,att=0.15,rel=1.5,v=1.5),REV,0)
add(timp(mf(m('G2')),1.6,0.9),REV,0); add(cymbal(2.2,0.35,tau=1.0),REV,-0.25)
add(strings([m('G2'),m('D3'),m('G3'),m('B3')],DUR-REV-0.3,att=0.1,rel=1.5,bright=3500,v=0.7),REV,0)
# --- vals de cajita musical ---
b=0.19; s=REV+0.42
mel=[('D6',1),('G6',1),('B6',1),('A6',1),('G6',1),('E6',1),('D6',2),('B5',1),('C6',1),('E6',1),('G6',1),('F#6',1),('A6',1),('C7',1)]
tm=s
for n,d in mel:
    add(musicbox(mf(m(n)),1.4,0.8),tm,0.2); tm+=d*b
FIN=tm
for k,n in enumerate(['G6','B6','D7','G7']): add(musicbox(mf(m(n)),2.0,0.6 if k<2 else 0.35),FIN+0.05*k,-0.2+0.15*k)
add(harp(mf(m('G2')),1.6,0.9),FIN,0)
bars=[('G2',['B3','D4']),('C3',['C4','E4']),('D3',['C4','F#4']),('D3',['A3','F#4'])]
for i,(bn,ch) in enumerate(bars):
    t0=s+i*3*b
    add(pizz(mf(m(bn)),0.9,0.9),t0,0)
    for j in (1,2):
        for cn in ch: add(harp(mf(m(cn)),0.6,0.22),t0+j*b,-0.15+0.3*(cn==ch[1]))
k=0; tb=REV
while tb<FIN+0.4:
    add(sleigh(0.5 if k%3==0 else 0.25),tb+rng.uniform(-0.004,0.004),0.45); tb+=b; k+=1
# ---------- Reverb y salida ----------
ir_t=tt(2.6)
def ir():
    x=rng.standard_normal(len(ir_t))*np.exp(-ir_t/0.65); x=lp(x,6000); x[:int(0.015*SR)]=0; return x
IRL,IRR=ir(),ir(); wet=0.26
Lw=fftconvolve(L,IRL)[:N]; Rw=fftconvolve(R,IRR)[:N]
Lw/=np.abs(Lw).max()+1e-9; Rw/=np.abs(Rw).max()+1e-9
pk=max(np.abs(L).max(),np.abs(R).max())
Lo=L/pk+wet*Lw; Ro=R/pk+wet*Rw
fade=np.ones(N); fi=int(5.0*SR); fade[fi:]=np.linspace(1,0,N-fi)**2
st=np.stack([Lo*fade,Ro*fade],1); st=np.tanh(st*1.4)/np.tanh(1.4); st*=0.89/np.abs(st).max()
from scipy.io import wavfile
wavfile.write('/home/claude/audio/sobre.wav',SR,(st*32767).astype(np.int16))
print('ok',FIN)
