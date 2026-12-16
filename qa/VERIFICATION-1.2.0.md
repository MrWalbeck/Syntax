# Syntax 1.2.0 tutorial checkpoint

The existing Profile → Help and support → How to use Syntax route opens the local 35-second tutorial. It uses small H.264 footage made from actual app screens with fictional demo data. The on-screen English directions are also available as a written transcript. No narration, external links, developer portrait, email address, API key or external media dependency is in the tutorial. Playback starts on request, not automatically.

The production-web test opens the route through the app's own navigation at 360×800 with browser transport offline, serves only packaged files, decodes video frames, pauses and seeks, opens the transcript, then navigates back to Help and support. No external requests, other tabs or JS errors occurred. See `tutorial-playback.json`. The Android manifests and compiled web payloads were also checked. Physical Android/WebView playback and Android hardware Back were not tested on a phone.

Reproduce generation after building the web source: install Playwright Core for the QA scripts, run `node qa/tutorial-capture.mjs`, then run `python scripts/render-tutorial.py` with Pillow, FFmpeg/libx264 and DejaVu fonts installed. The checked-in video and poster are all the app needs at build time. Run `node qa/tutorial-playback.mjs` to replay browser verification.
