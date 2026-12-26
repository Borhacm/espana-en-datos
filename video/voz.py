"""Locuta frases con Piper: lee [{"texto"}] por la entrada estándar y escribe un WAV por frase en la carpeta indicada."""
import json, sys, wave
from pathlib import Path
from piper import PiperVoice, SynthesisConfig

modelo, hablante, carpeta = sys.argv[1], int(sys.argv[2]), Path(sys.argv[3])
voz = PiperVoice.load(modelo)
# Tono vivo, elegido de oído: algo más rápido y con más entonación que el de serie (1, 0.667 y 0.8)
tono = SynthesisConfig(speaker_id=hablante, length_scale=0.92, noise_scale=0.85, noise_w_scale=1.0)
for i, frase in enumerate(json.load(sys.stdin)):
    with wave.open(str(carpeta / f"{i}.wav"), "wb") as w:
        voz.synthesize_wav(frase["texto"], w, syn_config=tono)
