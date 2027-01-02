# Map documentary channel: working rules

The films live in `projects/`. The channel owner writes in Russian: answer in Russian, in plain words, even when the owner writes in English. The owner calls the assistant "Игорь" (Igor): answer to that name in chat. Everything inside the videos and on YouTube (voice, on-screen text, titles, descriptions, tags) is in English.

## When the owner asks for a video

"Make a video about ..." starts the whole process below. The owner does not have to name the skills. Skills are in `.claude/skills/`.

1. **Research**: check every fact against sources and keep the links. Never invent a number.
2. **`yt-script`**: several hooks, scored with `hookscore.py`, then the full script. Use curiosity loops: ask a question, move towards the answer, and open the next question before giving it.
3. **Production**: map engine in `projects/mapkit` (read its README, "Editorial rules" first). The animated map and globe carry the film and look like the first film, `projects/far-east-map-video` (see "Look of the long films"); add openly licensed photos and clips with credits. HyperFrames is the tool for Shorts (reference: `projects/cuba-skis-short/`) and also suits number scenes and headlines. Voice: `en-US-AndrewMultilingualNeural`.
   For drawn inserts the plugin `lemo-opuscar` has 99 styles (Isometric Infographic, 3D Map Explainer, Low-poly Island fit us). Use it for single scenes of 10-60 s, not whole films. The cloud environment's setup script installs it: the style library is in `~/lemo-opuscar`, and ffmpeg 7+ is in `~/ffmpeg7/bin` (put it first in `PATH` for the plugin's renders; the system ffmpeg is 6). `PLAYWRIGHT_CHROME=/opt/pw-browsers/chromium_headless_shell` points it at the installed browser. If any of this is missing, install it by hand: `pip download imageio-ffmpeg` brings ffmpeg, and its `setup.sh deps` needs `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`. Its style texts are CC BY-NC: do not copy them into this repository.
4. **`yt-package`**: title and thumbnail text as a pair, checked with `title.py`. The thumbnail text must not repeat the title.
   Every thumbnail prompt puts the text in a different place from the previous two (top, left, right, bottom, on an object in the picture) and also changes its colour or backing, the main colour and the composition, so that YouTube does not see templated content. Look at the last `YOUTUBE.md` files first.
5. **`yt-seo`** and **`yt-chapters`**: description, tags, chapters.
6. **`yt-shorts`**: suggest moments for Shorts from the finished film. Make them only when asked. Every Short follows `projects/SHORTS_STYLE.md`: read it first. The end of every Short loops into its beginning (words, picture, sound). It describes three types: paper collage (Cuba), 3D construction (`projects/lemo-tests/pier/`) and screen recording for AI and how-it-works topics (`projects/lemo-tests/desk/README.md`). Nothing low-poly or cheap-looking: the owner wants smooth, polished pictures.

**Every video opens with the owner's 3D hero** (asked on 2 January 2027): the blocky figure and Clawd in the room (`projects/lemo-tests/money/room.js`, `actor.js`), then the camera flies smoothly into the laptop and the lesson runs on its screen. Head turns must be soft. Always add shadows (under figures, cards and things, light from the window and lamps) and rich colours: the owner wants a lively, colourful picture. Captions sit low: centre at y 1490 of 1920 in Shorts, y 990 of 1080 in 16:9. Example for 16:9: `projects/lemo-tests/start/`, for Shorts: `projects/lemo-tests/money/`. The room is dressed for New Year: change the decorations when the season passes.

Only when asked, or when the owner sends the data: `yt-viral`, `yt-plan`, `yt-audit` (channel link), `yt-retention` (retention chart), `yt-comment` (comments), `yt-edit` (raw transcript).

## What to deliver

- MP4, subtitles (`.srt`) and script.
- In the chat, in blocks ready to copy: title, description, tags, thumbnail prompt for Gemini (one big image idea, a few short words).
- Tell the owner when a long render finishes, and name facts that are uncertain.
- Always deliver a finished video twice: in the chat and on the owner's Google Drive (slow internet, asked on 2 January 2027). Folder "Готовые ролики (Игорь)", id `1gF48AHIW76clYiguBcDhYU-8TWv0ZRLa`. The Drive connector takes about 7 MB per file, so upload a light copy: `sh projects/lemo-tests/desk/run.sh light <in.mp4> <out.mp4>`. Never change who can see the folder.

Save the sources and `YOUTUBE.md` in the film's folder in `projects/`. Do not commit the MP4 files. Never publish anything: the owner does that. When the owner asks for an upload, `projects/mapkit/upload.py` sends the video to YouTube through Upload-Post as PRIVATE (the free plan allows only 1 YouTube video every 30 days since December 2026; the last one went out on 2026-12-29, so otherwise the owner uploads by hand), and the owner makes it public in YouTube Studio.
