# VoiceStudio (optional narration engine)

[VoiceStudio](https://github.com/debpalash/VoiceStudio) (AGPL-3.0) runs speech models locally. Use it with **Kokoro** (Apache 2.0, commercial use allowed, CPU is enough). Do not use its default OmniVoice weights for a monetised channel: they are CC-BY-NC.

Setup (backend only, no desktop app), tested at commit 3adcc27:

1. Clone the repository, then `uv sync --frozen --no-dev --no-group cuda --group cpu` and `uv pip install sherpa-onnx`.
2. Download `csukuangfj/kokoro-multi-lang-v1_0` from Hugging Face (384 MB).
3. `export OMNIVOICE_SHERPA_MODEL=<model dir> OMNIVOICE_TTS_BACKEND=sherpa-onnx OMNIVOICE_DATA_DIR=<data dir>`
4. `.venv/bin/python -m uvicorn main:app --app-dir backend --host 127.0.0.1 --port 3900`
5. POST `/v1/audio/speech` with `"voice":"kokoro-multi-lang-v1_0 · am_michael"` (the full name with the folder is required).

Notes: about 0.75-0.9 s of CPU time per second of speech on 4 cores. British voices returned empty audio in our test. The API gives no word timings, which our shot lists need: get them with `faster_whisper` (`base.en`, `word_timestamps=True`, `HF_HUB_DISABLE_XET=1` here); numbers come back as digits. `tts.py` still uses edge-tts.
