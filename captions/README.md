# Mandarin captions · Keeping edits in sync

[Interactive example](https://ygu62e328.github.io/ai-portfolio/#captions) · [Local transcription](transcribe.py) · [Cue checks](../docs/captions.mjs)

A speaker repeats a phrase. The editor removes the first take and fixes a character in the transcript. The words now read well, but a timestamp copied from the original recording can point to a moment that no longer exists.

I separated three jobs in my interview workflow.

- **Draft the text.** A local faster-whisper pass produces a transcript with word timestamps. A second recognition pass can help flag uncertain wording for a listener.
- **Time the edited words.** Check that the cut and its edit map still match. Map source spans to the edited audio, then use Qwen3 forced alignment on the reviewed Mandarin text. The aligner estimates when each token occurs.
- **Check before export.** Compare each returned token with the edited script, check for leftover tokens and review boundaries at joins. A listener still needs to check speech, names and meaning.

### Try a failure

The sample sentence is **先看光线，再选角度** (“First look at the light, then choose the angle”). The **Wrong word** option swaps 选 for 旋 at token six. **Overlap** moves that token into the previous time range. Both cases stop cue generation and point to the issue.

The browser uses synthetic timestamps and one token per Han character for this short example. The original workflow uses the model’s tokenizer. Passing these checks establishes internal consistency only. A transcript and its alignment can agree on a misheard word.

### Optional local transcription

The standalone Python adaptation accepts a short 16 kHz, 16-bit PCM WAV and an existing local [faster-whisper](https://github.com/SYSTRAN/faster-whisper) model directory. It prints one JSON segment per line. Keep the audio and transcripts local.

```sh
python3 -m pip install faster-whisper numpy
python3 captions/transcribe.py sample.wav /path/to/local/model
```

The script covers the initial speech recognition pass. Forced alignment and the editing environment are separate stages.
