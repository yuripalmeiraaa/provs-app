import mediapipe as mp,numpy as np,cv2,os
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
import sys
# uso: python3 recorte.py pasta_de_trabalho ini-fim [ini-fim ...]   (quadros em pasta/f a 30 fps; gera pasta/m/*.webp)
# modelo: https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite -> pasta/seg.tflite
# pip install mediapipe opencv-python-headless ; apt install libegl1 libgles2
D=sys.argv[1].rstrip('/')+'/';TR=[tuple(map(float,x.split('-'))) for x in sys.argv[2:]];os.makedirs(D+'m',exist_ok=True)
sg=V.ImageSegmenter.create_from_options(V.ImageSegmenterOptions(base_options=P.BaseOptions(model_asset_path=D+'seg.tflite'),running_mode=V.RunningMode.VIDEO,output_confidence_masks=True))
def gf(I,p,r,e):
    b=lambda x:cv2.blur(x,(r,r));mi,mp_=b(I),b(p);a=(b(I*p)-mi*mp_)/(b(I*I)-mi*mi+e);return b(a)*I+b(mp_-a*mi)
prev=None;k=0
for a,b in TR:
    prev=None
    for i in range(int(a*30)+1,int(b*30)+2):
        im=cv2.imread(D+f'f/{i:05d}.jpg');
        if im is None:break  # passou do último quadro
        rgb=cv2.cvtColor(im,cv2.COLOR_BGR2RGB);k+=33
        r=sg.segment_for_video(mp.Image(image_format=mp.ImageFormat.SRGB,data=rgb),k)
        m=1-np.squeeze(r.confidence_masks[0].numpy_view()).astype(np.float32);m=cv2.resize(m,(1080,1920),interpolation=cv2.INTER_CUBIC) if m.shape[:2]!=(1920,1080) else m
        m=gf(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)/255,m,25,1e-3)
        m=np.clip((m-.35)/.4,0,1);prev=m if prev is None else .65*m+.35*prev
        cv2.imwrite(D+f'm/{i:05d}.webp',np.dstack([im,(prev*255).astype(np.uint8)]),[cv2.IMWRITE_WEBP_QUALITY,92])
