"""Word times and speech gaps of a voice file.   python3 word_times.py voice.mp3 [hi]
Needs: pip install faster-whisper (downloads its model from huggingface.co). Prints raw seconds, before the 1.2x speed-up."""
import sys,subprocess,re,numpy as np
src=sys.argv[1];lang=sys.argv[2] if len(sys.argv)>2 else 'hi'
o=subprocess.run(['ffmpeg','-hide_banner','-i',src,'-af','silencedetect=noise=-38dB:d=0.1','-f','null','-'],capture_output=True,text=True).stderr
st=re.findall(r'silence_start: ([\d.]+)',o);en=re.findall(r'silence_end: ([\d.]+)',o)
print('GAPS  '+'; '.join(f'{float(a):.2f}-{float(b):.2f}' for a,b in zip(st,en)))
try:from faster_whisper import WhisperModel
except ImportError:sys.exit('Word times need: pip install faster-whisper. The gaps above, with the script, are enough to time the lines.')
a=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',src,'-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
s,_=WhisperModel('medium',device='cpu',compute_type='int8').transcribe(a,language=lang,word_timestamps=True,condition_on_previous_text=False)
print('WORDS '+'; '.join(f'{w.start:.2f}-{w.end:.2f} {w.word.strip()}' for x in s for w in x.words))
