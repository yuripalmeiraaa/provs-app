# Transcreve localmente com tempo por palavra (o áudio não sai da máquina).
# uso: python3 transcrever.py audio.wav saida.json [idioma=pt] [modelo=large-v3-turbo]
# pip install openai-whisper ; o modelo (1,6 GB) vem de openaipublic.azureedge.net, que precisa estar liberado na rede
import sys,json,whisper
a,o,l,m=(sys.argv[1:]+['pt','large-v3-turbo'][len(sys.argv)-3:])[:4]
r=whisper.load_model(m).transcribe(a,language=l,word_timestamps=True,fp16=False)
json.dump(r,open(o,'w'),ensure_ascii=False)
for s in r['segments']:print(f"{s['start']:.2f}-{s['end']:.2f} {s['text']}\n    "+' '.join(f"{w['word'].strip()}@{w['start']:.2f}" for w in s['words']))
