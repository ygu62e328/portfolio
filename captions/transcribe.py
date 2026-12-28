"""Generate a local Mandarin draft with word timestamps from a 16 kHz WAV."""
import argparse
from dataclasses import asdict
import json
from pathlib import Path
import wave


def draft(audio_path, model_path):
    import numpy as np
    from faster_whisper import WhisperModel

    with wave.open(str(audio_path), "rb") as source:
        if source.getframerate() != 16000 or source.getsampwidth() != 2:
            raise ValueError("Expected 16 kHz, 16-bit PCM")
        samples = np.frombuffer(source.readframes(source.getnframes()), dtype="<i2")
        audio = samples.reshape(-1, source.getnchannels()).mean(axis=1, dtype=np.float32)
    model = WhisperModel(str(model_path.resolve()), device="cpu", compute_type="int8",
                         local_files_only=True)
    segments, _ = model.transcribe(
        audio / 32768.0, language="zh", beam_size=5, word_timestamps=True,
        temperature=0, condition_on_previous_text=False, vad_filter=False,
        hallucination_silence_threshold=2.0,
    )
    for segment in segments:
        yield asdict(segment)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("wav", type=Path)
    parser.add_argument("model", type=Path, help="Local CTranslate2 Whisper model directory")
    args = parser.parse_args()
    for row in draft(args.wav, args.model):
        print(json.dumps(row, ensure_ascii=False), flush=True)
