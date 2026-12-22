#!/usr/bin/env python3
"""Sintetiza e mixa os efeitos sonoros (sem samples de terceiros). uso: sfx.py cues.json saida.wav"""
import json, sys, wave
import numpy as np
SR = 48000
R = np.random.default_rng(1)
def T(d): return np.arange(int(d*SR))/SR
def noise(n): return R.uniform(-1, 1, n)
def band(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/SR)
    X *= np.exp(-(np.maximum(0, lo-f)/(lo*.3+1))**2)*np.exp(-(np.maximum(0, f-hi)/(hi*.3))**2)
    return np.fft.irfft(X, len(x))
def whoosh():
    t = T(.42); n = len(t); a = band(noise(n), 200, 900); b = band(noise(n), 900, 5000)
    k = np.exp(-((t-.2)/.075)**2); return (a*2+b*k)*k*.9
def hit():
    t = T(.7); f = 48+90*np.exp(-t*28)
    return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*6.5)*.95+band(noise(len(t)), 800, 6000)*np.exp(-t*70)*.8
def tick():
    t = T(.035); return (band(noise(len(t)), 2000, 9000)*1.1+np.sin(2*np.pi*1900*t)*.25)*np.exp(-t*190)*.7
def pop():
    t = T(.09); return np.sin(2*np.pi*np.cumsum(380+700*t/.09)/SR)*np.exp(-t*42)*.6
def riser():
    t = T(1.); k = t**2.5
    return (band(noise(len(t)), 600, 7000)*k*.8+np.sin(2*np.pi*np.cumsum(120+500*t**2)/SR)*k*.25)
def glitch():
    t = T(.14); h = np.repeat(R.uniform(-1, 1, len(t)//90+1), 90)[:len(t)]
    return h*(np.sin(2*np.pi*31*t) > -.2)*.45
def rip():
    t = T(.38); e = np.repeat(R.uniform(.1, 1, len(t)//400+1), 400)[:len(t)]
    return band(noise(len(t)), 1500, 8000)*e*np.exp(-t*6)*1.5
F = dict(whoosh=whoosh, hit=hit, tick=tick, pop=pop, riser=riser, glitch=glitch, rip=rip)
# onde fica o "impacto" de cada som: a deixa marca o impacto, não o início
PEAK = dict(whoosh=.2, riser=1.)
d = json.load(open(sys.argv[1])); out = np.zeros(int(d['dur']*SR)+SR)
for c in d['sfx']:
    x = F[c['nome']]()*c.get('g', 1); i = int((c['t']-PEAK.get(c['nome'], 0))*SR)
    if i < 0: x = x[-i:]; i = 0
    if i < len(out) and len(x): x = x[:len(out)-i]; out[i:i+len(x)] += x
out = np.tanh(out*.9)[:int(d['dur']*SR)]
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out*32000).astype('<i2').tobytes())
