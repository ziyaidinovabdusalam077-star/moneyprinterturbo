# Игра без единой строчки кода (по-русски, вертикальное, 76 с)

Русский язык: об этом отдельно попросил владелец 2 января 2027. Голос: ru-RU-DmitryNeural, +8%.

Название: Сделал игру с ИИ, не зная кода 🦀 #shorts

Описание:
Я, ноутбук и краб по имени Клод. Делаем новогоднюю игру за четыре шага, не написав ни строчки кода.

ЧТО НУЖНО:
Claude Code. В бесплатный тариф он не входит: нужен Pro, 20 $ в месяц при оплате помесячно (проверено 2 января 2027).

ШАГИ:
1. Создай пустую папку и открой её в Claude Code (вкладка Code в программе Claude).
2. Вставь запрос:
Сделай игру в одном файле igra.html. Герой — краб в шапке, он бегает внизу экрана за мышкой или пальцем. Он ловит подарки. Сосулька отнимает жизнь. Жизней три. Фон: зимняя ночь, ёлки, снег на земле.
3. Разреши создать файл и открой его в браузере.
4. Не понравилось? Напиши словами:
Сосульки слишком быстрые. Сделай медленнее. И добавь снег.

У тебя получится похожая игра, но не точно такая же. Проверяй результат: ИИ ошибается.

Какую игру сделать следующей?

Персонажи и комната нарисованы кодом. Clawd — маскот Claude Code компании Anthropic. Видео фанатское, не связано с Anthropic и Roblox.

#shorts #ии #нейросети

Теги: нейросети, ии, как сделать игру, игра без кода, claude code, клод код, сделать игру с ии, программирование для начинающих, вайбкодинг, искусственный интеллект, нейросеть для кода, clawd, 3d анимация, новый год

Обложка: кадр 0:06 (герой и краб за столом).

## Запрос для обложки (Gemini)
Vertical 9:16 3D render, soft rounded toy look, rich warm colours, soft shadows. Cozy New Year room at night, snow behind the window. A blocky figure in a blue hoodie and a red Santa hat points, amazed, at a laptop. Out of the laptop screen jumps a small orange pixel-block crab in a tiny Santa hat, catching a flying red gift. Big white rounded Cyrillic letters on a red gift ribbon across the lower third: «БЕЗ КОДА». No logos.

## Источники
- Цена и тарифы: https://claude.com/pricing
- Вкладка Code, выбор папки, разрешение на изменение файлов: https://code.claude.com/docs/en/desktop-quickstart , https://code.claude.com/docs/en/desktop

## Сборка
`game.js` — настоящая игра; `python3 igra/build_game.py igra.html` собирает из неё файл, в который можно играть. Кадры игры в фильме считает тот же код.
`sh desk/run.sh voice igra +8% .1`, затем в `subtitles.srt` «Клод Код» → «Claude Code», «Энтер» → «Enter», `python3 desk/fit.py igra`, `audio`, `render`.
