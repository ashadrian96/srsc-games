"""Make extra voice clips for the games with the free Kokoro voice model.

Setup (once):
    pip install kokoro-onnx soundfile numpy
    Download kokoro-v1.0.onnx and voices-v1.0.bin from
    https://github.com/thewh1teagle/kokoro-onnx/releases (model-files-v1.0)
    and put them next to this script. Install ffmpeg (https://ffmpeg.org).

Use:
    python make_voice_clips.py word giraffe          -> w_giraffe.mp3 and s_giraffe.mp3 (normal + slow)
    python make_voice_clips.py prompt p_bus "Find the bus."   -> p_bus.mp3
Copy the new MP3s into the game's audio/ folder.

Single words are spoken inside "Okay. <word>." and the word is cut out, because
the model adds an "uh" sound before a lone short word.
"""
import sys, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro('kokoro-v1.0.onnx', 'voices-v1.0.bin')
VOICE = 'af_heart'

def last_segment(a, sr):
    f = int(sr * 0.01); n = len(a) // f
    rms = np.array([np.sqrt(np.mean(a[i*f:(i+1)*f] ** 2)) for i in range(n)])
    on = rms > 0.02 * rms.max(); idx = np.where(on)[0]; end = idx[-1]; i = end; gap = 0
    while i > 0:
        if on[i]: gap = 0
        else:
            gap += 1
            if gap >= 12: break
        i -= 1
    return a[max(0, (i + gap - 3) * f):min(len(a), (end + 6) * f)]

def save(a, sr, out, af):
    sf.write('tmp.wav', a, sr)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', 'tmp.wav', '-af', af, '-ac', '1', '-b:a', '64k', out], check=True)

TRIM = 'silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse'
if sys.argv[1] == 'word':
    w = sys.argv[2]
    for pre, sp in (('w', 0.85), ('s', 0.6)):
        a, sr = k.create(f'Okay. {w}.', voice=VOICE, speed=sp, lang='en-us')
        save(last_segment(a, sr), sr, f'{pre}_{w}.mp3', 'afade=t=in:d=0.02')
elif sys.argv[1] == 'prompt':
    a, sr = k.create(sys.argv[3], voice=VOICE, speed=0.9, lang='en-us')
    save(a, sr, f'{sys.argv[2]}.mp3', TRIM)
print('done')
