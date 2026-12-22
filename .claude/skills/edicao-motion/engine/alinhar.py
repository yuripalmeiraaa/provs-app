# Descobre quando cada frase do roteiro é dita (offline: espeak-ng + MFCC + DTW).
# uso: python3 alinhar.py audio.wav roteiro.json saida.json
# roteiro.json: [[ini, fim, ["frase", ...]], ...]: um bloco por cena; ini/fim = pausas claras do áudio.
# Escreva estrangeirismo como se fala ("téks síson"). Pressupõe que o roteiro foi dito como está escrito.
# pip install librosa ; apt install espeak-ng
import subprocess,json,numpy as np,librosa,sys
S=json.load(open(sys.argv[2]))
y,_=librosa.load(sys.argv[1],sr=16000);H=160
def feat(x):
    m=librosa.feature.mfcc(y=x,sr=16000,n_mfcc=14,hop_length=H,n_fft=512)[1:]
    e=librosa.feature.rms(y=x,hop_length=H,frame_length=512); e=np.log(e+1e-3)
    m=(m-m.mean(1,keepdims=True))/(m.std(1,keepdims=True)+1e-6); e=(e-e.mean())/(e.std()+1e-6)
    return np.vstack([m,e*2.5])
out=[]
for a,b,ph in S:
    parts=[];marks=[0]
    for p in ph:
        subprocess.run(['espeak-ng','-v','pt-br','-s','175','-w','/tmp/alinhar_e.wav',p],check=True)
        x,_=librosa.load('/tmp/alinhar_e.wav',sr=16000);x,_=librosa.effects.trim(x,top_db=35);parts.append(x);marks.append(marks[-1]+len(x))
    x=np.concatenate(parts);seg=y[int(a*16000):int(b*16000)]
    F,G=feat(x),feat(seg);Dm,wp=librosa.sequence.dtw(F,G,metric='euclidean',step_sizes_sigma=np.array([[1,1],[1,2],[2,1],[1,3],[3,1]]),weights_mul=np.array([1,1.2,1.2,1.6,1.6]))
    wp=wp[::-1];cost=Dm[-1,-1]/len(wp)
    # encaixa no vale de energia mais próximo (+-0.15 s)
    en=librosa.feature.rms(y=seg,hop_length=H,frame_length=400)[0]
    ts=[]
    for m in marks[1:-1]:
        j=int(np.median(wp[np.abs(wp[:,0]-m//H)<=1][:,1]));lo=max(0,j-15);ts.append(lo+int(np.argmin(en[lo:j+16])))
    ts=[0]+ts+[len(en)]
    print(f'--- {a}-{b} custo {cost:.2f}')
    for i,p in enumerate(ph):
        s,e=a+ts[i]*.01,min(b,a+ts[i+1]*.01);out.append(dict(s=round(s,2),e=round(e,2),pt=p));print(f'{s:6.2f} {e:6.2f} {len(p)/max(.01,e-s):5.1f}cps  {p}')
json.dump(out,open(sys.argv[3],'w'),ensure_ascii=False)
# pausas/vales de energia, para conferência
r=librosa.feature.rms(y=y,hop_length=H,frame_length=400)[0];d=20*np.log10(r+1e-6);q=d<-34;st=None;L=[]
for i,v in enumerate(q):
    if v and st is None: st=i
    if not v and st is not None:
        if i-st>=9:L.append(f'{st/100:.2f}-{i/100:.2f}')
        st=None
print('pausas',L)
