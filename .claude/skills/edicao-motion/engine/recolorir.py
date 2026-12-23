# Troca a paleta de uma edição sem mexer em cortes, textos ou tempos.
# uso: python3 recolorir.py paleta.json entrada saida [entrada saida ...]   (html, css ou js)
# Avisa as cores que não estão na paleta, para conferir se sobrou alguma da versão antiga.
import sys,json,re
P=json.load(open(sys.argv[1]));novas={v.lower()[:7] for v in P.values()}
R=re.compile('|'.join(re.escape(k) for k in sorted(P,key=len,reverse=True)),re.I);L={k.lower():v for k,v in P.items()}
for a,b in zip(sys.argv[2::2],sys.argv[3::2]):
    s=R.sub(lambda m:L[m[0].lower()],open(a).read());open(b,'w').write(s)
    fora=sorted({c for c in re.findall(r'#[0-9a-fA-F]{6}(?=[0-9a-fA-F]{0,2}\b)',s) if c.lower() not in novas})
    print(b,'cores fora da paleta:',fora or 'nenhuma')
