# Facts

**factory**
- New thresholds from 1 Feb 2027: 1,000 subscribers and 8,000 qualified watch hours in 365 days, or 20M qualified Shorts views in 90 days; current partners keep their status: https://support.google.com/youtube/answer/12843009 , https://techcrunch.com/2026/08/10/youtube-now-requires-creators-to-have-twice-as-many-watch-hours-to-start-earning-money/ (read through search results, the pages themselves are blocked here)
- 55% of net revenue from watch page ads (45% for Shorts, from a pool): https://support.google.com/youtube/answer/72902
- Mass-produced or repetitive content is not paid, AI tools are allowed: https://support.google.com/youtube/answer/1311392 , https://techcrunch.com/2026/07/20/youtube-clarifies-policies-around-ai-slop-and-upsetting-videos/

**panama**
- Gatun Lake 26 m above sea level, about 200 million litres of fresh water per passage: https://en.wikipedia.org/wiki/Panama_Canal
- 80 pools = 200 million / 2.5 million litres (50 x 25 x 2 m pool). Own calculation.
- Water moves by gravity through valves and culverts, no pumps; Gatun has three steps, Pedro Miguel one and Miraflores two: https://en.wikipedia.org/wiki/Gatun_Locks
- Fewer transits in the 2023 drought: https://pancanal.com/en/how-the-panama-canal-is-addressing-the-issue-of-water-head-on/ (the canal says it avoided a growing queue; "the ships wait" is the general idea, not a number)
- The drawing is not to scale and shows one lane and three equal steps on both sides.

**surtsey**
- 14 Nov 1963 to 5 Jun 1967, 2.7 km2 at most, 1.3 km2 in 2012: https://en.wikipedia.org/wiki/Surtsey ; UNESCO: erosion has already halved the area: https://whc.unesco.org/document/152217
- Crew of the trawler Isleifur II saw dark smoke; the captain thought it might be a boat on fire: https://en.wikipedia.org/wiki/Surtsey
- Birds nested about three years after the eruption ended: same source.
- Seeds carried by sea (and by wind): from memory of the UNESCO description (https://whc.unesco.org/en/list/1267), not opened. Check before publishing.

**birthday**
- Computed for 365 equally likely birthdays: 23 people 50.7%, 50 people 97.0%, 2 people 0.27%; 23 x 22 / 2 = 253 pairs.

**mascot**
- Strait of Gibraltar: 14.3 km (8.9 miles) at the narrowest point, 300 to 900 m deep: https://en.wikipedia.org/wiki/Strait_of_Gibraltar . The film rounds to nine miles and 14 km.
- Joint study by Spain and Morocco: 1979 declaration that led to a joint committee: https://en.wikipedia.org/wiki/Strait_of_Gibraltar_crossing
- The mistake "9 kilometers" is made up for the story (miles read as kilometers). The cross-section is a drawing, not to scale. "Video desk" is not a real program: it shows the steps of our own workflow in simplified form.

**pier**
- Order of work (sheet piles, underwater concrete seal, pump out, build the pier, flood, take the sheets out): https://www.slideshare.net/slideshow/lesson4-15752340/15752340 and https://www.scribd.com/document/448381388/cofferdam-pdf (seen through search results). Sheets below the structure are often cut off and left in place.
- The drawing is simplified and not to scale: real cofferdams have braces inside and much more reinforcement.

**flam** (Short "Nobody filmed this video")
- Dead flamingos support body weight on one leg "without any muscle activity", but could not be held stably on two: Chang & Ting, Biology Letters, 2017: https://pmc.ncbi.nlm.nih.gov/articles/PMC5454233 , https://www.npr.org/sections/thetwo-way/2017/05/25/530046238/scientists-pinpoint-how-a-flamingo-balances-on-one-leg . Only two cadavers were tested, and the foot must be under the body.
- Word times on screen are the real times from `timing.json`. The scores 34, 35 and 41 come from `hookscore.py`. "More than twelve hundred frames" = 41.4 s x 30 = 1,242.
- The windows are drawings, not a real program. The topic was picked for the film; the owner's real request was longer than one sentence.

**zoo** (Short "Nothing happens in this video")
- "Me at the zoo": 23 April 2005, 19 s, two elephants, San Diego Zoo, more than 450 million views (as of December 2026), pinned San Diego Zoo comment with 4.8 million likes (as of 1 November 2026), acquired by the Victoria and Albert Museum in London in February 2026: https://en.wikipedia.org/wiki/Me_at_the_zoo (one source; recheck the counts on the day of upload)
- "It should be dead in three seconds" and "people come to say: I was here" are opinions. The retention graph is a joke and says "my guess". The short comments and the grid of coloured uploads are invented examples; only the zoo's comment is a quote.
- No footage, screenshots or likeness: the scene is redrawn and the visitor is seen from behind.

**qr** (Short "He ate the QR code")
- The code on screen is real: version 2, level H, 44 codewords in one block, 16 of them message (with length and end marks) and 28 backup; up to 14 wrong codewords can be repaired. Clawd eats codewords 0-13 (31.8% of the data) and the small alignment square. `qr/check.py`: the bitten code is read by ZXing and two OpenCV readers; with 16 codewords gone, or with one corner square gone, none of them reads it. Frames of the finished film were read the same way. Not tested with a real phone. Some scanners may still manage with one corner missing.
- "Almost a third" is about data, not area, and only for level H (Denso: L 7, M 15, Q 25, H 30% of codewords): https://www.keyence.com/ss/products/auto_id/codereader/basic_2d/qr.jsp , https://maketecheasier.com/how-qr-codes-survive-damage/
- 1994, Denso, labels for car parts: https://en.wikipedia.org/wiki/QR_code . Resistant to dirt and damage because manufacturing sites are "vulnerable to oil or other dirt": https://www.denso-wave.com/en/technology/vol1.html (these pages were seen through search results, not opened).
- The sum 3 + 5 + 2 = 10 shows the idea only; the real method is Reed-Solomon. The chat, the menu and the stains are invented.
- Clawd is Anthropic's character, redrawn from the terminal logo at the owner's request.

**qrmake** (Short "How a QR code is made")
- The code is real: "SEND PIZZA", version 1 (21 x 21), level Q, byte mode, 26 codewords, half of them backup. `qrmake/check.py` compares our raw bits with the segno library for all 8 masks and reads all 8 codes with ZXing and OpenCV. Finished frames were read by ZXing. Not tested with a real phone.
- Order of steps, zigzag path, 8 masks, lowest penalty wins: https://www.thonky.com/qr-code-tutorial/introduction , https://www.thonky.com/qr-code-tutorial/data-masking , https://www.nayuki.io/page/creating-a-qr-code-step-by-step (seen through search results).
- Mess scores on screen are our count by the four penalty rules. Programs count them a little differently: the `qrcode` library also picks pattern 4, segno picks 5, Nayuki picks 0. All of them scan.
- Simplified: the grey cells are the mode, length and end marks; the format cells next to the corners (level and pattern number) are not explained; "eight ones and zeros per letter" is byte mode (capital letters can also be packed tighter); the scanner undoes the flip, so "1 = black" holds before flipping.

**recipe** (Short "I made this with no camera", lesson 1 of the how-to series)
- The five steps are how this film was made (script, sources, voice with word times, scenes in code, fixes). It uses our own canvas kit, not HyperFrames; the description says so. The word times on screen are the real ones from `timing.json`. The code on screen, the notes and the save bar are simplified drawings.
- HyperFrames: Apache 2.0, works with Claude Code, Codex and others, needs Node.js 22.19+ and FFmpeg: https://github.com/heygen-com/hyperframes (README opened 31 December 2026). `npx skills add heygen-com/hyperframes --list` found the 10 skills. The prompt in the description was NOT run from start to end.
- Cats: the owner's reaction can teach a cat to knock things over: https://www.catster.com/cat-behavior/why-do-cats-push-things-off-tables ; it can stimulate play or hunting: https://www.rover.com/blog/why-do-cats-knock-things-over (search results). "Cats plan it every Monday" is a joke: the example of a fact without a link.

**plugin** (lesson 2, Claude Code plugins)
- Both commands and the uninstall were really run on 31 December 2026 (Claude Code 2.1.358, empty config folder): marketplace "lemolab" added, plugin installed, removed. Same steps in the docs: https://code.claude.com/docs/en/plugins/install . The film itself ("Make a film about a potato") was NOT made with the plugin.
- A new session is needed after a shell install; "can execute arbitrary code on your machine with your user privileges", advice to read hooks/hooks.json, .mcp.json and bin/: https://code.claude.com/docs/en/plugins/security
- lemo-opuscar: author Lemomo, 1 skill, no hooks.json, .mcp.json or bin/ in the repository (it does have a set-up script that the skill runs). License in plugin.json: MIT and CC BY-NC 4.0. Neon Tubes and Blueprint are among its 99 styles.
- The nine looks are our drawings; "shop" = marketplace. The real terminal text is a little longer.

**repo** (lesson 3, a GitHub project without a programmer)
- No license: default copyright applies, others may not reproduce or share: https://choosealicense.com/no-permission/ ; GitHub's terms still allow viewing and forking (seen through search).
- "Code > Download ZIP" is from general knowledge of GitHub, not checked that day. The project "cactus-texter", its page, answers and errors are invented. The prompts in the description were not run as a set.

**connect** (lesson 4, connectors)
- Read on 1 January 2027: https://claude.com/docs/connectors/google/drive , https://claude.com/docs/connectors/overview , https://support.claude.com/en/articles/11176164-use-connectors-to-extend-claude-s-capabilities . Path Customize > Connectors; Drive on every plan (Team/Enterprise: an Owner adds it first); "Claude can reach only the files that account can open"; searching and reading need no approval by default, change-making tools "start at Needs approval"; Disconnect signs Claude out of Google; Claude may be unable to move or trash files it did not create.
- The windows are simplified drawings with our own icons; names and button texts can differ on phones. The steps were not clicked through by us. The receipts, 104 pizzas (two a week for 52 weeks) and the family are invented.

**three** (lesson 5, skill / connector / plugin)
- "Plugins are installable packages; one plugin can hold skills, MCP connectors, commands and agents; a skill or a connector can be added on its own": https://claude.com/docs/extend/overview (seen through search, 1 January 2027). A skill is a folder with a SKILL.md of instructions that Claude loads when it is relevant: same search.
- The kitchen is our comparison. Grandma's soup and "2 g salt" are invented.

**money** (Short "My only coworker is a crab", 3D room + screen)
- All seen through search on 2 January 2027 (the pages did not open from here): new applicants from 1 February 2027 need 1,000 subscribers and 8,000 qualified watch hours in 365 days or 20 million qualified Shorts views in 90 days; channels already in the programme are not affected, but must accept the new terms by 31 January 2027 and need 10 million Shorts views in 90 days for Shorts ad money: https://support.google.com/youtube/answer/12843009 , https://blog.youtube/news-and-events/youtube-partner-program-updates-2027-new-opportunities-earn/ . Until then 4,000 hours or 10 million: https://support.google.com/youtube/answer/72851
- Share 55% long, 45% Shorts (of the Creator Pool part): https://support.google.com/youtube/answer/72902 , https://support.google.com/youtube/answer/12504220
- AI is allowed, mass-produced, generic or repetitive videos are not paid: https://support.google.com/youtubecreatorstudio/answer/1311392 . "A hundred copies" is our wording.
- Ad income per view differs a lot by country: https://dynamoi.com/data/youtube-adsense-rpm (not official). The coin stacks and the crowds are not to scale.
- Animation that is clearly not real does not need the AI label: https://support.google.com/youtube/answer/14328491
- The hero is our own blocky figure, no Roblox model or logo. "He never asks for a raise" is a joke: Claude Code is a paid product.

**start** (16:9 lesson, five minutes: Claude Code and a channel from zero)
- Claude Code: install commands, desktop app with the Code tab, login, modes (Manual "asks before editing files or running commands", Accept edits, Plan, Auto), CLAUDE.md "Claude reads them at the start of every session": https://code.claude.com/docs/en/quickstart.md , setup.md , desktop-quickstart.md , memory.md (opened 2 January 2027). Free plan: no Claude Code; Pro 20 dollars monthly or 17 with yearly payment, before tax: https://claude.com/pricing
- Swiss cheese: hay particles in the milk make the holes grow, closed milking brought fewer particles and fewer holes (Agroscope and Empa): https://www.swissinfo.ch/eng/sci-tech/mystery-solved_hay-particles-responsible-for-holes-in-swiss-cheese/41457054 , Smithsonian (seen through search). The gas comes from bacteria; the film leaves that out. "Nobody knew why" is a short way to say it was long unexplained. The mice line is a made-up false fact, shown as false.
- Channel: picture, Settings, Add or manage channels, Create a channel: https://support.google.com/youtube/answer/1646861 ; name and handle can be changed: answer/2657964 ; phone: custom thumbnails and over 15 minutes: answer/9722880 ; title up to 100 characters, made for kids question, private/public: answer/57407 ; animation that is clearly not real needs no AI label: answer/14328491 (all seen through search).
- Money rules as in **money**.
- The prompts in the description were not run as a set. "The Hole Story" and the thumbnail are examples.
