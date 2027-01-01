# Short: the capital that ran away 28 times

New version of `projects/mongolia-moving-city-short/` (publish only one of the two). A frightened ger with a suitcase is the hero, the map is a shaded relief with a glowing border, the end loops into the beginning.

- Kit: `projects/shortkit/`, built with `LOOP=1` (film ends exactly where `timing.json` ends; music has no fade and its tail continues at the start). `timing.json` `dur` is set by hand: end of the last word + 0.17 s, whole frames.
- `relief.py <work dir>` makes `assets/relief.jpg` (Terrarium tiles, web Mercator). `film.py` places it with the numbers it prints.
- `scenes.js`: `ger`, `tour`, `gov`, `camel` are puppets drawn in code with running legs. `chase(k,u)` takes `u` = seconds from the seam, so the last frame runs into the first one.
