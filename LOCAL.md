# Avaar local setup and change log, 28 December 2026

Double-click Start-Avaar.cmd in this folder. The launcher checks dependencies, reuses healthy local services, builds changed frontend files when starting a stopped studio, and opens the browser when both endpoints respond. Keep the supervisor open for crash recovery. Ctrl+C stops only services it launched. Existing services remain independent. A failed render is never resubmitted automatically. Logs are in runtime. Use an authorised adult recording with one face visible continuously and clean speech. Write Hindi in Devanagari. Select the actual script language. The app does not translate.

## Existing installation
The launcher uses backend/venv/Scripts/python.exe directly. The Windows python alias and older pip launchers may fail after moving. Use that interpreter with -m pip. The system still supplies Python 3.11.18, Node, FFmpeg, FFprobe and the NVIDIA driver. Project weights live in backend/MuseTalk/models, models/tts and models/torch. The original external caches were left intact. Use local-env.cmd from cmd.exe before manual tests. Do not run setup scripts over this environment. For a rebuild use the installed versions in audit/packages.txt and frontend/package-lock.json with npm ci in a fresh copy. Restore the above model directories from trusted backups. A fresh installation has not been tested. Check the Coqui Public Model License before use, especially commercial use.

## Changes
- Backups in audit/original. No root Git metadata. Repaired activation paths and bypassed stale executable wrappers. The launcher redirects model and temporary directories locally.
- Removed automatic expiry of old jobs, automatic licence acceptance and startup GPU preload. XTTS loads on demand and offloads even after generation errors. Reference audio receives a 65 Hz high-pass filter. Voice quality remains unverified.
- MuseTalk reads frames from disk on demand, keeps encoded face latents on CPU between batches and composites each batch immediately. The cost is additional disk reads. Missing detections fail explicitly to prevent silent frame shifts. Disabled unsupported face alignment compilation caching.
- One H.264 encode with AAC. Preview uses CRF 21 veryfast, Balanced 17 medium, Ultra 14 slow with batch size two. Preview changes export speed only. Ultra does not increase the model's 256 pixel face crop resolution.
- The existing reverse loop remains for short footage. Match recording and speech lengths to avoid it. Long recordings still require substantial PNG space. If memory is exhausted close GPU applications and try a shorter clip in Ultra. Retained jobs consume disk space. Review before deleting.

## Verification
API and dashboard returned 200 on test ports. TypeScript passed. XTTS loaded on CUDA. audit/animation.mp4 shows an original drawing with a test tone, 120 frames in five seconds. A subsequent one-second test in audit/second verified the streaming change. Visible softness around the drawn mouth remains. No real speaker was cloned or animated.
For export-only results see audit/results.log (name, seconds spent encoding, bytes, SSIM against synthetic source). To repeat in cmd.exe from the root run
    call local-env.cmd
    set PYTHONPATH=%CD%\backend\MuseTalk
    cd audit
    ..\backend\venv\Scripts\python.exe bench.py
This overwrites synthetic benchmark files. The 15/30/60/75 second tests cover encoding and track lengths only. They do not measure AI speed, pronunciation, voice similarity, perceived sync or human realism. No verified human baseline, long AI test, new language model, GPU dashboard, cancellation or measured ETA yet.
The launcher now serves the production build to avoid repeated development reloads. To rebuild after frontend edits, stop the studio and in cmd.exe run call local-env.cmd, then cd frontend, then set AVAAR_STABLE=1 and then node node_modules\next\dist\bin\next build --webpack.

## Render controls
Restart both local servers with Start-Avaar.cmd after updating. The studio now reports RAM and shows GPU memory sampled by MuseTalk while it works. Percentages allocate a fixed range to each stage. Time estimates refer to the current frame stage only and use its observed speed. Cancellation is cooperative. Loading weights, speech synthesis and final encoding can finish before the request is handled. A completed output wins if the request arrives too late. Cancelled jobs retain their inputs and may retain intermediate frames. The status API keeps job state in memory. Test with backend\venv\Scripts\python.exe audit\test_controls.py from the project root.


## Hindi avatar comparison, 28 December 2026
The fictional adult presenter and mixed XTTS preset voice are synthetic. No personal clips were processed. See audit/realism/enhanced/Hindi.mp4, baseline/Hindi.mp4 and Comparison.mp4. Render time was 113.28 s before and 109.64 s after on a 4 GB RTX 3050. Both runs used the same one-frame 1080 square source and speech. Each output has 169 frames at 25 fps, 6.760 s video and 6.765 s audio. They passed FFmpeg decode. This checks stream duration, not phonetic alignment.
Ultra now uses a deterministic VAE encoding, smooths small crop shifts and blends around detected lips to keep original cheek detail. It falls back to standard compositing when lip coordinates are unavailable. Across fixed cheek patches mean absolute deviation from source dropped from 1.480 to 1.250 grayscale levels. These measurements apply only to this still. Eyes and head remain stationary. Large turns, occlusions, long shots and natural blinking remain untested. See metrics.py and timing.py. The latter uses simulated Whisper features. Audio preparation now chooses a contiguous excerpt by energy and clipping, not speaker recognition. A separate Hindi line generated successfully from a synthetic reference following 32 s of silence. The running API may retain previously imported modules until restarted. Originals for these edits are in audit/realism.

## Reusable English avatars — 29 December 2026

The local Create page has a Save my avatar checkbox. Use one authorised 60–300 second MP4 with a continuous view of one adult and clean speech. English and Ultra Quality are the editor defaults. Large uploads stream to disk in 1 MiB pieces after multipart parsing. The default upload cap is 1 GiB. Short clips still work as single-use inputs.

A saved avatar stores its recording, extracted audio, chosen reference, XTTS voice conditioning and cached MuseTalk inputs under backend/avatars. The browser keeps the private lookup key per local demo account. Select the saved presenter to submit another English script without uploading again. The delete control removes the saved source and derived avatar files while keeping earlier renders. Clearing browser storage removes the lookup key but does not erase files. This is a single-user local prototype. The demo login is not a secure identity system. Do not expose the API publicly.

English speech reuses XTTS conditioning and splits longer text into sentences. The Ultra renderer caches blocks of 50 source frames as numerical data and reads original video frames as needed. Each block takes around 0.8 MB. Longer scripts extend the cache. The camera view, clothes, background and body gestures come from the recording. Scripts longer than the source restart the video and can show a cut. Full-body action generation is not implemented. Other languages and modes are not validated for the fast path.

The local tests use a fictional adult presenter and synthetic English narration. The one-minute input is a repeated 10-second motion test. It is not a minute of unique real camera footage. The English render validation preloaded face blocks from the benchmark for that same recording, then created a voice profile and ran a different second script without a second upload. See audit/avatar/validation.log. HTTP tests in audit/avatar/test_api.py isolate multipart transport from the ML worker and use a stub for render completion. No production deployment or commercial rights clearance is implied.

### Local English calibration

The private IMG_1459 test folder keeps the original v1 preview and profile. English saved avatars preferentially load voice-v2.npz when present. This file holds the speaker embedding, speech conditioning, temperature, speed and seed. The selected profile is trial 2 from v2/tryvoices.py. Only this local test folder has that calibration. The original dataset.json describes the baseline. No weights were retrained.

From the project root in Command Prompt, run local-env.cmd then backend\venv\Scripts\python.exe audit\IMG_1459\v2\generate.py "Your English script here." This replaces the working files in v2/edit. Preserve any wanted edits first. The no-argument test also regenerates the first line to check reproducibility. Fixed seeds reduce sampling variation but pronunciation and pitch can still change with text.

## Default English voice profile — 31 December 2026

The local V5 profile in models/v5-local now holds the improved English voice for IMG_1459. source-match.npz stores the conditioning and speaker vectors taken from continuous speech in that recording. voice_match.py ranks three takes per sentence against the whole recording and the approved style.npz when the folder is models/v5-local. This path is the default V5 voice match for an upload that matches the source recording hash. Voice mode Direct and other languages still use the earlier paths.

The live API was restarted through the supervisor on 31 December 2026 and checked with a render of the source recording and two English lines. The API log showed the personalised take selection (speaker similarity 0.564 and 0.590) and the job speech.wav matched audit/ab/updated0.wav and updated1.wav. The profile manifest checks the hash of source-match.npz. Restart the API after editing backend/voice_match.py.

## Fish Speech default voice — 31 December 2026

Fish Speech 1.5 is now the default English voice for the calibrated profile in models/v5-local. The profile holds fish.json and fish-reference.wav: the reference clip from the IMG_1459 recording, its transcript, seed 45 and max_new_tokens 170. The manifest checks both files.

backend/fish_voice.py runs backend/fish_worker.py as a separate process for each render. The worker loads models/fish-speech-1.5 with runtime code from audit/ab/fish, audit/ab/fishwheel and audit/ab/fishextra, generates speech one sentence at a time, and exits so the GPU memory (about 1.7 GB) is free before the face render. The parent retries once with the next seed on failure, resamples to 24 kHz and sets peak level to 0.86. main.py falls back to XTTS if Fish Speech fails. Voice mode Direct, other languages and uploads without a fish.json profile still use the earlier XTTS paths.

Checked on the live website after an API restart: job c67b6ee7-4c62-4bfa-8d0c-1b8bc4a2a88e reported 'Cloning voice with Fish Speech (GPU)', finished in 136 s with 11.6 s of speech, speaker similarity 0.69 and pitch 109.6 Hz against the recording. Fish Speech takes vary between runs even with the same seed, so compare similarity and pitch, not waveform.

## Best-quality default — 31 December 2026
English speech now always uses the best-of-three take match (the voice selection that the 31 December WhatsApp comparison used) in every render mode, not only Ultra. The website was rebuilt and restarted; defaults stay Ultra Quality and V5 voice match. Output picture sharpness still depends mostly on the uploaded video resolution and light.
