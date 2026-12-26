"""Locuta frases con Piper: lee [{"texto"}] por la entrada estándar y escribe un WAV por frase en la carpeta indicada."""
import json, sys, wave
from pathlib import Path
from piper import PiperVoice, SynthesisConfig

modelo, hablante, carpeta = sys.argv[1], int(sys.argv[2]), Path(sys.argv[3])
voz = PiperVoice.load(modelo)
for i, frase in enumerate(json.load(sys.stdin)):
    with wave.open(str(carpeta / f"{i}.wav"), "wb") as w:
        voz.synthesize_wav(frase["texto"], w, syn_config=SynthesisConfig(speaker_id=hablante))
